import { Link } from '@/libs/I18nNavigation';
import { ArrowIcon } from './ArrowIcon';

export const ArrowLink = (props: {
  href: string;
  direction?: 'right' | 'up-right';
  children: React.ReactNode;
}) => (
  <Link
    href={props.href}
    className="group inline-flex items-center gap-5 rounded-full text-body text-ink focus-visible:outline-offset-4"
  >
    <span className="grid size-14 shrink-0 place-items-center rounded-full border border-ink transition-colors duration-300 ease-settle group-hover:bg-inverse group-hover:text-on-inverse">
      <ArrowIcon direction={props.direction} className="size-5" />
    </span>
    {props.children}
  </Link>
);
