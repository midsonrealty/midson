import { hasLocale } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import type { NextRequest } from 'next/server';
import { routing } from '@/libs/I18nRouting';
import { listEnquiries } from '@/libs/LeadQueries';
import { isCurrentUserStaff } from '@/libs/Staff';
import { buildCsv } from '@/utils/Csv';

const exportLimit = 5000;

/**
 * Downloads the website enquiries as a CSV file, for staff only.
 * @param request - The request, its `locale` param sets the language of the headings.
 * @returns The file, or a 401 for anyone who is not signed in.
 */
export const GET = async (request: NextRequest) => {
  if (!(await isCurrentUserStaff())) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const requested = request.nextUrl.searchParams.get('locale');
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const t = await getTranslations({ locale, namespace: 'LeadsPage' });
  const enquiries = await listEnquiries({ limit: exportLimit });

  const csv = buildCsv([
    [
      t('received_label'),
      t('name_label'),
      t('email_label'),
      t('phone_label'),
      t('interest_label'),
      t('language_label'),
      t('status_label'),
      t('message_title'),
    ],
    ...enquiries.map((lead) => [
      lead.createdAt.toISOString(),
      lead.name,
      lead.email,
      lead.phone,
      lead.interest,
      lead.locale,
      lead.status,
      lead.summary,
    ]),
  ]);

  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="midson-enquiries.csv"',
      'Cache-Control': 'no-store',
    },
  });
};
