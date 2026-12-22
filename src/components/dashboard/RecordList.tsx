import { Link } from '@/libs/I18nNavigation';

type RecordRow = {
  id: number;
  href: string;
  title: string;
  subtitle: string;
  received: string;
  status: React.ReactNode;
};

/**
 * Lists leads as links that open their details beside the list.
 * @param props - The rows and the lead that is open.
 * @returns The list.
 */
export const RecordList = (props: { rows: RecordRow[]; openId?: number }) => (
  <ul className="border-t border-line">
    {props.rows.map((row) => (
      <li key={row.id} className="border-b border-line">
        <Link
          href={row.href}
          scroll={false}
          aria-current={row.id === props.openId ? 'true' : undefined}
          className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 rounded-sm py-3.5 transition-colors duration-300 ease-settle hover:bg-surface xl:px-4 xl:aria-[current=true]:bg-surface-raised"
        >
          <span className="truncate text-label">{row.title}</span>
          <span className="text-right text-caption leading-6 text-ink-muted">{row.received}</span>
          <span className="truncate text-body-sm text-ink-muted">{row.subtitle}</span>
          <span className="text-right">{row.status}</span>
        </Link>
      </li>
    ))}
  </ul>
);
