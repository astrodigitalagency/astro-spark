import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { sections } from './fields';

/** One file per section and language: src/content/<language>/<section>.yaml. The id is the language. */
const file = (name: string) => glob({ pattern: `*/${name}.yaml`, base: './src/content', generateId: ({ entry }) => entry.split('/')[0] });

export const collections = {
  contact: defineCollection({ loader: file('contact'), schema: sections.contact }),
  hours: defineCollection({ loader: file('hours'), schema: sections.hours }),
  top: defineCollection({ loader: file('top'), schema: sections.top }),
  menu: defineCollection({ loader: file('menu'), schema: sections.menu }),
  fire: defineCollection({ loader: file('fire'), schema: sections.fire }),
  setMenus: defineCollection({ loader: file('setMenus'), schema: sections.setMenus }),
  booking: defineCollection({ loader: file('booking'), schema: sections.booking }),
  reviews: defineCollection({ loader: file('reviews'), schema: sections.reviews }),
  photos: defineCollection({ loader: file('photos'), schema: sections.photos }),
  questions: defineCollection({ loader: file('questions'), schema: sections.questions }),
  place: defineCollection({ loader: file('place'), schema: sections.place }),
  privateDinners: defineCollection({ loader: file('privateDinners'), schema: sections.privateDinners }),
  findUs: defineCollection({ loader: file('findUs'), schema: sections.findUs }),
  privacy: defineCollection({ loader: file('privacy'), schema: sections.privacy }),
  missing: defineCollection({ loader: file('missing'), schema: sections.missing }),
};
