import { getDb } from "../firebase/client";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import type { CategoryDoc, CustomRequest, Order, OrderInput, OrderStatus, Product, Promo, StoreSettings, UserProfile } from "../types";
import { orderCode, slugify } from "../utils";
import { SETTINGS_SEED } from "../seed";

const col = {
  products: "products",
  orders: "orders",
  requests: "customRequests",
  users: "users",
  categories: "categories",
  promos: "promos",
  settings: "settings",
};

function mapDoc<T>(id: string, data: Record<string, unknown>): T {
  return { id, ...data } as T;
}

/**
 * Firestore rejects `undefined` field values. Drop any key whose value is
 * undefined so a half-filled form (e.g. no promo applied, no cover image)
 * cannot make an otherwise valid write fail.
 */
function clean<T extends Record<string, unknown>>(data: T): T {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) out[key] = value;
  }
  return out as T;
}

/** Optional fields are stored as null so Firestore's "is null" queries still match. */
function nullable(value: string | undefined): string | null {
  return value && value.trim() ? value : null;
}

export const firestoreDb = {
  /* ------------ products ------------ */
  async listProducts(): Promise<Product[]> {
    const snap = await getDocs(collection(getDb(), col.products));
    return snap.docs
      .map((d) => mapDoc<Product>(d.id, d.data()))
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  async getProduct(slug: string): Promise<Product | null> {
    const q = query(collection(getDb(), col.products), where("slug", "==", slug));
    const snap = await getDocs(q);
    const first = snap.docs[0];
    return first ? mapDoc<Product>(first.id, first.data()) : null;
  },

  async createProduct(input: Omit<Product, "id" | "createdAt">): Promise<Product> {
    const ref = doc(collection(getDb(), col.products));
    const product: Product = { ...input, slug: input.slug || slugify(input.name), id: ref.id, createdAt: Date.now() };
    await setDoc(ref, clean({ ...product }));
    return product;
  },

  async updateProduct(id: string, patch: Partial<Product>): Promise<void> {
    await updateDoc(doc(getDb(), col.products, id), clean(patch));
  },

  async deleteProduct(id: string): Promise<void> {
    await deleteDoc(doc(getDb(), col.products, id));
  },

  /* ------------ orders ------------ */
  async listOrders(userId?: string): Promise<Order[]> {
    const base = collection(getDb(), col.orders);
    const snap = userId ? await getDocs(query(base, where("userId", "==", userId))) : await getDocs(base);
    return snap.docs
      .map((d) => mapDoc<Order>(d.id, d.data()))
      .sort((a, b) => b.createdAt - a.createdAt);
  },

  async getOrder(id: string): Promise<Order | null> {
    const snap = await getDoc(doc(getDb(), col.orders, id));
    return snap.exists() ? mapDoc<Order>(snap.id, snap.data()) : null;
  },

  async createOrder(input: OrderInput, user: { uid: string }): Promise<Order> {
    const ref = doc(collection(getDb(), col.orders));
    const now = Date.now();
    const subtotal = input.items.reduce((s, i) => s + i.price * i.qty, 0);
    const discount = Math.min(subtotal, Math.max(0, input.discount ?? 0));
    const order: Order = {
      id: ref.id,
      code: orderCode(),
      userId: user.uid,
      customer: input.customer,
      items: input.items,
      subtotal,
      discount,
      promoCode: nullable(input.promoCode),
      total: subtotal - discount,
      paymentMethod: input.paymentMethod,
      paymentStatus: "unpaid",
      pickupDate: input.pickupDate,
      pickupTime: input.pickupTime,
      notes: input.notes ?? "",
      status: "pending_payment",
      createdAt: now,
      updatedAt: now,
      timeline: [{ status: "pending_payment", at: now, note: "Order placed" }],
    };
    await setDoc(ref, clean({ ...order }));
    for (const item of input.items) {
      try {
        await updateDoc(doc(getDb(), col.products, item.productId), {
          stock: increment(-item.qty),
        });
      } catch {
        // Product may have been removed after it was added to the bag.
      }
    }
    if (input.promoCode) {
      const promoSnap = await getDocs(collection(getDb(), col.promos));
      const found = promoSnap.docs.find(
        (d) => String(d.data().code).toUpperCase() === input.promoCode!.toUpperCase(),
      );
      if (found) {
        await updateDoc(doc(getDb(), col.promos, found.id), {
          usedCount: Number(found.data().usedCount ?? 0) + 1,
        });
      }
    }
    return order;
  },

  async submitReceipt(
    id: string,
    payload: { receiptUrl: string; receiptName: string; reference?: string },
  ): Promise<void> {
    const now = Date.now();
    const ref = doc(getDb(), col.orders, id);
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error("Order not found.");
    const current = snap.data() as Order;
    await updateDoc(ref, {
      paymentStatus: "submitted",
      status: "payment_review",
      receiptUrl: payload.receiptUrl,
      receiptName: payload.receiptName,
      reference: payload.reference ?? current.reference ?? "",
      updatedAt: now,
      timeline: [...(current.timeline ?? []), { status: "payment_review", at: now, note: "Receipt submitted by customer" }],
    });
  },

  async setPaymentStatus(id: string, paymentStatus: Order["paymentStatus"]): Promise<void> {
    await updateDoc(doc(getDb(), col.orders, id), { paymentStatus, updatedAt: Date.now() });
  },

  async updateOrderStatus(
    id: string,
    status: OrderStatus,
    note?: string,
    by = "Nana's Crumbs",
  ): Promise<void> {
    const now = Date.now();
    const ref = doc(getDb(), col.orders, id);
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error("Order not found.");
    const current = snap.data() as Order;
    await updateDoc(ref, {
      status,
      updatedAt: now,
      ...(status === "confirmed" ? { paymentStatus: "verified" } : {}),
      timeline: [...(current.timeline ?? []), { status, at: now, note, by }],
    });
    if (status === "cancelled" && current.status !== "cancelled") {
      for (const item of current.items) {
        try {
          await updateDoc(doc(getDb(), col.products, item.productId), {
            stock: increment(item.qty),
          });
        } catch {
          // Product may have been deleted since the order was placed.
        }
      }
    }
  },

  /* ------------ custom requests ------------ */
  async listRequests(userId?: string): Promise<CustomRequest[]> {
    const base = collection(getDb(), col.requests);
    const snap = userId ? await getDocs(query(base, where("userId", "==", userId))) : await getDocs(base);
    return snap.docs
      .map((d) => mapDoc<CustomRequest>(d.id, d.data()))
      .sort((a, b) => b.createdAt - a.createdAt);
  },

  async createRequest(
    input: Omit<CustomRequest, "id" | "status" | "createdAt" | "updatedAt">,
  ): Promise<CustomRequest> {
    const ref = doc(collection(getDb(), col.requests));
    const now = Date.now();
    const req: CustomRequest = { ...input, id: ref.id, status: "new", createdAt: now, updatedAt: now };
    await setDoc(ref, clean({ ...req }));
    return req;
  },

  async updateRequest(id: string, patch: Partial<CustomRequest>): Promise<void> {
    await updateDoc(doc(getDb(), col.requests, id), clean({ ...patch, updatedAt: Date.now() }));
  },

  /* ------------ profiles ------------ */
  async getProfile(uid: string): Promise<UserProfile | null> {
    const snap = await getDoc(doc(getDb(), col.users, uid));
    return snap.exists() ? ({ uid: snap.id, ...snap.data() } as UserProfile) : null;
  },

  async saveProfile(profile: UserProfile): Promise<void> {
    await setDoc(doc(getDb(), col.users, profile.uid), clean({ ...profile }), { merge: true });
  },

  /* ------------ categories ------------ */
  async listCategories(): Promise<CategoryDoc[]> {
    const snap = await getDocs(collection(getDb(), col.categories));
    return snap.docs
      .map((d) => mapDoc<CategoryDoc>(d.id, d.data()))
      .sort((a, b) => a.order - b.order);
  },

  async saveCategory(category: CategoryDoc): Promise<void> {
    await setDoc(doc(getDb(), col.categories, category.id), clean({ ...category }), { merge: true });
  },

  async deleteCategory(id: string): Promise<void> {
    await deleteDoc(doc(getDb(), col.categories, id));
  },

  /* ------------ promotions ------------ */
  async listPromos(): Promise<Promo[]> {
    const snap = await getDocs(collection(getDb(), col.promos));
    return snap.docs
      .map((d) => mapDoc<Promo>(d.id, d.data()))
      .sort((a, b) => a.code.localeCompare(b.code));
  },

  async savePromo(promo: Promo): Promise<void> {
    // Blank optional fields are stored as null — Firestore rejects undefined.
    await setDoc(
      doc(getDb(), col.promos, promo.id),
      clean({
        ...promo,
        expiresAt: promo.expiresAt ?? null,
        usageLimit: promo.usageLimit ?? null,
      }),
      { merge: true },
    );
  },

  async deletePromo(id: string): Promise<void> {
    await deleteDoc(doc(getDb(), col.promos, id));
  },

  async validatePromo(code: string, subtotal: number): Promise<{ promo: Promo; discount: number }> {
    const entered = code.trim().toUpperCase();
    if (!entered) throw new Error("Enter a promo code.");
    const snap = await getDocs(collection(getDb(), col.promos));
    const promo = snap.docs
      .map((d) => mapDoc<Promo>(d.id, d.data()))
      .find((p) => p.code.toUpperCase() === entered);
    if (!promo || !promo.active) throw new Error("That promo code isn't valid.");
    if (promo.expiresAt && new Date(promo.expiresAt + "T23:59:59").getTime() < Date.now()) {
      throw new Error("That promo code has expired.");
    }
    if (promo.usageLimit != null && promo.usedCount >= promo.usageLimit) {
      throw new Error("That promo code has reached its limit.");
    }
    if (subtotal < promo.minSpend) {
      throw new Error(`Spend at least ₱${promo.minSpend.toLocaleString()} to use this code.`);
    }
    const raw = promo.type === "percent" ? Math.round((subtotal * promo.value) / 100) : promo.value;
    return { promo, discount: Math.min(subtotal, Math.max(0, raw)) };
  },

  /* ------------ settings ------------ */
  async getSettings(): Promise<StoreSettings> {
    const snap = await getDoc(doc(getDb(), col.settings, "store"));
    return snap.exists()
      ? ({ ...SETTINGS_SEED, ...(snap.data() as Partial<StoreSettings>) })
      : SETTINGS_SEED;
  },

  async saveSettings(settings: StoreSettings): Promise<void> {
    await setDoc(
      doc(getDb(), col.settings, "store"),
      { ...settings, updatedAt: Date.now() },
      { merge: true },
    );
  },

  /* ------------ customers ------------ */
  async listCustomers(): Promise<UserProfile[]> {
    const snap = await getDocs(collection(getDb(), col.users));
    return snap.docs
      .map((d) => ({ uid: d.id, ...d.data() }) as UserProfile)
      .sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
  },
};
