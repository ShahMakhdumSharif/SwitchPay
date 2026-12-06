# SwitchPay

**A multi-channel payment switching platform built around a consistent transaction lifecycle and double-entry ledger.**

[![Render deployment](https://img.shields.io/badge/Render-Live-176B4D?style=flat-square)](https://switchpay-y7h6.onrender.com/)
[![Vercel deployment](https://img.shields.io/badge/Vercel-Live-000000?style=flat-square&logo=vercel&logoColor=white)](https://switch-pay-six.vercel.app/)
[![Java](https://img.shields.io/badge/Java-21-ED8B00?style=flat-square&logo=openjdk&logoColor=white)](https://openjdk.org/projects/jdk/21/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4-6DB33F?style=flat-square&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)

SwitchPay is a full-stack banking and payments application for personal customers, merchants, and platform operators. ATM withdrawals, account transfers, and web checkout payments enter through channel adapters and pass through one authorization and transaction switch. Approved transactions are recorded in a balanced ledger, with settlement, refund, reversal, audit, and operational workflows built around that lifecycle.

> This repository is an educational software engineering project. It simulates banking and payment flows; it is not connected to a bank, card network, or external payment processor.

## Product preview

The public site explains the product and provides account registration and sign-in. Authenticated workspaces expose role-specific customer, merchant, and operations tools.

[![SwitchPay product homepage](docs/switchpay-home.png)](https://switchpay-y7h6.onrender.com/#/)

*Product homepage UI preview, captured from the frontend. Open the [Render deployment](https://switchpay-y7h6.onrender.com/) or the [Vercel deployment](https://switch-pay-six.vercel.app/).*

## Capabilities

| Audience | Workflows |
| --- | --- |
| **Buyer** | View accounts and balances; simulate ATM inquiries and withdrawals; transfer between accounts; pay merchant checkout links; review transaction history. |
| **Seller** | Manage a merchant profile; create shareable checkout sessions; review settlements; issue permitted refunds. |
| **Admin** | Operate accounts, channels, users, and settlements; inspect the ledger and audit trail; review failed or stuck transactions; perform authorized adjustments. |

Supported transaction channels are **ATM**, **MOBILE**, and **WEB**. Amounts are represented in **BDT**.

## Architecture and workflows

SwitchPay is a modular monolith. The React SPA calls a Spring REST API; backend modules own their domain logic and persistence. Cross-module capabilities are accessed through shared ports, while transaction completion is distributed through a synchronous domain event.

### Application architecture

```mermaid
flowchart LR
    subgraph Client[Client application]
        SITE[Public site]
        BUYER[Buyer workspace]
        SELLER[Seller workspace]
        ADMIN[Admin workspace]
        SITE --> BUYER
        SITE --> SELLER
    end

    subgraph Platform[Spring Boot modular monolith]
        WEB[REST controllers]
        SEC[JWT authentication and role authorization]
        CH[Channel module<br/>ATM · MOBILE · WEB adapters]
        SW[Switch module<br/>idempotency · transaction state]
        RULES[Authorization chain<br/>account · limits · funds]
        ROUTER[Transaction router]
        BANK[Banking module<br/>accounts and balances]
        GATEWAY[Gateway module<br/>checkout and settlements]
        LEDGER[Ledger module<br/>balanced postings]
        ADJ[Adjustment module<br/>refunds and reversals]
        OPS[Monitoring module<br/>operations and metrics]
        AUDIT[Security module<br/>users and audit trail]
        PORTS[Shared ports and domain events]
    end

    DB[(PostgreSQL<br/>Flyway-managed schema)]
    EXT[Actuator and Prometheus]

    BUYER --> WEB
    SELLER --> WEB
    ADMIN --> WEB
    WEB --> SEC
    SEC -. role checks .-> WEB
    WEB --> CH
    WEB --> SW
    WEB --> GATEWAY
    WEB --> ADJ
    WEB --> OPS
    CH --> SW
    SW --> RULES --> ROUTER
    ROUTER --> BANK
    ROUTER --> GATEWAY
    SW --> PORTS
    PORTS --> LEDGER
    PORTS --> GATEWAY
    PORTS --> AUDIT
    PORTS --> OPS
    ADJ --> PORTS
    BANK --> DB
    GATEWAY --> DB
    LEDGER --> DB
    ADJ --> DB
    OPS --> DB
    AUDIT --> DB
    OPS --> EXT
```

### End-to-end transaction workflow

This flow shows the common path for a buyer transaction. ATM withdrawals and mobile transfers use banking handlers; web payments use checkout sessions and the gateway handler. The seller and admin workflows continue after the payment path.

```mermaid
flowchart TD
    START([Customer opens or signs in]) --> AUTH{Authenticated?}
    AUTH -- No --> ACCOUNT[Register buyer or sign in]
    ACCOUNT --> JWT[Issue JWT and load role-specific workspace]
    AUTH -- Yes --> ROLE
    JWT --> ROLE{Role-specific workspace}
    ROLE -- Buyer --> CHANNEL{Choose transaction channel}
    ROLE -- Seller --> SESSION[Create checkout session]
    SESSION --> LINK[Share payment link]
    LINK --> CHECKOUT
    ROLE -- Admin --> ADMINOPS{Admin action}
    ADMINOPS -- Monitor --> REVIEW[Review operations, audit, and ledger]
    ADMINOPS -- Settle --> BATCH[Run settlement batch]
    REVIEW --> DONE

    CHANNEL -- ATM --> ATM[ATM inquiry or withdrawal]
    CHANNEL -- Mobile --> TRANSFER[Account transfer]
    CHANNEL -- Web checkout --> CHECKOUT[Open merchant payment link]

    ATM --> REQUEST[Submit request with idempotency key]
    TRANSFER --> REQUEST
    CHECKOUT --> REQUEST
    REQUEST --> ADAPTER[Validate active channel and normalize request]
    ADAPTER --> EXISTING{Idempotency key already seen?}
    EXISTING -- Yes --> RESPONSE[Return existing transaction result]
    EXISTING -- No --> PENDING[Persist transaction as PENDING]
    PENDING --> RULES[Run account, transaction-limit, and funds rules]
    RULES --> AUTHZ{Rules approve?}

    AUTHZ -- No --> DECLINE[Mark DECLINED and record reason]
    AUTHZ -- Yes --> ROUTE[Route by transaction type]
    ROUTE --> HANDLER{Handler result}
    HANDLER -- Error --> FAILED[Mark FAILED]
    HANDLER -- Approved --> APPROVED[Mark APPROVED and apply account or checkout changes]
    HANDLER -- Declined --> DECLINED[Mark DECLINED]

    DECLINE --> EVENT[Publish completion event and audit outcome]
    FAILED --> EVENT
    DECLINED --> EVENT
    APPROVED --> EVENT
    EVENT --> LEDGER{Approved financial transaction?}
    LEDGER -- Yes --> POST[Post balanced debit and credit entries]
    LEDGER -- No --> MONITOR[Update metrics and operational visibility]
    POST --> MERCHANT{Merchant payment?}
    MERCHANT -- Yes --> QUEUE[Queue payment for merchant settlement]
    MERCHANT -- No --> MONITOR
    QUEUE --> MONITOR
    MONITOR --> RESPONSE
    RESPONSE --> HISTORY[Show receipt and transaction history]

    HISTORY --> AFTER{Follow-up action?}
    AFTER -- No --> DONE([Complete])
    AFTER -- Refund or reversal --> ADJUST[Authorized seller or admin requests adjustment]
    ADJUST --> VALIDATE[Validate original transaction and adjustment rules]
    VALIDATE --> ADJLEDGER[Post opposing ledger entries and update balances or settlement]
    ADJLEDGER --> ADJAUDIT[Record adjustment and audit trail]
    ADJAUDIT --> DONE
    QUEUE --> READY[Payment awaits settlement batch]
    READY --> BATCH
    BATCH --> PAYOUT[Record settlement for merchant]
    PAYOUT --> DONE
```

### Workflow summary

1. A customer registers or signs in; JWT authentication and role checks control access to buyer, seller, and admin workspaces.
2. A buyer starts an ATM, mobile transfer, or merchant checkout request. The channel adapter validates the channel and maps its payload to the shared transaction model.
3. The switch returns the stored result for a duplicate idempotency key. Otherwise it saves a pending transaction, evaluates authorization rules, and routes an eligible request to the banking or checkout handler.
4. The outcome is persisted and published. Approved financial transactions produce balanced ledger entries; approved merchant payments also enter the settlement queue. Audit and monitoring listeners record the outcome.
5. The customer receives the transaction result and can review history. Authorized seller or admin users can process eligible refunds or reversals; admins can run settlement batches and review operations data.

### Database schema

The following inventory reflects the Flyway migrations in [`src/main/resources/db/migration/`](src/main/resources/db/migration/). Primary keys, foreign keys, unique constraints, and notable checks are listed from the SQL definitions. Columns not marked nullable in the constraints column are `NOT NULL`; fields named like another table's ID are not foreign keys unless identified as one below.

| Table | Columns | Keys and constraints |
| --- | --- | --- |
| `roles` | `id BIGSERIAL`, `name VARCHAR(32)` | PK `id`; `name` is required and unique. |
| `users` | `id BIGSERIAL`, `email VARCHAR(255)`, `password_hash VARCHAR(255)`, `full_name VARCHAR(255)`, `active BOOLEAN`, `created_at TIMESTAMPTZ` | PK `id`; required unique `email`; `active` defaults to `TRUE`; `created_at` defaults to `NOW()`. |
| `user_roles` | `user_id BIGINT`, `role_id BIGINT` | Composite PK (`user_id`, `role_id`); FKs to `users(id)` and `roles(id)`, both cascade on delete. |
| `revoked_tokens` | `token_id VARCHAR(128)`, `expires_at TIMESTAMPTZ` | PK `token_id`; `expires_at` required; index on `expires_at`. |
| `audit_logs` | `id BIGSERIAL`, `actor_user_id BIGINT`, `action VARCHAR(100)`, `target VARCHAR(255)`, `details TEXT`, `created_at TIMESTAMPTZ` | PK `id`; nullable FK `actor_user_id` to `users(id)` with `SET NULL`; `target` and `details` nullable; indexes on actor and creation time. |
| `accounts` | `id BIGSERIAL`, `account_no VARCHAR(64)`, `user_id BIGINT`, `type VARCHAR(32)`, `balance NUMERIC(19,2)`, `status VARCHAR(32)`, `currency VARCHAR(3)`, `version BIGINT`, `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ` | PK `id`; required unique `account_no`; `user_id` is nullable and has **no FK constraint** in the migration; balance defaults to `0.00`, status to `ACTIVE`, currency to `BDT`, version to `0`; indexes on account number, user ID, and status. |
| `channels` | `id BIGSERIAL`, `code VARCHAR(32)`, `type VARCHAR(16)`, `name VARCHAR(100)`, `location VARCHAR(255)`, `status VARCHAR(16)`, `created_at TIMESTAMPTZ` | PK `id`; required unique `code`; `type` check allows `ATM`, `MOBILE`, `WEB`; `status` check allows `ACTIVE`, `INACTIVE` and defaults to `ACTIVE`. |
| `merchants` | `id BIGSERIAL`, `user_id BIGINT`, `business_name VARCHAR(150)`, `settlement_account_no VARCHAR(34)`, `status VARCHAR(16)`, `created_at TIMESTAMPTZ` | PK `id`; required unique FK `user_id` to `users(id)`; status check allows `ACTIVE`, `SUSPENDED`, `CLOSED`; status defaults to `ACTIVE`. |
| `checkout_sessions` | `id BIGSERIAL`, `token VARCHAR(64)`, `merchant_id BIGINT`, `amount NUMERIC(19,2)`, `currency VARCHAR(3)`, `status VARCHAR(16)`, `expires_at TIMESTAMPTZ`, `created_at TIMESTAMPTZ`, `transaction_ref VARCHAR(64)` | PK `id`; required unique `token`; required FK `merchant_id` to `merchants(id)`; amount must be positive; status check allows `CREATED`, `PAID`, `EXPIRED`, `CANCELLED`; `transaction_ref` is nullable and has no FK constraint; index on merchant ID. |
| `transactions` | `id BIGSERIAL`, `reference VARCHAR(64)`, `idempotency_key VARCHAR(128)`, `type VARCHAR(32)`, `channel_id BIGINT`, `channel_code VARCHAR(32)`, `status VARCHAR(32)`, `amount NUMERIC(19,2)`, `currency VARCHAR(3)`, `source_account_id BIGINT`, `source_account_no VARCHAR(64)`, `destination_account_id BIGINT`, `destination_account_no VARCHAR(64)`, `merchant_id BIGINT`, `checkout_session_id BIGINT`, `actor_user_id BIGINT`, `decline_reason VARCHAR(255)`, `created_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ` | PK `id`; required unique `reference` and `idempotency_key`; nullable: `channel_id`, `channel_code`, source/destination account IDs and numbers, `merchant_id`, `checkout_session_id`, `actor_user_id`, `decline_reason`; `amount` defaults to `0.00`, `currency` to `BDT`; relationship ID fields are **not declared as FKs** in this migration; indexes on status, channel code, actor user ID, and creation time. |
| `transaction_adjustments` | `id BIGSERIAL`, `original_transaction_id BIGINT`, `type VARCHAR(32)`, `amount NUMERIC(19,2)`, `reason VARCHAR(255)`, `status VARCHAR(32)`, `created_by BIGINT`, `created_at TIMESTAMPTZ` | PK `id`; required FK `original_transaction_id` to `transactions(id)`; status defaults to `PENDING`; `created_by` has no FK constraint; indexes on original transaction ID and status. |
| `ledger_entries` | `id BIGSERIAL`, `transaction_id BIGINT`, `account_id BIGINT`, `entry_type VARCHAR(32)`, `amount NUMERIC(19,2)`, `adjustment_id BIGINT`, `created_at TIMESTAMPTZ` | PK `id`; required FKs `transaction_id` to `transactions(id)` and `account_id` to `accounts(id)`; nullable FK `adjustment_id` to `transaction_adjustments(id)`; indexes on each FK. |
| `settlements` | `id BIGSERIAL`, `merchant_id BIGINT`, `period_date DATE`, `total_amount NUMERIC(19,2)`, `status VARCHAR(16)`, `created_at TIMESTAMPTZ` | PK `id`; required FK `merchant_id` to `merchants(id)`; status check allows `PENDING`, `COMPLETED` and defaults to `PENDING`; total defaults to `0.00`; indexes on merchant and status. |
| `settlement_items` | `id BIGSERIAL`, `settlement_id BIGINT`, `transaction_id BIGINT`, `transaction_ref VARCHAR(64)`, `amount NUMERIC(19,2)` | PK `id`; FKs to `settlements(id)` (cascade on delete) and `transactions(id)`; unique (`settlement_id`, `transaction_id`); index on transaction ID. |

Schema migrations are the source of truth. In particular, several transaction and account identifiers are application-level references rather than database-enforced foreign keys.

### Engineering choices

- **Modular boundaries:** cross-module calls use interfaces in `common.port`; completed transactions are announced through domain events.
- **Idempotency:** callers provide an idempotency key so safe retries do not execute a payment twice.
- **Ledger integrity:** money movements are posted as debit and credit entries that must balance.
- **Authorization:** server-side Spring Security and method-level role checks enforce access. Frontend route guards provide navigation behavior only.
- **Schema evolution:** Flyway owns schema changes; Hibernate validates the schema at startup.
- **Observability:** Spring Boot Actuator and Micrometer expose health and application metrics, with Prometheus/Grafana configuration available for local use.

## Technology

| Layer | Stack |
| --- | --- |
| Backend | Java 21, Spring Boot 3, Spring Security, Spring Data JPA, Spring Validation |
| Persistence | PostgreSQL 16, Flyway |
| Frontend | React 18, Vite 5, React Router, Tailwind CSS, Recharts |
| API and operations | REST, OpenAPI/Swagger UI, Actuator, Micrometer/Prometheus |
| Packaging | Multi-stage Docker image; Spring Boot serves the built SPA and API from one origin |

## Run locally

### Docker Compose

Prerequisites: Docker with Compose.

```bash
cp .env.example .env
# Set local values for passwords and JWT_SECRET in .env.
docker compose up --build
```

The application is available at [http://localhost:8080](http://localhost:8080). Health is reported at [http://localhost:8080/actuator/health](http://localhost:8080/actuator/health). Compose starts PostgreSQL and the app; the app runs Flyway migrations at startup.

### Development mode

Prerequisites: Java 21, Maven, Node.js 20+, and Docker Compose.

Start PostgreSQL:

```bash
docker compose up -d db
```

In one terminal, run the backend with local connection settings:

```bash
export SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/switchpay
export SPRING_DATASOURCE_USERNAME=switchpay
export SPRING_DATASOURCE_PASSWORD=change-me
export JWT_SECRET=local-dev-jwt-secret-key-at-least-32-characters
export ADMIN_EMAIL=admin@switchpay.local
export ADMIN_PASSWORD=change-me
mvn spring-boot:run
```

In another terminal, run the frontend:

```bash
cd frontend
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Vite proxies API requests to the backend on port 8080.

### Configuration

Use `.env.example` as the reference for the Compose environment. The main settings are:

| Variable | Purpose |
| --- | --- |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Local PostgreSQL container and database credentials |
| `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD` | Backend database connection |
| `JWT_SECRET`, `JWT_EXPIRATION_MINUTES` | JWT signing secret and token lifetime |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Initial administrator bootstrap credentials |
| `APP_PORT`, `DB_PORT` | Host ports for the app and database in Compose |
| `GRAFANA_ADMIN_PASSWORD` | Grafana password for the optional monitoring profile |

Use unique secrets outside local development. Do not commit `.env` files or production credentials.

## API and documentation

- **OpenAPI UI:** `/swagger-ui/index.html` when the application is running.
- **OpenAPI document:** `/v3/api-docs`.
- **Health:** `/actuator/health`.
- **Prometheus metrics:** `/actuator/prometheus` when exposed by the active profile; access follows the application security configuration (the local Compose monitoring setup can make it available to Prometheus).
- **Postman collection:** [`docs/postman/`](docs/postman/).
- **Architecture diagram:** [`docs/architecture.mmd`](docs/architecture.mmd).
- **End-to-end workflow diagram:** [`docs/workflow.mmd`](docs/workflow.mmd).
- **Database migrations:** [`src/main/resources/db/migration/`](src/main/resources/db/migration/); the README schema inventory above summarizes the current SQL schema.
- **Monitoring screenshots:** [`docs/evidence/monitoring/`](docs/evidence/monitoring/).

## Tests and quality checks

Run backend tests with Maven:

```bash
mvn test
```

For the full verification lifecycle, including integration tests where configured:

```bash
mvn verify
```

Build the frontend independently with:

```bash
cd frontend
npm ci
npm run build
```

The GitHub Actions workflow is defined in [`.github/workflows/ci-cd.yml`](.github/workflows/ci-cd.yml).

## Deployment

| Platform | Live application |
| --- | --- |
| Render | [switchpay-y7h6.onrender.com](https://switchpay-y7h6.onrender.com/) |
| Vercel | [switch-pay-six.vercel.app](https://switch-pay-six.vercel.app/) |

The Render `Dockerfile` builds the React app, copies its static output into the Spring Boot application, and runs the packaged service as a non-root user. Configure the database URL, database credentials, JWT secret, and initial administrator credentials through the deployment environment. Keep deployment secrets in the hosting provider’s secret store.

## Repository layout

```text
src/main/java/com/switchpay/     Spring Boot application and domain modules
src/main/resources/db/migration/ Flyway schema migrations
frontend/src/                    React application
docs/                            Architecture, database, API, and evidence
monitoring/                      Prometheus and Grafana provisioning
```

## License

No license file is currently included. Contact the repository owner before redistributing this project.
