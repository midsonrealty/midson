# Midson Realty

Website for Midson Realty, a real estate brokerage advisory firm. Built mobile-first with Next.js (App Router), TypeScript and Tailwind CSS. It runs on Cloudflare Workers through the OpenNext adapter, with Cloudflare D1 as the database.

## Getting started

```shell
bun install
bun run dev
```

Open http://localhost:3000. The dev command applies pending migrations to a local D1 database stored in `.wrangler/`, so no Cloudflare account is needed for development.

## Project structure

```shell
src/app/[locale]/(marketing)  # Public pages: home and about
src/app/[locale]/dashboard    # Staff pages, behind the staff password
src/components                # Shared components
src/templates                 # Page shell with the header, menu and footer
src/locales                   # English and Hindi translations
src/models/Schema.ts          # Database tables (Drizzle ORM, SQLite)
src/voice                     # Voice assistant: briefing, Vapi payloads, lead parsing, webhook checks
scripts/sync-vapi.ts          # Pushes the assistants to your Vapi account
src/libs/DB.ts                # D1 database client
src/utils/AppConfig.ts        # Company name and locale settings
tests/e2e                     # Playwright tests
wrangler.jsonc                # Cloudflare Worker and D1 binding
open-next.config.ts           # OpenNext adapter settings
```

## Scripts

| Command                     | Purpose                                              |
| --------------------------- | ---------------------------------------------------- |
| `bun run build-local`       | Production Next.js build                             |
| `bun run preview`           | Build and run locally in the Workers runtime         |
| `bun run deploy`            | Build and deploy to Cloudflare                       |
| `bun run db:generate`       | Create a migration from the schema                   |
| `bun run db:migrate`        | Apply migrations to the local D1 database            |
| `bun run db:migrate:remote` | Apply migrations to the production D1 database       |
| `bun run vapi:sync`         | Create or update the Vapi assistants                 |
| `bun run cf-typegen`        | Regenerate binding types after editing `wrangler.jsonc` |
| `bun run lint`              | Lint and format check                                |
| `bun run check:types`       | Type check                                           |
| `bun run check:deps`        | Find unused files and dependencies                   |
| `bun run check:i18n`        | Verify translations                                  |
| `bun run test`              | Unit and component tests                             |
| `bun run test:e2e`          | End-to-end tests                                     |

## Database

Tables live in `src/models/Schema.ts` and use `sqliteTable` from `drizzle-orm/sqlite-core`. After changing the schema, run `bun run db:generate` to create a migration, then `bun run db:migrate` to apply it locally.

Read the database with `getDb()` from `src/libs/DB.ts`. Call it from dynamic routes only, the D1 binding is not available while pages are prerendered.

## Photos

Photos live in `public/assets/images` as WebP. After adding or changing one, run `bun run images:resize` and commit the copies it creates in `resized`. Pages load those copies, the smallest one that is sharp enough for the screen.

## Deploying to Cloudflare

1. Run `npx wrangler login` once.
2. Run `bun run deploy`. The first deploy creates the D1 database and writes its ID into `wrangler.jsonc`, commit that change.
3. Run `bun run db:migrate:remote` whenever there are new migrations, before deploying the code that needs them.
4. Set `NEXT_PUBLIC_APP_URL` for the Worker. With Workers Builds it is also needed as a build variable.

## Reading leads

Staff read the enquiries and voice calls at `/dashboard`, behind one shared password of at least 12 characters. Nobody can sign in until it is set on the Worker, and a shorter one counts as not set:

```shell
npx wrangler secret put STAFF_PASSWORD
```

For local development, set `STAFF_PASSWORD` in `.env.development.local`. Changing the password signs everyone out. Five wrong attempts from one address lock its sign-in for 15 minutes.

Test calls placed from the dashboard are ordinary calls: they are listed, and emailed to staff. Recordings stay with Vapi, only their address is saved.

The leads can also be read in the Cloudflare D1 console or with:

```shell
npx wrangler d1 execute DB --remote --command "SELECT * FROM lead ORDER BY id DESC LIMIT 20"
```

## Email alerts for new leads

Each new lead, from the enquiry form or a voice call, is emailed to staff through Resend. The email is sent from `leads@midsonrealty.com` after the lead is saved, and replying to it writes to the lead. Nothing is sent until both secrets are set on the Worker:

