#!/usr/bin/env node
'use strict';

const assert = require('assert');
const matcher = require('../../compatibility-matcher.js');

function pass(name) {
  console.log('  ✓ ' + name);
}

function makeAp(overrides) {
  return Object.assign({
    ap_id: 'test:ap-complete',
    hardware_profile_id: 'test:ap-complete',
    vendor: 'Test',
    model: 'AP-Complete',
    display_name: 'Test AP-Complete',
    status: 'active',
    supported_bands: ['2.4', '5', '6'],
    antenna_architecture: 'external_only',
    antenna_configurations: [
      {
        configuration_id: 'default',
        label: 'Default',
        is_default: true,
        active_bands: ['2.4', '5', '6'],
        integrated_antenna_groups: [],
        external_interfaces: [
          {
            interface_id: 'wifi-rpsma',
            purpose: 'client_radio',
            requirement: 'required',
            attachment: 'bulkhead',
            connector: {
              family: 'rp-sma',
              variant: null,
              mating: 'jack',
              orientation: null
            },
            connector_count: 4,
            rf_path_count: 4,
            path_groups: [
              {
                path_group_id: 'all',
                count: 4,
                bands: ['2.4', '5', '6'],
                interchangeable: true
              }
            ],
            included_accessory_ids: [],
            capabilities: [],
            restrictions: [],
            source_ids: ['test-ds']
          }
        ]
      }
    ],
    rf_sources: [{ source_id: 'test-ds', url: 'https://example.com', title: 'Test' }],
    completeness: { status: 'complete', missing: [] }
  }, overrides || {});
}

function makeAntenna(overrides) {
  return Object.assign({
    antenna_id: 'test:ant-1',
    vendor: 'TestAnt',
    sku: 'ANT-1',
    bands: ['2.4', '5', '6'],
    connector: 'RPSMA Male',
    lead_count: 4,
    rf_interfaces: [
      {
        interface_id: 'main',
        attachment: 'pigtail',
        connector_family: 'rp-sma',
        connector_variant: null,
        mating: 'plug',
        orientation: null,
        connector_count: 4,
        physical_lead_count: 4,
        rf_path_count: 4,
        bands: ['2.4', '5', '6'],
        cable: { included: true, length_mm: 910, type: 'LMR-100', removable: false }
      }
    ]
  }, overrides || {});
}

console.log('compatibility matcher tests');

{
  const r = matcher.matchAntennaToAp(makeAntenna(), makeAp());
  assert.strictEqual(r.status, 'direct_fit');
  assert.strictEqual(r.units_required, 1);
  assert.ok(r.reasons.some(x => x.code === 'CONNECTOR_EXACT'));
  pass('direct_fit when connector/paths/bands/cable complete');
}

{
  const ant = makeAntenna({
    lead_count: 1,
    rf_interfaces: [
      Object.assign({}, makeAntenna().rf_interfaces[0], {
        connector_count: 1,
        physical_lead_count: 1,
        rf_path_count: 1
      })
    ]
  });
  const r = matcher.matchAntennaToAp(ant, makeAp());
  assert.strictEqual(r.status, 'direct_fit');
  assert.strictEqual(r.units_required, 4);
  assert.ok(r.reasons.some(x => x.code === 'MULTI_UNIT'));
  pass('multi-unit solution when AP ports are equivalent');
}

