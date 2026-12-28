// All demos in one upload: an upload replaces everything on the address. Run it with `pnpm demos` in the root, after which demos/dist is ready.
import { cpSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const here = new URL('.', import.meta.url);
const out = new URL('dist/', here);
rmSync(out, { recursive: true, force: true });
const builds = readdirSync(new URL('../templates/', here)).map((name) => new URL(`../templates/${name}/dist/`, here));
for (const build of builds) cpSync(build, out, { recursive: true });

// Every build brings its own copy of these three. The rules are the same, except the lines with the folder of the demo.
const lines = (file) => builds.map((build) => readFileSync(new URL(file, build), 'utf8'));
const mark = '# Names in /_astro';
const [first, ...others] = lines('_headers').map((text) => text.split(mark));
if (others.some(([rules]) => rules !== first[0])) throw new Error('The demos have different headers');
writeFileSync(new URL('_headers', out), first[0] + [first, ...others].map(([, folder]) => mark + folder).join('\n'));
const routes = lines('_routes.json').map((text) => JSON.parse(text));
writeFileSync(new URL('_routes.json', out), JSON.stringify({ ...routes[0], exclude: routes.flatMap(({ exclude }) => exclude) }));
writeFileSync(new URL('robots.txt', out), ['User-agent: *', 'Allow: /', '', ...lines('robots.txt').map((text) => text.match(/^Sitemap: .*/m)[0]), ''].join('\n'));
console.log(readdirSync(out).join(', '));
