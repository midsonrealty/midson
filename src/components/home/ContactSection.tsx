import { useTranslations } from 'next-intl';
import { EnquiryForm } from './EnquiryForm';
import { HomeSection } from './HomeSection';
import { SectionHeading } from './SectionHeading';

export const ContactSection = () => {
  const t = useTranslations('IndexPage');

  return (
    <HomeSection id="contact" labelledBy="contact-title" theme="dusk">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-x-[8vw]">
        <div>
          <SectionHeading
            id="contact-title"
            eyebrow={t('contact_eyebrow')}
            title={t('contact_title')}
            description={t('contact_description')}
          />
          <p className="mt-8 text-caption text-ink-muted">{t('contact_audience')}</p>
        </div>
        <div data-motion="rise">
          <EnquiryForm />
        </div>
      </div>
    </HomeSection>
  );
};
