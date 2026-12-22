import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import imageLoader, { photoWidths } from './ImageLoader';

const photos = readdirSync('public/assets/images').filter((file) => file.endsWith('.webp'));

describe('Image loader', () => {
  it('returns the resized copy of a photo', () => {
    expect(imageLoader({ src: '/assets/images/goa-residence.webp', width: 640 })).toBe(
      '/assets/images/resized/goa-residence-640.webp',
    );
  });

  it('keeps the path of any other image', () => {
    expect(imageLoader({ src: '/favicon-32x32.png', width: 640 })).toBe('/favicon-32x32.png');
  });

  it.each(photos)('finds every resized copy of %s', (photo) => {
    const missing = photoWidths
      .map((width) => `public${imageLoader({ src: `/assets/images/${photo}`, width })}`)
      .filter((path) => !existsSync(path));

    expect(missing).toStrictEqual([]);
  });
});
