// Asking for a table. Dates are YYYY-MM-DD, times are 17:30. Everything is Bali time, also for a guest who is still at home.
const DAY = 86_400_000;
const time = (date: string) => Date.parse(`${date}T00:00:00Z`);
export const week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export type Weekday = (typeof week)[number];
const weekday = (date: string) => week[(new Date(time(date)).getUTCDay() + 6) % 7];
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
  /** Days of the week without service. */
  closed: Weekday[];
  /** Single dates without service, such as Nyepi. */
  dates: string[];
  /** How many days ahead a guest can ask. */
  ahead: number;
}

/** Date and time in Bali. */
export function bali(now = new Date()) {
  const iso = new Date(now.getTime() + 8 * 3_600_000).toISOString();
  return { date: iso.slice(0, 10), clock: iso.slice(11, 16) };
}

/** 17:30 becomes "17.30". */
export const showTime = (clock: string) => clock.replace(':', '.');

/** The open days in words: "Tuesday to Sunday", "Monday to Wednesday, Friday to Sunday" or "every day". */
export function openDays(closed: Weekday[]) {
  if (!closed.length) return 'every day';
  const runs: Weekday[][] = [];
  week.forEach((day, i) => {
    if (closed.includes(day)) return;
    if (i && !closed.includes(week[i - 1])) runs.at(-1)!.push(day);
    else runs.push([day]);
  });
  return runs.map((run) => (run.length > 2 ? `${run[0]} to ${run.at(-1)}` : run.join(', '))).join(', ');
}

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
export function days({ meals, closed, dates, ahead }: Rules, now: { date: string; clock: string }) {
  return Array.from({ length: ahead }, (_, i) => new Date(time(now.date) + i * DAY).toISOString().slice(0, 10)).filter(
    (day) => !closed.includes(weekday(day)) && !dates.includes(day) && meals.some((meal) => free(meal, day, now).length),
  );
}

/** The days for a private dinner: from tomorrow, because the kitchen needs a day. */
export const askDays = (rules: Rules, now: { date: string; clock: string }) => days(rules, now).filter((day) => day > now.date);

/** Keeps the choice of the guest where it is still free. Else the last meal of the day with times left, and its fourth time: 19.00 for dinner from 17.30. */
export function pick({ meals }: Pick<Rules, 'meals'>, wish: { day: string; meal?: string; time?: string }, now: { date: string; clock: string }) {
  const open = meals.filter((meal) => free(meal, wish.day, now).length);
  const meal = open.find(({ name }) => name === wish.meal) ?? open.at(-1)!;
  const left = free(meal, wish.day, now);
  return { day: wish.day, meal: meal.name, time: left.includes(wish.time ?? '') ? wish.time! : (left[3] ?? left.at(-1)!) };
}

/** Fills {guests}, {day} and {time} in the message text of the restaurant. */
export const message = (text: string, table: { guests: string; day: string; time?: string }) =>
  text.replaceAll('{guests}', table.guests).replaceAll('{day}', showDay(table.day)).replaceAll('{time}', showTime(table.time ?? ''));

export const whatsappLink = (number: string, text: string) => `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
