'use client';

import { useTranslations } from 'next-intl';
import * as React from 'react';
import type { CreateVoiceClient } from '@/hooks/useVoiceCall';
import { useVoiceCall } from '@/hooks/useVoiceCall';
import { buttonClass } from '@/utils/ButtonClass';
import { isCallLive } from '@/voice/CallStatus';

const focusOnMount = (element: HTMLButtonElement | null) => {
  element?.focus();
};

/** Opens the call panel, it takes the button that was pressed so focus can return to it. */
export const VoiceCallContext = React.createContext<((opener: HTMLElement) => void) | undefined>(
  undefined,
);

/**
 * Holds the voice call for the pages inside it and shows the call panel.
 * Any `VoiceCallButton` in its children opens the panel.
 * @param props - The Vapi key, the assistant to call and the pages, as `children`.
 * @returns The children, followed by the panel while it is open.
 */
export const VoiceAssistant = (props: {
  publicKey: string;
  assistantId: string;
  createClient?: CreateVoiceClient;
  children: React.ReactNode;
}) => {
  const t = useTranslations('VoiceAssistant');
  const call = useVoiceCall(props);
  const messageId = React.useId();
  const opener = React.useRef<HTMLElement>(null);

  const openPanel = (element: HTMLElement) => {
    // The buttons stay on the page during a call, pressing one again must not restart it.
    if (call.status === 'idle') {
      opener.current = element;
      call.open();
    }
  };

  const closePanel = () => {
    call.close();
    opener.current?.focus();
  };

  const messages = {
    consent: t('consent_note'),
    connecting: t('connecting_status'),
    listening: t('listening_status'),
    speaking: t('speaking_status'),
    ended: t('ended_message'),
    micBlocked: t('mic_blocked_error'),
    failed: t('failed_error'),
  };

  const panel =
    call.status === 'idle' ? null : (
      <dialog
        open
        aria-label={t('panel_label')}
        aria-describedby={messageId}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && !isCallLive(call.status)) {
            closePanel();
          }
        }}
        className="fixed right-4 bottom-4 left-auto z-20 m-0 flex w-[calc(100%-2rem)] max-w-sm flex-col gap-6 rounded-lg border border-line bg-surface-raised p-6 text-body text-ink shadow-lift"
      >
        <p id={messageId} aria-live="polite">
          {messages[call.status]}
        </p>
        <div className="flex flex-wrap gap-3">
          {call.status === 'consent' && (
            <>
              <button
                type="button"
                ref={focusOnMount}
                className={buttonClass('solid')}
                onClick={async () => {
                  await call.start();
                }}
              >
                {t('start_button')}
              </button>
              <button type="button" className={buttonClass()} onClick={closePanel}>
                {t('cancel_button')}
              </button>
            </>
          )}
          {isCallLive(call.status) && (
            <button
              type="button"
              ref={focusOnMount}
              className={buttonClass()}
              onClick={() => {
                call.end();
              }}
            >
              {t('end_button')}
            </button>
          )}
          {!isCallLive(call.status) && call.status !== 'consent' && (
            <button type="button" ref={focusOnMount} className={buttonClass()} onClick={closePanel}>
              {t('close_button')}
            </button>
          )}
        </div>
      </dialog>
    );

  return (
    // The React compiler memoizes the function, so the buttons do not render again for it.
    // oxlint-disable-next-line react/jsx-no-constructed-context-values
    <VoiceCallContext value={openPanel}>
      {props.children}
      {panel}
    </VoiceCallContext>
  );
};
