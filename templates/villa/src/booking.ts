// The booking sentence. Dates are YYYY-MM-DD, counted in UTC so no time zone moves them.
const DAY = 86_400_000;
const time = (date: string) => Date.parse(`${date}T00:00:00Z`);

export const addDays = (date: string, days: number) => new Date(time(date) + days * DAY).toISOString().slice(0, 10);
export const nights = (arrive: string, leave: string) => Math.round((time(leave) - time(arrive)) / DAY);

/** "Fri 12 March", or "Friday 12 March" when long. */
export function showDate(date: string, weekday: 'short' | 'long' = 'short', lang = 'en-GB') {
  const part = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang, { ...options, timeZone: 'UTC' }).format(time(date));
  return `${part({ weekday })} ${part({ day: 'numeric' })} ${part({ month: 'long' })}`;
}

/** Dates that have passed move on by whole weeks, so the days of the week stay the same. */
export function upcoming(arrive: string, leave: string, today: string) {
  const days = Math.max(0, Math.ceil(nights(arrive, today) / 7)) * 7;
  return { arrive: addDays(arrive, days), leave: addDays(leave, days) };
}

/** A stay is at least one night: a new arrival on or after the leaving day keeps the number of nights. */
export function keepStay(arrive: string, leave: string, before: { arrive: string; leave: string }) {
  return nights(arrive, leave) >= 1 ? leave : addDays(arrive, Math.max(1, nights(before.arrive, before.leave)));
}

export interface Stay {
  guests: string;
  arrive: string;
  leave: string;
}

/** Fills {guests}, {arrive} and {leave} in the message text of the villa. */
export const message = (text: string, stay: Stay) =>
  text.replaceAll('{guests}', stay.guests).replaceAll('{arrive}', showDate(stay.arrive, 'long')).replaceAll('{leave}', showDate(stay.leave, 'long'));

export const whatsappLink = (number: string, text: string) => `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
