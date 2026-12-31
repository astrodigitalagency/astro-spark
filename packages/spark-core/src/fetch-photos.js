// Gets the photos a client added in the dashboard: they are in our photo store, not in the repo of the site.
import { access, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { parse } from 'yaml';

// The same names as photo() and image() in fields.ts let through: no dots or slashes that lead out of the folder.
const name = /^[a-z0-9][a-z0-9/_-]*\.(jpg|jpeg|png|webp|avif|svg)$/;

/** Every photo, logo and icon a content file names. */
export function photosIn(value) {
  if (typeof value === 'string') return name.test(value) ? [value] : [];
  return value && typeof value === 'object' ? Object.values(value).flatMap(photosIn) : [];
}

async function get(address, tries = 3) {
  try {
    const response = await fetch(address, { signal: AbortSignal.timeout(30_000) });
    if (response.ok && response.headers.get('content-type')?.startsWith('image/')) return new Uint8Array(await response.arrayBuffer());
    const why = response.ok ? 'not a photo' : String(response.status);
    // Not there is an answer; a store that has a problem may be back in a moment.
    if (response.status < 500 && response.status !== 429) return why;
    if (tries === 1) return why;
  } catch (error) {
    if (tries === 1) return String(error);
  }
  await new Promise((done) => setTimeout(done, 1000));
  return get(address, tries - 1);
}

/**
 * Puts every photo that the content names and `folder` does not have in `folder`. Stops the build, with the names, when one can't be found.
 * @param {string} store Address of the photos of this site, like https://assets.example.com/clients/my-villa
 * @param {string} content
 * @param {string} folder
 */
export async function fetchPhotos(store, content, folder) {
  const files = (await readdir(content, { recursive: true })).filter((file) => /\.ya?ml$/.test(file));
  const named = new Set((await Promise.all(files.map(async (file) => photosIn(parse(await readFile(join(content, file), 'utf8')))))).flat());
  const have = await Promise.all([...named].map((file) => access(join(folder, file)).then(() => true, () => false)));
  const missing = [...named].filter((_, i) => !have[i]);
  const wrong = [];
  // Ten at a time: a new site may get all its photos here.
  for (let i = 0; i < missing.length; i += 10) {
    await Promise.all(
      missing.slice(i, i + 10).map(async (file) => {
        // Cloudflare keeps "not there" for some minutes. A new address each time asks the store itself.
        const photo = await get(`${store}/${file}?${Date.now()}`);
        if (typeof photo === 'string') return wrong.push(`${file} (${photo})`);
        await mkdir(dirname(join(folder, file)), { recursive: true });
        await writeFile(join(folder, file), photo);
      }),
    );
  }
  if (wrong.length) throw new Error(`Photo not found in the repo or in ${store}: ${wrong.sort().join(', ')}`);
  return missing;
}
