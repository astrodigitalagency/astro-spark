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
