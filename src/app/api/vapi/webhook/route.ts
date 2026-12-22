import { after } from 'next/server';
import { getDb } from '@/libs/DB';
import { Env } from '@/libs/Env';
import { notifyStaffOfLead } from '@/libs/LeadNotifier';
import { leadSchema } from '@/models/Schema';
import { readReport } from '@/voice/EndOfCallReport';
import { isWebhookAuthorized } from '@/voice/WebhookAuth';

const readBody = async (request: Request) => {
  try {
    return await request.json();
  } catch {
    return null;
  }
};

/**
 * Receives Vapi webhook messages and saves each end-of-call report as a lead.
 * Staff are emailed about each new lead.
 * A repeated report for the same call is acknowledged without saving a second lead.
 * @param request - The webhook request, authorized by the shared-secret header.
 * @returns A JSON response acknowledging the message, or the reason it was rejected.
 */
export const POST = async (request: Request) => {
  if (!isWebhookAuthorized(request.headers.get('x-vapi-secret'), Env.VAPI_WEBHOOK_SECRET)) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const report = readReport(await readBody(request));

  if (report.kind === 'invalid') {
    return Response.json({ error: 'Invalid report' }, { status: 400 });
  }

  if (report.kind === 'lead') {
    const { lead } = report;
    const saved = await getDb()
      .insert(leadSchema)
      .values(lead)
      .onConflictDoNothing({ target: leadSchema.callId })
      .returning({ id: leadSchema.id });

    if (saved.length > 0) {
      after(async () => {
        await notifyStaffOfLead(lead);
      });
    }
  }

  return Response.json({ received: true });
};
