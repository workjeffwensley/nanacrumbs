import { ORDER_FLOW, type CartItem, type CategoryDoc, type CustomRequest, type Order, type OrderInput, type OrderStatus, type Product, type Promo, type StoreSettings, type UserProfile } from "../types";
import { orderCode, uid } from "../utils";
import { CATEGORY_SEED, PRODUCT_SEED, PROMO_SEED, SETTINGS_SEED } from "../seed";

const K = {
  products: "nc_products",
  orders: "nc_orders",
  requests: "nc_requests",
  profiles: "nc_profiles",
  users: "nc_demo_users",
  session: "nc_session",
  cart: "nc_cart",
  categories: "nc_categories",
  promos: "nc_promos",
  settings: "nc_settings",
};

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("nc:data-changed"));
}

function seedOrders(): Order[] {
  const now = Date.now();
  const day = 86400000;
  const itemsOf = (slugs: [string, number][]): CartItem[] =>
    slugs
      .map(([slug, qty]) => {
        const p = PRODUCT_SEED.find((x) => x.slug === slug);
        if (!p) return null;
        return { productId: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, qty };
      })
      .filter(Boolean) as CartItem[];

  const customer = { name: "Maria Santos", email: "maria@example.com", phone: "0917 555 0142" };
  const mk = (
    id: string,
    code: string,
    items: CartItem[],
    status: OrderStatus,
    paymentStatus: Order["paymentStatus"],
    ageDays: number,
    pickupInDays: number,
    method: Order["paymentMethod"] = "gcash",
  ): Order => {
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const created = now - ageDays * day;
    const pickup = new Date(now + pickupInDays * day);
    return {
      id,
      code,
      userId: "demo-customer",
      customer,
      items,
      subtotal,
      total: subtotal,
      paymentMethod: method,
      paymentStatus,
      reference: method === "gcash" ? "GC-88231094" : undefined,
      receiptName: paymentStatus !== "unpaid" ? "gcash-receipt.jpg" : undefined,
      pickupDate: pickup.toISOString().slice(0, 10),
      pickupTime: "10:30 AM",
      notes: "",
      status,
      createdAt: created,
      updatedAt: created + 3600000,
      timeline: [
        { status: "pending_payment", at: created, note: "Order placed" },
        ...(status !== "pending_payment"
          ? [{ status: "payment_review" as OrderStatus, at: created + 600000, note: "Receipt submitted" }]
          : []),
        ...(["confirmed", "baking", "ready", "completed"].includes(status)
          ? [{ status: "confirmed" as OrderStatus, at: created + 3600000, note: "Payment verified" }]
          : []),
        ...(["baking", "ready", "completed"].includes(status)
          ? [{ status: "baking" as OrderStatus, at: created + day, note: "Baking day" }]
          : []),
        ...(["ready", "completed"].includes(status)
          ? [{ status: "ready" as OrderStatus, at: created + day + 7200000, note: "Ready at the counter" }]
          : []),
        ...(status === "completed"
          ? [{ status: "completed" as OrderStatus, at: created + day + 9000000, note: "Picked up" }]
          : []),
      ],
    };
  };

  return [
    mk("ord-demo-1", "NC-7K2QP", itemsOf([["country-sourdough", 1], ["butter-croissant", 4]]), "ready", "verified", 3, 0),
    mk("ord-demo-2", "NC-9X4MD", itemsOf([["butter-croissant", 2], ["brown-butter-cinnamon-roll", 2]]), "payment_review", "submitted", 1, 2),
    mk("ord-demo-3", "NC-3FW8T", itemsOf([["double-chocolate-fudge-cake", 1]]), "confirmed", "verified", 5, 3),
    mk("ord-demo-4", "NC-5BQ1N", itemsOf([["sea-salt-chocolate-chip-cookies", 2]]), "completed", "verified", 12, -4),
    mk("ord-demo-5", "NC-8ZR6C", itemsOf([["honey-butter-babka", 1], ["classic-baguette", 2]]), "pending_payment", "unpaid", 0, 1),
  ];
}

function seedRequests(): CustomRequest[] {
  const now = Date.now();
  return [
    {
      id: "req-demo-1",
      userId: "demo-customer",
      name: "Maria Santos",
      email: "maria@example.com",
      phone: "0917 555 0142",
      item: "Ube ensaymada tray",
      occasion: "Baptism",
      servings: "24 pieces",
      neededBy: new Date(now + 86400000 * 9).toISOString().slice(0, 10),
      budget: "3000",
      details:
        "Hi Nana! Looking for a tray of ube ensaymada with a light cream cheese topping for my godson's baptism. Would love a simple name topper if possible.",
      status: "quoted",
      quote: 2850,
      reply: "We can do 24 pieces with a name topper in white chocolate for ₱2,850. Pickup at 10:30 AM.",
      createdAt: now - 86400000 * 2,
      updatedAt: now - 86400000,
    },
    {
      id: "req-demo-2",
      userId: "demo-customer",
      name: "Maria Santos",
      email: "maria@example.com",
      phone: "0917 555 0142",
      item: "Sourdough wedding favours",
      occasion: "Wedding",
      servings: "60 mini loaves",
      neededBy: new Date(now + 86400000 * 21).toISOString().slice(0, 10),
      budget: "12000",
      details: "Mini sourdough loaves with kraft paper sleeves and a stamped thank-you tag. Happy to discuss options.",
      status: "new",
      createdAt: now - 3600000 * 5,
      updatedAt: now - 3600000 * 5,
    },
  ];
}

