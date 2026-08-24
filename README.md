# Mini Inbox

<p align="center">
  <img src="https://img.shields.io/badge/NestJS-v11-E0234E?style=flat&logo=nestjs&logoColor=white" alt="NestJS" />
  <img src="https://img.shields.io/badge/Next.js-v16-000000?style=flat&logo=nextdotjs&logoColor=white" alt="Next.js" />
  <img src="https://img.shields.io/badge/Prisma-v6-2D3748?style=flat&logo=prisma&logoColor=white" alt="Prisma" />
  <img src="https://img.shields.io/badge/PostgreSQL-v16-4169E1?style=flat&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/TypeScript-v5-3178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Docker-Supported-2496ED?style=flat&logo=docker&logoColor=white" alt="Docker" />
  <img src="https://img.shields.io/badge/Tests-28%20Passed-brightgreen.svg" alt="Tests" />
  <img src="https://img.shields.io/badge/License-ISC-blue.svg" alt="License ISC" />
</p>

---

A lightweight multi-tenant customer support inbox that receives messages via webhook, stores them in conversations, auto-replies using an LLM (or stub), and provides a dashboard for human operators to view and take over conversations.

---

## Features

- **Inbound Webhook** — `POST /webhook/:tenantId/message`
- **Auto-reply** — LLM (or stub) with per-tenant system prompt + knowledge base
- **Dashboard** — Two-pane UI with conversation list and thread view
- **Operator Takeover / Release** — Disable or re-enable AI per conversation
- **Built-in Message Simulator** — Floating panel to send test messages from the UI (no curl needed)
- **Tenant Isolation** — Two layers: explicit `tenantId` in queries + Prisma Client Extension with AsyncLocalStorage (fail-safe)
- **28 Unit Tests** — Tenant isolation, auto-reply bypass, Prisma extension helpers

---

## Quick Start

From the repository root:

```bash
npm run install:all  # Install dependencies
npm run db:setup     # Create .env, start PostgreSQL, migrate, seed
npm run dev          # Start backend (3000) + frontend (3001)
```

Then open **http://localhost:3001**

### Seed creates two tenants:

| Tenant | Name              | Persona                    |
| ------ | ----------------- | -------------------------- |
| A      | متجر الإلكترونيات | Electronics store support  |
| B      | عيادة الأسنان     | Dental clinic receptionist |

---

## Manual Testing

### Method 1: Built-in Message Simulator (Recommended)

1. Open **http://localhost:3001**
2. Select a tenant from the dropdown
3. Click **"🧪 Test Message"** (bottom-right)
4. Fill: Tenant, Channel, Phone, Message
5. Click **"Send Message"**

The conversation and AI reply appear instantly with auto-scroll.

### Method 2: curl

```bash
curl -X POST "http://localhost:3000/webhook/TENANT_A_ID/message" \
-H "Content-Type: application/json" \
-d '{
"externalId": "whatsapp-test-001",
"from": "+966500000111",
"text": "Hello, I want to ask about the return policy"
}'
```

Replace `TENANT_A_ID` with the actual ID printed by the seed script.

#### **Note:** Sending a message via the built-in simulator auto-refreshes both the conversation list and the open thread — new messages appear instantly with auto-scroll.

---

### REST Client Suite

A full test suite is available at `backend/requests/api-tests.rest` (VS Code REST Client extension required).

---

## Unit Tests

```bash
npm run test # Runs 28 Jest tests (tenant isolation, auto-reply bypass, Prisma extension)
```

---

## Linting

```bash
npm run lint # Runs ESLint on both backend and frontend
```

---

## Project Structure

