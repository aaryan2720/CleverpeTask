# Backend API Reference

Base URL: `http://localhost:5000/api` (Swagger UI available at `http://localhost:5000/api-docs`).
All routes except `/health` and `/api/auth/login` require the `httpOnly` `cleverpe_token` cookie (`protect` + `adminOnly`).

## Health & Docs
- `GET /health` — Server health & environment check
- `GET /api-docs` — Interactive Swagger UI
- `GET /api-docs.json` — Raw OpenAPI JSON specification

## Auth (`/api/auth`)
- `POST /api/auth/login` — Authenticates admin (`{ email, password }`), sets `cleverpe_token` cookie
- `POST /api/auth/logout` — Clears `cleverpe_token` cookie
- `GET /api/auth/me` — Returns current authenticated admin profile

## Dashboard (`/api/dashboard`)
All endpoints accept `startDate` & `endDate` (`YYYY-MM-DD`):
- `GET /api/dashboard/kpi-metrics` — Total orders, total order value, merchants, customers, and period-over-period % changes
- `GET /api/dashboard/settlement-overview` — Total, completed, pending, and failed settlements
- `GET /api/dashboard/orders-over-time` — Time-bucketed order count & value series
- `GET /api/dashboard/top-merchants` — Top merchants ranked by sales
- `GET /api/dashboard/lender-finance-mix` — Lender distribution & financed volume
- `GET /api/dashboard/order-status-distribution` — Counts & percentages by order status

## Reports & Settlements (`/api/reports`)
- `GET /api/reports/overview` — Settlement calculation summary (`totalOrderAmount`, `processingFee`, `merchantSettlementAmount`, `pendingSettlementAmount`)
- `GET /api/reports/settlements` — Paginated settlement records (`startDate`, `endDate`, `search`, `status`, `page`, `limit`, `sortBy`, `sortOrder`)
- `GET /api/reports/export` — Downloads `.xlsx` settlement report for the filtered date range

## Orders (`/api/orders`)
- `GET /api/orders` — Filtered & paginated orders (`search`, `orderId`, `status`, `merchant`, `startDate`, `endDate`, `page`, `limit`), plus `metrics` & `merchants`
- `GET /api/orders/:id` — Fetch order by MongoDB `_id` or `orderId` (e.g. `ORD-202612-0439`)
- `PUT /api/orders/:id` — Update order status, date, product/quantity/price, EMI, and settlement details
- `DELETE /api/orders/:id` — Delete order by `_id` or `orderId`

## Merchants (`/api/merchants`), Customers (`/api/customers`), Lenders (`/api/lenders`)
- `GET /` — List with search/filter/pagination
- `GET /:id` — Single record details (`GET /api/customers/:id/orders` also available)
- `POST /` — Create record
- `PUT /:id` — Update record
- `DELETE /:id` — Delete / deactivate record
