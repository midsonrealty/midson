'use client';

import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useRef } from 'react';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const select = (name: string) => `[data-motion="${name}"]`;

const splitTitle = (title: Element, vars: gsap.TweenVars) =>
  SplitText.create(title, {
    type: 'lines',
    mask: 'lines',
    // Room for descenders and for the marks above Hindi letters, which the tight display line height would clip.
    linesClass: 'pt-[0.15em] -mt-[0.15em] pb-[0.2em] -mb-[0.2em]',
    autoSplit: true,
    onSplit: (split) =>
      gsap.from(split.lines, { yPercent: 110, duration: 1.1, stagger: 0.12, ...vars }),
  });

const animateHero = (root: HTMLElement) => {
  const copy = root.querySelector(select('hero-copy'));
  const title = copy?.querySelector('h1');

  if (!copy || !title) {
    return;
  }

  const others = [...copy.children].filter((child) => child !== title);

  gsap.set(copy, { opacity: 1 });
  gsap.from(select('hero-image'), { scale: 1.18, duration: 2.4 });
  splitTitle(title, { delay: 0.2 });
  gsap.from(others, { opacity: 0, y: 24, duration: 1, stagger: 0.14, delay: 0.5 });
  gsap.fromTo(
    select('hero-form'),
    { opacity: 0, y: 32 },
    { opacity: 1, y: 0, duration: 1.1, delay: 0.9 },
  );
  gsap.to(select('hero-drift'), {
    yPercent: 14,
    ease: 'none',
    scrollTrigger: { trigger: select('hero'), start: 'top top', end: 'bottom top', scrub: true },
  });
};

const animateScene = (depth: number) => {
  const trigger = { trigger: select('scene'), start: 'top bottom', end: 'bottom top', scrub: 0.6 };

  gsap.from(select('scene-image'), { scale: 1.12, ease: 'none', scrollTrigger: trigger });
  // The front panel travels furthest, so the three seem to sit at different depths.
  for (const [index, panel] of gsap.utils.toArray<HTMLElement>(select('panel')).entries()) {
    const travel = depth * (index + 1);

    gsap.fromTo(panel, { y: travel }, { y: -travel, ease: 'none', scrollTrigger: { ...trigger } });
    gsap.from(panel, {
      opacity: 0,
      duration: 1,
      delay: index * 0.15,
      scrollTrigger: { trigger: select('scene'), start: 'top 70%' },
    });
  }
};

const animateSections = () => {
  for (const title of gsap.utils.toArray<HTMLElement>(select('title'))) {
    splitTitle(title, { scrollTrigger: { trigger: title, start: 'top 85%' } });
  }

  for (const element of gsap.utils.toArray<HTMLElement>(select('rise'))) {
    gsap.from(element, {
      opacity: 0,
      y: 32,
      scrollTrigger: { trigger: element, start: 'top 88%' },
    });
  }

  for (const row of gsap.utils.toArray<HTMLElement>(select('row'))) {
    gsap
      .timeline({ scrollTrigger: { trigger: row, start: 'top 88%' } })
      .from(row.querySelector(select('row-line')), { scaleX: 0, duration: 1.2 })
      .from(row.querySelector(select('row-copy')), { opacity: 0, y: 20 }, 0.15);
  }

  gsap.from(`${select('cards')} > li`, {
    opacity: 0,
    y: 56,
    stagger: 0.14,
    scrollTrigger: { trigger: select('cards'), start: 'top 85%' },
  });

  gsap.from(select('unveil'), {
    clipPath: 'inset(0% 0% 100% 0% round 24px)',
    duration: 1.4,
    scrollTrigger: { trigger: select('unveil'), start: 'top 80%' },
  });

  for (const image of gsap.utils.toArray<HTMLElement>(select('drift'))) {
    gsap.fromTo(
      image,
      { scale: 1.16, yPercent: -7 },
      {
        yPercent: 7,
        ease: 'none',
        scrollTrigger: { trigger: image.parentElement, scrub: true },
      },
    );
  }
};

const followPointer = (root: HTMLElement) => {
  const scene = root.querySelector<HTMLElement>(select('scene'));
  const setters = gsap.utils
    .toArray<HTMLElement>(select('panel'))
    .map((panel) => gsap.quickTo(panel, 'x', { duration: 0.8, ease: 'power3.out' }));

  const handleMove = (event: PointerEvent) => {
    const offset = event.clientX / window.innerWidth - 0.5;

    for (const [index, setX] of setters.entries()) {
      setX(offset * 24 * (index + 1));
    }
  };

  scene?.addEventListener('pointermove', handleMove);

  return () => {
    scene?.removeEventListener('pointermove', handleMove);
  };
};

/**
 * Animates the `data-motion` elements inside it with GSAP.
 * Visitors who prefer reduced motion get the finished page with no animation.
 * @param props - The sections to animate, as `children`.
 * @returns The sections wrapped in the animation scope.
 */
export const HomeMotion = (props: { children: React.ReactNode }) => {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = scope.current;

      if (!root) {
        return;
      }

      const media = gsap.matchMedia(root);

      gsap.defaults({ ease: 'power3.out', duration: 0.9 });

      media.add('(prefers-reduced-motion: no-preference)', () => {
        animateHero(root);
        animateSections();
      });
      media.add('(prefers-reduced-motion: no-preference) and (width < 768px)', () => {
        animateScene(14);
      });
      media.add('(prefers-reduced-motion: no-preference) and (width >= 768px)', () => {
        animateScene(40);
      });
      media.add('(prefers-reduced-motion: no-preference) and (pointer: fine)', () =>
        followPointer(root),
      );
    },
    { scope },
  );

  return <div ref={scope}>{props.children}</div>;
};
