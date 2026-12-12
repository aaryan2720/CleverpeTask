# Database Schema & ERD

![CleverPe ERD](./erd.jpg)

## Collections (`backend/models/`)

| Collection | Model File | Key Fields & Constraints |
| :--- | :--- | :--- |
| **User** | [User.js](file:///d:/CleverpeTask/backend/models/User.js) | `name`, `email` (unique), `passwordHash` (`bcrypt`, `select: false`), `role` (`ADMIN`), `accountStatus` (`ACTIVE` \| `INACTIVE`), `lastLoginAt` |
| **Merchant** | [Merchant.js](file:///d:/CleverpeTask/backend/models/Merchant.js) | `businessName`, `ownerName`, `email` (unique), `phone`, `businessAddress`, `city`, `businessCategory`, `status`, `registrationDate` |
| **Lender** | [Lender.js](file:///d:/CleverpeTask/backend/models/Lender.js) | `lenderName`, `lenderCode` (unique uppercase), `email`, `phone`, `status` |
| **Customer** | [Customer.js](file:///d:/CleverpeTask/backend/models/Customer.js) | `fullName`, `email`, `phone`, `city`, `address`, `registrationDate`, `status` |
| **Item** | [Item.js](file:///d:/CleverpeTask/backend/models/Item.js) | `itemCode` (unique uppercase), `itemName`, `description`, `merchantId` (ref `Merchant`), `price` (integer paise), `stock`, `status` |
| **Order** | [Order.js](file:///d:/CleverpeTask/backend/models/Order.js) | `orderId` (unique uppercase), `customerId` (ref `Customer`), `merchantId` (ref `Merchant`), embedded `items[]`, `totalQuantity`, `totalAmount` (paise), embedded `emiDetails`, embedded `settlement`, `orderStatus` (`PLACED` \| `PROCESSING` \| `DELIVERED` \| `CANCELLED`), `orderDate` |

### Embedded Subdocuments in `Order`
- **`ORDER_ITEM`**: `itemId` (ref `Item`), `itemName`, `quantity`, `unitPrice` (paise), `subtotal` (paise).
- **`EMI_DETAILS`**: `schemeName`, `tenureMonths` (`3 | 6 | 9 | 12 | 18 | 24`), `monthlyEmi` (paise), `downPayment` (paise), `financedAmount` (paise).
- **`SETTLEMENT`**: `lenderId` (ref `Lender`), `merchantId` (validated to match `Order.merchantId`), `paymentAmount` (paise), `paymentStatus` (`PENDING | PROCESSING | PAID | FAILED`), `settlementDate`, `transactionReference`, `deductions` (paise).

## Seeded Test Data ([backend/seed/seed.js](file:///d:/CleverpeTask/backend/seed/seed.js))
- **2** Admin users (`admin@cleverpe.com` / `Admin@123`, `ops@cleverpe.com` / `Ops@1234`)
- **25** Merchants across 8 categories & 12 cities
- **25** Lenders (19 with orders, 6 with 0 orders)
- **50** Customers
- **150** Items (6 per merchant)
- **625** Orders (25 per merchant), distributed across a **35-day** window for analytics and date-range testing.
