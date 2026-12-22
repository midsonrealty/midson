import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { Facts } from '@/components/dashboard/Facts';
import { LeadActions } from '@/components/dashboard/LeadActions';
import { LeadContact } from '@/components/dashboard/LeadContact';
import { RecordLayout } from '@/components/dashboard/RecordLayout';
import { RecordList } from '@/components/dashboard/RecordList';
import { StatStrip } from '@/components/dashboard/StatStrip';
import { StatusMark } from '@/components/dashboard/StatusMark';
import { Link } from '@/libs/I18nNavigation';
import { getLeadLabels } from '@/libs/LeadLabels';
import {
  countLeads,
  findLead,
  leadLimit,
  listEnquiries,
  readRecentLeads,
} from '@/libs/LeadQueries';
import { requireStaff } from '@/libs/Staff';
import { buttonClass } from '@/utils/ButtonClass';
import { dashboardHref, parseDashboardParams } from '@/utils/DashboardParams';
import { callOutcome, promptReplyShare } from '@/utils/LeadStats';
import { leadStatuses } from '@/utils/LeadStatus';

const path = '/dashboard/leads';

export default async function LeadsPage(props: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  await requireStaff();

  const t = await getTranslations('LeadsPage');
  const format = await getFormatter();
  const labels = await getLeadLabels();
  const { lead: pickedId, status, search } = parseDashboardParams(await props.searchParams);

  const [enquiries, totals, recent, picked] = await Promise.all([
    listEnquiries({ status, search }),
    countLeads(),
    readRecentLeads(),
    pickedId ? findLead(pickedId) : undefined,
  ]);
  // A lead stays open after its new status takes it out of the filtered list.
  const open = picked && !picked.callId ? picked : enquiries[0];
  const replyShare = promptReplyShare(recent.enquiries);
  const filters = [
    {
      status: undefined,
      label: t('filter_all'),
      total: totals.new + totals.contacted + totals.closed,
    },
    ...leadStatuses.map((item) => ({
      status: item,
      label: labels.statuses[item],
      total: totals[item],
    })),
  ];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-eyebrow text-ink-muted uppercase">{t('eyebrow')}</p>
          <h1 className="mt-2 font-display text-display-lg">{t('page_title')}</h1>
        </div>
        <div className="flex w-full flex-wrap gap-3 sm:w-auto">
          <search className="flex-1">
            <form>
              {status && <input type="hidden" name="status" value={status} />}
              <input
                type="search"
                name="search"
                defaultValue={search}
                aria-label={t('search_label')}
                placeholder={t('search_label')}
                className="h-12 w-full min-w-56 rounded-full border border-line-strong bg-transparent px-5 text-body text-ink scheme-dark placeholder:text-ink-muted sm:w-72"
              />
            </form>
          </search>
          <a href={`/api/leads/export?locale=${locale}`} download className={buttonClass()}>
            {t('export_link')}
          </a>
        </div>
      </div>

      <StatStrip
        stats={[
          { label: t('stat_week'), value: format.number(recent.enquiriesThisWeek) },
          { label: t('stat_waiting'), value: format.number(totals.new) },
          {
            label: t('stat_prompt'),
            value:
              replyShare === undefined
                ? '–'
                : format.number(replyShare, { style: 'percent', maximumFractionDigits: 0 }),
          },
          {
            label: t('stat_calls'),
            value: format.number(
              recent.calls.filter((call) => callOutcome(call) === 'captured').length,
            ),
          },
        ]}
      />

      <RecordLayout
        isPicked={Boolean(pickedId && open)}
        listHref={dashboardHref(path, { status, search })}
        list={
          <>
            <nav aria-label={t('filter_label')} className="mb-5 flex flex-wrap gap-2">
              {filters.map((filter) => (
                <Link
                  key={filter.label}
                  href={dashboardHref(path, { status: filter.status, search })}
                  aria-current={filter.status === status ? 'true' : undefined}
                  className="inline-flex h-9 items-center gap-2 rounded-full border border-line-strong px-4 text-body-sm transition-colors duration-300 ease-settle hover:border-ink aria-[current=true]:border-inverse aria-[current=true]:bg-inverse aria-[current=true]:text-on-inverse"
                >
                  {filter.label}
                  <span className="text-caption">{filter.total}</span>
                </Link>
              ))}
            </nav>
            {enquiries.length === 0 ? (
              <p className="text-ink-muted">
                {status || search ? t('no_match') : t('empty_state')}
              </p>
            ) : (
              <RecordList
                openId={open?.id}
                rows={enquiries.map((lead) => ({
                  id: lead.id,
                  href: dashboardHref(path, { status, search, lead: lead.id }),
                  title: lead.name ?? t('unknown_name'),
                  subtitle: labels.interest(lead.interest) ?? '',
                  received: labels.shortDate(lead.createdAt),
                  status: (
                    <StatusMark tone={lead.status}>{labels.statuses[lead.status]}</StatusMark>
                  ),
                }))}
              />
            )}
            {enquiries.length === leadLimit && (
              <p className="mt-4 text-caption text-ink-muted">
                {t('latest_note', { limit: leadLimit })}
              </p>
            )}
          </>
        }
        detail={
          open && (
            <>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <p className="text-caption text-ink-muted">
                  {t('received_note', { date: labels.fullDate(open.createdAt) })}
                </p>
                <StatusMark tone={open.status}>{labels.statuses[open.status]}</StatusMark>
              </div>
              <h2 className="mt-2 font-display text-display-md wrap-anywhere">
                {open.name ?? t('unknown_name')}
              </h2>
              <LeadContact email={open.email} phone={open.phone} />
              <div className="mt-6 border-y border-line py-5">
                <Facts
                  facts={[
                    { label: t('interest_label'), value: labels.interest(open.interest) },
                    { label: t('language_label'), value: labels.language(open.locale) },
                  ]}
                />
              </div>
              <h3 className="mt-6 text-caption text-ink-muted">{t('message_title')}</h3>
              <p className="mt-2 text-body-lg wrap-anywhere whitespace-pre-line">{open.summary}</p>
              <LeadActions id={open.id} email={open.email} status={open.status} />
            </>
          )
        }
      />
    </>
  );
}
