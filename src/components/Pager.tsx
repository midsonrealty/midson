'use client';

import { useTranslations } from 'next-intl';

const twoDigits = (value: number) => String(value).padStart(2, '0');

export const Pager = (props: {
  /** Position of the current slide, starting at 1. */
  current: number;
  total: number;
  onSelect: (slide: number) => void;
}) => {
  const t = useTranslations('Pager');
  const slides = Array.from({ length: props.total }, (_, index) => index + 1);

  return (
    <div className="flex items-center gap-6 text-caption text-ink">
      <span className="tabular-nums">
        {twoDigits(props.current)} / {twoDigits(props.total)}
      </span>
      <ol className="flex items-center gap-2" aria-label={t('slides_label')}>
        {slides.map((slide) => (
          <li key={slide}>
            <button
              type="button"
              className="block py-3"
              aria-label={t('slide_label', { number: slide })}
              aria-current={slide === props.current ? 'true' : undefined}
              onClick={() => {
                props.onSelect(slide);
              }}
            >
              <span
                className={`block h-0.5 w-9 rounded-full ${slide === props.current ? 'bg-ink' : 'bg-line-strong'}`}
              />
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
};
