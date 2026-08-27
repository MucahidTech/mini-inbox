# Mini Inbox

![NestJS](https://img.shields.io/badge/NestJS-v11-E0234E?style=flat&logo=nestjs&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-v16-000000?style=flat&logo=nextdotjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-v6-2D3748?style=flat&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-v16-4169E1?style=flat&logo=postgresql&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-v5-3178C6?style=flat&logo=typescript&logoColor=white)
![Tests](https://img.shields.io/badge/Tests-28%20Passed-brightgreen.svg)
![Architecture](https://img.shields.io/badge/Architecture-Multi--Tenant-blueviolet.svg)
![Docker](https://img.shields.io/badge/Docker-Supported-2496ED?style=flat&logo=docker&logoColor=white)

---

A production-ready, multi-tenant customer support inbox architecture. It ingests customer messages via webhooks, isolates tenant data at the database layer, generates context-aware AI auto-replies using LLM providers, and provides a real-time management dashboard for human operators.

---

## 🌟 Key Capabilities

- **Webhook Message Ingestion** — Standardized entry point (`POST /webhook/:tenantId/message`) for external channels.
- **Context-Aware AI Auto-Reply** — Dynamically fetches tenant-specific system prompts and knowledge bases with a pluggable LLM provider pattern.
- **Operator Human Takeover** — Seamless transition between AI automation and manual human support per conversation thread.
- **Strict Tenant Isolation** — Dual-layer security enforcing data boundaries via explicit query scopes and Prisma AsyncLocalStorage client extensions.
- **Idempotency & Deduplication** — Built-in deduplication engine rejecting duplicate `externalId` payloads per tenant scope.
- **Interactive Simulator** — Built-in test panel inside the dashboard to simulate real-time webhook payloads without external tools.
- **High Test Coverage** — 28 unit and integration tests covering isolation bounds, edge cases, and fallback mechanisms.

---

## 🏗️ Architecture & Security Highlights

### Multi-Tenant Isolation (Defense-in-Depth)

- **Explicit Scoping:** Controller and Service layers explicitly enforce `tenantId` filtering on all database interactions.
- **Prisma Client Extension (Fail-Safe):** Utilizes Node.js `AsyncLocalStorage` to automatically append `tenantId` filters at the ORM layer. Any query executed without a valid tenant context is intercepted and blocked at runtime.
- **Security via Anonymity:** Cross-tenant access attempts intentionally return `404 Not Found` instead of `403 Forbidden` to prevent resource enumeration.

### System Resilience

- **Guaranteed Message Persistence:** Inbound messages are stored prior to triggering LLM pipelines, ensuring no customer data is lost if AI providers experience outages.
- **Graceful Degraded State:** If an LLM call fails, the transaction logs the error and safely delivers the customer message to human operators without crashing the webhook pipeline.

---

## 📸 Overview & Interface

### 1. Dashboard - Empty State

![Dashboard - Empty State](screenshots/dashboard-empty.png)
_Description: The main dashboard interface prior to selecting an active tenant._

### 2. Message Simulator

![Message Simulator](screenshots/message-simulator.png)
_Description: Built-in simulator with success and duplicate detection._

### 3. Conversation with AI Reply

![Conversation with AI Reply](screenshots/conversation-ai-reply.png)
_Description: Full conversation thread displaying customer messages, automated AI responses, and operator intervention._

---

## 🚀 Quick Start (Local Setup)

### Prerequisites

- **Node.js**: `>= 20`
- **npm**: `>= 10`
- **Docker Desktop**: Running for PostgreSQL instance

### Installation & Execution

```bash
# 1- Install all workspace dependencies
npm run install:all 
# 2- Setup environment, start PostgreSQL container, apply migrations, and seed initial data
npm run db:setup     
# 3- Start backend API & frontend application concurrently
npm run dev         
```

Access the dashboard at **`http://localhost:3001`** (Backend API running on `http://localhost:3000`).

### Seeded Tenants

The seed script creates two tenants with distinct personas and knowledge bases:

| Tenant | Name              | Persona                    |
| ------ | ----------------- | -------------------------- |
| A      | Electronics Store | Electronics store support  |
| B      | Dental Clinic     | Dental clinic receptionist |

---

## ⚙️ Environment Variables

A `.env` file is automatically generated via `npm run db:setup`. Configure the following variables as needed:

| Variable              | Default Value                                                               | Description                                                 |
| :-------------------- | :-------------------------------------------------------------------------- | :---------------------------------------------------------- |
| `DATABASE_URL`        | `postgresql://postgres:postgres@localhost:5432/mini_inbox_db?schema=public` | Connection string for PostgreSQL instance                   |
| `PORT`                | `3000`                                                                      | Backend API listener port                                   |
| `LLM_PROVIDER`        | `stub`                                                                      | Active LLM integration                                      |
| `LLM_API_KEY`         | `your_api_key_here`                                                         | _(Optional)_ Required only if using a real LLM provider     |
| `NEXT_PUBLIC_API_URL` | `http://localhost:3000`                                                     | _(Optional)_ Backend API base URL. Fallback used if omitted |

---

## 🧪 Testing & Quality Assurance

### Automated Test Suite

Runs unit tests covering tenant guards, Prisma context isolation, and auto-reply bypass logic:

```bash
npm run test
```

### Static Analysis & Linting

```bash
npm run lint
```

### Manual Testing Options

- **Built-in UI Simulator:** Launch the web panel at `http://localhost:3001`, click **"Test Message"**, select a tenant persona, and dispatch test payloads.

> **Note:** Sending a message via the built-in simulator auto-refreshes both the conversation list and the open thread — new messages appear instantly with auto-scroll.

- **REST Client Suite:** Pre-configured API requests are available in `backend/requests/api-tests.rest`.
- **cURL Integration:**

```bash
  curl -X POST "http://localhost:3000/webhook/YOUR_TENANT_ID/message" \
    -H "Content-Type: application/json" \
    -d '{
      "externalId": "msg-001",
      "from": "+966500000111",
      "text": "Hello, what are your working hours?"
    }'
```

---

## 📁 Project Structure

```text
mini-inbox/
├── backend/                    # NestJS API Layer
│   ├── prisma/                 # Schema, migrations, and seed scripts
│   ├── src/
│   │   ├── prisma/             # Service & AsyncLocalStorage Tenant Extension
│   │   ├── tenant/             # Interceptors, Guards, and Context Management
│   │   ├── llm/                # Abstraction layer & LLM providers
│   │   ├── conversation/       # Business logic & APIs
│   │   └── webhook/            # Public webhook ingestion endpoint
│   └── requests/               # REST API test files
├── frontend/                   # Next.js 16 Dashboard App
│   └── src/
│       ├── app/                # Next.js App Router (pages & layouts)
│       ├── components/         # Dashboard & Simulator UI components
│       └── lib/                # API Client & State management
├── screenshots/                # UI previews for documentation
├── docker-compose.yml          # PostgreSQL 16 local setup
├── setup.sh                    # One-command environment bootstrap script
├── LICENSE                     # MIT License
└── README.md
```

---

## Why This Project?

This project demonstrates production-grade SaaS architecture in a focused, readable codebase:

| Concern                    | Implementation                                                              |
| -------------------------- | --------------------------------------------------------------------------- |
| **Multi-tenant isolation** | Two layers: explicit `tenantId` + Prisma Extension with `AsyncLocalStorage` |
| **AI integration**         | Pluggable `LLMProvider` interface with stub + factory pattern               |
| **Message deduplication**  | Per-tenant `externalId` uniqueness prevents duplicate inbound messages      |
| **Error resilience**       | Customer messages are never lost — stored before LLM call                   |
| **Type-safe database**     | Prisma with migrations and strict query scoping                             |
| **Clean architecture**     | Separation of concerns — services, controllers, guards, interceptors        |

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
