'use client';

import { useTranslations } from 'next-intl';
import * as React from 'react';
import { buttonClass } from '@/utils/ButtonClass';
import { VoiceCallContext } from './VoiceAssistant';

const variants = {
  button: buttonClass(),
  // Sits over a photograph, under the enquiry form.
  glass:
    'flex h-12 w-full cursor-pointer items-center gap-3 rounded-full border border-glass-line bg-glass px-5 text-left text-body-sm text-ink shadow-glass backdrop-blur-glass transition-colors duration-300 ease-settle hover:bg-inverse hover:text-on-inverse lg:bg-scrim/80',
  link: 'flex cursor-pointer items-center gap-3 border-b border-line-strong py-3 text-label transition-colors duration-300 ease-settle hover:text-ink-muted',
};

/**
 * Opens the voice assistant's call panel.
 * Renders nothing outside a `VoiceAssistant`, which is how pages without a voice configuration hide it.
 * @param props - The look of the button.
 * @param props.variant - `glass` adds a prompt before the label, the others show the label only.
 * @returns The button, or nothing.
 */
export const VoiceCallButton = (props: { variant: keyof typeof variants }) => {
  const t = useTranslations('VoiceAssistant');
  const openPanel = React.use(VoiceCallContext);

  if (!openPanel) {
    return null;
  }

  return (
    <button
      type="button"
      className={`${variants[props.variant]} ${props.variant === 'button' ? 'cursor-pointer' : ''}`}
      onClick={(event) => {
        openPanel(event.currentTarget);
      }}
    >
      <svg
        className={`size-5 shrink-0 ${props.variant === 'link' ? 'order-last text-accent' : ''}`}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3ZM19 10v2a7 7 0 0 1-14 0v-2M12 19v3" />
      </svg>
      {props.variant === 'glass' && <span className="flex-1 opacity-80">{t('open_prompt')}</span>}
      <span className={props.variant === 'glass' ? 'text-label' : undefined}>
        {t('open_button')}
      </span>
    </button>
  );
};
