import { desc } from 'drizzle-orm';
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { getDb } from '@/libs/DB';
import { isCurrentUserStaff } from '@/libs/Staff';
import { leadSchema } from '@/models/Schema';
import { emailHref, phoneHref } from '@/utils/ContactLinks';

const leadLimit = 100;

// Intl rejects `timeZoneName` beside `dateStyle`/`timeStyle`, so the medium date and short time are spelled out.
const receivedFormat = {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZoneName: 'short',
} as const;

const contactLink = (value: string | null, href: string | undefined) =>
  value && href ? (
    <a className="text-accent underline" href={href}>
      {value}
    </a>
  ) : (
    value
  );

export default async function LeadsPage(props: { params: Promise<{ locale: string }> }) {
  const { locale } = await props.params;
  setRequestLocale(locale);

  if (!(await isCurrentUserStaff())) {
    notFound();
  }

  const t = await getTranslations('LeadsPage');
  const format = await getFormatter();
  const leads = await getDb()
    .select()
    .from(leadSchema)
    .orderBy(desc(leadSchema.createdAt))
    .limit(leadLimit);

  const interestLabels: Record<string, string> = {
    buy: t('interest_buy'),
    sell: t('interest_sell'),
    invest: t('interest_invest'),
    owner: t('interest_owner'),
    developer: t('interest_developer'),
    nri: t('interest_nri'),
    other: t('interest_other'),
  };
  const languageLabels: Record<string, string> = {
    en: t('language_en'),
    fr: t('language_fr'),
  };

  return (
    <div>
      <h1 className="font-display text-display-md">{t('page_title')}</h1>
      {leads.length === leadLimit && (
        <p className="mt-2 text-body-sm text-ink-muted">{t('latest_note')}</p>
      )}

      {leads.length === 0 ? (
        <p className="mt-6">{t('empty_state')}</p>
      ) : (
        <ul className="mt-6 grid gap-4">
          {leads.map((lead) => {
            const rows = [
              {
                label: t('phone_label'),
                value: contactLink(lead.phone, lead.phone ? phoneHref(lead.phone) : undefined),
              },
              {
                label: t('email_label'),
                value: contactLink(lead.email, lead.email ? emailHref(lead.email) : undefined),
              },
              {
                label: t('interest_label'),
                value: lead.interest && (interestLabels[lead.interest] ?? lead.interest),
              },
              { label: t('area_label'), value: lead.area },
              { label: t('budget_label'), value: lead.budget },
              { label: t('timeline_label'), value: lead.timeline },
              { label: t('summary_label'), value: lead.summary },
            ];
            const details = [
              {
                label: t('language_label'),
                value: lead.locale && (languageLabels[lead.locale] ?? lead.locale),
              },
              { label: t('ended_reason_label'), value: lead.endedReason },
              {
                label: t('call_id_label'),
                value: lead.callId && <span className="font-mono break-all">{lead.callId}</span>,
              },
            ];

            return (
              <li key={lead.id} className="rounded-md border border-line bg-surface p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-display-sm wrap-break-word">
                    {lead.name ?? t('unknown_name')}
                  </h2>
                  <time
                    className="text-body-sm text-ink-muted"
                    dateTime={lead.createdAt.toISOString()}
                  >
                    {format.dateTime(lead.createdAt, receivedFormat)}
                  </time>
                </div>
                <dl className="mt-3 grid gap-2">
                  {rows.map((row) =>
                    row.value ? (
                      <div key={row.label}>
                        <dt className="text-body-sm text-ink-muted">{row.label}</dt>
                        <dd className="wrap-break-word">{row.value}</dd>
                      </div>
                    ) : null,
                  )}
                </dl>
                <dl className="mt-3 grid gap-1 border-t border-line pt-3 text-body-sm text-ink-muted">
                  {details.map((row) =>
                    row.value ? (
                      <div key={row.label} className="flex flex-wrap gap-x-2">
                        <dt className="font-medium">{row.label}</dt>
                        <dd className="min-w-0">{row.value}</dd>
                      </div>
                    ) : null,
                  )}
                </dl>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
