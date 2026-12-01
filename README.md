# ChillDrop

ChillDrop is a full-stack quick-commerce web application for party ice, craft tonic water, club soda, margarita mixes, bitters, dehydrated citrus garnishes, party bundles, and non-alcoholic party essentials.

The app estimates delivery time from verified service areas. It does not guarantee a fixed delivery time.

> Catalog prices currently use development sample data. Products labelled "Sample price · unverified" should not be treated as verified retail prices until they are reviewed and updated by the operator.

## Features

- Customer registration and login
- Product search, category filtering, stock filtering, sorting, and price filtering
- Pack-size variants and internal SKU management
- Persistent shopping cart and server-computed checkout
- Address validation and PIN-code-based delivery-area checks
- Atomic stock updates and server-side pricing
- Customer orders and an administrator dashboard
- Delivery-area, discount, product, bundle, customer, and order management
- Cash-on-delivery and optional Razorpay online payments
- Optional AI voice shopping with OpenAI Realtime
- Responsive light and dark themes

## Technology Stack

### Frontend

| Technology | Purpose |
| --- | --- |
| React 19 | Component-based customer and admin interfaces |
| TypeScript | Static typing |
| Vite 8 | Development server and production bundling |
| React Router 7 | Client-side routing |
| Tailwind CSS 4 | Utility-first styling |
| Axios | HTTP API communication |
| Leaflet / React Leaflet | Maps and location selection |
| Lucide React | Icons |
| Vitest | Frontend unit and component tests |

### Backend

| Technology | Purpose |
| --- | --- |
| Node.js 22 | JavaScript runtime |
| Express 4 | REST API framework |
| TypeScript | Static typing and server validation |
| Prisma 6 | PostgreSQL schema, migrations, and database access |
| PostgreSQL 14+ | Persistent application data |
| Zod | Environment and request validation |
| bcryptjs | Password hashing |
| JSON Web Tokens | Authentication cookies and sessions |
| Helmet | Security HTTP headers |
| express-rate-limit | API request throttling |
| Vitest | Backend unit and API tests |

### Integrations

| Integration | Purpose |
| --- | --- |
| Razorpay | Optional online payments and webhooks |
| India Post API | PIN-code postal information |
| Geoapify | Optional reverse geocoding and address search |
| OpenAI Realtime | Optional voice shopping assistant |

## Project Structure

```text
.
├── client/                 # React, Vite, and frontend tests
├── server/                 # Express API, Prisma, and backend tests
│   ├── prisma/             # Schema, migrations, seed, and catalog data
│   └── src/                # API routes, services, middleware, and utilities
├── package.json            # Root development scripts
├── SETUP.md                # Local installation guide
└── README.md
```

## Local Setup

Requirements:

- Node.js 22.12 or newer
- PostgreSQL 14 or newer
- npm

Follow [SETUP.md](SETUP.md) for platform-specific installation instructions.

The normal setup flow is:

```bash
npm run install:all

cd server
npx prisma generate
npx prisma migrate deploy
npm run db:seed
cd ..

npm run dev
```

Development URLs:

- Web application: http://localhost:5173
- API: http://localhost:4000
- API health check: http://localhost:4000/api/health

## Environment Configuration

Create the environment files from their examples:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

### Server environment

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | JWT signing secret; use at least 32 characters |
| `CLIENT_ORIGIN` | Allowed frontend origin |
| `PORT` | API port, normally `4000` |
| `SEED_ADMIN_EMAIL` | Admin account created or promoted by the seed |
| `SEED_ADMIN_PASSWORD` | Strong password for the seeded admin |
| `ALLOW_SAMPLE_PRICES` | Controls whether sample catalog prices remain visible |
| `TAX_RATE_BPS` | Tax rate in basis points |
| `DELIVERY_FEE_MINOR` | Delivery fee in minor currency units |
| `FREE_DELIVERY_THRESHOLD_MINOR` | Free-delivery threshold in minor currency units |
| `ENABLE_COD` | Enables or disables cash on delivery |
| `GEOAPIFY_API_KEY` | Server-side address lookup and reverse geocoding |
| `RAZORPAY_KEY_ID` | Razorpay test or live public key |
| `RAZORPAY_KEY_SECRET` | Razorpay secret key; server only |
| `RAZORPAY_WEBHOOK_SECRET` | Razorpay webhook secret |
| `OPENAI_API_KEY` | OpenAI key for the optional voice assistant |

### Client environment

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Optional direct API URL; leave unset for the local Vite proxy |
| `VITE_GEOAPIFY_API_KEY` | Public browser key for map tiles |

Never place private keys or passwords in `VITE_` variables. Vite includes these values in the browser bundle.

## Catalog and Content

Catalog data is maintained in:

- `server/prisma/catalog.ts`
- `server/prisma/catalog-media.ts`

Run the catalog seed with:

```bash
cd server
npm run db:seed
```

The seed creates categories, products, bundles, sample delivery areas, discount codes, and the configured administrator.

To verify local image references:

```bash
cd server
npm run catalog:check-images
```

