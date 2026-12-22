import { connection } from 'next/server';

/**
 * Checks whether the visitor is staff, who may read the leads.
 * There is no sign-in yet, so nobody is staff and the leads stay private.
 * TODO: Check the signed-in user here once an auth provider is chosen.
 * @returns Always false for now.
 */
export const isCurrentUserStaff = async (): Promise<boolean> => {
  // Decide per request, so the answer is never prerendered.
  await connection();

  return false;
};
