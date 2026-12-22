import { useTranslations } from 'next-intl';
import { Link } from '@/libs/I18nNavigation';
import { ArrowIcon } from './ArrowIcon';
import { Logo } from './Logo';

export const FooterIntro = () => {
  const t = useTranslations('FooterIntro');

  return (
    <div className="mb-8 flex flex-col items-start gap-8 border-b border-line pb-12 text-ink md:flex-row md:items-center md:justify-between">
      <Logo className="h-12 w-auto" />
      <p className="font-display text-display-sm whitespace-pre-line text-ink-muted">
        {t('tagline')}
      </p>
      <Link
        href="/#contact"
        className="flex items-center gap-3 border-b border-line-strong py-3 text-label transition-colors duration-300 ease-settle hover:text-ink-muted"
      >
        {t('contact_link')}
        <ArrowIcon direction="up-right" className="size-5 text-accent" />
      </Link>
    </div>
  );
};
