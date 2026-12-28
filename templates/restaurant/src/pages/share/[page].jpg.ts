// The pictures for shared links, 1200 x 630, one per page: its headline on its photo, as at the top of the page.
// NOTE: invented, check: not drawn in FigCraft.
import type { APIRoute } from 'astro';
import sharp from 'sharp';
import { photoPath } from '../../photos';
import { read } from '../../site';
import { words } from '../../words';

const WIDTH = 1200;
const HEIGHT = 630;
const safe = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

interface Props {
  title: string;
  file: string;
}

export async function getStaticPaths() {
  const [top, menu, privateDinners, findUs] = await Promise.all([read('top'), read('menu'), read('privateDinners'), read('findUs')]);
  const { DEMO } = import.meta.env;
  const page = (page: string, props: Props) => ({ params: { page }, props });
  // On our own demo every page is shared with the same picture.
  if (DEMO) return [page('demo', { title: DEMO.headline, file: top.photo.file })];
  return [
    page('home', { title: top.headline, file: top.photo.file }),
    page('menu', { title: menu.title, file: menu.photo.file }),
    ...(privateDinners.show ? [page('private-dinners', { title: privateDinners.headline, file: privateDinners.photo.file })] : []),
    page('find-us', { title: findUs.headline, file: findUs.photo.file }),
    page('privacy', { title: words.privacy, file: top.photo.file }),
  ];
}

export const GET: APIRoute<Props> = async ({ props: { title, file } }) => {
  const letters = await sharp({
    text: {
      text: `<span foreground="#ffffff">${safe(title)}</span>`,
      font: 'Cormorant Garamond Light 84',
      fontfile: 'node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2',
      rgba: true,
      width: 1080,
      spacing: -12,
    },
  }).png().toBuffer({ resolveWithObject: true });
  const shade = Buffer.from(`<svg width="${WIDTH}" height="${HEIGHT}"><linearGradient id="a" x2="0" y2="1"><stop offset=".2" stop-color="#1e2a24" stop-opacity="0"/><stop offset="1" stop-color="#1e2a24" stop-opacity=".92"/></linearGradient><rect width="100%" height="100%" fill="url(#a)"/></svg>`);
  const out = await sharp(photoPath(file))
    .resize(WIDTH, HEIGHT)
    .composite([{ input: shade }, { input: letters.data, left: 60, top: HEIGHT - letters.info.height - 56 }])
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(out), { headers: { 'Content-Type': 'image/jpeg' } });
};