{
  // Matching uses plug/jack only; the datasheet's wording (connector_label) is display. An AP
  // whose datasheet says "RP-SMA male" (the center pin) but whose port is a jack still fits plugs.
  const ap = makeAp();
  ap.antenna_configurations[0].external_interfaces[0].connector.connector_label = 'RP-SMA male';
  const r = matcher.matchAntennaToAp(makeAntenna(), ap);
  assert.strictEqual(r.status, 'direct_fit');
  const jackToJack = makeAntenna({
    rf_interfaces: [Object.assign({}, makeAntenna().rf_interfaces[0], { mating: 'jack' })]
  });
  const r2 = matcher.matchAntennaToAp(jackToJack, makeAp());
  assert.strictEqual(r2.status, 'requires_cable');
  assert.ok(r2.reasons.some(x => x.code === 'CONNECTOR_JUMPER_REQUIRED'));
  assert.ok(!r2.reasons.some(x => x.code === 'CABLE_UNKNOWN'));
  const jackNoCableFacts = makeAntenna({
    rf_interfaces: [Object.assign({}, makeAntenna().rf_interfaces[0], {
      mating: 'jack', cable: { included: null, length_mm: null, type: null, removable: null }
    })]
  });
  assert.strictEqual(matcher.matchAntennaToAp(jackNoCableFacts, makeAp()).status, 'requires_cable');
  const plugAp = makeAp();
  plugAp.antenna_configurations[0].external_interfaces[0].connector.mating = 'plug';
  const r3 = matcher.matchAntennaToAp(makeAntenna(), plugAp);
  assert.strictEqual(r3.status, 'incompatible');
  assert.ok(r3.reasons.some(x => x.code === 'CONNECTOR_GENDER_MISMATCH'));
  pass('plug mates jack whatever the label says; jack to jack needs a jumper; plug to plug does not fit');
}

{
  // A gap on another port (BLE here) does not hold up a Wi-Fi match; a gap on the Wi-Fi port does.
  const apIfaceId = makeAp().antenna_configurations[0].external_interfaces[0].interface_id;
  const bleGap = makeAp({
    completeness: { status: 'incomplete', missing: ['antenna_configurations.default.external_interfaces.ble-n.connector.mating'] }
  });
  assert.strictEqual(matcher.matchAntennaToAp(makeAntenna(), bleGap).status, 'direct_fit');
  const wifiGap = makeAp({
    completeness: { status: 'incomplete', missing: ['antenna_configurations.default.external_interfaces.' + apIfaceId + '.connector.mating'] }
  });
  assert.strictEqual(matcher.matchAntennaToAp(makeAntenna(), wifiGap).status, 'review_required');
  pass('only profile gaps on the matched Wi-Fi port force review');
}

{
  const ant = makeAntenna({
    rf_interfaces: [
      Object.assign({}, makeAntenna().rf_interfaces[0], { connector_family: 'n', mating: 'plug' })
    ]
  });
  const r = matcher.matchAntennaToAp(ant, makeAp());
  assert.strictEqual(r.status, 'incompatible');
  assert.ok(r.reasons.some(x => x.code === 'CONNECTOR_FAMILY_MISMATCH'));
  pass('incompatible on connector family mismatch');
}

{
  const ant = makeAntenna({
    lead_count: 6,
    rf_interfaces: [
      Object.assign({}, makeAntenna().rf_interfaces[0], {
        connector_count: 6,
        physical_lead_count: 6,
        rf_path_count: 6
      })
    ]
  });
  const r = matcher.matchAntennaToAp(ant, makeAp());
  assert.strictEqual(r.status, 'incompatible');
  assert.ok(r.reasons.some(x => x.code === 'PATHS_EXTRA'));
  pass('incompatible when antenna has more RF paths than the AP');
}

