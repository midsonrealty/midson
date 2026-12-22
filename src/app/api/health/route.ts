/**
 * Reports that the application is running, for uptime monitoring.
 * @returns A JSON response with the application status.
 */
export const GET = () => Response.json({ status: 'ok' });
