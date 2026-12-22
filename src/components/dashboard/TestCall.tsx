'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useVoiceCall } from '@/hooks/useVoiceCall';
import { buttonClass } from '@/utils/ButtonClass';
import { isCallLive } from '@/voice/CallStatus';

/**
 * Lets staff talk to the live assistant from the dashboard.
 * It is an ordinary call, so it is recorded, listed and emailed like a visitor's.
 * @param props - The Vapi key and the assistants, with the language each one speaks.
 * @returns The button, and the call panel while it is open.
 */
export const TestCall = (props: {
  publicKey: string;
  assistants: { label: string; id: string }[];
}) => {
  const t = useTranslations('TestCall');
  const callT = useTranslations('VoiceAssistant');
  const [assistantId, setAssistantId] = useState(props.assistants[0]?.id ?? '');
  const call = useVoiceCall({ publicKey: props.publicKey, assistantId });

  if (!assistantId) {
    return null;
  }

  const messages = {
    idle: '',
    consent: t('intro'),
    connecting: callT('connecting_status'),
    listening: callT('listening_status'),
    speaking: callT('speaking_status'),
    ended: t('ended_message'),
    micBlocked: callT('mic_blocked_error'),
    failed: callT('failed_error'),
  };

  return (
    <>
      <button
        type="button"
        className={`${buttonClass('solid')} w-full cursor-pointer sm:w-auto`}
        onClick={() => {
          call.open();
        }}
      >
        {t('open_button')}
      </button>
      {call.status !== 'idle' && (
        <dialog
          open
          aria-labelledby="test-call-title"
          className="fixed right-4 bottom-4 left-auto z-20 m-0 w-[calc(100%-2rem)] max-w-sm rounded-lg border border-line bg-surface-raised p-6 text-ink shadow-lift"
        >
          <h2 id="test-call-title" className="font-display text-display-sm">
            {t('panel_title')}
          </h2>
          <p aria-live="polite" className="mt-3 text-body">
            {messages[call.status]}
          </p>
          {call.status === 'consent' && props.assistants.length > 1 && (
            <fieldset className="mt-5 flex gap-1 rounded-full border border-line-strong p-1">
              <legend className="sr-only">{t('language_label')}</legend>
              {props.assistants.map((assistant) => (
                <label
                  key={assistant.id}
                  className="flex h-10 flex-1 cursor-pointer items-center justify-center rounded-full text-body-sm has-checked:bg-inverse has-checked:text-on-inverse has-focus-visible:outline-2 has-focus-visible:outline-accent"
                >
                  <input
                    type="radio"
                    name="assistant"
                    className="sr-only"
                    checked={assistant.id === assistantId}
                    onChange={() => {
                      setAssistantId(assistant.id);
                    }}
                  />
                  {assistant.label}
                </label>
              ))}
            </fieldset>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            {call.status === 'consent' && (
              <button
                type="button"
                className={`${buttonClass('solid')} cursor-pointer`}
                onClick={async () => {
                  await call.start();
                }}
              >
                {t('start_button')}
              </button>
            )}
            {isCallLive(call.status) ? (
              <button
                type="button"
                className={`${buttonClass()} cursor-pointer`}
                onClick={() => {
                  call.end();
                }}
              >
                {callT('end_button')}
              </button>
            ) : (
              <button
                type="button"
                className={`${buttonClass()} cursor-pointer`}
                onClick={() => {
                  call.close();
                }}
              >
                {callT('close_button')}
              </button>
            )}
          </div>
        </dialog>
      )}
    </>
  );
};
