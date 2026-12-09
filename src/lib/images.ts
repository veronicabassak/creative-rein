import type { ImageMetadata } from 'astro';

/**
 * Content files store images as "/images/file.jpg" (the path TinaCMS's media
 * manager will write). The files themselves live in src/assets/images so Astro
 * can resize and compress them at build time. This looks one up by file name.
 */
const files = import.meta.glob<{ default: ImageMetadata }>(
  // Includes subfolders and upper-case extensions (IMG_1234.JPG from a phone).
  '../assets/images/**/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
  { eager: true },
);

const byName = new Map(
  Object.entries(files).map(([path, mod]) => [path.split('/').pop() ?? path, mod.default]),
);

export function resolveImage(src: string): ImageMetadata {
  const name = decodeURIComponent(src.split('/').pop() ?? src);
  const found = byName.get(name);
  // A photo Charlie has just uploaded in the editor is not part of the site
  // until the next build; show it from Tina's media server in the preview.
  if (!found && /^https:\/\/assets\.tina\.io\//.test(src)) {
    return { src, width: 1600, height: 1200, format: 'jpg' };
  }
  if (!found) {
    throw new Error(
      `Image "${src}" was not found in src/assets/images. Check the file name, and that it is a JPG, PNG or WebP (not HEIC).`,
    );
  }
  return found;
}

const focusPositions = { top: '50% 12%', center: '50% 50%', bottom: '50% 88%' } as const;

/**
 * Inline style for a photo's crop focus, or undefined to use the component's default.
 * Accepts top, center, bottom, or a percentage from the top such as "30%".
 */
export function focusStyle(focus?: string): string | undefined {
  if (!focus) return undefined;
  const position = focus in focusPositions ? focusPositions[focus as keyof typeof focusPositions] : `50% ${focus}`;
  return `object-position: ${position}`;
}
