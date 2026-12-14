/**
 * Nana's Crumbs — trusted server-side operations.
 *
 * These callables are optional hardening on top of the Firestore security rules.
 * They recompute prices and discounts on the server so a customer cannot tamper
 * with totals from the browser. Deploy with:
 *
 *   cd functions && npm install && cd ..
 *   firebase deploy --only functions
 */

const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { setGlobalOptions } = require("firebase-functions/v2");
const admin = require("firebase-admin");

admin.initializeApp();
setGlobalOptions({ region: "asia-southeast1", maxInstances: 20 });

const db = admin.firestore();
const FieldValue = admin.firestore.FieldValue;

const PAYMENT_METHODS = ["gcash", "bank_transfer", "cash_pickup"];

function requireAuth(request) {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Please sign in to continue.");
  }
  return request.auth.uid;
}

async function requireAdmin(request) {
  const uid = requireAuth(request);
  const snap = await db.doc(`users/${uid}`).get();
  if (!snap.exists || snap.data().role !== "admin") {
    throw new HttpsError("permission-denied", "Admin access required.");
  }
  return uid;
}

function orderCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 5; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return `NC-${out}`;
}

async function resolvePromo(code, subtotal) {
  const clean = String(code || "").trim().toUpperCase();
  if (!clean) return { promo: null, discount: 0 };

  const snap = await db
    .collection("promos")
    .where("code", "==", clean)
    .limit(1)
    .get();
  if (snap.empty) throw new HttpsError("invalid-argument", "That promo code isn't valid.");

  const promoDoc = snap.docs[0];
  const promo = { id: promoDoc.id, ...promoDoc.data() };

  if (!promo.active) throw new HttpsError("failed-precondition", "That promo code isn't valid.");
  if (promo.expiresAt && new Date(`${promo.expiresAt}T23:59:59`).getTime() < Date.now()) {
    throw new HttpsError("failed-precondition", "That promo code has expired.");
  }
  if (promo.usageLimit != null && Number(promo.usedCount || 0) >= promo.usageLimit) {
    throw new HttpsError("failed-precondition", "That promo code has reached its limit.");
  }
  if (subtotal < Number(promo.minSpend || 0)) {
    throw new HttpsError(
      "failed-precondition",
      `Spend at least ₱${Number(promo.minSpend).toLocaleString()} to use this code.`,
    );
  }

  const raw =
    promo.type === "percent"
      ? Math.round((subtotal * Number(promo.value)) / 100)
      : Number(promo.value);
  return { promo, discount: Math.min(subtotal, Math.max(0, raw)) };
}

/** Validate a promo code and return the discount for a given subtotal. */
exports.validatePromo = onCall(async (request) => {
  requireAuth(request);
  const subtotal = Math.max(0, Number(request.data?.subtotal) || 0);
  const code = String(request.data?.code || "");
  if (!code.trim()) throw new HttpsError("invalid-argument", "Enter a promo code.");
  const { promo, discount } = await resolvePromo(code, subtotal);
  return { code: promo.code, description: promo.description, discount };
});

/**
 * Create an order. Prices, stock, promo validity and totals are recalculated
 * from Firestore — never trusted from the client.
 */
