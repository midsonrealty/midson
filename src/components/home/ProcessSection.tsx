import { useTranslations } from 'next-intl';
import { HomeSection } from './HomeSection';
import { SectionHeading } from './SectionHeading';

export const ProcessSection = () => {
  const t = useTranslations('IndexPage');

  const steps = [
    { number: '01', title: t('strategy_title'), description: t('strategy_description') },
    { number: '02', title: t('advisory_title'), description: t('advisory_description') },
    { number: '03', title: t('execution_title'), description: t('execution_description') },
  ];

  return (
    <HomeSection id="process" labelledBy="process-title" theme="dusk">
      <SectionHeading
        id="process-title"
        eyebrow={t('process_eyebrow')}
        title={t('process_title')}
      />
      <ol className="mt-8 border-b border-line">
        {steps.map((step) => (
          <li key={step.number} data-motion="row" className="relative">
            <span
              data-motion="row-line"
              className="absolute inset-x-0 top-0 h-px origin-left bg-line"
              aria-hidden="true"
            />
            <div
              data-motion="row-copy"
              className="grid grid-cols-[2.25rem_1fr] items-baseline gap-x-4 gap-y-2 py-6 md:grid-cols-[4rem_0.8fr_1.2fr] md:gap-x-6"
            >
              <span className="text-caption text-ink-muted" aria-hidden="true">
                {step.number}
              </span>
              <h3 className="font-display text-display-sm">{step.title}</h3>
              <p className="col-start-2 max-w-md text-body-sm text-ink-muted md:col-start-3">
                {step.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </HomeSection>
  );
};
