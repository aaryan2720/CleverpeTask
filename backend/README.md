# CleverPe Backend

Express and MongoDB backend for the CleverPe application. It provides admin authentication and APIs to manage customers, merchants, and lenders.

## Contents

- [Quick start](#quick-start)
- [Configuration](#configuration)
- [API reference](#api-reference)
  - [Conventions and access control](#conventions-and-access-control)
  - [Health and authentication](#health-and-authentication)
  - [Customers](#customers)
  - [Merchants](#merchants)
  - [Lenders](#lenders)
- [Data model overview](#data-model-overview)
- [Seed data](#seed-data)
- [Project structure](#project-structure)

## Quick start

### Requirements

- Node.js and npm
- A MongoDB database

### Install and configure

Run these commands from the `backend` directory:

```powershell
npm install
Copy-Item .env.example .env
```

Set the environment variables in `.env`, then start the server:

```powershell
node index.js
```

The server connects to MongoDB before listening. Connection failures are logged and stop the process.

> **Start-script note:** `package.json` currently points its `start` and `dev` scripts to `server.js`, which is not present. Use `node index.js` unless those scripts are updated.

## Configuration

| Variable | Purpose | Default / requirement |
| --- | --- | --- |
| `PORT` | Express listening port | `5000` |
| `NODE_ENV` | Environment label returned by `/health` | `development` |
| `MONGODB_URI` | MongoDB connection string | Required |
| `CLIENT_URL` | Allowed origin for credentialed CORS | `http://localhost:5173` |
| `JWT_SECRET` | Signs and verifies authentication tokens | Required for authentication |
| `JWT_EXPIRES_IN` | JWT lifetime | `7d` |
| `COOKIE_SECURE` | Enables the cookie `Secure` attribute when set to `true` | `false` |
| `COOKIE_SAME_SITE` | Cookie `SameSite` value | `lax` |

The authentication cookie is named `cleverpe_token`, is HTTP-only, and expires after seven days. For cross-site deployment, configure `CLIENT_URL`, `COOKIE_SECURE`, and `COOKIE_SAME_SITE` to match the frontend and HTTPS setup.

## API reference

The default local server URL is `http://localhost:5000`. Requests and responses use JSON unless indicated otherwise.

### Conventions and access control

- Authentication uses the `cleverpe_token` cookie. Browser clients must send requests with credentials enabled.
- Customer, merchant, and lender APIs require an authenticated admin. Missing or invalid authentication returns `401`; an authenticated non-admin receives `403`. The current `User` schema only permits the `ADMIN` role.
- Login is rate limited to 10 attempts per 15 minutes.
- Successful resource responses generally include `success: true` and put the resource or list in `data`. Errors generally include `success: false` and a `message`.
- Invalid IDs, invalid statuses, and schema validation errors generally return `400`; missing resources return `404`; duplicate unique values return `409` where handled.
- Customer, merchant, and lender deletion is soft deletion (`isDeleted: true`); deleted records are excluded from normal list/detail queries.
- The backend has no Swagger/API documentation UI configured, despite Swagger packages being listed as dependencies.

### Route summary

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Health/status response |
| `POST` | `/api/auth/login` | Public, rate limited | Sign in as an admin |
| `POST` | `/api/auth/logout` | Public | Clear the authentication cookie |
| `GET` | `/api/auth/me` | Authenticated | Get the current admin |
| `POST` | `/api/customers` | Admin | Create customer |
| `GET` | `/api/customers` | Admin | List/search/filter customers |
| `GET` | `/api/customers/:id` | Admin | Get customer |
| `GET` | `/api/customers/:id/orders` | Admin | Get customer order history |
| `PUT` | `/api/customers/:id` | Admin | Update customer |
| `DELETE` | `/api/customers/:id` | Admin | Soft-delete customer |
| `POST` | `/api/merchants` | Admin | Create merchant |
| `GET` | `/api/merchants` | Admin | List/search/filter merchants |
| `GET` | `/api/merchants/:id` | Admin | Get merchant |
| `PUT` | `/api/merchants/:id` | Admin | Update merchant |
| `DELETE` | `/api/merchants/:id` | Admin | Soft-delete merchant |
| `POST` | `/api/lenders` | Admin | Create lender |
| `GET` | `/api/lenders` | Admin | List/search/filter lenders |
| `GET` | `/api/lenders/:id` | Admin | Get lender |
| `PUT` | `/api/lenders/:id` | Admin | Update lender |
| `DELETE` | `/api/lenders/:id` | Admin | Soft-delete lender |

### Health and authentication

#### `GET /health`

Public endpoint. Returns a success message, current ISO timestamp, and environment (`NODE_ENV`, or `development`).

#### `POST /api/auth/login`

Public endpoint; limited to 10 attempts per 15 minutes.

```json
{
  "email": "admin@example.com",
  "password": "your-password"
}
```

Looks up an admin using the normalized email, checks that the account is active and the bcrypt password matches, updates `lastLoginAt`, and sets the authentication cookie. Returns the user's `id`, `name`, `email`, and `role`.

Responses include `400` for missing fields, `404` when no admin is found, `401` for an inactive account or invalid password, and `500` for an internal error.

#### `POST /api/auth/logout`

Public endpoint. Clears the authentication cookie.

#### `GET /api/auth/me`

Requires the authentication cookie. Returns the current user's `id`, `name`, `email`, and `role`.

### Customers

All customer endpoints require admin authentication.

#### Customer routes

| Method and path | Behavior |
| --- | --- |
| `POST /api/customers` | Create a customer; returns `201`. |
| `GET /api/customers` | List customers with pagination, search, and filters. |
| `GET /api/customers/:id/orders` | Return the customer summary and their orders, newest first; merchant and settlement-lender summaries are populated. |
| `GET /api/customers/:id` | Return one non-deleted customer; creator/updater summaries are populated. |
| `PUT /api/customers/:id` | Update the supplied allowed fields and record the updater. |
| `DELETE /api/customers/:id` | Soft-delete the customer. |

#### Create and update fields

`POST /api/customers` requires `fullName`, `email`, `phone`, `city`, and `address`. `status` and `registrationDate` are optional. `PUT` accepts any subset of these fields.

The customer schema requires a 2–80 character name, valid email, phone, city up to 60 characters, and address up to 250 characters. Status defaults to `ACTIVE` and may be `ACTIVE` or `INACTIVE`. Customer emails are not explicitly unique in the schema. `createdBy` and `updatedBy` are assigned from the authenticated admin.

#### List and order-history queries

Both `GET /api/customers` and `GET /api/customers/:id/orders` accept `page` and `limit`. Defaults are `page=1` and `limit=10`; page is at least 1 and limit is bounded to 1–100.

`GET /api/customers` also accepts:

| Query | Behavior |
| --- | --- |
| `search` | Case-insensitive match against name, email, phone, or city. |
| `status` | Filter by `ACTIVE` or `INACTIVE`. |
| `city` | Exact, case-insensitive city match. |

The customer-list pagination object contains `currentPage`, `limit`, `totalCustomers`, and `totalPages`. Order history contains `currentPage`, `limit`, `totalOrders`, and `totalPages`.

### Merchants

All merchant endpoints require admin authentication.

#### Merchant routes

| Method and path | Behavior |
| --- | --- |
| `POST /api/merchants` | Create a merchant; returns `201`. Duplicate email returns `409`. |
| `GET /api/merchants` | List merchants with pagination, search, and filters. |
| `GET /api/merchants/:id` | Return one non-deleted merchant; creator/updater summaries are populated. |
| `PUT /api/merchants/:id` | Update the supplied allowed fields and record the updater. |
| `DELETE /api/merchants/:id` | Soft-delete the merchant. |

#### Create and update fields

`POST /api/merchants` requires `businessName`, `ownerName`, `email`, `phone`, `businessAddress`, `city`, and `businessCategory`. `status` is optional. `PUT` accepts any subset of those fields, including `status`.

Status defaults to `ACTIVE` and may be `ACTIVE` or `INACTIVE`. Email is unique. Creator/updater references are assigned from the authenticated admin.

#### List queries

`GET /api/merchants` accepts `page` (default `1`), `limit` (default `10`, bounded to 1–100), `search`, `status`, and `city`.

- `search` is a case-insensitive match against business name, owner name, email, or city.
- `city` is a case-insensitive substring match.
- `status` accepts `ACTIVE` or `INACTIVE`.

The pagination object contains `totalMerchants`, `currentPage`, `totalPages`, `limit`, `hasNextPage`, and `hasPrevPage`.

### Lenders

All lender endpoints require admin authentication.

#### Lender routes

| Method and path | Behavior |
| --- | --- |
| `POST /api/lenders` | Create a lender; returns `201`. Duplicate lender code returns `409`. |
| `GET /api/lenders` | List lenders with pagination, search, and status filter. |
| `GET /api/lenders/:id` | Return one non-deleted lender; creator/updater summaries are populated. |
| `PUT /api/lenders/:id` | Update the supplied allowed fields and record the updater. |
| `DELETE /api/lenders/:id` | Soft-delete the lender. |

#### Create and update fields

`POST /api/lenders` requires `lenderName` and `lenderCode`. `email`, `phone`, and `status` are optional. `PUT` accepts any subset of these fields.

Status defaults to `ACTIVE` and may be `ACTIVE` or `INACTIVE`. Lender code is unique and normalized to uppercase. Creator/updater references are assigned from the authenticated admin.

#### List queries

`GET /api/lenders` accepts `page` (default `1`), `limit` (default `10`, bounded to 1–100), `search`, and `status`.

- `search` is a case-insensitive match against lender name, code, or email.
- `status` accepts `ACTIVE` or `INACTIVE`.

The pagination object contains `currentPage`, `limit`, `totalLenders`, and `totalPages`.

## Data model overview

All models use Mongoose timestamps (`createdAt` and `updatedAt`).

| Model | Responsibility and notable fields |
| --- | --- |
| `User` | Admin accounts; unique email, bcrypt `passwordHash` (excluded by default from queries), `ADMIN` role, account status, and `lastLoginAt`. |
| `Customer` | Customer profile, registration date, status, soft-delete flag, and creator/updater references. |
| `Merchant` | Business profile, unique email, category/location/status, soft-delete flag, and audit references. |
| `Lender` | Financing partner name, unique uppercase lender code, optional contact details, status, soft-delete flag, and audit references. |
| `Item` | Merchant-owned catalog item; unique item code, status, stock, and price stored as integer paise. |
| `Order` | Customer/merchant references, item snapshots, totals, EMI details, settlement, order status/date, and audit references. Monetary values are integer paise. The schema checks that settlement merchant matches the order merchant. |

Relationships represented by the models:

```text
User ── audit fields ── Customer / Merchant / Lender / Item / Order
Merchant ── owns ── Item
Order ── references ── Customer, Merchant, Item, Lender
```

Order statuses are `PLACED`, `PROCESSING`, `DELIVERED`, and `CANCELLED`. Settlement payment statuses are `PENDING`, `PROCESSING`, `PAID`, and `FAILED`. Supported EMI tenures are 3, 6, 9, 12, 18, and 24 months.

`Order` and `Item` models are present and populated by the seed script, but there are no order or item API routes/controllers yet.

## Seed data

From the `backend` directory, configure `MONGODB_URI` and run:

```powershell
node seed/seed.js
```

> **Warning:** This script deletes all existing documents in `Order`, `Item`, `Customer`, `Lender`, `Merchant`, and `User` before inserting demo data. Do not run it against a database whose contents must be preserved.

The script creates:

| Collection | Count |
| --- | ---: |
| Admin users | 2 |
| Merchants | 25 |
| Lenders | 25 |
| Customers | 50 |
| Items | 150 |
| Orders | 625 |

Seeded admin credentials are `admin@cleverpe.com` / `Admin@123` and `ops@cleverpe.com` / `Ops@1234`. These are for local/demo data only; replace or remove them before production use. Seeded order prices, EMI, and settlement amounts are in paise. The script prints a summary and disconnects from MongoDB when complete.

There is no `seed` npm script currently configured. `seed/README.md` contains an older `npm run seed` instruction; use `node seed/seed.js`.

## Project structure

```text
backend/
├── index.js                         # Express setup, API mounts, health route, server startup
├── config/
│   └── db.js                        # MongoDB connection
├── middlewares/
│   └── authMiddleware.js            # JWT cookie authentication and admin authorization
├── models/
│   ├── User.js                      # Admin user schema
│   ├── Customer.js                  # Customer profile schema
│   ├── Merchant.js                  # Merchant/business schema
│   ├── Lender.js                    # Financing partner schema
│   ├── Item.js                      # Merchant catalog item schema
│   └── Order.js                     # Order, EMI, and settlement schemas
├── modules/
│   ├── auth/
│   │   ├── controllers/
│   │   │   └── authController.js    # Login, logout, current-user handlers
│   │   ├── routes/
│   │   │   └── authRoutes.js        # Auth routes and login rate limiter
│   │   └── utils/
│   │       └── tokenUtils.js        # JWT creation
│   ├── customer/
│   │   ├── controllers/
│   │   │   └── customerController.js # Customer CRUD and order-history handlers
│   │   └── routes/
│   │       └── customerRoutes.js    # Customer API routes
│   ├── lender/
│   │   ├── controllers/
│   │   │   └── lenderController.js  # Lender CRUD handlers
│   │   └── routes/
│   │       └── lenderRoutes.js      # Lender API routes
│   ├── merchant/
│   │   ├── controllers/
│   │   │   └── merchantController.js # Merchant CRUD handlers
│   │   └── routes/
│   │       └── merchantRoutes.js    # Merchant API routes
│   └── orders/                      # Placeholder files; no order API implementation
├── seed/
│   ├── seed.js                      # Destructive demo-data generator
│   └── README.md                    # Seed notes (contains a stale command)
├── Readme                          # Placeholder for Git-tracked folders
├── .env.example                     # Example environment configuration
├── .gitignore                       # Excludes dependencies, env files, logs, build output
├── package.json                     # Dependencies and npm scripts
└── package-lock.json                # Locked dependency versions
```

Runtime dependencies used by the implemented routes include Express, Mongoose, JWT, bcrypt, Helmet, CORS, cookie-parser, dotenv, and express-rate-limit. Swagger, Zod, and date-fns are declared in `package.json` but are not currently used by the implemented backend routes. Placeholder `Readme` files in module/model folders exist to keep otherwise empty folders in version control.
