/**
 * Checks whether an email is in the comma-separated staff list.
 * @param email - The email to check.
 * @param staffEmails - Comma-separated staff emails.
 * @returns True when the email matches a listed address, ignoring case and spacing.
 */
export const isStaffEmail = (email: string | undefined, staffEmails: string | undefined) => {
  const normalized = email?.trim().toLowerCase();

  if (!normalized || !staffEmails) {
    return false;
  }

  return staffEmails
    .split(',')
    .map((item) => item.trim().toLowerCase())
    .includes(normalized);
};

/** The part of a signed-in user the staff check reads; Clerk's `User` fits it. */
type StaffCandidate = {
  primaryEmailAddress: {
    emailAddress: string;
    verification: { status: string } | null;
  } | null;
} | null;

/**
 * Checks whether a user is staff, by verified primary email.
 * @param user - The signed-in user, or null when signed out.
 * @param staffEmails - Comma-separated staff emails.
 * @returns True when the primary email is verified and listed.
 */
export const isStaffUser = (user: StaffCandidate, staffEmails: string | undefined) => {
  const primaryEmail = user?.primaryEmailAddress;

  if (primaryEmail?.verification?.status !== 'verified') {
    return false;
  }

  return isStaffEmail(primaryEmail.emailAddress, staffEmails);
};
