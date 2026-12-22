const paths = {
  right: 'M5 12h14M12 5l7 7-7 7',
  'up-right': 'M7 7h10v10M7 17 17 7',
};

export const ArrowIcon = (props: { direction?: keyof typeof paths; className: string }) => (
  <svg
    className={props.className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.25"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={paths[props.direction ?? 'right']} />
  </svg>
);
