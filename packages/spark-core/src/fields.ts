// The kinds of fields a client can edit. A template builds its content schema from these.
// z.toJSONSchema() of such a schema keeps title, description, kind and limits: the dashboard draws its forms from that.
import { z } from 'astro/zod';

interface Extra {
  /** Shown under the field. */
  help?: string;
}
const about = (title: string, kind: string, { help }: Extra) => ({ title, kind, ...(help && { description: help }) });

/** One line. A [placeholder] is refused, so none can go live. */
export const text = (title: string, most: number, extra: Extra & { least?: number } = {}) =>
  z.string().trim().min(extra.least ?? 1).max(most).regex(/^[^[\]]*$/, 'No [placeholder] texts').meta(about(title, 'text', extra));

/** More than one line. */
export const paragraph = (title: string, most: number, extra: Extra = {}) => text(title, most, extra).meta(about(title, 'paragraph', extra));

/** A text with {words} in it that the site fills in. */
export const filled = (title: string, most: number, words: string[], extra: Extra = {}) =>
  z.string().trim().max(most).regex(new RegExp(`^${words.map((word) => `(?=.*\\{${word}\\})`).join('')}.*$`), `Needs ${words.map((word) => `{${word}}`).join(', ')}`).meta(about(title, 'paragraph', extra));

/** Whole rupiah. The site writes it as "Rp 4.900.000". */
export const rupiah = (title: string, extra: Extra = {}) => z.number().int().positive().meta(about(title, 'rupiah', extra));

export const count = (title: string, least: number, most: number, extra: Extra = {}) => z.number().int().min(least).max(most).meta(about(title, 'number', extra));

/** With the country code: +62 812 0000 0000 */
export const phone = (title: string, extra: Extra = {}) => z.string().regex(/^\+\d[\d ]{7,18}$/).meta(about(title, 'phone', extra));
export const email = (title: string, extra: Extra = {}) => z.email().meta(about(title, 'email', extra));
export const link = (title: string, extra: Extra = {}) => z.url({ protocol: /^https$/ }).meta(about(title, 'link', extra));

/** A day that comes back every year, as MM-DD. */
export const day = (title: string, extra: Extra = {}) => z.string().regex(/^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/).meta(about(title, 'day', extra));

/** One date, as 2027-03-08. Between quotes in YAML. */
export const date = (title: string, extra: Extra = {}) => z.iso.date().meta(about(title, 'date', extra));

/** One of a fixed list. */
export const choice = <const T extends readonly [string, ...string[]]>(title: string, options: T, extra: Extra = {}) => z.enum(options).meta(about(title, 'choice', extra));

/** As 14:00 */
export const time = (title: string, extra: Extra = {}) => z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).meta(about(title, 'time', extra));
export const yesNo = (title: string, extra: Extra = {}) => z.boolean().meta(about(title, 'yesNo', extra));

/** A logo or site icon: one file, no text beside it. */
export const image = (title: string, endings: string[], extra: Extra = {}) => z.string().regex(new RegExp(`^[a-z0-9][a-z0-9/_-]*\\.(${endings.join('|')})$`)).meta({ ...about(title, 'image', extra), endings });

/** `file` is the name in the photo store of the site, `alt` says what is on it. */
export const photo = (title: string, shape: 'wide' | 'tall' | 'any', width: number, extra: Extra = {}) =>
  z
    .object({
      file: z.string().regex(/^[a-z0-9][a-z0-9/_-]*\.(jpg|jpeg|png|webp|avif)$/).meta({ title: 'Photo', kind: 'file' }),
      alt: text('What is on the photo', 120, { help: 'For people who cannot see it, and for Google.' }),
    })
    .meta({ ...about(title, 'photo', extra), shape, width });

export const list = <T extends z.ZodType>(title: string, item: T, least: number, most: number, extra: Extra = {}) => z.array(item).min(least).max(most).meta(about(title, 'list', extra));
export const group = <T extends z.ZodRawShape>(title: string, shape: T, extra: Extra = {}) => z.object(shape).meta(about(title, 'group', extra));

/** Title and description of a page in Google and in shared links. */
export const seo = () =>
  group('In Google and shared links', {
    title: text('Title', 60),
    description: paragraph('Description', 160, { help: 'Between 70 and 160 characters.' }).min(70),
  });
