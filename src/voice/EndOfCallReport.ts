import * as z from 'zod';
import type { leadSchema } from '@/models/Schema';
import { AppConfig } from '@/utils/AppConfig';
import { readRecordingUrl, readTranscript } from './CallRecord';
import { cleanText, LEAD_OUTPUT_NAME, parseLeadDetails } from './LeadDetails';

type NewLead = typeof leadSchema.$inferInsert;

type ReportResult = { kind: 'ignored' } | { kind: 'invalid' } | { kind: 'lead'; lead: NewLead };

const envelopeSchema = z.object({
  message: z.object({ type: z.string() }),
});

const reportSchema = z.object({
  message: z.looseObject({
    endedReason: z.optional(z.unknown()),
    startedAt: z.optional(z.unknown()),
    endedAt: z.optional(z.unknown()),
    call: z.object({ id: z.string().min(1) }),
    assistant: z.optional(z.unknown()),
    artifact: z.optional(z.unknown()),
  }),
});

// Optional parts are read on their own: a malformed one counts as absent, never rejects the report.
const localeSchema = z.object({ metadata: z.object({ locale: z.unknown() }) });
const outputsSchema = z.object({ structuredOutputs: z.record(z.string(), z.unknown()) });

const outputSchema = z.object({ name: z.literal(LEAD_OUTPUT_NAME), result: z.unknown() });

/**
 * Maps a Vapi webhook body to a lead row.
 * Only end-of-call reports with a call id become leads, other message types are ignored.
 * @param body - The parsed JSON body of the webhook request.
 * @returns Whether the body was ignored, invalid, or the lead to save.
 */
export const readReport = (body: unknown): ReportResult => {
  const envelope = envelopeSchema.safeParse(body);

  if (!envelope.success) {
    return { kind: 'invalid' };
  }

  if (envelope.data.message.type !== 'end-of-call-report') {
    return { kind: 'ignored' };
  }

  const report = reportSchema.safeParse(body);

  if (!report.success) {
    return { kind: 'invalid' };
  }

  const { message } = report.data;
  const artifact = outputsSchema.safeParse(message.artifact);
  const outputs = Object.values(artifact.success ? artifact.data.structuredOutputs : {});
  const output = outputs.map((item) => outputSchema.safeParse(item)).find((item) => item.success);
  const assistant = localeSchema.safeParse(message.assistant);
  const locale = assistant.success ? cleanText(assistant.data.metadata.locale) : null;

  return {
    kind: 'lead',
    lead: {
      callId: message.call.id,
      locale: AppConfig.i18n.locales.find((item) => item === locale) ?? null,
      endedReason: cleanText(message.endedReason),
      startedAt: cleanText(message.startedAt),
      endedAt: cleanText(message.endedAt),
      transcript: readTranscript(message.artifact),
      recordingUrl: readRecordingUrl(message.artifact),
      ...parseLeadDetails(output?.data?.result),
    },
  };
};
