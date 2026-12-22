# Voice Assistant for Visitor Leads Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Visitors can start a Vapi voice call from the marketing pages; after each call the collected details are saved as a lead in D1 and shown to staff in the dashboard.

**Architecture:** A client-side button built on `@vapi-ai/web` starts a call with a saved Vapi assistant chosen by page language. When the call ends, Vapi posts an `end-of-call-report` to one route handler, which checks a shared-secret header, maps the report to a lead and inserts it into D1 through Drizzle. Both assistants and the extraction definition are generated from code and pushed to Vapi by a script the owner runs.

**Tech Stack:** Next.js 16.5 App Router on Cloudflare Workers (OpenNext), Cloudflare D1 + Drizzle (`drizzle-orm/d1`, `sqlite-core`), Clerk, next-intl, Zod 4, Tailwind v4, `@vapi-ai/web` 3.1.1, `@vapi-ai/server-sdk` 3.0.0, Vitest (node + browser projects), Playwright.

**Spec:** `docs/superpowers/specs/2026-12-17-voice-assistant-design.md`

## Global Constraints

- Follow `AGENTS.md` in full (named exports, `@/` imports, single `props` param, no `useMemo`/`useCallback`, avoid `useEffect`, JSDoc style, test naming, no hard-coded user-visible strings, sentence case copy, env vars only through `src/libs/Env.ts`). Read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code (`app/api-reference/file-conventions/route.md` for Task 2).
- Work in the main checkout: the Cloudflare/D1 setup this builds on is uncommitted, so a worktree would not have it. Other sessions may edit this checkout; touch only the files each task lists.
- Commit only if the owner has said to. When committing, add by explicit path (`git add -- <paths>`), never `git add -A`; messages follow Conventional Commits without scope.
- Allowed `bun run` scripts: `build-local`, `lint`, `check:types`, `check:deps`, `check:i18n`, `test`, `test:e2e`. This plan additionally needs `bun run db:generate` and `bun run db:migrate` (Task 1) and `bun add -E` (Tasks 4 and 6); run them only once the owner has approved this plan.
- Exact dependency versions, pinned: `@vapi-ai/web@3.1.1` (dependency), `@vapi-ai/server-sdk@3.0.0` (devDependency).
- Every new user-visible string goes in both `src/locales/en.json` and `src/locales/fr.json`.
- Read D1 only with `getDb()` from `@/libs/DB`, only inside dynamic routes, never from a module-level variable.
- Spec values: maximum call length 300 seconds; lead fields `name`, `phone`, `email`, `interest` (`buy` | `sell` | `invest` | `other`), `area`, `budget`, `timeline`, `summary`; languages `en` and `fr`; no test places a real call or contacts Vapi.
- Never print or commit secret values. Test-only values in this plan are not real keys.

## Review Focus

1. Visitor leaves the page or the marketing section mid-call → the call must be stopped, not left running and billing. Pinned in Task 4 (`stops the call on unmount`).
2. Report arrives with no extraction (very short call, extraction failed, `result: null`) → a lead is still saved with empty details. Pinned in Task 1 (`keeps the lead when the output is missing`).
3. Vapi delivers the same report more than once → one lead, and the repeat still answers 200. Pinned in Task 2 (`accepts a repeated report`).
4. Extraction returns junk (wrong types, unknown interest, very long text, whitespace-only) → cleaned to empty or capped, never a rejected report. Pinned in Task 1 (`parseLeadDetails` cases).
5. Visitor presses "Start call" twice quickly → one call. Pinned in Task 4 (`starts one call when start is pressed twice`).

---

## File Structure

| File | Responsibility |
| --- | --- |
| `src/models/Schema.ts` (modify) | `leadSchema` table |
| `migrations/0000_*.sql` (generated) | Creates the `lead` table |
| `src/voice/LeadDetails.ts` + test | Lead field list, cleaning of extracted values |
| `src/voice/EndOfCallReport.ts` + test | Maps a Vapi webhook body to a lead row |
| `src/voice/WebhookAuth.ts` + test | Shared-secret check |
| `src/app/api/vapi/webhook/route.ts` | Webhook endpoint |
| `tests/integration/VapiWebhook.integ.ts` | Endpoint behaviour against the dev server |
| `src/utils/StaffAccess.ts` + test | Staff email list rule |
| `src/libs/Staff.ts` | Applies the rule to the signed-in Clerk user |
| `src/app/[locale]/(auth)/dashboard/leads/page.tsx` | Leads list |
| `src/voice/CallStatus.ts` + test | Call state transitions |
| `src/hooks/useVoiceCall.ts` + test | Drives a Vapi call, exposes status and actions |
| `src/voice/VoiceConfig.ts` + test | Picks key and assistant id for a locale |
| `src/components/VoiceAssistant.tsx` + test | Button and panel |
| `src/voice/Briefing.ts` | Company briefing text per language (placeholder) |
| `src/voice/AssistantDefinition.ts` + test | Vapi assistant and extraction payloads |
| `scripts/sync-vapi.ts` | Pushes the definitions to Vapi |

---

### Task 1: Lead table and report mapping

**Files:**
- Modify: `src/models/Schema.ts`
- Create: `src/voice/LeadDetails.ts`, `src/voice/EndOfCallReport.ts`, generated `migrations/0000_*.sql` (+ `migrations/meta/*`)
- Test: `src/voice/LeadDetails.test.ts`, `src/voice/EndOfCallReport.test.ts`

