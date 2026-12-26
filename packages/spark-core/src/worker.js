// The Cloudflare Worker of a site that is only files: see gate.js.
import { gate } from './gate.js';

export default {
  /** @param {Request} request @param {any} env */
  fetch: (request, env) => gate(request, env, (wanted) => env.ASSETS.fetch(wanted)),
};
