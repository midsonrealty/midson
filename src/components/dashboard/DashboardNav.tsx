'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/libs/I18nNavigation';

/**
 * Moves between the dashboard's lists: a switch on small screens, a sidebar menu on large ones.
 * @param props - How many enquiries and calls there are.
 * @returns The navigation.
 */
export const DashboardNav = (props: { enquiries: number; calls: number }) => {
  const t = useTranslations('DashboardLayout');
  const pathname = usePathname();

  const links = [
    { href: '/dashboard/leads', label: t('enquiries_link'), total: props.enquiries },
    { href: '/dashboard/calls', label: t('calls_link'), total: props.calls },
  ];

  return (
    <nav aria-label={t('nav_label')} className="order-last w-full lg:order-none lg:mt-4">
      <p className="hidden px-4 pb-3 text-eyebrow text-ink-muted uppercase lg:block">
        {t('nav_label')}
      </p>
      <ul className="grid grid-cols-2 gap-1 rounded-full border border-line-strong p-1 lg:grid-cols-1 lg:rounded-none lg:border-0 lg:p-0">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={pathname === link.href ? 'page' : undefined}
              className="flex h-10 items-center justify-center gap-2 rounded-full text-body-sm text-ink-muted transition-colors duration-300 ease-settle hover:text-ink aria-[current=page]:bg-inverse aria-[current=page]:text-on-inverse lg:h-12 lg:justify-between lg:rounded-sm lg:px-4 lg:text-body lg:aria-[current=page]:bg-surface-raised lg:aria-[current=page]:text-ink"
            >
              {link.label}
              <span className="text-caption">{link.total}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
};
