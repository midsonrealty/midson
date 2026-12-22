import { VapiClient } from '@vapi-ai/server-sdk';
import { Env } from '@/libs/Env';
import { buildAssistant, buildLeadOutput } from '@/voice/AssistantDefinition';

const locales = ['en', 'hi'] as const;

const missing = [
  ['VAPI_PRIVATE_KEY', Env.VAPI_PRIVATE_KEY],
  ['VAPI_WEBHOOK_CREDENTIAL_ID', Env.VAPI_WEBHOOK_CREDENTIAL_ID],
  ['NEXT_PUBLIC_APP_URL', Env.NEXT_PUBLIC_APP_URL],
]
  .filter(([, value]) => !value)
  .map(([name]) => name);

if (missing.length > 0) {
  console.error(`Missing environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

const appUrl = Env.NEXT_PUBLIC_APP_URL ?? '';

if (!appUrl.startsWith('https://')) {
  console.error('NEXT_PUBLIC_APP_URL must start with https://, Vapi cannot reach a local address.');
  process.exit(1);
}

/**
 * Describes a failed Vapi request in one line: status code and message, never the request itself.
 * @param error - The error the step threw.
 * @returns The status code and message, when present.
 */
const describeError = (error: unknown) => {
  if (!(error instanceof Error)) {
    return 'unknown error';
  }
  const status =
    'statusCode' in error && typeof error.statusCode === 'number'
      ? `status ${error.statusCode}`
      : undefined;
  const body = 'body' in error && typeof error.body === 'object' ? error.body : undefined;
  const bodyMessage = body && 'message' in body ? body.message : undefined;
  const [firstLine = ''] = error.message.split('\n');
  const message =
    [bodyMessage]
      .flat()
      .filter((item) => typeof item === 'string')
      .join('; ') || (/^(?:Status code|Body):/u.test(firstLine) ? '' : firstLine);

  return [status, message].filter(Boolean).join(': ') || error.name;
};

/**
 * Runs one sync step; on failure prints one line naming the step and exits.
 * @param step - What the step does, for the failure line.
 * @param action - The step.
 * @returns The step's result.
 */
const runStep = async <T>(step: string, action: () => Promise<T>) => {
  try {
    return await action();
  } catch (error) {
    console.error(`Vapi sync failed while ${step}: ${describeError(error)}`);
    return process.exit(1);
  }
};

const serverUrl = `${appUrl.replace(/\/+$/u, '')}/api/vapi/webhook`;
const credentialId = Env.VAPI_WEBHOOK_CREDENTIAL_ID ?? '';
const vapi = new VapiClient({ token: Env.VAPI_PRIVATE_KEY ?? '' });

const upsertLeadOutput = async () => {
  const payload = buildLeadOutput();
  const { results } = await vapi.structuredOutputs.structuredOutputControllerFindAll({
    name: payload.name,
  });
  const existing = results.find((output) => output.name === payload.name);

  if (existing) {
    return await vapi.structuredOutputs.structuredOutputControllerUpdate({
      id: existing.id,
      schemaOverride: 'true',
      ...payload,
    });
  }

  return await vapi.structuredOutputs.structuredOutputControllerCreate(payload);
};

const upsertAssistant = async (locale: (typeof locales)[number], structuredOutputId: string) => {
  const payload = buildAssistant({ locale, serverUrl, credentialId, structuredOutputId });
  const assistants = await vapi.assistants.list({ limit: 1000 });
  const existing = assistants.find((assistant) => assistant.name === payload.name);

  if (existing) {
    return await vapi.assistants.update({ id: existing.id, ...payload });
  }

  return await vapi.assistants.create(payload);
};

const leadOutput = await runStep('saving the lead output', upsertLeadOutput);
const assistants = await Promise.all(
  locales.map(
    async (locale) =>
      await runStep(
        `saving the ${locale} assistant`,
        async () => await upsertAssistant(locale, leadOutput.id),
      ),
  ),
);

for (const [index, assistant] of assistants.entries()) {
  console.info(`NEXT_PUBLIC_VAPI_ASSISTANT_ID_${locales[index]?.toUpperCase()}=${assistant.id}`);
}
