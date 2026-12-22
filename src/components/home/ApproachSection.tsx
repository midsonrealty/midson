import { useTranslations } from 'next-intl';
import { ButtonLink } from '@/components/ButtonLink';
import { HomeSection } from './HomeSection';
import { SectionHeading } from './SectionHeading';

export const ApproachSection = () => {
  const t = useTranslations('IndexPage');

  return (
    <HomeSection id="approach-intro" labelledBy="approach-title" theme="stone">
      <SectionHeading
        id="approach-title"
        eyebrow={t('approach_eyebrow')}
        title={t('approach_title')}
        description={t('approach_description')}
      />
      <div data-motion="rise" className="mt-8">
        <ButtonLink href="#process">{t('approach_cta')}</ButtonLink>
      </div>
    </HomeSection>
  );
};
