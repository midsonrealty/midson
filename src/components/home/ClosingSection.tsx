import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { ButtonLink } from '@/components/ButtonLink';
import { VoiceCallButton } from '@/components/VoiceCallButton';
import { SectionHeading } from './SectionHeading';

// The enquiry form sits in the hero, so the page closes by sending visitors back to it.
export const ClosingSection = () => {
  const t = useTranslations('IndexPage');

  return (
    <section
      data-theme="dusk"
      aria-labelledby="contact-title"
      className="relative isolate overflow-hidden bg-ground px-6 pt-24 pb-16 text-ink md:px-12 md:pt-40 md:pb-24 xl:px-24"
    >
      <div className="absolute inset-0 -z-10">
        <Image
          data-motion="drift"
          src="/assets/images/closing-lobby.webp"
          alt=""
          fill
          sizes="(min-width: 1024px) 100vw, 180vh"
          className="object-cover object-[70%_50%] lg:object-center"
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-graphite via-scrim via-45% to-scrim" />

      <div className="mx-auto grid max-w-320 items-end gap-8 lg:grid-cols-[1fr_auto]">
        <div>
          <SectionHeading
            id="contact-title"
            eyebrow={t('contact_eyebrow')}
            title={t('contact_title')}
            description={t('contact_description')}
          />
          <p data-motion="rise" className="mt-8 text-caption text-ink-muted">
            {t('contact_audience')}
          </p>
        </div>
        <div data-motion="rise" className="flex flex-wrap gap-3">
          <ButtonLink href="#contact" variant="solid">
            {t('contact_cta')}
          </ButtonLink>
          <VoiceCallButton variant="button" />
        </div>
      </div>
    </section>
  );
};
