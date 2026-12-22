import * as z from 'zod';
import { cleanText } from './LeadDetails';

export type TranscriptTurn = { speaker: 'assistant' | 'caller'; text: string };

const maxTurns = 400;
const turnMaxLength = 2000;

const messagesSchema = z.object({ messages: z.array(z.unknown()) });
const turnSchema = z.object({ role: z.enum(['bot', 'user']), message: z.string() });

const recordingUrlSchema = z.url({ protocol: /^https$/u });
const recordingSchema = z.object({ recordingUrl: recordingUrlSchema });
const monoRecordingSchema = z.object({
  recording: z.object({ mono: z.object({ combinedUrl: recordingUrlSchema }) }),
});

/**
 * Reads what the caller and the assistant said from a call's artifact.
 * System prompts, tool calls and malformed messages are left out.
 * @param artifact - The artifact of the end-of-call report.
 * @returns The turns in order, or null when nothing was said.
 */
export const readTranscript = (artifact: unknown): TranscriptTurn[] | null => {
  const parsed = messagesSchema.safeParse(artifact);
  const messages = parsed.success ? parsed.data.messages : [];

  const turns = messages.flatMap((item): TranscriptTurn[] => {
    const turn = turnSchema.safeParse(item);
    const text = turn.success ? cleanText(turn.data.message, turnMaxLength) : null;

    return turn.success && text
      ? [{ speaker: turn.data.role === 'bot' ? 'assistant' : 'caller', text }]
      : [];
  });

  return turns.length > 0 ? turns.slice(0, maxTurns) : null;
};

/**
 * Reads the address of a call's recording from its artifact.
 * @param artifact - The artifact of the end-of-call report.
 * @returns The https address, or null when the call was not recorded.
 */
export const readRecordingUrl = (artifact: unknown) => {
  const recording = recordingSchema.safeParse(artifact);

  if (recording.success) {
    return recording.data.recordingUrl;
  }

  const mono = monoRecordingSchema.safeParse(artifact);

  return mono.success ? mono.data.recording.mono.combinedUrl : null;
};