{
  // Mirrors AP-734 (4 RP-SMA, dual-band + 6 GHz groups) vs ATS-01060 (6 leads).
  const ap734 = makeAp({
    ap_id: 'aruba:ap-734',
    completeness: {
      status: 'incomplete',
      missing: ['antenna_configurations.default.external_interfaces.wifi-rpsma.connector.mating']
    },
    antenna_configurations: [
      {
        configuration_id: 'default',
        label: 'Default',
        is_default: true,
        active_bands: ['2.4', '5', '6'],
        integrated_antenna_groups: [],
        external_interfaces: [
          Object.assign({}, makeAp().antenna_configurations[0].external_interfaces[0], {
            connector: { family: 'rp-sma', variant: null, connector_label: 'RP-SMA', mating: null, orientation: null },
            connector_count: 4,
            rf_path_count: 4,
            path_groups: [
              { path_group_id: 'dual-band', count: 2, bands: ['2.4', '5'], interchangeable: true },
              { path_group_id: 'six', count: 2, bands: ['6'], interchangeable: true }
            ]
          })
        ]
      }
    ]
  });
  const ats01060 = makeAntenna({
    antenna_id: 'acceltex:ats-01060',
    sku: 'ATS-01060',
    lead_count: 6,
    rf_interfaces: [
      Object.assign({}, makeAntenna().rf_interfaces[0], {
        connector_count: 6,
        physical_lead_count: 6,
        rf_path_count: 6,
        mating: 'plug'
      })
    ]
  });
  const r = matcher.matchAntennaToAp(ats01060, ap734);
  assert.strictEqual(r.status, 'incompatible');
  assert.ok(r.reasons.some(x => x.code === 'PATHS_EXTRA'));
  pass('AP-734 excludes 6-lead ATS-01060 despite incomplete AP mating');
}

{
  // Catalog rows sometimes only have top-level lead_count (no rf_interfaces).
  const ant = makeAntenna({
    lead_count: 10,
    rf_interfaces: []
  });
  const r = matcher.matchAntennaToAp(ant, makeAp());
  assert.strictEqual(r.status, 'incompatible');
  assert.ok(r.reasons.some(x => x.code === 'PATHS_EXTRA'));
  pass('incompatible on surplus lead_count when rf_interfaces are missing');
}

{
  const ant = makeAntenna({
    connector: 'Right Angle DART',
    lead_count: 1,
    rf_interfaces: []
  });
  const r = matcher.matchAntennaToAp(ant, makeAp());
  assert.strictEqual(r.status, 'incompatible');
  assert.ok(r.reasons.some(x => x.code === 'CONNECTOR_FAMILY_MISMATCH'));
  pass('incompatible when free-text connector is DART vs RP-SMA AP');
}

{
  const ant = makeAntenna({
    bands: ['2.4', '5'],
    rf_interfaces: [
      Object.assign({}, makeAntenna().rf_interfaces[0], { bands: ['2.4', '5'] })
    ]
  });
  const r = matcher.matchAntennaToAp(ant, makeAp());
  assert.strictEqual(r.status, 'incompatible');
  assert.ok(r.reasons.some(x => x.code === 'BAND_MISSING'));
  pass('incompatible when required 6 GHz path uncovered');
}

{
  const ap = makeAp({
    completeness: {
      status: 'incomplete',
      missing: ['antenna_configurations.default.external_interfaces.wifi-rpsma.connector.mating']
    },
    antenna_configurations: [
      {
        configuration_id: 'default',
        label: 'Default',
        is_default: true,
        active_bands: ['2.4', '5', '6'],
        integrated_antenna_groups: [],
        external_interfaces: [
          Object.assign({}, makeAp().antenna_configurations[0].external_interfaces[0], {
            connector: { family: 'rp-sma', variant: null, connector_label: 'RP-SMA', mating: null, orientation: null }
          })
        ]
      }
    ]
  });
  const r = matcher.matchAntennaToAp(makeAntenna(), ap);
  assert.strictEqual(r.status, 'review_required');
  assert.ok(r.reasons.some(x => x.code === 'CONNECTOR_GENDER_UNKNOWN' || x.code === 'AP_PROFILE_INCOMPLETE'));
  pass('review_required when AP plug/jack missing');
}

{
  const ant = makeAntenna({
    compatibility_claims: [
      { ap_id: 'test:ap-complete', claim: 'vendor_listed', source_id: 'sheet-1', restrictions: [], note: null }
    ],
    rf_interfaces: []
  });
  const r = matcher.matchAntennaToAp(ant, makeAp({
    completeness: { status: 'incomplete', missing: ['mating'] }
  }));
  assert.strictEqual(r.status, 'vendor_listed_unverified');
  pass('vendor_listed_unverified when claim exists but RF data incomplete');
}

