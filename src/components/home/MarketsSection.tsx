import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { HomeSection } from './HomeSection';
import { SectionHeading } from './SectionHeading';

export const MarketsSection = () => {
  const t = useTranslations('IndexPage');

  const markets = [
    { number: '01', name: t('market_delhi') },
    { number: '02', name: t('market_uttarakhand') },
    { number: '03', name: t('market_goa') },
  ];

  return (
    <HomeSection id="markets" labelledBy="markets-title" theme="stone">
      <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-x-[8vw]">
        <SectionHeading
          id="markets-title"
          eyebrow={t('markets_eyebrow')}
          title={t('markets_title')}
          description={t('markets_description')}
        />
        <div
          data-motion="unveil"
          className="relative aspect-video overflow-hidden rounded-lg lg:aspect-auto lg:min-h-88"
        >
          <Image
            data-motion="drift"
            src="/assets/images/delhi-district.webp"
            alt={t('markets_image_alt')}
            fill
            sizes="(min-width: 1536px) 700px, (min-width: 1024px) 55vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
      <ol className="mt-8 border-b border-line">
        {markets.map((market) => (
          <li key={market.number} data-motion="row" className="relative">
            <span
              data-motion="row-line"
              className="absolute inset-x-0 top-0 h-px origin-left bg-line"
              aria-hidden="true"
            />
            <div data-motion="row-copy" className="flex items-center py-6">
              <span className="w-13 text-caption text-ink-muted" aria-hidden="true">
                {market.number}
              </span>
              <span className="flex-1 text-label">{market.name}</span>
              <span className="h-px w-12 bg-line-strong" aria-hidden="true" />
            </div>
          </li>
        ))}
      </ol>
    </HomeSection>
  );
};
