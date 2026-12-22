import { Eyebrow } from './Eyebrow';

// Line breaks in the title are kept, so headlines are broken by hand in the translations.
export const SectionIntro = (props: {
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
  theme?: 'dusk' | 'stone';
  isHero?: boolean;
}) => {
  const Heading = props.isHero ? 'h1' : 'h2';

  return (
    <section
      data-theme={props.theme}
      className={`bg-ground px-6 py-16 text-ink md:px-12 lg:py-24 xl:px-24 ${props.isHero ? 'flex flex-1 flex-col justify-end' : ''}`}
    >
      <Eyebrow>{props.eyebrow}</Eyebrow>
      <Heading
        className={`mt-6 font-display whitespace-pre-line ${props.isHero ? 'text-display-lg lg:text-display-xl' : 'text-display-md md:text-display-lg'}`}
      >
        {props.title}
      </Heading>
      <p className={`mt-6 max-w-sm ${props.isHero ? 'text-body-lg' : 'text-body'}`}>
        {props.description}
      </p>
      {props.action && <div className="mt-8">{props.action}</div>}
    </section>
  );
};
