import * as z from 'zod';
import type { leadSchema } from '@/models/Schema';
import { AppConfig } from './AppConfig';

export const enquiryLimits = {
  nameMin: 2,
  nameMax: 80,
  emailMax: 254,
  phoneMax: 40,
  messageMin: 12,
  messageMax: 1200,
};

const enquirySchema = z.object({
  locale: z.enum(AppConfig.i18n.locales),
  name: z.string().trim().min(enquiryLimits.nameMin).max(enquiryLimits.nameMax),
  email: z.email().max(enquiryLimits.emailMax),
  phone: z.string().trim().max(enquiryLimits.phoneMax),
  interest: z.enum(['invest', 'owner', 'developer', 'nri', 'other']),
  message: z.string().trim().min(enquiryLimits.messageMin).max(enquiryLimits.messageMax),
  consent: z.literal('on'),
});

/**
 * Maps a submitted enquiry form to a lead row.
 * @param formData - The submitted form.
 * @returns The lead to save, or undefined when a field is missing or invalid.
 */
export const parseEnquiry = (formData: FormData): typeof leadSchema.$inferInsert | undefined => {
  const parsed = enquirySchema.safeParse(Object.fromEntries(formData));

  if (!parsed.success) {
    return undefined;
  }

  const { locale, name, email, phone, interest, message } = parsed.data;

  return { locale, name, email, phone: phone || null, interest, summary: message };
};
