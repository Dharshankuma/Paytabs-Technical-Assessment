# PayTabs Internship Hiring 2027 – Technical Assessment

This repository contains my submissions for the **PayTabs Internship Hiring 2027 Technical Assessment**. It is organized into seperate independent assessment areas: a Java-based banking system, a Go-based transaction processing engine

## Repository Structure

```text
paytabs-assessment/
├── java-banking-system/
│   ├── Frontend/
│   ├── transaction-router/
│   ├── transaction-processor/
│   └── README.md
├── golang-transaction-engine/
│   └── README.md
└── README.md
```

## Assessment Overview

### 1. Java – Banking System

A simplified banking application built with Java and Spring Boot. It demonstrates transaction routing, card and PIN validation, transaction processing, and role-based access.

**Key components**

- **System 1 – Transaction Router:** Receives transaction requests, validates request data and supported card ranges, and forwards supported transactions to System 2.
- **System 2 – Transaction Processor:** Validates cards and PINs, processes withdrawals and top-ups, updates balances, and records transaction history.
- **React Frontend:** Provides separate Super Admin and Customer experiences, including login, transaction monitoring, customer balance, transaction history, and customer top-up.

**Technology stack:** Java 21, Spring Boot, Spring Security, JWT, React, Vite, H2, Spring Data JPA, SHA-256 PIN hashing, and AES-256-GCM card-number encryption.

**Integration and testing:** The React frontend communicates directly with System 2 for user-facing operations. System 1 is tested independently through Postman and communicates with System 2 through its internal transaction-processing API.

See [`java-banking-system/README.md`](java-banking-system/README.md) for the assessment overview and setup instructions. See the README files inside the individual backend folders for service-specific details.

### 2. Go – Transaction Processing Engine

A Go-based transaction processing engine that simulates a simplified payment-switch authorization service using in-memory storage.

**Key capabilities**

- In-memory card storage using Go maps.
- Card validation, including active/blocked status.
- SHA-256 PIN hashing and verification.
- Withdrawal and top-up processing.
- Balance validation and updates.
- Transaction logging and history retrieval.
- Balance and transaction-history APIs.

**Technology:** Go, HTTP APIs, in-memory data structures, and SHA-256 hashing.

See [`golang-transaction-engine/README.md`](golang-transaction-engine/README.md) for implementation details, API documentation, and instructions to run and test the engine.

## Technologies at a Glance

| Assessment area       | Main technologies                                           |
| --------------------- | ----------------------------------------------------------- |
| Java Banking System   | Java 21, Spring Boot, Spring Security, JWT, React, Vite, H2 |
| Go Transaction Engine | Go, HTTP APIs, in-memory storage, SHA-256                   |

## Getting Started

The assessment areas are independent. Open the corresponding folder and follow its README for prerequisites, environment configuration, build/run commands, API examples, and testing instructions.

> **Note:** Some components require local environment variables or secrets. Configure these locally as described in the relevant README files. Do not commit passwords, JWT secrets, encryption keys, service-authentication secrets, or other credentials to the repository.
