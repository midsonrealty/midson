const tones = {
  new: 'bg-accent',
  contacted: 'bg-ink',
  closed: 'bg-line-strong',
  captured: 'bg-accent',
  missing: 'bg-ink',
  failed: 'bg-danger',
};

export const StatusMark = (props: { tone: keyof typeof tones; children: React.ReactNode }) => (
  <span className="inline-flex items-center gap-2 text-body-sm whitespace-nowrap">
    <span className={`size-2 shrink-0 rounded-full ${tones[props.tone]}`} aria-hidden="true" />
    {props.children}
  </span>
);