class LocalDb {
  private loaded = false;

  private ensure() {
    if (typeof window === "undefined") return;
    if (!this.loaded) {
      if (!window.localStorage.getItem(K.products)) write(K.products, PRODUCT_SEED);
      if (!window.localStorage.getItem(K.orders)) write(K.orders, seedOrders());
      if (!window.localStorage.getItem(K.requests)) write(K.requests, seedRequests());
      if (!window.localStorage.getItem(K.categories)) write(K.categories, CATEGORY_SEED);
      if (!window.localStorage.getItem(K.promos)) write(K.promos, PROMO_SEED);
      if (!window.localStorage.getItem(K.settings)) write(K.settings, SETTINGS_SEED);
      if (!window.localStorage.getItem(K.users)) {
        write(K.users, [
          {
            uid: "demo-customer",
            name: "Maria Santos",
            email: "maria@example.com",
            phone: "0917 555 0142",
            password: "nanacrumbs",
            role: "customer",
            createdAt: Date.now() - 86400000 * 30,
          },
          {
            uid: "demo-admin",
            name: "Nana Ana",
            email: "admin@nanascrumbs.ph",
            phone: "0917 123 4567",
            password: "nanacrumbs",
            role: "admin",
            createdAt: Date.now() - 86400000 * 90,
          },
        ]);
      }
      this.loaded = true;
    }
  }

  /* ---------------- products ---------------- */
  async listProducts(): Promise<Product[]> {
    this.ensure();
    return read<Product[]>(K.products, PRODUCT_SEED).sort((a, b) => a.name.localeCompare(b.name));
  }

  async getProduct(slug: string): Promise<Product | null> {
    this.ensure();
    const all = read<Product[]>(K.products, PRODUCT_SEED);
    return all.find((p) => p.slug === slug) ?? null;
  }

  async createProduct(input: Omit<Product, "id" | "createdAt">): Promise<Product> {
    this.ensure();
    const all = read<Product[]>(K.products, PRODUCT_SEED);
    const product: Product = { ...input, id: uid("p-"), createdAt: Date.now() };
    write(K.products, [...all, product]);
    return product;
  }

