# astro-spark

Templates for the Spark client sites of Astro Digital, one per business type, plus `spark-core`, the plumbing they share.

- **This repo is public.** No client content, keys, settings or internal notes in it.
- Plans, decisions and status are in the private repo `astro-digital-v3` (`docs/SPARK-BUILD-PLAYBOOK.md`, `docs/DECISIONS.md`, `coordination/HANDOFF.md`). Read those first. Work item of the villa: ADV3-94.

## Layout
- `packages/spark-core`: plumbing only, never design or content. Now: `Base.astro` (head, share tags, business data, fade-in on scroll), `integration.js` (sitemap, robots.txt, security headers, review pages), `fields.ts` (kinds of content fields), `photos.ts` (the build stops at a photo smaller than its field asks for), `fetch-photos.js` (gets the photos a client added from the photo store), `slider.ts` and `slider.css` (how a slider moves; its look is in the template) and `motion.css`.
- `templates/villa`: FigCraft file `astro-digital-website-v3-design`, page `06 Spark designs`, components in `Spark Villa · Components` on `02 Components`.
  - Fields: `src/fields.ts`. Content: `src/content/en/`, one file per section, and `villas/`: every file there is a page of its own. Fixed words: `src/words.ts`, the privacy text: `src/privacy.ts`.
  - What pages share (villa, contact, links): `src/site.ts`. Every page is `Site.astro` with `Menu.astro` in it.

- `templates/restaurant` (work item ADV3-102, frozen as tag `restaurant-v1`): same FigCraft file, components in `Spark Restaurant · Components`. Now: tokens, components, `/kit`, the booking logic (`src/booking.ts`) and the fields with sample content of every page (`src/fields.ts`, `/fields`), and all pages, with the 404 and the pause page. `privateDinners.yaml`, `show: false` takes that page and its links away. Header, links and contact: `src/site.ts`. The texts on `/kit` stand in the kit itself.

## Rules
- Run: `pnpm install`, `pnpm villa`, then http://localhost:4310/kit. Restaurant: `pnpm restaurant`, http://localhost:4330/kit. Check before every commit: `pnpm build` and `pnpm test`.
- Colours and text sizes: `src/styles/tokens.css`, same names as in FigCraft. One Astro component per FigCraft component. Change the token or the component, never one page.
- Phone text styles (`M`) grow to the desktop ones between 390 and 1440 px; the headline grows on to 1920 (`L Display`). In Restaurant all text grows on to 1920 (`L` styles).
- `/kit` (all components) and `/fields` (everything an owner can edit) are in `src/review/`: dev only, never in a finished build.
- The live address is `address` in `astro.config.mjs`: a domain, or a folder of a domain. Links go through `path()` in `src/site.ts`. To test a client site at the root of a domain: `ADDRESS=https://example.com pnpm build`.
- `demo` in `astro.config.mjs` is only for our own demo: shared links advertise Spark, and search engines stay out. A client site has no `demo`.
- `analytics` in `astro.config.mjs`: the number of Google Analytics. With it the cookie notice shows and the headers let Google in; without it there is neither.
- `gate.js` in `spark-core` runs in front of every page: http to https, and the pause page (`/paused/`) when the store `PAUSED` has the name of the site. A demo has the name of its folder (`villa-design`), a client site its name in `SITE` in `wrangler.jsonc`. No store: never paused. A client site without `SITE` cannot be paused.
- Demos: Cloudflare Pages project `spark-demos`, folder `demos/`. An upload replaces everything on the address, and a domain belongs to one Pages project, so all demos go up together: `pnpm demos` in the root (builds every template and puts them in `demos/dist`), then in `demos/` `npx wrangler pages deploy --branch main`. Only with the owner's OK; `--branch test` gives a test address first. Never deploy a demo from a template folder: that takes the others offline. `functions/_middleware.js` runs the pause check in front of every page, `_routes.json` (made by the build) keeps it away from `_astro/`; each demo pauses on its own.
- Photos of a client site: `photos` in `astro.config.mjs`, `https://assets.astrodigital.agency/clients/<name of the site in the dashboard>`. A build or dev server gets every photo that the content names and `src/assets/photos/` does not have, and stops with its name when it is not there. That address is public: anyone who knows the name of a photo can open it, so nothing private goes in that store. Our demos have no `photos`.
- Client dashboard: `src/dashboard.ts` of a template says how its fields stand in parts on "My site"; a field that is in no part stays with us. `pnpm build` writes it with the fields to `dashboard.json` (`pnpm dashboard` in the template does only that), and stops when it names a field that does not exist. Commit `dashboard.json`: the dashboard reads it. Villa has it, Restaurant not yet. It needs Node 22.18 or newer.
- The security headers refuse scripts inside a page and files from other sites. Something new from outside: add it to `POLICY` in `integration.js`.
- `.is-hover`, `.is-focus` and `.is-pressed` only exist to show the states on `/kit`.
