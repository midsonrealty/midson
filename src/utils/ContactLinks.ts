const phonePattern = /^\+?[\d\s().-]{7,20}$/u;
const emailPattern = /^[^\s@?&]+@[^\s@?&]+\.[^\s@?&]+$/u;

/**
 * Builds a `tel:` link for text that looks like a phone number.
 * @param value - The phone number as the caller gave it.
 * @returns The link with only digits and a leading plus, or undefined when it is not a number.
 */
export const phoneHref = (value: string) =>
  phonePattern.test(value) ? `tel:${value.replaceAll(/(?!^\+)\D/gu, '')}` : undefined;

/**
 * Builds a `mailto:` link for text that looks like a single email address.
 * @param value - The email as the caller gave it.
 * @returns The link, or undefined when it is not a plain address.
 */
export const emailHref = (value: string) =>
  emailPattern.test(value) ? `mailto:${value}` : undefined;
