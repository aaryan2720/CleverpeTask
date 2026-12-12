# Frontend Guide

- **Figma Design:** [CleverPe Admin Portal (Figma)](https://www.figma.com/design/UGMKjjtHkPcPiKZLHzgk5U/cleverpe_task?node-id=0-1&t=DuZt6N9KTZLwsImg-1)
- **Tech Stack:** React 19, Vite 8, Tailwind CSS v4, React Router DOM, TanStack React Query, Axios, Lucide React, React Hot Toast.

## Application Routes ([App.jsx](file:///d:/CleverpeTask/frontend/src/App.jsx))

| Route | Page | Description |
| :--- | :--- | :--- |
| `/login` | [login](file:///d:/CleverpeTask/frontend/src/pages/login/index.jsx) | Admin sign-in (cookie-based JWT auth) |
| `/dashboard` | [dashboard](file:///d:/CleverpeTask/frontend/src/pages/dashboard/index.jsx) | KPI cards, settlement overview, charts, and recent orders |
| `/merchants`, `/merchants/create`, `/merchants/:id` | [getAllMerchants](file:///d:/CleverpeTask/frontend/src/pages/getAllMerchants/index.jsx) | Merchant directory, filters, create/edit/delete modals, detail view |
| `/customers`, `/customers/create`, `/customers/:id` | [getAllCustomers](file:///d:/CleverpeTask/frontend/src/pages/getAllCustomers/index.jsx) | Customer directory, filters, create/edit/delete modals |
| `/orders`, `/orders/:id`, `/orders/:id/edit` | [getAllOrders](file:///d:/CleverpeTask/frontend/src/pages/getAllOrders/index.jsx) | Order management, filters (`startDate`/`endDate`), details & edit |
| `/lenders` | [getAllLenders](file:///d:/CleverpeTask/frontend/src/pages/getAllLenders/index.jsx) | Lender directory, associated order metrics, create/edit/deactivate |
| `/reports` | [reports](file:///d:/CleverpeTask/frontend/src/pages/reports/index.jsx) | Settlement calculation overview, paginated records, Excel export |
| `/profile` | [myProfile](file:///d:/CleverpeTask/frontend/src/pages/myProfile/index.jsx) | Current admin profile details |

## Page Folder Convention
Every page under `frontend/src/pages/<pageName>/` follows:
- `assets/` — Page-specific static assets
- `components/` — Modular UI sections and modals
- `service/` — Axios API calls (no direct API calls inside UI components)
- `utils/` — Page-specific formatters and filter helpers
- `index.jsx` — Page entry point composing the sections