```shell
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put LEADS_NOTIFY_EMAIL
```

Create the key in Resend with sending access only, limited to `midsonrealty.com`. The domain has no mailbox of its own yet, so use an address elsewhere for `LEADS_NOTIFY_EMAIL`. If an alert does not arrive, check the emails list in Resend and the Worker logs.

## Voice assistant

Visitors can start a voice call from the marketing pages. A Vapi assistant, in English or Hindi depending on the page language, introduces Midson Realty, answers from the briefing and collects the visitor's details. When the call ends, Vapi posts a report to `/api/vapi/webhook`, and the details are saved as a lead in D1.

Environment variables:

| Variable                           | Secret | Where it goes                                                  |
| ---------------------------------- | ------ | -------------------------------------------------------------- |
| `VAPI_PRIVATE_KEY`                 | yes    | `.env.vapi.local` only, read by `bun run vapi:sync`            |
| `VAPI_WEBHOOK_CREDENTIAL_ID`       | no     | `.env.vapi.local`, read by `bun run vapi:sync`                 |
| `VAPI_WEBHOOK_SECRET`              | yes    | `wrangler secret put`, checked in the `x-vapi-secret` header   |
| `NEXT_PUBLIC_VAPI_PUBLIC_KEY`      | no     | `.env.production`, read when the site is built                 |
| `NEXT_PUBLIC_VAPI_ASSISTANT_ID_EN` | no     | `.env.production`, printed by the sync                         |
| `NEXT_PUBLIC_VAPI_ASSISTANT_ID_HI` | no     | `.env.production`, printed by the sync                         |

Never put `VAPI_PRIVATE_KEY` in `.env`, `.env.local` or `.env.production`: OpenNext compiles those files into the deployed Worker, and the private key controls the whole Vapi account.

Owner setup, in this order:

1. Create a Vapi account. Copy the public key and the private key from the dashboard.
2. Make up a webhook secret of at least 16 characters. In Vapi, open Integrations, then Server Configuration, and create a Bearer Token credential: header name `X-Vapi-Secret`, prefix turned off, the secret as the token. Copy the credential id.
3. Create `.env.vapi.local` in the project root. It is git-ignored by the `.env*.local` rule and neither Next.js nor OpenNext reads it, so nothing in it reaches the Worker:

   ```shell
   VAPI_PRIVATE_KEY=your_vapi_private_key
   VAPI_WEBHOOK_CREDENTIAL_ID=your_credential_id
   NEXT_PUBLIC_APP_URL=https://your-production-domain
   ```

4. Run the sync:

   ```shell
   bun --env-file=.env.vapi.local run vapi:sync
   ```

   It creates the lead extraction and the two assistants, or updates them when they exist, and prints the two assistant ids. If a value is missing it prints `Missing environment variables …` and creates nothing.

5. Add the public values to `.env.production` (they are public by design):

   ```shell
   NEXT_PUBLIC_VAPI_PUBLIC_KEY=your_vapi_public_key
   NEXT_PUBLIC_VAPI_ASSISTANT_ID_EN=printed_english_assistant_id
   NEXT_PUBLIC_VAPI_ASSISTANT_ID_HI=printed_hindi_assistant_id
   ```

   They are read when the site is built, so the call button appears only after the next `bun run deploy`.

6. Set the webhook secret on the Worker:

   ```shell
   npx wrangler secret put VAPI_WEBHOOK_SECRET
   ```

   `VAPI_WEBHOOK_SECRET` is the secret from step 2.

7. Create the leads table in the production database before the first call: `bun run db:migrate:remote`.
8. In the Vapi dashboard, restrict the public key to the site's domain and to the two assistants, and turn off assistants defined at call time. If your Vapi plan offers a spend limit or usage alerts, set one.
9. Replace the placeholder text in `src/voice/Briefing.ts` with real content (services, areas served, team, how the firm works), then run the sync from step 4 again.
10. Place a test call on the live site and check that the lead is saved, see Reading leads above. If it does not, open the call's webhook log in Vapi: a 401 means the secret or the prefix setting is wrong.

## Credits

Based on [Next.js Boilerplate](https://github.com/ixartz/Next-js-Boilerplate) by Ixartz, MIT licensed.
