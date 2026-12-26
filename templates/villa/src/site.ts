// What every page needs from the content files: name and contact, menu, footer, and the WhatsApp link with the dates.
import { getCollection, getEntry, type CollectionEntry, type CollectionKey } from 'astro:content';
import { checkPhotos } from 'spark-core/photos';
import { addDays, message, whatsappLink } from './booking';
import { sections, villa as villaFields } from './fields';
import { photo } from './photos';
import { words } from './words';

export const lang = 'en';
export const outside = { target: '_blank', rel: 'noopener' };

/** The address of a page or file of this site. A site can live in a folder of a domain: see `address` in astro.config.mjs. */
export const path = (to: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + to;

const widthOf = (file: string) => photo(file).width;

/** The content of one section. */
export async function read<C extends Exclude<CollectionKey, 'villas'>>(section: C): Promise<CollectionEntry<C>['data']> {
  const entry = (await getEntry(section, lang)) as CollectionEntry<C> | undefined;
  if (!entry) throw new Error(`No ${section}.yaml in src/content/${lang}`);
  checkPhotos(sections[section], entry.data, widthOf, `${section}.yaml`);
  return entry.data;
}

/** The villas of the site, in the order of their file names. */
export const villas = async () => {
  const list = await getCollection('villas', ({ id }) => id.startsWith(`${lang}/`));
  if (!list.length) throw new Error(`No villa in src/content/${lang}/villas`);
  for (const { id, data } of list) checkPhotos(villaFields, data, widthOf, `${id}.yaml`);
  return list.sort((a, b) => a.id.localeCompare(b.id));
};
export const slug = (villa: CollectionEntry<'villas'>) => villa.id.split('/')[1];
export const address = (villa: CollectionEntry<'villas'>) => path(`/${slug(villa)}/`);

/** Without a villa: the first one. */
export async function site(villa?: CollectionEntry<'villas'>) {
  const [contact, ending, all] = await Promise.all([read('contact'), read('ending'), villas()]);
  const shown = villa ?? all[0];
  const { booking } = shown.data;
  // The dates of the design. Once they have passed, the scripts in Booking.astro and Menu.astro move them on by whole weeks.
  const arrive = '2027-03-12';
  const leave = addDays(arrive, booking.nights);
  const guests = booking.guests === 1 ? words.booking.one : words.booking.more.replace('{n}', String(booking.guests));
  const text = message(booking.message, { guests, arrive, leave });
  return {
    contact,
    ending,
    villa: shown.data,
    stay: { guests, arrive, leave },
    text,
    ask: { href: whatsappLink(contact.whatsapp, text), ...outside, 'data-booking-link': true },
    links: {
      house: { label: words.house, href: address(all[0]) },
      experiences: { label: words.experiences, href: path('/experiences/') },
      gallery: { label: words.gallery, href: path('/gallery/') },
      rates: { label: words.rates, href: path('/#rates') },
      location: { label: words.location, href: path('/location/') },
      questions: { label: words.questions, href: path('/#questions') },
    },
  };
}
