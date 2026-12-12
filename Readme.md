# CleverPe — BNPL & Merchant Financing Operations Platform

CleverPe is a full-stack internal operations and analytics platform for managing **Merchants**, **Customers**, **Lenders**, **EMI/Financing Orders**, **Settlements**, and **Financial Reports**.

- **Design Reference (Figma):** [cleverpe_task Figma Design](https://www.figma.com/design/UGMKjjtHkPcPiKZLHzgk5U/cleverpe_task?node-id=0-1&t=DuZt6N9KTZLwsImg-1)
- **Detailed Documentation:**
  - [Architecture & Thought Process](docs/architecture.md)
  - [Database Schema & ERD](docs/database-erd.md)
  - [Backend API Reference](docs/api-reference.md)
  - [Frontend Guide & Routing](docs/frontend-guide.md)

---

## Thought Process & Engineering Decisions

1. **Feature-Sliced Frontend Architecture**
   Every page under `frontend/src/pages/<pageName>/` follows a strict self-contained convention (`assets/`, `components/`, `service/`, `utils/`, `index.jsx`). Keeping page-specific API calls, formatters, and UI sections inside the page folder prevents cross-page coupling and makes swapping or updating endpoints straightforward.
2. **Modular Backend Domain Separation**
   The Express API is organized by business domain under `backend/modules/` (`auth`, `dashboard`, `orders`, `merchant`, `customer`, `lender`, `reportsAndSettlement`), each owning its controllers, routes, and module utilities while sharing Mongoose models (`backend/models/`) and auth middleware (`backend/middlewares/`).
3. **Integer Currency Representation (Paise)**
   Monetary fields (`price`, `subtotal`, `totalAmount`, `downPayment`, `financedAmount`, `monthlyEmi`, `paymentAmount`, `deductions`) are stored as integers in **paise** (`1 INR = 100 paise`) to avoid floating-point rounding drift during aggregations, settlements, and Excel report exports.
4. **Structured Date-Range Filtering (`startDate` / `endDate`)**
   Instead of passing ambiguous preset strings (`"this_month"`, `"this_week"`), frontend filters resolve ranges into explicit `{ startDate, endDate }` ISO date boundaries so dashboard analytics, orders, and settlement reports stay consistent across timezones and custom date selections.
5. **HTTP-Only Cookie JWT Authentication**
   Login issues a JWT stored in an HTTP-only cookie (`cleverpe_token` / cookie-parser + `credentials: true` in Axios) rather than exposing tokens in `localStorage`, protecting session credentials from XSS while supporting `/api/auth/me` session hydration.
6. **Time-Distributed Seeding for Realistic Analytics**
   `backend/seed/seed.js` seeds 50 customers, 25 merchants (each with at least 6 items and at least 25 orders), and 25 lenders distributed across a multi-week window (over a month) rather than a single timestamp, enabling meaningful trend charts, date filters, and settlement distributions.

---

## Database Entity-Relationship Diagram (ERD)

![CleverPe ERD](docs/erd.jpg)

### Core Collections & Embedded Subdocuments
- **`USER`**: Platform users (`name`, `email`, `passwordHash`, `role`, `accountStatus`, `lastLoginAt`, audit fields).
- **`MERCHANT`**: Registered merchants (`businessName`, `ownerName`, `email`, `phone`, `businessAddress`, `city`, `businessCategory`, `status`, `registrationDate`).
- **`LENDER`**: Financing partners (`lenderName`, `lenderCode`, `email`, `phone`, `status`).
- **`CUSTOMER`**: End buyers (`fullName`, `email`, `phone`, `city`, `address`, `status`, `registrationDate`).
- **`ITEM`**: Merchant catalog items (`itemCode`, `itemName`, `description`, `merchantId`, `price`, `stock`, `status`).
- **`ORDER`**: Financing/purchase orders (`orderId`, `customerId`, `merchantId`, `totalQuantity`, `totalAmount`, `orderStatus`, `orderDate`) containing embedded:
  - **`ORDER_ITEM[]`**: Line items (`itemId`, `itemName`, `quantity`, `unitPrice`, `subtotal`).
  - **`EMI_DETAILS`**: Financing terms (`schemeName`, `tenureMonths`, `monthlyEmi`, `downPayment`, `financedAmount`).
  - **`SETTLEMENT`**: Payout tracking (`lenderId`, `merchantId`, `paymentAmount`, `paymentStatus`, `settlementDate`, `transactionReference`, `deductions`).

See [docs/database-erd.md](docs/database-erd.md) for full field-level documentation.

---

## Folder Structure

```text
CleverpeTask/
├── Readme.md
├── docs/
│   ├── architecture.md
│   ├── api-reference.md
│   ├── database-erd.md
│   ├── erd.jpg
│   └── frontend-guide.md
├── backend/
│   ├── .env.example
│   ├── index.js
│   ├── package.json
│   ├── README.md
│   ├── config/
│   │   ├── db.js
│   │   └── swagger.js
│   ├── middlewares/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Item.js
│   │   ├── Lender.js
│   │   ├── Merchant.js
│   │   ├── Order.js
│   │   └── User.js
│   ├── modules/
│   │   ├── auth/                   # controllers/, routes/, utils/
│   │   ├── customer/               # controllers/, routes/
│   │   ├── dashboard/              # controllers/, routes/
│   │   ├── lender/                 # controllers/, routes/
│   │   ├── merchant/               # controllers/, routes/
│   │   ├── orders/                 # controllers/, routes/, utils/
│   │   ├── reportsAndSettlement/   # controllers/, routes/, utils/
│   │   └── utils/
│   │       └── dateUtils.js
│   └── seed/
│       ├── README.md
│       └── seed.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── App.css
        ├── index.css
        ├── main.jsx
        ├── api/
        │   ├── axiosInstance.js
        │   └── queryClient.js
        ├── assets/
        │   └── logo/
        │       └── cleverpe-logo.svg
        ├── components/             # Shared UI: Badge, Button, Card, CustomDateCalendar,
        │                           # Error, Grid, Pagination, SearchInput, Table,
        │                           # DeleteOrderModal, ProtectedRoute, StatusBadge
        ├── layouts/
        │   ├── app/                # Authenticated shell (Sidebar, Header, Outlet)
        │   └── public/             # Unauthenticated shell (Login)
        ├── pages/                  # Each page: assets/, components/, service/, utils/, index.jsx
        │   ├── createCustomer/
        │   ├── createMerchant/
        │   ├── createOrder/
        │   ├── dashboard/
        │   ├── getAllCustomers/
        │   ├── getAllLenders/
        │   ├── getAllMerchants/
        │   ├── getAllOrders/
        │   ├── getCustomerById/
        │   ├── getMerchantById/
        │   ├── getOrderById/
        │   ├── login/
        │   ├── myProfile/
        │   └── reports/
        ├── store/
        │   └── AuthContext.jsx
        └── utils/
            ├── currencyUtils.js
            └── dateUtils.js
```

---

## What Was Built

### Backend (`Express 5` + `Mongoose 9` + `Zod` + `Swagger`)
- **Authentication (`/api/auth`)**: Login, logout, current-user profile (`/me`) with `bcrypt` password hashing and JWT cookies, protected by `authMiddleware` and `express-rate-limit`.
- **Dashboard (`/api/dashboard`)**: KPI overview cards, order volume charts, settlement breakdowns, top merchants, and recent orders filtered by date range.
- **Orders (`/api/orders`)**: Full CRUD (`GET`, `POST`, `PUT`, `DELETE`) with KPI stats, search/status/merchant/date filters, pagination, item line-item totals, EMI breakdown, and settlement details.
- **Reports & Settlements (`/api/reports`)**: Settlement analytics, paginated settlement ledger, and ExcelJS (`.xlsx`) export.
- **Merchants, Customers & Lenders**: Listing, detail views, creation flows, and item catalogs.
- **API Docs & Health**: Swagger UI at `/api-docs` and health check at `/health`.

### Frontend (`React 19` + `Vite 8` + `Tailwind CSS v4` + `TanStack Query` + `Recharts`)
- **Authentication & Routing (`App.jsx`)**: Protected routes wrapped in `AppLayout` and `ProtectedRoute`, plus public `/login` route.
- **Dashboard (`/dashboard`)**: Real-time KPI summary cards, interactive order/revenue charts, top merchants, settlement status, and recent orders.
- **Order Management (`/orders`, `/orders/:id`, `/orders/:id/edit`)**: KPI cards, multi-filter bar (search, order ID, status, merchant, custom calendar date range), paginated table, order detail view, edit flow, and delete confirmation modal.
- **Reports & Settlements (`/reports`)**: Settlement summary metrics, filterable settlement table with clickable Order ID navigation, and Excel export.
- **Merchants, Customers, Lenders & Profile**: Full directory views, detail pages, creation forms (`/merchants/new`, `/merchants/create`, `/customers/create`), and user profile (`/profile`).

---

## Getting Started

### Prerequisites
- **Node.js** (v20+ recommended)
- **MongoDB** (local instance or MongoDB Atlas connection URI)

### 1. Backend Setup
```bash
cd backend
npm install
```
Create `backend/.env` based on `backend/.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/cleverpe
CLIENT_URL=http://localhost:5173
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
```
Seed the database and start the API server:
```bash
npm run seed
npm run dev
```

### 2. Frontend Setup
```bash
cd frontend
npm install
```
Create `frontend/.env` based on `frontend/.env.example`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```
Start the Vite development server:
```bash
npm run dev
```

### Available Scripts
- **Backend (`backend/`)**: `npm start`, `npm run dev`, `npm run seed`
- **Frontend (`frontend/`)**: `npm run dev`, `npm run build`, `npm run lint`, `npm run preview`

---

Made by Team B
