# Voice assistant for visitor leads — design

Date: 2026-12-17. Status: approved in conversation ("Run with it").

## Intent

Visitors to the Midson Realty site can talk to a voice assistant that introduces the company and asks
for their details, so Midson can follow up. The point is turning visitors into leads.

Decided by the owner: use Vapi (vapi.ai) for the voice assistant; host the site on Cloudflare; store
collected details in Cloudflare's database (D1) rather than Postgres. Everything else below is a
proposal the owner approved as a whole, and is marked "our call" where it was not discussed.

## Goals

- A visitor on the home or about page can start a voice call from the page, in the page's language
  (English or French).
- The assistant says it is an AI, gives a short introduction to Midson, answers questions about its
  services, then asks for: name, phone, email, whether they are buying, selling or investing, the
  area, budget and timeline.
- After every call, including ones the visitor ends early, whatever was collected is saved as one lead.
- Staff can read the leads in a list behind sign-in.

## Non-goals

- Phone numbers / inbound or outbound phone calls. Browser calls only.
- Text chat mode.
- Notifying staff when a lead arrives (email, SMS, CRM). The list is the only surface for now.
- Storing transcripts or recordings in our database. They stay in Vapi; a lead keeps the Vapi call id.
- Editing, assigning or deleting leads in the dashboard.
- A privacy policy page (none exists today; the consent note is the only disclosure — worth adding
  separately).

## Anti-goals

- Leads visible to anyone who signs up. Sign-up is open to the public today, so the leads list must be
  limited to staff (see Access).
- The assistant giving property valuations, legal, tax or mortgage advice, or inventing facts about
  Midson that are not in its briefing.
- A call starting, or the microphone being requested, before the visitor has seen the consent note.
- Unbounded spend: calls with no time limit, or a key that works from other sites.
- The site breaking when Vapi is not configured (local dev, tests, previews).

## Constraints

- The company briefing must come from the owner. The site's own copy is two sentences, so the repo
  ships a placeholder briefing built from that copy until real content is supplied.
- Vapi bills per minute and allows 4 concurrent calls on the base plan.
- Vapi sends the after-call report once (20 s timeout, no retries by default), and only attaches
  webhook credentials for saved assistants, not ones defined at call time.
- Project rules in `AGENTS.md`: no hard-coded user-visible strings, env vars through `Env.ts`,
  Tailwind utilities, tests co-located, avoid mocking.
- Builds on the Cloudflare Workers (OpenNext) + D1 setup that was added to the working tree on
  2026-12-17 in a separate session and is not committed yet: `wrangler.jsonc`, `open-next.config.ts`,
  `getDb()` in `src/libs/DB.ts`, SQLite Drizzle config. The database is read only from dynamic routes.

## Approaches

1. **Our own button on Vapi's browser SDK, details extracted after the call (picked).** A small button
   we build starts the call; when it ends, Vapi pulls the answers into fixed fields and posts them to
   the site, which saves them. Matches the site's look and translations, captures early hang-ups, and
   has one server endpoint. Costs more front-end work than the ready-made widget.
2. **Vapi's ready-made widget.** Fastest to add and has a built-in consent step. Rejected: it is a
   0.1.x package not confirmed against this React version, and its look and wording sit outside the
   site's styling and translation files.
3. **Save details during the call.** The assistant calls our server mid-conversation with each answer.
   Rejected: adds latency and failure points while the visitor is talking, and still needs the
   after-call report to catch people who hang up early.

## Design

### What the visitor sees

- A "Talk to us" button fixed to the bottom corner of the marketing pages (home, about). Not shown on
  sign-in, sign-up or the dashboard.
- Pressing it opens a small panel with a consent note — the call is with an AI assistant, is recorded,
  and the details shared are saved so Midson can get in touch — and "Start call" / "Cancel".
- "Start call" asks for the microphone and connects. The panel then shows the state: connecting,
  listening, assistant speaking, with an "End call" control.
- When the call ends the panel shows a short thank-you. If the microphone is refused or the call cannot
  start, it shows a short error and returns to the start state.
- The call follows the page language: English pages get the English assistant, French pages the French
  one.
- If Vapi is not configured, the button is not rendered.

### What the assistant does

- Two saved Vapi assistants, one per language, generated from one definition kept in the repo (our
  call), so wording, limits and the collected fields stay identical across languages and are reviewed
  like code. A script pushes the definition to Vapi; the owner runs it with their Vapi private key.
- Script: disclose it is an AI → ~20 second intro from the briefing → answer questions from the
  briefing only → ask for the details one at a time, not pushing if the visitor declines one → read
  back phone and email to confirm → say someone from Midson will be in touch → end the call.
- Limits: 5 minute maximum call; refuses valuations and legal/tax/mortgage advice and offers a human
  follow-up instead.
- One extraction definition ("lead details") shared by both assistants: `name`, `phone`, `email`,
  `interest` (buy | sell | invest | other), `area`, `budget`, `timeline`, `summary` (one or two
  sentences on what the visitor wants). Every field may be empty.

### What happens after the call

- Vapi posts the after-call report to one endpoint on the site. The endpoint checks a shared secret,
  ignores every other message type, validates the body, and saves one lead keyed by the Vapi call id
  so a repeated delivery does not create a duplicate.
- A lead holds: Vapi call id, language, the eight extracted fields, why the call ended, start and end
  times, and when it was saved. A call with nothing extracted is still saved (our call), so abandoned
  calls are visible.
- The endpoint answers quickly with success once saved, and with an error status when the secret is
  wrong or the body is not a report it understands.

### Access

- New "Leads" page in the dashboard, newest first, showing the fields above, with an empty state.
- Only staff may open it: signed-in users whose verified email is in a configured list of staff emails
  (our call — the simplest rule that closes the open-sign-up hole; a role system can replace it later).
  Everyone else gets the normal not-found page, and the nav link is hidden for them.

### Configuration

- Public (browser): Vapi public key, English assistant id, French assistant id. All optional; the
  button needs all three.
- Server: webhook secret, staff email list. Private key only for the push script.
- Owner-side setup in Vapi, documented in the README: restrict the public key to the site's domain and
  to the two assistants, turn off assistants defined at call time, and register the webhook secret.

## Left to the builder

- Exact Vapi model, voice and transcriber per language; exact prompt wording.
- Table and column names, component and file names, following existing patterns.
- Whether the push script creates or updates (it must be safe to run repeatedly).
- Test split: unit tests for report parsing/lead mapping and the staff check; an end-to-end test that
  the button and consent note appear and that the leads page is hidden when signed out. No test places
  a real call.
