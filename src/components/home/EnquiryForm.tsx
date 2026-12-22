'use client';

import { useLocale, useTranslations } from 'next-intl';
import { startTransition, useActionState, useState } from 'react';
import { ArrowIcon } from '@/components/ArrowIcon';
import { saveEnquiry } from '@/libs/EnquiryActions';
import { buttonClass } from '@/utils/ButtonClass';
import { enquiryLimits } from '@/utils/Enquiry';

type EnquiryStatus = 'idle' | 'failed' | Awaited<ReturnType<typeof saveEnquiry>>;

const panelClass =
  'rounded-lg border border-glass-line bg-glass shadow-glass backdrop-blur-glass lg:bg-scrim/80';

const fieldClass =
  'w-full rounded-sm border border-line-strong bg-surface-raised px-3 text-body text-ink placeholder:text-ink-muted';

// Below `lg` the label is only read aloud and the placeholder names the field, which keeps the form on the first screen.
const compactLabelClass = 'max-lg:sr-only';
const compactFieldClass = 'lg:placeholder:text-transparent';

const sendEnquiry = async (_: EnquiryStatus, formData: FormData): Promise<EnquiryStatus> => {
  // Without this the error page would replace the form and lose what the visitor typed.
  try {
    return await saveEnquiry(formData);
  } catch {
    return 'failed';
  }
};

const focusOnMount = (element: HTMLElement | null) => {
  element?.focus();
};

const Field = (props: {
  id: string;
  label: string;
  isCompact?: boolean;
  children: React.ReactNode;
}) => (
  <div className="grid content-start gap-2">
    <label
      htmlFor={props.id}
      className={`text-body-sm text-ink ${props.isCompact ? compactLabelClass : ''}`}
    >
      {props.label}
    </label>
    {props.children}
  </div>
);

export const EnquiryForm = () => {
  const t = useTranslations('EnquiryForm');
  const locale = useLocale();
  const [status, send, isPending] = useActionState(sendEnquiry, 'idle');
  // Small screens start with the name and email only, large screens always show every field.
  const [isExpanded, setIsExpanded] = useState(false);

  if (status === 'saved') {
    return (
      <output
        ref={focusOnMount}
        tabIndex={-1}
        className={`block p-8 font-display text-display-sm ${panelClass}`}
      >
        {t('success_message')}
      </output>
    );
  }

  return (
    <form
      aria-labelledby="enquiry-title"
      className={`grid gap-3 p-5 scheme-dark lg:gap-4 lg:p-8 ${panelClass}`}
      // A required field that is still hidden cannot be reported by the browser, so reveal them all.
      onInvalid={() => {
        setIsExpanded(true);
      }}
      // Submitting by hand keeps the fields filled in when sending fails, `action` would reset them.
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => {
          send(formData);
        });
      }}
    >
      <h2 id="enquiry-title" className="font-display text-body-lg lg:text-display-sm">
        {t('form_title')}
      </h2>
      <input type="hidden" name="locale" value={locale} />

      <div className="grid gap-3 sm:grid-cols-2 lg:gap-4">
        <Field id="enquiry-name" label={t('name_label')} isCompact>
          <input
            id="enquiry-name"
            name="name"
            autoComplete="name"
            required
            minLength={enquiryLimits.nameMin}
            maxLength={enquiryLimits.nameMax}
            placeholder={t('name_label')}
            className={`${fieldClass} ${compactFieldClass} h-12`}
          />
        </Field>
        <Field id="enquiry-email" label={t('email_label')} isCompact>
          <input
            id="enquiry-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={enquiryLimits.emailMax}
            placeholder={t('email_label')}
            className={`${fieldClass} ${compactFieldClass} h-12`}
          />
        </Field>
      </div>

      {!isExpanded && (
        <button
          type="button"
          className={`${buttonClass('solid')} mt-1 lg:hidden`}
          onClick={() => {
            setIsExpanded(true);
          }}
        >
          {t('continue_button')}
          <ArrowIcon className="size-5" />
        </button>
      )}

      <div className={`gap-3 lg:grid lg:gap-4 ${isExpanded ? 'grid' : 'hidden'}`}>
        <div className="grid gap-3 sm:grid-cols-2 lg:gap-4">
          <Field id="enquiry-phone" label={t('phone_label')}>
            <input
              // Moves focus to the first revealed field, as the button that revealed it is gone.
              ref={isExpanded ? focusOnMount : undefined}
              id="enquiry-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              maxLength={enquiryLimits.phoneMax}
              className={`${fieldClass} h-12`}
            />
          </Field>
          <Field id="enquiry-interest" label={t('interest_label')}>
            <select
              id="enquiry-interest"
              name="interest"
              required
              defaultValue=""
              className={`${fieldClass} h-12`}
            >
              <option value="" disabled>
                {t('interest_placeholder')}
              </option>
              <option value="invest">{t('interest_invest')}</option>
              <option value="owner">{t('interest_owner')}</option>
              <option value="developer">{t('interest_developer')}</option>
              <option value="nri">{t('interest_nri')}</option>
              <option value="other">{t('interest_other')}</option>
            </select>
          </Field>
        </div>
        <Field id="enquiry-message" label={t('message_label')}>
          <textarea
            id="enquiry-message"
            name="message"
            required
            rows={3}
            minLength={enquiryLimits.messageMin}
            maxLength={enquiryLimits.messageMax}
            placeholder={t('message_placeholder')}
            className={`${fieldClass} resize-y py-3`}
          />
        </Field>

        {/* Hidden from people, only bots fill it in. */}
        <div className="hidden" aria-hidden="true">
          <input name="website" tabIndex={-1} autoComplete="off" />
        </div>

        <label className="flex items-start gap-3 text-body-sm text-ink">
          <input
            type="checkbox"
            name="consent"
            required
            className="mt-0.5 size-4 shrink-0 accent-accent"
          />
          {t('consent_label')}
        </label>

        <div className="mt-1 flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={isPending}
            className={`${buttonClass('solid')} disabled:opacity-60`}
          >
            {isPending ? t('sending_button') : t('send_button')}
            <ArrowIcon className="size-5" />
          </button>
          <output className="text-body-sm text-danger">
            {status === 'invalid' && t('invalid_error')}
            {status === 'failed' && t('failed_error')}
          </output>
        </div>
      </div>
    </form>
  );
};
