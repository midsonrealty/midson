import { useTranslations } from 'next-intl';
import type { TranscriptTurn } from '@/voice/CallRecord';

export const Transcript = (props: { turns: TranscriptTurn[] }) => {
  const t = useTranslations('CallsPage');
  const speakers = { assistant: t('speaker_assistant'), caller: t('speaker_caller') };

  return (
    <section aria-label={t('transcript_title')} className="mt-3 max-h-96 overflow-y-auto">
      <ol className="grid gap-4">
        {props.turns.map((turn, index) => (
          // The turns never change order and have no id of their own.
          <li key={index}>
            <p
              className={`text-caption ${turn.speaker === 'caller' ? 'text-accent' : 'text-ink-muted'}`}
            >
              {speakers[turn.speaker]}
            </p>
            <p className="mt-0.5 text-body-sm wrap-anywhere">{turn.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
};
