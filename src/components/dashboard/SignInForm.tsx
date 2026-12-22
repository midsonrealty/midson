'use client';

import { useTranslations } from 'next-intl';
import { useActionState, useState } from 'react';
import { ArrowIcon } from '@/components/ArrowIcon';
import { signIn } from '@/libs/StaffActions';
import { buttonClass } from '@/utils/ButtonClass';

export const SignInForm = () => {
  const t = useTranslations('SignInForm');
  const [error, submit, isPending] = useActionState(signIn, null);
  const [isShown, setIsShown] = useState(false);

  const errors = {
    wrong: t('wrong_error'),
    locked: t('locked_error'),
    unavailable: t('unavailable_error'),
  };

  return (
    <form action={submit} className="mt-7 grid scheme-dark">
      <label htmlFor="staff-password" className="text-body-sm">
        {t('password_label')}
      </label>
      <div className="relative mt-2">
        <input
          id="staff-password"
          name="password"
          type={isShown ? 'text' : 'password'}
          autoComplete="current-password"
          required
          aria-invalid={Boolean(error)}
          aria-describedby="staff-password-error"
          className="h-14 w-full rounded-sm border border-line-strong bg-surface-raised pr-14 pl-4 text-body text-ink aria-invalid:border-danger"
        />
        <button
          type="button"
          aria-label={t('show_button')}
          aria-pressed={isShown}
          className="absolute top-1 right-1 grid size-12 cursor-pointer place-items-center rounded-full text-ink-muted aria-pressed:text-ink"
          onClick={() => {
            setIsShown(!isShown);
          }}
        >
          <svg
            className="size-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
          </svg>
        </button>
      </div>
      <p
        id="staff-password-error"
        aria-live="polite"
        className="mt-2 min-h-5.5 text-body-sm text-danger"
      >
        {error && errors[error]}
      </p>
      <label className="mt-2 flex items-center gap-3 text-body-sm">
        <input
          type="checkbox"
          name="remember"
          defaultChecked
          className="size-5 shrink-0 accent-inverse"
        />
        {t('remember_label')}
      </label>
      <button
        type="submit"
        disabled={isPending}
        className={`${buttonClass('solid')} mt-7 cursor-pointer disabled:opacity-60`}
      >
        {isPending ? t('signing_in_button') : t('sign_in_button')}
        <ArrowIcon className="size-5" />
      </button>
    </form>
  );
};