**Interfaces:**
- Produces:
  - `leadSchema` — `sqliteTable('lead', …)` with columns: `id` integer PK autoincrement; `callId` (`call_id`) text, not null, unique; `locale`, `name`, `phone`, `email`, `interest`, `area`, `budget`, `timeline`, `summary` text nullable; `endedReason` (`ended_reason`), `startedAt` (`started_at`), `endedAt` (`ended_at`) text nullable (ISO strings as Vapi sends them); `createdAt` (`created_at`) `integer({ mode: 'timestamp' })`, not null, `$defaultFn(() => new Date())`.
  - `LEAD_OUTPUT_NAME = 'lead_details'`; `leadFields = ['name','phone','email','interest','area','budget','timeline','summary'] as const`; `leadInterests = ['buy','sell','invest','other'] as const`; `type LeadDetails = Record<(typeof leadFields)[number], string | null>`.
  - `parseLeadDetails(result: unknown): LeadDetails`
  - `type NewLead = typeof leadSchema.$inferInsert`
  - `readReport(body: unknown): { kind: 'ignored' } | { kind: 'invalid' } | { kind: 'lead'; lead: NewLead }`

- [ ] **Step 1: Write the failing tests for `parseLeadDetails`** (`describe('Lead details')`)

```ts
const empty = { name: null, phone: null, email: null, interest: null, area: null, budget: null, timeline: null, summary: null };

it('returns empty details when the result is not an object', () => {
  expect(parseLeadDetails(null)).toEqual(empty);
  expect(parseLeadDetails('Jane')).toEqual(empty);
});
it('trims text and turns blank text into null', () => {
  expect(parseLeadDetails({ name: '  Jane Roy ', area: '   ' })).toEqual({ ...empty, name: 'Jane Roy' });
});
it('drops values that are not text', () => {
  expect(parseLeadDetails({ phone: 5145550199, email: ['a@b.co'] })).toEqual(empty);
});
it('lowercases a known interest and drops an unknown one', () => {
  expect(parseLeadDetails({ interest: 'Invest' }).interest).toBe('invest');
  expect(parseLeadDetails({ interest: 'rent' }).interest).toBeNull();
});
it('caps text at 200 characters and the summary at 1000', () => {
  const details = parseLeadDetails({ name: 'a'.repeat(300), summary: 'b'.repeat(1500) });
  expect(details.name).toHaveLength(200);
  expect(details.summary).toHaveLength(1000);
});
```

- [ ] **Step 2: Run `bun run test src/voice/LeadDetails.test.ts`** — expected: FAIL, module not found.
- [ ] **Step 3: Implement `src/voice/LeadDetails.ts`** with the exports above. Use Zod per field (`z.string()` with trim/cap transforms and `.catch(null)`), no casts.
- [ ] **Step 4: Run the test** — expected: PASS.
- [ ] **Step 5: Write the failing tests for `readReport`** (`describe('End-of-call report')`)

```ts
const report = {
  message: {
    type: 'end-of-call-report',
    endedReason: 'customer-ended-call',
    startedAt: '2026-12-17T10:00:00.000Z',
    endedAt: '2026-12-17T10:03:10.000Z',
    call: { id: 'call_123', assistantId: 'asst_en' },
    assistant: { name: 'Midson Realty en', metadata: { locale: 'fr' } },
    artifact: {
      structuredOutputs: {
        'so_1': { name: 'something_else', result: { name: 'Wrong' } },
        'so_2': { name: 'lead_details', result: { name: 'Jane Roy', phone: '514 555 0199', interest: 'buy' } },
      },
    },
  },
};

it('maps a report to a lead', () => {
  expect(readReport(report)).toEqual({
    kind: 'lead',
    lead: {
      callId: 'call_123', locale: 'fr', endedReason: 'customer-ended-call',
      startedAt: '2026-12-17T10:00:00.000Z', endedAt: '2026-12-17T10:03:10.000Z',
      name: 'Jane Roy', phone: '514 555 0199', email: null, interest: 'buy',
      area: null, budget: null, timeline: null, summary: null,
    },
  });
});
it('keeps the lead when the output is missing', () => {
  const bare = { message: { type: 'end-of-call-report', call: { id: 'call_9' } } };
  const result = readReport(bare);
  expect(result).toMatchObject({ kind: 'lead', lead: { callId: 'call_9', name: null, locale: null, endedReason: null } });
});
it('keeps the lead when the output result is null', () => {
  const failed = { message: { ...report.message, artifact: { structuredOutputs: { so_2: { name: 'lead_details', result: null } } } } };
  expect(readReport(failed)).toMatchObject({ kind: 'lead', lead: { callId: 'call_123', name: null } });
});
it('drops a locale the site does not have', () => {
  const other = { message: { ...report.message, assistant: { metadata: { locale: 'de' } } } };
  expect(readReport(other)).toMatchObject({ lead: { locale: null } });
});
it('ignores other message types', () => {
  expect(readReport({ message: { type: 'status-update', status: 'ended' } })).toEqual({ kind: 'ignored' });
});
it('rejects a body without a message type or a report without a call id', () => {
  expect(readReport({})).toEqual({ kind: 'invalid' });
  expect(readReport('nope')).toEqual({ kind: 'invalid' });
  expect(readReport({ message: { type: 'end-of-call-report', call: {} } })).toEqual({ kind: 'invalid' });
});
```

