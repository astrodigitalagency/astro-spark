import assert from 'node:assert/strict';
import { test } from 'node:test';
import { askDays, bali, days, free, message, openDays, pick, times, whatsappLink } from '../src/booking.ts';

const lunch = { name: 'Lunch', from: '12:00', until: '15:00', last: '14:00' };
const dinner = { name: 'Dinner', from: '17:30', until: '22:30', last: '21:00' };
const rules = { meals: [lunch, dinner], closed: ['Monday' as const], dates: ['2027-03-14'], ahead: 5 };
const early = { date: '2027-03-12', clock: '08:00' }; // a Friday

test('times as in the design', () => {
  assert.deepEqual(times(dinner), ['17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00']);
});

test('message and link as in the design', () => {
  const text = message('Hi Bara Laut, can we have a table for {guests} on {day} at {time}?', { guests: '4', day: '2027-03-12', time: '19:00' });
  assert.equal(text, 'Hi Bara Laut, can we have a table for 4 on Friday 12 March at 19.00?');
  assert.equal(whatsappLink('+62 812 0000 0000', 'a & b'), 'https://wa.me/6281200000000?text=a%20%26%20b');
});

test('Bali time, also past midnight', () => {
  assert.deepEqual(bali(new Date('2027-03-12T16:30:00Z')), { date: '2027-03-13', clock: '00:30' });
});

test('no closed days or dates, and today only while there is a time left', () => {
  assert.deepEqual(days(rules, early), ['2027-03-12', '2027-03-13', '2027-03-16']);
  assert.equal(days(rules, { ...early, clock: '20:59' })[0], '2027-03-12');
  assert.equal(days(rules, { ...early, clock: '21:00' })[0], '2027-03-13');
});

test('times that have passed today are gone, other days have all', () => {
  assert.deepEqual(free(lunch, early.date, { ...early, clock: '13:10' }), ['13:30', '14:00']);
  assert.equal(free(lunch, '2027-03-13', { ...early, clock: '23:00' }).length, 5);
  assert.equal(free(lunch, '2027-03-11', early).length, 0);
});

test('starts at dinner at 19.00, keeps a choice that is still free', () => {
  assert.deepEqual(pick(rules, { day: early.date }, early), { day: early.date, meal: 'Dinner', time: '19:00' });
  assert.deepEqual(pick(rules, { day: early.date, meal: 'Lunch', time: '12:30' }, early), { day: early.date, meal: 'Lunch', time: '12:30' });
  assert.deepEqual(pick(rules, { day: early.date, meal: 'Dinner', time: '12:30' }, early), { day: early.date, meal: 'Dinner', time: '19:00' });
  // Lunch is over: the evening instead.
  assert.deepEqual(pick(rules, { day: early.date, meal: 'Lunch', time: '12:30' }, { ...early, clock: '20:10' }), { day: early.date, meal: 'Dinner', time: '21:00' });
});

test('open days in words', () => {
  assert.equal(openDays(['Monday']), 'Tuesday to Sunday');
  assert.equal(openDays([]), 'every day');
  assert.equal(openDays(['Thursday']), 'Monday to Wednesday, Friday to Sunday');
  assert.equal(openDays(['Tuesday', 'Wednesday', 'Thursday']), 'Monday, Friday to Sunday');
});

test('a private dinner is never today', () => {
  const rules = { meals: [{ name: 'Dinner', from: '17:30', until: '22:30', last: '21:00' }], closed: ['Monday' as const], dates: ['2026-12-30'], ahead: 5 };
  assert.deepEqual(askDays(rules, { date: '2026-12-27', clock: '09:00' }), ['2026-12-29', '2026-12-31']);
});
