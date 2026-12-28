// Everything a restaurant owner can edit, per section of the site: one YAML file per section, src/content/<language>/<section>.yaml
// The limits come from the design: a longer text would break a line or a card.
import { choice, count, date, email, filled, group, image, link, list, paragraph, phone, photo, rupiah, seo, text, time, yesNo } from 'spark-core/fields';
import { z } from 'astro/zod';
import { week } from './booking.ts';

const moments = (help?: string) => list('Moments', group('Moment', { time: time('Time'), text: paragraph('Text', 90) }), 2, 3, { help });

export const sections = {
  contact: group('Name and contact', {
    name: text('Name of the restaurant', 24, { help: 'As on Google Maps. Stands large at the top and bottom of every page.' }),
    logo: image('Logo', ['svg', 'png'], { help: 'White, with a see-through ground: it stands on photos and on green. Leave it out to show the name in letters.' }).optional(),
    icon: image('Site icon', ['png'], { help: 'The small picture in the browser tab and on a phone. Square, 512 px or larger.' }),
    business: text('Name of the business', 60, { help: 'The official name of the person or company that runs the restaurant. For the Privacy page.' }),
    whatsapp: phone('WhatsApp number', { help: 'All table requests go here.' }),
    email: email('Email', { help: 'Shown on the Privacy page.' }).optional(),
    instagram: group('Instagram', { link: link('Link'), name: text('Name', 31, { help: 'With the @.' }) }).optional(),
  }),

  hours: group('Opening hours', {
    meals: list(
      'Meals',
      group('Meal', {
        name: text('Name', 12),
        from: time('From'),
        until: time('Until'),
        last: time('Last time to book'),
        title: text('Title on Home', 36),
        text: paragraph('Text on Home', 160),
        wide: photo('Wide photo on Home', 'wide', 1300),
        small: list('Two small photos on Home', photo('Photo', 'tall', 900), 2, 2),
        note: paragraph('Text on Menu', 90),
      }).refine(({ from, until, last }) => from <= last && (until < from || last <= until), 'The last time to book must be between the opening and closing time'),
      1,
      3,
      { help: 'In the order of the day. Each meal has its own part on Home.' },
    ),
    closed: list('Closed every week on', choice('Day', week), 0, 6, { help: 'Guests cannot pick these days.' }),
    dates: list('Closed on these dates', date('Date'), 0, 20, { help: 'Such as Nyepi, or a private party. Guests cannot pick these dates.' }),
  }),

  top: group('Home, top', {
    seo: seo(),
    headline: paragraph('Headline', 50, { help: 'Two short lines are best.' }),
    text: paragraph('Text beside it', 150),
    photo: photo('Large photo', 'wide', 2400, { help: 'The text stands at the bottom, in white.' }),
  }),

  menu: group('Menu', {
    seo: seo(),
    title: text('Title of the page', 24),
    text: paragraph('Text beside it', 125),
    photo: photo('Large photo', 'wide', 2400),
    home: group('On Home', { title: text('Title', 32), photo: photo('Photo', 'tall', 1300) }),
    note: text('Text about the prices', 48),
    groups: list(
      'Groups',
      group('Group', {
        name: text('Name', 20),
        note: paragraph('Text under the name', 60).optional(),
        photo: photo('Photo', 'any', 1300).optional(),
        dishes: list(
          'Dishes',
          group('Dish', {
            name: text('Name', 28),
            text: paragraph('What is in it', 60).optional(),
            price: rupiah('Price'),
            per: text('Price is for', 16, { help: 'Only when it is not for one dish, such as "per 100 g".' }).optional(),
          }),
          1,
          30,
        ),
      }),
      1,
      8,
      { help: 'Home shows them as tabs, with the first six dishes of each. Start with the group you are known for.' },
    ),
  }),

  fire: group('Home, the day in the kitchen', {
    title: text('Title', 32),
    photo: photo('Large photo', 'wide', 2400, { help: 'The text stands at the bottom, in white.' }),
    moments: moments(),
  }),

  setMenus: group('Set menus', {
    title: text('Title', 32),
    text: paragraph('Text beside it', 60),
    list: list(
      'Set menus',
      group('Set menu', {
        name: text('Name', 24),
        text: paragraph('Text', 95),
        price: rupiah('Price'),
        per: text('Price is for', 16),
        photo: photo('Photo', 'tall', 1300),
      }),
      1,
      6,
      { help: 'On Home and on Menu. Three is best.' },
    ),
  }),

  booking: group('Book a table', {
    title: text('Title', 36),
    text: paragraph('Text', 110),
    quick: text('Text in the phone menu', 60, { help: 'Above the button Book a table, such as how fast you answer.' }).optional(),
    photo: photo('Photo', 'any', 1300),
    most: count('Most guests', 2, 40, { help: 'Larger groups write to you themselves.' }),
    guests: count('Guests at the start', 1, 40),
    ahead: count('Days ahead', 30, 180, { help: 'How far ahead a guest can ask for a table.' }),
    message: filled('WhatsApp message', 200, ['guests', 'day', 'time'], { help: '{guests}, {day} and {time} are filled in with the choices of the visitor.' }),
  }).refine(({ guests, most }) => guests <= most, 'More guests at the start than you can seat'),

  reviews: group('Reviews', {
    rating: z.number().min(1).max(5).multipleOf(0.1).meta({ title: 'Rating on Google', kind: 'number' }),
    count: count('Number of reviews on Google', 1, 99999),
    link: link('All reviews', { help: 'The link to your reviews on Google Maps.' }),
    list: list('Reviews', group('Review', { quote: paragraph('Review', 110, { help: 'Word for word, without quotation marks.' }), guest: text('Who', 32) }), 1, 4),
  }),

  photos: group('Home, photos', {
    list: list('Photos', photo('Photo', 'any', 1300), 3, 3, { help: 'Number 1 wide, number 2 and 3 tall.' }),
    text: text('Text beside the Instagram button', 48, { help: 'Only shown when you have Instagram.' }),
  }),

  questions: group('Questions', {
    title: text('Title', 24),
    list: list('Questions', group('Question', { question: text('Question', 48), answer: paragraph('Answer', 400) }), 1, 12),
  }),

  place: group('Where you are', {
    title: text('Title', 46),
    street: text('Street', 40),
    area: text('Village and province', 40),
    postcode: text('Postcode', 5, { least: 5 }),
    note: text('Text under the street', 40, { help: 'Beside the opening hours on Home, such as where to park.' }),
    maps: link('Google Maps', { help: 'The Share link of your restaurant on Google Maps.' }),
    pin: group('Point on the map', {
      latitude: z.number().min(-11).max(6).meta({ title: 'Latitude', kind: 'number' }),
      longitude: z.number().min(95).max(141).meta({ title: 'Longitude', kind: 'number' }),
    }),
    distances: list('Distances', group('Place', { place: text('Place', 24), distance: text('How far', 16) }), 1, 4),
  }),

  privateDinners: group('Private dinners, page', {
    show: yesNo('Show this page', { help: 'No, when you do not do private dinners: the page and the links to it are gone.' }),
    seo: seo(),
    headline: paragraph('Headline', 40, { help: 'Two short lines are best.' }),
    text: paragraph('Text beside it', 125),
    photo: photo('Large photo', 'any', 2400, { help: 'The text stands at the bottom, in white.' }),
    least: count('Guests, from', 2, 200),
    most: count('Guests, up to', 2, 200),
    party: text('Text under the guests', 32),
    price: rupiah('Price', { help: 'Is it also in your set menus? Then change it there too.' }),
    per: text('Price is for', 16),
    note: text('Text under the price', 32),
    facts: list('More facts', group('Fact', { name: text('Name', 24), text: text('Text', 32) }), 0, 2),
    evening: group('The evening', { title: text('Title', 32), photo: photo('Large photo', 'any', 2400, { help: 'The text stands at the bottom, in white.' }), moments: moments() }),
    table: group('On the table', {
      title: text('Title', 32),
      note: paragraph('Text under the title', 60),
      photo: photo('Photo', 'tall', 1300),
      dishes: list('Dishes', group('Dish', { name: text('Name', 28), text: paragraph('What is in it', 60).optional() }), 1, 8, { help: 'Without prices: all of it is included.' }),
    }),
    ask: group('Ask for a date', {
      title: text('Title', 36),
      guests: count('Guests at the start', 2, 200),
      message: filled('WhatsApp message', 200, ['guests', 'day'], { help: '{guests} and {day} are filled in with the choices of the visitor.' }),
    }),
  })
    .refine(({ least, most }) => least <= most, 'The smallest group is larger than the largest')
    .refine(({ least, most, ask }) => ask.guests >= least && ask.guests <= most, 'The guests at the start must fit between the smallest and largest group'),

  findUs: group('Find us, page', {
    seo: seo(),
    headline: paragraph('Headline', 50, { help: 'Two short lines are best.' }),
    text: paragraph('Text under the address', 60),
    photo: photo('Large photo', 'wide', 2400, { help: 'The text stands at the bottom, in white.' }),
    parking: text('Parking', 32).optional(),
    ways: list('Getting here', group('Way', { name: text('Name', 28), text: paragraph('Text', 125) }), 1, 4),
  }),

  privacy: group('Privacy, page', { seo: seo() }, { help: 'The text of the page is the same on every site and follows the law. Your name, address and number are filled in.' }),

  missing: group('Page not found', {
    title: text('Title', 40),
    text: paragraph('Text', 100),
  }),
};
