import { useTranslations } from 'next-intl';
import { ArrowIcon } from '@/components/ArrowIcon';
import { Link } from '@/libs/I18nNavigation';

/**
 * Places a list beside the lead that is open.
 * On small screens the details cover the list once a lead is picked, so going back keeps its place.
 * @param props - The list, the details and where the list lives.
 * @param props.isPicked - Whether the visitor picked the lead, false for the one opened by default.
 * @returns The two columns.
 */
export const RecordLayout = (props: {
  list: React.ReactNode;
  detail: React.ReactNode;
  listHref: string;
  isPicked: boolean;
}) => {
  const t = useTranslations('LeadsPage');

  return (
    <div className="mt-7 grid items-start gap-8 xl:grid-cols-2">
      <div className={`min-w-0 ${props.isPicked ? 'max-xl:invisible' : ''}`}>{props.list}</div>
      {props.detail && (
        <div
          className={`min-w-0 xl:sticky xl:top-8 ${props.isPicked ? 'max-xl:fixed max-xl:inset-0 max-xl:z-10 max-xl:overflow-y-auto max-xl:overscroll-contain max-xl:bg-ground max-xl:px-6 max-xl:py-5' : 'max-xl:hidden'}`}
        >
          <Link
            href={props.listHref}
            scroll={false}
            className="mb-4 inline-flex h-11 items-center gap-2 text-body-sm text-ink-muted xl:hidden"
          >
            <ArrowIcon className="size-4 rotate-180" />
            {t('back_link')}
          </Link>
          <article className="rounded-lg bg-surface p-6 shadow-lift lg:p-8 xl:max-h-[calc(100svh-4rem)] xl:overflow-y-auto">
            {props.detail}
          </article>
        </div>
      )}
    </div>
  );
};
