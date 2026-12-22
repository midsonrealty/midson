import { useTranslations } from 'next-intl';
import { Logo } from '@/components/Logo';
import { NavMenu } from '@/components/NavMenu';
import { Link } from '@/libs/I18nNavigation';
import { AppConfig } from '@/utils/AppConfig';

export const BaseTemplate = (props: {
  leftNav: React.ReactNode;
  rightNav?: React.ReactNode;
  /** Links and the action shown next to the logo on large screens, the menu holds every link. */
  inlineNav?: React.ReactNode;
  action?: React.ReactNode;
  footerIntro?: React.ReactNode;
  hasFloatingAction?: boolean;
  children: React.ReactNode;
}) => {
  const t = useTranslations('BaseTemplate');

  return (
    <div className="flex min-h-dvh flex-col bg-ground text-body text-ink">
      <header className="relative z-10 flex items-center justify-between px-6 pt-6 md:px-12 xl:px-24">
        <Link
          href="/"
          aria-label={AppConfig.name}
          className="rounded-sm focus-visible:outline-offset-4"
        >
          <Logo className="h-10 w-auto" />
        </Link>

        {props.inlineNav && (
          <nav aria-label={t('section_navigation_label')} className="hidden lg:block">
            <ul className="flex items-center gap-10">{props.inlineNav}</ul>
          </nav>
        )}

        <div className="flex items-center gap-4">
          <div className="hidden lg:block">{props.action}</div>
          <NavMenu
            mainLabel={t('main_navigation_label')}
            openLabel={t('open_menu_label')}
            closeLabel={t('close_menu_label')}
            leftNav={props.leftNav}
            rightNav={props.rightNav}
          />
        </div>
      </header>

      <main className="flex flex-1 flex-col">{props.children}</main>

      <footer
        className={`border-t border-line px-6 pt-8 text-body-sm text-ink-muted md:px-12 xl:px-24 ${props.hasFloatingAction ? 'pb-20 sm:pb-8' : 'pb-8'}`}
      >
        {props.footerIntro}
        <p>
          {t('footer_text', {
            year: new Date().getFullYear(),
            name: AppConfig.name,
          })}
        </p>
      </footer>
    </div>
  );
};
