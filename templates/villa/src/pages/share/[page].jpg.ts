// The pictures for shared links, 1200 x 630, one per page: its headline above its photo, in the colour of the sky of Home.
// NOTE: invented, check: not drawn in FigCraft.
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { photoPath } from '../../photos';
import { read, slug, villas } from '../../site';
import { words } from '../../words';

const WIDTH = 1200;
const HEIGHT = 630;
const safe = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

interface Props {
  title: string;
  file: string;
  /** The photo has calm sky at the top, so the headline may stand in it. */
  sky?: boolean;
}

export async function getStaticPaths() {
  const [top, experiences, gallery, location] = await Promise.all([read('top'), read('experiences'), read('gallery'), read('location')]);
  const { DEMO } = import.meta.env;
  const page = (page: string, props: Props) => ({ params: { page }, props });
  // On our own demo every page is shared with the same picture.
  if (DEMO) return [page('demo', { title: DEMO.headline, file: top.photo.file, sky: true })];
  return [
    page('home', { title: top.headline, file: top.photo.file, sky: true }),
    page('experiences', { title: experiences.headline, file: experiences.list[0].photo.file }),
    page('gallery', { title: gallery.title, file: gallery.groups[0].photos[0].file }),
    page('location', { title: location.headline, file: location.photo.file }),
    page('privacy', { title: words.privacy, file: top.photo.file }),
    ...(await villas()).map((villa) => page(slug(villa), { title: villa.data.page.headline, file: villa.data.page.photo.file })),
  ];
}

export const GET: APIRoute<Props> = async ({ props: { title, file, sky } }) => {
  const words = await sharp({
    text: {
      text: `<span foreground="#4a3b2a">${safe(title)}</span>`,
      font: 'Instrument Serif 76',
      fontfile: 'node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff',
      rgba: true,
      width: 760,
      align: 'centre',
      spacing: -6,
    },
  }).png().toBuffer({ resolveWithObject: true });
  const top = sky ? 90 : words.info.height + 96;
  const picture = await sharp(photoPath(file)).resize(WIDTH, HEIGHT - top, { position: sky ? 'top' : 'centre' }).toBuffer();
  const fade = Buffer.from(`<svg width="${WIDTH}" height="180"><linearGradient id="a" x2="0" y2="1"><stop stop-color="#cdb5a3"/><stop offset="1" stop-color="#cdb5a3" stop-opacity="0"/></linearGradient><rect width="100%" height="100%" fill="url(#a)"/></svg>`);
  const out = await sharp({ create: { width: WIDTH, height: HEIGHT, channels: 3, background: '#cdb5a3' } })
    .composite([
      { input: picture, left: 0, top },
      ...(sky ? [{ input: fade, left: 0, top: top - 1 }] : []),
      { input: words.data, left: Math.round((WIDTH - words.info.width) / 2), top: 48 },
    ])
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(out), { headers: { 'Content-Type': 'image/jpeg' } });
};
