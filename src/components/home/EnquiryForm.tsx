'use client';

import { useLocale, useTranslations } from 'next-intl';
import { startTransition, useActionState } from 'react';
import { ArrowIcon } from '@/components/ArrowIcon';
import { saveEnquiry } from '@/libs/EnquiryActions';
import { buttonClass } from '@/utils/ButtonClass';
import { enquiryLimits } from '@/utils/Enquiry';

type EnquiryStatus = 'idle' | 'failed' | Awaited<ReturnType<typeof saveEnquiry>>;

const fieldClass =
  'w-full rounded-sm border border-line-strong bg-surface-raised px-3 text-body text-ink placeholder:text-ink-muted';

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
  isWide?: boolean;
  children: React.ReactNode;
}) => (
  <div className={`grid content-start gap-2 ${props.isWide ? 'sm:col-span-2' : ''}`}>
    <label htmlFor={props.id} className="text-body-sm text-ink-muted">
      {props.label}
    </label>
    {props.children}
  </div>
);

export const EnquiryForm = () => {
  const t = useTranslations('EnquiryForm');
  const locale = useLocale();
  const [status, send, isPending] = useActionState(sendEnquiry, 'idle');

  if (status === 'saved') {
    return (
      <output
        ref={focusOnMount}
        tabIndex={-1}
        className="block rounded-lg border border-line bg-surface p-8 font-display text-display-sm"
      >
        {t('success_message')}
      </output>
    );
  }

  return (
    <form
      aria-labelledby="enquiry-title"
      className="rounded-lg border border-line bg-surface p-5 scheme-dark sm:p-8"
      // Submitting by hand keeps the fields filled in when sending fails, `action` would reset them.
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => {
          send(formData);
        });
      }}
    >
      <h3 id="enquiry-title" className="border-b border-line pb-6 font-display text-display-sm">
        {t('form_title')}
      </h3>
      <input type="hidden" name="locale" value={locale} />

      <div className="grid gap-5 py-6 sm:grid-cols-2 sm:gap-x-6">
        <Field id="enquiry-name" label={t('name_label')}>
          <input
            id="enquiry-name"
            name="name"
            autoComplete="name"
            required
            minLength={enquiryLimits.nameMin}
            maxLength={enquiryLimits.nameMax}
            className={`${fieldClass} h-12`}
          />
        </Field>
        <Field id="enquiry-email" label={t('email_label')}>
          <input
            id="enquiry-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={enquiryLimits.emailMax}
            className={`${fieldClass} h-12`}
          />
        </Field>
        <Field id="enquiry-phone" label={t('phone_label')}>
          <input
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
        <Field id="enquiry-message" label={t('message_label')} isWide>
          <textarea
            id="enquiry-message"
            name="message"
            required
            rows={4}
            minLength={enquiryLimits.messageMin}
            maxLength={enquiryLimits.messageMax}
            placeholder={t('message_placeholder')}
            className={`${fieldClass} resize-y py-3`}
          />
        </Field>
      </div>

      {/* Hidden from people, only bots fill it in. */}
      <div className="hidden" aria-hidden="true">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <label className="flex items-start gap-3 text-body-sm text-ink-muted">
        <input
          type="checkbox"
          name="consent"
          required
          className="mt-0.5 size-4 shrink-0 accent-accent"
        />
        {t('consent_label')}
      </label>

      <div className="mt-6 flex flex-wrap items-center gap-4">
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
    </form>
  );
};
