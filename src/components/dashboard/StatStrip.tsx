export const StatStrip = (props: { stats: { label: string; value: string }[] }) => (
  <dl className="mt-7 grid grid-cols-2 overflow-hidden rounded-md border border-line lg:grid-cols-4">
    {props.stats.map((stat) => (
      // Every cell draws its own left and top line, the outer ones fall outside the rounded frame.
      <div
        key={stat.label}
        className="-mt-px -ml-px border-t border-l border-line px-4 py-4 lg:px-6"
      >
        <dt className="text-caption text-ink-muted">{stat.label}</dt>
        <dd className="mt-1 font-display text-display-md">{stat.value}</dd>
      </div>
    ))}
  </dl>
);
