// What the client dashboard needs to know of a design: its fields, and how they stand in parts on "My site".
// A template lists its parts in src/dashboard.ts; every build writes them, with the fields, to dashboard.json.
// A field that is in no part stays with us.
import { z } from 'astro/zod';

export interface Part {
  name: string;
  /** Under the name. {file:field} is filled in, {file:list|room|rooms} counts: "4 rooms". */
  about: string;
  /** Where visitors see it, under the title of the form. */
  where: string;
  /** One of the two. The icon is a name in the dashboard, the photo a field. */
  icon?: string;
  photo?: string;
  /** Which page the preview shows. */
  page: string;
  /** As file:field, "intro:lead" or "villa:times.arrive". A group brings everything in it. */
  fields: string[];
  /** Numbers that can't be higher than another field. */
  atMost?: Record<string, string>;
  /** A list with `periods` in each thing: together they have to cover every day of the year once. */
  wholeYear?: string;
}
export interface Design {
  /** Shown on the card of the site. */
  photo: string;
  /** Name and address. {villa} is the name of that content file. */
  pages: Record<string, { name: string; path: string }>;
  parts: Record<string, Part>;
  groups: { id: string; name: string; icon: string; parts: string[] }[];
  /** The side menu. `to` is a part, or #group. */
  menu: { name: string; items: { icon: string; label: string; to: string }[] }[];
}

/** Every file:field a part, a photo or a text points to. */
const used = ({ photo, parts }: Design) => [
  photo,
  ...Object.values(parts).flatMap(({ about, photo, fields, atMost = {}, wholeYear }) => [
    ...fields,
    ...(wholeYear ? [wholeYear] : []),
    ...(photo ? [photo] : []),
    ...[...about.matchAll(/\{([^|}]+)/g)].map(([, field]) => field),
    ...Object.entries(atMost).flat(),
  ]),
];

/** The content of dashboard.json. Stops at a name that does not exist, so a renamed field can't disappear from the dashboard unseen. */
export function dashboardFile(design: Design, schemas: Record<string, z.ZodType>) {
  const fields = Object.fromEntries(Object.entries(schemas).map(([name, schema]) => [name, z.toJSONSchema(schema) as any]));
  for (const name of used(design)) {
    const [file, path = ''] = name.split(':');
    let field = fields[file];
    for (const step of path.split('.')) field = (field?.items ?? field)?.properties?.[step];
    if (!field) throw new Error(`dashboard.ts: there is no field ${name}`);
  }
  for (const [name, { page }] of Object.entries(design.parts)) if (!design.pages[page]) throw new Error(`dashboard.ts: ${name} is on ${page}, which is no page`);
  const parts = [...design.groups.flatMap(({ parts }) => parts), ...design.menu.flatMap(({ items }) => items.map(({ to }) => to))];
  for (const name of parts) if (!(name.startsWith('#') ? design.groups.some(({ id }) => `#${id}` === name) : design.parts[name])) throw new Error(`dashboard.ts: there is no part ${name}`);
  return `${JSON.stringify({ ...design, fields })}\n`;
}
