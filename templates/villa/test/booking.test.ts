import assert from 'node:assert/strict';
import { test } from 'node:test';
import { keepStay, message, nights, showDate, upcoming, whatsappLink } from '../src/booking.ts';

test('dates read as in the design', () => {
  assert.equal(showDate('2027-03-12'), 'Fri 12 March');
  assert.equal(showDate('2027-03-16', 'long'), 'Tuesday 16 March');
});

test('message and link', () => {
  const text = message('Hi Wayan, we are {guests}, arriving {arrive} and leaving {leave}. Is the villa free?', { guests: '4 guests', arrive: '2027-03-12', leave: '2027-03-16' });
  assert.equal(text, 'Hi Wayan, we are 4 guests, arriving Friday 12 March and leaving Tuesday 16 March. Is the villa free?');
  assert.equal(whatsappLink('+62 812 0000 0000', 'a & b'), 'https://wa.me/6281200000000?text=a%20%26%20b');
});

test('passed dates move by whole weeks, later ones stay', () => {
  const sample = ['2027-03-12', '2027-03-16'] as const;
  assert.deepEqual(upcoming(...sample, '2027-03-12'), { arrive: '2027-03-12', leave: '2027-03-16' });
  assert.deepEqual(upcoming(...sample, '2027-01-01'), { arrive: '2027-03-12', leave: '2027-03-16' });
  assert.deepEqual(upcoming(...sample, '2027-03-13'), { arrive: '2027-03-19', leave: '2027-03-23' });
});

test('leaving is always after arriving, also over a month end', () => {
  const before = { arrive: '2027-03-12', leave: '2027-03-16' };
  assert.equal(keepStay('2027-03-14', '2027-03-16', before), '2027-03-16');
  assert.equal(keepStay('2027-03-29', '2027-03-16', before), '2027-04-02');
  assert.equal(nights('2027-03-29', '2027-04-02'), 4);
});
