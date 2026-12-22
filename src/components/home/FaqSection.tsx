import { useTranslations } from 'next-intl';
import { HomeSection } from './HomeSection';
import { SectionHeading } from './SectionHeading';

export const FaqSection = () => {
  const t = useTranslations('IndexPage');

  const items = [
    { question: t('faq_focus_question'), answer: t('faq_focus_answer') },
    { question: t('faq_markets_question'), answer: t('faq_markets_answer') },
    { question: t('faq_returns_question'), answer: t('faq_returns_answer') },
  ];

  return (
    <HomeSection id="faq" labelledBy="faq-title" theme="stone">
      <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-x-[8vw]">
        <SectionHeading id="faq-title" eyebrow={t('faq_eyebrow')} title={t('faq_title')} />
        <div data-motion="rise" className="divide-y divide-line border-y border-line">
          {items.map((item) => (
            <details key={item.question} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-label [&::-webkit-details-marker]:hidden">
                {item.question}
                <svg
                  className="size-4 shrink-0 transition-transform duration-300 ease-settle group-open:rotate-45"
                  viewBox="0 0 16 16"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M8 2v12M2 8h12" />
                </svg>
              </summary>
              <p className="max-w-xl pb-6 text-body text-ink-muted">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </HomeSection>
  );
};
