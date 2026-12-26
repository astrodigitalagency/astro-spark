// Seasons come back every year. Days are MM-DD; a period may run over New Year.
import { addDays, nights } from './booking.ts';

export interface Season {
  periods: { from: string; to: string }[];
  price: number;
}

const covers = ({ periods }: Season, day: string) => periods.filter(({ from, to }) => (from <= to ? day >= from && day <= to : day >= from || day <= to)).length;

/** Every day of the year is in one season, not in none and not in two. 2028 has a 29 February. */
export function everyDayOnce(seasons: Season[]) {
  for (let date = '2028-01-01'; date < '2029-01-01'; date = addDays(date, 1)) {
    if (seasons.reduce((sum, season) => sum + covers(season, date.slice(5)), 0) !== 1) return false;
  }
  return true;
}

/** Each night at the price of its own season. */
export function stayPrice(seasons: Season[], arrive: string, leave: string) {
  return Array.from({ length: nights(arrive, leave) }, (_, i) => addDays(arrive, i).slice(5)).reduce((sum, day) => sum + seasons.find((season) => covers(season, day))!.price, 0);
}

export const rupiah = (amount: number) => `Rp ${String(amount).replace(/\B(?=(\d{3})+$)/g, '.')}`;

/** "12 to 16 March, 4 nights: Rp 19.600.000", or "Holidays: 5 nights or more" when the stay is too short for a season it touches. */
export function stayText(seasons: (Season & { name: string; nights: number })[], arrive: string, leave: string, lang = 'en-GB') {
  const count = nights(arrive, leave);
  const days = Array.from({ length: count }, (_, i) => addDays(arrive, i).slice(5));
  const strictest = seasons.filter((season) => days.some((day) => covers(season, day))).sort((a, b) => b.nights - a.nights)[0];
  if (count < strictest.nights) return `${strictest.name}: ${strictest.nights} nights or more`;
  const date = (day: string, month: boolean) => new Intl.DateTimeFormat(lang, { day: 'numeric', ...(month && { month: 'long' }), timeZone: 'UTC' }).format(Date.parse(day));
  const sameMonth = arrive.slice(0, 7) === leave.slice(0, 7);
  return `${date(arrive, !sameMonth)} to ${date(leave, true)}, ${count} ${count === 1 ? 'night' : 'nights'}: ${rupiah(stayPrice(seasons, arrive, leave))}`;
}
