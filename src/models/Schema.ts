// This file defines the structure of your database tables using the Drizzle ORM.
// The database is Cloudflare D1 (SQLite), so tables are declared with `sqliteTable` from `drizzle-orm/sqlite-core`.

// To modify the database schema:
// 1. Add or update the tables in this file.
// 2. Generate a new migration by running: `npm run db:generate`
// 3. Apply it to the local database by running: `npm run db:migrate`, the dev server also does it on startup.
// 4. Apply it to the production database by running: `npm run db:migrate:remote`

import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { leadStatuses } from '@/utils/LeadStatus';
import type { TranscriptTurn } from '@/voice/CallRecord';

export const leadSchema = sqliteTable('lead', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  // Empty for enquiries sent from the website form.
  callId: text('call_id').unique(),
  locale: text('locale'),
  name: text('name'),
  phone: text('phone'),
  email: text('email'),
  interest: text('interest'),
  area: text('area'),
  budget: text('budget'),
  timeline: text('timeline'),
  summary: text('summary'),
  endedReason: text('ended_reason'),
  startedAt: text('started_at'),
  endedAt: text('ended_at'),
  // Only calls have a transcript and a recording, the recording stays with Vapi.
  transcript: text('transcript', { mode: 'json' }).$type<TranscriptTurn[]>(),
  recordingUrl: text('recording_url'),
  status: text('status', { enum: leadStatuses }).notNull().default('new'),
  contactedAt: integer('contacted_at', { mode: 'timestamp' }),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Failed staff sign-ins, kept only as long as they count towards the lock.
export const signInAttemptSchema = sqliteTable(
  'sign_in_attempt',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    address: text('address').notNull(),
    createdAt: integer('created_at', { mode: 'timestamp' })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [index('sign_in_attempt_address_index').on(table.address)],
);
