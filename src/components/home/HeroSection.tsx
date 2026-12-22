import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { ArrowLink } from '@/components/ArrowLink';
import { VoiceCallButton } from '@/components/VoiceCallButton';
import { EnquiryForm } from './EnquiryForm';
import { TitleLines } from './TitleLines';

// The negative margin slides the photograph under the 68px site header.
export const HeroSection = () => {
  const t = useTranslations('IndexPage');

  return (
    <section
      aria-labelledby="hero-title"
      data-motion="hero"
      className="relative isolate -mt-17 flex min-h-svh flex-col justify-end gap-8 overflow-hidden bg-graphite px-6 pt-24 pb-8 text-ink md:min-h-[max(45rem,100svh)] md:px-12 md:pb-13 lg:flex-row lg:items-end lg:justify-between lg:gap-16 lg:pt-40 xl:px-24"
    >
      <div data-motion="hero-drift" className="absolute inset-0 -z-10">
        <Image
          data-motion="hero-image"
          src="/assets/images/hero-residence.webp"
          alt={t('hero_image_alt')}
          fill
          preload
          sizes="(min-width: 1024px) 100vw, 180vh"
          className="object-cover object-[76%_30%] lg:object-[70%_40%]"
        />
      </div>
      <div className="absolute inset-x-0 top-0 -z-10 h-45 bg-linear-to-b from-scrim to-transparent" />
      {/* Deeper on small screens, where the copy and the form cover most of the photograph. */}
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-graphite via-graphite/90 via-55% to-transparent lg:top-1/4 lg:via-30%" />
      <div className="absolute inset-0 -z-10 hidden bg-linear-to-r from-graphite/80 via-graphite/50 via-34% to-transparent to-62% lg:block" />

      <div data-motion="hero-copy" className="motion-safe:not-noscript:opacity-0">
        <p className="text-eyebrow whitespace-pre-line uppercase">{t('hero_eyebrow')}</p>
        <h1 id="hero-title" className="mt-6 font-display text-display-lg xl:text-display-xl">
          <TitleLines text={t('hero_title')} />
        </h1>
        <p className="mt-6 max-w-sm text-body-lg">{t('hero_description')}</p>
        <div className="mt-8 hidden lg:block">
          <ArrowLink href="#approach" direction="up-right">
            {t('hero_cta')}
          </ArrowLink>
        </div>
      </div>

      <div
        id="contact"
        data-motion="hero-form"
        className="grid scroll-mt-6 gap-3 motion-safe:not-noscript:opacity-0 lg:w-104 lg:shrink-0 xl:w-120"
      >
        <EnquiryForm />
        <VoiceCallButton variant="glass" />
      </div>
    </section>
  );
};
