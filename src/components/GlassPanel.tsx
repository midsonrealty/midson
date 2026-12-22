// Place it over a photograph or a colour field, never over flat ground.
export const GlassPanel = (props: { children: React.ReactNode }) => (
  <div className="flex items-center gap-4 rounded-lg border border-glass-line bg-glass px-6 py-5 text-body-lg text-ink shadow-glass backdrop-blur-glass">
    {props.children}
  </div>
);
