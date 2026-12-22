import { Eyebrow } from '@/components/Eyebrow';
import { TitleLines } from './TitleLines';

// Line breaks in the title are kept, so headlines are broken by hand in the translations.
export const SectionHeading = (props: {
  id: string;
  eyebrow: string;
  title: string;
  description?: string;
}) => (
  <div>
    <Eyebrow>{props.eyebrow}</Eyebrow>
    <h2
      id={props.id}
      data-motion="title"
      className="mt-6 font-display text-display-md md:text-display-lg"
    >
      <TitleLines text={props.title} />
    </h2>
    {props.description && (
      <p data-motion="rise" className="mt-6 max-w-sm text-body text-ink-muted">
        {props.description}
      </p>
    )}
  </div>
);
