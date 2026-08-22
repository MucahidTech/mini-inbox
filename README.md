# Mini Inbox

A lightweight multi-tenant customer support inbox that receives messages via webhook, stores them in conversations, auto-replies using an LLM (or stub), and provides a dashboard for human operators to view and take over conversations.

Built with **NestJS + Prisma + PostgreSQL** on the backend and **Next.js (App Router) + TypeScript + Tailwind CSS** on the frontend.

---

## Features

- **Inbound Webhook** — `POST /webhook/:tenantId/message` accepts `{ externalId, from, text }` and simulates an incoming WhatsApp message.
- **Persistence** — Stores customers, conversations, and messages with strict tenant isolation.
- **Auto-reply** — Calls an LLM (or stub) with the tenant's system prompt and knowledge base entries.
- **Dashboard** — Two-pane UI: conversation list on the left, selected thread on the right.
- **Operator Takeover** — Disables AI auto-reply for a conversation; operator can send manual replies.
- **Release AI** — Re-enables AI auto-reply after takeover.
- **Tenant Isolation** — Two layers of defense: explicit `tenantId` in queries + Prisma Client Extension.
- **Unit Tests** — 28 tests covering the riskiest logic (tenant isolation, auto-reply bypass, Prisma extension).

---

## Requirements

- **Node.js** >= 20
- **npm** >= 10
- **Docker** (for PostgreSQL)
- **Docker Compose**

---

## Quick Start

From the repository root:

```bash

# 1. Install all dependencies

npm run install:all

# 2. Set up database (start PostgreSQL, run migrations, seed data)

npm run db:setup

# 3. Start both backend and frontend together

npm run dev
```

Then open **http://localhost:3001** in your browser.

---

## Detailed Setup

### 1. Environment Configuration

Create `backend/.env` from the example:

```bash
cp backend/.env.example backend/.env
```

