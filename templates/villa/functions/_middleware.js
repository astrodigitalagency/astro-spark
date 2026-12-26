// Cloudflare Pages runs this in front of every page: spark-core/gate.
import { gate } from 'spark-core/gate';

export const onRequest = ({ request, env }) => gate(request, env, (wanted) => env.ASSETS.fetch(wanted));