- [ ] **Step 6: Run `bun run test src/voice/EndOfCallReport.test.ts`** — expected: FAIL.
- [ ] **Step 7: Add `leadSchema` to `src/models/Schema.ts`** (replace the empty export and its lint-disable comment) and implement `readReport` in `src/voice/EndOfCallReport.ts`. Locales come from `AppConfig.i18n.locales`. Validate the envelope with Zod (`safeParse`); the extraction is the first `structuredOutputs` value whose `name === LEAD_OUTPUT_NAME`, passed to `parseLeadDetails`.
- [ ] **Step 8: Run both test files** — expected: PASS.
- [ ] **Step 9: Generate and apply the migration** — `bun run db:generate` then `bun run db:migrate`. Expected: one new `migrations/0000_*.sql` containing ``CREATE TABLE `lead` `` and a unique index on `call_id`; migrate reports it applied locally. The SQL file must sit directly in `migrations/` (Wrangler only reads top-level `.sql` files).
- [ ] **Step 10: Run `bun run check:types`** — expected: no errors.
- [ ] **Step 11: Commit** — `feat: add lead table and map Vapi end-of-call reports to leads` (paths: `src/models/Schema.ts`, `src/voice/LeadDetails*`, `src/voice/EndOfCallReport*`, `migrations/`).

---

### Task 2: Webhook endpoint

**Files:**
- Modify: `src/libs/Env.ts`, `playwright.config.ts`, `knip.config.ts`
- Create: `src/voice/WebhookAuth.ts`, `src/app/api/vapi/webhook/route.ts`
- Test: `src/voice/WebhookAuth.test.ts`, `tests/integration/VapiWebhook.integ.ts`

**Interfaces:**
- Consumes: `readReport`, `leadSchema` (Task 1); `getDb()` from `@/libs/DB`.
- Produces: `isWebhookAuthorized(header: string | null, secret: string | undefined): boolean`; `POST /api/vapi/webhook`; `Env.VAPI_WEBHOOK_SECRET` (server, `z.string().min(16).optional()`).

- [ ] **Step 1: Write the failing unit tests** (`describe('Webhook auth')`)

```ts
it('accepts the configured secret', () => {
  expect(isWebhookAuthorized('test-webhook-secret-0123', 'test-webhook-secret-0123')).toBe(true);
});
it('rejects a wrong, shorter, longer or missing header', () => {
  for (const header of ['test-webhook-secret-0124', 'test', 'test-webhook-secret-01234', '', null]) {
    expect(isWebhookAuthorized(header, 'test-webhook-secret-0123')).toBe(false);
  }
});
it('rejects everything when no secret is configured', () => {
  expect(isWebhookAuthorized('', undefined)).toBe(false);
  expect(isWebhookAuthorized('anything', undefined)).toBe(false);
});
```

- [ ] **Step 2: Run `bun run test src/voice/WebhookAuth.test.ts`** — expected: FAIL.
- [ ] **Step 3: Implement `isWebhookAuthorized`** with `timingSafeEqual` from `node:crypto` on equal-length buffers (different lengths → `false`).
- [ ] **Step 4: Run the test** — expected: PASS.
- [ ] **Step 5: Add `VAPI_WEBHOOK_SECRET` to `Env.ts`** (schema + `runtimeEnv`) and add `VAPI_WEBHOOK_SECRET: 'test-webhook-secret-0123'` to `webServer.env` in `playwright.config.ts`.
- [ ] **Step 6: Write the failing integration test** `tests/integration/VapiWebhook.integ.ts` (`test.describe('Vapi webhook')`), using Playwright's `request` fixture against `/api/vapi/webhook`, header `x-vapi-secret`. Use a fresh `callId` per run (`crypto.randomUUID()`), because the local database persists.

```ts
test('rejects a request without the secret', …)        // POST report, no header → 401, body { error: 'Unauthorized' }
test('rejects a body that is not a report', …)          // secret + { hello: 'world' } → 400, body { error: 'Invalid report' }
test('rejects a body that is not JSON', …)              // secret + data 'not json' → 400
test('acknowledges other message types', …)             // secret + { message: { type: 'status-update' } } → 200, body { received: true }
test('saves a report', …)                               // secret + report → 200, body { received: true }
test('accepts a repeated report', …)                    // same report twice → 200 both times
```

- [ ] **Step 7: Run `bun run test:e2e tests/integration/VapiWebhook.integ.ts`** — expected: FAIL with 404.
- [ ] **Step 8: Implement `POST` in `src/app/api/vapi/webhook/route.ts`.** Order: check `isWebhookAuthorized(request.headers.get('x-vapi-secret'), Env.VAPI_WEBHOOK_SECRET)` → 401; read JSON (`await request.json().catch(() => null)`) → `readReport`; `invalid` → 400; `ignored` → 200; `lead` → `getDb().insert(leadSchema).values(lead).onConflictDoNothing({ target: leadSchema.callId })` → 200. Let a database error throw (500), so Vapi retries. Bodies exactly as in Step 6.
- [ ] **Step 9: Remove `'src/libs/DB.ts'` from `entry` in `knip.config.ts`** (it now has a consumer; knip treats a redundant entry as an error) and adjust the comment above it.
- [ ] **Step 10: Run `bun run test:e2e tests/integration/VapiWebhook.integ.ts`, `bun run check:types`, `bun run check:deps`** — expected: all pass.
- [ ] **Step 11: Commit** — `feat: save leads from the Vapi end-of-call webhook`.

