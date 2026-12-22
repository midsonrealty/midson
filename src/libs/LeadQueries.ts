import { and, count, desc, eq, gte, isNotNull, isNull, like, or } from 'drizzle-orm';
import { leadSchema } from '@/models/Schema';
import type { LeadStatus } from '@/utils/LeadStatus';
import { getDb } from './DB';

export const leadLimit = 100;

const isEnquiry = isNull(leadSchema.callId);
const isCall = isNotNull(leadSchema.callId);

const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000);

/**
 * Lists the enquiries sent from the website form, newest first.
 * @param filter - What to narrow the list to.
 * @param filter.status - Keeps one status.
 * @param filter.search - Keeps the names and emails containing this text.
 * @param filter.limit - The most enquiries returned, `leadLimit` by default.
 * @returns The enquiries.
 */
export const listEnquiries = async (filter: {
  status?: LeadStatus;
  search?: string;
  limit?: number;
}) =>
  await getDb()
    .select()
    .from(leadSchema)
    .where(
      and(
        isEnquiry,
        filter.status && eq(leadSchema.status, filter.status),
        filter.search
          ? or(
              like(leadSchema.name, `%${filter.search}%`),
              like(leadSchema.email, `%${filter.search}%`),
            )
          : undefined,
      ),
    )
    .orderBy(desc(leadSchema.createdAt), desc(leadSchema.id))
    .limit(filter.limit ?? leadLimit);

/**
 * Lists the voice assistant's calls, newest first.
 * @returns The latest calls, up to `leadLimit`.
 */
export const listCalls = async () =>
  await getDb()
    .select()
    .from(leadSchema)
    .where(isCall)
    .orderBy(desc(leadSchema.createdAt), desc(leadSchema.id))
    .limit(leadLimit);

/**
 * Reads one lead.
 * @param id - The id of the lead.
 * @returns The lead, or undefined when there is none.
 */
export const findLead = async (id: number) => {
  const [lead] = await getDb().select().from(leadSchema).where(eq(leadSchema.id, id));

  return lead;
};

/**
 * Counts every enquiry by status, and every call.
 * @returns The number of enquiries per status and the number of calls.
 */
export const countLeads = async () => {
  const [statuses, calls] = await getDb().batch([
    getDb()
      .select({ status: leadSchema.status, total: count() })
      .from(leadSchema)
      .where(isEnquiry)
      .groupBy(leadSchema.status),
    getDb().select({ total: count() }).from(leadSchema).where(isCall),
  ]);
  const totalOf = (status: LeadStatus) =>
    statuses.find((item) => item.status === status)?.total ?? 0;

  return {
    new: totalOf('new'),
    contacted: totalOf('contacted'),
    closed: totalOf('closed'),
    calls: calls[0]?.total ?? 0,
  };
};

/**
 * Reads what the figures above the lists are worked out from.
 * @returns The last 30 days of enquiries and the last 7 days of calls.
 */
export const readRecentLeads = async () => {
  const [enquiries, calls] = await getDb().batch([
    getDb()
      .select({
        status: leadSchema.status,
        createdAt: leadSchema.createdAt,
        contactedAt: leadSchema.contactedAt,
      })
      .from(leadSchema)
      .where(and(isEnquiry, gte(leadSchema.createdAt, daysAgo(30)))),
    getDb()
      .select({
        startedAt: leadSchema.startedAt,
        endedAt: leadSchema.endedAt,
        phone: leadSchema.phone,
        email: leadSchema.email,
      })
      .from(leadSchema)
      .where(and(isCall, gte(leadSchema.createdAt, daysAgo(7)))),
  ]);

  return {
    enquiries,
    enquiriesThisWeek: enquiries.filter((item) => item.createdAt >= daysAgo(7)).length,
    calls,
  };
};
