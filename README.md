# MERN E-Commerce

A full-stack e-commerce application built with MongoDB, Express.js, React, and Node.js.

## Project Structure

```
mern-ecommerce/
├── backend/          # Express + MongoDB API
└── frontend/         # React application
```

## Quick Start

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI and Stripe keys
npm run seed      # seed sample products, users, coupons
npm run dev       # starts on http://localhost:5000
```

**Seeded accounts:**
- Admin: `admin@example.com` / `Admin@1234`
- Customer: `john@example.com` / `User@1234`

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env
# Add your Stripe publishable key to .env
npm start         # starts on http://localhost:3000
```

---

## Features Covered

### Frontend Architecture
- **Redux Toolkit** slices for cart, auth, orders, products
- **Route-level code splitting** via React.lazy + Suspense
- **React.memo + useCallback** on ProductCard to prevent unnecessary re-renders
- **Axios interceptor** for automatic JWT attachment and 401 redirect

### Cart & Pricing
- **Server-side price calculation** — prices always fetched from DB, never trusted from client
- **Guest cart** with session ID, merged into user cart on login
- **Coupon application** with usage limits and per-user redemption tracking

### Inventory & Orders
- **Atomic MongoDB transactions** — stock decrement and order creation in a single `withTransaction` block; rolls back on any failure
- **Order state machine** — strict transitions enforced server-side (e.g. Pending → Confirmed → Processing → Shipped → Delivered)

### Discounts & Coupons
- `usageLimit`, `perUserLimit`, and `redeemedBy` tracking with `$addToSet` for idempotent redemption
- `maxDiscountAmount` cap on percentage coupons
- `isCumulative` flag for stacking rules

### Payment Integration
- **Stripe Elements** — no raw card data ever touches the backend
- **Webhook signature verification** via `stripe.webhooks.constructEvent` before any order status update

### Database Design
- **Compound indexes** on products (category + price, category + rating), orders (user + createdAt)
- **Field projection** — password excluded from all user queries via `.select('-password')`
- **NoSQL injection protection** via `express-mongo-sanitize` applied globally

### Logging & Observability
- **Pino** structured JSON logging throughout (no console.log in production paths)
- **/api/health** endpoint checks live `mongoose.connection.readyState` and returns 503 if DB is down

### Security
- `helmet` for HTTP security headers
- `express-rate-limit` — global limiter (200 req/15 min) + strict auth limiter (20 req/15 min)
- `express-validator` for all request body validation
- JWT-based auth with admin role guard

---

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | — | Register user |
| POST | /api/auth/login | — | Login |
| GET | /api/auth/me | User | Get profile |
| GET | /api/products | — | List products (filter/sort/paginate) |
| GET | /api/products/:slug | — | Single product |
| POST | /api/products | Admin | Create product |
| PUT | /api/products/:id | Admin | Update product |
| DELETE | /api/products/:id | Admin | Soft-delete product |
| POST | /api/products/:id/reviews | User | Add review |
| GET | /api/cart | — | Get cart |
| POST | /api/cart | — | Add item |
| PUT | /api/cart/:productId | — | Update quantity |
| DELETE | /api/cart/:productId | — | Remove item |
| POST | /api/cart/merge | User | Merge guest cart on login |
| POST | /api/orders | User | Create order (atomic) |
| GET | /api/orders/myorders | User | My orders |
| GET | /api/orders/:id | User | Order detail |
| PUT | /api/orders/:id/status | Admin | Update order status |
| POST | /api/coupons/apply | — | Validate & apply coupon |
| POST | /api/payment/create-intent | User | Create Stripe payment intent |
| POST | /api/payment/webhook | — | Stripe webhook handler |
| GET | /api/health | — | Health check |
| GET | /api/admin/stats | Admin | Dashboard stats |
| GET | /api/admin/orders | Admin | All orders |
| GET | /api/admin/users | Admin | All users |

---

## Environment Variables

### Backend `.env`
```
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/mern_ecommerce
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
CLIENT_URL=http://localhost:3000
```

### Frontend `.env`
```
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_...
REACT_APP_API_URL=http://localhost:5000/api
```
