import { getTranslations, setRequestLocale } from 'next-intl/server';
import { DashboardNav } from '@/components/dashboard/DashboardNav';
import { LocaleSwitcher } from '@/components/LocaleSwitcher';
import { Logo } from '@/components/Logo';
import { Link } from '@/libs/I18nNavigation';
import { countLeads } from '@/libs/LeadQueries';
import { requireStaff } from '@/libs/Staff';
import { signOut } from '@/libs/StaffActions';
import { AppConfig } from '@/utils/AppConfig';

export default async function StaffLayout(props: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  await requireStaff();

  const t = await getTranslations('DashboardLayout');
  const totals = await countLeads();

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)]">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-6 px-6 pt-5 lg:sticky lg:top-0 lg:h-svh lg:flex-col lg:flex-nowrap lg:items-stretch lg:justify-start lg:border-r lg:border-line lg:px-4 lg:py-6">
        <Link href="/" aria-label={AppConfig.name} className="lg:px-4">
          <Logo className="h-10 w-auto lg:h-12" />
        </Link>
        <DashboardNav
          enquiries={totals.new + totals.contacted + totals.closed}
          calls={totals.calls}
        />
        <div className="flex items-center gap-3 lg:mt-auto lg:justify-between lg:border-t lg:border-line lg:px-4 lg:pt-4">
          <form action={signOut}>
            <button
              type="submit"
              className="h-11 cursor-pointer text-body-sm text-ink-muted transition-colors duration-300 ease-settle hover:text-ink"
            >
              {t('sign_out_button')}
            </button>
          </form>
          <LocaleSwitcher />
        </div>
      </header>
      <main className="min-w-0 px-6 py-8 lg:px-10">{props.children}</main>
    </div>
  );
}
