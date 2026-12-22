'use client';

import Image from 'next/image';
import { useState } from 'react';
import { Pager } from '@/components/Pager';

/**
 * Shows one market photograph at a time, chosen from the rows or the pager.
 * Its two parts are separate children, so the grid of the section can place them around the heading.
 * @param props - The markets, in display order.
 * @returns The photograph with its pager, and the list of markets.
 */
export const MarketsExplorer = (props: {
  markets: { name: string; image: string; imageAlt: string }[];
}) => {
  const [current, setCurrent] = useState(0);

  return (
    <>
      <div className="grid gap-1 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:grid-rows-[1fr_auto]">
        <div
          data-motion="unveil"
          className="relative aspect-4/3 overflow-hidden rounded-lg bg-travertine shadow-lift lg:aspect-auto lg:min-h-120"
        >
          <div data-motion="drift" className="absolute inset-0">
            {props.markets.map((market, index) => (
              <Image
                key={market.image}
                src={market.image}
                alt={index === current ? market.imageAlt : ''}
                fill
                sizes="(min-width: 1536px) 700px, (min-width: 1024px) 55vw, 100vw"
                className={`object-cover transition-opacity duration-900 ease-settle motion-reduce:transition-none ${index === current ? 'opacity-100' : 'opacity-0'}`}
              />
            ))}
          </div>
        </div>
        <Pager
          current={current + 1}
          total={props.markets.length}
          onSelect={(slide) => {
            setCurrent(slide - 1);
          }}
        />
      </div>

      <ol className="self-end border-b border-line">
        {props.markets.map((market, index) => (
          <li key={market.image} data-motion="row" className="relative">
            <span
              data-motion="row-line"
              className="absolute inset-x-0 top-0 h-px origin-left bg-line"
              aria-hidden="true"
            />
            <button
              type="button"
              data-motion="row-copy"
              aria-pressed={index === current}
              className="flex w-full cursor-pointer items-center py-6 text-left"
              onClick={() => {
                setCurrent(index);
              }}
            >
              <span className="w-13 text-caption text-ink-muted" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="flex-1 text-label">{market.name}</span>
              <span
                className={`h-px transition-[width,background-color] duration-500 ease-settle motion-reduce:transition-none ${index === current ? 'w-12 bg-accent' : 'w-6 bg-line-strong'}`}
                aria-hidden="true"
              />
            </button>
          </li>
        ))}
      </ol>
    </>
  );
};
