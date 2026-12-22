/** Widths each photo is available in, `bun run images:resize` creates the files. */
export const photoWidths = [320, 480, 640, 960, 1280, 1920];

/**
 * Points `next/image` to the resized copies of a photo.
 * They are plain files, as the image optimization of Next.js does not run on Cloudflare Workers.
 * @param options - The image requested by the component.
 * @param options.src - The path of the original image.
 * @param options.width - One of the widths above.
 * @returns The path of the resized copy, or the original when it is not one of the photos.
 */
export default function imageLoader(options: { src: string; width: number }) {
  return options.src.replace(
    /^\/assets\/images\/([\w-]+)\.webp$/u,
    `/assets/images/resized/$1-${options.width}.webp`,
  );
}