The default values work out of the box:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/mini_inbox_db?schema=public"
LLM_PROVIDER="stub"
LLM_API_KEY=""
PORT=3000
```

**Note:** Never commit `.env` — it is in `.gitignore`.

### 2. Start PostgreSQL

```bash
npm run db:up
```

This starts a PostgreSQL 16 container named `mini_inbox_db` on port `5432`.

### 3. Run Migrations

```bash
npm run db:migrate
```

### 4. Seed Data

```bash
npm run db:seed
```

This creates two tenants:

| Tenant | Name              | Persona                    |
| ------ | ----------------- | -------------------------- |
| A      | متجر الإلكترونيات | Electronics store support  |
| B      | عيادة الأسنان     | Dental clinic receptionist |

Each tenant has:

- A different `systemPrompt`
- Knowledge base entries
- A sample customer with an empty conversation

The seed script prints the tenant IDs — save them for testing.

### 5. Start the Backend

```bash
npm run dev:backend
```

Runs on **http://localhost:3000**.

### 6. Start the Frontend

```bash
npm run dev:frontend
```

Runs on **http://localhost:3001**.

### 7. Or Run Both Together

```bash
npm run dev
```

Uses `concurrently` to run both servers in one terminal.

---

## Available Commands (from root)

| Command                | Description                                          |
| ---------------------- | ---------------------------------------------------- |
| `npm run install:all`  | Install dependencies for root, backend, and frontend |
| `npm run db:up`        | Start PostgreSQL via Docker Compose                  |
| `npm run db:down`      | Stop PostgreSQL                                      |
| `npm run db:migrate`   | Run Prisma migrations                                |
| `npm run db:seed`      | Run database seed script                             |
| `npm run db:setup`     | Start DB + migrate + seed (one command)              |
| `npm run dev:backend`  | Start backend only (port 3000)                       |
| `npm run dev:frontend` | Start frontend only (port 3001)                      |
| `npm run dev`          | Start both backend and frontend together             |
| `npm run build`        | Build both backend and frontend                      |
| `npm run test`         | Run backend unit tests                               |

---

## Testing with Sample Data

### Send a Test Message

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

### Expected Response

```json
{
  "status": "accepted",
  "conversationId": "cmt...",
  "messageId": "cmt...",
  "aiReplyStored": true
}
```

### View in Dashboard

1. Open **http://localhost:3001**
2. Select a tenant from the dropdown (top right)
3. See the conversation appear in the left panel
4. Click to view the thread with the AI reply
5. Use "Take Over" to disable AI, "Release" to re-enable it
6. Type in the reply box to send a manual operator message

---

## REST API Test Suite

A comprehensive REST Client test file is included at:

```text
backend/requests/api-tests.rest
```

To use it:

1. Install the "REST Client" extension in VS Code
2. Start the backend
3. Open the file and click "Send Request" on each test

The suite covers:

- Tenant listing
- Webhook message reception (valid, invalid, non-existent tenant)
- Conversation listing with tenant isolation
- Conversation detail with cross-tenant access attempts
- Takeover and release flows
- Operator replies
- Full isolation verification

---

## Project Structure

```text
mini-inbox/
├── backend/ # NestJS API
│ ├── prisma/
│ │ ├── schema.prisma # Database schema
│ │ ├── migrations/ # SQL migrations
│ │ └── seed.ts # Seed script (2 tenants)
│ ├── src/
│ │ ├── prisma/
│ │ │ ├── prisma.service.ts # Central DB access
│ │ │ ├── prisma.module.ts # Global module
│ │ │ └── prisma-tenant-extension.ts # Tenant isolation extension
│ │ ├── tenant/
│ │ │ ├── tenant-context.ts # AsyncLocalStorage context
│ │ │ ├── tenant.guard.ts # Validates x-tenant-id
│ │ │ ├── tenant.interceptor.ts # Wraps request in tenant context
│ │ │ ├── tenant-id.decorator.ts # @TenantId() decorator
│ │ │ └── tenant.controller.ts # GET /tenants
│ │ ├── llm/
│ │ │ ├── llm-provider.interface.ts # LLM abstraction
│ │ │ ├── stub-llm.provider.ts # Canned replies
│ │ │ └── llm-provider.factory.ts # Selects provider by env
│ │ ├── customer/
│ │ │ ├── customer.service.ts # Find/create customer
│ │ │ └── customer.module.ts
│ │ ├── conversation/
│ │ │ ├── conversation.service.ts # CRUD + takeover/release
│ │ │ ├── conversation.controller.ts # REST endpoints
│ │ │ └── conversation.module.ts
│ │ ├── message/
│ │ │ ├── inbound-message.service.ts # Processes incoming
│ │ │ ├── auto-reply.service.ts # AI auto-reply
│ │ │ └── message.module.ts
│ │ └── webhook/
│ │ ├── webhook.controller.ts # POST /webhook/:tenantId/message
│ │ └── webhook.module.ts
│ └── requests/
│ └── api-tests.rest # REST Client tests
├── frontend/ # Next.js dashboard
│ └── src/
│ ├── lib/
│ │ ├── api.ts # API client with x-tenant-id
│ │ ├── types.ts # Shared TypeScript types
│ │ └── TenantContext.tsx # React context for switcher
│ ├── components/
│ │ ├── Header.tsx # Top bar
│ │ ├── TenantSwitcher.tsx # Dropdown component
│ │ ├── DashboardLayout.tsx # Layout wrapper
│ │ ├── ConversationList.tsx # Left sidebar
│ │ ├── ConversationThread.tsx # Message thread
│ │ ├── ReplyBox.tsx # Operator reply input
│ │ ├── LoadingState.tsx # Spinner
│ │ ├── EmptyState.tsx # Empty state
│ │ └── ErrorBanner.tsx # Error banner
│ └── app/
│ ├── layout.tsx # Root layout
│ ├── page.tsx # Dashboard page
│ └── globals.css # Tailwind CSS
├── scripts/
│ └── setup.sh # One-command setup
├── docker-compose.yml # PostgreSQL 16
└── README.md
```

---

## Architecture

### Data Flow

```text
Webhook (POST /webhook/:tenantId/message)
↓
WebhookController
↓
InboundMessageService
├── CustomerService.findOrCreateCustomer()
├── ConversationService.findOrCreateConversation()
├── Store message (sender: CUSTOMER)
└── AutoReplyService.autoReply()
├── Check isTakenOver? → Skip if true
├── Fetch tenant systemPrompt + knowledge base
├── Call LLM provider (or stub)
└── Store reply (sender: AI)