{
  const dartAp = makeAp({
    ap_id: 'cisco:cw9174e',
    completeness: { status: 'complete', missing: [] },
    antenna_configurations: [
      {
        configuration_id: 'default',
        label: 'Default',
        is_default: true,
        active_bands: ['2.4', '5', '6'],
        integrated_antenna_groups: [],
        external_interfaces: [
          {
            interface_id: 'dart-8',
            purpose: 'client_radio',
            requirement: 'required',
            attachment: 'proprietary_multiport',
            connector: { family: 'dart', variant: 'dart-8', connector_label: null, mating: null, orientation: null },
            connector_count: 1,
            rf_path_count: 8,
            path_groups: [
              { path_group_id: 'all', count: 8, bands: ['2.4', '5', '6'], interchangeable: true }
            ],
            included_accessory_ids: [],
            capabilities: ['self_identifying'],
            restrictions: [],
            source_ids: ['ds']
          }
        ]
      }
    ]
  });
  const ant = makeAntenna({
    antenna_id: 'acceltex:ats-02691',
    rf_interfaces: [
      {
        interface_id: 'main',
        attachment: 'proprietary_multiport',
        connector_family: 'dart',
        connector_variant: 'octal-straight',
        mating: null,
        orientation: 'straight',
        connector_count: 1,
        physical_lead_count: 1,
        rf_path_count: 8,
        bands: ['2.4', '5', '6'],
        cable: { included: true, length_mm: 910, type: 'ATS-100', removable: false }
      }
    ]
  });
  const r = matcher.matchAntennaToAp(ant, dartAp);
  assert.strictEqual(r.status, 'direct_fit');
  pass('proprietary DART variant alias matches for direct_fit');
}

{
  // Blank cable facts on a plug antenna: leads, then mount wording, then form decide.
  const blank = { included: null, length_mm: null, type: null, removable: null };
  const oneLead = { connector_count: 1, physical_lead_count: 1, rf_path_count: 1, cable: blank, attachment: 'bulkhead' };
  const base = makeAntenna().rf_interfaces[0];
  const withLeads = makeAntenna({ cable_type: 'ATS-200', rf_interfaces: [Object.assign({}, base, { cable: blank, attachment: 'bulkhead' })] });
  const leadsResult = matcher.matchAntennaToAp(withLeads, makeAp());
  assert.strictEqual(leadsResult.status, 'direct_fit');
  assert.ok(leadsResult.reasons.some(x => x.code === 'LEADS_INCLUDED'));
  const dipole = makeAntenna({ lead_count: 1, form: 'Omni', mount_type: 'Direct connect to radio', rf_interfaces: [Object.assign({}, base, oneLead)] });
  assert.ok(matcher.matchAntennaToAp(dipole, makeAp()).reasons.some(x => x.code === 'MOUNT_DIRECT'));
  const mastOmni = makeAntenna({ lead_count: 1, form: 'Omni', mount_type: 'Pole/mast', rf_interfaces: [Object.assign({}, base, oneLead)] });
  const mastResult = matcher.matchAntennaToAp(mastOmni, makeAp());
  assert.ok(mastResult.reasons.some(x => x.code === 'MOUNT_REMOTE'));
  assert.notStrictEqual(mastResult.status, 'direct_fit');
  pass('plug antenna with blank cable facts: leads, mount wording, then form decide');
}

{
  const ant = makeAntenna({
    rf_interfaces: [
      Object.assign({}, makeAntenna().rf_interfaces[0], {
        cable: { included: false, length_mm: null, type: null, removable: null },
        attachment: 'bulkhead'
      })
    ]
  });
  const r = matcher.matchAntennaToAp(ant, makeAp());
  assert.strictEqual(r.status, 'requires_cable');
  assert.ok(r.reasons.some(x => x.code === 'MOUNT_REMOTE'));
  pass('plug on the body with no cable (sourced) requires an extension cable');
}

