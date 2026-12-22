// ─── I18N & BASE PATH ─────────────────────────────────────────────────────────
const BASE = (typeof window.RS_BASE !== 'undefined') ? window.RS_BASE : '';

// ─── CARTO (basemap tiles) ─────────────────────────────────────────────────────
// Free key from https://carto.com/basemaps/apikey — domain-restricted to railstories.eu/localhost
const CARTO_API_KEY = 'cb1_30ln_1_f0a176d493370de048542df6';

// ─── UNSPLASH (hero fallback) ──────────────────────────────────────────────────
// Free key from https://unsplash.com/developers — 50 req/hour, attribution required
const UNSPLASH_KEY = '';
const T = Object.assign({
  departure:  'Départ',
  arrival:    'Arrivée',
  highlights: 'Coups de cœur',
  storyLinkLabel: 'Le récit de Mathilde →',
  back:       'Retour',
  by:         'Par',
  mapError:   'Impossible de charger la carte. Vérifie ta connexion.',
  bonsPlans:  'Bons plans',
  interrailNote: 'Couvert par le pass Interrail — valable dans 33 pays européens',
  readStory:  'Lire le récit',
  noStories:  'Aucun récit pour le moment.',
  notFound:   'Récit introuvable.',
  photo:      'Photo',
}, typeof window.RS_I18N !== 'undefined' ? window.RS_I18N : {});

// ─── FORMULAIRE NATIF (Je monte à bord / All Aboard) ─────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const form       = document.getElementById('rs-story-form');
  const successDiv = document.getElementById('rs-form-success');
  const resetBtn   = document.getElementById('rs-form-reset');
  const submitBtn  = document.getElementById('rs-form-submit');
  const msgDiv     = document.getElementById('rs-form-msg');
  const durInput   = document.getElementById('rs-dur-input');
  const durH       = document.getElementById('rs-dur-h');
  const durM       = document.getElementById('rs-dur-m');

  if (!form) return;

  if (durInput) {
    durInput.addEventListener('change', () => {
      const m = durInput.value.match(/^(\d{1,2})[h:](\d{2})$/);
      if (m) { if (durH) durH.value = m[1]; if (durM) durM.value = m[2]; }
    });
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const origLabel = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>';
    if (msgDiv) msgDiv.className = 'alert d-none mb-3';
    try {
      await fetch(form.action, { method: 'POST', body: new FormData(form), mode: 'no-cors' });
      form.style.display = 'none';
      if (successDiv) successDiv.classList.remove('d-none');
    } catch {
      if (msgDiv) {
        msgDiv.className = 'alert alert-danger mb-3';
        msgDiv.textContent = 'Une erreur s\'est produite. Envoie ton récit à contact@railstories.eu';
      }
      submitBtn.disabled = false;
      submitBtn.innerHTML = origLabel;
    }
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      form.reset(); form.style.display = '';
      if (successDiv) successDiv.classList.add('d-none');
      if (msgDiv) msgDiv.className = 'alert d-none mb-3';
    });
  }

  const shareModal = document.getElementById('shareModal');
  if (shareModal) {
    shareModal.addEventListener('hidden.bs.modal', () => {
      form.reset(); form.style.display = '';
      if (successDiv) successDiv.classList.add('d-none');
      if (msgDiv) msgDiv.className = 'alert d-none mb-3';
    });
  }
});

// ─── NAV: active link on scroll ───────────────────────────────────────────────

const navLinks = [...document.querySelectorAll('.rs-nav-link')];
const sections = [...document.querySelectorAll('section[id], footer[id]')];
const header   = document.getElementById('site-header');

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 10);

  const scrollY = window.scrollY + 120;
  let current = '';
  sections.forEach(s => { if (s.offsetTop <= scrollY) current = s.id; });
  navLinks.forEach(a => {
    const href = a.getAttribute('href').replace('#', '');
    a.classList.toggle('is-active', href === current);
  });
}, { passive: true });

// ─── MAP DATA ─────────────────────────────────────────────────────────────────

const LANG = document.documentElement.lang === 'en' ? 'en' : 'fr';

const COUNTRY_NAMES_EN = {
  '4':'Afghanistan','8':'Albania','12':'Algeria','24':'Angola','32':'Argentina',
  '36':'Australia','40':'Austria','50':'Bangladesh','56':'Belgium','68':'Bolivia',
  '70':'Bosnia and Herzegovina','76':'Brazil','100':'Bulgaria','116':'Cambodia',
  '120':'Cameroon','124':'Canada','152':'Chile','156':'China','170':'Colombia',
  '191':'Croatia','203':'Czechia','208':'Denmark','231':'Ethiopia','233':'Estonia',
  '246':'Finland','250':'France','276':'Germany','300':'Greece',
  '320':'Guatemala','340':'Honduras','348':'Hungary','356':'India',
  '360':'Indonesia','364':'Iran','368':'Iraq','372':'Ireland','376':'Israel',
  '380':'Italy','392':'Japan','400':'Jordan','404':'Kenya','410':'South Korea',
  '422':'Lebanon','440':'Lithuania','442':'Luxembourg','458':'Malaysia',
  '484':'Mexico','499':'Montenegro','504':'Morocco','524':'Nepal',
  '528':'Netherlands','554':'New Zealand','566':'Nigeria','578':'Norway',
  '586':'Pakistan','604':'Peru','608':'Philippines','616':'Poland',
  '620':'Portugal','642':'Romania','643':'Russia','682':'Saudi Arabia',
  '688':'Serbia','703':'Slovakia','705':'Slovenia','724':'Spain',
  '752':'Sweden','756':'Switzerland','764':'Thailand','792':'Turkey',
  '428':'Latvia','804':'Ukraine','807':'North Macedonia','826':'United Kingdom',
  '840':'United States','858':'Uruguay','704':'Vietnam',
};

const COUNTRY_NAMES_FR = {
  '4':'Afghanistan','8':'Albanie','12':'Algérie','24':'Angola','32':'Argentine',
  '36':'Australie','40':'Autriche','50':'Bangladesh','56':'Belgique','68':'Bolivie',
  '70':'Bosnie-Herzégovine','76':'Brésil','100':'Bulgarie','116':'Cambodge',
  '120':'Cameroun','124':'Canada','152':'Chili','156':'Chine','170':'Colombie',
  '191':'Croatie','203':'Tchéquie','208':'Danemark','231':'Éthiopie','233':'Estonie',
  '246':'Finlande','250':'France','276':'Allemagne','300':'Grèce',
  '320':'Guatemala','340':'Honduras','348':'Hongrie','356':'Inde',
  '360':'Indonésie','364':'Iran','368':'Irak','372':'Irlande','376':'Israël',
  '380':'Italie','392':'Japon','400':'Jordanie','404':'Kenya','410':'Corée du Sud',
  '422':'Liban','440':'Lituanie','442':'Luxembourg','458':'Malaisie',
  '484':'Mexique','499':'Monténégro','504':'Maroc','524':'Népal',
  '528':'Pays-Bas','554':'Nouvelle-Zélande','566':'Nigeria','578':'Norvège',
  '586':'Pakistan','604':'Pérou','608':'Philippines','616':'Pologne',
  '620':'Portugal','642':'Roumanie','643':'Russie','682':'Arabie Saoudite',
  '688':'Serbie','703':'Slovaquie','705':'Slovénie','724':'Espagne',
  '752':'Suède','756':'Suisse','764':'Thaïlande','792':'Turquie',
  '428':'Lettonie','804':'Ukraine','807':'Macédoine du Nord','826':'Royaume-Uni',
  '840':'États-Unis','858':'Uruguay','704':'Viêt Nam',
};
const COUNTRY_NAMES = LANG === 'en' ? COUNTRY_NAMES_EN : COUNTRY_NAMES_FR;

