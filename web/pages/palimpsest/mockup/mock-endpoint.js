// Palimpsest data access for the mockup. Server stand-in; builders do not copy it.
// The page calls get(route, params) and renders the body exactly as returned (api-standards Rule 0).
// Routes, paths and the envelope come from ../config/api.json, copied from palimpsest-v7 api/README.md.
// Errors follow v7: {ok:false, error:{code, message}}. No fallback data stands in for a failed read.
let cfgPromise = null;
const here = new URL('.', import.meta.url);
let configURL = new URL('../config/api.json', here);

export function configurePaths(paths) {
  configURL = new URL(paths.api);
  cfgPromise = null;
}

export function config() {
  if (!cfgPromise) cfgPromise = fetch(configURL).then(r => {
    if (!r.ok) throw { ok: false, error: { code: 'config_unreadable', message: 'config/api.json returned http ' + r.status + '. Fix the path, then reload.' } };
    return r.json();
  });
  return cfgPromise;
}

function query(route, params, template) {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...route.params, ...params })) {
    if (v == null) continue;
    if (!template && /^\{.+\}$/.test(String(v))) continue;
    q.set(k, v);
  }
  return q;
}

// Request line for the card's source dialog. Display only, never fetched.
export async function requestFor(name, params = {}, { template = false } = {}) {
  const route = (await config()).routes[name];
  if (!route) return null;
  if (!route.path) return 'no v7 route yet (' + name + ' is a mockup-only key)';
  const s = decodeURIComponent(query(route, params, template).toString());
  return route.method + ' ' + route.path + (s ? '?' + s : '');
}

export async function get(name, params = {}) {
  const cfg = await config();
  const route = cfg.routes[name];
  if (!route) throw { ok: false, error: { code: 'unknown_route', message: 'Route ' + name + ' is not in config/api.json. Add it there.' } };
  let url;
  if (cfg.mode === 'live') {
    if (!route.path) throw { ok: false, error: { code: 'not_found', message: name + ' has no v7 route yet.' } };
    url = new URL(route.path, cfg.base_url);
    url.search = query(route, params, false).toString();
  } else {
    if (!route.sample) throw { ok: false, error: { code: 'not_found', message: name + ' has no sample file.' } };
    url = new URL(cfg.samples_dir + name + '.json', configURL);
  }
  const r = await fetch(url);
  const body = await r.json().catch(() => null);
  if (!r.ok || (body && body.ok === false)) throw body && body.error ? body : { ok: false, error: { code: 'http_' + r.status, message: name + ' returned http ' + r.status + '.' } };
  return body;
}
