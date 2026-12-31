import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readdir, readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fetchPhotos, photosIn } from '../src/fetch-photos.js';

let store, server, asked;
before(async () => {
  let busy = true;
  server = createServer((request, response) => {
    asked.push(request.url);
    const [url] = request.url.split('?');
    if (url === '/clients/villa/slow.jpg' && busy) return (busy = false), response.writeHead(503).end();
    if (url === '/clients/villa/page.jpg') return response.writeHead(200, { 'Content-Type': 'text/html' }).end('<p>');
    if (/new|slow/.test(url)) return response.writeHead(200, { 'Content-Type': 'image/jpeg' }).end(`photo ${url}`);
    response.writeHead(404).end();
  });
  await new Promise((done) => server.listen(0, 'localhost', done));
  store = `http://localhost:${server.address().port}/clients/villa`;
});
after(() => server.close());

async function site(yaml) {
  asked = [];
  const root = await mkdtemp(join(tmpdir(), 'spark-'));
  await mkdir(join(root, 'content/en/villas'), { recursive: true });
  await mkdir(join(root, 'photos'));
  await writeFile(join(root, 'photos/old.jpg'), 'old');
  await writeFile(join(root, 'content/en/villas/a.yaml'), yaml);
  return [store, join(root, 'content'), join(root, 'photos')];
}

test('only names of files, never a way out of the folder', () => {
  assert.deepEqual(photosIn({ a: 'x.jpg', b: ['y-1.webp', { file: 'logo.svg' }], c: '../x.jpg', d: 'https://a.b/x.jpg', e: 'See x.jpg', f: null, g: 3 }), ['x.jpg', 'y-1.webp', 'logo.svg']);
});

test('gets only what the repo does not have, once, and tries again when the store is busy', async () => {
  const at = await site("# file: note.jpg\ntop: { file: 'new-1.jpg', alt: a }\nlist:\n  - file: old.jpg\n  - file: new-1.jpg\n  - file: slow.jpg\n");
  assert.deepEqual(await fetchPhotos(...at), ['new-1.jpg', 'slow.jpg']);
  assert.deepEqual((await readdir(at[2])).sort(), ['new-1.jpg', 'old.jpg', 'slow.jpg']);
  assert.equal(await readFile(join(at[2], 'new-1.jpg'), 'utf8'), 'photo /clients/villa/new-1.jpg');
  assert.equal(asked.length, 3);
  assert.deepEqual(await fetchPhotos(...at), []);
});

test('asks the store itself, never an old answer that was kept on the way', async () => {
  const at = await site('- file: gone.jpg\n');
  await assert.rejects(fetchPhotos(...at));
  await new Promise((later) => setTimeout(later, 5));
  await assert.rejects(fetchPhotos(...at));
  assert.equal(new Set(asked).size, 2);
});

test('stops with every name that is not a photo in the store', async () => {
  const at = await site('- file: gone.jpg\n- file: page.jpg\n- file: new-2.jpg\n');
  await assert.rejects(fetchPhotos(...at), { message: `Photo not found in the repo or in ${store}: gone.jpg (404), page.jpg (not a photo)` });
});
