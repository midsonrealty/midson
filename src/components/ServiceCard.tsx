import type { StaticImageData } from 'next/image';
import Image from 'next/image';
import { Link } from '@/libs/I18nNavigation';
import { ArrowIcon } from './ArrowIcon';

export const ServiceCard = (props: {
  href: string;
  image: StaticImageData | string;
  imageAlt: string;
  title: string;
  description: string;
}) => (
  <Link
    href={props.href}
    className="group flex max-w-120 items-stretch overflow-hidden rounded-md border border-glass-line bg-glass shadow-glass backdrop-blur-glass lg:max-w-none lg:flex-col"
  >
    <span className="relative w-26 shrink-0 overflow-hidden lg:aspect-3/2 lg:w-full">
      <Image
        data-motion="drift"
        src={props.image}
        alt={props.imageAlt}
        fill
        sizes="(min-width: 1024px) 33vw, 210px"
        className="object-cover"
      />
    </span>
    <span className="flex min-w-0 flex-1 items-center gap-4 px-5 py-6 lg:px-7 lg:pt-7 lg:pb-8">
      <span className="min-w-0 flex-1">
        <span className="block text-label text-ink">{props.title}</span>
        <span className="mt-1 block text-body-sm text-ink-muted">{props.description}</span>
      </span>
      <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line-strong text-ink transition-colors duration-300 ease-settle group-hover:border-inverse group-hover:bg-inverse group-hover:text-on-inverse">
        <ArrowIcon className="size-4" />
      </span>
    </span>
  </Link>
);
