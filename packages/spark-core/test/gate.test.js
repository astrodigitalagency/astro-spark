import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gate } from '../src/gate.js';

const next = async (request) => new Response(new URL(request.url).pathname, { headers: { ETag: '1', 'X-Robots-Tag': 'noindex' } });
const store = (...names) => ({ get: async (name) => (names.includes(name) ? 'yes' : null) });
const env = {};

test('http goes to https, with the same page', async () => {
  const answer = await gate(new Request('http://a.example/villa/gallery/?a=1'), env, next);
  assert.equal(answer.status, 301);
  assert.equal(answer.headers.get('Location'), 'https://a.example/villa/gallery/?a=1');
});

test('a site that is not paused, has no store, or whose store is down stays up', async () => {
  for (const PAUSED of [undefined, store(), { get: async () => Promise.reject(new Error('down')) }]) {
    const answer = await gate(new Request('https://a.example/villa/'), { ...env, PAUSED }, next);
    assert.equal(answer.status, 200);
    assert.equal(await answer.text(), '/villa/');
  }
});

test('a paused site shows the pause page on every address, and is not kept by browsers', async () => {
  const answer = await gate(new Request('https://a.example/villa/gallery/'), { ...env, PAUSED: store('villa') }, next);
  assert.equal(answer.status, 503);
  assert.equal(await answer.text(), '/villa/paused/');
  assert.equal(answer.headers.get('Cache-Control'), 'no-store, no-transform');
  assert.equal(answer.headers.get('X-Robots-Tag'), 'noindex');
});

test('a missing page stays a 404, and Cloudflare may not change it', async () => {
  const missing = async () => new Response('gone', { status: 404, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
  const answer = await gate(new Request('https://a.example/villa/nothing'), env, missing);
  assert.equal(answer.status, 404);
  assert.equal(await answer.text(), 'gone');
  assert.equal(answer.headers.get('Cache-Control'), 'no-store, no-transform');
  assert.equal(answer.headers.get('X-Robots-Tag'), 'noindex');
});

test('one paused demo leaves the others alone', async () => {
  const PAUSED = store('villa');
  for (const [path, status] of [['/villa', 503], ['/villa/', 503], ['/cafe/', 200], ['/villa-two/', 200], ['/', 200]]) {
    assert.equal((await gate(new Request(`https://a.example${path}`), { PAUSED }, next)).status, status, path);
  }
});

test('a client site has its name in SITE, and its folders are only pages', async () => {
  const PAUSED = store('client');
  const answer = await gate(new Request('https://client.example/gallery/'), { SITE: 'client', PAUSED }, next);
  assert.equal(answer.status, 503);
  assert.equal(await answer.text(), '/paused/');
  assert.equal((await gate(new Request('https://other.example/client/'), { SITE: 'other', PAUSED }, next)).status, 200);
});

test('a folder that is no site stays a 404, also when a client with that name is paused', async () => {
  const missing = async () => new Response('gone', { status: 404 });
  assert.equal((await gate(new Request('https://a.example/client/'), { PAUSED: store('client') }, missing)).status, 404);
});