// ─── NETTOYAGE DES DONNÉES (anti-XSS) ───────────────────────────────────────
// Les récits viennent de contributions publiques : tout texte est neutralisé,
// seul le champ `narrative` garde une liste blanche de balises de mise en forme.
const SAFE_TAGS = new Set(['P','BR','HR','STRONG','EM','B','I','U','BLOCKQUOTE','UL','OL','LI','A','H3','H4']);
function safeUrl(u) {
  return /^\s*(javascript|data|vbscript):/i.test(u) ? '' : u;
}
function sanitizeHTML(html) {
  const tpl = document.createElement('template');
  tpl.innerHTML = html; // contenu inerte : aucun script ni événement n'est exécuté
  (function walk(node) {
    [...node.childNodes].forEach(el => {
      if (el.nodeType === Node.COMMENT_NODE) { el.remove(); return; }
      if (el.nodeType !== Node.ELEMENT_NODE) return;
      if (!SAFE_TAGS.has(el.tagName)) {
        if (['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','TEMPLATE'].includes(el.tagName)) el.remove();
        else { walk(el); el.replaceWith(...el.childNodes); }
        return;
      }
      [...el.attributes].forEach(a => {
        const keep = el.tagName === 'A' && ['href','target','rel'].includes(a.name);
        if (!keep) el.removeAttribute(a.name);
      });
      if (el.tagName === 'A') {
        const href = el.getAttribute('href') || '';
        if (!/^(https?:|mailto:|#|\/)/i.test(href.trim())) el.removeAttribute('href');
        el.setAttribute('rel', 'noopener');
      }
      walk(el);
    });
  })(tpl.content);
  return tpl.innerHTML;
}
// Version anglaise du contenu : un objet `en` dans chaque récit / bon plan
// remplace les champs correspondants sur les pages /en/.
function localize(v) {
  if (Array.isArray(v)) return v.map(localize);
  if (v && typeof v === 'object') {
    const out = {};
    for (const k in v) if (k !== 'en') out[k] = localize(v[k]);
    if (LANG === 'en' && v.en && typeof v.en === 'object') Object.assign(out, localize(v.en));
    return out;
  }
  return v;
}

function cleanData(v, key) {
  if (key === undefined) v = localize(v);
  if (typeof v === 'string') {
    if (key === 'narrative') return sanitizeHTML(v);
    return safeUrl(v).replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  if (Array.isArray(v)) return v.map(x => cleanData(x, key));
  if (v && typeof v === 'object') {
    const out = {};
    for (const k in v) out[k] = cleanData(v[k], k);
    return out;
  }
  return v;
}

// ─── LIEN DE RÉSERVATION ─────────────────────────────────────────────────────
// "https://…" → tel quel · "ouigo.com/fr" → https://ouigo.com/fr ·
// "Trainline" (un seul mot) → https://www.trainline.com · texte libre → pas de lien.
function bookingInfo(booking) {
  const b = String(booking || '').trim();
  if (!b) return null;
  const label = b.replace(/^(https?:\/\/)?(www\.)?/, '').replace(/\/$/, '');
  let url = null;
  if (/^https?:\/\//i.test(b)) url = b;
  else if (/^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(b)) url = 'https://' + b;
  else if (/^[\w-]+$/.test(b)) url = `https://www.${b.toLowerCase()}.com`;
  return { url, label };
}

// ─── BONS PLANS PAR PAYS ─────────────────────────────────────────────────────
let BONS_PLANS = {};
let _bonsPlansLoaded = false;

fetch(BASE + 'bons-plans.json')
  .then(r => r.ok ? r.json() : {})
  .then(data => {
    BONS_PLANS = cleanData(data);
    _bonsPlansLoaded = true;
    if (_mapPending && _storiesLoaded) initMap();
  })
  .catch(() => {
    _bonsPlansLoaded = true;
    if (_mapPending && _storiesLoaded) initMap();
  });

// ─── VILLE → COORDONNÉES ──────────────────────────────────────────────────────
const CITY_TO_COORDS = {
  // Gares principales (récits sans routePoints)
  'lyon':          [45.761, 4.860],
  'nîmes':         [43.833, 4.366],
  'nimes':         [43.833, 4.366],
  'rennes':        [48.104, -1.672],
  'milan':         [45.486, 9.205],
  // Amérique du Nord
  'denver':        [39.739, -104.984],
  'san francisco': [37.774, -122.419],
  'emeryville':    [37.831, -122.285],
  'oakland':       [37.794, -122.272],
  'sacramento':    [38.581, -121.494],
  'chicago':       [41.878, -87.630],
  'new york':      [40.712, -74.006],
  'los angeles':   [34.052, -118.244],
  'seattle':       [47.608, -122.335],
  'portland':      [45.505, -122.675],
  // Europe
  'arosa':       [46.777, 9.678],
  'augsbourg':   [48.370, 10.898],
  'belgrade':    [44.818, 20.463],
  'berlin':      [52.520, 13.405],
  'berne':       [46.948, 7.447],
  'bilbao':      [43.263, -2.935],
  'bordeaux':    [44.838, -0.579],
  'bratislava':  [48.149, 17.108],
  'bruxelles':   [50.850, 4.352],
  'brussels':    [50.850, 4.352],
  'bâle':        [47.560, 7.589],
  'basel':       [47.560, 7.589],
  'coire':       [46.850, 9.533],
  'chur':        [46.850, 9.533],
  'cologne':     [50.933, 6.950],
  'köln':        [50.933, 6.950],
  'constance':   [47.660, 9.176],
  'konstanz':    [47.660, 9.176],
  'copenhague':  [55.676, 12.568],
  'copenhagen':  [55.676, 12.568],
  'francfort':   [50.111, 8.682],
  'frankfurt':   [50.111, 8.682],
  'grenade':     [37.177, -3.599],
  'granada':     [37.177, -3.599],
  'göteborg':    [57.709, 11.975],
  'goteborg':    [57.709, 11.975],
  'hambourg':    [53.575, 10.015],
  'hamburg':     [53.575, 10.015],
  'hendaye':     [43.357, -1.774],
  'lausanne':    [46.520, 6.632],
  'lille':       [50.629, 3.057],
  'liège':       [50.633, 5.580],
  'liege':       [50.633, 5.580],
  'ljubjlana':   [46.057, 14.506],
  'ljubljana':   [46.057, 14.506],
  'luleå':       [65.585, 22.155],
  'lulea':       [65.585, 22.155],
  'madrid':      [40.417, -3.704],
  'malmö':       [55.605, 13.004],
  'malmo':       [55.605, 13.004],
  'marseille':   [43.297, 5.370],
  'montpellier': [43.611, 3.877],
  'moscou':      [55.756, 37.617],
  'moscow':      [55.756, 37.617],
  'munich':      [48.135, 11.582],
  'münchen':     [48.135, 11.582],
  'paris':       [48.857, 2.352],
  'prague':      [50.076, 14.438],
  'riga':        [56.946, 24.106],
  'sebej':       [56.234, 28.480],
  'stockholm':   [59.329, 18.069],
  'strasbourg':  [48.573, 7.752],
  'toulouse':    [43.605, 1.444],
  'turin':       [45.070, 7.687],
  'torino':      [45.070, 7.687],
  'varsovie':    [52.230, 21.012],
  'warsaw':      [52.230, 21.012],
  'vienne':      [48.208, 16.374],
  'vienna':      [48.208, 16.374],
  'wien':        [48.208, 16.374],
  'zagreb':      [45.815, 15.982],
};

// ─── VILLE → PAYS ─────────────────────────────────────────────────────────────
const CITY_TO_COUNTRY = {
  // Belgique
  'bruxelles':'56','brussels':'56','liège':'56','liege':'56','anvers':'56','antwerp':'56','gand':'56','ghent':'56',
  // Allemagne
  'cologne':'276','köln':'276','koln':'276','hambourg':'276','hamburg':'276','berlin':'276',
  'munich':'276','münchen':'276','munchen':'276','frankfurt':'276','düsseldorf':'276','dusseldorf':'276',
  'stuttgart':'276','leipzig':'276','dresde':'276','dresden':'276','nuremberg':'276','nürnberg':'276','hanovre':'276','hannover':'276',
  // Danemark
  'copenhague':'208','copenhagen':'208','københavn':'208','aarhus':'208','odense':'208',
  // France
  'paris':'250','lille':'250','marseille':'250','lyon':'250','bordeaux':'250','toulouse':'250',
  'nice':'250','strasbourg':'250','montpellier':'250','nantes':'250','rennes':'250','grenoble':'250',
  'dijon':'250','reims':'250','metz':'250','nancy':'250',
  // Italie
  'turin':'380','torino':'380','rome':'380','roma':'380','milan':'380','milano':'380',
  'venise':'380','venezia':'380','florence':'380','firenze':'380','naples':'380','napoli':'380',
  'bologne':'380','bologna':'380','gênes':'380','genova':'380','vérone':'380','verona':'380',
  // Pologne
  'varsovie':'616','warsaw':'616','warszawa':'616','cracovie':'616','kraków':'616','krakow':'616',
  'gdansk':'616','wroclaw':'616','poznan':'616','poznań':'616',
  // Lettonie
  'riga':'428',
  // Russie
  'moscou':'643','moscow':'643','moskva':'643','sebej':'643','saint-pétersbourg':'643','saint-petersbourg':'643',
  // Suisse
  'berne':'756','bern':'756','lausanne':'756','zürich':'756','zurich':'756',
  'genève':'756','geneve':'756','geneva':'756','bâle':'756','basel':'756','lugano':'756','lucerne':'756',
  // Suède
  'stockholm':'752','göteborg':'752','goteborg':'752','malmö':'752','malmo':'752','luleå':'752','lulea':'752',
  // Espagne (Pays Basque)
  'bilbao':'724','san sebastian':'724','donostia':'724','hendaye':'250',
  // Suisse (lignes alpines)
  'coire':'756','chur':'756','arosa':'756','constance':'276','constanz':'276','konstanz':'276',
  // Pays-Bas
  'amsterdam':'528','rotterdam':'528','utrecht':'528','la haye':'528','den haag':'528',
  // Autriche
  'vienne':'40','vienna':'40','wien':'40','salzbourg':'40','salzburg':'40','innsbruck':'40','graz':'40',
  // Tchéquie
  'prague':'203','praha':'203','brno':'203',
  // Hongrie
  'budapest':'348',
  // Espagne
  'barcelone':'724','barcelona':'724','madrid':'724','valence':'724','valencia':'724',
  'grenade':'724','granada':'724','séville':'724','seville':'724','sevilla':'724','bilbao':'724',
  // Portugal
  'lisbonne':'620','lisbon':'620','porto':'620',
  // Grèce
  'athènes':'300','athens':'300','thessalonique':'300','thessaloniki':'300',
  // Roumanie
  'bucarest':'642','bucharest':'642',
  // Serbie
  'belgrade':'688','beograd':'688',
  // Bulgarie
  'sofia':'100',
  // Croatie
  'zagreb':'191','split':'191','dubrovnik':'191',
  // Slovénie
  'ljubljana':'705',
  // Slovaquie
  'bratislava':'703',
  // Lituanie
  'vilnius':'440',
  // Estonie
  'tallinn':'233',
  // Finlande
  'helsinki':'246',
  // Norvège
  'oslo':'578','bergen':'578',
  // Royaume-Uni
  'londres':'826','london':'826','edinburgh':'826','édimbourg':'826','manchester':'826','glasgow':'826',
  // Luxembourg
  'luxembourg':'442',
  // Monténégro
  'podgorica':'499',
  // Ukraine
  'kyiv':'804','kiev':'804','lviv':'804',
};

// Pays éligibles au pass Interrail global
const INTERRAIL_COUNTRIES = new Set([
  '40','56','70','100','191','203','208','233','246','250','276','826',
  '300','348','372','380','428','440','442','499','528','807',
  '578','616','620','642','688','703','705','724','752','756','792'
]);

let STORIES = {};
let STORY_INDEX = {};

// Tracés ferroviaires réels (générés par tools/build-routes.js)
let ROUTES = {};
const _routesReady = fetch(BASE + 'stories/routes.json')
  .then(r => (r.ok ? r.json() : {}))
  .then(d => { ROUTES = d || {}; })
  .catch(() => {});

function decodePolyline(str) {
  const pts = [];
  let i = 0, lat = 0, lng = 0;
  while (i < str.length) {
    for (const axis of [0, 1]) {
      let shift = 0, result = 0, b;
      do { b = str.charCodeAt(i++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
      const d = (result & 1) ? ~(result >> 1) : (result >> 1);
      if (axis === 0) lat += d; else lng += d;
    }
    pts.push([lat / 1e5, lng / 1e5]);
  }
  return pts;
}

const _decodedRoutes = {};
function railLine(slug) {
  const r = slug && ROUTES[slug];
  if (!r || !r.line) return null;
  return _decodedRoutes[slug] || (_decodedRoutes[slug] = decodePolyline(r.line));
}
let _storiesLoaded = false;
let _mapPending    = false;
let currentStoryData = null;
let _routeMap = null;
let _pendingRouteMap = null;
let activeLayer = null;
let _routeOverlays = null;
let _mapBackControl = null;
let _map = null;

function routeCoords(route) {
  if (!route) return [];
  return route.split('→').map(s => s.trim().toLowerCase())
    .map(city => CITY_TO_COORDS[city])
    .filter(Boolean);
}

// Distance (km) between two [lat, lng] points
function haversineKm(a, b) {
  const R = 6371;
  const toRad = d => d * Math.PI / 180;
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Snaps nearby points (within ROUTE_SNAP_KM) onto a shared coordinate so that
// routes drawn from independently-authored routePoints line up exactly where
// they overlap in reality, instead of drawing as near-parallel duplicates.
const ROUTE_SNAP_KM = 8;
function makeRouteSnapper() {
  const canonical = [];
  return (pt) => {
    const match = canonical.find(c => haversineKm(c, pt) < ROUTE_SNAP_KM);
    if (match) return match;
    canonical.push(pt);
    return pt;
  };
}

function initRouteMap(route) {
  const el = document.getElementById('sp-route-map');
  if (!el) return;
  const real = railLine(currentStoryData?._slug);
  const customPoints = real || currentStoryData?.routePoints;
  const coords = (customPoints && customPoints.length >= 2) ? customPoints : routeCoords(route);
  if (coords.length < 2) { el.style.display = 'none'; return; }
  if (_routeMap) { _routeMap.remove(); _routeMap = null; }
  _routeMap = L.map(el, {
    zoomControl: false, scrollWheelZoom: false,
    dragging: false, doubleClickZoom: false,
    attributionControl: false,
  });
  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/light_all/{z}/{x}/{y}{r}.png?key=' + CARTO_API_KEY, { maxZoom: 19 }).addTo(_routeMap);
  const line = L.polyline(coords, real
    ? { color: '#2f4858', weight: 3, opacity: 0.9, lineJoin: 'round' }
    : { color: '#2f4858', weight: 2.5, opacity: 0.85, dashArray: '6 4' }).addTo(_routeMap);
  const markerPoints = customPoints ? [coords[0], coords[coords.length - 1]] : coords;
  markerPoints.forEach(c => {
    L.circleMarker(c, { radius: 5, fillColor: '#2f4858', color: '#fff', weight: 2, fillOpacity: 1 }).addTo(_routeMap);
  });
  _routeMap.fitBounds(line.getBounds(), { padding: [18, 18] });
}
let activeCode       = null;

function buildStoryIndex() {
  const index = {};
  Object.entries(STORIES).forEach(([slug, data]) => {
    const countryCode = data.countryCode || slug;
    if (!index[countryCode]) index[countryCode] = [];
    if (!index[countryCode].some(([s]) => s === slug)) index[countryCode].push([slug, data]);
    if (data.route) {
      const parts = data.route.split('→').map(c => c.trim().toLowerCase());
      const depCountry = CITY_TO_COUNTRY[parts[0]] || countryCode;
      const arrCountry = CITY_TO_COUNTRY[parts[parts.length - 1]] || countryCode;
      if (depCountry !== countryCode) {
        if (!index[depCountry]) index[depCountry] = [];
        if (!index[depCountry].some(([s]) => s === slug)) index[depCountry].push([slug, data]);
      }
      parts.forEach(city => {
        const cc = CITY_TO_COUNTRY[city];
        if (cc && cc !== countryCode && cc !== depCountry && cc !== arrCountry) {
          if (!index[cc]) index[cc] = [];
          if (!index[cc].some(([s]) => s === slug)) index[cc].push([slug, data]);
        }
      });
    }
  });
  return index;
}

if (!window.RS_STORY_PAGE) {
  fetch(BASE + 'stories/index.json')
    .then(r => r.json())
    .then(codes => _routesReady.then(() => codes))
    .then(codes => Promise.allSettled(
      codes.map(code =>
        fetch(BASE + `stories/${code}.json`).then(r => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.json();
        }).then(data => [code, Object.assign(cleanData(data), { _slug: code })])
      )
    ))
    .then(results => {
      // Keep every valid story; one broken/missing file must not hide the others.
      const entries = results
        .filter(result => result.status === 'fulfilled')
        .map(result => result.value);

      STORIES = Object.fromEntries(entries);
      STORY_INDEX = buildStoryIndex();
      _storiesLoaded = true;
      if (_mapPending && _bonsPlansLoaded) initMap();
      renderRecitsSection();
      openStoryFromHash();

      const failed = results.filter(result => result.status === 'rejected').length;
      if (failed) console.error(`${failed} récit(s) n'ont pas pu être chargés`);
    })
    .catch(() => {
      _storiesLoaded = true;
      if (_mapPending && _bonsPlansLoaded) initMap();
      console.error('Impossible de charger les récits');
    });
}

// ─── DEEP LINK ────────────────────────────────────────────────────────────────

function openStoryFromHash() {
  const code = new URLSearchParams(window.location.search).get('story');
  if (!code) return;
  window.location.replace(`histoire/${encodeURIComponent(code)}/`);
}

// ─── MAP ──────────────────────────────────────────────────────────────────────

function showMapPanel(code, countryName) {
  const panelEl = document.getElementById('rs-map-panel');
  const titleEl  = document.getElementById('rs-map-panel-title');
  const bodyEl   = document.getElementById('rs-map-panel-body');
  if (!panelEl || !bodyEl) return;
  const content = renderBonsPlansSection(code);
  if (!content) return;
  titleEl.textContent = countryName;
  bodyEl.innerHTML = content;
  panelEl.classList.remove('rs-map-panel--hidden');
  if (_map) setTimeout(() => _map.invalidateSize(), 280);
}

function hideMapPanel() {
  const panelEl = document.getElementById('rs-map-panel');
  if (!panelEl) return;
  panelEl.classList.add('rs-map-panel--hidden');
  if (_map) setTimeout(() => _map.invalidateSize(), 280);
}

function showCountryRoutes(map, storiesForCode) {
  if (_routeOverlays) { _routeOverlays.remove(); _routeOverlays = null; }
  _routeOverlays = L.layerGroup().addTo(map);

  // Collect valid routes, snapping nearby points from different stories onto
  // the same coordinate so shared track sections overlap exactly
  const snap = makeRouteSnapper();
  const storyRoutes = [];
  storiesForCode.forEach(([slug, data]) => {
    const real = railLine(slug);
    if (real) { storyRoutes.push({ slug, data, coords: real, real: true }); return; }
    const raw = (data.routePoints && data.routePoints.length >= 2)
      ? data.routePoints : routeCoords(data.route);
    if (raw.length >= 2) storyRoutes.push({ slug, data, coords: raw.map(snap) });
  });

  // Real rail geometry: drawn as is (shared tracks overlap naturally).
  // Fallback (no geometry): each physical segment drawn once, dashed.
  const seenSegs = new Set();
  storyRoutes.forEach(({ coords, real }) => {
    if (real) {
      L.polyline(coords, { color: '#2f4858', weight: 3, opacity: 0.85, lineJoin: 'round' }).addTo(_routeOverlays);
      return;
    }
    for (let i = 0; i < coords.length - 1; i++) {
      const a = coords[i], b = coords[i + 1];
      const key = `${a[0]},${a[1]}|${b[0]},${b[1]}`;
      const keyR = `${b[0]},${b[1]}|${a[0]},${a[1]}`;
      if (!seenSegs.has(key) && !seenSegs.has(keyR)) {
        seenSegs.add(key);
        L.polyline([a, b], { color: '#2f4858', weight: 3, opacity: 0.85, dashArray: '6 4' }).addTo(_routeOverlays);
      }
    }
  });

  // Per-story: invisible hit area + tooltip + hover highlight
  const seenMarkers = new Set();
  storyRoutes.forEach(({ slug, data, coords }) => {
    const parts = (data.route || data.name).split('→').map(s => s.trim());
    const ticketHtml = `
      <div class="rs-rt">
        <div class="rs-rt-stripe"></div>
        <div class="rs-rt-body">
          <div class="rs-rt-station">
            <span class="rs-rt-label">${T.departure}</span>
            <span class="rs-rt-city">${parts[0]}</span>
          </div>
          <div class="rs-rt-connector">
            <span class="rs-rt-dash"></span>
            <i class="bi bi-train-front-fill rs-rt-train"></i>
            <span class="rs-rt-dash"></span>
          </div>
          <div class="rs-rt-station rs-rt-station--arr">
            <span class="rs-rt-label">${T.arrival}</span>
            <span class="rs-rt-city">${parts[parts.length - 1]}</span>
          </div>
        </div>
      </div>`;
    let highlight = null;
    L.polyline(coords, { color: '#2f4858', weight: 20, opacity: 0, className: 'rs-route-hit' })
      .bindTooltip(ticketHtml, { sticky: true, className: 'rs-route-ticket', direction: 'top', offset: [0, -6] })
      .on('mouseover', () => { highlight = L.polyline(coords, { color: '#1e2f39', weight: 5, opacity: 1 }).addTo(_routeOverlays); })
      .on('mouseout',  () => { if (highlight) { highlight.remove(); highlight = null; } })
      .on('click', (e) => { L.DomEvent.stopPropagation(e); window.location.href = `${BASE}histoire/${encodeURIComponent(slug)}/`; })
      .addTo(_routeOverlays);

    // Endpoint markers (deduplicated)
    [coords[0], coords[coords.length - 1]].forEach(c => {
      const mk = `${c[0]},${c[1]}`;
      if (seenMarkers.has(mk)) return;
      seenMarkers.add(mk);
      L.circleMarker(c, { radius: 5, fillColor: '#2f4858', color: '#fff', weight: 2, fillOpacity: 1 })
        .on('click', (e) => { L.DomEvent.stopPropagation(e); window.location.href = `${BASE}histoire/${encodeURIComponent(slug)}/`; })
        .addTo(_routeOverlays);
    });
  });
}

function showMapBack(map) {
  if (_mapBackControl) return;
  _mapBackControl = L.control({ position: 'topleft' });
  _mapBackControl.onAdd = () => {
    const div = L.DomUtil.create('div', 'rs-map-back-btn');
    div.innerHTML = `<i class="bi bi-arrow-left"></i> ${T.back}`;
    L.DomEvent.disableClickPropagation(div);
    L.DomEvent.on(div, 'click', () => {
      if (_routeOverlays) { _routeOverlays.remove(); _routeOverlays = null; }
      map.setView([52, 12], 3, { animate: true });
      activeLayer = null; activeCode = null;
      _mapBackControl.remove(); _mapBackControl = null;
      hideMapPanel();
    });
    return div;
  };
  _mapBackControl.addTo(map);
}

let mapReady = false;

function initMap() {
  if (mapReady || _map) return;
  const mapEl = document.getElementById('map');
  if (!mapEl || typeof L === 'undefined') return;

  const map = L.map(mapEl, {
    scrollWheelZoom: false,
    zoomControl: true,
    attributionControl: false,
    maxBounds: [[-90, -180], [90, 180]],
    maxBoundsViscosity: 1.0,
  }).setView([52, 15], 4);
  _map = map;
  mapReady = true;

  L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/light_nolabels/{z}/{x}/{y}{r}.png?key=' + CARTO_API_KEY, {
    subdomains: 'abcd',
    maxZoom: 18,
    noWrap: true,
  }).addTo(map);

  L.control.attribution({ position: 'bottomright' })
    .addAttribution('© <a href="https://carto.com/attributions">CARTO</a> | © <a href="https://openstreetmap.org/copyright">OSM</a>')
    .addTo(map);

  // Force Leaflet to recalculate container size then re-center
  requestAnimationFrame(() => {
    map.invalidateSize({ pan: false });
    map.setView([52, 12], 3, { animate: false });
  });

  const FILL_DEFAULT  = '#c8960c';   /* dark yellow — récits et bons plans */
  const FILL_INACTIVE = '#e0e0e0';   /* light grey              */
  const FILL_TIPS     = '#c8960c';   /* same yellow — bons plans */

  // Normalize polygon coordinates so no ring crosses the antimeridian.
  // Consecutive vertices with longitude gap > 180° get shifted to stay consistent,
  // preventing Leaflet from drawing stripes across Russia / Alaska.
  function fixAntimeridian(geojson) {
    const processRing = coords => {
      for (let i = 1; i < coords.length; i++) {
        while (coords[i][0] - coords[i - 1][0] >  180) coords[i][0] -= 360;
        while (coords[i - 1][0] - coords[i][0] >  180) coords[i][0] += 360;
      }
    };
    geojson.features.forEach(f => {
      if (!f.geometry) return;
      const t = f.geometry.type;
      if (t === 'Polygon')      f.geometry.coordinates.forEach(processRing);
      if (t === 'MultiPolygon') f.geometry.coordinates.forEach(p => p.forEach(processRing));
    });
    return geojson;
  }


  fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
    .then(r => r.json())
    .then(world => {
      const geojson = fixAntimeridian(topojson.feature(world, world.objects.countries));

      L.geoJSON(geojson, {
        style(feature) {
          const code     = String(Number(feature.id));
          const hasStory = (STORY_INDEX[code] || []).length > 0;
          const hasTips  = !hasStory && (!!BONS_PLANS[code] || INTERRAIL_COUNTRIES.has(code));
          return {
            fillColor:   hasStory ? FILL_DEFAULT : hasTips ? FILL_TIPS : FILL_INACTIVE,
            fillOpacity: hasStory ? 0.65 : hasTips ? 0.65 : 0.3,
            color:       '#ffffff',
            weight:      0.7,
          };
        },

        onEachFeature(feature, layer) {
          const code            = String(Number(feature.id));
          const storiesForCode  = STORY_INDEX[code] || [];
          const hasTips         = !!BONS_PLANS[code] || INTERRAIL_COUNTRIES.has(code);

          if (!storiesForCode.length && !hasTips) {
            layer.options.interactive = false;
            return;
          }

          const tipsOnly  = !storiesForCode.length && hasTips;
          const fillDef   = tipsOnly ? FILL_TIPS    : FILL_DEFAULT;
          const fillOpDef = 0.65;

          const countryName = COUNTRY_NAMES[code] || code;
          const storyCount  = storiesForCode.length;
          const tipsCount   = (BONS_PLANS[code] || []).length + (INTERRAIL_COUNTRIES.has(code) ? 1 : 0);
          const iconParts   = [];
          if (storyCount > 0) iconParts.push(`<span class="rs-tt-icon rs-tt-story"><i class="bi bi-book"></i> ${storyCount}</span>`);
          if (tipsCount  > 0) iconParts.push(`<span class="rs-tt-icon rs-tt-tips"><i class="bi bi-tag"></i> ${tipsCount}</span>`);
          layer.bindTooltip(
            `<span class="rs-tt-name">${countryName}</span>${iconParts.length ? `<span class="rs-tt-icons">${iconParts.join('')}</span>` : ''}`,
            { sticky: true, direction: 'top', offset: [0, -4], className: 'rs-tooltip' }
          );

          layer.on('mouseover', () => { layer.setStyle({ fillOpacity: 0.85, fillColor: fillDef, color: '#ffffff', weight: 0.7 }); });
          layer.on('mouseout',  () => { layer.setStyle({ fillOpacity: fillOpDef, fillColor: fillDef, color: '#ffffff', weight: 0.7 }); });

          layer.on('click', () => {
            activeLayer = layer;
            activeCode  = code;

            if (storiesForCode.length) {
              const METRO_BOUNDS = { '250': [[41.3, -5.2], [51.2, 9.6]] };
              const bounds = METRO_BOUNDS[code]
                ? L.latLngBounds(METRO_BOUNDS[code][0], METRO_BOUNDS[code][1])
                : layer.getBounds();
              map.fitBounds(bounds, { padding: [40, 40], maxZoom: 6 });
              showCountryRoutes(map, storiesForCode);
              showMapBack(map);
            }
            showMapPanel(code, countryName);
          });
        },
      }).addTo(map);
    })
    .catch(() => {
      document.getElementById('map').insertAdjacentHTML('beforeend',
        `<p style="padding:1rem;color:#c00">${T.mapError}</p>`
      );
    });

}

// ─── MODAL LISTENERS (indépendants de la carte) ───────────────────────────────
const _panelCloseBtn = document.getElementById('rs-map-panel-close');
if (_panelCloseBtn) _panelCloseBtn.addEventListener('click', hideMapPanel);

const _storyModalEl = document.getElementById('storyModal');
if (_storyModalEl) {
  _storyModalEl.addEventListener('shown.bs.modal', () => {
    if (_pendingRouteMap) {
      initRouteMap(_pendingRouteMap);
      _pendingRouteMap = null;
    }
  });

  _storyModalEl.addEventListener('hidden.bs.modal', () => {
    activeLayer = null;
    activeCode  = null;
    currentStoryData = null;
    if (_routeMap) { _routeMap.remove(); _routeMap = null; }
    history.replaceState(null, '', '#carte');
  });

  document.getElementById('storyModalBody').addEventListener('click', e => {
    // Lightbox photo
    const photoEl = e.target.closest('.sp-photo');
    if (photoEl) {
      const gallery = photoEl.closest('.sp-photos');
      if (gallery) openLightbox(JSON.parse(gallery.dataset.photos || '[]'), parseInt(photoEl.dataset.idx, 10));
      return;
    }
    // Niveau 1 → page récit (navigation)
    const listItem = e.target.closest('.sp-story-list-item');
    if (listItem && !e.target.closest('[data-action]') && !e.target.closest('a[href]')) {
      const storyCode = listItem.dataset.storyCode;
      window.location.href = `histoire/${encodeURIComponent(storyCode)}/`;
      return;
    }
    // Niveau 2 → Niveau 1 : bouton retour (kept for renderStory context)
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    if (btn.dataset.action === 'show-level1') {
      currentStoryData = null;
      history.replaceState(null, '', '#carte');
      document.getElementById('storyModalTitle').textContent = COUNTRY_NAMES[activeCode] || activeCode;
      document.getElementById('storyModalBody').innerHTML = renderLevel1(activeCode, STORY_INDEX[activeCode] || []);
    }
  });
}

function buildTicketCard(data, storyCode, countryCode) {
  const parts = (data.route || data.name).split('→').map(s => s.trim());
  const from  = parts[0];
  const to    = parts[parts.length - 1];
  const via   = parts.length > 2 ? 'via ' + parts.slice(1, -1).join(' → ') : '';
  const bk = bookingInfo(data.booking);
  const bookingUrl = bk?.url || null;
  const bookingLabel = bk?.label || '';
  const storyHomeCountry = String(data.countryCode || storyCode);
  const depCountry = data.route
    ? (CITY_TO_COUNTRY[data.route.split('→')[0].trim().toLowerCase()] || storyHomeCountry)
    : storyHomeCountry;
  const isTransit = countryCode && storyHomeCountry !== String(countryCode) && String(countryCode) !== depCountry;
  const countryName = COUNTRY_NAMES[countryCode] || '';
  return `
  <div class="sp-journey-card">
    <div class="sp-ticket-main">
      <div class="sp-ticket-route-row">
        <div class="sp-ticket-station">
          <div class="sp-ticket-label">${T.departure}</div>
          <div class="sp-ticket-city">${from}</div>
        </div>
        <div class="sp-ticket-connector">
          <div class="sp-ticket-dash"></div>
          <i class="bi bi-train-front-fill sp-ticket-train"></i>
          <div class="sp-ticket-dash"></div>
        </div>
        <div class="sp-ticket-station" style="text-align:right">
          <div class="sp-ticket-label">${T.arrival}</div>
          <div class="sp-ticket-city">${to}</div>
        </div>
      </div>
      ${via ? `<div class="sp-ticket-via">${via}</div>` : ''}
      ${data.author ? `<div class="sp-ticket-passenger"><i class="bi bi-person-fill"></i>${data.author}</div>` : ''}
      ${isTransit ? `<div class="sp-ticket-transit"><i class="bi bi-arrow-left-right me-1"></i>Escale en ${countryName}</div>` : ''}
    </div>
    <div class="sp-ticket-sep">
      <div class="sp-notch sp-notch--t"></div>
      <div class="sp-notch sp-notch--b"></div>
    </div>
    <div class="sp-ticket-stub">
      ${data.duration ? `<div class="sp-ticket-info"><i class="bi bi-clock"></i>${data.duration}</div>` : ''}
      ${data.price    ? `<div class="sp-ticket-info"><i class="bi bi-tag"></i>${data.price}</div>`     : ''}
      ${bookingUrl    ? `<a href="${bookingUrl}" target="_blank" rel="noopener" onclick="event.stopPropagation()" class="sp-ticket-book" style="pointer-events:auto"><i class="bi bi-box-arrow-up-right"></i>${bookingLabel}</a>`
        : bookingLabel ? `<div class="sp-ticket-info"><i class="bi bi-ticket-perforated"></i>${bookingLabel}</div>` : ''}
    </div>
  </div>`;
}

// Niveau 1 : billets de train + bons plans
function renderLevel1(countryCode, stories) {
  const tickets = stories.map(([storyCode, data]) => `
    <div class="sp-story-list-item" data-story-code="${storyCode}" role="button" tabindex="0" style="margin-bottom:0.75rem;cursor:pointer">
      <div style="pointer-events:none">${buildTicketCard(data, storyCode, countryCode)}</div>
    </div>`
  ).join('');
  return `${tickets}${renderBonsPlansSection(countryCode)}`;
}

function photoGalleryHtml(subset) {
  if (!subset.length) return '';
  return `<div class="sp-photos" data-photos='${JSON.stringify(subset)}'>
    ${subset.map((url, i) => `<img class="sp-photo" src="${BASE}${url}" alt="" data-idx="${i}" loading="lazy">`).join('')}
  </div>`;
}

function injectPhotoMarkers(html, photos) {
  if (!photos || !photos.length) return html;
  return html.replace(/<div[^>]*data-photo-insert="([^"]*)"[^>]*><\/div>/g, (_, indices) => {
    const subset = indices.split(',').map(s => photos[parseInt(s.trim(), 10)]).filter(Boolean);
    return photoGalleryHtml(subset);
  });
}

function photosHtml(data) {
  const photos = data.photos || [];
  if (!photos.length) return '';
  return photoGalleryHtml(photos);
}

function openLightbox(photos, startIdx) {
  if (!photos.length) return;
  let current = startIdx;
  const overlay = document.createElement('div');
  overlay.className = 'sp-lightbox';
  overlay.innerHTML = `
    <button class="sp-lb-close">×</button>
    ${photos.length > 1 ? '<button class="sp-lb-prev">&#8249;</button>' : ''}
    <img class="sp-lb-img" alt="">
    ${photos.length > 1 ? '<button class="sp-lb-next">&#8250;</button>' : ''}
    ${photos.length > 1 ? '<div class="sp-lb-count"></div>' : ''}
  `;
  const img   = overlay.querySelector('.sp-lb-img');
  const count = overlay.querySelector('.sp-lb-count');
  const update = () => {
    img.src = BASE + photos[current];
    if (count) count.textContent = `${current + 1} / ${photos.length}`;
  };
  update();
  overlay.querySelector('.sp-lb-close').onclick = () => overlay.remove();
  overlay.querySelector('.sp-lb-prev')?.addEventListener('click', e => { e.stopPropagation(); current = (current - 1 + photos.length) % photos.length; update(); });
  overlay.querySelector('.sp-lb-next')?.addEventListener('click', e => { e.stopPropagation(); current = (current + 1) % photos.length; update(); });
  overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
  const onKey = e => {
    if (!document.body.contains(overlay)) { document.removeEventListener('keydown', onKey); return; }
    if (e.key === 'Escape') { overlay.remove(); document.removeEventListener('keydown', onKey); }
    if (e.key === 'ArrowLeft'  && photos.length > 1) { current = (current - 1 + photos.length) % photos.length; update(); }
    if (e.key === 'ArrowRight' && photos.length > 1) { current = (current + 1) % photos.length; update(); }
  };
  document.addEventListener('keydown', onKey);
  document.body.appendChild(overlay);
}

function highlightsHtml(data) {
  const items = data.highlights || [];
  if (!items.length) return '';
  return `<div class="sp-pepites-label"><i class="bi bi-heart me-1"></i>${T.highlights}</div>
    <ul class="sp-city-tips">${items.map(t => `<li>${t}</li>`).join('')}</ul>`;
}

// Niveau 2 : récit + coups de cœur
function renderLevel2(data) {
  return `
    <button class="sp-back-btn sp-back-btn--nar" data-action="show-level1">
      <i class="bi bi-arrow-left me-1"></i>${T.back}
    </button>
    ${data.warning ? `<div class="sp-warning">⚠️ ${data.warning}</div>` : ''}
    ${data.route ? '<div id="sp-route-map" class="sp-route-map"></div>' : ''}
    ${data.narrative ? `<article class="sp-narrative-article">${data.narrative}</article>` : ''}
    ${photosHtml(data)}
    ${highlightsHtml(data)}`;
}

// Utilisé depuis le wagon des bons plans (hors carte)
function renderStory(data, code) {
  return `
    ${data.warning ? `<div class="sp-warning">⚠️ ${data.warning}</div>` : ''}
    ${buildTicketCard(data, code, null)}
    ${data.route ? '<div id="sp-route-map" class="sp-route-map"></div>' : ''}
    ${data.narrative ? `<article class="sp-narrative-article">${data.narrative}</article>` : ''}
    ${photosHtml(data)}
    ${highlightsHtml(data)}
    ${code ? renderBonsPlansSection(code) : ''}`;
}

function renderBonsPlansSection(code) {
  const tips       = BONS_PLANS[code] || [];
  const isInterrail = INTERRAIL_COUNTRIES.has(code);
  if (!tips.length && !isInterrail) return '';

  const tipsHtml = tips.map(t => `
    <a href="${t.url}" target="_blank" rel="noopener" class="sp-tip-card">
      <div class="sp-tip-strip"><i class="bi bi-tag-fill"></i></div>
      <div class="sp-tip-body">
        <span class="sp-tip-label">${t.label}</span>
        <p class="sp-tip-desc">${t.desc}</p>
      </div>
      <i class="bi bi-chevron-right sp-tip-arrow"></i>
    </a>
  `).join('');

  const interrailHtml = isInterrail ? `
    <a href="https://www.interrail.eu/fr" target="_blank" rel="noopener" class="sp-tip-card sp-tip-card--interrail">
      <div class="sp-tip-strip"><i class="bi bi-globe2"></i></div>
      <div class="sp-tip-body">
        <span class="sp-tip-label">Pass Interrail</span>
        <p class="sp-tip-desc">${T.interrailNote}.</p>
      </div>
      <i class="bi bi-chevron-right sp-tip-arrow"></i>
    </a>
  ` : '';

  return `
    <div class="sp-bonsplans-divider">
      <span>🏷️ ${T.bonsPlans}</span>
    </div>
    <div class="sp-tips-list">
      ${tipsHtml}
      ${interrailHtml}
    </div>
  `;
}

function renderBonsPlansOnly(code) {
  const section = renderBonsPlansSection(code);
  if (!section) return `<p class="text-muted small">${COUNTRY_NAMES[code] || code}</p>`;
  return section;
}

function renderRecitsSection() {
  const list = document.getElementById('recits-list');
  if (!list) return;

  const entries = Object.entries(STORIES).filter(([, data]) =>
    data.cities?.some(c =>
      c.tips?.some(t => t.trim() && !t.includes('Récit à venir'))
    )
  );

  if (!entries.length) {
    list.innerHTML = `<p class="text-muted">${T.noStories}</p>`;
    return;
  }

  list.innerHTML = entries.map(([code, data]) => {
    const citiesHtml = data.cities.map(city => {
      const tips = city.tips
        .flatMap(t => t.split('\n').filter(s => s.trim()))
        .filter(t => !t.includes('Récit à venir'));
      if (!tips.length) return '';
      return `
        <div class="sp-city">
          <div class="sp-city-name">
            <span>${city.icon}</span>
            <span>${city.name}</span>
            ${city.hours ? `<span class="sp-city-meta">(${city.hours} · ${city.price})</span>` : ''}
          </div>
          <div class="sp-pepites-label"><i class="bi bi-heart me-1"></i>${T.highlights}</div>
          <ul class="sp-city-tips">
            ${tips.map(t => `<li>${t}</li>`).join('')}
          </ul>
        </div>`;
    }).join('');

    if (!citiesHtml.trim()) return '';

    const warningHtml = data.warning
      ? `<div class="sp-warning">⚠️ ${data.warning}</div>` : '';

    return `
      <div class="card rs-bento-card mb-4 p-0">
        <div class="card-body p-4 p-lg-5">
          <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
            <h3 class="rs-bp-heading mb-0">${data.name}</h3>
            ${data.narrative ? `<button class="btn btn-warning btn-sm rounded-pill fw-bold rs-open-story" data-story-code="${code}"><i class="bi bi-book me-1"></i>${T.readStory}</button>` : ''}
          </div>
          ${warningHtml}
          <div class="sp-country">${citiesHtml}</div>
        </div>
      </div>`;
  }).filter(Boolean).join('');

  list.querySelectorAll('.rs-open-story').forEach(btn => {
    btn.addEventListener('click', () => {
      window.location.href = `histoire/${encodeURIComponent(btn.dataset.storyCode)}/`;
    });
  });
}

const mapObserver = new IntersectionObserver(entries => {
  if (entries[0].isIntersecting) {
    mapObserver.disconnect();
    if (_storiesLoaded && _bonsPlansLoaded) initMap();
    else _mapPending = true;
  }
}, { threshold: 0.1 });

const _mapEl = document.getElementById('map');
if (_mapEl) {
  _mapPending = true;
  mapObserver.observe(_mapEl);
  if (_storiesLoaded && _bonsPlansLoaded) initMap();
}

// ─── PAGE RÉCIT ──────────────────────────────────────────────────────────────

async function applyStoryHero(heroEl, photoSrc, unsplashPhoto) {
  if (!heroEl) return;
  if (photoSrc) {
    heroEl.style.backgroundImage = `url(${photoSrc})`;
    heroEl.classList.add('sp-hero-has-image');
    return;
  }
  if (!unsplashPhoto) return;
  heroEl.style.backgroundImage = `url(${unsplashPhoto.urls.regular})`;
  heroEl.classList.add('sp-hero-has-image');
  const credit = heroEl.querySelector('.sp-hero-credit');
  if (credit) {
    const pUrl  = `${unsplashPhoto.user.links.html}?utm_source=railstories&utm_medium=referral`;
    const uUrl  = 'https://unsplash.com/?utm_source=railstories&utm_medium=referral';
    credit.innerHTML = `${T.photo} : <a href="${pUrl}" target="_blank" rel="noopener">${unsplashPhoto.user.name}</a> / <a href="${uUrl}" target="_blank" rel="noopener">Unsplash</a>`;
    credit.hidden = false;
  }
}

async function fetchUnsplashPhoto(query) {
  if (!UNSPLASH_KEY) return null;
  try {
    const r = await fetch(
      `https://api.unsplash.com/photos/random?query=${encodeURIComponent(query)}&orientation=landscape&client_id=${UNSPLASH_KEY}`
    );
    return r.ok ? await r.json() : null;
  } catch { return null; }
}

async function initStoryPage() {
  // Pages statiques (histoire/<code>/) : code fourni par la page.
  // Ancienne URL histoire/?story=<code> : redirige vers la page statique,
  // sauf si on vient de 404.html (?nr=1), la page n'étant pas encore générée.
  const params = new URLSearchParams(window.location.search);
  const code = window.RS_STORY_CODE || params.get('story');
  if (!window.RS_STORY_CODE && code && !params.has('nr') && /^[a-z0-9-]+$/i.test(code)) {
    window.location.replace(`${encodeURIComponent(code)}/${window.location.hash}`);
    return;
  }
  const contentEl = document.getElementById('sp-story-content');
  const titleEl   = document.getElementById('sp-story-title');
  if (!code || !contentEl) return;

  try {
    let [data, bonsPlans] = await Promise.all([
      fetch(BASE + `stories/${code}.json`).then(r => { if (!r.ok) throw new Error(); return r.json(); }),
      fetch(BASE + 'bons-plans.json').then(r => r.ok ? r.json() : {}).catch(() => ({})),
    ]);

    BONS_PLANS = cleanData(bonsPlans);
    data = Object.assign(cleanData(data), { _slug: code });
    currentStoryData = data;
    await _routesReady;

    const countryCode = String(data.countryCode || code.split('-')[0]);
    const parts = (data.route || data.name).split('→').map(s => s.trim());
    const routeTitle = `${parts[0]} → ${parts[parts.length - 1]}`;

    document.title = `${routeTitle} — Rail Stories`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && data.narrative) {
      metaDesc.content = data.narrative.replace(/<[^>]*>/g, '').trim().slice(0, 160);
    }
    if (titleEl) titleEl.textContent = routeTitle;

    // Hero background: story photo → Unsplash fallback
    const heroEl = document.querySelector('.sp-story-hero');
    const storyPhoto = data.heroPhoto ? BASE + data.heroPhoto : (data.photos && data.photos[0] ? BASE + data.photos[0] : null);
    const unsplashQuery = `train travel ${parts[parts.length - 1]} ${COUNTRY_NAMES[countryCode] || ''}`.trim();
    const unsplashPhoto = storyPhoto ? null : await fetchUnsplashPhoto(unsplashQuery);
    applyStoryHero(heroEl, storyPhoto, unsplashPhoto);

    // Hero: byline
    const bylineEl = document.getElementById('sp-story-byline');
    const country = COUNTRY_NAMES[countryCode] || '';
    if (bylineEl) {
      bylineEl.textContent = [data.author ? `${T.by} ${data.author}` : '', country].filter(Boolean).join(' · ');
    }

    // Hero: stats chips (duration · price · booking)
    const statsEl = document.getElementById('sp-story-stats');
    if (statsEl) {
      const chips = [];
      if (data.duration) chips.push(`<span class="sp-stat"><i class="bi bi-clock"></i>${data.duration}</span>`);
      if (data.price)    chips.push(`<span class="sp-stat"><i class="bi bi-tag"></i>${data.price}</span>`);
      const bk = bookingInfo(data.booking);
      if (bk?.url) chips.push(`<a href="${bk.url}" target="_blank" rel="noopener" class="sp-stat"><i class="bi bi-box-arrow-up-right"></i>${bk.label}</a>`);
      else if (bk) chips.push(`<span class="sp-stat"><i class="bi bi-ticket-perforated"></i>${bk.label}</span>`);
      statsEl.innerHTML = chips.join('');
    }

    // Sidebar: route map + key facts card
    const asideEl = document.getElementById('sp-story-aside');
    if (asideEl) {
      const bk     = bookingInfo(data.booking);
      const bUrl   = bk?.url || null;
      const bLabel = bk?.label || null;
      const hasFacts = data.duration || data.price || bLabel;

      asideEl.innerHTML = `
        ${data.route ? '<div id="sp-route-map" class="sp-route-map"></div>' : ''}
        ${hasFacts ? `
          <div class="sp-aside-card">
            ${data.duration ? `<div class="sp-aside-stat"><i class="bi bi-clock"></i><span>${data.duration}</span></div>` : ''}
            ${data.price    ? `<div class="sp-aside-stat"><i class="bi bi-tag"></i><span>${data.price}</span></div>` : ''}
            ${bUrl          ? `<a href="${bUrl}" target="_blank" rel="noopener" class="sp-aside-stat"><i class="bi bi-box-arrow-up-right"></i><span>${bLabel}</span></a>`
              : bLabel      ? `<div class="sp-aside-stat"><i class="bi bi-ticket-perforated"></i><span>${bLabel}</span></div>` : ''}
          </div>` : ''}
        ${highlightsHtml(data)}
        ${renderBonsPlansSection(countryCode)}
      `;
    }

    // Main article content
    contentEl.innerHTML = `
      ${data.warning ? `<div class="sp-warning">⚠️ ${data.warning}</div>` : ''}
      ${data.narrative ? `<article class="sp-narrative-article">${data.narrative}</article>` : ''}
      ${photosHtml(data)}
    `;

    if (data.route) requestAnimationFrame(() => initRouteMap(data.route));


    contentEl.addEventListener('click', e => {
      const photoEl = e.target.closest('.sp-photo');
      if (photoEl) {
        const gallery = photoEl.closest('.sp-photos');
        if (gallery) openLightbox(JSON.parse(gallery.dataset.photos || '[]'), parseInt(photoEl.dataset.idx, 10));
      }
    });
  } catch {
    if (contentEl) contentEl.innerHTML = `<p class="text-muted py-5 text-center">${T.notFound}</p>`;
  }
}

