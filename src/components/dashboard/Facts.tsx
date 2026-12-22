export const Facts = (props: { facts: { label: string; value: string | null }[] }) => (
  <dl className="grid gap-2">
    {props.facts.map((fact) =>
      fact.value ? (
        <div key={fact.label} className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-4 text-body-sm">
          <dt className="text-ink-muted">{fact.label}</dt>
          <dd className="wrap-anywhere">{fact.value}</dd>
        </div>
      ) : null,
    )}
  </dl>
);
