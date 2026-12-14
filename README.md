# Nana's Crumbs

An online ordering and business management system for a small-batch bakery in Quezon City.
The project is a **two-app monorepo** so the customer storefront and the staff back office can
run at the same time without route conflicts.

| App | URL (dev) | Purpose |
| --- | --- | --- |
| **Customer storefront** (`customer/`) | http://localhost:3100 | Browse the menu, cart, checkout, upload receipts, track orders, request custom bakes |
| **Admin back office** (`admin/`) | http://localhost:3101 | Dashboard, orders, payments, products, categories, inventory, promotions, pickups, customers, custom requests, analytics, reports and settings |
| **Shared package** (`shared/`) | — | Types, seed data, Firebase clients, data providers and reusable components used by both apps |

Built with **Next.js 15**, **React 19**, **TypeScript**, **Tailwind CSS v4** and **Firebase**
(Auth, Firestore, Storage, Cloud Functions and security rules). Both apps deploy to Vercel.

---

## Quick start

Requires Node 20+ and npm 10+.

```bash
npm install
npm run dev
```

This starts both apps together:

- Storefront → http://localhost:3100
- Back office → http://localhost:3101

To run only one:

```bash
npm run dev:customer
npm run dev:admin
```

### Demo mode

No Firebase project is required to explore. Until environment variables are provided, both apps
run from a browser-local demo database (localStorage) seeded with products, orders, customers,
promos and settings. **The two apps keep separate browser storage**, so connect Firebase when you
want data shared between the storefront and the back office.

Demo accounts (same credentials in both apps):

| Role | Email | Password |
| --- | --- | --- |
| Customer | `maria@example.com` | `nanacrumbs` |
| Admin | `admin@nanascrumbs.ph` | `nanacrumbs` |

Promo codes to try at checkout: `WELCOME10` (10% off over ₱500), `CRUMBS150`
(₱150 off over ₱1,200).

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Run storefront + back office together |
| `npm run dev:customer` / `dev:admin` | Run one app |
| `npm run build` | Static build for both apps (outputs `customer/out`, `admin/out`) |
| `npm run build:customer` / `build:admin` | Build one app |
| `npm run typecheck` | TypeScript check across the workspace |
| `npm run start:customer` / `start:admin` | Preview a production build locally |

See **Deploying to Firebase Hosting** below for publishing.

---

## Environment variables

Copy the examples and fill in the **same** Firebase project values in both apps:

```bash
cp customer/.env.example customer/.env.local
cp admin/.env.example admin/.env.local
```

| Variable | Notes |
| --- | --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase web app config |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | |
| `NEXT_PUBLIC_FIREBASE_FUNCTIONS_REGION` | Defaults to `asia-southeast1` |
| `NEXT_PUBLIC_ADMIN_URL` | Customer app → admin URL (default `https://nanacrumbsadmin.web.app`) |
| `NEXT_PUBLIC_CUSTOMER_URL` | Admin app → storefront URL (default `https://nanacrumbsonline.web.app`) |

When the Firebase values are present, the data layer switches from the local demo provider to
Firestore automatically. No code changes are needed.

---

## Firebase setup

1. Create a Firebase project and enable **Authentication → Email/Password**.
2. Create a **Firestore** database (production mode) and a **Storage** bucket.
3. Add a web app to the project and copy its config into both `.env.local` files.
4. Install the Firebase CLI once: `npm install -g firebase-tools`, then `firebase login`.
5. Set the project id in `.firebaserc` (or run `firebase use --add`).
6. Deploy rules, indexes and functions:

```bash
firebase deploy --only firestore:rules,firestore:indexes,storage,functions
```

7. Create your staff account, then promote it to admin in Firestore:

```
users/{uid}
  role: "admin"
```

8. Seed the catalogue (optional): add the collections `products`, `categories`, `promos` and the
   document `settings/store` using the shapes in `shared/src/types.ts` and `shared/src/seed.ts`.
   The admin pages can then manage everything from the UI.

### What lives in Firestore

| Collection | Contents |
| --- | --- |
| `users/{uid}` | Profile + `role` (`customer` or `admin`) |
| `products/{id}` | Menu items, price, stock, category, availability |
| `categories/{id}` | Storefront sections and display order |
| `orders/{id}` | Items, totals, discount/promo, payment and pickup, timeline |
| `customRequests/{id}` | Bespoke cake/bake enquiries and quotes |
| `promos/{id}` | Promo codes, limits, expiry |
| `settings/store` | Bakery details, pickup capacity, ordering pause switch |

### Security

- `firestore.rules` lets anyone read the public catalogue. Only admins can write products,
  categories, promos and settings. Customers can read their own orders/requests and may only
  attach a payment receipt to their own order.
- `storage.rules` restricts receipt uploads to the signed-in owner (image files up to 8 MB) and
  product images to admins.
- `functions/index.js` contains optional trusted callables: `validatePromo`, `placeOrder`,
  `submitReceipt` and `verifyPayment`. `placeOrder` recalculates prices, stock and discounts on
  the server so totals cannot be tampered with in the browser.

---

## Deploying to Firebase Hosting

