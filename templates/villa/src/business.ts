// The villa as Google reads it (schema.org). No star rating: Google does not show those for a business about itself.
import type { CollectionEntry } from 'astro:content';
import { rupiah } from './rates';

export function business(contact: CollectionEntry<'contact'>['data'], villa: CollectionEntry<'villas'>['data'], page: { url: string; description: string; photos: string[] }) {
  const { location, rates, times } = villa;
  // "District, regency, province"
  const area = location.area.split(', ');
  const prices = rates.seasons.map(({ price }) => price).sort((a, b) => a - b);
  return {
    '@type': 'LodgingBusiness',
    '@id': `${page.url}#business`,
    name: contact.name,
    description: page.description,
    url: page.url,
    image: page.photos,
    telephone: contact.whatsapp,
    email: contact.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: location.street,
      addressLocality: area.slice(0, -1).join(', ') || location.area,
      addressRegion: area.at(-1),
      postalCode: location.postcode,
      addressCountry: 'ID',
    },
    geo: { '@type': 'GeoCoordinates', ...location.pin },
    hasMap: location.maps,
    checkinTime: times.arrive,
    checkoutTime: times.leave,
    priceRange: [...new Set([prices[0], prices.at(-1)!])].map(rupiah).join(' to '),
    currenciesAccepted: 'IDR',
    ...(contact.instagram && { sameAs: [contact.instagram] }),
  };
}