---

### Task 3: Staff-only leads page

**Files:**
- Modify: `src/libs/Env.ts`, `src/app/[locale]/(auth)/dashboard/layout.tsx`, `src/locales/en.json`, `src/locales/fr.json`
- Create: `src/utils/StaffAccess.ts`, `src/libs/Staff.ts`, `src/app/[locale]/(auth)/dashboard/leads/page.tsx`
- Test: `src/utils/StaffAccess.test.ts`, `tests/e2e/Leads.e2e.ts`

**Interfaces:**
- Consumes: `leadSchema` (Task 1), `getDb()`.
- Produces: `isStaffEmail(email: string | undefined, staffEmails: string | undefined): boolean`; `isCurrentUserStaff(): Promise<boolean>`; `Env.LEADS_STAFF_EMAILS` (server, `z.string().optional()`, comma-separated); route `/dashboard/leads/`.

- [ ] **Step 1: Write the failing unit tests** (`describe('Staff access')`)

```ts
it('accepts an email in the list regardless of case and spacing', () => {
  expect(isStaffEmail('Jane@Midson.ca', ' owner@midson.ca, jane@midson.ca ,')).toBe(true);
});
it('rejects an email that is not in the list', () => {
  expect(isStaffEmail('visitor@example.com', 'owner@midson.ca')).toBe(false);
  expect(isStaffEmail('owner@midson.ca.evil.com', 'owner@midson.ca')).toBe(false);
});
it('rejects everyone when the list or the email is missing', () => {
  expect(isStaffEmail('owner@midson.ca', undefined)).toBe(false);
  expect(isStaffEmail('owner@midson.ca', ' , ')).toBe(false);
  expect(isStaffEmail(undefined, 'owner@midson.ca')).toBe(false);
  expect(isStaffEmail('', ',')).toBe(false);
});
```

- [ ] **Step 2: Run `bun run test src/utils/StaffAccess.test.ts`** — expected: FAIL.
- [ ] **Step 3: Implement `isStaffEmail`** and add `LEADS_STAFF_EMAILS` to `Env.ts`.
- [ ] **Step 4: Run the test** — expected: PASS.
- [ ] **Step 5: Write the failing e2e test** `tests/e2e/Leads.e2e.ts`: `test('redirects a signed-out visitor from the leads page to sign in', …)` — `page.goto('/dashboard/leads')`, expect URL to match `/sign-in/`.
- [ ] **Step 6: Implement `isCurrentUserStaff()` in `src/libs/Staff.ts`** — `currentUser()` from `@clerk/nextjs/server`; staff only when the primary email's `verification?.status === 'verified'` and `isStaffEmail(primaryEmail, Env.LEADS_STAFF_EMAILS)`.
- [ ] **Step 7: Implement `LeadsPage`** (default export, locale page pattern, no `generateMetadata` — dashboard meta lives in the layout). `notFound()` unless `isCurrentUserStaff()`. Query: all columns, `orderBy(desc(leadSchema.createdAt))`, `limit(100)`. Render an `h1`, then either the empty-state paragraph or a `ul` of cards: name (fallback text when null), saved date via next-intl's formatter, interest (translated), phone as a `tel:` link, email as a `mailto:` link, area, budget, timeline, summary; omit rows whose value is null. Namespace `LeadsPage`:

| Key | en | fr |
| --- | --- | --- |
| `page_title` | Leads | Prospects |
| `empty_state` | No leads yet. Calls from the voice assistant appear here. | Aucun prospect pour le moment. Les appels de l'assistant vocal apparaissent ici. |
| `unknown_name` | Name not given | Nom non communiqué |
| `phone_label` / `email_label` / `interest_label` / `area_label` / `budget_label` / `timeline_label` / `summary_label` | Phone / Email / Interest / Area / Budget / Timeline / Summary | Téléphone / E-mail / Intérêt / Secteur / Budget / Échéance / Résumé |
| `interest_buy` / `interest_sell` / `interest_invest` / `interest_other` | Buying / Selling / Investing / Other | Achat / Vente / Investissement / Autre |

- [ ] **Step 8: Show the nav link to staff only** — in `DashboardLayout`, `await isCurrentUserStaff()` and render `<NavLink href="/dashboard/leads/">{t('leads_link')}</NavLink>` when true. Add `DashboardLayout.leads_link`: "Leads" / "Prospects".
- [ ] **Step 9: Run `bun run test:e2e tests/e2e/Leads.e2e.ts`, `bun run check:types`, `bun run check:i18n`, `bun run lint`** — expected: all pass.
- [ ] **Step 10: Commit** — `feat: add a staff-only leads page to the dashboard`.

---

### Task 4: Call state and the call hook

**Files:**
- Modify: `package.json`, `bun.lock` (via `bun add -E @vapi-ai/web@3.1.1`)
- Create: `src/voice/CallStatus.ts`, `src/hooks/useVoiceCall.ts`
- Test: `src/voice/CallStatus.test.ts`, `src/hooks/useVoiceCall.test.ts`