  async updateProduct(id: string, patch: Partial<Product>): Promise<void> {
    this.ensure();
    const all = read<Product[]>(K.products, PRODUCT_SEED);
    write(K.products, all.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  async deleteProduct(id: string): Promise<void> {
    this.ensure();
    const all = read<Product[]>(K.products, PRODUCT_SEED);
    write(K.products, all.filter((p) => p.id !== id));
  }

  /* ---------------- orders ---------------- */
  async listOrders(userId?: string): Promise<Order[]> {
    this.ensure();
    const all = read<Order[]>(K.orders, []);
    const filtered = userId ? all.filter((o) => o.userId === userId) : all;
    return filtered.sort((a, b) => b.createdAt - a.createdAt);
  }

  async getOrder(id: string): Promise<Order | null> {
    this.ensure();
    return read<Order[]>(K.orders, []).find((o) => o.id === id) ?? null;
  }

  async createOrder(input: OrderInput, user: { uid: string }): Promise<Order> {
    this.ensure();
    const settings = read<StoreSettings>(K.settings, SETTINGS_SEED);
    if (!settings.acceptingOrders) throw new Error("Ordering is paused right now.");
    if (!input.items.length) throw new Error("Your bag is empty.");

    const products = read<Product[]>(K.products, PRODUCT_SEED);
    for (const item of input.items) {
      const product = products.find((p) => p.id === item.productId || p.slug === item.slug);
      if (!product) throw new Error(`${item.name} is no longer available.`);
      if (!product.available) throw new Error(`${product.name} is currently unavailable.`);
      if (product.stock < item.qty) {
        throw new Error(`Only ${product.stock} × ${product.name} left in stock.`);
      }
    }

    const all = read<Order[]>(K.orders, []);
    const subtotal = input.items.reduce((s, i) => s + i.price * i.qty, 0);
    const discount = Math.min(subtotal, Math.max(0, input.discount ?? 0));
    const now = Date.now();
    const order: Order = {
      id: uid("ord-"),
      code: orderCode(),
      userId: user.uid,
      customer: input.customer,
      items: input.items,
      subtotal,
      discount,
      promoCode: input.promoCode,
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
    write(K.orders, [order, ...all]);
    write(
      K.products,
      products.map((p) => {
        const item = input.items.find((i) => i.productId === p.id || i.slug === p.slug);
        return item ? { ...p, stock: Math.max(0, p.stock - item.qty) } : p;
      }),
    );
    if (input.promoCode) {
      const promos = read<Promo[]>(K.promos, PROMO_SEED);
      write(
        K.promos,
        promos.map((p) =>
          p.code.toUpperCase() === input.promoCode!.toUpperCase()
            ? { ...p, usedCount: p.usedCount + 1 }
            : p,
        ),
      );
    }
    return order;
  }

  async submitReceipt(id: string, payload: { receiptUrl: string; receiptName: string; reference?: string }): Promise<void> {
    this.ensure();
    const all = read<Order[]>(K.orders, []);
    const now = Date.now();
    write(
      K.orders,
      all.map((o) =>
        o.id === id
          ? {
              ...o,
              paymentStatus: "submitted",
              status: "payment_review",
              receiptUrl: payload.receiptUrl,
              receiptName: payload.receiptName,
              reference: payload.reference ?? o.reference,
              updatedAt: now,
              timeline: [...o.timeline, { status: "payment_review", at: now, note: "Receipt submitted by customer" }],
            }
          : o,
      ),
    );
  }

  async setPaymentStatus(id: string, paymentStatus: Order["paymentStatus"]): Promise<void> {
    this.ensure();
    const all = read<Order[]>(K.orders, []);
    write(K.orders, all.map((o) => (o.id === id ? { ...o, paymentStatus, updatedAt: Date.now() } : o)));
  }

  async updateOrderStatus(id: string, status: OrderStatus, note?: string, by = "Nana's Crumbs"): Promise<void> {
    this.ensure();
    const all = read<Order[]>(K.orders, []);
    const current = all.find((o) => o.id === id);
    const now = Date.now();
    write(
      K.orders,
      all.map((o) => {
        if (o.id !== id) return o;
        const patch: Partial<Order> = { status, updatedAt: now, timeline: [...o.timeline, { status, at: now, note, by }] };
        if (status === "confirmed") patch.paymentStatus = "verified";
        return { ...o, ...patch };
      }),
    );
    // Put reserved stock back when an order is cancelled.
    if (status === "cancelled" && current && current.status !== "cancelled") {
      const products = read<Product[]>(K.products, PRODUCT_SEED);
      write(
        K.products,
        products.map((p) => {
          const item = current.items.find((i) => i.productId === p.id || i.slug === p.slug);
          return item ? { ...p, stock: p.stock + item.qty } : p;
        }),
      );
    }
  }

  /* ---------------- custom requests ---------------- */
  async listRequests(userId?: string): Promise<CustomRequest[]> {
    this.ensure();
    const all = read<CustomRequest[]>(K.requests, []);
    return (userId ? all.filter((r) => r.userId === userId) : all).sort((a, b) => b.createdAt - a.createdAt);
  }

  async createRequest(
    input: Omit<CustomRequest, "id" | "status" | "createdAt" | "updatedAt">,
  ): Promise<CustomRequest> {
    this.ensure();
    const all = read<CustomRequest[]>(K.requests, []);
    const now = Date.now();
    const req: CustomRequest = { ...input, id: uid("req-"), status: "new", createdAt: now, updatedAt: now };
    write(K.requests, [req, ...all]);
    return req;
  }

  async updateRequest(id: string, patch: Partial<CustomRequest>): Promise<void> {
    this.ensure();
    const all = read<CustomRequest[]>(K.requests, []);
    write(K.requests, all.map((r) => (r.id === id ? { ...r, ...patch, updatedAt: Date.now() } : r)));
  }

  /* ---------------- profiles ---------------- */
  async getProfile(uidValue: string): Promise<UserProfile | null> {
    this.ensure();
    const all = read<UserProfile[]>(K.profiles, []);
    const found = all.find((p) => p.uid === uidValue);
    if (found) return found;
    const user = read<any[]>(K.users, []).find((u) => u.uid === uidValue);
    if (!user) return null;
    const fallback: UserProfile = {
      uid: user.uid,
      name: user.name,
      email: user.email,
      phone: user.phone ?? "",
      role: user.role ?? "customer",
      createdAt: user.createdAt ?? Date.now(),
    };
    write(K.profiles, [...all, fallback]);
    return fallback;
  }

  async saveProfile(profile: UserProfile): Promise<void> {
    this.ensure();
    const all = read<UserProfile[]>(K.profiles, []);
    const next = all.some((p) => p.uid === profile.uid)
      ? all.map((p) => (p.uid === profile.uid ? { ...p, ...profile } : p))
      : [...all, profile];
    write(K.profiles, next);
  }

  /* ---------------- categories ---------------- */
  async listCategories(): Promise<CategoryDoc[]> {
    this.ensure();
    return read<CategoryDoc[]>(K.categories, CATEGORY_SEED).sort((a, b) => a.order - b.order);
  }

  async saveCategory(category: CategoryDoc): Promise<void> {
    this.ensure();
    const all = read<CategoryDoc[]>(K.categories, CATEGORY_SEED);
    write(
      K.categories,
      all.some((c) => c.id === category.id)
        ? all.map((c) => (c.id === category.id ? category : c))
        : [...all, category],
    );
  }

  async deleteCategory(id: string): Promise<void> {
    this.ensure();
    const all = read<CategoryDoc[]>(K.categories, CATEGORY_SEED);
    write(K.categories, all.filter((c) => c.id !== id));
  }

  /* ---------------- promotions ---------------- */
  async listPromos(): Promise<Promo[]> {
    this.ensure();
    return read<Promo[]>(K.promos, PROMO_SEED).sort((a, b) => a.code.localeCompare(b.code));
  }

  async savePromo(promo: Promo): Promise<void> {
    this.ensure();
    const all = read<Promo[]>(K.promos, PROMO_SEED);
    write(
      K.promos,
      all.some((p) => p.id === promo.id)
        ? all.map((p) => (p.id === promo.id ? promo : p))
        : [...all, promo],
    );
  }

  async deletePromo(id: string): Promise<void> {
    this.ensure();
    const all = read<Promo[]>(K.promos, PROMO_SEED);
    write(K.promos, all.filter((p) => p.id !== id));
  }

  async validatePromo(code: string, subtotal: number): Promise<{ promo: Promo; discount: number }> {
    this.ensure();
    const clean = code.trim().toUpperCase();
    if (!clean) throw new Error("Enter a promo code.");
    const promo = read<Promo[]>(K.promos, PROMO_SEED).find((p) => p.code.toUpperCase() === clean);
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
  }

  /* ---------------- settings ---------------- */
  async getSettings(): Promise<StoreSettings> {
    this.ensure();
    return read<StoreSettings>(K.settings, SETTINGS_SEED);
  }

  async saveSettings(settings: StoreSettings): Promise<void> {
    this.ensure();
    write(K.settings, { ...settings, updatedAt: Date.now() });
  }

  /* ---------------- customers ---------------- */
  async listCustomers(): Promise<UserProfile[]> {
    this.ensure();
    const profiles = read<UserProfile[]>(K.profiles, []);
    const users = read<any[]>(K.users, []);
    const merged = new Map<string, UserProfile>();
    for (const u of users) {
      merged.set(u.uid, {
        uid: u.uid,
        name: u.name,
        email: u.email,
        phone: u.phone ?? "",
        role: u.role ?? "customer",
        createdAt: u.createdAt ?? Date.now(),
      });
    }
    for (const p of profiles) merged.set(p.uid, p);
    return [...merged.values()].sort((a, b) => b.createdAt - a.createdAt);
  }

  /* ---------------- demo auth helpers ---------------- */
  async demoSignIn(email: string, password: string) {
    this.ensure();
    const users = read<any[]>(K.users, []);
    const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase().trim());
    if (!user || user.password !== password) {
      throw new Error("Incorrect email or password.");
    }
    write(K.session, { uid: user.uid, email: user.email });
    return { uid: user.uid as string, email: user.email as string };
  }

  async demoSignUp(name: string, email: string, phone: string, password: string) {
    this.ensure();
    const users = read<any[]>(K.users, []);
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase().trim())) {
      throw new Error("An account with this email already exists.");
    }
    const user = {
      uid: uid("cust-"),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone,
      password,
      role: "customer" as const,
      createdAt: Date.now(),
    };
    write(K.users, [...users, user]);
    write(K.session, { uid: user.uid, email: user.email });
    const profile: UserProfile = {
      uid: user.uid,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: "customer",
      createdAt: user.createdAt,
    };
    write(K.profiles, [...read<UserProfile[]>(K.profiles, []), profile]);
    return { uid: user.uid, email: user.email };
  }

  demoSignOut() {
    if (typeof window !== "undefined") window.localStorage.removeItem(K.session);
  }

  demoSession(): { uid: string; email: string } | null {
    this.ensure();
    return read<{ uid: string; email: string } | null>(K.session, null);
  }

  async demoListUsers() {
    this.ensure();
    return read<any[]>(K.users, []).map(({ password: _p, ...u }) => u);
  }
}

export const localDb = new LocalDb();
export { K as LOCAL_KEYS };
export { seedOrders, seedRequests };
