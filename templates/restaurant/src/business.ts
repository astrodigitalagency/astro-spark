// The restaurant as Google reads it (schema.org). No star rating: Google does not show those for a business about itself.
import type { CollectionEntry } from 'astro:content';
import { week } from './booking';

type Data<C extends 'contact' | 'hours' | 'place'> = CollectionEntry<C>['data'];

export function business(contact: Data<'contact'>, hours: Data<'hours'>, place: Data<'place'>, page: { url: string; menu: string; description: string; photos: string[] }) {
  // "Village, province"
  const area = place.area.split(', ');
  const dayOfWeek = week.filter((day) => !hours.closed.includes(day));
  return {
    '@type': 'Restaurant',
    '@id': `${page.url}#business`,
    name: contact.name,
    description: page.description,
    url: page.url,
    image: page.photos,
    telephone: contact.whatsapp,
    ...(contact.email && { email: contact.email }),
    hasMenu: page.menu,
    acceptsReservations: true,
    currenciesAccepted: 'IDR',
    address: {
      '@type': 'PostalAddress',
      streetAddress: place.street,
      addressLocality: area.slice(0, -1).join(', ') || place.area,
      addressRegion: area.at(-1),
      postalCode: place.postcode,
      addressCountry: 'ID',
    },
    geo: { '@type': 'GeoCoordinates', ...place.pin },
    hasMap: place.maps,
    openingHoursSpecification: [
      ...hours.meals.map(({ from, until }) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek, opens: from, closes: until })),
      // Closed all day: opens and closes at the same time.
      ...hours.dates.map((date) => ({ '@type': 'OpeningHoursSpecification', validFrom: date, validThrough: date, opens: '00:00', closes: '00:00' })),
    ],
    ...(contact.instagram && { sameAs: [contact.instagram.link] }),
  };
}
