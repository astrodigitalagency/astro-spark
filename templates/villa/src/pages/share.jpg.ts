// The picture of Home in shared links, 1200 x 630: the headline in the sky above the photo, as on the page.
// NOTE: invented, check: not drawn in FigCraft.
import { getEntry } from 'astro:content';
import sharp from 'sharp';
import { photoPath } from '../photos';

const WIDTH = 1200;
const HEIGHT = 630;
const TOP = 90;
const safe = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

export async function GET() {
  const { headline, photo } = (await getEntry('top', 'en'))!.data;
  const [house, words] = await Promise.all([
    sharp(photoPath(photo.file)).resize(WIDTH, HEIGHT - TOP, { position: 'top' }).toBuffer(),
    sharp({
      text: {
        text: `<span foreground="#4a3b2a">${safe(headline)}</span>`,
        font: 'Instrument Serif 76',
        fontfile: 'node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff',
        rgba: true,
        width: 920,
        align: 'centre',
        spacing: -6,
      },
    }).png().toBuffer({ resolveWithObject: true }),
  ]);
  const sky = Buffer.from(`<svg width="${WIDTH}" height="180"><linearGradient id="a" x2="0" y2="1"><stop stop-color="#cdb5a3"/><stop offset="1" stop-color="#cdb5a3" stop-opacity="0"/></linearGradient><rect width="100%" height="100%" fill="url(#a)"/></svg>`);
  const picture = await sharp({ create: { width: WIDTH, height: HEIGHT, channels: 3, background: '#cdb5a3' } })
    .composite([
      { input: house, left: 0, top: TOP },
      { input: sky, left: 0, top: TOP - 1 },
      { input: words.data, left: Math.round((WIDTH - words.info.width) / 2), top: 48 },
    ])
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(picture), { headers: { 'Content-Type': 'image/jpeg' } });
}
