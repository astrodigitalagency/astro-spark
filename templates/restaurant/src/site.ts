// What every page needs: the content files, the addresses of the pages, and name and contact.
import { getEntry, type CollectionEntry, type CollectionKey } from 'astro:content';
import { checkPhotos } from 'spark-core/photos';
import { sections } from './fields';
import { photo } from './photos';
import { words } from './words';

export const lang = 'en';
export const outside = { target: '_blank', rel: 'noopener' };

/** The address of a page or file of this site. A site can live in a folder of a domain: see `address` in astro.config.mjs. */
export const path = (to: string) => import.meta.env.BASE_URL.replace(/\/$/, '') + to;

/** The content of one section. */
export async function read<C extends CollectionKey>(section: C): Promise<CollectionEntry<C>['data']> {
  const entry = (await getEntry(section, lang)) as CollectionEntry<C> | undefined;
  if (!entry) throw new Error(`No ${section}.yaml in src/content/${lang}`);
  checkPhotos(sections[section], entry.data, (file) => photo(file).width, `${section}.yaml`);
  return entry.data;
}

export const links = {
  menu: { label: words.menu, href: path('/menu/') },
  setMenus: { label: words.setMenus, href: path('/menu/#set-menus') },
  privateDinners: { label: words.privateDinners, href: path('/private-dinners/') },
  findUs: { label: words.findUs, href: path('/find-us/') },
  questions: { label: words.questions, href: path('/find-us/#questions') },
  book: { label: words.bookTable, href: path('/#book') },
  privacy: { label: words.privacy, href: path('/privacy/') },
};
export const tel = (number: string) => `tel:${number.replaceAll(' ', '')}`;
