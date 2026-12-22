import { getCloudflareContext } from '@opennextjs/cloudflare';
import { drizzle } from 'drizzle-orm/d1';
import { cache } from 'react';
import * as schema from '@/models/Schema';

/**
 * Creates the Drizzle client for the D1 database, once per request.
 * Call it from dynamic routes only, the D1 binding is not available while prerendering.
 * @returns The Drizzle client bound to the D1 database.
 */
export const getDb = cache(() => {
  const { env } = getCloudflareContext();

  return drizzle(env.DB, { schema });
});
