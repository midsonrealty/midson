import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { ArrowLink } from '@/components/ArrowLink';
import { Logo } from '@/components/Logo';
import { SectionHeading } from './SectionHeading';

export const GroupSection = () => {
  const t = useTranslations('IndexPage');

  return (
    <section
      id="group"
      data-theme="stone"
      aria-labelledby="group-title"
      className="grid bg-ground text-ink md:min-h-160 md:grid-cols-[1.05fr_0.95fr]"
    >
      <div className="relative h-88 overflow-hidden md:h-auto">
        <Image
          data-motion="drift"
          src="/assets/images/commercial-campus.webp"
          alt={t('group_image_alt')}
          fill
          sizes="(min-width: 768px) max(55vw, 1140px), 100vw"
          className="object-cover saturate-82"
        />
        <div className="absolute inset-0 bg-linear-to-b from-transparent from-70% to-ground md:bg-linear-to-r" />
      </div>
      <div className="flex flex-col justify-center px-6 py-16 md:px-12 md:py-24 xl:px-24">
        <SectionHeading
          id="group-title"
          eyebrow={t('group_eyebrow')}
          title={t('group_title')}
          description={t('group_description')}
        />
        <div data-motion="rise" className="mt-8">
          <Logo className="h-12 w-auto" />
        </div>
        <div data-motion="rise" className="mt-8">
          <ArrowLink href="#contact">{t('group_cta')}</ArrowLink>
        </div>
      </div>
    </section>
  );
};
