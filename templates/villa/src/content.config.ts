import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { sections, villa } from './fields';

/** One file per section and language: src/content/<language>/<section>.yaml. The id is the language. */
const section = <T extends (typeof sections)[keyof typeof sections]>(name: string, schema: T) =>
  defineCollection({ loader: glob({ pattern: `*/${name}.yaml`, base: './src/content', generateId: ({ entry }) => entry.split('/')[0] }), schema });

/** The list of villas. The id is <language>/<file name>; the file name becomes the address of the villa's page. */
const villas = defineCollection({ loader: glob({ pattern: '*/villas/*.yaml', base: './src/content', generateId: ({ entry }) => entry.replace('/villas/', '/').replace(/\.yaml$/, '') }), schema: villa });

export const collections = {
  villas,
  contact: section('contact', sections.contact),
  top: section('top', sections.top),
  intro: section('intro', sections.intro),
  extras: section('extras', sections.extras),
  questions: section('questions', sections.questions),
  ending: section('ending', sections.ending),
};
