import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { sections, villa } from './fields';

/** One file per section and language: src/content/<language>/<section>.yaml. The id is the language. */
const file = (name: string) => glob({ pattern: `*/${name}.yaml`, base: './src/content', generateId: ({ entry }) => entry.split('/')[0] });

/** The list of villas. The id is <language>/<file name>; the file name becomes the address of the villa's page. */
const villas = defineCollection({ loader: glob({ pattern: '*/villas/*.yaml', base: './src/content', generateId: ({ entry }) => entry.replace('/villas/', '/').replace(/\.yaml$/, '') }), schema: villa });

export const collections = {
  villas,
  contact: defineCollection({ loader: file('contact'), schema: sections.contact }),
  top: defineCollection({ loader: file('top'), schema: sections.top }),
  intro: defineCollection({ loader: file('intro'), schema: sections.intro }),
  experiences: defineCollection({ loader: file('experiences'), schema: sections.experiences }),
  gallery: defineCollection({ loader: file('gallery'), schema: sections.gallery }),
  location: defineCollection({ loader: file('location'), schema: sections.location }),
  questions: defineCollection({ loader: file('questions'), schema: sections.questions }),
  ending: defineCollection({ loader: file('ending'), schema: sections.ending }),
  privacy: defineCollection({ loader: file('privacy'), schema: sections.privacy }),
  missing: defineCollection({ loader: file('missing'), schema: sections.missing }),
};