// ─── WAGON DES BONS PLANS : cases = onglets ─────────────────────────────────
// Chaque case affiche uniquement sa section en dessous (les autres sont
// masquées). Sans JavaScript, tout reste affiché et les cases sont des ancres.
function initBonsPlansTabs() {
  const nav = document.querySelector('.rs-bp-train');
  if (!nav) return;
  const tabs = [...nav.querySelectorAll('.rs-bp-ticket')];
  const panels = tabs.map(t => document.getElementById(t.getAttribute('href').slice(1)));
  if (!tabs.length || panels.some(p => !p)) return;

  // Titre de groupe « Pass & cartes » : inutile en mode onglets
  // (retiré plutôt que masqué : la classe d-flex de Bootstrap l'emporte sur hidden)
  document.getElementById('bp-pass-header')?.remove();

  nav.setAttribute('role', 'tablist');
  tabs.forEach((t, i) => {
    t.setAttribute('role', 'tab');
    t.setAttribute('aria-controls', panels[i].id);
    t.id = t.id || `${panels[i].id}-tab`;
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', t.id);
  });

  function select(i) {
    tabs.forEach((t, j) => {
      const on = i === j;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      panels[j].hidden = !on;
    });
    panels[i].classList.remove('rs-bp-panel-in');
    void panels[i].offsetWidth; // relance l'animation
    panels[i].classList.add('rs-bp-panel-in');
  }

  tabs.forEach((t, i) => {
    t.addEventListener('click', e => {
      e.preventDefault();
      select(i);
      history.replaceState(null, '', `#${panels[i].id}`);
    });
    t.addEventListener('keydown', e => {
      const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!k) return;
      e.preventDefault();
      const n = (i + k + tabs.length) % tabs.length;
      select(n);
      tabs[n].focus();
    });
  });

  // Lien direct (#bp-nuit…) : ouvre l'onglet correspondant
  const fromHash = panels.findIndex(p => `#${p.id}` === location.hash);
  select(fromHash >= 0 ? fromHash : 0);
  if (fromHash >= 0) nav.scrollIntoView({ block: 'start' });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initBonsPlansTabs);
