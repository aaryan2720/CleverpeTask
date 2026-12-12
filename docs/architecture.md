# System Architecture & Design Thought Process

## Core Architectural Decisions

1. **Integer Paise Accounting (Zero Floating-Point Drift)**
   - All monetary values in MongoDB (`Item.price`, `Order.totalAmount`, `Order.items[].unitPrice`, `Order.items[].subtotal`, `Order.emiDetails.*`, `Order.settlement.paymentAmount`, `Order.settlement.deductions`) are stored as safe integers in **paise** (`1 INR = 100 paise`) with `Number.isSafeInteger` validators.
   - Backend controllers and mappers convert paise → INR rupees at the API boundary so the frontend always receives clean display values without rounding bugs.

2. **HTTP-Only Cookie JWT Authentication**
   - `POST /api/auth/login` verifies credentials with `bcrypt`, signs a JWT, and stores it in an `httpOnly` cookie (`cleverpe_token`) instead of exposing the token to browser JavaScript.
   - The frontend configures Axios with `withCredentials: true` and verifies active sessions via `GET /api/auth/me` on mount.
   - Protected routes use `protect` + `adminOnly` middleware, and `/api/auth/login` is guarded by `express-rate-limit` and `helmet`.

3. **Structured `{ startDate, endDate }` Filtering**
   - Rather than passing ambiguous preset strings (`"This Month"`, `"This Week"`) over the wire, the frontend resolves UI presets and custom calendar selections into ISO `YYYY-MM-DD` `{ startDate, endDate }` pairs.
   - Backend analytics and reports share [dateUtils.js](file:///d:/CleverpeTask/backend/modules/utils/dateUtils.js) (`resolveDateRanges`) to compute consistent UTC day boundaries and previous-period comparison windows.

4. **Feature-Sliced Folder Structure**
   - **Backend (`backend/modules/<feature>/`)**: Each domain (`auth`, `dashboard`, `reportsAndSettlement`, `orders`, `merchant`, `customer`, `lender`) is isolated into `controllers/`, `routes/`, and `utils/`.
   - **Frontend (`frontend/src/pages/<page>/`)**: Each screen is self-contained with `assets/`, `components/`, `service/` (API calls), `utils/` (formatters/filters), and `index.jsx` (page composition), backed by shared TanStack React Query (`queryClient.js`) and `axiosInstance.js`.
