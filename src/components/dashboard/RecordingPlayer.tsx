'use client';

import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';

const formatClock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/**
 * Plays a call's recording.
 * @param props - The address of the recording.
 * @returns The player, or a note when the recording cannot be loaded.
 */
export const RecordingPlayer = (props: { src: string }) => {
  const t = useTranslations('RecordingPlayer');
  const audio = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  const [hasFailed, setHasFailed] = useState(false);

  const readState = (element: HTMLAudioElement) => {
    setLength(Number.isFinite(element.duration) ? element.duration : 0);
    setHasFailed(Boolean(element.error));
  };

  if (hasFailed) {
    return <p className="mt-6 text-body-sm text-danger">{t('load_error')}</p>;
  }

  return (
    <div className="mt-6 flex items-center gap-4 rounded-md bg-surface-raised p-4">
      {/* The transcript is shown below the player. */}
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption */}
      <audio
        ref={(element) => {
          audio.current = element;
          // The browser may load or refuse the recording before React listens for it.
          if (element) {
            readState(element);
          }
        }}
        src={props.src}
        preload="metadata"
        onDurationChange={(event) => {
          readState(event.currentTarget);
        }}
        onTimeUpdate={(event) => {
          setTime(event.currentTarget.currentTime);
        }}
        onPlay={() => {
          setIsPlaying(true);
        }}
        onPause={() => {
          setIsPlaying(false);
        }}
        onError={(event) => {
          readState(event.currentTarget);
        }}
      />
      <button
        type="button"
        aria-label={isPlaying ? t('pause_button') : t('play_button')}
        className="grid size-12 shrink-0 cursor-pointer place-items-center rounded-full bg-inverse text-on-inverse"
        onClick={async () => {
          if (isPlaying) {
            audio.current?.pause();
          } else {
            await audio.current?.play();
          }
        }}
      >
        <svg className="size-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d={isPlaying ? 'M7 5h3v14H7zM14 5h3v14h-3z' : 'M8 5v14l11-7z'} />
        </svg>
      </button>
      <input
        type="range"
        aria-label={t('position_label')}
        aria-valuetext={formatClock(time)}
        min={0}
        max={length || 1}
        step={0.1}
        value={time}
        className="min-w-0 flex-1 accent-accent scheme-dark"
        onChange={(event) => {
          const position = event.target.valueAsNumber;
          setTime(position);
          if (audio.current) {
            audio.current.currentTime = position;
          }
        }}
      />
      <span className="text-caption text-ink-muted tabular-nums">
        {formatClock(time)} / {formatClock(length)}
      </span>
    </div>
  );
};
