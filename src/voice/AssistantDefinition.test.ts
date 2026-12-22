import { describe, expect, it } from 'vitest';
import { buildAssistant, buildLeadOutput } from './AssistantDefinition';
import { briefing } from './Briefing';
import { LEAD_OUTPUT_NAME, leadFields, leadInterests } from './LeadDetails';

const safetyPhrases = {
  en: {
    disclosure: 'Say that you are an AI assistant.',
    noAdvice: 'Never give property valuations, or legal, tax or mortgage advice.',
    greeting: 'AI assistant',
  },
  fr: {
    disclosure: 'Précisez que vous êtes un assistant IA.',
    noAdvice:
      'Ne donnez jamais d’évaluation de propriété, ni de conseils juridiques, fiscaux ou hypothécaires.',
    greeting: 'assistant IA',
  },
};

const props = {
  serverUrl: 'https://example.com/api/vapi/webhook',
  credentialId: 'cred_1',
  structuredOutputId: 'so_1',
};

describe('Assistant definition', () => {
  it('asks Vapi to extract exactly the lead fields', () => {
    const output = buildLeadOutput();

    expect(output.name).toBe(LEAD_OUTPUT_NAME);
    expect(Object.keys(output.schema.properties)).toStrictEqual([...leadFields]);
    expect(output.schema.properties.interest?.enum).toStrictEqual([...leadInterests]);
    expect(output.schema.required).toStrictEqual([]);
  });

  it.each(['en', 'fr'] as const)('builds the %s assistant within the agreed limits', (locale) => {
    const assistant = buildAssistant({ ...props, locale });

    expect(assistant.name.length).toBeLessThanOrEqual(40);
    expect(assistant.maxDurationSeconds).toBe(300);
    expect(assistant.metadata).toStrictEqual({ locale });
    expect(assistant.transcriber.language).toBe(locale);
    expect(assistant.voice).not.toHaveProperty('language');
  });

  it.each(['en', 'fr'] as const)(
    'points the %s assistant at the webhook and the extraction',
    (locale) => {
      const assistant = buildAssistant({ ...props, locale });

      expect(assistant.serverMessages).toStrictEqual(['end-of-call-report']);
      expect(assistant.server).toMatchObject({ url: props.serverUrl, credentialId: 'cred_1' });
      expect(assistant.artifactPlan.structuredOutputIds).toStrictEqual(['so_1']);
      expect(assistant.model.tools).toStrictEqual([{ type: 'endCall' }]);
      expect(assistant.model.messages[0]?.content).toContain(briefing[locale]);
    },
  );

  it('gives the two languages different names, greetings and prompts', () => {
    const en = buildAssistant({ ...props, locale: 'en' });
    const fr = buildAssistant({ ...props, locale: 'fr' });

    expect(en.name).not.toBe(fr.name);
    expect(en.firstMessage).not.toBe(fr.firstMessage);
    expect(en.model.messages[0]?.content).not.toBe(fr.model.messages[0]?.content);
  });

  it.each(['en', 'fr'] as const)('keeps the fixed %s model, voice and transcriber', (locale) => {
    const assistant = buildAssistant({ ...props, locale });

    expect(assistant.model).toMatchObject({ provider: 'openai', model: 'gpt-6-luna' });
    expect(assistant.voice).toMatchObject({ provider: 'vapi', voiceId: 'Elliot', version: '2' });
    expect(assistant.transcriber).toMatchObject({ provider: 'deepgram', model: 'nova-3' });
  });

  it.each(['en', 'fr'] as const)('keeps the fixed %s server retry and call settings', (locale) => {
    const assistant = buildAssistant({ ...props, locale });

    expect(assistant.server).toMatchObject({
      timeoutSeconds: 20,
      backoffPlan: { type: 'exponential', maxRetries: 3, baseDelaySeconds: 2 },
    });
    expect(assistant.artifactPlan.recordingEnabled).toBeTruthy();
    expect(assistant.firstMessage.length).toBeGreaterThan(0);
    expect(assistant.endCallMessage.length).toBeGreaterThan(0);
  });

  it('ends the call after 30 seconds of silence', () => {
    const assistant = buildAssistant({ ...props, locale: 'en' });

    expect(assistant.hooks).toStrictEqual([
      {
        on: 'customer.speech.timeout',
        options: { timeoutSeconds: 30, triggerMaxCount: 1 },
        do: [{ type: 'tool', tool: { type: 'endCall' } }],
      },
    ]);
  });

  it.each(['en', 'fr'] as const)('puts the %s rules before the briefing', (locale) => {
    const content = buildAssistant({ ...props, locale }).model.messages[0]?.content ?? '';
    const lines = content.split('\n').filter(Boolean);

    expect(lines.length).toBeGreaterThanOrEqual(6);
    expect(content.endsWith(briefing[locale])).toBeTruthy();
    expect(content.indexOf(lines[0] ?? '')).toBeLessThan(content.indexOf(briefing[locale]));
  });

  it.each(['en', 'fr'] as const)('keeps the %s safety rules and the AI greeting', (locale) => {
    const assistant = buildAssistant({ ...props, locale });
    const content = assistant.model.messages[0]?.content ?? '';

    expect(content).toContain(safetyPhrases[locale].disclosure);
    expect(content).toContain(safetyPhrases[locale].noAdvice);
    expect(assistant.firstMessage).toContain(safetyPhrases[locale].greeting);
  });
});
