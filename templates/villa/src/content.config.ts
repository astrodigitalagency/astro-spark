import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { sections } from './fields';

/** One file per section and language: src/content/<language>/<section>.yaml. The id is the language. */
const section = <T extends (typeof sections)[keyof typeof sections]>(name: string, schema: T) =>
  defineCollection({ loader: glob({ pattern: `*/${name}.yaml`, base: './src/content', generateId: ({ entry }) => entry.split('/')[0] }), schema });

export const collections = {
  contact: section('contact', sections.contact),
  top: section('top', sections.top),
  booking: section('booking', sections.booking),
  intro: section('intro', sections.intro),
  house: section('house', sections.house),
  bedrooms: section('bedrooms', sections.bedrooms),
  extras: section('extras', sections.extras),
  photos: section('photos', sections.photos),
  rates: section('rates', sections.rates),
  review: section('review', sections.review),
  location: section('location', sections.location),
  questions: section('questions', sections.questions),
  ending: section('ending', sections.ending),
};
