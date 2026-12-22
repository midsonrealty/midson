import { getTranslations, setRequestLocale } from 'next-intl/server';
import Image from 'next/image';
import { SignInForm } from '@/components/dashboard/SignInForm';
import { Logo } from '@/components/Logo';
import { Link, redirect } from '@/libs/I18nNavigation';
import { isCurrentUserStaff } from '@/libs/Staff';
import { AppConfig } from '@/utils/AppConfig';

export default async function SignInPage(props: { params: Promise<{ locale: string }> }) {
  const { locale } = await props.params;
  setRequestLocale(locale);

  if (await isCurrentUserStaff()) {
    redirect({ href: '/dashboard/leads', locale });
  }

  const t = await getTranslations('SignInPage');

  return (
    <main className="relative isolate flex min-h-svh flex-col justify-between gap-12 overflow-hidden p-6 md:px-12 md:pb-12 xl:px-24 xl:pb-18">
      <Image
        src="/assets/images/closing-lobby.webp"
        alt=""
        fill
        preload
        sizes="100vw"
        className="-z-10 object-cover"
      />
      <div
        className="absolute inset-0 -z-10 bg-linear-to-t from-ground via-scrim to-scrim"
        aria-hidden="true"
      />
      <Link href="/" aria-label={AppConfig.name} className="self-start">
        <Logo className="h-12 w-auto" />
      </Link>
      <div className="flex items-end justify-between gap-16">
        <div className="w-full max-w-md rounded-lg border border-glass-line bg-scrim/80 p-6 shadow-glass backdrop-blur-glass sm:p-10">
          <p className="text-eyebrow uppercase">{t('eyebrow')}</p>
          <h1 className="mt-4 font-display text-display-lg">{t('page_title')}</h1>
          <p className="mt-4">{t('intro')}</p>
          <SignInForm />
          <p className="mt-5 text-caption text-ink-muted">{t('lock_note')}</p>
        </div>
        <p className="hidden text-right font-display text-display-sm whitespace-pre-line lg:block">
          {t('tagline')}
        </p>
      </div>
    </main>
  );
}
