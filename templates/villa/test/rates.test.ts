import assert from 'node:assert/strict';
import { test } from 'node:test';
import { everyDayOnce, rupiah, stayPrice, stayText } from '../src/rates.ts';

const low = { name: 'Low season', nights: 2, price: 4_900_000, periods: [{ from: '01-06', to: '06-30' }, { from: '09-01', to: '12-17' }] };
const high = { name: 'High season', nights: 3, price: 6_500_000, periods: [{ from: '07-01', to: '08-31' }] };
const holidays = { name: 'Holidays', nights: 5, price: 8_900_000, periods: [{ from: '12-18', to: '01-05' }] };
const all = [low, high, holidays];

test('the stay of the design', () => assert.equal(rupiah(stayPrice(all, '2027-03-12', '2027-03-16')), 'Rp 19.600.000'));

test('a stay over two seasons pays each night at its own price', () => {
  assert.equal(stayPrice(all, '2027-06-29', '2027-07-02'), 2 * low.price + high.price);
  assert.equal(stayPrice(all, '2027-12-30', '2028-01-07'), 7 * holidays.price + low.price);
});

test('seasons cover every day once', () => {
  assert.equal(everyDayOnce(all), true);
  assert.equal(everyDayOnce([low, high]), false);
  assert.equal(everyDayOnce([...all, high]), false);
});

test('the line under the rates', () => {
  assert.equal(stayText(all, '2027-03-12', '2027-03-16'), '12 to 16 March, 4 nights: Rp 19.600.000');
  assert.equal(stayText(all, '2027-03-31', '2027-04-02'), '31 March to 2 April, 2 nights: Rp 9.800.000');
  assert.equal(stayText([{ ...low, nights: 1 }, high, holidays], '2027-03-11', '2027-03-12'), '11 to 12 March, 1 night: Rp 4.900.000');
});

test('a stay that is too short shows the rule, not a price', () => {
  assert.equal(stayText(all, '2027-12-22', '2027-12-23'), 'Holidays: 5 nights or more');
  assert.equal(stayText(all, '2027-12-16', '2027-12-19'), 'Holidays: 5 nights or more');
  assert.equal(stayText(all, '2027-07-05', '2027-07-07'), 'High season: 3 nights or more');
  assert.equal(stayText(all, '2027-07-05', '2027-07-08'), '5 to 8 July, 3 nights: Rp 19.500.000');
});
