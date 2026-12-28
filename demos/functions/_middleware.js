// Cloudflare Pages runs this in front of every page of every demo.
import { gate } from '../../packages/spark-core/src/gate.js';

export const onRequest = ({ request, env }) => gate(request, env, (wanted) => env.ASSETS.fetch(wanted));