**Interfaces:**
- Produces:

```ts
// src/voice/CallStatus.ts
export type CallStatus = 'idle' | 'consent' | 'connecting' | 'listening' | 'speaking' | 'ended' | 'micBlocked' | 'failed';
export type CallEvent = 'open' | 'close' | 'start' | 'connected' | 'speechStart' | 'speechEnd' | 'ended' | 'micDenied' | 'failed';
export const nextCallStatus: (status: CallStatus, event: CallEvent) => CallStatus;
export const isCallLive: (status: CallStatus) => boolean; // connecting | listening | speaking

// src/hooks/useVoiceCall.ts
export type VoiceClient = {
  on: (event: string, listener: (payload?: unknown) => void) => void;
  start: (assistantId: string) => Promise<unknown>;
  stop: () => Promise<void> | void;
};
export type CreateVoiceClient = (publicKey: string) => Promise<VoiceClient>;
export const useVoiceCall: (props: { publicKey: string; assistantId: string; createClient?: CreateVoiceClient }) =>
  { status: CallStatus; open: () => void; close: () => void; start: () => Promise<void>; end: () => void };
```

Transitions (anything not listed leaves the status unchanged):

| From | Event | To |
| --- | --- | --- |
| `idle` | `open` | `consent` |
| `consent`, `ended`, `micBlocked`, `failed` | `close` | `idle` |
| `consent` | `start` | `connecting` |
| `connecting` | `connected` | `listening` |
| `listening` | `speechStart` | `speaking` |
| `speaking` | `speechEnd` | `listening` |
| live | `ended` | `ended` |
| live | `micDenied` | `micBlocked` |
| live | `failed` | `failed` |

- [ ] **Step 1: Write the failing reducer tests** (`describe('Call status')`): one `it.each` over every row of the table, plus:

```ts
it('stays connecting when start is pressed again', () => {
  expect(nextCallStatus('connecting', 'start')).toBe('connecting');
});
it('ignores close and open during a live call', () => {
  for (const status of ['connecting', 'listening', 'speaking'] as const) {
    expect(nextCallStatus(status, 'close')).toBe(status);
    expect(nextCallStatus(status, 'open')).toBe(status);
  }
});
it('ignores late call events after the call is over', () => {
  expect(nextCallStatus('ended', 'speechStart')).toBe('ended');
  expect(nextCallStatus('idle', 'ended')).toBe('idle');
});
```

- [ ] **Step 2: Run `bun run test src/voice/CallStatus.test.ts`** — expected: FAIL.
- [ ] **Step 3: Implement `nextCallStatus` and `isCallLive`.**
- [ ] **Step 4: Run the test** — expected: PASS.
- [ ] **Step 5: Write the failing hook tests** `src/hooks/useVoiceCall.test.ts` (`describe('Voice call hook')`, `renderHook` from `vitest-browser-react`). Pass a hand-written fake through `createClient`: it records `on` listeners, counts `start`/`stop` calls, and exposes `emit(event, payload)`. No module mocking.

```ts
it('reaches listening after the call starts')            // open → start → emit('call-start') → status 'listening'; fake.start called with the assistant id
it('follows the assistant speaking')                     // emit('speech-start') → 'speaking'; emit('speech-end') → 'listening'
it('ends when the call ends')                            // emit('call-end') → 'ended'
it('stops the call when end is called')                  // end() → fake.stop called once
it('reports a blocked microphone')                       // emit('error', { type: 'microphone-preflight-NotAllowedError' }) → 'micBlocked'
it('ignores the abort error raised by stopping early')   // emit('error', { type: 'microphone-preflight-AbortError' }) → status unchanged
it('fails when the call cannot start')                   // emit('call-start-failed', { error: 'x' }) → 'failed'; and: fake.start resolves null → 'failed'
it('fails on any other error')                           // emit('error', { type: 'start-method-error' }) → 'failed'
it('starts one call when start is pressed twice')        // start(); start() → createClient called once, fake.start called once
it('stops the call on unmount')                          // live call, unmount() → fake.stop called once
it('does not stop anything on unmount when no call is live')
```

- [ ] **Step 6: Run `bun run test src/hooks/useVoiceCall.test.ts`** — expected: FAIL.
- [ ] **Step 7: Install and implement.** `bun add -E @vapi-ai/web@3.1.1`. `useVoiceCall` holds status in `useReducer(nextCallStatus, 'idle')` and the client in a ref; `start` dispatches `start`, awaits `createClient(publicKey)`, registers listeners, calls `client.start(assistantId)` and dispatches `failed` if it resolves `null`. Event mapping: `call-start`→`connected`, `speech-start`→`speechStart`, `speech-end`→`speechEnd`, `call-end`→`ended`, `call-start-failed`→`failed`, `error` by `payload.type` (`microphone-preflight-NotAllowedError`→`micDenied`; ending in `AbortError`→nothing; else `failed`). A new client per call. The default `createClient` does `const { default: Vapi } = await import('@vapi-ai/web')` inside the function (never at module top level — the SDK must not load during server rendering or before the visitor asks) and adapts the instance to `VoiceClient` with a thin wrapper, not a cast. Unmount cleanup is the one `useEffect` this feature needs.
- [ ] **Step 8: Run both test files, `bun run check:types`** — expected: PASS.
- [ ] **Step 9: Commit** — `feat: add voice call state and a hook that drives a Vapi call`.

