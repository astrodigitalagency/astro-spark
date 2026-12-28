// The parts of a villa site in the client dashboard. FigCraft page "09 Client dashboard", "02 My site".
// `pnpm build` writes it to dashboard.json, together with the fields. Not here = stays with us: Google titles, logo, map point,
// the names, the WhatsApp message of the booking, the closing block and the page "not found".
import { writeFileSync } from 'node:fs';
import { dashboardFile, type Design } from 'spark-core/dashboard';
import { sections, villa } from './fields.ts';

const design: Design = {
  photo: 'top:photo',
  pages: {
    home: { name: 'Home', path: '/' },
    house: { name: 'The house', path: '/{villa}/' },
    experiences: { name: 'Experiences', path: '/experiences/' },
    gallery: { name: 'Photos', path: '/gallery/' },
    location: { name: 'Location', path: '/location/' },
  },
  // NOTE: invented, check: every `where` except the one of the introduction.
  parts: {
    prices: {
      name: 'Prices', about: '{villa:rates.seasons|season|seasons}', where: 'On Home, below the photos.', icon: 'tag', page: 'home',
      fields: ['villa:rates.seasons', 'villa:rates.title', 'villa:rates.included'], wholeYear: 'villa:rates.seasons',
    },
    photos: {
      name: 'Photos', about: '{gallery:groups.photos|photo|photos}', where: 'On Home and on the page Photos.', icon: 'photo', page: 'gallery',
      fields: ['gallery:title', 'gallery:home', 'gallery:groups'],
    },
    contact: {
      name: 'Contact and hours', about: 'WhatsApp, email, Instagram', where: 'On the page Location, and behind every WhatsApp button.', icon: 'phone', page: 'location',
      fields: ['contact:whatsapp', 'contact:email', 'contact:instagram', 'contact:instagramName', 'contact:hours'],
    },
    top: { name: 'Top of the page', about: 'Headline and large photo', where: 'The first thing visitors see on Home.', photo: 'top:photo', page: 'home', fields: ['top:headline', 'top:photo'] },
    introduction: { name: 'Introduction', about: 'Texts and photo', where: 'On Home, below the large photo.', photo: 'intro:photo', page: 'home', fields: ['intro:lead', 'intro:text', 'intro:photo'] },
    review: { name: 'Review', about: '{villa:review.rating} on Google', where: 'On Home, below the prices.', icon: 'star', page: 'home', fields: ['villa:review'] },
    guests: {
      name: 'Guests', about: '{villa:booking.most} at most', where: 'On Home, in the booking sentence and the facts of the house.', icon: 'people', page: 'home',
      fields: ['villa:booking.most', 'villa:booking.guests'], atMost: { 'villa:booking.guests': 'villa:booking.most' },
    },
    bedrooms: { name: 'Bedrooms', about: '{villa:bedrooms.rooms|room|rooms}', where: 'On Home and on the page The house.', photo: 'villa:bedrooms.rooms.photo', page: 'house', fields: ['villa:bedrooms'] },
    living: { name: 'Living areas', about: '{villa:living.places|place|places}', where: 'On the page The house, below the bedrooms.', photo: 'villa:living.photo', page: 'house', fields: ['villa:living'] },
    pool: { name: 'Pool and garden', about: 'Text and photo', where: 'On the page The house, below the living areas.', photo: 'villa:pool.photo', page: 'house', fields: ['villa:pool'] },
    inside: { name: 'What is in the house', about: '{villa:inside.lists|list|lists}', where: 'On the page The house, below the pool.', icon: 'list', page: 'house', fields: ['villa:inside'] },
    times: { name: 'Check-in and check-out', about: 'From {villa:times.arrive}, until {villa:times.leave}', where: 'On the page The house, near the end.', icon: 'clock', page: 'house', fields: ['villa:times'] },
    experiences: {
      name: 'Experiences', about: '{experiences:list|thing|things} to do', where: 'On the page Experiences, and three of them on Home.', photo: 'experiences:list.photo', page: 'experiences',
      fields: ['experiences:headline', 'experiences:text', 'experiences:list', 'experiences:title', 'experiences:note', 'experiences:message'],
    },
    location: {
      name: 'Location', about: 'Address and distances', where: 'On the page Location, and in short on Home.', icon: 'pin', page: 'location',
      fields: ['location:headline', 'location:talk', 'villa:location.title', 'villa:location.text', 'villa:location.street', 'villa:location.area', 'villa:location.postcode', 'location:ways', 'villa:location.distances', 'location:photo'],
    },
    questions: { name: 'Questions', about: '{questions:list|question|questions}', where: 'On Home, near the end.', icon: 'question', page: 'home', fields: ['questions:title', 'questions:list'] },
  },
  groups: [
    { id: 'used', name: 'Used most', icon: 'star', parts: ['prices', 'photos', 'contact'] },
    { id: 'home', name: 'Home', icon: 'house', parts: ['top', 'introduction', 'review'] },
    { id: 'house', name: 'The house', icon: 'bed', parts: ['guests', 'bedrooms', 'living', 'pool', 'inside', 'times'] },
    { id: 'other', name: 'Other pages', icon: 'globe', parts: ['experiences', 'location', 'questions'] },
  ],
  menu: [
    {
      name: 'Website',
      items: [
        { icon: 'house', label: 'Home', to: '#home' },
        { icon: 'bed', label: 'The house', to: '#house' },
        { icon: 'wave', label: 'Experiences', to: 'experiences' },
        { icon: 'photo', label: 'Photos', to: 'photos' },
        { icon: 'pin', label: 'Location', to: 'location' },
      ],
    },
    {
      name: 'Details',
      items: [
        { icon: 'tag', label: 'Prices', to: 'prices' },
        { icon: 'phone', label: 'Contact and hours', to: 'contact' },
        { icon: 'question', label: 'Questions', to: 'questions' },
      ],
    },
  ],
};

writeFileSync(new URL('../dashboard.json', import.meta.url), dashboardFile(design, { ...sections, villa }));
