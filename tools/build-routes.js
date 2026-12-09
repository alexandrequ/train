#!/usr/bin/env node
// Calcule le tracé ferroviaire réel de chaque récit et l'enregistre dans
// stories/routes.json (polylignes encodées), utilisé par la carte du site.
//
// Points de passage : `routePoints` du récit, sinon les villes de `route`.
// Routage : OpenRailRouting (OSM, rail) → BRouter (profil rail) → segment
// droit en dernier recours (bus, ferry, ligne absente des données).
// Un récit n'est recalculé que si ses points de passage ont changé.
//
// Usage : node tools/build-routes.js [--force] [code…]

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'stories', 'routes.json');
const UA = 'railstories-route-builder/1.0';
const SIMPLIFY_M = 120;          // tolérance de simplification (mètres)
const MAX_DETOUR = 2.6;          // au-delà : tracé jugé aberrant → segment droit

const args = process.argv.slice(2);
const force = args.includes('--force');
const only = args.filter(a => !a.startsWith('--'));

// ── Coordonnées des villes (reprises de script.js) ─────────────────────────
function cityTable() {
  const src = fs.readFileSync(path.join(ROOT, 'script.js'), 'utf8');
  const m = src.match(/const CITY_TO_COORDS = (\{[\s\S]*?\n\});/);
  if (!m) throw new Error('CITY_TO_COORDS introuvable dans script.js');
  return Function(`return ${m[1]}`)();
}

// ── Géométrie ───────────────────────────────────────────────────────────────
const toRad = d => d * Math.PI / 180;
function distM(a, b) {
  const dLat = toRad(b[0] - a[0]), dLng = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}
const lengthM = pts => pts.slice(1).reduce((s, p, i) => s + distM(pts[i], p), 0);

// Douglas-Peucker (projection équirectangulaire locale, suffisante à cette échelle)
function simplify(pts, tol) {
  if (pts.length < 3) return pts;
  const lat0 = toRad(pts[0][0]);
  const xy = pts.map(p => [toRad(p[1]) * Math.cos(lat0) * 6371000, toRad(p[0]) * 6371000]);
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const stack = [[0, pts.length - 1]];
  while (stack.length) {
    const [s, e] = stack.pop();
    const [x1, y1] = xy[s], [x2, y2] = xy[e];
    const dx = x2 - x1, dy = y2 - y1, len2 = dx * dx + dy * dy || 1;
    let maxD = 0, idx = -1;
    for (let i = s + 1; i < e; i++) {
      const t = Math.max(0, Math.min(1, ((xy[i][0] - x1) * dx + (xy[i][1] - y1) * dy) / len2));
      const d = Math.hypot(xy[i][0] - (x1 + t * dx), xy[i][1] - (y1 + t * dy));
      if (d > maxD) { maxD = d; idx = i; }
    }
    if (maxD > tol) { keep[idx] = 1; stack.push([s, idx], [idx, e]); }
  }
  return pts.filter((_, i) => keep[i]);
}

// Encodage « Google polyline » (précision 5)
function encode(pts) {
  let out = '', pLat = 0, pLng = 0;
  const enc = v => { v = v < 0 ? ~(v << 1) : v << 1; let s = ''; while (v >= 0x20) { s += String.fromCharCode((0x20 | (v & 0x1f)) + 63); v >>= 5; } return s + String.fromCharCode(v + 63); };
  for (const [lat, lng] of pts) {
    const la = Math.round(lat * 1e5), ln = Math.round(lng * 1e5);
    out += enc(la - pLat) + enc(ln - pLng); pLat = la; pLng = ln;
  }
  return out;
}

// ── Routeurs ────────────────────────────────────────────────────────────────
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function getJSON(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(120000) });
      const body = await res.text();
      try { return JSON.parse(body); } catch { return null; }
    } catch { await sleep(2000 * (attempt + 1)); }
  }
  return null;
}

// Profils essayés dans l'ordre : lignes à grande vitesse comprises, puis
// réseau classique, puis toutes voies (les deux premiers évitent que les
// points en centre-ville s'accrochent à une ligne de tram isolée).
const ORR_PROFILES = ['tgv_all', 'non_tgv', 'all_tracks'];
const orr = profile => async (a, b) => {
  const url = `https://routing.openrailrouting.org/route?point=${a[0]},${a[1]}&point=${b[0]},${b[1]}&profile=${profile}&points_encoded=false`;
  const d = await getJSON(url);
  const coords = d?.paths?.[0]?.points?.coordinates;
  return coords?.length >= 2 ? coords.map(([lng, lat]) => [lat, lng]) : null;
};

