// The privacy text, the same on every site. Not for the owner to edit: a change here is a change for every client, and a lawyer reads it first.
// NOTE: check: not read by a lawyer yet.
export const updated = '2026-12-26';

export const short = ['We collect what you send us.', 'We do not sell your data.', 'You can have it corrected or deleted.'];

const keep = (text: string) => text.replaceAll(' ', '\u00a0');

export const parts = (who: { business: string; street: string; province: string; email: string; whatsapp: string }) => [
  { title: 'Who we are', text: [`${who.business}, ${who.street}, ${who.province}, Indonesia. Questions about your data: ${who.email} or ${keep(who.whatsapp)}.`] },
  {
    title: 'What we collect',
    text: [
      'When you write to us: your name, your number or email address, your dates and your message. When you book: the names of the guests and your payment records. We do not see or store your card or bank login details.',
      'When you visit this site and say yes to cookies: Google Analytics records the pages you see, the links you click, how you found us, your device and browser, and roughly where you are. If you say no, it does not start.',
    ],
  },
  { title: 'Why we use it', text: ['To answer you, to have the house ready when you arrive, and to keep the records the law asks for. Nothing else without asking you first.'] },
  {
    title: 'Who else sees it',
    text: ['Only the services we need: website hosting (Cloudflare), Google Analytics if you say yes to cookies, WhatsApp and email for messages, and our bank for payments. Some of them store data outside Indonesia. We do not sell your data.'],
  },
  { title: 'How long we keep it', text: ['Messages without a booking: 12 months. Bookings and payments: 10 years, as tax law asks. Google Analytics: up to 14 months after your last visit.'] },
  {
    title: 'Your rights',
    text: ['Under Indonesia’s Personal Data Protection Law (Law No. 27 of 2022) you can ask what we hold about you, have it corrected or deleted, and take back your consent. Write to us and we do it within 3 days.'],
  },
  { title: 'Changes', text: ['If this page changes, we change the date at the top.'] },
];
