# PayTabs Banking System – Transaction Processor

## 1. Overview

The Transaction Processor is System 2 of the PayTabs Banking System POC. It is a Spring Boot REST API responsible for validating card details, authenticating customers using PIN verification, processing banking transactions and maintaining transaction records.

It communicates with System 1 (Transaction Router), which forwards supported card transactions to this service.

### Key Responsibilities

- Validate card details against the card database.
- Authenticate customers using SHA-256 PIN hashing.
- Process withdrawal and top-up transactions.
- Check account balance before withdrawals.
- Update card balances after successful transactions.
- Maintain transaction history.
- Encrypt stored card numbers using AES-256-GCM.
- Provide consistent error responses through global exception handling.

## 2. Technology Stack

| Technology        | Purpose                         |
| ----------------- | ------------------------------- |
| Java 21           | Backend programming language    |
| Spring Boot 4.2.0 | REST API framework              |
| Spring Web        | REST API development            |
| Spring Data JPA   | Database access                 |
| Spring Security   | Security configuration          |
| H2 Database       | In-memory database              |
| Maven             | Dependency and build management |
| AES-256-GCM       | Card number encryption          |
| SHA-256           | PIN hashing and card lookup     |

## 3. Architecture

The application follows a layered architecture.

```text
Client / System 1
       |
       v
TransactionProcessorController
       |
       v
TransactionProcessingService
       |
       +--------------------+
       |                    |
       v                    v
CardRepository       TransactionRepository
       |                    |
       v                    v
    Card Entity       Transaction Entity

Security Services:
- PinHashService
- CardNumberHashService
- CardEncryptionService

Configuration:
- CardDataInitializer
- SecurityConfig
- RestClient configuration (not applicable to this service)

Exception Handling:
- GlobalExceptionHandler
- ErrorResponse
```

### Transaction Processing Flow

1. System 1 forwards a transaction request to System 2.
2. System 2 locates the card using its SHA-256 card-number hash.
3. The application checks whether the card exists and is active.
4. The submitted PIN is hashed and compared with the stored PIN hash.
5. The transaction type is evaluated.
6. For withdrawals, the application checks the available balance.
7. The balance is updated for successful withdrawals or top-ups.
8. The transaction record is saved in the database.
9. A transaction response is returned to the caller.

## 4. Security Implementation

### PIN Hashing – SHA-256

Customer PINs are never stored as plaintext.

- The submitted PIN is converted into a SHA-256 hash.
- The resulting hash is compared with the stored PIN hash.
- The original PIN is not stored in the database or transaction history.

### Card Number Encryption – AES-256-GCM

Card numbers are encrypted before being stored.

- AES-256-GCM is used for encryption and authenticated decryption.
- A randomly generated 12-byte initialization vector is used for each encryption operation.
- The initialization vector and encrypted data are stored together.
- The encryption key is loaded from the `CARD_ENCRYPTION_KEY` environment variable.

### Card Number Lookup

A deterministic SHA-256 hash of the card number is used for database lookup.

This allows the application to locate a card without querying the database using its plaintext card number.

**Important:** SHA-256 PIN hashing is implemented to satisfy the assessment specification. Production banking systems require stronger dedicated PIN and credential protection mechanisms.

## 5. Database Configuration

The application uses an in-memory H2 database.

Configuration:

```properties
spring.datasource.url=jdbc:h2:mem:paytabs_processor
spring.datasource.driver-class-name=org.h2.Driver
spring.datasource.username=sa
spring.datasource.password=

spring.jpa.hibernate.ddl-auto=create-drop
spring.jpa.show-sql=true
spring.jpa.open-in-view=false
```

The database contains:

### Cards

Stores:

- Card number hash
- Encrypted card number
- PIN hash
- Customer ID
- Account balance
- Card active status

### Transactions

Stores:

- Transaction reference
- Customer ID
- Transaction type
- Transaction amount
- Transaction status
- Transaction message
- Transaction timestamp

The database is in-memory, so its data is reset when the application restarts.

## 6. Environment Configuration

The application requires an AES-256 encryption key.

### AES-256 Key Generation

Generate the AES-256 encryption key using PowerShell:

