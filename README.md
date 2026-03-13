# Transaction System API

A simple wallet-based transaction system built with **Node.js + Express**. Admin users can credit/debit client wallets, and clients can create orders that deduct from their wallet balance and call an external fulfillment API.

## Architecture

```
src/
├── app.js                    # Express server entry point
├── controllers/
│   ├── adminController.js    # Admin wallet credit/debit handlers
│   ├── orderController.js    # Order creation & retrieval handlers
│   └── walletController.js   # Balance query handler
├── middleware/
│   └── validators.js         # Input validation middleware
├── models/
│   └── store.js              # In-memory data store (Maps + ledger array)
├── routes/
│   ├── adminRoutes.js        # POST /admin/wallet/credit & /debit
│   ├── orderRoutes.js        # POST /orders & GET /orders/:orderId
│   └── walletRoutes.js       # GET /wallet/balance
└── services/
    ├── fulfillmentService.js # External fulfillment API integration
    ├── orderService.js       # Order creation logic with atomic debit
    └── walletService.js      # Wallet operations with per-client locking
```

### Design Decisions

- **In-memory storage** using `Map` for O(1) lookups (no database required)
- **Per-client mutex lock** ensures atomic wallet operations (no race conditions on concurrent debits)
- **Ledger array** tracks every wallet transaction with before/after balances for auditability
- **Layered architecture**: Routes → Controllers → Services → Store (clean separation of concerns)
- **Fulfillment failure handling**: If the external API fails, the order is marked `FULFILLMENT_FAILED` (wallet is already debited — in production, you'd add a retry queue)

---

## Setup & Run

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start

# Server runs on http://localhost:3000
```

For development with auto-reload:
```bash
npm run dev
```

---

## API Endpoints

### 1. Admin – Credit Wallet
```
POST /admin/wallet/credit
Content-Type: application/json

Body: { "client_id": "client-001", "amount": 1000 }
```

### 2. Admin – Debit Wallet
```
POST /admin/wallet/debit
Content-Type: application/json

Body: { "client_id": "client-001", "amount": 200 }
```

### 3. Client – Create Order
```
POST /orders
Headers: client-id: client-001
Content-Type: application/json

Body: { "amount": 300 }
```

### 4. Client – Get Order Details
```
GET /orders/{order_id}
Headers: client-id: client-001
```

### 5. Get Wallet Balance
```
GET /wallet/balance
Headers: client-id: client-001
```

### 6. Health Check
```
GET /health
```

---

## Postman Testing

1. Import `postman/Transaction_System_API.postman_collection.json` into Postman
2. The collection uses variables `baseUrl` (default: `http://localhost:3000`) and `clientId` (default: `client-001`)
3. **Run the collection in order** — it tests the full flow:
   - Health check → Credit ₹1000 → Credit ₹500 → Debit ₹200 → Check balance → Create order ₹300 → Get order details → Edge cases → Final balance verification (should be ₹1000)
4. All requests include **automated test scripts** that validate response status, body fields, and running balance

---

## Error Handling

| Scenario | Status | Error Message |
|---|---|---|
| Missing `client-id` header | 400 | Missing or invalid 'client-id' header |
| Missing/invalid amount | 400 | Amount must be a positive number |
| Insufficient wallet balance | 400 | Insufficient wallet balance |
| Order not found | 404 | Order not found |
| Wrong client accessing order | 403 | Access denied: order belongs to another client |
| Fulfillment API down | 207 | Order created but fulfillment failed |

---

## Pushing to GitHub

```bash
git init
git add .
git commit -m "feat: wallet transaction system with order fulfillment"
git branch -M main
git remote add origin https://github.com/manoah07/<repo-name>.git
git push -u origin main
```
