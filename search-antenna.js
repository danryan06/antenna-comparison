/**
 * Plain-language search for the antenna table: the antenna rules.
 *
 * "tri-band omni outdoor N-type at least 6 dBi", "4-port RP-SMA patch, 30 degree beam",
 * "antennas for an Aruba AP-514". Runs in the browser only: no server, no AI. The parsing,
 * model matching and chips come from search-core.js (SearchCore), the same file on the AP
 * and switch sites; this file says which phrases mean what for antennas and how an antenna
 * is tested against them.
 *
 * Load order on the page: antenna-format.js, search-core.js, search-antenna.js, js/index.js.
 * "for <AP>" needs data/compatibility/ap_antenna_index.json, which is large, so the page
 * loads it only when the text asks for fit (needsApIndex) and passes it in as apIndex.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./search-core.js'));
  } else {
    root.AntennaSearch = factory(root.SearchCore);
  }
})(typeof self !== 'undefined' ? self : this, function (core) {
  'use strict';

  // Names people type, mapped to vendor names in the catalog.
  const VENDOR_ALIASES = {
    'acceltex': ['AccelTex / Hubbell'],
    'hubbell': ['AccelTex / Hubbell'],
    'acceltex hubbell': ['AccelTex / Hubbell'],
    'ats': ['AccelTex / Hubbell'],
    'mobile mark': ['Mobile Mark'],
    'mobilemark': ['Mobile Mark'],
    'ventev': ['Ventev'],
    'pctel': ['PCTEL'],
    'te connectivity': ['TE Connectivity'],
    'te': ['TE Connectivity'],
    'laird': ['TE Connectivity'],
    'cisco': ['Cisco', 'Meraki'],
    'meraki': ['Meraki'],
    'cisco meraki': ['Meraki'],
    'extreme networks': ['Extreme'],
    'extreme': ['Extreme'],
    'hpe aruba networking': ['Aruba'],
    'hpe aruba': ['Aruba'],
    'aruba': ['Aruba'],
    'hpe': ['Aruba'],
    'fortinet': ['Fortinet'],
    'ruckus': ['Ruckus'],
    'commscope': ['Ruckus'],
    'cambium': ['Cambium']
  };

  const STOPWORDS = new Set((
    'a an the and or with without for of in on to at by from that which has have having need ' +
    'needs want looking look show me find give list i we our my any some all best good new ' +
    'antenna antennas ant model models unit units port ports lead leads element elements ' +
    'connector connectors connection plus more least minimum min max maximum capable compatible ' +
    'support supports supported option options type rated ready grade only just also both ' +
    'either use using is are be can will should would must please it its one something ghz ' +
    'band bands gain dbi beam beamwidth degree degrees deg width radio radios wifi wi-fi ' +
    'mount mounted mounting style kit'
  ).split(/\s+/));

  const DEG = '(?:°|º|\\s*deg(?:rees?)?|\\s*degrees?)';

  function rules(vendorsInData, apList, applicationsInData) {
    const present = new Set(vendorsInData);
    const aliases = Object.keys(VENDOR_ALIASES)
      .map(a => [a, VENDOR_ALIASES[a].filter(v => present.has(v))])
      .filter(([, v]) => v.length);
    vendorsInData.forEach(v => {
      const k = v.toLowerCase();
      if (!aliases.some(([a]) => a === k)) aliases.push([k, [v]]);
    });
    aliases.sort((x, y) => y[0].length - x[0].length);
    const lookup = new Map(aliases.map(([a, v]) => [a.replace(/[\s/-]/g, ''), v]));
    const vendorRe = new RegExp('(?:\\b(not|no|non|except|excluding|exclude|without)[\\s-]+)?\\b(' +
      aliases.map(([a]) => core.reEsc(a).replace(/\\-|\s|\//g, '[\\s/-]*')).join('|') + ')\\b', 'g');
    const B = core.NUM_BEFORE;
    const A = core.NUM_AFTER;

    const out = [];

    // Applications the vendor itself lists ("Warehouse" on AccelTex sheets). Built from the
    // catalog, so it only offers what some vendor has actually stated; we never map a venue
    // to a spec ourselves. A trailing s or es is fine ("warehouses").
    (applicationsInData || []).slice().sort((x, y) => y.length - x.length).forEach(app => {
      const word = app.toLowerCase().split(/\s+/).map(w => core.reEsc(w)).join('[\\s-]+');
      out.push({
        re: new RegExp('\\b' + word + '(?:e?s)?\\b', 'g'),
        make: () => ({ kind: 'app', value: app.toLowerCase(), label: 'Vendor lists for: ' + app })
      });
    });

    // "for an Aruba AP-514", "fits the CW9163E", "compatible with AP-584". Only APs the
    // compatibility index knows; the AP's own model is matched with or without its hyphen.
    if (apList && apList.length) {
      const apAlt = apList.slice()
        .sort((x, y) => y.model.length - x.model.length)
        .map(ap => '(?:' + core.reEsc(ap.vendor.toLowerCase()).replace(/\s|-/g, '[\\s-]*') + '[\\s-]+)?' +
          ap.model.toLowerCase().replace(/[\s-]/g, '').split('').map(c => core.reEsc(c)).join('[\\s-]?'))
        .join('|');
      // The lead-in is optional: "patch antenna AP-734" means the same as "patch antenna for an
      // AP-734". Only models in the index match, and antenna SKUs are claimed earlier.
      const apRe = new RegExp('(?:\\b(?:for|fits?|fitting|fit\\s+(?:on|to)|compatible\\s+with|works?\\s+with|to\\s+fit|goes?\\s+(?:on|with)|on)\\s+(?:an?\\s+|the\\s+|my\\s+)?)?\\b(' + apAlt + ')(?![a-z0-9])', 'g');
      out.push({ re: apRe, make: m => {
        const typed = m[1].replace(/[\s-]/g, '');
        const ap = apList.find(a => typed.endsWith(a.model.toLowerCase().replace(/[\s-]/g, '')));
        if (!ap) return null;
        const label = ap.fit === 'direct_fit' ? `Direct fit for ${ap.display}`
          : ap.fit === 'review_required' ? `Possible fit for ${ap.display} (needs review)`
            : `Fit for ${ap.display} can't be checked yet`;
        return { kind: 'fitsap', value: ap.id, label };
      } });
    }

    out.push(
      // Bands: tri-band, dual-band, single band, Wi-Fi 6E/7 (6 GHz), named bands.
      { re: /\bwi[\s-]?fi[\s-]?(?:6e|7)\b|\b(?:802\.)?11be\b/g,
        make: () => ({ kind: 'bands', value: ['6'], label: '6 GHz (Wi-Fi 6E/7)' }) },
      { re: /\btri[\s-]?band\b|\b2\.4\s*\/\s*5\s*\/\s*6(?:\s*ghz)?\b/g,
        make: () => ({ kind: 'bands', value: ['2.4', '5', '6'], label: '2.4, 5 and 6 GHz' }) },
      { re: /\bdual[\s-]?band\b|\b2\.4\s*\/\s*5(?:\s*ghz)?\b/g,
        make: () => ({ kind: 'bands', value: ['2.4', '5'], label: '2.4 and 5 GHz' }) },
      { re: /\b(?:5\s*\/\s*6|5\s*and\s*6)(?:\s*ghz)?\b/g,
        make: () => ({ kind: 'bands', value: ['5', '6'], label: '5 and 6 GHz' }) },
      { re: /\b(2\.4|5|6)\s*ghz\s*only\b|\bsingle[\s-]?band\s*(2\.4|5|6)(?:\s*ghz)?\b|\b(2\.4|5|6)\s*ghz\s*single[\s-]?band\b/g,
        make: m => { const b = m[1] || m[2] || m[3]; return { kind: 'bandsonly', value: [b], label: `${b} GHz only` }; } },
      { re: /\b6e\b|\b6\s*ghz\b/g, make: () => ({ kind: 'bands', value: ['6'], label: '6 GHz' }) },
      { re: /\b5\s*ghz\b/g, make: () => ({ kind: 'bands', value: ['5'], label: '5 GHz' }) },
      { re: /\b2\.4\s*(?:ghz)?\b/g, make: () => ({ kind: 'bands', value: ['2.4'], label: '2.4 GHz' }) },

      // Gain: "8 dBi", "at least 6 dBi", "6+ dBi", "under 5 dBi".
      { re: new RegExp(B + '\\b(\\d+(?:\\.\\d+)?)' + A + '\\s*-?\\s*dbi\\b' + A, 'g'),
        make: m => {
          const op = core.numOp(m[1], m[3] || m[4]);
          const n = +m[2];
          return { kind: 'gain', value: { op, n }, label: op ? `Gain ${core.opWords(op, n, ' dBi')}` : `Gain ${n} dBi` };
        } },
      { re: /\bhigh[\s-]gain\b/g, make: () => ({ kind: 'gain', value: { op: 'ge', n: 8 }, label: 'Gain 8 dBi or more' }) },
      { re: /\blow[\s-]gain\b/g, make: () => ({ kind: 'gain', value: { op: 'le', n: 4 }, label: 'Gain 4 dBi or less' }) },

      // Polarization.
      { re: /\b(?:dual|cross)[\s-]?(?:pol(?:arized|arization)?|slant)\b|\bslant\b|[±+]\s*\/?-?\s*45\s*°?|\bh\s*\/\s*v\b|\bv\s*\/\s*h\b|\bmimo\b/g,
        make: () => ({ kind: 'pol', value: 'dual', label: 'Dual-polarized' }) },
      { re: /\bcircular(?:ly)?(?:[\s-]polarized)?\b|\brhcp\b|\blhcp\b/g, make: () => ({ kind: 'pol', value: 'circular', label: 'Circular polarization' }) },
      { re: /\bvertical(?:ly)?[\s-]polarized\b/g, make: () => ({ kind: 'pol', value: 'vertical', label: 'Vertical polarization' }) },

      // Beamwidth (horizontal): "30 degree", "30°", "under 60 deg beam", "narrow beam".
      { re: new RegExp(B + '\\b(\\d{1,3})' + A + DEG + A + '(?:\\s*(?:h|horizontal|az(?:imuth)?))?(?:\\s*beam(?:width)?)?', 'g'),
        make: m => {
          const op = core.numOp(m[1], m[3] || m[4]);
          const n = +m[2];
          return { kind: 'beam', value: { op, n }, label: op ? `Beamwidth ${core.opWords(op, n, '°')}` : `Beamwidth about ${n}°` };
        } },
      // Narrow and wide, in horizontal beamwidth.
      { re: /\bnarrow(?:[\s-]?(?:beam(?:width)?|angle))?\b/g, make: () => ({ kind: 'beam', value: { op: 'le', n: 35 }, label: 'Narrow: beamwidth 35° or less' }) },
      { re: /\bwide(?:[\s-]?(?:beam(?:width)?|angle))?\b/g, make: () => ({ kind: 'beam', value: { op: 'ge', n: 60 }, label: 'Wide: beamwidth 60° or more' }) },

      // Form: omni, patch/panel/directional, high-density patch.
      { re: /\b(?:high[\s-]density|hd)[\s-]*(?:patch|panel)?\b|\bstadium\b/g, make: () => ({ kind: 'form', value: ['High-density patch'], label: 'High-density patch' }) },
      { re: /\bomni(?:[\s-]?directional)?\b|\bdipole\b|\bwhip\b|\bstick\b|\bbaton\b|\brubber[\s-]duck\b/g, make: () => ({ kind: 'form', value: ['Omni'], label: 'Omni' }) },
      { re: /\b(?:patch|panel|directional|flat[\s-]panel|sector)\b/g, make: () => ({ kind: 'form', value: ['Patch', 'High-density patch'], label: 'Patch / directional' }) },

      // Environment, using the table's own Indoor/Outdoor meaning.
      { re: /\bindoor\s*(?:\/|and|&|or)\s*outdoor\b|\bindoor[\s-]outdoor\b/g, make: () => ({ kind: 'env', value: 'Indoor/Outdoor', label: 'Indoor/Outdoor' }) },
      { re: /\b(?:outdoors?|outside|exterior|weather[\s-]?proof|ip[\s-]?6[5-9]k?)\b/g, make: () => ({ kind: 'env', value: 'Outdoor', label: 'Outdoor' }) },
      { re: /\b(?:indoors?|inside|ceiling|tile)\b/g, make: () => ({ kind: 'env', value: 'Indoor', label: 'Indoor' }) },

      // Connectors. Specific first: RP-SMA before SMA, RP-TNC before TNC.
      { re: /\brp[\s-]?sma\b|\breverse[\s-]?(?:polarity\s+)?sma\b/g, make: () => ({ kind: 'conn', value: 'rp-sma', label: 'RP-SMA' }) },
      { re: /\brp[\s-]?tnc\b|\breverse[\s-]?(?:polarity\s+)?tnc\b/g, make: () => ({ kind: 'conn', value: 'rp-tnc', label: 'RP-TNC' }) },
      { re: /\bqn\b/g, make: () => ({ kind: 'conn', value: 'qn', label: 'QN' }) },
      { re: /\bsma\b/g, make: () => ({ kind: 'conn', value: 'sma', label: 'SMA' }) },
      { re: /\btnc\b/g, make: () => ({ kind: 'conn', value: 'tnc', label: 'TNC' }) },
      { re: /\bdart\d*\b|\bocta?l?[\s-]dart\b/g, make: () => ({ kind: 'conn', value: 'dart', label: 'DART' }) },
      { re: /\bn[\s-]?(?:type|style)\b|\btype[\s-]n\b|\bn[\s-](?:male|female|jack|plug|connectors?)\b|\bn(?=[\s-]+(?:male|female|jack|plug))/g,
        make: () => ({ kind: 'conn', value: 'n', label: 'N-type' }) },
      // Plug or jack (the connector body). "Male"/"female" read the same way here.
      { re: /\b(?:female|jack)\b/g, make: () => ({ kind: 'mating', value: 'jack', label: 'Jack (female)' }) },
      { re: /\b(?:male|plug)\b/g, make: () => ({ kind: 'mating', value: 'plug', label: 'Plug (male)' }) },

      // Ports / leads: "4-port", "4 ports", "4 leads", "4x4", "single port", "dual port".
      { re: new RegExp(B + '(?<![a-z0-9]-?)\\b(\\d{1,2})' + A + '\\s*-?\\s*(?:ports?|leads?|elements?|connectors?|feeds?|elem)\\b' + A, 'g'),
        make: m => {
          const op = core.numOp(m[1], m[3] || m[4]);
          const n = +m[2];
          return { kind: 'leads', value: { op, n }, label: op ? `${core.opWords(op, n)} ports` : `${n} ports` };
        } },
      { re: /\b([1-8])\s?x\s?\1\b(?:\s*mimo)?/g, make: m => ({ kind: 'leads', value: { op: null, n: +m[1] }, label: `${m[1]} ports` }) },
      { re: /\bsingle[\s-](?:port|lead|feed)\b/g, make: () => ({ kind: 'leads', value: { op: null, n: 1 }, label: '1 port' }) },
      { re: /\b(?:dual|two)[\s-](?:ports?|leads?|feeds?)\b/g, make: () => ({ kind: 'leads', value: { op: null, n: 2 }, label: '2 ports' }) },

      // Mounting and cable.
      { re: /\bceiling[\s-]mount(?:ed)?\b/g, make: () => ({ kind: 'mount', value: 'ceiling', label: 'Ceiling mount' }) },
      { re: /\bwall[\s-]?mount(?:ed|able)?\b|\bwall\b/g, make: () => ({ kind: 'mount', value: 'wall', label: 'Wall mount' }) },
      { re: /\b(?:pole|mast|pipe)(?:[\s-]mount(?:ed|able)?)?\b/g, make: () => ({ kind: 'mount', value: 'pole', label: 'Pole / mast mount' }) },
      { re: /\b(?:pigtails?|with\s+(?:a\s+)?cables?|cable\s+included|leads?\s+included)\b/g, make: () => ({ kind: 'pigtail', label: 'Pigtail cable' }) },

      // Vendors last, with "not".
      { re: vendorRe, make: m => {
        const names = lookup.get(m[2].replace(/[\s/-]/g, '')) || [];
        return m[1] ? { kind: 'novendor', value: names, label: 'Not ' + names.join(' / ') }
          : { kind: 'vendor', value: names, label: names.join(' / ') };
      } }
    );
    return out;
  }

  // Does the text ask which antennas fit an AP? Then the page should load the index first.
  // Also true for anything shaped like a model number (AP-734, CW9163E, 9120AXP), since a bare
  // AP model counts too.
  function needsApIndex(text) {
    const t = String(text || '');
    return /\b(?:for|fits?|fitting|compatible|works?\s+with|to\s+fit|goes?\s+(?:on|with)|on)\s+(?:an?\s+|the\s+|my\s+)?[a-z-]*[\s-]*[a-z]*[\s-]*\d/i.test(t) ||
      /[a-z][\s-]?\d{2,}|\d{3,}[a-z]/i.test(t);
  }

  // The compatibility index as a short AP list for the rules.
  function apListFromIndex(index) {
    if (!index || !index.by_ap) return [];
    return Object.keys(index.by_ap).map(id => {
      const ap = index.by_ap[id];
      const display = ap.display_name || id;
      const vendor = id.split(':')[0].replace(/-/g, ' ');
      const vendorShown = display.toLowerCase().startsWith(vendor) ? display.slice(0, vendor.length) : vendor;
      return { id, display, fit: fitsFor(index, id).status, vendor: vendorShown, model: display.slice(vendorShown.length).trim() || id.split(':')[1] };
    });
  }

  const names = e => [e.sku, e.legacy_sku].filter(Boolean);

  function parseAntennaQuery(text, catalog, apIndex) {
    const cat = catalog || [];
    const vendors = [...new Set(cat.map(e => e.vendor).filter(Boolean))];
    const modelNames = cat.flatMap(names);
    const applications = [...new Map(cat.flatMap(e => [].concat(e.applications || []))
      .filter(a => typeof a === 'string' && a.trim())
      .map(a => [a.trim().toLowerCase(), a.trim()])).values()];
    return core.parseQuery(text, {
      rules: rules(vendors, apListFromIndex(apIndex), applications),
      stopwords: STOPWORDS,
      modelNames,
      skuNames: modelNames
    });
  }

  const gains = e => Object.values(e.gain_dbi || {}).filter(v => typeof v === 'number');
  // Horizontal beamwidth in degrees, per band or as a single value.
  function beams(e) {
    const h = e.beamwidth && e.beamwidth.horizontal;
    const vals = typeof h === 'string' ? [h] : Object.values(h || {});
    return vals.flatMap(v => String(v).match(/\d+(?:\.\d+)?/g) || []).map(Number);
  }
  // An interface sold in several connector versions counts as each of them.
  const versions = i => (Array.isArray(i.connector_options) && i.connector_options.length ? i.connector_options : [i]);
  const families = e => (e.rf_interfaces || []).flatMap(i => versions(i).map(v => v.connector_family)).filter(Boolean);
  const matings = e => (e.rf_interfaces || []).flatMap(i => versions(i).map(v => v.mating)).filter(Boolean);
  const connText = e => String(e.connector || '').toLowerCase();

  // Connector family from the RF interfaces, or from the connector text when those are empty.
  function hasConn(e, fam) {
    const f = families(e);
    if (f.length) return f.includes(fam);
    const t = connText(e).replace(/[\s-]/g, '');
    if (fam === 'rp-sma') return /rpsma|reversesma/.test(t);
    if (fam === 'rp-tnc') return /rptnc|reversetnc/.test(t);
    if (fam === 'sma') return /(?<!rp)sma/.test(t);
    if (fam === 'tnc') return /(?<!rp)tnc/.test(t);
    if (fam === 'n') return /^n(?![a-z])|ntype|nstyle|nmale|nfemale|njack|nplug/.test(t);
    return t.includes(fam);
  }
  function hasMating(e, m) {
    const ms = matings(e);
    if (ms.length) return ms.includes(m);
    const t = connText(e);
    return m === 'jack' ? /female|jack/.test(t) : /\bmale|plug/.test(t);
  }
  function envOk(value, selected) {
    const v = String(value || '').toLowerCase();
    if (selected === 'Indoor/Outdoor') return v === 'indoor/outdoor' || (v.includes('indoor') && v.includes('outdoor'));
    if (selected === 'Indoor') return v === 'indoor' || v.includes('indoor/outdoor') || v === 'indoor or outdoor';
    return v === 'outdoor' || v.includes('indoor/outdoor') || v === 'indoor or outdoor';
  }
  function polOk(e, kind) {
    const p = String(e.polarization || '').toLowerCase();
    if (kind === 'circular') return /circular|rhcp|lhcp/.test(p);
    if (kind === 'vertical') return /vertical/.test(p);
    return /horizontal.*vertical|vertical.*horizontal|±\s*45|slant|dual[\s-]?pol|cross[\s-]?pol|h\s*\/\s*v/.test(p);
  }

  /* Which antennas the compatibility index lists for an AP: direct fits when it has any,
     otherwise the ones it marks for review. A review entry only counts when the index could
     compare the two at all: not when the antenna has no RF interface data or the AP's
     antenna ports aren't described yet (e.g. a proprietary 6-pin connector). When nothing
     is left, the fit can't be checked, and the search doesn't narrow by it. */
  const UNCHECKABLE = ['ANTENNA_RF_INTERFACE_MISSING', 'AP_NO_WIFI_INTERFACE'];
  function fitsFor(apIndex, apId) {
    const ap = apIndex && apIndex.by_ap && apIndex.by_ap[apId];
    if (!ap) return { ids: new Set(), status: 'unknown' };
    const direct = ap.results.filter(r => r.status === 'direct_fit');
    if (direct.length) return { ids: new Set(direct.map(r => r.antenna_id)), status: 'direct_fit' };
    const review = ap.results.filter(r => r.status === 'review_required' &&
      !(r.reason_codes || []).some(c => UNCHECKABLE.includes(c)));
    if (review.length) return { ids: new Set(review.map(r => r.antenna_id)), status: 'review_required' };
    return { ids: new Set(), status: 'unknown' };
  }

  // Same kind is OR, different kinds AND. Bands asked for must all be covered.
  function buildAntennaMatcher(parsed, apIndex) {
    const by = k => parsed.criteria.filter(c => c.kind === k);
    const vendorsIn = new Set(by('vendor').flatMap(c => c.value));
    const vendorsOut = new Set(by('novendor').flatMap(c => c.value));
    const bands = [...new Set(by('bands').flatMap(c => c.value))];
    const bandsOnly = by('bandsonly').map(c => c.value[0]);
    const forms = new Set(by('form').flatMap(c => c.value));
    const envs = by('env').map(c => c.value);
    const conns = by('conn').map(c => c.value);
    const matingsWanted = by('mating').map(c => c.value);
    const gainsWanted = by('gain').map(c => c.value);
    const beamsWanted = by('beam').map(c => c.value);
    const leads = by('leads').map(c => c.value);
    const leadsEq = leads.filter(l => !l.op).map(l => l.n);
    const leadsRange = leads.filter(l => l.op);
    const pols = by('pol').map(c => c.value);
    const mounts = by('mount').map(c => c.value);
    const pigtail = by('pigtail').length > 0;
    const fits = by('fitsap').map(c => fitsFor(apIndex, c.value));
    const apps = by('app').map(c => c.value);
    const models = core.modelMatcher(parsed.models);

    return e => {
      if (vendorsIn.size && !vendorsIn.has(e.vendor)) return false;
      if (vendorsOut.has(e.vendor)) return false;
      if (parsed.models.length && !models(names(e))) return false;
      const eb = (e.bands || []).map(String);
      if (bands.some(b => !eb.includes(b))) return false;
      if (bandsOnly.length && !(eb.length === 1 && bandsOnly.includes(eb[0]))) return false;
      if (forms.size && !forms.has(e.form)) return false;
      if (envs.length && !envs.some(v => envOk(e.indoor_outdoor, v))) return false;
      if (conns.length && !conns.some(f => hasConn(e, f))) return false;
      if (matingsWanted.length && !matingsWanted.some(m => hasMating(e, m))) return false;
      if (gainsWanted.length) {
        const g = gains(e);
        if (!g.length) return false;
        const max = Math.max(...g);
        for (const w of gainsWanted) {
          if (w.op === 'ge' && max < w.n) return false;
          if (w.op === 'le' && max > w.n) return false;
          if (!w.op && !g.some(v => Math.abs(v - w.n) <= 0.5)) return false;
        }
      }
      if (beamsWanted.length) {
        const b = beams(e);
        if (!b.length) return false;
        for (const w of beamsWanted) {
          if (w.op === 'ge' && !b.some(v => v >= w.n)) return false;
          if (w.op === 'le' && !b.some(v => v <= w.n)) return false;
          if (!w.op && !b.some(v => Math.abs(v - w.n) <= 5)) return false;
        }
      }
      const lc = typeof e.lead_count === 'number' ? e.lead_count : null;
      if (leadsEq.length && !leadsEq.includes(lc)) return false;
      if (leadsRange.some(l => lc == null || !core.numOk(lc, l.op, l.n))) return false;
      if (pols.some(p => !polOk(e, p))) return false;
      if (mounts.some(m => !String(e.mount_type || '').toLowerCase().includes(m) &&
        !(m === 'pole' && /mast|pipe/.test(String(e.mount_type || '').toLowerCase())))) return false;
      if (pigtail && !(e.rf_interfaces || []).some(i => i.attachment === 'pigtail' || (i.cable && i.cable.included))) return false;
      if (fits.some(f => f.status !== 'unknown' && !f.ids.has(e.antenna_id))) return false;
      if (apps.length && !apps.some(a => [].concat(e.applications || []).some(x => String(x).toLowerCase() === a))) return false;
      return true;
    };
  }

  return {
    parseAntennaQuery,
    buildAntennaMatcher,
    needsApIndex,
    apListFromIndex,
    fitsFor,
    VENDOR_ALIASES
  };
});
