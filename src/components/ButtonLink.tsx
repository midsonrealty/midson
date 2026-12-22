import { Link } from '@/libs/I18nNavigation';
import type { ButtonVariant } from '@/utils/ButtonClass';
import { buttonClass } from '@/utils/ButtonClass';
import { ArrowIcon } from './ArrowIcon';

export const ButtonLink = (props: {
  href: string;
  variant?: ButtonVariant;
  children: React.ReactNode;
}) => (
  <Link href={props.href} className={buttonClass(props.variant)}>
    {props.children}
    <ArrowIcon className="size-5" />
  </Link>
);
