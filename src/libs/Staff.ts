import { currentUser } from '@clerk/nextjs/server';
import { connection } from 'next/server';
import { cache } from 'react';
import { Env } from '@/libs/Env';
import { isStaffUser } from '@/utils/StaffAccess';

/**
 * Checks whether the signed-in user is staff, once per request.
 * Skips the Clerk lookup when no staff list is set.
 * @returns True when the primary email is verified and listed in `LEADS_STAFF_EMAILS`.
 */
export const isCurrentUserStaff = cache(async () => {
  // The staff list is a runtime secret: wait for the request so the answer is never prerendered.
  await connection();

  if (!Env.LEADS_STAFF_EMAILS) {
    return false;
  }

  return isStaffUser(await currentUser(), Env.LEADS_STAFF_EMAILS);
});
