import { Link } from '@/libs/I18nNavigation';

export const NavLink = (props: { href: string; children: React.ReactNode }) => (
  <li>
    <Link
      href={props.href}
      className="block py-3 text-body text-ink transition-colors duration-300 ease-settle hover:text-ink-muted"
    >
      {props.children}
    </Link>
  </li>
);