```text
mini-inbox/
├── backend/                    # NestJS API
│   ├── prisma/
│   │   ├── schema.prisma       # Database schema
│   │   ├── migrations/         # SQL migrations
│   │   └── seed.ts             # Seed script (2 tenants)
│   ├── src/
│   │   ├── prisma/             # PrismaService + tenant isolation extension
│   │   ├── tenant/             # TenantGuard, TenantInterceptor, TenantContext
│   │   ├── llm/                # LLM interface + stub provider + factory
│   │   ├── customer/           # Customer service
│   │   ├── conversation/       # Conversation service + controller
│   │   ├── message/            # Inbound + auto-reply services
│   │   └── webhook/            # Webhook controller
│   └── requests/
│       └── api-tests.rest      # REST Client test suite
├── frontend/                   # Next.js dashboard
│   └── src/
│       ├── lib/                # API client, types, TenantContext
│       ├── components/         # UI components (Header, ConversationList, etc.)
│       └── app/                # Dashboard page + layout
├── scripts/
│   └── setup.sh                # One-command setup
├── docker-compose.yml          # PostgreSQL 16
└── README.md
```

---

## Tenant Isolation (Quick Overview)

Two layers prevent cross-tenant access:

- **Explicit** — Every query includes tenantId in `where`.
- **Automatic** — Prisma Client Extension adds `tenantId` from `AsyncLocalStorage`. If absent, the query is blocked (fail-safe).

Cross-tenant access returns `404` (not `403`) to avoid leaking existence.

---

## Behavior When Things Go Wrong

### LLM Provider Fails

- The incoming customer message is **never lost** — stored before LLM call.
- The error is logged.
- `autoReply()` returns `null`.
- Webhook response includes `aiReplyStored: false`.

### Invalid Webhook Payload

- Missing `from` or `text` → HTTP `400 Bad Request`.
- Tenant not found → HTTP `400 Bad Request`.

### Missing or Invalid Tenant Header

- Missing `x-tenant-id` → HTTP `401 Unauthorized`.
- Tenant does not exist → HTTP `401 Unauthorized`.

### Cross-Tenant Access Attempt

- Query with wrong `tenantId` → HTTP `404 Not Found` (not `403`, avoids leaking existence).

---

## What Was Deliberately Cut

- **Authentication** — Tenants identified by `x-tenant-id` header. No login.
- **Real channel integrations** — No WhatsApp/Instagram/Telegram APIs.
- **Streaming responses** — No WebSockets. A refresh button is sufficient.
- **Comprehensive test suite** — Only riskiest logic tested (28 unit tests).
- **Design polish** — Clean and functional, not pixel-perfect.
- **Deployment, CI/CD** — Nothing beyond local development.

---

## What I'd Do with Another Week

1. **Authentication** — Real user accounts with per-tenant access control.
2. **Pagination** — Cursor-based pagination for conversation list.
3. **Real LLM Provider** — OpenAI/Anthropic with retry and timeout.
4. **Message Queue** — Async auto-replies via BullMQ + Redis.
5. **Conversation States** — Add "closed" state.
6. **Read Receipts** — Track which messages operator has seen.
7. **Search** — Full-text search across conversations.
8. **E2E Tests** — Playwright tests for full user journey.

---

## Where This Breaks at 10,000 Messages/Day

### 1. Synchronous Auto-Reply

Auto-reply happens synchronously inside the webhook request. At high volume, this blocks HTTP responses.

**Fix:** Move auto-reply to a background job queue (BullMQ + Redis).

### 2. No Pagination

`GET /conversations` returns all conversations. With 10,000+ conversations, this becomes slow.

**Fix:** Cursor-based pagination with `take` and `skip`.

### 3. Single PostgreSQL Instance

A single PostgreSQL container cannot handle high write throughput indefinitely.

**Fix:** Read replicas, connection pooling (PgBouncer), better indexing.

### 4. Prisma Extension Overhead

The tenant isolation extension runs for every query, adding small overhead.

**Fix:** Acceptable for now; optimize if benchmarks show impact.

### 5. No Rate Limiting

The webhook endpoint is unauthenticated. A malicious actor could flood it.

**Fix:** Rate limiting per tenant (`@nestjs/throttler`).

### 6. LLM Cost and Latency

If using a real LLM, 10,000 messages/day means 10,000 API calls.

**Fix:** Cache common replies, use cheaper models, implement retries.
