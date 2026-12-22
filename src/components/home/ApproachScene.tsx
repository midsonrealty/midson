import { useTranslations } from 'next-intl';
import Image from 'next/image';
import { GlassPanel } from '@/components/GlassPanel';

export const ApproachScene = () => {
  const t = useTranslations('IndexPage');

  // From the back panel to the front one.
  const panels = [
    {
      label: t('strategy_title'),
      icon: 'M5 19v-6M12 19V5M19 19V9',
      position: 'top-[4%] left-[28%] md:top-[9%] md:left-[45%]',
    },
    {
      label: t('advisory_title'),
      icon: 'm12 3 9 5-9 5-9-5 9-5ZM3 12l9 5 9-5M3 16l9 5 9-5',
      position: 'top-[15%] left-[17%] md:top-[22%] md:left-[30%]',
    },
    {
      label: t('execution_title'),
      icon: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM8 12l2.5 2.5L16 9',
      position: 'top-[26%] left-[6%] md:top-[35%] md:left-[15%]',
    },
  ];

  return (
    <section
      id="approach"
      aria-label={t('approach_eyebrow')}
      data-motion="scene"
      className="relative isolate h-128 overflow-hidden bg-graphite text-ink md:h-172"
    >
      <Image
        data-motion="scene-image"
        src="/assets/images/approach-plinth.webp"
        alt={t('approach_image_alt')}
        fill
        sizes="(min-width: 768px) 100vw, 910px"
        className="-z-10 object-cover object-[54%_center] md:object-[center_55%]"
      />
      {panels.map((panel) => (
        <div
          key={panel.label}
          data-motion="panel"
          className={`absolute w-[64vw] max-w-75 md:w-[38vw] md:max-w-102 ${panel.position}`}
        >
          <div className="origin-top-left skew-y-8 mask-linear-[180deg,black_40%,transparent]">
            <GlassPanel>
              <span className="flex h-32 items-start gap-4 md:h-42">
                <svg
                  className="size-7 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={panel.icon} />
                </svg>
                {panel.label}
              </span>
            </GlassPanel>
          </div>
        </div>
      ))}
    </section>
  );
};
