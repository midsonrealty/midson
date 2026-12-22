import { SignOutButton } from '@clerk/nextjs';
import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { LocaleSwitcher } from '@/components/LocaleSwitcher';
import { NavLink } from '@/components/NavLink';
import { isCurrentUserStaff } from '@/libs/Staff';
import { BaseTemplate } from '@/templates/BaseTemplate';

type DashboardLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export async function generateMetadata(props: DashboardLayoutProps): Promise<Metadata> {
  const { locale } = await props.params;
  const t = await getTranslations({
    locale,
    namespace: 'DashboardLayout',
  });

  return {
    title: t('meta_title'),
    description: t('meta_description'),
  };
}

export default async function DashboardLayout(props: DashboardLayoutProps) {
  const { locale } = await props.params;
  setRequestLocale(locale);
  const t = await getTranslations({
    locale,
    namespace: 'DashboardLayout',
  });

  const isStaff = await isCurrentUserStaff();

  return (
    <BaseTemplate
      leftNav={
        <>
          <NavLink href="/dashboard/">{t('dashboard_link')}</NavLink>
          <NavLink href="/dashboard/user-profile/">{t('user_profile_link')}</NavLink>
          {isStaff && <NavLink href="/dashboard/leads/">{t('leads_link')}</NavLink>}
        </>
      }
      rightNav={
        <>
          <li>
            <SignOutButton>
              <button
                className="block w-full py-3 text-left text-body text-ink transition-colors duration-300 ease-settle hover:text-ink-muted"
                type="button"
              >
                {t('sign_out')}
              </button>
            </SignOutButton>
          </li>

          <li className="py-3">
            <LocaleSwitcher />
          </li>
        </>
      }
    >
      <div className="px-6 py-12 md:px-12 xl:px-24">{props.children}</div>
    </BaseTemplate>
  );
}