## API Overview

All application endpoints use the `/api` prefix.

| Area | Main endpoints |
| --- | --- |
| Authentication | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me` |
| Products | `/api/products`, `/api/products/:idOrSlug`, `/api/categories`, `/api/search/suggest` |
| Cart | `/api/cart/quote`, `/api/cart/items`, `/api/cart/items/:id` |
| Orders | `/api/orders`, `/api/orders/:id`, `/api/orders/:id/status` |
| Addresses | `/api/addresses`, `/api/addresses/validate` |
| Delivery | `/api/pincode/:pin`, `/api/delivery/check`, `/api/delivery/areas` |
| Administration | `/api/admin/stats`, `/api/admin/bundles`, `/api/admin/discounts`, `/api/admin/customers` |
| Payments | `/api/payments/config`, `/api/payments/razorpay/*` |
| Voice assistant | `/api/voice/status`, `/api/voice/session`, `/api/voice/tool` |

The API health endpoint is `GET /api/health`.

## Architecture

- Prices and totals are calculated on the server.
- Checkout accepts product IDs and quantities; client-supplied prices are not trusted.
- Stock is reduced atomically to prevent overselling.
- Cancelling an order restores reserved stock.
- Passwords are stored only as bcrypt hashes.
- Authentication uses an HTTP-only, same-site cookie.
- User roles are rechecked from the database on every request.
- Customer order access is restricted by ownership.
- Address snapshots are stored immutably with orders.
- Zod validates environment variables and request input.
- Helmet, CORS allowlisting, and rate limits protect the API.

## Testing

Run the complete test suite:

```bash
npm test
```

Run each suite separately:

```bash
cd server
npm test

cd ../client
npm test
```

Server tests use `icemixers_ci` and truncate it. Never point `TEST_DATABASE_URL` at the main database.

Configure the test database when needed:

```bash
export TEST_DATABASE_URL="postgresql://USER@localhost/icemixers_ci?host=/var/run/postgresql&schema=public"
```

## Production Deployment

ChillDrop can be deployed with the Express API on Render and the React frontend on Vercel.

### API on Render

| Setting | Recommended value |
| --- | --- |
| Root directory | `server` |
| Build command | `npm install --include=dev && npx prisma generate && npm run build && npx prisma migrate deploy` |
| Start command | `npm start` |
| Health check | `/api/health` |

Required production environment variables include:

- `DATABASE_URL`
- `JWT_SECRET`
- `NODE_ENV=production`
- `CLIENT_ORIGIN`
- `SEED_ADMIN_EMAIL`
- `SEED_ADMIN_PASSWORD`
- `ALLOW_SAMPLE_PRICES` while sample catalog prices remain in use

### Web app on Vercel

| Setting | Recommended value |
| --- | --- |
| Root directory | `client` |
| Framework | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |

The recommended setup uses the Vercel `/api/*` rewrite to keep the frontend and API on the same origin. Leave `VITE_API_URL` unset and configure the API destination in `client/vercel.json`.

For direct cross-site API calls:

1. Set `VITE_API_URL` at build time.
2. Set `CLIENT_ORIGIN` to the exact frontend origin.
3. Set `COOKIE_SAMESITE=none`.

Vite environment variables are public and must never contain secrets.

## Payments

Razorpay payments are optional. For test mode, configure:

- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`
- `RAZORPAY_WEBHOOK_SECRET`

Add the webhook endpoint `https://YOUR-BACKEND/api/payments/razorpay/webhook` to the Razorpay dashboard and subscribe to:

- `payment.captured`
- `order.paid`
- `payment.failed`

Live Razorpay keys are refused unless `RAZORPAY_ALLOW_LIVE=true`.

## Voice Shopping

The optional AI voice assistant uses WebRTC with a WebSocket fallback. It can search products and modify the customer's cart, but cannot place orders or take payments.

Set `OPENAI_API_KEY` on the server to enable it. The permanent key remains server-side; browsers receive only short-lived session secrets.

## Troubleshooting

### API returns HTTP 502

- Confirm PostgreSQL is running.
- Confirm `DATABASE_URL` is correct.
- Start both applications with `npm run dev`.
- Check whether port `4000` is already in use.

### Database connection fails

- Confirm the role and database exist.
- Confirm the migration user owns or can create objects in the `public` schema.
- Run `npx prisma migrate deploy` from `server/`.

### Frontend cannot reach the API

- Leave `VITE_API_URL` unset for local development.
- Confirm Vite is running on port `5173`.
- Confirm the API is running on port `4000`.
- For direct production calls, configure CORS and cross-site cookies correctly.

### Port already in use

Stop the process using port `4000` or `5173`, or change `PORT` in `server/.env`.

## Operator Checklist

- Replace sample catalog prices with verified prices.
- Replace sample delivery areas with actual service coverage.
- Upload licensed or owner-supplied product photographs.
- Replace the seeded administrator password.
- Configure payment and webhook credentials only when online payments are required.
- Configure optional Geoapify and OpenAI integrations.