Both apps are deployed as static sites to a single Firebase project, each on its own hosting site:

| App | Firebase site | URL |
| --- | --- | --- |
| Storefront | `nanacrumbsonline` | https://nanacrumbsonline.web.app |
| Back office | `nanacrumbsadmin` | https://nanacrumbsadmin.web.app |

### How it works

Both apps use `output: "export"` in `next.config.ts`, so `npm run build` writes a fully static
site to `customer/out` and `admin/out`. All live data is fetched from Firestore **in the browser**
by the client SDK, which is why no Node server is needed.

The homepage, product page and order page are pre-rendered shells. Because a static export cannot
emit a page per product or order, Firebase Hosting rewrites every deep link to one shell
(`rewrites` in `firebase.json`) and the page reads the real slug/id from the URL.

### One-time setup

```bash
npm install -g firebase-tools
firebase login
firebase use nanacrumbs-1194b
```

`.firebaserc` already maps the two hosting targets to the sites above. If you ever create the
sites fresh, register them once:

```bash
firebase hosting:sites:create nanacrumbsonline --project nanacrumbs-1194b
firebase hosting:sites:create nanacrumbsadmin --project nanacrumbs-1194b
firebase target:apply hosting customer nanacrumbsonline --project nanacrumbs-1194b
firebase target:apply hosting admin nanacrumbsadmin --project nanacrumbs-1194b
```

### Deploying

```bash
npm run build
firebase deploy --only hosting
# or individually:
firebase deploy --only hosting:customer
firebase deploy --only hosting:admin
```

Rules, indexes, storage and functions deploy separately:

```bash
firebase deploy --only firestore:rules,firestore:indexes,storage,functions
```

### After the first deploy

1. In **Firebase Console → Authentication → Settings → Authorized domains**, confirm both
   `nanacrumbsonline.web.app` and `nanacrumbsadmin.web.app` are listed (Firebase adds `*.web.app`
   automatically, but check).
2. Environment variables are baked in at build time — `NEXT_PUBLIC_*` values must be present in
   the shell before `npm run build`. They live in `customer/.env.local` and `admin/.env.local`.
3. Set `NEXT_PUBLIC_ADMIN_URL` / `NEXT_PUBLIC_CUSTOMER_URL` to the production URLs (already done)
   so the cross-app links work.

> Note: because both apps use `output: "export"`, `next start` no longer applies — use
> `npm run dev` for local development and Firebase Hosting for production.

---

## Project structure

```
.
├── customer/                 # Storefront Next.js app (port 3100)
│   └── src/app/(store)/      # Home, products, cart, checkout, orders, custom requests, account
├── admin/                    # Back office Next.js app (port 3101)
│   └── src/app/(dashboard)/  # Dashboard and every management module
├── shared/                   # Shared package imported by both apps
│   └── src/
│       ├── types.ts          # Domain types
│       ├── seed.ts           # Demo products, categories, promos, settings
│       ├── data/             # Local (demo) and Firestore providers
│       ├── firebase/         # Client init + receipt upload helper
│       ├── auth.tsx / cart.tsx / toast.tsx
│       └── components/       # Reusable UI (images, badges, steppers, empty states)
├── functions/                # Cloud Functions (Node 20, JavaScript)
├── firebase.json
├── firestore.rules / firestore.indexes.json
├── storage.rules
└── package.json              # npm workspaces + dev scripts
```

Each app has thin re-export files under `src/lib` and `src/components/ui` that point at the shared
package, so imports stay short (`@/lib/data`, `@/components/ui/StatusBadge`).

---

## Admin modules

- **Dashboard** — revenue, pending payments, pickups today, new requests, 7-day chart, low stock.
- **Orders** — filter/search, expandable rows, receipt preview, payment verify/reject, status flow.
- **Products** — create/edit/delete, pricing, stock, lead time, availability and featured toggles.
- **Categories** — visual editor, display order, product counts, safe delete.
- **Inventory** — stock adjustments, inventory value, low/out-of-stock filters.
- **Promotions** — percentage or fixed discounts, minimum spend, usage limits, expiry, pause.
- **Pickup schedule** — day-by-day counter plan with per-slot capacity and one-click pickup.
- **Customers** — searchable list, lifetime spend, order history, repeat-customer flags.
- **Custom requests** — quote, reply, accept, decline and fulfil bespoke orders.
- **Sales analytics** — period comparison, revenue trend, best sellers, status/payment mix.
- **Reports** — CSV exports for orders, customers, inventory and custom requests.
- **Settings** — bakery details, announcement, pickup capacity, lead time, pause ordering.

The storefront reads the same settings, so pausing orders from the back office immediately disables
checkout and shows a paused banner.

---

## Notes

- Currency is Philippine pesos (`₱`); the bakery is **pickup-only** in Quezon City.
- Receipts in demo mode are compressed to data URLs; with Firebase they upload to Storage.
- `ProductImage` uses plain `<img>` tags so remote Unsplash photos work without extra config.
- Windows PowerShell blocks `npm.ps1`; use `npm.cmd run dev` if you hit an execution-policy error.
"# nanacrumbs" 
