import { and, count, eq, lt, lte } from 'drizzle-orm';
import { headers } from 'next/headers';
import { signInAttemptSchema } from '@/models/Schema';
import { getDb } from './DB';

const maxAttempts = 5;
const lockMinutes = 15;

/**
 * Counts a sign-in attempt from the visitor's address before the password is checked.
 * Counting first keeps parallel guesses within the limit.
 * @returns Whether the address may try, and a function that forgets its attempts after a success.
 */
export const recordSignInAttempt = async () => {
  const db = getDb();
  const requestHeaders = await headers();
  // Set by Cloudflare, visitors cannot change it.
  const address = requestHeaders.get('cf-connecting-ip') ?? 'unknown';
  const isFromAddress = eq(signInAttemptSchema.address, address);

  await db
    .delete(signInAttemptSchema)
    .where(lt(signInAttemptSchema.createdAt, new Date(Date.now() - lockMinutes * 60_000)));

  const attempt = await db
    .insert(signInAttemptSchema)
    .values({ address })
    .returning({ id: signInAttemptSchema.id })
    .get();

  const [earlier] = await db
    .select({ total: count() })
    .from(signInAttemptSchema)
    .where(and(isFromAddress, lte(signInAttemptSchema.id, attempt.id)));
  const isAllowed = (earlier?.total ?? 0) <= maxAttempts;

  if (!isAllowed) {
    // A refused attempt must not make the lock last longer.
    await db.delete(signInAttemptSchema).where(eq(signInAttemptSchema.id, attempt.id));
  }

  return {
    isAllowed,
    forget: async () => {
      await db.delete(signInAttemptSchema).where(isFromAddress);
    },
  };
};
