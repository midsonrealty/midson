'use server';

import { eq, sql } from 'drizzle-orm';
import { getLocale } from 'next-intl/server';
import { refresh } from 'next/cache';
import { cookies } from 'next/headers';
import * as z from 'zod';
import { leadSchema } from '@/models/Schema';
import { leadStatuses } from '@/utils/LeadStatus';
import { createStaffSession, isSameSecret } from '@/utils/StaffSession';
import { getDb } from './DB';
import { Env } from './Env';
import { redirect } from './I18nNavigation';
import { recordSignInAttempt } from './SignInAttempts';
import { requireStaff, staffCookie } from './Staff';

const hour = 3_600_000;
const shortSession = 12 * hour;
const longSession = 30 * 24 * hour;

const statusSchema = z.object({
  id: z.coerce.number().int().positive(),
  status: z.enum(leadStatuses),
});

/**
 * Signs a visitor in with the shared staff password and opens the dashboard.
 * @param _ - The previous result, unused.
 * @param formData - The submitted sign-in form.
 * @returns Why the visitor was not signed in.
 */
export const signIn = async (_: unknown, formData: FormData) => {
  if (!Env.STAFF_PASSWORD) {
    return 'unavailable';
  }

  const attempt = await recordSignInAttempt();

  if (!attempt.isAllowed) {
    return 'locked';
  }

  const password = formData.get('password');

  if (typeof password !== 'string' || !isSameSecret(password, Env.STAFF_PASSWORD)) {
    return 'wrong';
  }

  await attempt.forget();

  const isRemembered = formData.get('remember') === 'on';
  const expiresAt = new Date(Date.now() + (isRemembered ? longSession : shortSession));
  const store = await cookies();

  store.set(staffCookie, createStaffSession(expiresAt, Env.STAFF_PASSWORD), {
    httpOnly: true,
    sameSite: 'lax',
    secure: Env.NODE_ENV === 'production',
    path: '/',
    // Without an expiry the browser drops the cookie when it closes.
    expires: isRemembered ? expiresAt : undefined,
  });

  return redirect({ href: '/dashboard/leads', locale: await getLocale() });
};

/** Signs the visitor out of the dashboard on this device. */
export const signOut = async () => {
  const store = await cookies();

  store.delete(staffCookie);
  redirect({ href: '/dashboard/sign-in', locale: await getLocale() });
};

/**
 * Moves a lead to another status, remembering when it was first contacted.
 * @param formData - The id of the lead and its new status.
 */
export const setLeadStatus = async (formData: FormData) => {
  await requireStaff();

  const parsed = statusSchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return;
  }

  const { id, status } = parsed.data;
  const contactedAt = {
    new: null,
    contacted: sql`coalesce(${leadSchema.contactedAt}, unixepoch())`,
    closed: undefined,
  }[status];

  await getDb().update(leadSchema).set({ status, contactedAt }).where(eq(leadSchema.id, id));
  refresh();
};
