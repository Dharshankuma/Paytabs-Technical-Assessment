# PayTabs Banking System

A two-service banking proof of concept developed for the PayTabs Internship Hiring 2027 Technical Assessment. It demonstrates transaction routing, card and PIN validation, transaction processing, role-based access, and a React interface.

## Project structure

```text
Banking System/
├── Frontend/
├── transaction-router/       # System 1
├── transaction-processor/    # System 2
└── README.md
```

## Architecture

```text
React Frontend
      |
      | Login, admin/customer dashboards, balance, history, top-up
      v
System 2 – Transaction Processor (localhost:8802)
      ^
      | Internal POST /process request
      |
System 1 – Transaction Router (localhost:8801)
      ^
      |
Postman / API client
```

**Integration decision:** React communicates only with System 2. System 1 is tested independently through Postman; it is not called by the React frontend.

## Components

### System 1 – Transaction Router

- `POST /transaction` accepts withdrawal and top-up requests.
- Validates required fields, positive amount, and transaction type.
- Routes only card numbers beginning with `4` to System 2.
- Declines unsupported card ranges.
- Calls System 2 using an internal service-authentication header.

### System 2 – Transaction Processor

- Validates card existence and active status.
- Verifies card PINs using SHA-256 hashing.
- Processes withdrawals and top-ups.
- Checks balance before withdrawals and updates balances.
- Records transaction history.
- Encrypts stored card numbers using AES-256-GCM.
- Provides JWT login and role-based APIs for Super Admin and Customer.
- Uses an in-memory H2 database.

## Technology stack

| Area | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript |
| Backend | Java 21, Spring Boot 4.2.0 |
| API | Spring Web, REST, Axios |
| Security | Spring Security, JWT, BCrypt, SHA-256 |
| Card protection | AES-256-GCM |
| Database | H2, Spring Data JPA |
| Build | Maven |

## Local services

| Component | URL |
|---|---|
| React frontend | Vite development URL (commonly `http://localhost:5173`; verify local config) |
| System 1 – Router | `http://localhost:8801` |
| System 2 – Processor | `http://localhost:8802` |

## Prerequisites

- Java 21
- Node.js and npm
- Git

## Environment configuration

System 2 requires environment variables. Configure them locally; do not commit or share secret values.

| Variable | Purpose |
|---|---|
| `CARD_ENCRYPTION_KEY` | Base64-encoded AES-256 key |
| `JWT_SECRET` | JWT signing/validation secret (at least 32 bytes) |
| `ADMIN_PASSWORD` | Super Admin demo password |
| `CUSTOMER1_PASSWORD` | Customer demo password |
| `SERVICE_AUTH_SECRET` | Internal System 1-to-System 2 secret |
| `JWT_EXPIRATION_MS` | Optional JWT lifetime |
| `CORS_ALLOWED_ORIGINS` | Optional allowed frontend origins |

The default configured usernames are `admin` and `customer1`; the default customer ID is `customer-001`, unless overridden in the application configuration.

## Run System 2

Open PowerShell in `transaction-processor`:

```powershell
.\mvnw.cmd spring-boot:run
```

System 2 runs at `http://localhost:8802`.

## Run System 1

Open another PowerShell terminal in `transaction-router`:

```powershell
.\mvnw.cmd spring-boot:run
```

System 1 runs at `http://localhost:8801`.

Ensure the router's processor base URL is `http://localhost:8802` and the service secret matches the value configured in System 2.

## Run the React frontend

Open a terminal in `Frontend`:

```powershell
npm install
npm run dev
```

Configure the System 2 API base URL in the Vite environment file:

```env
VITE_PROCESSOR_API_URL=http://localhost:8802
```

The frontend must not contain `SERVICE_AUTH_SECRET`, `JWT_SECRET`, or the card encryption key.

## API overview

### System 1 – tested independently with Postman

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/transaction` | Validate and route a card transaction |

Full URL: `http://localhost:8801/transaction`

Example body:

```json
{
  "cardNumber": "4111111111111111",
  "pin": "1234",
  "amount": 500,
  "type": "withdraw"
}
```

Supported types: `withdraw`, `topup`.

### System 2 – used by the React frontend

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Login and receive JWT |
| POST | `/process` | Internal transaction processing endpoint for System 1 |
| GET | `/api/admin/transactions` | Super Admin transaction list |
| GET | `/api/customer/balance` | Authenticated customer's balance |
| GET | `/api/customer/transactions` | Authenticated customer's history |
| POST | `/api/customer/topup` | Top up for authenticated customer |

Protected user endpoints require:

```http
Authorization: Bearer <accessToken>
```

Customer top-up request:

```json
{
  "amount": 500
}
```

The frontend must not send a `customerId`; System 2 obtains customer identity from the authenticated principal. The internal `/process` endpoint is not a browser-facing endpoint.

## Demo card

| Property | Demo value |
|---|---|
| Card number | `4111111111111111` |
| PIN | `1234` |
| Customer ID | `customer-001` |
| Initial balance | `10000.00` |
| Status | Active |

These are demonstration credentials only. H2 is in-memory, so data is reset when System 2 restarts.

## Security notes

- PINs are stored as SHA-256 hashes, not plaintext.
- Card numbers are encrypted at rest using AES-256-GCM.
- A deterministic SHA-256 card-number hash is used for lookup.
- User APIs use JWT authentication and role-based authorization.
- System 1 authenticates to System 2 using a server-side secret.
- Never commit secrets or demo passwords to Git.
- This is an assessment proof of concept, not production banking infrastructure.

## Detailed documentation

- [System 1 – Transaction Router](transaction-router/README.md)
- [System 2 – Transaction Processor](transaction-processor/README.md)
