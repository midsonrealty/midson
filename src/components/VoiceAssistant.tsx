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

export const VoiceAssistant = (props: {
  publicKey: string;
  assistantId: string;
  createClient?: CreateVoiceClient;
}) => {
  const t = useTranslations('VoiceAssistant');
  const call = useVoiceCall(props);
  const messageId = React.useId();
  const restoreFocus = React.useRef(false);

  const closePanel = () => {
    restoreFocus.current = true;
    call.close();
  };

  if (call.status === 'idle') {
    return (
      <div className="fixed right-4 bottom-4 z-20 rounded-full bg-ground shadow-lift">
        <button
          type="button"
          ref={(element) => {
            if (restoreFocus.current) {
              restoreFocus.current = false;
              element?.focus();
            }
          }}
          className={buttonClass('solid')}
          onClick={() => {
            call.open();
          }}
        >
          {t('open_button')}
        </button>
      </div>
    );
  }

  const messages = {
    consent: t('consent_note'),
    connecting: t('connecting_status'),
    listening: t('listening_status'),
    speaking: t('speaking_status'),
    ended: t('ended_message'),
    micBlocked: t('mic_blocked_error'),
    failed: t('failed_error'),
  };

  return (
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
};
