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
    instagramName: text('Name on Instagram', 31, { help: 'With the @. Shown on the Location page.' }).optional(),
    hours: group('When you answer', { from: time('From'), until: time('Until') }, { help: 'Bali time.' }),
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

  experiences: group('Experiences', {
    seo: seo(),
    headline: paragraph('Headline', 60),
    text: paragraph('Text beside it', 125),
    list: list(
      'Experiences',
      group('Experience', {
        name: text('Name', 32),
        text: paragraph('Text', 125),
        when: text('When or how long', 32),
        price: text('Price', 44, { help: 'With the words around it: "Rp 150.000 per person".' }),
        photo: photo('Photo', 'any', 1600, { help: 'The page shows number 2 and 3 tall, the others wide; then the same again.' }),
        home: group('On Home', { place: count('Place', 1, 6), text: paragraph('Text on Home', 125) }, { help: 'Leave this out for an experience that is only on its own page. Three on Home is best.' }).optional(),
      }),
      1,
      12,
    ),
    title: text('Title above the list on Home and above the message', 36),
    note: paragraph('Text beside the message', 100),
    message: paragraph('WhatsApp message', 200),
  }),

  gallery: group('Photos', {
    seo: seo(),
    title: text('Title', 24),
    home: list('On Home', photo('Photo', 'any', 1300), 7, 7, { help: 'Number 1 and 7 tall, number 3 wide.' }),
    groups: list(
      'Gallery',
      group('Group', {
        title: text('Title', 24),
        photos: list('Photos', photo('Photo', 'any', 1600), 1, 30, { help: 'Wide and tall photos may be mixed: the page finds a place for each. Start the first group with a wide one.' }),
      }),
      1,
      8,
    ),
  }),

  location: group('Location and contact, page', {
    seo: seo(),
    headline: paragraph('Headline', 60),
    ways: list('Getting here', group('Way', { name: text('Name', 28), text: paragraph('Text', 125) }), 1, 3),
    talk: text('Title above phone and email', 24),
    photo: photo('Photo', 'wide', 1300),
  }),

  questions: group('Questions', {
    title: text('Title', 24),
    list: list('Questions', group('Question', { question: text('Question', 48), answer: paragraph('Answer', 400) }), 1, 12),
  }),

  ending: group('Ask for dates', {
    title: text('Title on Home and Location', 24),
    question: text('Title on the other pages', 36),
    note: text('When you answer', 80),
    photo: photo('Photo', 'wide', 1920),
  }),

  privacy: group('Privacy, page', { seo: seo() }, { help: 'The text of the page is the same on every site and follows the law. Your name, address, email and number are filled in.' }),

  missing: group('Page not found', {
    title: text('Title', 40),
    text: paragraph('Text', 100),
  }),
};

/** Everything that belongs to one villa. A second villa is a second file with the same fields. */
export const villa = group('Villa', {
  name: text('Name of the villa', 40, { help: 'As on Google Maps.' }),

  times: group('Check-in and check-out', {
    arrive: time('Check-in from'),
    leave: time('Check-out until'),
    note: paragraph('Text beside the times', 100),
  }),

  page: group('Page of the villa, top', {
    seo: seo(),
    headline: paragraph('Headline', 60),
    text: paragraph('Text beside it', 125),
    photo: photo('Large photo', 'wide', 2400),
  }),

  booking: group('Booking sentence', {
    most: count('Most guests', 1, 30, { help: 'Also the first row of the facts of the house.' }),
    guests: count('Guests at the start', 1, 30),
    nights: count('Nights at the start', 1, 30),
    message: filled('WhatsApp message', 200, ['guests', 'arrive', 'leave'], { help: '{guests}, {arrive} and {leave} are filled in with the choices of the visitor.' }),
  }).refine(({ guests, most }) => guests <= most, 'More guests at the start than fit in the villa'),

  house: group('Home, the house', {
    title: text('Title', 24),
    facts: list('Facts', fact, 2, 7, { help: 'Below the number of guests, which comes from the booking sentence.' }),
    photo: photo('Photo', 'wide', 1920),
  }),

  bedrooms: group('Bedrooms', {
    title: text('Title on Home', 44),
    pageTitle: text('Title on the page of the villa', 60),
    rooms: list(
      'Rooms',
      group('Room', {
        name: text('Name', 24),
        text: paragraph('Text', 95),
        facts: list('Facts on Home', text('Fact', 24), 1, 3, { help: 'Bed, floor, view.' }),
        details: list('Facts on the page of the villa', group('Row', { label: text('Name', 16), value: text('Text', 36) }), 1, 5),
        photo: photo('Photo of the bed', 'wide', 1300),
        second: photo('Photo of the bathroom', 'tall', 1300),
      }),
      1,
      10,
    ),
  }),

  living: group('Living areas', {
    title: text('Title', 36),
    photo: photo('Photo', 'tall', 1300),
    places: list('Places', group('Place', { name: text('Name', 24), text: paragraph('Text', 100) }), 1, 4),
  }),

  pool: group('Pool and garden', {
    title: text('Title', 80),
    text: paragraph('Text', 200),
    photo: photo('Large photo', 'wide', 2400),
  }),

  inside: group('What is in the house', {
    lists: list('Lists', group('List', { name: text('Name', 24), items: list('Items', text('Item', 36), 1, 8) }), 1, 8),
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
    distances: list('Distances', group('Place', { place: text('Place', 28), distance: text('How far', 16), home: yesNo('Also on Home') }), 1, 8),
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
