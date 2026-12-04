# PayTabs Banking System – React Frontend

Modern fintech dashboard frontend built with React, Vite, React Router DOM, Bootstrap 5, Lucide React, and Axios, integrated directly with **System 2 – Transaction Processor** (`http://localhost:8802`).

## Architecture & API Endpoints

System 1 (`transaction-router`, port `8801`) remains completely independent for Postman testing and is not called by this frontend.

All API calls go through the centralized Axios client (`src/services/api.js`) using `VITE_PROCESSOR_API_URL`:

- `POST /api/auth/login` — Authenticate `SUPER_ADMIN` or `CUSTOMER` and receive a JWT access token
- `GET /api/admin/transactions` — Fetch all platform transactions (`SUPER_ADMIN` only)
- `GET /api/customer/balance` — Fetch authenticated customer's balance (`CUSTOMER` only)
- `GET /api/customer/transactions` — Fetch authenticated customer's transaction history (`CUSTOMER` only)
- `POST /api/customer/topup` — Submit an authenticated top-up `{ amount }` (`CUSTOMER` only)

## Environment Variables (`.env`)

```env
VITE_PROCESSOR_API_URL=http://localhost:8802
```

## Commands

```bash
# Install dependencies
npm install

# Run development server (http://localhost:5173)
npm run dev

# Build production bundle
npm run build
```