---

### Task 5: Voice assistant button on the marketing pages

**Files:**
- Modify: `src/libs/Env.ts`, `src/app/[locale]/(marketing)/layout.tsx`, `src/locales/en.json`, `src/locales/fr.json`, `playwright.config.ts`, `.github/workflows/CI.yml`
- Create: `src/voice/VoiceConfig.ts`, `src/components/VoiceAssistant.tsx`
- Test: `src/voice/VoiceConfig.test.ts`, `src/components/VoiceAssistant.test.tsx`, `tests/e2e/VoiceAssistant.e2e.ts`

**Interfaces:**
- Consumes: `useVoiceCall`, `CreateVoiceClient`, `CallStatus`, `isCallLive` (Task 4).
- Produces:
  - Client env (all `z.string().min(1).optional()`): `NEXT_PUBLIC_VAPI_PUBLIC_KEY`, `NEXT_PUBLIC_VAPI_ASSISTANT_ID_EN`, `NEXT_PUBLIC_VAPI_ASSISTANT_ID_FR`.
  - `resolveVoiceConfig(props: { locale: string; publicKey?: string; assistantIds: { en?: string; fr?: string } }): { publicKey: string; assistantId: string } | undefined`
  - `VoiceAssistant` — `(props: { publicKey: string; assistantId: string; createClient?: CreateVoiceClient })`

- [ ] **Step 1: Write the failing config tests** (`describe('Voice config')`)

```ts
const ids = { en: 'asst_en', fr: 'asst_fr' };
it('picks the assistant for the page language', () => {
  expect(resolveVoiceConfig({ locale: 'fr', publicKey: 'pk', assistantIds: ids })).toEqual({ publicKey: 'pk', assistantId: 'asst_fr' });
  expect(resolveVoiceConfig({ locale: 'en', publicKey: 'pk', assistantIds: ids })).toEqual({ publicKey: 'pk', assistantId: 'asst_en' });
});
it('returns nothing when the key or that language’s assistant is missing', () => {
  expect(resolveVoiceConfig({ locale: 'en', assistantIds: ids })).toBeUndefined();
  expect(resolveVoiceConfig({ locale: 'fr', publicKey: 'pk', assistantIds: { en: 'asst_en' } })).toBeUndefined();
  expect(resolveVoiceConfig({ locale: 'de', publicKey: 'pk', assistantIds: ids })).toBeUndefined();
});
```

- [ ] **Step 2: Write the failing component tests** `src/components/VoiceAssistant.test.tsx` (`describe('Voice assistant')`, wrapped in `NextIntlClientProvider` with `en.json`, fake `createClient` as in Task 4):

```ts
it('shows only the button at first')                    // button 'Talk to us' visible; consent note not in the document
it('shows the consent note before any call starts')     // click → note text visible, 'Start call' + 'Cancel' visible, createClient not called
it('closes the panel on cancel')                        // click 'Cancel' → note gone, button visible
it('shows the call state and an end control')           // 'Start call' → 'Connecting…'; emit call-start → 'Listening'; 'End call' visible, 'Cancel' not
it('thanks the visitor when the call ends')             // emit call-end → ended message + 'Close'
it('explains a blocked microphone')                     // emit mic error → 'Microphone access is blocked'
```

- [ ] **Step 3: Run `bun run test src/voice/VoiceConfig.test.ts src/components/VoiceAssistant.test.tsx`** — expected: FAIL.
- [ ] **Step 4: Implement `resolveVoiceConfig` and add the three client env vars.**
- [ ] **Step 5: Implement `VoiceAssistant`** (`'use client'`). Fixed to the bottom-right (`fixed right-4 bottom-4 z-20`), above page content and below nothing it needs to cover. Closed: one button. Open: a panel (`role="dialog"`, `aria-label`) whose status line is `aria-live="polite"`. Buttons are at least 44 px tall, styled like the existing dark primary button (`bg-gray-900 text-white hover:bg-gray-700 rounded-md`). Content by status: `consent` → note + Start call + Cancel; live → status text + End call; `ended` → thank-you + Close; `micBlocked` / `failed` → error + Close. Namespace `VoiceAssistant`:

| Key | en | fr |
| --- | --- | --- |
| `open_button` | Talk to us | Parlez-nous |
| `panel_label` | Voice assistant | Assistant vocal |
| `consent_note` | You'll be talking to an AI assistant. The call is recorded, and the details you share are saved so Midson Realty can contact you. | Vous parlerez à un assistant IA. L'appel est enregistré et les informations que vous donnez sont conservées pour que Midson Realty puisse vous contacter. |
| `start_button` / `cancel_button` / `end_button` / `close_button` | Start call / Cancel / End call / Close | Démarrer l'appel / Annuler / Terminer l'appel / Fermer |
| `connecting_status` / `listening_status` / `speaking_status` | Connecting… / Listening / Assistant is speaking | Connexion… / À l'écoute / L'assistant parle |
| `ended_message` | Thanks for talking with us. Someone from Midson Realty will be in touch. | Merci de nous avoir parlé. Quelqu'un de Midson Realty vous contactera. |
| `mic_blocked_error` | Microphone access is blocked | L'accès au micro est bloqué |
| `failed_error` | The call could not start | L'appel n'a pas pu démarrer |

