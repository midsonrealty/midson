import { briefing } from './Briefing';
import { LEAD_OUTPUT_NAME, leadFields, leadInterests } from './LeadDetails';

type Locale = 'en' | 'hi';

// The SDK types BackoffPlan.type as Record<string, unknown>, but the API takes the string 'exponential'.
// oxlint-disable-next-line typescript/no-unsafe-type-assertion
const exponentialBackoff = 'exponential' as unknown as Record<string, unknown>;

const maxDurationSeconds = 300;
const silenceTimeoutSeconds = 30;

const omittedNote = 'Omit it when the caller did not give it.';

const fieldDescriptions = {
  name: `The caller's full name. ${omittedNote}`,
  phone: `The caller's phone number, as confirmed on the call. ${omittedNote}`,
  email: `The caller's email address, as confirmed on the call. ${omittedNote}`,
  interest: `Whether the caller wants to buy, sell or invest in property, or something else. ${omittedNote}`,
  area: `The area or neighbourhood the caller is interested in. ${omittedNote}`,
  budget: `The caller's budget, in the caller's own words. ${omittedNote}`,
  timeline: `When the caller wants to act, in the caller's own words. ${omittedNote}`,
  summary: `A short summary of what the caller wants and asked about. ${omittedNote}`,
} satisfies Record<(typeof leadFields)[number], string>;

type OutputProperty = { type: 'string'; description: string; enum?: string[] };

/**
 * Builds the structured output definition that extracts the lead details from a call.
 * @returns The payload for creating or updating the structured output.
 */
export const buildLeadOutput = () => {
  const properties: Record<string, OutputProperty> = {};

  for (const field of leadFields) {
    properties[field] = {
      type: 'string',
      description: fieldDescriptions[field],
      ...(field === 'interest' && { enum: [...leadInterests] }),
    };
  }

  return {
    name: LEAD_OUTPUT_NAME,
    type: 'ai' as const,
    description: 'The visitor details collected during a Midson Realty voice call.',
    schema: { type: 'object' as const, properties, required: [] },
  };
};

const rules = {
  en: [
    'You are the AI voice assistant for Midson Realty, a real estate brokerage advisory firm. Say that you are an AI assistant.',
    'Start with an introduction of about 20 seconds, based on the briefing below.',
    'Answer questions only from the briefing below. For anything else, say that a team member will follow up.',
    'Never give property valuations, or legal, tax or mortgage advice.',
    "Ask for the visitor's name, phone number, email, whether they want to buy, sell or invest, the area, the budget and the timeline. Ask one question at a time. If the visitor declines a question, move on without pressing.",
    'Read the phone number and the email back to the visitor to confirm them.',
    'Close by saying that someone from Midson Realty will be in touch, then end the call.',
    'Briefing:',
  ],
  hi: [
    'आप Midson Realty के AI वॉइस असिस्टेंट हैं, जो एक रियल एस्टेट ब्रोकरेज सलाहकार फ़र्म है। बताएँ कि आप एक AI असिस्टेंट हैं।',
    'आसान, बोलचाल की हिन्दी में बात करें। अगर कॉलर अंग्रेज़ी में बात करे, तो अंग्रेज़ी में जवाब दें।',
    'नीचे दी गई जानकारी के आधार पर लगभग 20 सेकंड के परिचय से शुरुआत करें।',
    'सवालों के जवाब केवल नीचे दी गई जानकारी से दें। बाकी किसी भी बात के लिए कहें कि टीम का कोई सदस्य संपर्क करेगा।',
    'कभी भी प्रॉपर्टी की कीमत का अनुमान, या कानूनी, टैक्स या होम लोन की सलाह न दें।',
    'कॉलर का नाम, फ़ोन नंबर, ईमेल, वे खरीदना, बेचना या निवेश करना चाहते हैं, इलाका, बजट और समय-सीमा पूछें। एक बार में एक ही सवाल पूछें। अगर कॉलर किसी सवाल का जवाब न देना चाहे, तो ज़ोर दिए बिना आगे बढ़ें।',
    'पुष्टि के लिए फ़ोन नंबर और ईमेल कॉलर को पढ़कर सुनाएँ।',
    'अंत में कहें कि Midson Realty से कोई संपर्क करेगा, फिर कॉल समाप्त करें।',
    'जानकारी:',
  ],
} satisfies Record<Locale, string[]>;

const messages = {
  en: {
    name: 'Midson Realty en',
    firstMessage:
      'Hello, this is the Midson Realty AI assistant. I can tell you about our services and take your details so a team member can follow up. How can I help?',
    endCallMessage: 'Thank you for calling Midson Realty. Goodbye.',
  },
  hi: {
    name: 'Midson Realty hi',
    firstMessage:
      'नमस्ते, मैं Midson Realty का AI असिस्टेंट हूँ। मैं आपको हमारी सेवाओं के बारे में बता सकता हूँ और आपकी जानकारी ले सकता हूँ, ताकि टीम का कोई सदस्य आपसे संपर्क करे। मैं आपकी क्या मदद कर सकता हूँ?',
    endCallMessage: 'Midson Realty को कॉल करने के लिए धन्यवाद। नमस्ते।',
  },
} satisfies Record<Locale, { name: string; firstMessage: string; endCallMessage: string }>;

const buildPrompt = (locale: Locale) => [...rules[locale], briefing[locale]].join('\n');

/**
 * Builds the payload that creates or updates the voice assistant for one language.
 * @param props - The assistant language and the ids it must point to.
 * @param props.locale - The assistant language.
 * @param props.serverUrl - The webhook URL that receives the end-of-call report.
 * @param props.credentialId - The Vapi credential that sends the shared secret header.
 * @param props.structuredOutputId - The structured output that extracts the lead details.
 * @returns The assistant payload.
 */
export const buildAssistant = (props: {
  locale: Locale;
  serverUrl: string;
  credentialId: string;
  structuredOutputId: string;
}) => ({
  ...messages[props.locale],
  model: {
    provider: 'openai' as const,
    model: 'gpt-6-luna' as const,
    messages: [{ role: 'system' as const, content: buildPrompt(props.locale) }],
    tools: [{ type: 'endCall' as const }],
  },
  voice: {
    provider: 'vapi' as const,
    voiceId: 'Elliot',
    // Version 2 detects the language itself; the SDK says to omit `language` for it.
    version: '2' as const,
  },
  transcriber: {
    provider: 'deepgram' as const,
    model: 'nova-3' as const,
    language: props.locale,
  },
  maxDurationSeconds,
  serverMessages: ['end-of-call-report' as const],
  server: {
    url: props.serverUrl,
    credentialId: props.credentialId,
    timeoutSeconds: 20,
    backoffPlan: {
      type: exponentialBackoff,
      maxRetries: 3,
      baseDelaySeconds: 2,
    },
  },
  artifactPlan: {
    structuredOutputIds: [props.structuredOutputId],
    recordingEnabled: true,
  },
  metadata: { locale: props.locale },
  hooks: [
    {
      on: 'customer.speech.timeout',
      options: { timeoutSeconds: silenceTimeoutSeconds, triggerMaxCount: 1 },
      do: [{ type: 'tool' as const, tool: { type: 'endCall' as const } }],
    },
  ],
});
