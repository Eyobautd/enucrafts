# Atelier Aria — Frontend + Backend Setup

A responsive React + TypeScript storefront for a premium handmade art boutique. The frontend is complete, and Phase 1 of the Express/Mongoose backend is now set up separately.

## Included

- Responsive home, shop, product details, cart, checkout, about, contact, custom-order, account, wishlist, and admin pages
- Persistent cart and wishlist state using `localStorage`
- Catalog search, category filters, price range, availability, and sorting
- Stock-aware quantity controls
- Guest checkout demonstration with no payment processing
- Local demo account and custom-request/contact validation
- Sample product data clearly marked as demonstration data
- Tailwind CSS design system with warm cream, terracotta, sage, and dusty-pink tokens

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite. The primary storefront routes are under `/`; the frontend admin demo is at `/admin`.

## Backend setup (Phase 1)

```bash
cd backend
npm install
copy .env.example .env
npm run dev
```

Set `MONGO_URI` in `backend/.env` to your MongoDB connection string. `FRONTEND_URL` accepts a comma-separated list of allowed frontend origins.

For a local MongoDB installation, use:

```text
MONGO_URI=mongodb://127.0.0.1:27017/enucraft
```

For MongoDB Atlas:

1. Create a free Atlas cluster.
2. Create a database user with a password.
3. Add your current IP address to Network Access.
4. In Atlas, choose Connect → Drivers → Node.js and copy the connection string.
5. Replace `<username>`, `<password>`, and the database name with your values.
6. Store the final URI only in `backend/.env`.

Example Atlas URI shape:

```text
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/enucraft?retryWrites=true&w=majority
```

Never put a real Atlas username/password in frontend code, README examples, commits, or `backend/.env.example`.

The backend currently provides:

- Express server
- MongoDB/Mongoose connection
- CORS allowlist
- JSON/form parsing
- Centralized error handling
- Health endpoint at `GET /api/health`

Phase 2 database models are now included:

- User
- Category
- Product
- Order
- CustomRequest
- Review
- Wishlist

The models include timestamps, validation, enums, ObjectId relationships, indexes, passwordHash exclusion, guest order support, order number generation, and duplicate wishlist/review protection.

Phase 3 product/category read APIs are now included:

- `GET /api/products`
- `GET /api/products/search?search=...`
- `GET /api/products/:id`
- `GET /api/categories`
- `GET /api/categories/:id`
- `POST /api/products` — disabled until Phase 4 admin authentication
- `PATCH /api/products/:id` — disabled until Phase 4 admin authentication
- `DELETE /api/products/:id` — disabled until Phase 4 admin authentication
- `POST /api/categories` — disabled until Phase 4 admin authentication
- `PATCH /api/categories/:id` — disabled until Phase 4 admin authentication
- `DELETE /api/categories/:id` — disabled until Phase 4 admin authentication

`GET /api/products` supports `search`, `category`, `minPrice`, `maxPrice`, `sort`, `page`, and `limit`.

Product/category POST, PATCH, and DELETE routes are intentionally disabled until Phase 4 authentication is implemented. They return `401` with an explicit admin-authentication-required message and never trust a frontend role.

Checkout, orders, payments, authentication, and frontend integration are intentionally not implemented yet; they begin in later phases.

## Production build

```bash
npm run build
npm run preview
```

## Phase 2 model tests

Create `backend/.env` from `backend/.env.example`, set `MONGO_URI` to a development MongoDB database, then run:

```bash
cd backend
npm run test:models
```

To seed clearly labeled development records only when both categories and products are empty:

```bash
cd backend
npm run seed:development
```

The seed script skips if either categories or products already contain records. It never deletes existing records.

The script creates temporary category, product, user, guest order, wishlist, and custom request records. It verifies valid creation and the requested negative-price, negative-stock, invalid-order-status, invalid-rating, and duplicate-wishlist validation cases. It deletes only the temporary records it created and does not delete existing database records.

## Structure

- `src/components` — shared layout and product UI
- `src/context` — persistent cart and wishlist state
- `src/data` — clearly labeled sample catalog
- `src/pages` — customer-facing and admin page components
- `src/types.ts` — shared frontend data types
- `src/index.css` — Tailwind theme and reusable component styles
- `backend/config` — database connection configuration
- `backend/controllers` — route controller functions
- `backend/middleware` — centralized error handling
- `backend/models` — database models (added in later phases)
- `backend/routes` — Express route definitions
- `backend/utils` — reusable backend utilities
- `backend/server.js` — Express server entry point

## Notes

All products, user profiles, order references, and admin metrics are demonstration data. External product photography is loaded from Unsplash. Replace it with licensed business imagery before launch.

The checkout and account flows are frontend demonstrations only. Payment, order persistence, authentication, authorization, and backend APIs should be implemented in the next phase.