else initBonsPlansTabs();

// ─── RÉSERVATIONS INTERRAIL (onglet Interrail) ──────────────────────────────────
// Départ + arrivée → réservation obligatoire ou non avec un pass Interrail,
// prix indicatif et site où réserver (données : reservations.json).

let _resaData = null;
function loadResaData() {
  return _resaData ||= fetch(BASE + 'reservations.json').then(r => (r.ok ? r.json() : null)).catch(() => null);
}

const RESA_T = LANG === 'en' ? {
  title: 'Interrail seat reservations',
  lead: 'Enter your trip: find out if a reservation is required with your pass, roughly how much, and where to book it.',
  from: 'From', to: 'To', search: 'Search', swap: 'Swap',
  likely: 'Likely train',
  yes: 'Seat reservation required', opt: 'Optional reservation', no: 'No reservation: hop on with your pass',
  invalid: 'Pass not accepted on this train: buy a ticket', outside: 'Outside the Interrail area', check: 'Check in the Rail Planner app',
  book: 'Book your seat on', change: 'Changing trains? Search each train separately for the exact reservation rules.',
  note: 'Indicative pass-holder fees (2nd class). Always check in the Rail Planner app.',
  missing: 'Enter a departure and an arrival.',
} : {
  title: 'Réservations Interrail',
  lead: 'Indique ton trajet : découvre si une réservation est obligatoire avec ton pass, combien elle coûte environ et où la faire.',
  from: 'Départ', to: 'Arrivée', search: 'Rechercher', swap: 'Inverser',
  likely: 'Train probable',
  yes: 'Réservation obligatoire', opt: 'Réservation facultative', no: 'Sans réservation : monte avec ton pass',
  invalid: 'Pass non accepté sur ce train : billet à acheter', outside: 'Hors zone Interrail', check: 'À vérifier dans l\'application Rail Planner',
  book: 'Réserve ta place sur', change: 'Avec correspondances ? Recherche chaque train séparément pour connaître ses règles de réservation.',
  note: 'Prix indicatifs pour titulaires du pass (2de classe). Vérifie toujours dans l\'application Rail Planner.',
  missing: 'Indique un départ et une arrivée.',
};

