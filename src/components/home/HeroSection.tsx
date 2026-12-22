import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { ArrowLink } from '@/components/ArrowLink';
import { TitleLines } from './TitleLines';

// The negative margin slides the photograph under the 68px site header.
export const HeroSection = () => {
  const t = useTranslations('IndexPage');

  return (
    <section
      aria-labelledby="hero-title"
      data-motion="hero"
      className="relative isolate -mt-17 flex min-h-svh items-end overflow-hidden bg-graphite px-6 pt-32 pb-10 text-ink md:min-h-[max(45rem,100svh)] md:px-12 md:pb-13 xl:px-24"
    >
      <div data-motion="hero-drift" className="absolute inset-0 -z-10">
        <Image
          data-motion="hero-image"
          src="/assets/images/hero-architecture.webp"
          alt={t('hero_image_alt')}
          fill
          preload
          sizes="100vw"
          className="object-cover object-[center_44%]"
        />
      </div>
      <div className="absolute inset-x-0 top-0 -z-10 h-45 bg-linear-to-b from-scrim to-transparent" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-9/10 bg-linear-to-t from-graphite via-graphite/90 via-38% to-transparent" />

      <div data-motion="hero-copy" className="motion-safe:not-noscript:opacity-0">
        <p className="text-eyebrow whitespace-pre-line uppercase">{t('hero_eyebrow')}</p>
        <h1 id="hero-title" className="mt-6 font-display text-display-lg lg:text-display-xl">
          <TitleLines text={t('hero_title')} />
        </h1>
        <p className="mt-6 max-w-sm text-body-lg">{t('hero_description')}</p>
        <div className="mt-8">
          <ArrowLink href="#approach" direction="up-right">
            {t('hero_cta')}
          </ArrowLink>
        </div>
      </div>

      <svg
        className="absolute right-6 bottom-24 hidden h-14 w-3 sm:block md:right-12 xl:right-24"
        viewBox="0 0 12 56"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path data-motion="hero-cue" d="M6 1v54M2 51l4 4 4-4" />
      </svg>
    </section>
  );
};
