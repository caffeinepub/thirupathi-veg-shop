# Thirupathi Vegetables Shop

## Current State
Fresh scaffold with empty Motoko actor and no frontend App.tsx or custom components. Only the base UI component library and project boilerplate are present.

## Requested Changes (Diff)

### Add
- Full Thirupathi Vegetables Shop frontend: header, hero banner, product catalog grid, shopping cart sidebar, checkout form
- Order management admin page accessible via a button/link in the header or nav
- Backend: product catalog (static seeded data), order placement, order listing, order status update
- Order data model: id, customerName, customerPhone, customerAddress, items (name, qty, price), totalPrice, orderDate, status (Pending | Processing | Delivered | Cancelled)
- Admin panel view: table of all orders with customer name, items, quantities, total, date, status, and a dropdown to update status
- Status badge coloring: Pending=yellow, Processing=orange, Delivered=green, Cancelled=red

### Modify
- index.css: update design tokens to match brand (deep green primary, orange accent)
- main.mo: implement order management actor

### Remove
- Nothing

## Implementation Plan
1. Generate Motoko backend with:
   - `placeOrder(customerName, customerPhone, customerAddress, items, totalPrice)` -> `orderId`
   - `getAllOrders()` -> list of all orders
   - `updateOrderStatus(orderId, newStatus)` -> updated order
   - Order type with id, customerName, customerPhone, customerAddress, items array, totalPrice, orderDate (timestamp), status
2. Frontend pages:
   - `ShopPage`: header nav, hero, product grid (hardcoded vegetables catalog with name, price, unit, emoji), cart panel, checkout form that calls `placeOrder`
   - `AdminPage`: table of all orders fetched from `getAllOrders`, status dropdown per row calling `updateOrderStatus`
   - Routing: `/#/` = shop, `/#/admin` = admin panel (hash-based routing)
3. Design system: deep green (#234A2A) primary, orange (#F2A23A) accent, light gray background, white cards
