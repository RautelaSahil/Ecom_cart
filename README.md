# ATELIER // MERN E-Commerce Product Catalog & Cart (INR)

A full-stack **MERN** (MongoDB, Express, React, Node.js) e-commerce product catalog and shopping cart application priced in **Indian Rupees (₹ / INR)** with live inventory tracking, search & multi-facet filtering, persistent guest/user carts, JWT authentication, guest-to-user cart merging, checkout order processing, and an admin catalog manager.

## Features

- **Product Catalog (MongoDB + Express)**:
  - 16 seeded hardware & workspace products across 5 categories (`Audio`, `Electronics`, `Wearables`, `Home & Desk`, `Accessories`) priced in INR (`₹4,999` – `₹36,999`)
  - Search, category pills with live counts, min/max ₹ price filter, minimum rating filter, in-stock toggle, featured toggle, sorting (`featured`, `price-asc`, `price-desc`, `rating`, `newest`), and pagination
- **Persistent Shopping Cart**:
  - Works seamlessly for both **guest sessions** (`x-cart-session`) and **authenticated users** (JWT Bearer token), auto-merging on login (`POST /api/cart/merge`)
  - Live `QtyStepper` controls with stock validation, free shipping progress bar (₹10,000 threshold, ₹499 standard shipping), and 18% GST calculation
- **Checkout, Orders & Admin**:
  - Atomic stock decrement on checkout (`POST /api/orders`) with rollback protection, order history modal, and admin catalog manager (`alex@atelier.dev` / `password123` and `admin@atelier.dev` / `admin1234`)

## Quick Start

```bash
npm install
npm run install:all
npm run seed
npm run dev
```

Run tests and production build:
```bash
npm test
npm run build
```
