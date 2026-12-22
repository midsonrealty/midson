import { useTranslations } from 'next-intl';
import { emailHref, phoneHref } from '@/utils/ContactLinks';

const ContactValue = (props: { value: string | null; href?: string; fallback: string }) => {
  if (!props.value) {
    return <span className="text-ink-muted">{props.fallback}</span>;
  }

  return props.href ? (
    <a className="text-accent hover:underline" href={props.href}>
      {props.value}
    </a>
  ) : (
    props.value
  );
};

export const LeadContact = (props: { email: string | null; phone: string | null }) => {
  const t = useTranslations('LeadsPage');

  return (
    <ul className="mt-5 grid gap-1.5 text-body wrap-anywhere">
      <li>
        <ContactValue
          value={props.email}
          href={props.email ? emailHref(props.email) : undefined}
          fallback={t('no_email')}
        />
      </li>
      <li>
        <ContactValue
          value={props.phone}
          href={props.phone ? phoneHref(props.phone) : undefined}
          fallback={t('no_phone')}
        />
      </li>
    </ul>
  );
};