const resaKey = s => String(s || '').trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const resaEsc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Train le plus probable entre deux villes (d'après leurs pays)
function resaGuess(D, from, to) {
  const ka = resaKey(from), kb = resaKey(to);
  const ca = D.cities[ka] || null, cb = D.cities[kb] || null;
  if ([ca, cb].some(c => c && D.outside.includes(c))) return { res: 'outside' };
  if (!ca || !cb || [ca, cb].some(c => !D.interrail.includes(c))) return { res: 'check', book: 'interrail' };
  if (ca === cb) return (D.countries[ca] || [])[0] || { res: 'check', book: 'interrail' };
  const served = o => !o.cities || (o.cities.includes(ka) && o.cities.includes(kb));
  const intl = D.international.find(o => (!o.must || [ca, cb].includes(o.must)) && o.countries.includes(ca) && o.countries.includes(cb) && served(o));
  return intl ? { ...intl, intl: true } : { res: 'check', book: 'interrail', change: true };
}

// ─── RÉSERVATION EN LIGNE VIA ALL ABOARD (allaboard.eu) ─────────────────────────
// Tout se passe dans le navigateur avec une clé publique restreinte
// (live + live:payments:stripe) : recherche des gares, horaires et prix
// passholder (embed <aa-journey-list> avec le pass Interrail en carte de
// voyage), puis createBooking → updateBooking → createOrder → createPayment
// et redirection vers la page de paiement hébergée par All Aboard.
// Config : allaboard.json (clé vide = fonction désactivée).

let _aaConf;
function loadAAConf() {
  return _aaConf ||= fetch(BASE + 'allaboard.json').then(r => (r.ok ? r.json() : null))
    .then(c => (c && c.publicKey ? c : null)).catch(() => null);
}
const aaHost = c => (c.env === 'live' ? 'allaboard.eu' : 'test.allaboard.eu');
const aaApi = c => (c.env === 'live' ? 'https://api-gateway.allaboard.eu' : 'https://test.api-gateway.allaboard.eu');
const aaSession = (() => {
  let id; try { id = sessionStorage.getItem('rs-aa-session'); } catch {}
  if (!id) { id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2); try { sessionStorage.setItem('rs-aa-session', id); } catch {} }
  return id;
})();

