import { createEnv } from '@t3-oss/env-nextjs';
import * as z from 'zod';

export const Env = createEnv({
  server: {
    ARCJET_KEY: z.string().startsWith('ajkey_').optional(),
    VAPI_WEBHOOK_SECRET: z.string().min(16).optional(),
    VAPI_PRIVATE_KEY: z.string().min(1).optional(),
    VAPI_WEBHOOK_CREDENTIAL_ID: z.string().min(1).optional(),
    RESEND_API_KEY: z.string().min(1).optional(),
    LEADS_NOTIFY_EMAIL: z.string().min(1).optional(),
    STAFF_PASSWORD: z.string().min(12).optional(),
  },
  client: {
    NEXT_PUBLIC_APP_URL: z.string().optional(),
    NEXT_PUBLIC_LOGGING_LEVEL: z
      .enum(['error', 'info', 'debug', 'warning', 'trace', 'fatal'])
      .default('info'),
    NEXT_PUBLIC_BETTER_STACK_SOURCE_TOKEN: z.string().optional(),
    NEXT_PUBLIC_BETTER_STACK_INGESTING_HOST: z.string().optional(),
    NEXT_PUBLIC_POSTHOG_KEY: z.string().optional(),
    NEXT_PUBLIC_POSTHOG_HOST: z.string().optional(),
    NEXT_PUBLIC_VAPI_PUBLIC_KEY: z.string().min(1).optional(),
    NEXT_PUBLIC_VAPI_ASSISTANT_ID_EN: z.string().min(1).optional(),
    NEXT_PUBLIC_VAPI_ASSISTANT_ID_HI: z.string().min(1).optional(),
  },
  shared: {
    NODE_ENV: z.enum(['test', 'development', 'production']).optional(),
  },
  // You need to destructure all the keys manually
  runtimeEnv: {
    ARCJET_KEY: process.env.ARCJET_KEY,
    VAPI_WEBHOOK_SECRET: process.env.VAPI_WEBHOOK_SECRET,
    VAPI_PRIVATE_KEY: process.env.VAPI_PRIVATE_KEY,
    VAPI_WEBHOOK_CREDENTIAL_ID: process.env.VAPI_WEBHOOK_CREDENTIAL_ID,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    LEADS_NOTIFY_EMAIL: process.env.LEADS_NOTIFY_EMAIL,
    STAFF_PASSWORD: process.env.STAFF_PASSWORD,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_LOGGING_LEVEL: process.env.NEXT_PUBLIC_LOGGING_LEVEL,
    NEXT_PUBLIC_BETTER_STACK_SOURCE_TOKEN: process.env.NEXT_PUBLIC_BETTER_STACK_SOURCE_TOKEN,
    NEXT_PUBLIC_BETTER_STACK_INGESTING_HOST: process.env.NEXT_PUBLIC_BETTER_STACK_INGESTING_HOST,
    NEXT_PUBLIC_POSTHOG_KEY: process.env.NEXT_PUBLIC_POSTHOG_KEY,
    NEXT_PUBLIC_POSTHOG_HOST: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    NEXT_PUBLIC_VAPI_PUBLIC_KEY: process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY,
    NEXT_PUBLIC_VAPI_ASSISTANT_ID_EN: process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID_EN,
    NEXT_PUBLIC_VAPI_ASSISTANT_ID_HI: process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID_HI,
    NODE_ENV: process.env.NODE_ENV,
  },
});