exports.placeOrder = onCall(async (request) => {
  const uid = requireAuth(request);
  const data = request.data || {};
  const items = Array.isArray(data.items) ? data.items : [];
  const customer = data.customer || {};

  if (!items.length) throw new HttpsError("invalid-argument", "Your bag is empty.");
  if (!customer.name || !customer.email || !customer.phone) {
    throw new HttpsError("invalid-argument", "Contact details are incomplete.");
  }
  if (!PAYMENT_METHODS.includes(data.paymentMethod)) {
    throw new HttpsError("invalid-argument", "Choose a valid payment method.");
  }
  if (!data.pickupDate || !data.pickupTime) {
    throw new HttpsError("invalid-argument", "Choose a pickup date and time.");
  }

  const settingsSnap = await db.doc("settings/store").get();
  if (settingsSnap.exists && settingsSnap.data().acceptingOrders === false) {
    throw new HttpsError("failed-precondition", "Ordering is paused right now.");
  }

  const productRefs = items.map((item) => db.doc(`products/${item.productId}`));
  const productSnaps = await db.getAll(...productRefs);

  const verifiedItems = productSnaps.map((snap, index) => {
    if (!snap.exists) {
      throw new HttpsError("not-found", "A product in your bag is no longer available.");
    }
    const product = snap.data();
    const qty = Math.max(1, Math.floor(Number(items[index].qty) || 1));
    if (!product.available || Number(product.stock) < qty) {
      throw new HttpsError("failed-precondition", `${product.name} doesn't have enough stock.`);
    }
    return {
      productId: snap.id,
      slug: product.slug,
      name: product.name,
      price: Number(product.price),
      image: product.image || "",
      qty,
    };
  });

  const subtotal = verifiedItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const { promo, discount } = await resolvePromo(data.promoCode, subtotal);
  const now = Date.now();
  const orderRef = db.collection("orders").doc();

  const order = {
    id: orderRef.id,
    code: orderCode(),
    userId: uid,
    customer: {
      name: String(customer.name).trim(),
      email: String(customer.email).trim(),
      phone: String(customer.phone).trim(),
    },
    items: verifiedItems,
    subtotal,
    discount,
    promoCode: promo ? promo.code : null,
    total: subtotal - discount,
    paymentMethod: data.paymentMethod,
    paymentStatus: "unpaid",
    pickupDate: data.pickupDate,
    pickupTime: data.pickupTime,
    notes: String(data.notes || "").slice(0, 1000),
    status: "pending_payment",
    createdAt: now,
    updatedAt: now,
    timeline: [{ status: "pending_payment", at: now, note: "Order placed" }],
  };

  await db.runTransaction(async (tx) => {
    for (let i = 0; i < verifiedItems.length; i++) {
      const product = productSnaps[i].data();
      // Only decrement products that are stock-tracked.
      if (product.stock != null) {
        tx.update(productRefs[i], { stock: FieldValue.increment(-verifiedItems[i].qty) });
      }
    }
    if (promo) {
      tx.update(db.doc(`promos/${promo.id}`), { usedCount: FieldValue.increment(1) });
    }
    tx.set(orderRef, order);
  });

  return order;
});

/** Attach a payment receipt to the signed-in customer's own order. */
exports.submitReceipt = onCall(async (request) => {
  const uid = requireAuth(request);
  const { orderId, receiptUrl, receiptName, reference } = request.data || {};
  if (!orderId || !receiptUrl) {
    throw new HttpsError("invalid-argument", "Receipt details are incomplete.");
  }

  const ref = db.doc(`orders/${orderId}`);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new HttpsError("not-found", "Order not found.");
    const order = snap.data();
    if (order.userId !== uid) {
      throw new HttpsError("permission-denied", "This isn't your order.");
    }
    if (order.paymentStatus === "verified") {
      throw new HttpsError("failed-precondition", "This payment is already verified.");
    }
    tx.update(ref, {
      receiptUrl,
      receiptName: receiptName || "receipt",
      reference: reference || "",
      paymentStatus: "submitted",
      status: "payment_review",
      updatedAt: Date.now(),
      timeline: [
        ...(order.timeline || []),
        { status: "payment_review", at: Date.now(), note: "Receipt submitted by customer" },
      ],
    });
  });

  return { ok: true };
});

/** Admin-only payment verification with a timeline entry. */
exports.verifyPayment = onCall(async (request) => {
  await requireAdmin(request);
  const { orderId, approve } = request.data || {};
  if (!orderId) throw new HttpsError("invalid-argument", "Order id is required.");

  const ref = db.doc(`orders/${orderId}`);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new HttpsError("not-found", "Order not found.");
    const order = snap.data();
    const now = Date.now();
    const status = approve ? "confirmed" : "pending_payment";
    tx.update(ref, {
      paymentStatus: approve ? "verified" : "rejected",
      status,
      updatedAt: now,
      timeline: [
        ...(order.timeline || []),
        {
          status,
          at: now,
          note: approve ? "Payment verified by admin" : "Payment receipt rejected",
          by: "Admin",
        },
      ],
    });
  });

  return { ok: true };
});
