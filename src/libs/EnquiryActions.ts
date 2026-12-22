'use server';

import { after } from 'next/server';
import { leadSchema } from '@/models/Schema';
import { parseEnquiry } from '@/utils/Enquiry';
import { getDb } from './DB';
import { notifyStaffOfLead } from './LeadNotifier';

/**
 * Saves an enquiry from the website as a lead, then emails staff once the visitor has a reply.
 * A filled honeypot is reported as saved, so bots learn nothing.
 * @param formData - The submitted enquiry form.
 * @returns Whether the enquiry was saved or a field is invalid.
 */
export const saveEnquiry = async (formData: FormData) => {
  if (formData.get('website')) {
    return 'saved';
  }

  const lead = parseEnquiry(formData);

  if (!lead) {
    return 'invalid';
  }

  await getDb().insert(leadSchema).values(lead);
  after(async () => {
    await notifyStaffOfLead(lead);
  });

  return 'saved';
};
