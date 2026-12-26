// The fixed words of the site: not for the owner to edit. A second language is a second list here.
export const words = {
  house: 'The house',
  bedrooms: 'Bedrooms',
  guests: 'Guests',
  experiences: 'Experiences',
  gallery: 'Gallery',
  rates: 'Rates',
  location: 'Location',
  questions: 'Questions',
  look: 'Look',
  plan: 'Plan',
  talk: 'Talk',
  privacy: 'Privacy',
  askDates: 'Ask for your dates',
  askTheseDates: 'Ask for these dates',
  send: 'Send on WhatsApp',
  ready: 'Your message, ready to send',
  seeHouse: 'See the house',
  allExperiences: 'See all {n}',
  allPhotos: 'See all {n} photos',
  moreReviews: 'Read more reviews',
  openMaps: 'Open in Google Maps',
  photoCount: '{n} photos',
  onePhoto: '1 photo',
  inside: 'What is in the house',
  checkIn: 'Check-in from',
  checkOut: 'Check-out until',
  howFar: 'How far is it',
  gettingHere: 'Getting here',
  whatsapp: 'WhatsApp',
  andPhone: 'and phone',
  email: 'Email',
  instagram: 'Instagram',
  answers: 'Answers',
  updated: 'Last updated {date}',
  inShort: 'In short',
  notFound: 'Page not found',
  paused: {
    title: 'This website is taking a short break.',
    text: 'It is temporarily unavailable and will be back soon.\nYou can still reach us on WhatsApp.',
    button: 'Send us a message',
  },
  cookies: {
    title: 'Can we count your visit?',
    text: 'Google Analytics shows us which pages people use. It saves cookies, so it only starts if you say yes.',
    yes: 'That’s fine',
    no: 'No, thanks',
    change: 'Change my cookie choice',
  },
  back: 'Back to the villa',
  seePhotos: 'See the photos',
  findWay: 'Find the way',
  home: 'Home',
  viewer: { photos: 'Photos, large', of: '{i} of {n}', close: 'Close', previous: 'Previous photo', next: 'Next photo' },
  previousRoom: 'Previous room',
  nextRoom: 'Next room',
  perNight: 'per night',
  nightsOrMore: '{n} nights or more',
  rating: '{rating} from {count} reviews on Google',
  booking: { guests: 'We are', arrive: 'arriving', leave: 'leaving', button: 'Ask on WhatsApp', one: '1 guest', more: '{n} guests' },
};

const numbers = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** 6 becomes "six". */
export const inWords = (n: number) => numbers[n] ?? String(n);

/** 08:00 and 21:00 become "8 in the morning until 9 at night", or "8:00 until 21:00" when short. */
export function hours({ from, until }: { from: string; until: string }, short = false) {
  const say = (time: string) => {
    const [hour, minutes] = time.split(':');
    const h = Number(hour);
    if (short) return `${h}:${minutes}`;
    const part = h < 12 ? 'in the morning' : h < 18 ? 'in the afternoon' : h < 21 ? 'in the evening' : 'at night';
    return `${h % 12 || 12}${minutes === '00' ? '' : `:${minutes}`} ${part}`;
  };
  return `${say(from)} until ${say(until)}`;
}