// Littéraux GraphQL : on sérialise les valeurs nous-mêmes (pas de variables,
// dont les noms de types ne sont pas documentés). Chaînes échappées en JSON,
// valeurs AA_ENUM(...) écrites telles quelles.
const AA_ENUM = v => ({ __enum: String(v).replace(/[^A-Z_]/g, '') });
function gqlLit(v) {
  if (v && v.__enum) return v.__enum;
  if (Array.isArray(v)) return `[${v.map(gqlLit).join(', ')}]`;
  if (v && typeof v === 'object') return `{ ${Object.entries(v).filter(([, x]) => x !== undefined && x !== '').map(([k, x]) => `${k}: ${gqlLit(x)}`).join(', ')} }`;
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  return JSON.stringify(String(v ?? ''));
}
async function aaGql(c, query, token) {
  const res = await fetch(aaApi(c), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/graphql-response+json', 'api-key': token || c.publicKey, session: aaSession },
    body: JSON.stringify({ query }),
  });
  const d = await res.json().catch(() => null);
  if (!d || d.errors?.length) throw new Error(d?.errors?.[0]?.extensions?.code || d?.errors?.[0]?.message || `HTTP ${res.status}`);
  return d.data;
}

async function aaFindLocation(c, name) {
  const d = await aaGql(c, `query { locations(filter: { query: ${gqlLit(name)} }, first: 5) { edges { node { uid name countryCode isMeta } } } }`);
  const nodes = (d?.locations?.edges || []).map(e => e.node);
  return nodes.find(n => n.isMeta) || nodes[0] || null;
}

