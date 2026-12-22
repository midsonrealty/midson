import { useTranslations } from 'next-intl';
import { HomeSection } from './HomeSection';
import { MarketsExplorer } from './MarketsExplorer';
import { SectionHeading } from './SectionHeading';

export const MarketsSection = () => {
  const t = useTranslations('IndexPage');

  const markets = [
    {
      name: t('market_delhi'),
      image: '/assets/images/delhi-district.webp',
      imageAlt: t('market_delhi_image_alt'),
    },
    {
      name: t('market_uttarakhand'),
      image: '/assets/images/uttarakhand-residence.webp',
      imageAlt: t('market_uttarakhand_image_alt'),
    },
    {
      name: t('market_goa'),
      image: '/assets/images/goa-residence.webp',
      imageAlt: t('market_goa_image_alt'),
    },
  ];

  return (
    <HomeSection id="markets" labelledBy="markets-title" theme="stone">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-x-[8vw] lg:gap-y-12">
        <SectionHeading
          id="markets-title"
          eyebrow={t('markets_eyebrow')}
          title={t('markets_title')}
          description={t('markets_description')}
        />
        <MarketsExplorer markets={markets} />
      </div>
    </HomeSection>
  );
};
