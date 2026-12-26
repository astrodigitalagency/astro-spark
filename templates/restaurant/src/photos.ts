// Finds a photo, logo or icon of the content files. For now they are in this repo; client sites get theirs from R2, and then only this file changes.
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('./assets/photos/*.{jpg,jpeg,png,webp,avif,svg}', { eager: true });

export function photo(file: string) {
  const found = files[`./assets/photos/${file}`]?.default;
  if (!found) throw new Error(`Photo not found: ${file}`);
  return found;
}

/** The file itself, for pictures that the build draws. */
export const photoPath = (file: string) => `src/assets/photos/${file}`;

/** "sizes" of a photo that fills a box of another shape: it is cut off, so it is wider than its box. `tall` = height of the box divided by its width. */
export function fill(file: string, desktop: { width: string; tall: number }, phone: { width: string; height: number }) {
  const { width, height } = photo(file);
  const shape = width / height;
  return `(min-width: 64rem) calc(${desktop.width} * ${Math.max(1, desktop.tall * shape).toFixed(2)}), max(${phone.width}, ${Math.round(phone.height * shape)}px)`;
}