let _aaScript;
function aaLoadEmbed(c) {
  return _aaScript ||= new Promise((ok, ko) => {
    const s = document.createElement('script');
    s.type = 'module'; s.src = `https://${aaHost(c)}/embed/aa-journey-list.js`;
    s.onload = ok; s.onerror = ko; document.head.appendChild(s);
  });
}

const AA_T = LANG === 'en' ? {
  title: 'Book your seat now', date: 'Date', pass: 'Interrail pass number (optional)', search: 'Show trains & prices',
  loading: 'Searching…', notFound: 'Station not found:', error: 'Online booking is unavailable for this trip. Use the link above instead.',
  who: 'Traveller', first: 'First name', last: 'Last name', email: 'Email', tel: 'Phone', dob: 'Date of birth', passport: 'Passport number', nationality: 'Nationality (e.g. FR)',
  pay: 'Continue to payment', paying: 'Preparing your booking…', expires: 'Booking held until',
  powered: 'Booking and payment by All Aboard (allaboard.eu), official prices for pass holders.',
  done: 'Payment received. Your seat reservation is being issued: you\'ll get it by email from All Aboard (usually within 15 minutes).',
  cancel: 'Payment cancelled. Your reservation was not charged.',
} : {
  title: 'Réserve ta place maintenant', date: 'Date', pass: 'N° de pass Interrail (facultatif)', search: 'Voir les trains et les prix',
  loading: 'Recherche…', notFound: 'Gare introuvable :', error: 'Réservation en ligne indisponible pour ce trajet. Utilise plutôt le lien ci-dessus.',
  who: 'Voyageur', first: 'Prénom', last: 'Nom', email: 'E-mail', tel: 'Téléphone', dob: 'Date de naissance', passport: 'N° de passeport', nationality: 'Nationalité (ex. FR)',
  pay: 'Continuer vers le paiement', paying: 'Préparation de ta réservation…', expires: 'Réservation bloquée jusqu\'à',
  powered: 'Réservation et paiement par All Aboard (allaboard.eu), prix officiels pour titulaires du pass.',
  done: 'Paiement reçu. Ta réservation est en cours d\'émission : All Aboard te l\'envoie par e-mail (en général sous 15 minutes).',
  cancel: 'Paiement annulé. Ta réservation n\'a pas été débitée.',
};

// Panneau de réservation sous le résultat de la recherche
function aaBookingPanel(c, box, from, to) {
  const today = new Date(); today.setDate(today.getDate() + 1);
  const iso = d => d.toISOString().slice(0, 10);
  box.innerHTML = `
    <div class="rs-aa">
      <h4 class="rs-aa-title"><i class="bi bi-lightning-charge"></i> ${AA_T.title}</h4>
      <form class="rs-aa-form" novalidate>
        <label class="rs-search-field rs-aa-date"><span>${AA_T.date}</span>
          <input type="date" name="date" class="form-control" required value="${iso(today)}" min="${iso(new Date())}" /></label>
        <label class="rs-search-field"><span>${AA_T.pass}</span>
          <input type="text" name="pass" class="form-control" autocomplete="off" maxlength="40" /></label>
        <button type="submit" class="rs-search-go"><i class="bi bi-train-front"></i> ${AA_T.search}</button>
      </form>
      <div class="rs-aa-list"></div>
      <div class="rs-aa-checkout"></div>
      <p class="rs-search-note"><i class="bi bi-shield-check"></i> ${AA_T.powered}</p>
    </div>`;
  const form = box.querySelector('.rs-aa-form');
  const list = box.querySelector('.rs-aa-list');
  const checkout = box.querySelector('.rs-aa-checkout');
  const fail = (msg) => { list.innerHTML = `<p class="rs-aa-error">${resaEsc(msg)}</p>`; };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const date = form.date.value;
    if (!date) return;
    const pass = form.pass.value.trim();
    const passengers = [{ type: 'ADULT', travelCards: [{ code: 'aatc_interrail', ...(pass ? { identifier: pass } : {}) }] }];
    checkout.innerHTML = '';
    list.innerHTML = `<p class="rs-aa-loading">${AA_T.loading}</p>`;
    try {
      const [o, d] = await Promise.all([aaFindLocation(c, from), aaFindLocation(c, to), aaLoadEmbed(c)]);
      if (!o || !d) return fail(`${AA_T.notFound} ${!o ? from : to}`);
      list.innerHTML = '';
      const el = document.createElement('aa-journey-list');
      Object.entries({
        publicApiKey: c.publicKey, origin: o.uid, destination: d.uid, departureDate: date,
        language: LANG === 'en' ? 'en' : 'fr', currency: 'EUR', theme: 'light', sessionId: aaSession,
        getOfferButtonLabel: LANG === 'en' ? 'See price' : 'Voir le prix',
        selectOfferButtonLabel: LANG === 'en' ? 'Book' : 'Réserver',
      }).forEach(([k, v]) => el.setAttribute(k, v));
      el.passengers = passengers;
      el.addEventListener('aa-journey-list-error', () => fail(AA_T.error));
      el.addEventListener('aa-journey-list-select', ev => aaCheckout(c, checkout, ev.detail.journeyOfferId, passengers));
      list.appendChild(el);
    } catch { fail(AA_T.error); }
  });
}

