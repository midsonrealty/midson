const grounds = {
  dusk: 'bg-ground py-16 md:py-24',
  // Fades in from the dusk section above, with a soft light on the right.
  stone:
    'bg-ground bg-[linear-gradient(to_bottom,var(--graphite),transparent_10rem),radial-gradient(110%_70%_at_85%_45%,var(--surface-raised),transparent_75%)] pt-48 pb-16 md:pb-24',
};

export const HomeSection = (props: {
  id: string;
  labelledBy: string;
  theme: keyof typeof grounds;
  children: React.ReactNode;
}) => (
  <section
    id={props.id}
    data-theme={props.theme}
    aria-labelledby={props.labelledBy}
    className={`px-6 text-ink md:px-12 xl:px-24 ${grounds[props.theme]}`}
  >
    <div className="mx-auto max-w-320">{props.children}</div>
  </section>
);