```powershell
.\mvnw.cmd compile
java -cp target/classes com.paytabs.transaction_processor.GenerateKey
```

Copy the generated Base64 key and store it as a Windows environment variable:

```powershell
[Environment]::SetEnvironmentVariable(
    "CARD_ENCRYPTION_KEY",
    "PASTE_GENERATED_KEY_HERE",
    "User"
)
```

Restart the terminal after setting the variable.

The application reads the key from `application.properties`:

```properties
app.crypto.card-encryption-key=${CARD_ENCRYPTION_KEY}
```

**Note:** Never commit the encryption key to GitHub.

## 7. Getting Started

### Prerequisites

- Java JDK 21
- Git
- Maven Wrapper (included in the project)

### Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
```

Navigate to the transaction processor directory:

```bash
cd transaction-processor
```

### Configure the encryption key

Set the `CARD_ENCRYPTION_KEY` environment variable as explained in Section 6.

### Build the application

Windows PowerShell:

```powershell
.\mvnw.cmd clean compile
```

### Run the application

```powershell
.\mvnw.cmd spring-boot:run
```

The application runs at:

```text
http://localhost:8802
```

On startup, the application initializes a demo card in the H2 database.

## 8. API Documentation

### Process Transaction

**Endpoint:** `POST /process`

**URL:**

```text
http://localhost:8802/process
```

**Content-Type:** `application/json`

#### Sample Withdrawal Request

```json
{
  "cardNumber": "4111111111111111",
  "pin": "1234",
  "amount": 500,
  "type": "withdraw"
}
```

#### Sample Top-up Request

```json
{
  "cardNumber": "4111111111111111",
  "pin": "1234",
  "amount": 2000,
  "type": "topup"
}
```

#### Successful Response

```json
{
  "status": "SUCCESS",
  "message": "Transaction completed successfully",
  "transactionId": "generated-transaction-reference",
  "balance": 9500.0
}
```

The transaction reference and balance are generated dynamically.

## 9. Transaction Validation and Decline Scenarios

| Scenario                 | Expected Result |
| ------------------------ | --------------- |
| Valid card and PIN       | SUCCESS         |
| Successful withdrawal    | SUCCESS         |
| Successful top-up        | SUCCESS         |
| Invalid card             | DECLINED        |
| Invalid PIN              | DECLINED        |
| Inactive card            | DECLINED        |
| Insufficient balance     | DECLINED        |
| Invalid transaction type | DECLINED        |

Declined business transactions are recorded with their corresponding reasons.

## 10. Global Exception Handling

The application uses centralized exception handling through `@RestControllerAdvice`.

It handles:

- Request validation errors – HTTP 400.
- Malformed JSON requests – HTTP 400.
- Unexpected application errors – HTTP 500.

Error responses follow a consistent structure:

```json
{
  "timestamp": "2026-12-02T21:30:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Card number is required",
  "path": "/process"
}
```

## 11. Demo Card

The application initializes a demonstration card for local testing.

| Property        | Value            |
| --------------- | ---------------- |
| Card Number     | 4111111111111111 |
| PIN             | 1234             |
| Customer ID     | customer-001     |
| Initial Balance | 10000.00         |
| Card Status     | Active           |

These are demonstration credentials only and must not be used for real financial transactions.

## 12. Assessment Requirements Covered

| Requirement                    | Implementation                 |
| ------------------------------ | ------------------------------ |
| Card validation                | CardRepository                 |
| SHA-256 PIN hashing            | PinHashService                 |
| Card number encryption         | CardEncryptionService          |
| Card number lookup             | CardNumberHashService          |
| Withdrawal processing          | TransactionProcessingService   |
| Top-up processing              | TransactionProcessingService   |
| Balance validation and updates | TransactionProcessingService   |
| Transaction history            | TransactionRepository          |
| REST API                       | TransactionProcessorController |
| Global exception handling      | GlobalExceptionHandler         |
| In-memory database             | H2 Database                    |

## 13. Limitations

This is a proof-of-concept banking application developed for the PayTabs technical assessment.

- Uses an in-memory database.
- Contains demonstration card credentials.
- Does not represent a production banking infrastructure.
- Production deployment would require additional authentication, authorization, transaction concurrency controls, monitoring and security hardening.