Dashboard (Next.js)
├── GET /tenants → tenant dropdown
├── GET /conversations → conversation list
├── GET /conversations/:id → message thread
├── POST /conversations/:id/takeover → disable AI
├── POST /conversations/:id/release → re-enable AI
└── POST /conversations/:id/reply → operator reply (sender: OPERATOR)
```

---

## Tenant Isolation

Tenant isolation is the most critical security concern. A tenant seeing another tenant's data is the worst possible bug.

### Layer 1: Explicit `tenantId` in Queries

Every service method that queries tenant-scoped models explicitly includes `tenantId` in the `where` clause:

```typescript
const conversation = await this.prisma.tenantExt.conversation.findFirst({
  where: {
    id: conversationId,
    tenantId, // ← explicit
  },
});
```

### Layer 2: Prisma Client Extension (Automatic)

Even if a developer forgets to add `tenantId` manually, the extension catches it.

**How it works:**

1. `TenantGuard` reads `x-tenant-id` header and validates the tenant.
2. `TenantInterceptor` wraps the entire request in `TenantContext.runWithTenant(tenantId, ...)`.
3. `TenantContext` uses Node.js `AsyncLocalStorage` to store the tenant ID.
4. The Prisma extension intercepts queries on tenant-scoped models.
5. It automatically adds `tenantId` to `where` (reads) or `data` (creates).
6. If no `tenantId` is in context, it **throws an error** — fail-safe.

### Tenant-Scoped Models

| Model                | Scoped by Extension |
| -------------------- | ------------------- |
| `Customer`           | ✅ Yes              |
| `Conversation`       | ✅ Yes              |
| `Message`            | ✅ Yes              |
| `KnowledgeBaseEntry` | ✅ Yes              |
| `Tenant`             | ❌ No (root entity) |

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

## Design Decisions

### Why NestJS?

- Structured modular architecture with dependency injection.
- Built-in guards, interceptors, and decorators — perfect for tenant isolation.
- First-class TypeScript support.

### Why Prisma?

- Type-safe database access.
- Client extensions for cross-cutting concerns (tenant isolation).
- Declarative schema with migrations.

### Why a Stub LLM Provider?

The project scope explicitly allows: "put the model call behind a small interface and return a canned reply instead."

The `StubLLMProvider`:

- Returns canned replies based on tenant's system prompt (electronics vs. dental).
- Logs what would have been sent to a real LLM.
- Costs nothing.

Swapping to a real provider requires only implementing the `LLMProvider` interface and updating the factory.

### Why `Message.sender` Instead of `direction`?

Three participants exist:

- `CUSTOMER` — inbound messages
- `AI` — automated replies
- `OPERATOR` — manual replies

A simple `direction` (INBOUND/OUTBOUND) cannot distinguish between AI and operator replies. `sender` does.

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

---

## Running Tests

```bash
npm run test
```

This runs all 28 unit tests:

| Test File                         | Coverage                                            |
| --------------------------------- | --------------------------------------------------- |
| `conversation.service.spec.ts`    | 9 tests — tenant isolation in conversation fetching |
| `auto-reply.service.spec.ts`      | 5 tests — takeover bypass and error handling        |
| `prisma-tenant-extension.spec.ts` | 14 tests — helper functions for automatic isolation |

---

## License

ISC
