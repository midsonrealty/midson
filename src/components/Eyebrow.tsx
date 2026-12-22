export const Eyebrow = (props: { children: React.ReactNode }) => (
  <p className="flex items-center gap-4 text-eyebrow text-ink uppercase">
    {props.children}
    <span className="h-px w-12 shrink-0 bg-ink" aria-hidden="true" />
  </p>
);