// Offre choisie → réservation → coordonnées → paiement
async function aaCheckout(c, box, offerId, passengers) {
  box.innerHTML = `<p class="rs-aa-loading">${AA_T.paying}</p>`;
  const P = passengers.map(p => ({ ...p, type: AA_ENUM(p.type) }));
  try {
    const d = await aaGql(c, `mutation { createBooking(offerIds: ${gqlLit([offerId])}, passengers: ${gqlLit(P)}, lang: ${gqlLit(LANG === 'en' ? 'en' : 'fr')}) {
      id expiresAt passengers { id } requirements { passportNumber dateOfBirth nationality email tel } } }`);
    const b = d.createBooking;
    const req = b.requirements || {};
    const field = (name, label, type = 'text', extra = '') =>
      `<label class="rs-search-field"><span>${label}</span><input name="${name}" type="${type}" class="form-control" required ${extra} /></label>`;
    box.innerHTML = `
      <form class="rs-aa-pax" novalidate>
        <h5 class="rs-aa-sub">${AA_T.who}</h5>
        <div class="rs-aa-grid">
          ${field('firstName', AA_T.first, 'text', 'autocomplete="given-name" maxlength="60"')}
          ${field('lastName', AA_T.last, 'text', 'autocomplete="family-name" maxlength="60"')}
          ${field('email', AA_T.email, 'email', 'autocomplete="email" maxlength="120"')}
          ${field('tel', AA_T.tel, 'tel', 'autocomplete="tel" maxlength="30" placeholder="+33…"')}
          ${req.dateOfBirth ? field('dateOfBirth', AA_T.dob, 'date') : ''}
          ${req.passportNumber ? field('passportNumber', AA_T.passport, 'text', 'maxlength="30"') : ''}
          ${req.nationality ? field('nationality', AA_T.nationality, 'text', 'maxlength="2" pattern="[A-Za-z]{2}"') : ''}
        </div>
        ${b.expiresAt ? `<p class="rs-search-note">${AA_T.expires} ${new Date(b.expiresAt).toLocaleTimeString(LANG === 'en' ? 'en-GB' : 'fr-FR', { hour: '2-digit', minute: '2-digit' })}</p>` : ''}
        <button type="submit" class="rs-search-book"><i class="bi bi-credit-card"></i> ${AA_T.pay}</button>
        <p class="rs-aa-error" hidden></p>
      </form>`;
    const f = box.querySelector('form');
    const err = f.querySelector('.rs-aa-error');
    f.addEventListener('submit', async e => {
      e.preventDefault();
      if (!f.reportValidity()) return;
      const btn = f.querySelector('button'); btn.disabled = true; err.hidden = true;
      const v = Object.fromEntries(new FormData(f).entries());
      if (v.nationality) v.nationality = v.nationality.toUpperCase();
      try {
        await aaGql(c, `mutation { updateBooking(id: ${gqlLit(b.id)}, passengers: ${gqlLit([{ id: b.passengers[0].id, ...v, isContactPerson: true }])}) { id } }`);
        const o = (await aaGql(c, `mutation { createOrder(booking: ${gqlLit(b.id)}) { id accessToken { token } } }`)).createOrder;
        const back = location.href.split('#')[0].replace(/[?&]aa=[^&#]*/g, '');
        const sep = back.includes('?') ? '&' : '?';
        const p = (await aaGql(c, `mutation { createPayment(orderId: ${gqlLit(o.id)}, successUrl: ${gqlLit(`${back}${sep}aa=ok#bp-interrail`)}, cancelUrl: ${gqlLit(`${back}${sep}aa=cancel#bp-interrail`)}, language: ${gqlLit(LANG === 'en' ? 'en' : 'fr')}) { url } }`, o.accessToken?.token)).createPayment;
        if (!/^https:\/\//.test(p?.url || '')) throw new Error('no url');
        location.href = p.url;
      } catch { err.textContent = AA_T.error; err.hidden = false; btn.disabled = false; }
    });
  } catch { box.innerHTML = `<p class="rs-aa-error">${AA_T.error}</p>`; }
}

// Retour de la page de paiement (?aa=ok / ?aa=cancel)
function aaReturnNotice(root) {
  const st = new URLSearchParams(location.search).get('aa');
  if (!root || !['ok', 'cancel'].includes(st)) return;
  const n = document.createElement('p');
  n.className = `rs-aa-return is-${st}`;
  n.innerHTML = `<i class="bi bi-${st === 'ok' ? 'check-circle' : 'x-circle'}"></i> ${st === 'ok' ? AA_T.done : AA_T.cancel}`;
  root.prepend(n);
  history.replaceState(null, '', location.href.replace(/[?&]aa=[^&#]*/, ''));
}

async function initRailSearch(root) {
  if (!root) return;
  const [D, aa] = await Promise.all([loadResaData(), loadAAConf()]);
  if (!D) return;
  const L = LANG;
  const listId = 'rs-search-cities';
  const cityList = Object.keys(D.cities).map(c => c.replace(/(^|[\s-])\p{L}/gu, m => m.toUpperCase()));

  root.classList.add('rs-search');
  root.innerHTML = `
    <div class="rs-search-head">
      <i class="bi bi-ticket-detailed rs-search-icon" aria-hidden="true"></i>
      <div>
        <h3 class="rs-search-title">${RESA_T.title}</h3>
        <p class="rs-search-lead">${RESA_T.lead}</p>
      </div>
    </div>
    <form class="rs-search-form" novalidate>
      <label class="rs-search-field"><span>${RESA_T.from}</span>
        <input type="text" name="from" class="form-control" list="${listId}" autocomplete="off" placeholder="${L === 'en' ? 'Brussels' : 'Bruxelles'}" /></label>
      <button type="button" class="rs-search-swap" title="${RESA_T.swap}" aria-label="${RESA_T.swap}"><i class="bi bi-arrow-left-right"></i></button>
      <label class="rs-search-field"><span>${RESA_T.to}</span>
        <input type="text" name="to" class="form-control" list="${listId}" autocomplete="off" placeholder="Milan" /></label>
      <button type="submit" class="rs-search-go"><i class="bi bi-search"></i> ${RESA_T.search}</button>
      <datalist id="${listId}">${cityList.map(c => `<option value="${resaEsc(c)}">`).join('')}</datalist>
    </form>
    <div class="rs-search-out" aria-live="polite"></div>`;
  aaReturnNotice(root);

  const form = root.querySelector('form');
  const out = root.querySelector('.rs-search-out');
  const fee = o => {
    if (!o.fee || !(o.fee[0] || o.fee[1])) return '';
    const [a, b] = o.fee;
    return L === 'en' ? (a === b ? `≈ €${a}` : `≈ €${a}–${b}`) : (a === b ? `≈ ${a} €` : `≈ ${a}–${b} €`);
  };

  root.querySelector('.rs-search-swap').addEventListener('click', () => {
    const [a, b] = [form.from.value, form.to.value];
    form.from.value = b; form.to.value = a;
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const from = form.from.value.trim(), to = form.to.value.trim();
    if (!from || !to) { out.innerHTML = `<p class="rs-search-missing">${RESA_T.missing}</p>`; return; }

    const g = resaGuess(D, from, to);
    const op = g.book && D.operators[g.book];
    const tip = g.change || g.res === 'check' ? RESA_T.change : (L === 'en' ? g.noteEn : g.noteFr);

    out.innerHTML = `
      <div class="rs-search-route">${resaEsc(from)} <i class="bi bi-arrow-right"></i> ${resaEsc(to)}</div>
      <div class="rs-search-pass is-${g.res}">
        ${g.fr ? `<div class="rs-search-train">${RESA_T.likely} : <strong>${resaEsc(g[L] || g.fr)}</strong></div>` : ''}
        <div class="rs-search-verdict"><span class="rs-search-badge">${RESA_T[g.res]}</span>
          ${g.res === 'yes' || g.res === 'opt' ? `<span class="rs-search-fee">${fee(g)}</span>` : ''}</div>
        ${op && !['no', 'outside'].includes(g.res) ? `<a class="rs-search-book" href="${op.url}" target="_blank" rel="noopener">${RESA_T.book} ${resaEsc(op.name)} <i class="bi bi-box-arrow-up-right"></i></a>` : ''}
        ${tip ? `<p class="rs-search-tip">${resaEsc(tip)}</p>` : ''}
        <p class="rs-search-note"><i class="bi bi-info-circle"></i> ${RESA_T.note}</p>
      </div>
      <div class="rs-aa-slot"></div>`;
    if (aa && !['no', 'outside', 'invalid'].includes(g.res)) aaBookingPanel(aa, out.querySelector('.rs-aa-slot'), from, to);
  });
}

function initHomeRailSearch() {
  initRailSearch(document.getElementById('rs-resa-planner'));
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initHomeRailSearch);
else initHomeRailSearch();
