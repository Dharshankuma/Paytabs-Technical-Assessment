# PayTabs Banking POC – Transaction Router

## Overview

The Transaction Router is System 1 of the PayTabs Banking POC. It receives banking transaction requests, performs basic request validation and routes supported card transactions to the Transaction Processor (System 2).

## Technology Stack

- Java 21
- Spring Boot 4.2.0
- Spring Web
- Spring Validation
- Spring Security
- Maven

## Responsibilities

- Accept withdrawal and top-up requests.
- Validate required transaction fields.
- Validate that the transaction amount is positive.
- Validate transaction types (`withdraw` and `topup`).
- Route transactions only when the card number starts with `4`.
- Decline unsupported card ranges.
- Communicate with System 2 through REST API.

## Architecture

```text
Client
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
  v
System 2 – Transaction Processor
```

## API

### POST /transaction

**Base URL:** `http://localhost:8081`

Example request:

```json
{
  "card_number": "4111111111111111",
  "pin": "1234",
  "amount": 500,
  "type": "topup"
}
```

Supported transaction types:

- `withdraw`
- `topup`

Supported card range: Card numbers starting with `4`.

## Configuration

The Transaction Processor URL is configured in `application.properties`.

```properties
server.port=8081
services.transaction-processor.base-url=http://localhost:8082
```

## Running the Application

Requirements:

- Java 21

Run:

```bash
./mvnw spring-boot:run
```

On Windows:

```powershell
.\mvnw.cmd spring-boot:run
```
