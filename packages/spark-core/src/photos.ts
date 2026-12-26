// Refuses photos that are smaller than their field asks for: they would show blurry.
import { z } from 'astro/zod';

interface Field {
  title?: string;
  kind?: string;
  width?: number;
  items?: Field;
  properties?: Record<string, Field>;
}

function small(field: Field, value: any, widthOf: (file: string) => number, place: string[]): string[] {
  if (value === undefined) return [];
  if (field.kind === 'photo') {
    const width = widthOf(value.file);
    return width < field.width! ? [`${value.file} is ${width} px wide, "${place.join(' > ')}" needs ${field.width} px or more.`] : [];
  }
  if (field.items) return value.flatMap((item: unknown, i: number) => small(field.items!, item, widthOf, [...place, String(i + 1)]));
  return Object.entries(field.properties ?? {}).flatMap(([name, part]) => small(part, value[name], widthOf, [...place, part.title ?? name]));
}

/** Stops the build, and names every photo in `content` that is too small for its field. `widthOf` gives the width of a file. */
export function checkPhotos(schema: z.ZodType, content: unknown, widthOf: (file: string) => number, place: string) {
  const found = small(z.toJSONSchema(schema) as Field, content, widthOf, [place]);
  if (found.length) throw new Error(`Photo too small. ${found.join(' ')}`);
}
