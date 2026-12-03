# PayTabs Transaction Processing Engine

A backend service developed using **GoLang** that simulates a simplified payment switch authorization engine. It processes card transactions, maintains card balances, and records transaction history using in-memory storage.

## Features

- In-memory card storage using Go Maps.
- Card validation (ACTIVE / BLOCKED).
- SHA-256 PIN hashing and verification.
- Card withdrawal and topup transactions.
- Balance validation and updates.
- Transaction history with unique IDs and timestamps.
- Thread-safe in-memory storage.

## Tech Stack

- **Language:** Go
- **HTTP Server:** Go standard library (`net/http`)
- **JSON Handling:** `encoding/json`
- **Storage:** In-memory Maps
- **Security:** SHA-256

## Project Structure

```text
.
├── main.go
├── go.mod
├── models/
├── handlers/
├── services/
├── storage/
└── utils/
```

## Setup Instructions

### Prerequisites

- Go 1.22 or later
- Git (optional)

### Clone the Repository

```bash
git clone https://github.com/Dharshankuma/Paytabs-Technical-Assessment/tree/main
cd Banking System 2
```

### Install Dependencies

```bash
go mod tidy
```

## Run the Application

Start the server using:

```bash
go run .
```

The application will start at:

```text
http://localhost:3000
```

A sample card is initialized when the application starts.

| Field           | Value            |
| --------------- | ---------------- |
| Card Number     | 4123456789012345 |
| Card Holder     | Dharshan         |
| PIN             | 1234             |
| Initial Balance | 1000             |
| Status          | ACTIVE           |

**Note:** The PIN is stored as a SHA-256 hash. The original PIN is never stored. Since the application uses in-memory storage, all transaction data resets when the application restarts.

## API Documentation

### 1. Process Transaction

**Endpoint:** `POST /api/transaction`

Processes withdrawal and topup transactions.

**Request:**

```json
{
  "cardNumber": "4123456789012345",
  "pin": "1234",
  "type": "withdraw",
  "amount": 200
}
```

**Successful Response:**

```json
{
  "status": "SUCCESS",
  "respCode": "00",
  "balance": 800
}
```

**Example cURL:**

```bash
curl.exe -X POST http://localhost:3000/api/transaction -H "Content-Type: application/json" -d "{\"cardNumber\":\"4123456789012345\",\"pin\":\"1234\",\"type\":\"withdraw\",\"amount\":200}"
```

Supported transaction types:

- `withdraw`
- `topup`

### 2. Get Card Balance

**Endpoint:** `GET /api/card/balance/{cardNumber}`

Retrieves the current balance of a card.

**Example Request:**

```http
GET http://localhost:3000/api/card/balance/4123456789012345
```

**Response:**

```json
{
  "cardNumber": "4123456789012345",
  "balance": 800
}
```

**Example cURL:**

```bash
curl.exe http://localhost:3000/api/card/balance/4123456789012345
```

### 3. Get Transaction History

**Endpoint:** `GET /api/card/transactions/{cardNumber}`

Retrieves all transactions associated with a card.

**Example Request:**

```http
GET http://localhost:3000/api/card/transactions/4123456789012345
```

**Example cURL:**

```bash
curl.exe http://localhost:3000/api/card/transactions/4123456789012345
```

**Sample Response:**

```json
[
  {
    "transactionId": "generated-transaction-id",
    "cardNumber": "4123456789012345",
    "type": "withdraw",
    "amount": 200,
    "status": "SUCCESS",
    "timestamp": "2026-12-03T10:30:00Z"
  }
]
```

## Response Codes

| Response Code | Description            |
| ------------- | ---------------------- |
| 00            | Successful transaction |
| 05            | Invalid card           |
| 06            | Invalid PIN            |
| 99            | Insufficient balance   |

## Security

- PINs are stored using SHA-256 hashing.
- Plaintext PINs are never stored.
- PINs are never logged.
- PIN verification is performed using hashed values.

## Testing

The APIs can be tested using:

- Postman
- cURL

Use the sample card details provided above to test transactions.
