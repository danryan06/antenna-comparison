#!/usr/bin/env node
'use strict';

/**
 * Plain-language search on the real catalog (search-core.js + search-antenna.js): how each
 * phrasing is read, and that the antennas it returns really have what was asked for.
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

const root = path.join(__dirname, '..', '..');
const core = require(path.join(root, 'search-core.js'));
const S = require(path.join(root, 'search-antenna.js'));
const data = JSON.parse(fs.readFileSync(path.join(root, 'antenna_catalog.json'), 'utf8'));
const index = JSON.parse(fs.readFileSync(path.join(root, 'data/compatibility/ap_antenna_index.json'), 'utf8'));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

const parse = (q, idx) => S.parseAntennaQuery(q, data, idx);
const run = (q, idx) => data.filter(S.buildAntennaMatcher(parse(q, idx), idx));
const labels = (q, idx) => parse(q, idx).criteria.map(c => c.label);
const reads = (q, expected, idx) => assert.deepStrictEqual(labels(q, idx), expected, q);
const gainMax = e => Math.max(...Object.values(e.gain_dbi || {}).filter(v => typeof v === 'number'));

// The shared core: same file as the AP and switch sites.
assert.strictEqual(core.SEARCH_CORE_VERSION, 2);
assert.ok(!/^\s*(export|import)\s/m.test(fs.readFileSync(path.join(root, 'search-core.js'), 'utf8')));

// Bands.
reads('tri-band', ['2.4, 5 and 6 GHz']);
reads('2.4/5/6', ['2.4, 5 and 6 GHz']);
reads('dual band', ['2.4 and 5 GHz']);
reads('Wi-Fi 7', ['6 GHz (Wi-Fi 6E/7)']);
reads('6E', ['6 GHz']);
reads('2.4 GHz only', ['2.4 GHz only']);
assert.ok(run('tri-band').every(e => ['2.4', '5', '6'].every(b => e.bands.includes(b))));
assert.ok(run('2.4 GHz only').every(e => e.bands.length === 1 && e.bands[0] === '2.4'));

// Gain.
reads('8 dBi', ['Gain 8 dBi']);
reads('at least 6 dBi', ['Gain 6 dBi or more']);
reads('6+ dBi', ['Gain 6 dBi or more']);
reads('under 5 dBi', ['Gain 5 dBi or less']);
assert.ok(run('at least 6 dBi').every(e => gainMax(e) >= 6));
assert.ok(run('under 5 dBi').every(e => gainMax(e) <= 5));

// Beamwidth, without mistaking ±45° polarization for a beam.
reads('30 degree', ['Beamwidth about 30°']);
reads('wide triband patch', ['Wide: beamwidth 60° or more', '2.4, 5 and 6 GHz', 'Patch / directional']);
reads('narrow patch', ['Narrow: beamwidth 35° or less', 'Patch / directional']);
reads('under 40° beamwidth', ['Beamwidth 40° or less']);
reads('dual slant ±45 patch', ['Dual-polarized', 'Patch / directional']);
const dup = parse('dual slant ±45 patch').criteria[0];
assert.strictEqual(core.removeSpan('dual slant ±45 patch', dup.start, dup.end, dup.also), 'patch', 'one chip for the same thing said twice removes both');

// Form and environment.
for (const q of ['omni', 'omnidirectional', 'dipole', 'whip']) reads(q, ['Omni']);
for (const q of ['patch', 'panel', 'directional', 'sector']) reads(q, ['Patch / directional']);
reads('high density patch', ['High-density patch']);
reads('outdoor', ['Outdoor']);
reads('IP67', ['Outdoor']);
reads('indoor/outdoor', ['Indoor/Outdoor']);
assert.ok(run('omni').every(e => e.form === 'Omni'));

// Connectors: RP-SMA is not SMA, RP-TNC is not TNC.
for (const q of ['RP-SMA', 'rpsma', 'RP SMA', 'reverse polarity SMA']) reads(q, ['RP-SMA']);
for (const q of ['N-type', 'N type', 'type N', 'N female', 'N-style']) assert.ok(labels(q).includes('N-type'), q);
reads('SMA', ['SMA']);
reads('RP-TNC', ['RP-TNC']);
const fam = e => (e.rf_interfaces || []).flatMap(i =>
  (Array.isArray(i.connector_options) && i.connector_options.length ? i.connector_options : [i]).map(v => v.connector_family));
assert.ok(run('RP-SMA').every(e => fam(e).length ? fam(e).includes('rp-sma') : /rp-?sma/i.test(e.connector)));
assert.ok(run('SMA').every(e => !fam(e).includes('rp-sma') || fam(e).includes('sma')));

// Ports.
for (const q of ['4-port', '4 port', '4 ports', '4 leads', '4x4']) reads(q, ['4 ports']);
reads('at least 6 ports', ['6 or more ports']);
assert.ok(run('4-port').every(e => e.lead_count === 4));

// Vendors and SKUs.
reads('acceltex', ['AccelTex / Hubbell']);
reads('mobile mark', ['Mobile Mark']);
assert.ok(run('ventev or pctel').every(e => ['Ventev', 'PCTEL'].includes(e.vendor)));
assert.ok(run('not cisco').every(e => !['Cisco', 'Meraki'].includes(e.vendor)));
assert.deepStrictEqual(run('ATS-03414').map(e => e.sku), ['ATS-03414']);
assert.ok(run('AIR-ANT2524*').length > 1 && run('AIR-ANT2524*').every(e => e.sku.startsWith('AIR-ANT2524')));

// Fit for an AP: only with the index, direct fits when there are any.
assert.ok(S.needsApIndex('antennas for an Aruba AP-514'));
assert.ok(!S.needsApIndex('tri-band omni'));
reads('for an Aruba AP-514', ['Direct fit for Aruba AP-514'], index);
reads('for AP514', ['Direct fit for Aruba AP-514'], index);
const direct514 = new Set(index.by_ap['aruba:ap-514'].results.filter(r => r.status === 'direct_fit').map(r => r.antenna_id));
assert.ok(run('for AP-514', index).every(e => direct514.has(e.antenna_id)));
// AP27E is settled (AccelTex lead-end RP-SMA plugs), so it has direct fits now.
reads('works with Juniper AP27E', ['Direct fit for Juniper AP27E'], index);
// An AP whose Wi-Fi port plug/jack is still unsourced only has fits that need review.
assert.ok(labels('works with AP1322', index)[0].includes('needs review'));
// The WRT54G easter egg is left out of antenna matching entirely.
assert.ok(!index.by_ap['linksys:wrt54g']);
// The AP47E's 6-pin ports are described now, so its AccelTex MPC antennas are direct fits.
reads('compatible with AP47E', ['Direct fit for Juniper AP47E'], index);
// An AP whose antenna ports the index can't compare yet (Meter MW09's unpublished connector) doesn't narrow.
reads('compatible with MW09', ["Fit for Meter MW09 can't be checked yet"], index);
assert.strictEqual(run('narrow patch compatible with MW09', index).length, run('narrow patch').length);

// The whole sentence, and what isn't understood.
const r = run('tri-band omni outdoor N-type at least 6 dBi');
assert.ok(r.length > 0 && r.every(e => e.form === 'Omni' && gainMax(e) >= 6 && e.bands.includes('6')));
assert.deepStrictEqual(parse('omni for the gym bleachers').ignored.map(w => w.text), ['gym', 'bleachers']);

// The page loads the format helpers, then the shared core, then the antenna rules.
assert.ok(/<script src="antenna-format\.js"><\/script>\s*<script src="search-core\.js[^"]*"><\/script>\s*<script src="search-antenna\.js[^"]*"><\/script>\s*<script src="js\/index\.js/.test(html));
assert.ok(/id="search-understood"/.test(html));

// Antennas sold in more than one connector version match each version.
assert.ok(run('RP-SMA').some(e => e.antenna_id === 'mobile-mark:pskn4-w6e'));
assert.ok(run('SMA').some(e => e.antenna_id === 'mobile-mark:pskn4-w6e'));

// A bare AP model works like "for an AP-734".
reads('patch antenna AP-734', ['Patch / directional', 'Direct fit for Aruba AP-734'], index);
reads('patch AP734', ['Patch / directional', 'Direct fit for Aruba AP-734'], index);
assert.ok(S.needsApIndex('patch antenna AP-734'));
assert.ok(S.needsApIndex('CW9163E'));
assert.ok(!S.needsApIndex('8 dBi dual-band patch'));

// Vendor-listed applications: "warehouse" finds every antenna whose vendor lists Warehouse,
// not just ones with the word in their name.
reads('warehouse', ['Vendor lists for: Warehouse']);
const wh = run('warehouse');
assert.ok(wh.length >= 20, 'warehouse matches ' + wh.length);
assert.ok(wh.every(e => [].concat(e.applications || []).some(a => /warehouse/i.test(a))));
assert.ok(wh.some(e => /AccelTex/.test(e.vendor)));
reads('warehouses patch', ['Vendor lists for: Warehouse', 'Patch / directional']);

console.log('Plain-language search tests passed.');
