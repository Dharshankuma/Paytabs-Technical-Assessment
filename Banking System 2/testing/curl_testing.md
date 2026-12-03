# API Testing – cURL

This document explains how to test the PayTabs Transaction Processing Engine APIs using cURL.

## Prerequisites

- Go installed on your system.
- Application running locally.
- PowerShell with `curl.exe` available.

## Start the Application

Navigate to the project root directory and run:

```powershell
go run .
```

Base URL:

```text
http://localhost:3000
```

> Make sure the port matches the port configured in `main.go`.

---

## 1. Process Transaction

**Endpoint:** `POST /api/transaction`

This endpoint supports withdrawal and top-up transactions.

### Successful Withdrawal

**PowerShell cURL:**

```powershell
$body = '{"cardNumber":"4123456789012345","pin":"1234","type":"withdraw","amount":200}'; curl.exe -X POST "http://localhost:3000/api/transaction" -H "Content-Type: application/json" --data-raw $body
```

**Sample Response:**

```json
{
  "status": "SUCCESS",
  "respCode": "00",
  "balance": 800
}
```

### Successful Top-up

**PowerShell cURL:**

```powershell
$body = '{"cardNumber":"4123456789012345","pin":"1234","type":"topup","amount":500}'; curl.exe -X POST "http://localhost:3000/api/transaction" -H "Content-Type: application/json" --data-raw $body
```

**Sample Response:**

```json
{
  "status": "SUCCESS",
  "respCode": "00",
  "balance": 1300
}
```

_Note: These sample balances assume the initial balance is 1000 and the withdrawal is performed before the top-up._

---

## 2. Get Card Balance

**Endpoint:** `GET /api/card/balance/{cardNumber}`

**PowerShell cURL:**

```powershell
curl.exe -X GET "http://localhost:3000/api/card/balance/4123456789012345"
```

Returns the current balance of the specified card.

---

## 3. Get Transaction History

**Endpoint:** `GET /api/card/transactions/{cardNumber}`

**PowerShell cURL:**

```powershell
curl.exe -X GET "http://localhost:3000/api/card/transactions/4123456789012345"
```

Returns the transaction history for the specified card, including successful and failed transactions.

---

## 4. Test Scenarios

The following scenarios can be tested using the transaction endpoint:

| Scenario                 | Expected Result |
| ------------------------ | --------------- |
| Successful withdrawal    | SUCCESS         |
| Successful top-up        | SUCCESS         |
| Invalid card number      | FAILED          |
| Invalid PIN              | FAILED          |
| Insufficient balance     | FAILED          |
| Blocked card             | FAILED          |
| Invalid transaction type | FAILED          |
| Zero or negative amount  | FAILED          |

## Notes

- The sample card is initialized automatically when the application starts.
- Card PIN: `1234`
- Card number: `4123456789012345`
- Initial balance: `1000`
- Transaction data is stored in memory and resets when the application restarts.
- Use `curl.exe` in PowerShell to invoke the actual cURL executable.
