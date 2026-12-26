import assert from 'node:assert/strict';
import { test } from 'node:test';
import { group, list, photo, text } from '../src/fields.ts';
import { checkPhotos } from '../src/photos.ts';

const schema = group('Home', {
  title: text('Title', 20),
  large: photo('Large photo', 'wide', 2400),
  rooms: list('Rooms', group('Room', { photo: photo('Photo', 'any', 1300), second: photo('Second', 'any', 1300).optional() }), 1, 9),
}).refine(() => true);
const content = { title: 'A', large: { file: 'a.jpg', alt: 'a' }, rooms: [{ photo: { file: 'b.jpg', alt: 'b' } }, { photo: { file: 'c.jpg', alt: 'c' } }] };
const widths = (sizes) => (file) => sizes[file];

test('photos that are just wide enough pass', () => checkPhotos(schema, content, widths({ 'a.jpg': 2400, 'b.jpg': 1300, 'c.jpg': 5000 }), 'home'));

test('every photo that is too small is named, with its field', () => {
  assert.throws(() => checkPhotos(schema, content, widths({ 'a.jpg': 2399, 'b.jpg': 1300, 'c.jpg': 600 }), 'home'), {
    message: 'Photo too small. a.jpg is 2399 px wide, "home > Large photo" needs 2400 px or more. c.jpg is 600 px wide, "home > Rooms > 2 > Photo" needs 1300 px or more.',
  });
});
