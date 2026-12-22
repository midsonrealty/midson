import { useTranslations } from 'next-intl';
import { ArrowIcon } from '@/components/ArrowIcon';
import { setLeadStatus } from '@/libs/StaffActions';
import { buttonClass } from '@/utils/ButtonClass';
import { emailHref } from '@/utils/ContactLinks';
import type { LeadStatus } from '@/utils/LeadStatus';

const StatusButton = (props: {
  id: number;
  status: LeadStatus;
  className: string;
  children: React.ReactNode;
}) => (
  <form action={setLeadStatus}>
    <input type="hidden" name="id" value={props.id} />
    <input type="hidden" name="status" value={props.status} />
    <button type="submit" className={`cursor-pointer ${props.className}`}>
      {props.children}
    </button>
  </form>
);

/**
 * Lets staff reply to a lead and keep track of whether they did.
 * @param props - The lead's id, email and status.
 * @returns The actions.
 */
export const LeadActions = (props: { id: number; email: string | null; status: LeadStatus }) => {
  const t = useTranslations('LeadsPage');
  const replyHref = props.email ? emailHref(props.email) : undefined;

  return (
    <div className="mt-7 flex flex-wrap items-center gap-3">
      {replyHref && (
        <a href={replyHref} className={buttonClass('solid')}>
          {t('reply_link')}
          <ArrowIcon className="size-5" />
        </a>
      )}
      {props.status === 'new' ? (
        <StatusButton id={props.id} status="contacted" className={buttonClass()}>
          {t('mark_contacted_button')}
        </StatusButton>
      ) : (
        <StatusButton id={props.id} status="new" className={buttonClass()}>
          {props.status === 'closed' ? t('reopen_button') : t('mark_new_button')}
        </StatusButton>
      )}
      {props.status !== 'closed' && (
        <StatusButton
          id={props.id}
          status="closed"
          className="h-12 px-2 text-label text-ink-muted transition-colors duration-300 ease-settle hover:text-ink"
        >
          {t('close_button')}
        </StatusButton>
      )}
    </div>
  );
};