- [ ] **Step 6: Render it from the marketing layout** — in `src/app/[locale]/(marketing)/layout.tsx`, call `resolveVoiceConfig` with the layout's `locale` and the three `Env` values, and, only when it returns a config, render `<VoiceAssistant publicKey={config.publicKey} assistantId={config.assistantId} />` as a sibling after `<BaseTemplate>` (wrap both in a fragment). No change to the auth or dashboard layouts.
- [ ] **Step 7: Write the e2e test** `tests/e2e/VoiceAssistant.e2e.ts` (`test.describe('Voice assistant')`): on `/`, the 'Talk to us' button is visible, clicking it shows the consent note, 'Cancel' hides it; on `/fr`, the button reads 'Parlez-nous'; on `/sign-in`, there is no such button. The test never clicks 'Start call'. Add to `webServer.env` in `playwright.config.ts` and to the `env` of the "Build Next.js" step in `.github/workflows/CI.yml` (public values are inlined at build time): `NEXT_PUBLIC_VAPI_PUBLIC_KEY: 'test-public-key'`, `NEXT_PUBLIC_VAPI_ASSISTANT_ID_EN: 'test-assistant-en'`, `NEXT_PUBLIC_VAPI_ASSISTANT_ID_FR: 'test-assistant-fr'`.
- [ ] **Step 8: Run `bun run test`, `bun run test:e2e`, `bun run check:types`, `bun run check:i18n`, `bun run lint`, `bun run build-local`** — expected: all pass. The existing visual tests will show the new button on marketing pages; that is the intended change.
- [ ] **Step 9: Commit** — `feat: add a voice assistant button with a consent step to the marketing pages`.

---

### Task 6: Assistant definition, push script and owner setup

**Files:**
- Modify: `src/libs/Env.ts`, `package.json` (script + `bun add -dE @vapi-ai/server-sdk@3.0.0`), `knip.config.ts`, `README.md`
- Create: `src/voice/Briefing.ts`, `src/voice/AssistantDefinition.ts`, `scripts/sync-vapi.ts`
- Test: `src/voice/AssistantDefinition.test.ts`

**Interfaces:**
- Consumes: `LEAD_OUTPUT_NAME`, `leadFields`, `leadInterests` (Task 1).
- Produces:
  - Server env (optional): `VAPI_PRIVATE_KEY`, `VAPI_WEBHOOK_CREDENTIAL_ID`.
  - `briefing: Record<'en' | 'fr', string>`
  - `buildLeadOutput(): { name: string; type: 'ai'; description: string; schema: { type: 'object'; properties: Record<string, { type: 'string'; description: string; enum?: string[] }>; required: [] } }`
  - `buildAssistant(props: { locale: 'en' | 'fr'; serverUrl: string; credentialId: string; structuredOutputId: string })` → the `assistants.create` payload
  - `package.json` script `"vapi:sync": "bun scripts/sync-vapi.ts"`

- [ ] **Step 1: Write the failing tests** (`describe('Assistant definition')`)

```ts
const props = { serverUrl: 'https://example.com/api/vapi/webhook', credentialId: 'cred_1', structuredOutputId: 'so_1' };

it('asks Vapi to extract exactly the lead fields', () => {
  const output = buildLeadOutput();
  expect(output.name).toBe(LEAD_OUTPUT_NAME);
  expect(Object.keys(output.schema.properties)).toEqual([...leadFields]);
  expect(output.schema.properties.interest?.enum).toEqual([...leadInterests]);
  expect(output.schema.required).toEqual([]);
});
it.each(['en', 'fr'] as const)('builds the %s assistant within the agreed limits', (locale) => {
  const assistant = buildAssistant({ ...props, locale });
  expect(assistant.name.length).toBeLessThanOrEqual(40);
  expect(assistant.maxDurationSeconds).toBe(300);
  expect(assistant.metadata).toEqual({ locale });
  expect(assistant.transcriber.language).toBe(locale);
  expect(assistant.voice.language).toBe(locale);
  expect(assistant.serverMessages).toEqual(['end-of-call-report']);
  expect(assistant.server).toMatchObject({ url: props.serverUrl, credentialId: 'cred_1' });
  expect(assistant.artifactPlan.structuredOutputIds).toEqual(['so_1']);
  expect(assistant.model.tools).toEqual([{ type: 'endCall' }]);
  expect(assistant.model.messages[0]?.content).toContain(briefing[locale]);
});
it('gives the two languages different names, greetings and prompts', () => {
  const en = buildAssistant({ ...props, locale: 'en' });
  const fr = buildAssistant({ ...props, locale: 'fr' });
  expect(en.name).not.toBe(fr.name);
  expect(en.firstMessage).not.toBe(fr.firstMessage);
  expect(en.model.messages[0]?.content).not.toBe(fr.model.messages[0]?.content);
});
```

