import { getTranslations } from 'next-intl/server';
import type { leadSchema } from '@/models/Schema';
import { AppConfig } from '@/utils/AppConfig';
import { buildLeadEmail } from '@/utils/LeadEmail';
import { Env } from './Env';
import { logger } from './Logger';

// The domain must be verified in Resend.
const sender = `${AppConfig.name} <leads@midsonrealty.com>`;
const interests = ['buy', 'sell', 'invest', 'owner', 'developer', 'nri', 'other'] as const;

/**
 * Emails staff about a new lead through Resend.
 * Does nothing until the API key and the recipient are set. A rejected email is
 * logged without the details of the lead, which is already saved in the database.
 * @param lead - The saved lead.
 */
export const notifyStaffOfLead = async (lead: typeof leadSchema.$inferInsert) => {
  if (!Env.RESEND_API_KEY || !Env.LEADS_NOTIFY_EMAIL) {
    return;
  }

  const t = await getTranslations({
    locale: AppConfig.i18n.defaultLocale,
    namespace: 'LeadsPage',
  });
  const name = lead.name ?? t('unknown_name');
  const interest = interests.find((value) => value === lead.interest);

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${Env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      // Resend rejects requests without a user agent.
      'User-Agent': 'midson-website',
    },
    body: JSON.stringify({
      from: sender,
      to: Env.LEADS_NOTIFY_EMAIL,
      ...buildLeadEmail({
        subject: t('alert_subject', { name }),
        rows: [
          { label: t('name_label'), value: name },
          { label: t('phone_label'), value: lead.phone },
          { label: t('email_label'), value: lead.email },
          {
            label: t('interest_label'),
            value: interest ? t(`interest_${interest}`) : lead.interest,
          },
          { label: t('area_label'), value: lead.area },
          { label: t('budget_label'), value: lead.budget },
          { label: t('timeline_label'), value: lead.timeline },
          { label: t('language_label'), value: lead.locale },
          { label: t('summary_label'), value: lead.summary },
        ],
        replyTo: lead.email,
      }),
    }),
  });

  if (!response.ok) {
    logger.error('Resend rejected the lead alert with status {status}', {
      status: response.status,
    });
  }
};
