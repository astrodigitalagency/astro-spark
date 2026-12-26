// Everything a villa owner can edit, per section of the site.
// The site: one YAML file per section, src/content/<language>/<section>.yaml
// The villas: a list, also when there is only one. One YAML file per villa, src/content/<language>/villas/<address of its page>.yaml
// The limits come from the design: a longer text would break a line or a card.
import { count, day, email, filled, group, image, link, list, paragraph, phone, photo, rupiah, seo, text, time, yesNo } from 'spark-core/fields';
import { z } from 'astro/zod';
import { everyDayOnce } from './rates.ts';

const fact = group('Row', { label: text('Name', 20), value: text('Text', 32) });

/** Once per site. */
export const sections = {
  contact: group('Name and contact', {
    name: text('Name of the site', 40, { help: 'The name of the business, also when it has more villas.' }),
    shortName: text('Name in the logo', 16),
    logo: group('Logo', {
      file: image('Drawing', ['svg', 'png'], { help: 'With a see-through ground. Dark, because it stands on light colours.' }),
      withName: yesNo('Name under it', { help: 'No, when the name is already in the drawing.' }),
    }),
    icon: image('Site icon', ['png'], { help: 'The small picture in the browser tab and on a phone. Square, 512 px or larger.' }),
    business: text('Name of the business', 60, { help: 'The official name of the person or company that runs the villa. For the Privacy page.' }),
    whatsapp: phone('WhatsApp number', { help: 'All booking buttons go here.' }),
    email: email('Email'),
    instagram: link('Instagram').optional(),
  }),

  top: group('Home, top', {
    seo: seo(),
    headline: text('Headline', 60),
    photo: photo('Large photo', 'wide', 2400, { help: 'Calm sky at the top: the headline stands there.' }),
  }),

  intro: group('Home, introduction', {
    lead: paragraph('Large text', 180),
    text: paragraph('Small text', 150),
    photo: photo('Photo', 'tall', 1300),
  }),

  extras: group('Extras', {
    title: text('Title', 36),
    list: list(
      'Extras',
      group('Extra', {
        name: text('Name', 32),
        text: paragraph('Text', 125),
        price: text('Price', 44, { help: 'With the words around it: "Rp 150.000 per person".' }),
        photo: photo('Photo', 'wide', 1000),
      }),
      1,
      6,
    ),
  }),

  questions: group('Questions', {
    title: text('Title', 24),
    list: list('Questions', group('Question', { question: text('Question', 48), answer: paragraph('Answer', 400) }), 1, 12),
  }),

  ending: group('Home, end', {
    title: text('Title', 24),
    note: text('When you answer', 80),
    photo: photo('Photo', 'wide', 1920),
  }),
};

/** Everything that belongs to one villa. A second villa is a second file with the same fields. */
export const villa = group('Villa', {
  name: text('Name of the villa', 40, { help: 'As on Google Maps.' }),

  times: group('Check-in and check-out', {
    arrive: time('Check-in from'),
    leave: time('Check-out until'),
  }),

  booking: group('Booking sentence', {
    most: count('Most guests', 1, 30),
    guests: count('Guests at the start', 1, 30),
    nights: count('Nights at the start', 1, 30),
    message: filled('WhatsApp message', 200, ['guests', 'arrive', 'leave'], { help: '{guests}, {arrive} and {leave} are filled in with the choices of the visitor.' }),
  }).refine(({ guests, most }) => guests <= most, 'More guests at the start than fit in the villa'),

  house: group('The house', {
    title: text('Title', 24),
    facts: list('Facts', fact, 3, 8),
    photo: photo('Photo', 'wide', 1920),
  }),

  bedrooms: group('Bedrooms', {
    title: text('Title', 44),
    rooms: list(
      'Rooms',
      group('Room', {
        name: text('Name', 24),
        text: paragraph('Text', 95),
        facts: list('Facts', text('Fact', 24), 1, 3, { help: 'Bed, floor, view.' }),
        photo: photo('Photo', 'wide', 1300),
      }),
      1,
      10,
    ),
  }),

  photos: group('Photos', {
    title: text('Title', 24),
    photos: list('Photos', photo('Photo', 'any', 1300), 7, 60, { help: 'The first seven are on Home, the others only on the Gallery page. Number 1 and 7 tall, number 3 wide.' }),
  }),

  rates: group('Rates', {
    title: text('Title', 32),
    included: list('Included', text('Text', 38), 1, 6),
    seasons: list(
      'Seasons',
      group('Season', {
        name: text('Name', 20),
        when: text('When, in words', 48),
        periods: list('When, in days', group('Period', { from: day('First night'), to: day('Last night') }), 1, 4, { help: 'Used to work out the price of a stay. Together the seasons cover every day of the year once.' }),
        price: rupiah('Price per night'),
        nights: count('Nights or more', 1, 30),
      }),
      1,
      5,
    ).refine(everyDayOnce, 'Every day of the year must be in exactly one season'),
  }),

  location: group('Location', {
    title: text('Title', 46),
    text: paragraph('Text', 95),
    street: text('Street and village', 40),
    area: text('District, regency, province', 40),
    postcode: text('Postcode', 5, { least: 5 }),
    maps: link('Google Maps', { help: 'The Share link of your place on Google Maps.' }),
    pin: group('Point on the map', {
      latitude: z.number().min(-11).max(6).meta({ title: 'Latitude', kind: 'number' }),
      longitude: z.number().min(95).max(141).meta({ title: 'Longitude', kind: 'number' }),
    }),
    distances: list('Distances', group('Place', { place: text('Place', 24), distance: text('How far', 16) }), 1, 8),
  }),

  review: group('Review', {
    rating: z.number().min(1).max(5).multipleOf(0.1).meta({ title: 'Rating on Google', kind: 'number' }),
    count: count('Number of reviews on Google', 1, 99999),
    link: link('All reviews', { help: 'The link to your reviews on Google Maps.' }),
    quote: paragraph('Review', 190, { help: 'Word for word, without quotation marks.' }),
    guest: text('Who and when', 48),
    photo: photo('Photo', 'any', 1300),
  }),
});
