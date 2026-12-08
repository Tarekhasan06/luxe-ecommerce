# LUXE — Premium MERN E-Commerce Platform

A production-style, full-stack e-commerce platform built with **MongoDB, Express, React and Node.js**. Designed to look and feel like a real commercial storefront — dark, premium visual language, smooth Framer Motion animations, and a fully modular codebase — with a complete customer-facing storefront plus a full admin back office.

---

## ✨ Features

**Customer-facing**
- Registration / login / logout with JWT auth (httpOnly cookie + bearer token)
- Product browsing with search, category/subcategory filters, price range, sorting, pagination
- Rich product detail pages: image gallery, price + discount, stock, ratings & reviews, related products
- Cart (add/remove/update quantity, live totals) and Wishlist (with "move to cart")
- Checkout: multiple shipping addresses, Cash on Delivery or Online payment, coupon codes
- Order tracking: Pending → Confirmed → Processing → Shipped → Delivered, with cancellation while eligible
- Verified-purchase-only product reviews with star ratings
- Profile management: personal info, saved addresses, password change, order history
- Contact/support form, FAQ accordion, and a lightweight live-chat UI shell

**Admin panel** (`/admin`, role-protected)
- Dashboard: revenue, order counts, user/product counts, 7-day revenue chart, status breakdown, top products, recent orders
- Product CRUD (images, pricing, stock, flags for Featured/Trending/New Arrival)
- Category & subcategory management
- Order management with status updates and order detail drill-down
- User management (promote/demote admin, activate/deactivate, delete)
- Review moderation (approve/hide/delete)
- Coupon management (percentage/fixed, usage limits, expiry)

---

## 🏗 Tech Stack

| Layer    | Tech |
|----------|------|
| Frontend | React 19, Vite, React Router, Redux Toolkit, Tailwind CSS, Framer Motion, Axios, React Hot Toast |
| Backend  | Node.js, Express, Mongoose, JWT, bcryptjs, Helmet, express-rate-limit, express-mongo-sanitize |
| Database | MongoDB |

---

## 📁 Project Structure

```
luxe-ecommerce/
├── server/                  # Express + MongoDB API
│   ├── src/
│   │   ├── config/          # DB connection
│   │   ├── models/          # Mongoose schemas (User, Product, Category, Order, Review, Coupon, Inquiry)
│   │   ├── controllers/     # Route handlers
│   │   ├── routes/          # Express routers
│   │   ├── middleware/      # auth (JWT), error handling
│   │   ├── utils/           # token helpers, query/API-feature builder
│   │   └── seed/            # Database seed script (sample products, admin user, coupons)
│   └── .env.example
└── client/                  # React (Vite) SPA
    └── src/
        ├── api/              # Axios wrappers per domain
        ├── components/       # layout, common, product, cart, order, home, admin
        ├── pages/            # route-level views (+ pages/admin for the back office)
        ├── store/            # Redux Toolkit slices (auth, cart, wishlist)
        ├── hooks/, utils/
        └── .env.example
```

Both halves are fully modular — new models/routes/pages can be dropped in without touching existing code.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A running MongoDB instance (local `mongod`, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

### 1. Backend setup

```bash
cd server
cp .env.example .env     # then edit .env — at minimum set MONGO_URI and JWT_SECRET
npm install
npm run seed             # creates an admin user, demo customer, categories, 20 sample products, 2 coupons
npm run dev               # starts the API on http://localhost:5000
```

Seeded accounts (also printed to the console after `npm run seed`):
- **Admin:** `admin@luxe.com` / `Admin@12345`
- **Demo customer:** `customer@luxe.com` / `Customer@123`

### 2. Frontend setup

```bash
cd client
cp .env.example .env      # VITE_API_URL defaults to http://localhost:5000/api
npm install
npm run dev                # starts the SPA on http://localhost:5173
```

Open `http://localhost:5173` — the storefront talks to the API at the URL configured in `client/.env`.

### 3. Production build

```bash
cd client && npm run build   # outputs static assets to client/dist
cd server && npm start        # run the API with NODE_ENV=production
```

Serve `client/dist` from any static host (Vercel/Netlify/Nginx/S3+CloudFront) and point `VITE_API_URL` at your deployed API's origin.

---

## 🔐 Environment Variables

**server/.env**

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign JWTs — use a long random string in production |
| `JWT_EXPIRES_IN` | Token lifetime (default `7d`) |
| `CLIENT_URL` | Frontend origin, used for CORS |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | Used only by the seed script to bootstrap the admin account |
| `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` | Placeholders — wire up a real payment provider here for the "Online Payment" flow |

**client/.env**

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the backend API |

---

## 💳 Payments

"Online Payment" is implemented end-to-end as a selectable checkout path and is marked paid at order-creation time as a placeholder — this is the integration point for a real gateway (Stripe, SSLCommerz, bKash, etc.). Swap the logic in `server/src/controllers/orderController.js` (`placeOrder`) and `markOrderAsPaid` for your provider's SDK/webhook flow; the data model (`isPaid`, `paidAt`, `paymentResult`) is already in place. Cash on Delivery works as a complete flow today.

---

## 🧱 Notes on Scalability

- Clean separation of models/controllers/routes/middleware makes it straightforward to add new resources.
- `ApiFeatures` utility centralizes search/filter/sort/pagination logic for reuse across list endpoints.
- Redux Toolkit slices are domain-scoped (auth/cart/wishlist) so new client state can be added without touching existing slices.
- All list/detail pages use consistent loading, empty, and error states — new pages can reuse the same primitives (`PageLoader`, `EmptyState`, `ProductGridSkeleton`, toast notifications).