{
  // Sourced direct plug with no pigtail screws onto the AP.
  const ant = makeAntenna({
    rf_interfaces: [
      Object.assign({}, makeAntenna().rf_interfaces[0], {
        cable: { included: false, length_mm: null, type: null, removable: null },
        attachment: 'direct',
        connector_count: 1,
        physical_lead_count: 1,
        rf_path_count: 1
      })
    ]
  });
  const r = matcher.matchAntennaToAp(ant, makeAp());
  assert.strictEqual(r.status, 'direct_fit');
  assert.ok(r.reasons.some(x => x.code === 'MOUNT_DIRECT'));
  pass('direct attachment with cable.included false is a direct fit');
}

{
  // Connector versions: the version that fits wins and says what to order.
  const base = makeAntenna().rf_interfaces[0];
  const versions = makeAntenna({
    lead_count: 1,
    rf_interfaces: [Object.assign({}, base, {
      connector_family: null, mating: null, connector_label: 'Rev Pol SMA plug or SMA plug',
      attachment: 'direct', connector_count: 1, physical_lead_count: 1, rf_path_count: 1,
      cable: { included: false, length_mm: null, type: null, removable: null },
      connector_options: [
        { order_code: 'X-S', connector_family: 'sma', connector_variant: null, connector_label: 'SMA plug', mating: 'plug' },
        { order_code: 'X-RS', connector_family: 'rp-sma', connector_variant: null, connector_label: 'Rev Pol SMA plug', mating: 'plug' }
      ]
    })]
  });
  const r = matcher.matchAntennaToAp(versions, makeAp());
  assert.notStrictEqual(r.status, 'incompatible');
  assert.strictEqual(r.order_code, 'X-RS');
  assert.ok(r.reasons.some(x => x.code === 'CONNECTOR_OPTION' && /X-RS/.test(x.message)));
  pass('connector versions: the fitting version wins and names what to order');
}

{
  // NMO antennas need an NMO mount with a cable, never a direct fit.
  const base = makeAntenna().rf_interfaces[0];
  const nmo = makeAntenna({
    lead_count: 1,
    rf_interfaces: [Object.assign({}, base, {
      connector_family: 'nmo', mating: null, connector_label: 'NMO mount', attachment: 'bulkhead',
      connector_count: 1, physical_lead_count: 1, rf_path_count: 1,
      cable: { included: false, length_mm: null, type: null, removable: null }
    })]
  });
  const r = matcher.matchAntennaToAp(nmo, makeAp());
  assert.ok(r.reasons.some(x => x.code === 'NMO_MOUNT_REQUIRED'));
  assert.ok(['requires_adapter', 'incompatible'].includes(r.status));
  assert.notStrictEqual(r.status, 'direct_fit');
  pass('NMO antennas need an NMO mount with a cable');
}

{
  const envelope = {
    schema_name: 'apcomparison.external-antenna-profiles',
    schema_version: '2.0.0',
    generated_at: 'x',
    source_revision: 'y',
    profile_count: 0,
    profiles: []
  };
  assert.throws(() => matcher.assertEnvelope(envelope), /Unsupported schema major/);
  pass('rejects unsupported AP export major version');
}

{
  assert.strictEqual(
    matcher.DISCLAIMERS.bannerTitle,
    'Best-effort compatibility guidance'
  );
  assert.ok(matcher.DISCLAIMERS.bannerBody.indexOf('Verify compatibility with the manufacturers') !== -1);
  assert.strictEqual(
    matcher.DISCLAIMERS.compact,
    'Best-effort match — verify with the manufacturers before purchase or installation.'
  );
  pass('disclaimer wording matches architecture');
}

console.log('OK: all compatibility matcher tests passed');
