// The Worker's entry. Cloudflare reads every named export of this file as an entry point, so it exports only the
// handler; everything else lives in coach.js.
import { handle } from './coach.js';

export default { fetch: (request, env) => handle(request, env) };
