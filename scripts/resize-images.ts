import { mkdir, readdir } from 'node:fs/promises';
import sharp from 'sharp';
import imageLoader, { photoWidths } from '@/libs/ImageLoader';

// Creates the smaller copies of the photos in `public/assets/images`.
const folder = 'public/assets/images';

await mkdir(`${folder}/resized`, { recursive: true });

const files = await readdir(folder);
const photos = files.filter((file) => file.endsWith('.webp'));

await Promise.all(
  photos.flatMap((photo) =>
    photoWidths.map(
      async (width) =>
        await sharp(`${folder}/${photo}`)
          .resize({ width, withoutEnlargement: true })
          .webp({ quality: 75, effort: 6 })
          .toFile(`public${imageLoader({ src: `/assets/images/${photo}`, width })}`),
    ),
  ),
);
