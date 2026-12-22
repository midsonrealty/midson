import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server';
import { Facts } from '@/components/dashboard/Facts';
import { LeadActions } from '@/components/dashboard/LeadActions';
import { LeadContact } from '@/components/dashboard/LeadContact';
import { RecordingPlayer } from '@/components/dashboard/RecordingPlayer';
import { RecordLayout } from '@/components/dashboard/RecordLayout';
import { RecordList } from '@/components/dashboard/RecordList';
import { StatStrip } from '@/components/dashboard/StatStrip';
import { StatusMark } from '@/components/dashboard/StatusMark';
import { TestCall } from '@/components/dashboard/TestCall';
import { Transcript } from '@/components/dashboard/Transcript';
import { Env } from '@/libs/Env';
import { getLeadLabels } from '@/libs/LeadLabels';
import { findLead, leadLimit, listCalls, readRecentLeads } from '@/libs/LeadQueries';
import { requireStaff } from '@/libs/Staff';
import { dashboardHref, parseDashboardParams } from '@/utils/DashboardParams';
import { callOutcome, callSeconds } from '@/utils/LeadStats';

const path = '/dashboard/calls';

export default async function CallsPage(props: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  await requireStaff();

  const t = await getTranslations('CallsPage');
  const leadsT = await getTranslations('LeadsPage');
  const format = await getFormatter();
  const labels = await getLeadLabels();
  const { lead: pickedId } = parseDashboardParams(await props.searchParams);

  const [calls, recent, picked] = await Promise.all([
    listCalls(),
    readRecentLeads(),
    pickedId ? findLead(pickedId) : undefined,
  ]);
  const open = picked?.callId ? picked : calls[0];
  const outcomes = {
    captured: t('outcome_captured'),
    missing: t('outcome_missing'),
    failed: t('outcome_failed'),
  };
  const lengths = recent.calls.map((call) => callSeconds(call)).filter(Boolean);
  const countOutcome = (outcome: keyof typeof outcomes) =>
    format.number(recent.calls.filter((call) => callOutcome(call) === outcome).length);
  const describeCall = (call: (typeof calls)[number]) =>
    [labels.language(call.locale), labels.length(callSeconds(call))].filter(Boolean).join(' · ');

  // Both languages may share one assistant, which then needs no choice.
  const assistants = [
    { label: leadsT('language_en'), id: Env.NEXT_PUBLIC_VAPI_ASSISTANT_ID_EN },
    { label: leadsT('language_hi'), id: Env.NEXT_PUBLIC_VAPI_ASSISTANT_ID_HI },
  ].flatMap((item, index, all) =>
    item.id && all.findIndex((other) => other.id === item.id) === index
      ? [{ label: item.label, id: item.id }]
      : [],
  );

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-eyebrow text-ink-muted uppercase">{t('eyebrow')}</p>
          <h1 className="mt-2 font-display text-display-lg">{t('page_title')}</h1>
        </div>
        {Env.NEXT_PUBLIC_VAPI_PUBLIC_KEY && (
          <TestCall publicKey={Env.NEXT_PUBLIC_VAPI_PUBLIC_KEY} assistants={assistants} />
        )}
      </div>

      <StatStrip
        stats={[
          { label: t('stat_week'), value: format.number(recent.calls.length) },
          { label: t('stat_captured'), value: countOutcome('captured') },
          {
            label: t('stat_length'),
            value:
              lengths.length > 0
                ? labels.length(
                    Math.round(lengths.reduce((sum, item) => sum + item, 0) / lengths.length),
                  )
                : '–',
          },
          { label: t('stat_failed'), value: countOutcome('failed') },
        ]}
      />

      <RecordLayout
        isPicked={Boolean(pickedId && open)}
        listHref={path}
        list={
          <>
            {calls.length === 0 ? (
              <p className="text-ink-muted">{t('empty_state')}</p>
            ) : (
              <RecordList
                openId={open?.id}
                rows={calls.map((call) => ({
                  id: call.id,
                  href: dashboardHref(path, { lead: call.id }),
                  title: call.name ?? t('unknown_caller'),
                  subtitle: describeCall(call),
                  received: labels.shortDate(call.createdAt),
                  status: (
                    <StatusMark tone={callOutcome(call)}>{outcomes[callOutcome(call)]}</StatusMark>
                  ),
                }))}
              />
            )}
            {calls.length === leadLimit && (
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
                  {[labels.fullDate(open.createdAt), describeCall(open)].join(' · ')}
                </p>
                <StatusMark tone={open.status}>{labels.statuses[open.status]}</StatusMark>
              </div>
              <h2 className="mt-2 font-display text-display-md wrap-anywhere">
                {open.name ?? t('unknown_caller')}
              </h2>
              <LeadContact email={open.email} phone={open.phone} />
              {open.recordingUrl ? (
                <RecordingPlayer key={open.id} src={open.recordingUrl} />
              ) : (
                <p className="mt-6 text-body-sm text-ink-muted">{t('no_recording')}</p>
              )}
              <h3 className="mt-6 border-t border-line pt-5 text-label">{t('details_title')}</h3>
              {open.summary && <p className="mt-2 text-body wrap-anywhere">{open.summary}</p>}
              <div className="mt-4">
                <Facts
                  facts={[
                    { label: leadsT('interest_label'), value: labels.interest(open.interest) },
                    { label: leadsT('area_label'), value: open.area },
                    { label: leadsT('budget_label'), value: open.budget },
                    { label: leadsT('timeline_label'), value: open.timeline },
                    { label: leadsT('ended_reason_label'), value: open.endedReason },
                    { label: leadsT('call_id_label'), value: open.callId },
                  ]}
                />
              </div>
              <h3 className="mt-6 border-t border-line pt-5 text-label">{t('transcript_title')}</h3>
              {open.transcript ? (
                <Transcript turns={open.transcript} />
              ) : (
                <p className="mt-2 text-body-sm text-ink-muted">{t('no_transcript')}</p>
              )}
              <LeadActions id={open.id} email={open.email} status={open.status} />
            </>
          )
        }
      />
    </>
  );
}
