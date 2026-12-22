'use client';

import { usePathname } from 'next/navigation';
import { useState } from 'react';

export const NavMenu = (props: {
  mainLabel: string;
  openLabel: string;
  closeLabel: string;
  leftNav: React.ReactNode;
  rightNav?: React.ReactNode;
}) => {
  const pathname = usePathname();
  // The menu stays open only on the page where it was opened, so navigating closes it.
  const [openPathname, setOpenPathname] = useState<string>();
  const isOpen = openPathname === pathname;

  return (
    <>
      <button
        type="button"
        className="-mr-2 grid size-11 place-items-center rounded-full text-ink transition-colors duration-300 ease-settle hover:bg-inverse hover:text-on-inverse"
        aria-expanded={isOpen}
        aria-controls="site-menu"
        aria-label={isOpen ? props.closeLabel : props.openLabel}
        onClick={() => {
          setOpenPathname(isOpen ? undefined : pathname);
        }}
      >
        <svg
          className="size-6"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d={isOpen ? 'M6 6l12 12M18 6L6 18' : 'M4 6h16M4 12h16M4 18h16'} />
        </svg>
      </button>

      <div
        id="site-menu"
        className={`${isOpen ? 'block' : 'hidden'} absolute inset-x-6 top-full mt-2 divide-y divide-line rounded-lg bg-surface-raised px-6 py-3 shadow-lift md:right-12 md:left-auto md:w-80 xl:right-24`}
        // Links to a section keep the same pathname, so following one closes the menu here.
        onClickCapture={(event) => {
          if (event.target instanceof Element && event.target.closest('a')) {
            setOpenPathname(undefined);
          }
        }}
      >
        <nav aria-label={props.mainLabel}>
          <ul className="py-1">{props.leftNav}</ul>
        </nav>

        <nav>
          <ul className="py-1">{props.rightNav}</ul>
        </nav>
      </div>
    </>
  );
};
