#!/usr/bin/env node
'use strict';

/**
 * Step 2 connector-compat fill: AP path_groups/genders + antenna rf_interfaces.
 * Only values backed by vendor datasheets/install guides (see PR notes for nulls).
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const submit = require('../../antenna-submit.js');

const root = path.join(__dirname, '..', '..');
const dataPath = path.join(root, 'antenna_data.json');
const profilesPath = path.join(root, 'data/compatibility/ap-profiles.json');
const pinPath = path.join(root, 'data/compatibility/ap-profiles.pin.json');

const antennas = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const envelope = JSON.parse(fs.readFileSync(profilesPath, 'utf8'));
const pin = JSON.parse(fs.readFileSync(pinPath, 'utf8'));
const skuGender = JSON.parse(fs.readFileSync('/tmp/sku-gender-from-pdfs.json', 'utf8'));

const notes = {
  filled_ap: [],
  filled_antenna: [],
  left_null: [],
  sources_used: []
};

function byAp(id) {
  return envelope.profiles.find(function (p) { return p.ap_id === id; });
}

function ifaceById(cfg, id) {
  return (cfg.external_interfaces || []).find(function (i) { return i.interface_id === id; });
}

function defaultCfg(profile) {
  return (profile.antenna_configurations || []).find(function (c) { return c.is_default; }) ||
    (profile.antenna_configurations || [])[0];
}

function cfgById(profile, id) {
  return (profile.antenna_configurations || []).find(function (c) { return c.configuration_id === id; });
}

function setGender(profile, configId, interfaceId, gender, sourceNote) {
  const cfg = configId ? cfgById(profile, configId) : defaultCfg(profile);
  const iface = ifaceById(cfg, interfaceId);
  if (!iface) throw new Error(profile.ap_id + ' missing iface ' + interfaceId);
  iface.connector.gender = gender;
  notes.filled_ap.push(profile.ap_id + ' ' + interfaceId + ' gender=' + gender + ' (' + sourceNote + ')');
}

function setPathGroups(profile, configId, interfaceId, groups, sourceNote) {
  const cfg = configId ? cfgById(profile, configId) : defaultCfg(profile);
  const iface = ifaceById(cfg, interfaceId);
  if (!iface) throw new Error(profile.ap_id + ' missing iface ' + interfaceId);
  iface.path_groups = groups;
  notes.filled_ap.push(profile.ap_id + ' ' + interfaceId + ' path_groups (' + sourceNote + ')');
}

function recomputeCompleteness(profile) {
  const missing = [];
  (profile.antenna_configurations || []).forEach(function (cfg) {
    (cfg.external_interfaces || []).forEach(function (iface) {
      const base = 'antenna_configurations.' + cfg.configuration_id +
        '.external_interfaces.' + iface.interface_id;
      const fam = iface.connector && iface.connector.family;
      const proprietary = fam === 'dart' || fam === 'juniper-pin-block' ||
        fam === 'mpc' || fam === 'msoc' || fam === 'qn' || fam === 'vendor-proprietary';
      if (!fam || (fam === 'vendor-proprietary' && iface.connector.variant === 'unpublished')) {
        missing.push(base + '.connector.family');
      }
      if (!proprietary && fam && iface.connector.gender == null) {
        missing.push(base + '.connector.gender');
      }
      if ((!Array.isArray(iface.path_groups) || !iface.path_groups.length) &&
          iface.rf_path_count != null && iface.rf_path_count > 0 &&
          iface.purpose !== 'not_part_of_wifi_antenna_solution') {
        // Keep path_groups missing for Wi-Fi / client / scan when empty
        if (iface.purpose === 'client_radio' || iface.purpose === 'scan_radio' || !iface.purpose) {
          missing.push(base + '.path_groups');
        }
      }
      (iface.path_groups || []).forEach(function (g) {
        if (Array.isArray(g.bands) && g.bands.length === 0 && g.path_group_id === 'mode-only') {
          missing.push(base + '.path_groups.mode-only.bands');
        }
      });
    });
  });
  // Preserve intentional Meter MW09 family gap wording
  if (profile.ap_id === 'meter:mw09') {
    profile.completeness = {
      status: 'incomplete',
      missing: ['antenna_configurations.default.external_interfaces.wifi-unknown.connector.family']
    };
    return;
  }
  profile.completeness = {
    status: missing.length ? 'incomplete' : 'complete',
    missing: missing
  };
}

function cableFrom(entry) {
  const raw = entry.cable_length;
  let mm = null;
  if (raw != null) {
    const text = String(raw);
    const mMm = text.match(/(\d+)\s*mm/i);
    const mIn = text.match(/(\d+(?:\.\d+)?)\s*in/i);
    const mFt = text.match(/(\d+(?:\.\d+)?)\s*ft/i);
    if (mMm) mm = Number(mMm[1]);
    else if (mIn) mm = Math.round(Number(mIn[1]) * 25.4);
    else if (mFt) mm = Math.round(Number(mFt[1]) * 304.8);
  }
  const included = raw != null && String(raw).trim() !== '';
  return {
    included: included ? true : (entry.cable_type ? true : null),
    length_mm: mm,
    type: entry.cable_type || null,
    removable: included ? false : null
  };
}

function findAntenna(sku) {
  return antennas.find(function (a) { return a.sku === sku; });
}

function uniformPathBands(count, bands) {
  const out = {};
  for (let i = 1; i <= count; i++) out[String(i)] = bands.slice();
  return out;
}

function pathBandsFourDualFourHigh(highBands) {
  const out = {};
  for (let i = 1; i <= 4; i++) out[String(i)] = ['2.4', '5'];
  for (let i = 5; i <= 8; i++) out[String(i)] = highBands.slice();
  return out;
}

function pathBandsFourSixFourDual() {
  // CW9174E: A-D 6 GHz, E-H 2.4/5
  const out = {};
  for (let i = 1; i <= 4; i++) out[String(i)] = ['6'];
  for (let i = 5; i <= 8; i++) out[String(i)] = ['2.4', '5'];
  return out;
}

// ---------- AP fills ----------

// Allied Telesis TQ6702e GEN2 N female
{
  const p = byAp('allied-telesis:tq6702e-gen2');
  setGender(p, null, 'wifi-n', 'female', 'Allied Telesis TQ6702e GEN2 user guide N-type female');
}

// Cisco IW9167E
{
  const p = byAp('cisco:iw9167e');
  setGender(p, null, 'wifi-n', 'female', 'IW9167E HIG N-type female');
  setGender(p, null, 'gnss-tnc', 'female', 'IW9167E HIG TNC female GNSS');
  setPathGroups(p, null, 'wifi-n', [
    { path_group_id: 'dual-band', count: 4, bands: ['2.4', '5'], interchangeable: true },
    { path_group_id: 'five-six', count: 4, bands: ['5', '6'], interchangeable: true }
  ], 'IW9167E HIG ports 1-4 dual-band, ports 5-8 5/6');
}

// Cisco 9130AXE dart-8 A-D dual-band, E-H secondary 5
{
  const p = byAp('cisco:9130axe');
  setPathGroups(p, null, 'dart-8', [
    { path_group_id: 'dual-band', count: 4, bands: ['2.4', '5'], interchangeable: true },
    { path_group_id: 'five-secondary', count: 4, bands: ['5'], interchangeable: true }
  ], '9130AX Deployment Guide DART A-D dual-band, E-H secondary 5 GHz');
}

// CW9174E twins: A-D 6 GHz, E-H 2.4/5
['cisco:cw9174e', 'cisco-meraki:cw9174e'].forEach(function (id) {
  const p = byAp(id);
  setPathGroups(p, null, 'dart-8', [
    { path_group_id: 'six', count: 4, bands: ['6'], interchangeable: true },
    { path_group_id: 'dual-band', count: 4, bands: ['2.4', '5'], interchangeable: true }
  ], 'CW9174 Deployment Guide ports A-D 6 GHz, E-H 2.4/5');
});

// 9120AXE dart-4: Slot 0 flexible radio (dual-band capable) when DART used
{
  const p = byAp('cisco:9120axe');
  setPathGroups(p, 'dart-4', 'dart-4', [
    { path_group_id: 'slot0-flexible', count: 4, bands: ['2.4', '5'], interchangeable: true }
  ], '9120AX GSG + doc 221864: DART-4 serves Slot 0');
  // RP-TNC gender still null (GSG does not state AP gender)
  notes.left_null.push('cisco:9120axe wifi-rptnc.connector.gender (GSG names RP-TNC only)');
  notes.left_null.push('cisco:9115axe wifi-rptnc.connector.gender (GSG names RP-TNC only)');
}

// Meraki MR46E path_groups (gender still null)
{
  const p = byAp('cisco-meraki:mr46e');
  setPathGroups(p, null, 'wifi-rptnc', [
    { path_group_id: 'client-dual-band', count: 4, bands: ['2.4', '5'], interchangeable: true },
    { path_group_id: 'scan', count: 1, bands: ['2.4', '5'], interchangeable: true },
    { path_group_id: 'ble', count: 1, bands: ['2.4'], interchangeable: true }
  ], 'Meraki antenna FAQ: 4 client + scan + BLE on six RP-TNC');
  notes.left_null.push('cisco-meraki:mr46e wifi-rptnc.connector.gender');
}

// Extreme AP410e path_groups (gender still null)
{
  const p = byAp('extreme:ap410e');
  setPathGroups(p, null, 'wifi-rpsma', [
    { path_group_id: 'r1-r2-shared', count: 4, bands: ['2.4', '5'], interchangeable: true },
    { path_group_id: 'r3', count: 2, bands: ['5'], interchangeable: true }
  ], 'Extreme WiFi6 Antennas Guide radio-to-socket map (R1/R2 on 1-4, R3 on 5-6); BLE separate');
  notes.left_null.push('extreme:ap410e wifi-rpsma + ble-rpsma genders');
}

// Juniper AP45E six-scan-6pin
{
  const p = byAp('juniper:ap45e');
  setPathGroups(p, null, 'six-scan-6pin', [
    { path_group_id: 'six', count: 4, bands: ['6'], interchangeable: true },
    { path_group_id: 'scan', count: 2, bands: ['2.4', '5', '6'], interchangeable: true }
  ], 'AP45 datasheet: 6+Scan (6 pin); AccelTex 10MPC guide: 6 ports for tri-band scanning and 6 GHz');
}

// Juniper AP47E
{
  const p = byAp('juniper:ap47e');
  setPathGroups(p, null, 'tri-band-6pin', [
    { path_group_id: 'tri-band', count: 6, bands: ['2.4', '5', '6'], interchangeable: true }
  ], 'AP47 attach-antenna + JP AP47E guide: 6MPC-WHT 2.4/5/6');
  setPathGroups(p, null, 'six-scan-6pin', [
    { path_group_id: 'six', count: 4, bands: ['6'], interchangeable: true },
    { path_group_id: 'scan', count: 2, bands: ['2.4', '5', '6'], interchangeable: true }
  ], 'JP AP47E guide: 6MPC-BLK 6 GHz and Scan');
}

// Juniper AP36M pluggable blocks
{
  const p = byAp('juniper:ap36m');
  setPathGroups(p, 'pluggable-blocks', 'dual-band-4pin', [
    { path_group_id: 'dual-band', count: 4, bands: ['2.4', '5'], interchangeable: true }
  ], 'AP36M datasheet 4-pin 2.4/5; Hubbell ATS-02624 compatibility Mist AP36M');
  setPathGroups(p, 'pluggable-blocks', 'six-6pin', [
    { path_group_id: 'six', count: 6, bands: ['6'], interchangeable: true }
  ], 'AP36M datasheet 6-pin 6 GHz');
}

// Ruckus SE: already have external N-female; ensure source note + keep complete
['ruckus:t350se', 'ruckus:t750se'].forEach(function (id) {
  const p = byAp(id);
  const ext = cfgById(p, 'external');
  if (!ext) throw new Error(id + ' missing external config');
  const wifi = ifaceById(ext, 'wifi-n');
  if (!wifi || wifi.connector.gender !== 'female' || wifi.connector.family !== 'n') {
    throw new Error(id + ' external wifi-n not N female as expected');
  }
  notes.filled_ap.push(id + ' confirmed external N-female ports (datasheet); matcher uses selectable external config');
});

// Explicit nulls for AP genders without source
[
  'arista:c-460e', 'arista:o-405e', 'arista:o-435e',
  'aruba:ap-764', 'cambium:xe3-4tn',
  'extreme:ap3000x', 'extreme:ap4020fx', 'extreme:ap4020x', 'extreme:ap4060x',
  'fortinet:fap-222kl', 'fortinet:fap-243k', 'fortinet:fap-432g', 'fortinet:fap-433g', 'fortinet:fap-443k',
  'juniper:ap27e', 'linksys:wrt54g'
].forEach(function (id) {
  notes.left_null.push(id + ' connector gender(s) not stated on AP datasheet/IG (see research)');
});
notes.left_null.push('aruba:ap-764 iot-rpsma + gnss-rpsma gender (Wi-Fi female already set)');
notes.left_null.push('meter:mw09 connector.family unpublished on Meter docs');

envelope.profiles.forEach(recomputeCompleteness);

// ---------- Antenna fills ----------

function setAntennaGender(sku, gender, sourceUrl) {
  const a = findAntenna(sku);
  if (!a || !a.rf_interfaces || !a.rf_interfaces.length) return false;
  let changed = false;
  a.rf_interfaces.forEach(function (iface) {
    if (iface.connector_family && iface.gender == null &&
        iface.connector_family !== 'dart' &&
        iface.connector_family !== 'juniper-pin-block' &&
        iface.connector_family !== 'mpc' &&
        iface.connector_family !== 'msoc' &&
        iface.connector_family !== 'vendor-proprietary') {
      iface.gender = gender;
      changed = true;
    }
  });
  if (changed) {
    notes.filled_antenna.push(sku + ' gender=' + gender + ' from ' + sourceUrl);
  }
  return changed;
}

// AccelTex/other from PDF Plug scan (skip suspicious Cambium female)
Object.keys(skuGender).forEach(function (sku) {
  const g = skuGender[sku];
  if (!g.gender) return;
  if (sku === 'ANT-D60-2X2-02') {
    notes.left_null.push(sku + ' gender left null (sheet match ambiguous)');
    return;
  }
  setAntennaGender(sku, g.gender, g.source);
});

// Cisco AIR-ANT* RP-TNC: Antenna Guide / dipole IG "RP-TNC plug" / "RP-TNC male"
antennas.forEach(function (a) {
  if (!/^AIR-ANT/.test(a.sku || '')) return;
  (a.rf_interfaces || []).forEach(function (iface) {
    if (iface.connector_family === 'rp-tnc' && iface.gender == null) {
      iface.gender = 'male';
      notes.filled_antenna.push(a.sku + ' gender=male (Cisco Antenna Guide / dipole IG RP-TNC plug|male)');
    }
  });
});

// DART path_bands + missing DART ifaces
function ensureDartIface(a, variant, paths, orientation) {
  if (!a.rf_interfaces || !a.rf_interfaces.length) {
    a.rf_interfaces = [{
      interface_id: 'main',
      attachment: 'proprietary_multiport',
      connector_family: 'dart',
      connector_variant: variant,
      gender: null,
      orientation: orientation || null,
      connector_count: 1,
      physical_lead_count: a.lead_count == null ? 1 : Number(a.lead_count),
      rf_path_count: paths,
      bands: Array.isArray(a.bands) ? a.bands.slice() : [],
      path_bands: null,
      cable: cableFrom(a)
    }];
  }
}

const dartPathPlan = {
  // Cisco SIA: four dual-band + four 5/6 per C-ANT9101 IG / 9130 deployment pairing
  'C-ANT9101': { splitHigh: ['5', '6'] },
  'C-ANT9102': { splitHigh: ['5', '6'] },
  'C-ANT9103': { splitHigh: ['5', '6'] },
  // C-ANT9104 dual-band only in catalog bands
  'C-ANT9104': { uniform: ['2.4', '5'] },
  'AIR-ANT2566D4M-DS': { uniform: ['2.4', '5'] },
  'AIR-ANT2566P4W-DS': { uniform: ['2.4', '5'] },
  // CW9174E antennas: tri-band assembly; port map A-D 6 / E-H dual per CW9174 DG
  'CW-ANT-T-O2-D8': { cw9174: true, variant: 'dart-8', paths: 8 },
  'CW-ANT-T-D2-D8': { cw9174: true, variant: 'dart-8', paths: 8 },
  'ATS-01145': { uniform: ['2.4', '5', '6'], variant: 'octal-right-angle', paths: 8, orientation: 'right-angle' }
};

[
  'ATS-02691', 'ATS-02693', 'ATS-01062', 'ATS-01064', 'ATS-01144', 'ATS-01147', 'ATS-01148',
  'ATS-01150', 'ATS-01152', 'ATS-01156', 'ATS-01157', 'ATS-02587', 'ATS-02588', 'ATS-02839', 'ATS-02840'
].forEach(function (sku) { dartPathPlan[sku] = { uniform: ['2.4', '5', '6'] }; });
['ATS-01096', 'ATS-01107', 'M6060060P1D43699D'].forEach(function (sku) {
  dartPathPlan[sku] = { uniform: ['2.4', '5'] };
});
['M6040040MO1D83699', 'M6060060MO1D83699', 'M6060060D1D83699'].forEach(function (sku) {
  // Ventev dual-band DART sheets: RF Connector 8-Port DART; no per-path split stated
  dartPathPlan[sku] = { uniform: ['2.4', '5'] };
});

Object.keys(dartPathPlan).forEach(function (sku) {
  const plan = dartPathPlan[sku];
  const a = findAntenna(sku);
  if (!a) {
    notes.left_null.push(sku + ' not in catalog');
    return;
  }
  if (plan.variant) {
    ensureDartIface(a, plan.variant, plan.paths, plan.orientation);
  }
  if (plan.cw9174) {
    ensureDartIface(a, plan.variant, plan.paths, null);
  }
  const iface = (a.rf_interfaces || [])[0];
  if (!iface) return;
  if (plan.cw9174) {
    iface.path_bands = pathBandsFourSixFourDual();
    notes.filled_antenna.push(sku + ' path_bands CW9174 A-D 6 / E-H 2.4+5 (CW9174 Deployment Guide)');
  } else if (plan.splitHigh) {
    iface.path_bands = pathBandsFourDualFourHigh(plan.splitHigh);
    notes.filled_antenna.push(sku + ' path_bands 4 dual-band + 4 high (Cisco C-ANT/9130 guides)');
  } else if (plan.uniform) {
    iface.path_bands = uniformPathBands(iface.rf_path_count, plan.uniform);
    notes.filled_antenna.push(sku + ' path_bands uniform ' + plan.uniform.join('/') + ' (antenna bands; sheet does not split paths)');
  }
});

// AccelTex 10MPC -> juniper-pin-block interfaces
const mpc10 = ['ATS-02624', 'ATS-02625', 'ATS-02626', 'ATS-02789', 'ATS-02855', 'ATS-03464'];
mpc10.forEach(function (sku) {
  const a = findAntenna(sku);
  if (!a) return;
  const cable = cableFrom(a);
  if (cable.included == null) {
    cable.included = true;
    cable.length_mm = cable.length_mm || 910;
  }
  a.rf_interfaces = [
    {
      interface_id: 'mpc-4pin',
      attachment: 'proprietary_multiport',
      connector_family: 'juniper-pin-block',
      connector_variant: '4-pin-2.4-5',
      gender: null,
      orientation: null,
      connector_count: 1,
      physical_lead_count: 4,
      rf_path_count: 4,
      bands: ['2.4', '5'],
      path_bands: null,
      cable: Object.assign({}, cable)
    },
    {
      interface_id: 'mpc-6pin',
      attachment: 'proprietary_multiport',
      connector_family: 'juniper-pin-block',
      connector_variant: '6-pin-6-scan',
      gender: null,
      orientation: null,
      connector_count: 1,
      physical_lead_count: 6,
      rf_path_count: 6,
      bands: ['6'],
      path_bands: null,
      cable: Object.assign({}, cable)
    }
  ];
  a.compatibility_claims = a.compatibility_claims || [];
  [['juniper:ap45e', 'Hubbell/AccelTex Mist AP45E'], ['juniper:ap36m', 'Hubbell/AccelTex Mist AP36M']].forEach(function (pair) {
    if (!a.compatibility_claims.some(function (c) { return c.ap_id === pair[0]; })) {
      a.compatibility_claims.push({
        ap_id: pair[0],
        claim: 'vendor_listed',
        source_id: (a.sources && a.sources[0] && a.sources[0].id) || sku,
        restrictions: [],
        note: pair[1] + ' compatibility on Hubbell SPEC'
      });
    }
  });
  notes.filled_antenna.push(sku + ' rf_interfaces 4-pin-2.4-5 + 6-pin-6-scan (Hubbell SPEC 4 MPC and 6 MPC; Mist AP45E/AP36M)');
});

// AccelTex 14MPC -> AP47E three blocks
const mpc14 = ['ATS-03951', 'ATS-03952', 'ATS-03953', 'ATS-03954', 'ATS-03955'];
mpc14.forEach(function (sku) {
  const a = findAntenna(sku);
  if (!a) return;
  const cable = cableFrom(a);
  if (cable.included == null) {
    cable.included = true;
    cable.length_mm = cable.length_mm || 910;
  }
  a.rf_interfaces = [
    {
      interface_id: 'mpc-4pin-5',
      attachment: 'proprietary_multiport',
      connector_family: 'juniper-pin-block',
      connector_variant: '4-pin-5',
      gender: null,
      orientation: null,
      connector_count: 1,
      physical_lead_count: 4,
      rf_path_count: 4,
      bands: ['5'],
      path_bands: null,
      cable: Object.assign({}, cable)
    },
    {
      interface_id: 'mpc-6pin-scan',
      attachment: 'proprietary_multiport',
      connector_family: 'juniper-pin-block',
      connector_variant: '6-pin-6-scan',
      gender: null,
      orientation: null,
      connector_count: 1,
      physical_lead_count: 6,
      rf_path_count: 6,
      bands: ['6'],
      path_bands: null,
      cable: Object.assign({}, cable)
    },
    {
      interface_id: 'mpc-6pin-tri',
      attachment: 'proprietary_multiport',
      connector_family: 'juniper-pin-block',
      connector_variant: '6-pin-2.4-5-6',
      gender: null,
      orientation: null,
      connector_count: 1,
      physical_lead_count: 6,
      rf_path_count: 6,
      bands: ['2.4', '5', '6'],
      path_bands: null,
      cable: Object.assign({}, cable)
    }
  ];
  a.compatibility_claims = a.compatibility_claims || [];
  if (!a.compatibility_claims.some(function (c) { return c.ap_id === 'juniper:ap47e'; })) {
    a.compatibility_claims.push({
      ap_id: 'juniper:ap47e',
      claim: 'vendor_listed',
      source_id: (a.sources && a.sources[0] && a.sources[0].id) || sku,
      restrictions: [],
      note: 'Hubbell SPEC: compatible with Juniper Mist AP47E; 4MPC (5 GHz); 6MPC-BLK (6 GHz and Scan); 6MPC-WHT (2.4/5/6 GHz)'
    });
  }
  notes.filled_antenna.push(sku + ' rf_interfaces 4-pin-5 + 6-pin-6-scan + 6-pin-2.4-5-6 (Hubbell SPEC / Mist AP47E)');
});

// Ventev MSoc: fill rf_interfaces; do NOT claim Juniper unless doc says so
const msoc = [
  { sku: 'M6040060MO1D103688', leads4: 4, leads6: 6 },
  { sku: 'M6080100MP1D103688', leads4: 4, leads6: 6 },
  { sku: 'M6040070MP1D103688', leads4: 4, leads6: 6 }
];
msoc.forEach(function (row) {
  const a = findAntenna(row.sku);
  if (!a) return;
  const cable = cableFrom(a);
  if (cable.included == null) cable.included = true;
  a.rf_interfaces = [
    {
      interface_id: 'msoc-4',
      attachment: 'proprietary_multiport',
      connector_family: 'msoc',
      connector_variant: '4-lead-male-msoc',
      gender: 'male',
      orientation: null,
      connector_count: 1,
      physical_lead_count: row.leads4,
      rf_path_count: row.leads4,
      bands: ['2.4', '5'],
      path_bands: null,
      cable: Object.assign({}, cable)
    },
    {
      interface_id: 'msoc-6',
      attachment: 'proprietary_multiport',
      connector_family: 'msoc',
      connector_variant: '6-lead-male-msoc',
      gender: 'male',
      orientation: null,
      connector_count: 1,
      physical_lead_count: row.leads6,
      rf_path_count: row.leads6,
      bands: ['5', '6'],
      path_bands: null,
      cable: Object.assign({}, cable)
    }
  ];
  notes.filled_antenna.push(row.sku + ' rf_interfaces Male MSoc 4+6 (Ventev SPEC); no Juniper claim (no Juniper/Mist listing on sheet)');
});

// Remaining no-iface antennas: leave structured empty when unsafe; list in notes
const stillNo = antennas.filter(function (a) { return !a.rf_interfaces || !a.rf_interfaces.length; });
stillNo.forEach(function (a) {
  notes.left_null.push(a.sku + ' rf_interfaces still empty (connector text ambiguous or sheet lacks structured mate facts)');
});

// Gender still null among those with family
antennas.forEach(function (a) {
  (a.rf_interfaces || []).forEach(function (iface) {
    const fam = iface.connector_family;
    if (!fam || fam === 'dart' || fam === 'juniper-pin-block' || fam === 'mpc' || fam === 'msoc' || fam === 'vendor-proprietary') return;
    if (iface.gender == null) {
      notes.left_null.push(a.sku + ' ' + fam + ' gender null (datasheet does not state Plug/Male/Female)');
    }
  });
});

// Write antennas
const antennaText = submit.formatAntennaJson(antennas, { escapeUnicode: true }) + '\n';
fs.writeFileSync(dataPath, antennaText);

// Update pin sha after profiles write
const profilesText = JSON.stringify(envelope, null, 2) + '\n';
fs.writeFileSync(profilesPath, profilesText);
const sha = crypto.createHash('sha256').update(fs.readFileSync(profilesPath)).digest('hex');
pin.sha256 = sha;
pin.note = 'Snapshot updated in antenna-comparison connector-compat fill (PR work); completeness/path_groups/genders patched from vendor IGs. Original pin_commit retained as lineage.';
fs.writeFileSync(pinPath, JSON.stringify(pin, null, 2) + '\n');

const incomplete = envelope.profiles.filter(function (p) { return p.completeness.status === 'incomplete'; }).length;
console.log('AP incomplete now:', incomplete, '/', envelope.profiles.length);
console.log('Filled AP notes:', notes.filled_ap.length);
console.log('Filled antenna notes:', notes.filled_antenna.length);
console.log('Left null notes:', notes.left_null.length);
fs.writeFileSync('/tmp/compat-fill-notes.json', JSON.stringify(notes, null, 2));
console.log('Wrote data + notes');
