import * as z from 'zod';
import { leadStatuses } from './LeadStatus';

const leadIdSchema = z.coerce.number().int().positive();
const statusSchema = z.enum(leadStatuses);
const searchSchema = z.string().trim().max(100);

/**
 * Reads the open lead, the filter and the search from a dashboard page's address.
 * Anything unexpected counts as absent.
 * @param params - The page's search params.
 * @returns The values that are present and valid.
 */
export const parseDashboardParams = (params: Record<string, string | string[] | undefined>) => ({
  lead: leadIdSchema.safeParse(params.lead).data,
  status: statusSchema.safeParse(params.status).data,
  search: searchSchema.safeParse(params.search).data,
});

/**
 * Builds the address of a dashboard page.
 * @param path - The page's path.
 * @param params - The open lead, the filter and the search to keep.
 * @returns The path with the params that have a value.
 */
export const dashboardHref = (
  path: string,
  params: Partial<ReturnType<typeof parseDashboardParams>>,
) => {
  const query = new URLSearchParams(
    Object.entries(params).flatMap(([key, value]) => (value ? [[key, String(value)]] : [])),
  ).toString();

  return query ? `${path}?${query}` : path;
};
