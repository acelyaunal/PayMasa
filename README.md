# PayMasa

## Project Overview

PayMasa is an MVP SaaS foundation for cafes and restaurants. Guests scan a table QR/NFC link to view their current table account, while the admin panel manages tables, menu items, open orders, table QR links, and account closing.

This MVP is prepared for demo and sales conversations. It does not include real payment processing yet.

## Tech Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Prisma ORM
- SQLite for local development
- TR/EN UI dictionary
- Clerk-ready auth structure
- Vercel-compatible project structure

## Local Setup

Create `.env` from `.env.example` and make sure the local database URL is set:

```bash
DATABASE_URL="file:./dev.db"
```

Install and prepare the local database:

```bash
npm install
npx prisma generate
npx prisma migrate dev
npm run seed
npm run dev
```

The app runs at:

```text
http://localhost:3000/tr
```

## Demo Reset

Run this any time you want a clean demo environment:

```bash
npm run seed
```

The seed command resets Demo Cafe data and recreates:

- 5 available tables: `DEMO-T1` to `DEMO-T5`
- Menu category: `İçecekler`
- Active menu items: `cola` and `kahve`
- No open orders

## Demo Flow

```bash
npm run seed
npm run dev
```

Use these screens during the demo:

- Open `/tr/admin/dashboard`
- Open `/tr/admin/menu`
- Open `/tr/admin/orders`
- Open `/tr/admin/tables`
- Click `QR Göster`
- Open `/tr/table/DEMO-T1`
- Add an item to the table from admin orders
- View the account on the customer table screen
- Close the account from admin orders

## Available Routes

- `/tr/admin/dashboard`
- `/tr/admin/tables`
- `/tr/admin/menu`
- `/tr/admin/orders`
- `/tr/admin/payments`
- `/tr/admin/settings`
- `/tr/table/DEMO-T1`
- `/en/admin/dashboard`
- `/en/admin/tables`
- `/en/admin/menu`
- `/en/admin/orders`
- `/en/table/DEMO-T1`

## Current MVP Features

- Admin dashboard metrics
- Restaurant/table demo data
- Table creation and listing
- Table status tracking
- Customer table links
- QR modal for each table
- Menu category and item management
- Active/passive menu item status
- Admin order creation by adding items to a table
- Order item quantity increment for repeated items
- Table account total calculation
- Account closing: order becomes `PAID`, table becomes `AVAILABLE`
- Customer table screen with current open order
- TR/EN UI language switch for admin and customer views
- SQLite demo reset via `npm run seed`

## Not Included Yet

- Real payment integration
- Auth
- Multi-tenant production onboarding
- POS integration
- Split payment
- Waiter call