- [ ] **Step 2: Run `bun run test src/voice/AssistantDefinition.test.ts`** — expected: FAIL.
- [ ] **Step 3: Write `src/voice/Briefing.ts`** — placeholder text per language built only from the site's existing copy (Midson Realty is a real estate brokerage advisory firm; guidance for buying, selling and investing in property), with a top-of-file comment that the owner replaces it with real content (services, areas served, team, how the firm works).
- [ ] **Step 4: Implement `AssistantDefinition.ts`.** Fixed values (from Vapi's docs on 2026-12-17): `model: { provider: 'openai', model: 'gpt-6-luna', messages: [{ role: 'system', content }], tools: [{ type: 'endCall' }] }`; `voice: { provider: 'vapi', voiceId: 'Elliot', version: 2, language: locale }`; `transcriber: { provider: 'deepgram', model: 'nova-3', language: locale }`; `maxDurationSeconds: 300`; `serverMessages: ['end-of-call-report']`; `server: { url, credentialId, timeoutSeconds: 20, backoffPlan: { type: 'exponential', maxRetries: 3, baseDelaySeconds: 2 } }`; `artifactPlan: { structuredOutputIds: [id], recordingEnabled: true }`; `metadata: { locale }`; a hook ending the call after 30 s of caller silence (`{ on: 'customer.speech.timeout', options: { timeoutSeconds: 30, triggerMaxCount: 1 }, do: [{ type: 'tool', tool: { type: 'endCall' } }] }`); `name` `Midson Realty en` / `Midson Realty fr`; `firstMessage` and `endCallMessage` per language. The system prompt is written in the assistant's language and must state, in this order: it is an AI assistant for Midson Realty; give an introduction of about 20 seconds from the briefing; answer questions only from the briefing and say a team member will follow up on anything else; never give property valuations or legal, tax or mortgage advice; ask for name, phone, email, whether buying/selling/investing, area, budget and timeline one at a time, moving on without pressing if the visitor declines; read the phone number and email back to confirm; close by saying someone from Midson Realty will be in touch, then end the call; then the briefing text. Field descriptions in `buildLeadOutput` say what each field is and that it is omitted when the caller did not give it.
- [ ] **Step 5: Run the test** — expected: PASS.
- [ ] **Step 6: Write `scripts/sync-vapi.ts`** and install the SDK (`bun add -dE @vapi-ai/server-sdk@3.0.0`). It reads `Env.VAPI_PRIVATE_KEY`, `Env.VAPI_WEBHOOK_CREDENTIAL_ID` and `Env.NEXT_PUBLIC_APP_URL` (server URL = `${NEXT_PUBLIC_APP_URL}/api/vapi/webhook`), exits with a clear message naming any that is missing or when the URL is not `https://`, then with `new VapiClient({ token })`: upserts the structured output by name, then each assistant by name, and prints the two assistant ids as `NEXT_PUBLIC_VAPI_ASSISTANT_ID_EN=…` / `…_FR=…` lines. Safe to run repeatedly: find by exact name first, create only when absent. SDK 3.0.0 facts that differ from Vapi's doc samples: `vapi.assistants.update({ id, ...fields })` takes one object; structured outputs use `vapi.structuredOutputs.structuredOutputControllerCreate(...)` and `structuredOutputControllerUpdate({ id, schemaOverride: 'true', ...fields })`; an assistant update replaces the whole `model` object, so always send it in full. Take the list-method names from the installed SDK's typings. Add `scripts/sync-vapi.ts` to `entry` in `knip.config.ts` and the `vapi:sync` script to `package.json`. **Do not run the script** — it needs the owner's private key and creates resources in their Vapi account.
- [ ] **Step 7: Add a "Voice assistant" section to `README.md`** covering, in order: what it does; the env vars from Tasks 2, 3, 5 and 6 and which are secrets (`VAPI_WEBHOOK_SECRET`, `VAPI_PRIVATE_KEY`, `LEADS_STAFF_EMAILS` go in `.env.local` locally and `wrangler secret put` in production, never in the tracked `.env`); owner setup — (1) in Vapi, Integrations → Server Configuration, create a Bearer Token credential with header name `X-Vapi-Secret`, prefix off, token = `VAPI_WEBHOOK_SECRET`, and copy its id to `VAPI_WEBHOOK_CREDENTIAL_ID`; (2) run `bun run vapi:sync` with the production `NEXT_PUBLIC_APP_URL` and copy the printed ids into the public env vars (also as Workers build variables); (3) restrict the Vapi public key to the site's origin and the two assistants and turn off transient assistants; (4) replace `src/voice/Briefing.ts` with real content and re-run the sync; (5) set `LEADS_STAFF_EMAILS`. Add the new files to the project-structure block and `vapi:sync` to the scripts table.
- [ ] **Step 8: Run `bun run test`, `bun run check:types`, `bun run check:deps`, `bun run lint`** — expected: all pass.
- [ ] **Step 9: Commit** — `feat: define the Vapi assistants in code and add a script to push them`.

---

## Not verified by this plan

- Nothing here talks to Vapi. The push script, the chosen model/voice/transcriber names, French voice quality, and the live shape of the end-of-call report are checked only when the owner runs the sync and places a first real call. If the first real report is rejected with 400, compare its body with the fixture in `EndOfCallReport.test.ts`.
- The button and webhook are tested under `next dev`, not in the Workers runtime. Run `bun run preview` before the first deploy.
- In CI, Playwright serves the app with `next start`. Whether the local D1 binding is available there (the config calls `initOpenNextCloudflareForDev()` unconditionally) has not been checked; if the webhook integration test fails only in CI, that is the first place to look.
