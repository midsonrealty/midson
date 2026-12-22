import * as z from 'zod';

export const LEAD_OUTPUT_NAME = 'lead_details';

export const leadFields = [
  'name',
  'phone',
  'email',
  'interest',
  'area',
  'budget',
  'timeline',
  'summary',
] as const;

export const leadInterests = ['buy', 'sell', 'invest', 'other'] as const;

export type LeadDetails = Record<(typeof leadFields)[number], string | null>;

const fieldMaxLength = 200;
const summaryMaxLength = 1000;

const resultSchema = z.record(z.string(), z.unknown());
const textSchema = z.string();
const interestSchema = z.enum(leadInterests);

/**
 * Cleans a value received from Vapi into stored text.
 *
 * @param value - The raw value.
 * @param maxLength - The longest text kept.
 * @returns The trimmed text capped at the limit with no trailing space, or null when blank or not text.
 */
export const cleanText = (value: unknown, maxLength = fieldMaxLength) => {
  const parsed = textSchema.safeParse(value);

  return parsed.success ? parsed.data.trim().slice(0, maxLength).trim() || null : null;
};

const readInterest = (value: unknown) => {
  const parsed = interestSchema.safeParse(cleanText(value)?.toLowerCase());

  return parsed.success ? parsed.data : null;
};

/**
 * Cleans the values the call extraction returned into lead details.
 * Anything missing, mistyped or unknown becomes null, it never throws.
 * @param result - The raw extraction result from the end-of-call report.
 * @returns The lead details with every field trimmed, capped or null.
 */
export const parseLeadDetails = (result: unknown): LeadDetails => {
  const parsed = resultSchema.safeParse(result);
  const raw = parsed.success ? parsed.data : {};

  return {
    name: cleanText(raw.name),
    phone: cleanText(raw.phone),
    email: cleanText(raw.email),
    interest: readInterest(raw.interest),
    area: cleanText(raw.area),
    budget: cleanText(raw.budget),
    timeline: cleanText(raw.timeline),
    summary: cleanText(raw.summary, summaryMaxLength),
  };
};
