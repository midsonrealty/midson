import { Fragment } from 'react';

// GSAP's SplitText collapses `\n`, so the hand-made line breaks become `<br>`. The space keeps words apart when read aloud.
export const TitleLines = (props: { text: string }) =>
  props.text.split('\n').map((line, index) => (
    <Fragment key={line}>
      {index > 0 && (
        <>
          {' '}
          <br />
        </>
      )}
      {line}
    </Fragment>
  ));