async function bRouter(a, b) {
  const url = `https://brouter.de/brouter?lonlats=${a[1]},${a[0]}|${b[1]},${b[0]}&profile=rail&alternativeidx=0&format=geojson`;
  const d = await getJSON(url);
  const coords = d?.features?.[0]?.geometry?.coordinates;
  return coords?.length >= 2 ? coords.map(([lng, lat]) => [lat, lng]) : null;
}

// Un tracé est accepté s'il relie bien les deux points (à 15 km près)
// sans détour aberrant par rapport à la ligne droite.
function plausible(line, a, b) {
  if (!line) return false;
  const straight = distM(a, b);
  return distM(line[0], a) < 15000 && distM(line[line.length - 1], b) < 15000
    && lengthM(line) <= Math.max(straight * MAX_DETOUR, straight + 40000);
}

async function routeSegment(a, b) {
  if (distM(a, b) < 500) return { line: [a, b], via: 'point' };
  const routers = [...ORR_PROFILES.map(p => [`orr:${p}`, orr(p)]), ['brouter', bRouter]];
  for (const [name, fn] of routers) {
    const line = await fn(a, b);
    await sleep(400);
    if (plausible(line, a, b)) return { line, via: name };
  }
  return { line: [a, b], via: 'straight' };
}

// ── Principal ───────────────────────────────────────────────────────────────
async function main() {
  const cities = cityTable();
  const codes = JSON.parse(fs.readFileSync(path.join(ROOT, 'stories', 'index.json'), 'utf8'));
  const cache = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
  const out = {};
  let computed = 0;

  for (const code of codes) {
    const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'stories', `${code}.json`), 'utf8'));
    const waypoints = (Array.isArray(data.routePoints) && data.routePoints.length >= 2)
      ? data.routePoints
      : String(data.route || '').split('→').map(s => cities[s.trim().toLowerCase()]).filter(Boolean);
    if (waypoints.length < 2) continue;

    const key = JSON.stringify(waypoints);
    if (!force && cache[code]?.key === key && !(only.length && only.includes(code))) { out[code] = cache[code]; continue; }
    if (only.length && !only.includes(code) && cache[code]) { out[code] = cache[code]; continue; }

    const routeThrough = async pts => {
      const full = [], vias = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const { line, via } = await routeSegment(pts[i], pts[i + 1]);
        full.push(...(full.length ? line.slice(1) : line));
        vias.push(via);
      }
      const straightKm = vias.reduce((km, v, i) => km + (v === 'straight' ? distM(pts[i], pts[i + 1]) / 1000 : 0), 0);
      return { full, vias, straightKm };
    };

    // 1) Par tous les points de passage. 2) Si des segments restent droits
    // (points hors des voies), on retente départ → correspondances → arrivée
    // et on garde la version la plus fidèle aux rails.
    let best = await routeThrough(waypoints);
    if (best.straightKm > 1) {
      const stops = Array.isArray(data.stops) ? data.stops : [];
      const coarse = [waypoints[0], ...stops, waypoints[waypoints.length - 1]];
      if (coarse.length < waypoints.length) {
        const alt = await routeThrough(coarse);
        if (alt.straightKm < best.straightKm) best = alt;
      }
    }
    const { full, vias } = best;
    const simple = simplify(full, SIMPLIFY_M);
    // Tout en ligne droite = routeurs probablement indisponibles : on ne met
    // pas en cache (key null) pour réessayer au prochain lancement.
    const allStraight = vias.every(v => v === 'straight' || v === 'point');
    out[code] = { key: allStraight ? null : key, line: encode(simple), straight: vias.reduce((s, v, i) => (v === 'straight' ? [...s, i] : s), []) };
    computed++;
    const summary = vias.reduce((m, v) => (m[v] = (m[v] || 0) + 1, m), {});
    console.log(`${code.padEnd(24)} ${(lengthM(full) / 1000).toFixed(0).padStart(5)} km  ${String(simple.length).padStart(4)} pts  ${JSON.stringify(summary)}`);
  }

  fs.writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
  console.log(`${computed} tracé(s) calculé(s), ${Object.keys(out).length} au total → stories/routes.json`);
}

main().catch(e => { console.error(e); process.exit(1); });
