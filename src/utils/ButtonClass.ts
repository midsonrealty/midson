const variants = {
  outline: 'border-ink text-ink hover:bg-inverse hover:text-on-inverse',
  solid: 'border-inverse bg-inverse text-on-inverse hover:bg-transparent hover:text-ink',
};

export type ButtonVariant = keyof typeof variants;

/**
 * Builds the classes of the 48px pill shared by buttons and button links.
 * @param variant - Outline by default; solid for the single most important action in a view.
 * @returns The Tailwind classes.
 */
export const buttonClass = (variant: ButtonVariant = 'outline') =>
  `inline-flex h-12 items-center justify-center gap-3 rounded-full border px-7 text-label transition-colors duration-300 ease-settle ${variants[variant]}`;
