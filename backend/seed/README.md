# Database Seed Report

This folder contains [seed.js](file:///d:/CleverpeTask/backend/seed/seed.js), which populates the MongoDB database for CleverPe with realistic relational test data across all 6 models.

## How to Run

From `backend/` (requires `MONGODB_URI` in `backend/.env`):

```powershell
npm run seed
```

> **Note:** Running the seed clears all existing documents in `Order`, `Item`, `Customer`, `Lender`, `Merchant`, and `User` before inserting fresh records.

---

## Admin Credentials

Two `ADMIN` accounts are seeded in the `User` collection (passwords hashed with `bcrypt`):

| Name | Email | Password | Role | Status |
| :--- | :--- | :--- | :--- | :--- |
| CleverPe Admin | `admin@cleverpe.com` | `Admin@123` | `ADMIN` | `ACTIVE` |
| Operations Lead | `ops@cleverpe.com` | `Ops@1234` | `ADMIN` | `ACTIVE` |

The primary admin (`admin@cleverpe.com`) is linked as `createdBy` / `updatedBy` across seeded records.

---

## Seeded Data Summary

| Collection | Count | Details |
| :--- | :--- | :--- |
| **Users** | `2` | Admin accounts listed above |
| **Merchants** | `25` | 8 categories, 12 Indian cities (`23 ACTIVE`, `2 INACTIVE`), registered 35–60 days ago |
| **Lenders** | `25` | `22 ACTIVE`, `3 INACTIVE`; settlements randomly pick from 19 lenders so some lenders have `0` orders |
| **Customers** | `50` | `46 ACTIVE`, `4 INACTIVE`, registered 35–60 days ago |
| **Items** | `150` | `6` category-matched items per merchant, prices stored as integer **paise** |
| **Orders** | `625` | `25` orders per merchant, spread over a **35-day** window (`orderDate` & `createdAt`) |

### Order & Settlement Structure
- **Items per order:** `1–3` items belonging to that order's merchant, with matching `totalQuantity` and `totalAmount` (in paise).
- **EMI details:** Random tenure from `[3, 6, 9, 12, 18, 24]` months, down payment of `0%`, `10%`, `20%`, or `25%`, and integer `monthlyEmi` / `financedAmount`.
- **Settlements:** Random lender assignment, `settlement.merchantId` matched to `order.merchantId`, random deductions (`0%–2.5%`), and varied `paymentStatus` (`PENDING`, `PROCESSING`, `PAID`, `FAILED`) with `settlementDate` and `transactionReference` populated for `PAID` / `PROCESSING` orders.
