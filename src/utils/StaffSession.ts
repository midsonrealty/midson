import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const passwordMinLength = 10;

/**
 * Accepts the configured staff password only when it is long enough to protect the leads.
 * A short one counts as not set, which closes sign-in and leaves the rest of the site working.
 * @param password - The configured password.
 * @returns The password, or undefined when it is missing or too short.
 */
export const usableStaffPassword = (password?: string) =>
  password && password.length >= passwordMinLength ? password : undefined;

const digest = (value: string) => createHash('sha256').update(value).digest();

const sign = (expiresAt: string, password: string) =>
  createHmac('sha256', password).update(`staff-session:${expiresAt}`).digest('base64url');

/**
 * Compares two secrets without revealing through timing how much of them matches.
 * @param received - The value to check.
 * @param expected - The secret it must equal.
 * @returns Whether both are the same.
 */
export const isSameSecret = (received: string, expected: string) =>
  timingSafeEqual(digest(received), digest(expected));

/**
 * Creates the session token kept in the staff cookie.
 * It is signed with the staff password, so changing the password signs everyone out.
 * @param expiresAt - When the session ends.
 * @param password - The staff password.
 * @returns The expiry in milliseconds and its signature.
 */
export const createStaffSession = (expiresAt: Date, password: string) => {
  const expiry = String(expiresAt.getTime());

  return `${expiry}.${sign(expiry, password)}`;
};

/**
 * Checks a session token from the staff cookie.
 * @param token - The token, or undefined when there is no cookie.
 * @param password - The staff password, or undefined when none is set.
 * @returns Whether the token is genuine and has not expired.
 */
export const isStaffSessionValid = (token?: string, password?: string) => {
  if (!token || !password) {
    return false;
  }

  const [expiry = '', signature = ''] = token.split('.');

  return isSameSecret(signature, sign(expiry, password)) && Number(expiry) > Date.now();
};
