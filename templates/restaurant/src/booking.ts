// Asking for a table. Dates are YYYY-MM-DD, times are 17:30. Everything is Bali time, also for a guest who is still at home.
const DAY = 86_400_000;
const time = (date: string) => Date.parse(`${date}T00:00:00Z`);
const minutes = (clock: string) => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3));

export interface Meal {
  name: string;
  from: string;
  until: string;
  /** The last time to book. */
  last: string;
}
export interface Rules {
  meals: Meal[];
  /** Days of the week without service: 0 is Sunday, 1 is Monday. */
  closed: number[];
}

/** Date and time in Bali. */
export function bali(now = new Date()) {
  const iso = new Date(now.getTime() + 8 * 3_600_000).toISOString();
  return { date: iso.slice(0, 10), clock: iso.slice(11, 16) };
}

/** 17:30 becomes "17.30". */
export const showTime = (clock: string) => clock.replace(':', '.');

/** "Friday 12 March" */
export function showDay(date: string, lang = 'en-GB') {
  const part = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(lang, { ...options, timeZone: 'UTC' }).format(time(date));
  return `${part({ weekday: 'long' })} ${part({ day: 'numeric' })} ${part({ month: 'long' })}`;
}

/** Every half hour from the first to the last time to book. */
export function times({ from, last }: Meal) {
  const list: string[] = [];
  for (let at = minutes(from); at <= minutes(last); at += 30) list.push(`${String(Math.floor(at / 60)).padStart(2, '0')}:${String(at % 60).padStart(2, '0')}`);
  return list;
}

/** The times that can still be booked: today, only those that have not passed. */
export const free = (meal: Meal, day: string, now: { date: string; clock: string }) => times(meal).filter((clock) => day > now.date || (day === now.date && clock > now.clock));

/** The days a guest can pick: open, and with a time left. */
export function days({ meals, closed }: Rules, now: { date: string; clock: string }, ahead = 60) {
  return Array.from({ length: ahead }, (_, i) => new Date(time(now.date) + i * DAY).toISOString().slice(0, 10)).filter(
    (day) => !closed.includes(new Date(time(day)).getUTCDay()) && meals.some((meal) => free(meal, day, now).length),
  );
}

/** Keeps the choice of the guest where it is still free. Else the last meal of the day with times left, and its fourth time: 19.00 for dinner from 17.30. */
export function pick({ meals }: Rules, wish: { day: string; meal?: string; time?: string }, now: { date: string; clock: string }) {
  const open = meals.filter((meal) => free(meal, wish.day, now).length);
  const meal = open.find(({ name }) => name === wish.meal) ?? open.at(-1)!;
  const left = free(meal, wish.day, now);
  return { day: wish.day, meal: meal.name, time: left.includes(wish.time ?? '') ? wish.time! : (left[3] ?? left.at(-1)!) };
}

/** Fills {guests}, {day} and {time} in the message text of the restaurant. */
export const message = (text: string, table: { guests: string; day: string; time: string }) =>
  text.replaceAll('{guests}', table.guests).replaceAll('{day}', showDay(table.day)).replaceAll('{time}', showTime(table.time));

export const whatsappLink = (number: string, text: string) => `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
