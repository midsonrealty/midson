import { timingSafeEqual } from 'node:crypto';

const bearerPrefix = 'Bearer ';

/**
 * Checks the shared-secret header Vapi sends with each webhook request, bare or with one `Bearer ` prefix.
 * @param header - The value of the secret header, or null when it is missing.
 * @param secret - The configured secret, or undefined when none is set.
 * @returns Whether the header matches the configured secret.
 */
export const isWebhookAuthorized = (header: string | null, secret: string | undefined) => {
  if (!header || !secret) {
    return false;
  }

  const token = header.startsWith(bearerPrefix) ? header.slice(bearerPrefix.length) : header;
  const received = Buffer.from(token);
  const expected = Buffer.from(secret);

  return received.length === expected.length && timingSafeEqual(received, expected);
};
