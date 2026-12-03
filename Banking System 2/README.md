# PayTabs Transaction Processing Engine

A backend service developed using **Go** that simulates a simplified payment switch authorization engine. It processes card transactions, maintains card balances, and records transaction history using in-memory storage.

## Features

- In-memory card storage using Go Maps.
- Card validation (ACTIVE / BLOCKED).
- SHA-256 PIN hashing and verification.
- Card withdrawal and top-up transactions.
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
├── utils/
├── docs/
│   ├── API-Testing.md
│   └── PayTabs-Transaction-Engine.postman_collection.json
└── README.md
```

## Setup Instructions

### Prerequisites

- Go 1.22 or later
- Git

### Clone the Repository

```bash
git clone https://github.com/Dharshankuma/Paytabs-Technical-Assessment.git
cd "Banking System 2"
```

> If the repository itself contains the project files at its root, omit the `cd` command.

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

Processes withdrawal and top-up transactions.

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

### 3. Get Transaction History

**Endpoint:** `GET /api/card/transactions/{cardNumber}`

Retrieves all transactions associated with a card.

**Example Request:**

```http
GET http://localhost:3000/api/card/transactions/4123456789012345
```

## Response Codes

| Response Code | Description            |
| ------------- | ---------------------- |
| 00            | Successful transaction |
| 05            | Invalid card           |
| 06            | Invalid PIN            |
| 99            | Insufficient balance   |

Other validation failures return FAILED responses according to the transaction service implementation.

## Security

- PINs are stored using SHA-256 hashing.
- Plaintext PINs are never stored.
- PINs are never logged.
- PIN verification is performed using hashed values.

## API Testing

The APIs can be tested using **cURL** or **Postman**.

### cURL Testing

Detailed cURL commands for all three endpoints, including withdrawal, top-up, and API testing scenarios, are available here:

[API-Testing.md](testing/API-Testing.md)

### Postman API Testing

A Postman collection is included in the `testing` folder.

**Import Collection:**

1. Open Postman.
2. Click **Import**.
3. Select `testing/PayTabs-Transaction-Engine.postman_collection.json`.
4. The collection will appear in your Postman workspace.
5. Start the application and execute the requests.

**Available API Requests:**

| Request                     | Method | Endpoint                              |
| --------------------------- | ------ | ------------------------------------- |
| Process Withdrawal / Top-up | POST   | `/api/transaction`                    |
| Get Card Balance            | GET    | `/api/card/balance/{cardNumber}`      |
| Get Transaction History     | GET    | `/api/card/transactions/{cardNumber}` |

**Test Scenarios:**

- Successful withdrawal and top-up
- Invalid card number
- Invalid PIN
- Insufficient balance
- Blocked card
- Invalid transaction type
- Zero or negative transaction amount

Make sure the application is running before sending requests from Postman.
