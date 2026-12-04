# PayTabs Banking POC – Transaction Router (System 1)

## 1. Overview

The Transaction Router is System 1 of the PayTabs Banking POC. It receives banking transaction requests, performs basic request validation, applies the supported card-range rule, and routes supported card transactions to System 2 – Transaction Processor.

System 1 is an independent backend service. It is tested using Postman or another API client and is **not integrated with the React frontend**.

## 2. Technology stack

- Java 21
- Spring Boot 4.2.0
- Spring Web
- Spring Validation
- Spring Security
- Maven
- Spring `RestClient` for communication with System 2

## 3. Responsibilities

- Accept withdrawal and top-up requests.
- Validate required transaction fields.
- Validate that the transaction amount is positive.
- Validate transaction types (`withdraw` and `topup`).
- Route only card numbers beginning with `4`.
- Decline unsupported card ranges.
- Communicate with System 2 through REST.
- Authenticate internal requests to System 2 using a configured service secret.

## 4. Architecture

```text
Postman / API Client
        |
        v
POST /transaction
        |
        v
Transaction Controller
        |
        v
Transaction Routing Service
        |
        v
Transaction Processor Client
        |
        | POST /process
        | X-Service-Secret
        v
System 2 – Transaction Processor
http://localhost:8802
```

## 5. API

### POST `/transaction`

Base URL: `http://localhost:8801`

Full URL:

```text
http://localhost:8801/transaction
```

Content-Type: `application/json`

Example withdrawal request:

```json
{
  "cardNumber": "4111111111111111",
  "pin": "1234",
  "amount": 500,
  "type": "withdraw"
}
```

Example top-up request:

```json
{
  "cardNumber": "4111111111111111",
  "pin": "1234",
  "amount": 2000,
  "type": "topup"
}
```

Supported transaction types: `withdraw`, `topup`.

Supported card range: card numbers beginning with `4`.

The JSON examples use the camelCase request fields used in the current application. Keep the README aligned with the request DTO if that contract changes.

## 6. Routing behaviour

1. Receive the transaction request.
2. Validate required fields.
3. Validate that amount is greater than zero.
4. Validate transaction type.
5. Check whether the card number begins with `4`.
6. Forward supported card requests to System 2.
7. Decline unsupported card ranges without forwarding.
8. Return the processor response or the router's validation/decline response.

System 2 performs card existence, active-status, PIN, balance, and transaction-processing checks.

## 7. Configuration

The router runs on port `8801` and forwards supported requests to System 2 on port `8802`.

Example `application.properties`:

```properties
spring.application.name=transaction-router
server.port=8801
services.transaction-processor.base-url=http://localhost:8802
app.service-auth.secret=${SERVICE_AUTH_SECRET}
```

The internal service secret must match the value configured in System 2. Supply it through an environment variable; do not commit it to source control.

## 8. Run the applications

### Start System 2 first

System 2 must be running at `http://localhost:8802` before testing a supported routed transaction.

### Run System 1

From the `transaction-router` directory in Windows PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```

System 1 runs at:

```text
http://localhost:8801
```

## 9. Test with Postman

- Method: `POST`
- URL: `http://localhost:8801/transaction`
- Header: `Content-Type: application/json`
- Body: raw JSON

Example:

```json
{
  "cardNumber": "4111111111111111",
  "pin": "1234",
  "amount": 100,
  "type": "withdraw"
}
```

Suggested test cases:

| Test case                     | Expected behaviour             |
| ----------------------------- | ------------------------------ |
| Card number begins with `4`   | Forward to System 2            |
| Unsupported card range        | Decline without forwarding     |
| Missing required field        | Validation error               |
| Amount equal to or below zero | Validation error               |
| Unsupported transaction type  | Validation error               |
| Valid card and PIN            | Processor handles transaction  |
| Invalid card or PIN           | Processor declines transaction |
| Insufficient balance          | Processor declines withdrawal  |

Exact response bodies and HTTP statuses depend on the controller, service, and exception-handler implementation.

## 10. Service-to-service security

When calling System 2, System 1 sends the configured internal service-authentication header:

```http
X-Service-Secret: <configured-secret>
```

The secret is read by the backend from the environment. Never place it in React, commit it to Git, or publish it in shared Postman collections.
