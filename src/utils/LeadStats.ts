import type { leadSchema } from '@/models/Schema';

type Lead = typeof leadSchema.$inferSelect;

const day = 86_400_000;

/**
 * Measures how long a call lasted.
 * @param call - When the call started and ended.
 * @returns The length in seconds, or 0 when the call never connected.
 */
export const callSeconds = (call: Pick<Lead, 'startedAt' | 'endedAt'>) => {
  const length = Date.parse(call.endedAt ?? '') - Date.parse(call.startedAt ?? '');

  return length > 0 ? Math.round(length / 1000) : 0;
};

/**
 * Tells what came out of a call.
 * @param call - The saved call.
 * @returns `captured` when the caller can be reached, `failed` when it never connected.
 */
export const callOutcome = (call: Pick<Lead, 'startedAt' | 'endedAt' | 'phone' | 'email'>) => {
  if (call.phone || call.email) {
    return 'captured';
  }

  return callSeconds(call) > 0 ? 'missing' : 'failed';
};

/**
 * Works out the share of enquiries answered within a day.
 * Those still inside their first day and those closed without an answer are not counted.
 * @param enquiries - The enquiries to look at.
 * @returns A share from 0 to 1, or undefined when there is nothing to count.
 */
export const promptReplyShare = (
  enquiries: Pick<Lead, 'createdAt' | 'contactedAt' | 'status'>[],
) => {
  const counted = enquiries.filter(
    (item) =>
      item.contactedAt ?? (item.status === 'new' && Date.now() - item.createdAt.getTime() > day),
  );
  const prompt = counted.filter(
    (item) => item.contactedAt && item.contactedAt.getTime() - item.createdAt.getTime() <= day,
  );

  return counted.length > 0 ? prompt.length / counted.length : undefined;
};
