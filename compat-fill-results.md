# Compatibility connector fill results

**Draft PR; do not merge until Dan reviews.**

## Before / after (index)

| Metric | Before (Step 1) | After |
|---|---:|---:|
| Incomplete AP profiles | 30 | 22 |
| Complete AP profiles | 18 | 26 |
| direct_fit | 314 | 467 |
| review_required | 4800 | 2203 |
| incompatible | 27478 | 29922 |
| Review with ANTENNA_RF_INTERFACE_MISSING | 691 | 625 |
| Review with AP_NO_WIFI_INTERFACE | 2037 | 0 |

### direct_fit per AP (after, non-zero)
- `alcatel-lucent:ap1572`: 8
- `allied-telesis:tq6702e-gen2`: 5
- `aruba:ap-504`: 13
- `aruba:ap-514`: 60
- `aruba:ap-518`: 28
- `aruba:ap-574`: 20
- `aruba:ap-584`: 36
- `aruba:ap-734`: 17
- `aruba:ap-754`: 7
- `cisco-meraki:cw9163e`: 15
- `cisco-meraki:cw9174e`: 21
- `cisco-meraki:cw9177e`: 5
- `cisco-meraki:cw9179f`: 36
- `cisco-meraki:mr76`: 36
- `cisco:9130axe`: 24
- `cisco:cw9163e`: 15
- `cisco:cw9174e`: 21
- `cisco:cw9177e`: 5
- `cisco:cw9179f`: 36
- `cisco:iw9167e`: 5
- `juniper:ap36m`: 6
- `juniper:ap45e`: 6
- `juniper:ap47e`: 5
- `ruckus:t350se`: 1
- `ruckus:t750se`: 36


## Values left null (document did not state)

### AP connector genders still incomplete
Arista C-460E / O-405E / O-435E; Aruba AP-764 IoT+GNSS; Cambium XE3-4TN GPS SMA; Meraki MR46E RP-TNC; Cisco 9115AXE / 9120AXE RP-TNC; Extreme AP3000X / AP4020FX / AP4020X / AP4060X / AP410e; Fortinet FAP-222KL / 243K / 432G / 433G / 443K; Juniper AP27E; Linksys WRT54G.

### Other AP gaps
- `extreme:ap5022fx` breakout `mode-only` bands still empty
- `meter:mw09` connector family still unpublished

### Antenna genders still null
Most AccelTex/Hubbell Hubbell-SPEC-only rows (Connector Type RPSMA / N-Style without Plug), plus Ventev/Meraki/OEM rows whose sheets do not say Male/Female/Plug. Filled only where a linked sheet said Plug/Male (AccelTex legacy sheets, Cisco Antenna Guide RP-TNC plug/male, TE PSQ sheet, Ventev MSoc Male, Ventev RPSMA Male/N-Male dual-term antennas).

### Antenna rf_interfaces still empty
ATS-01082 (SMA and RPSMA composite); Mobile Mark SMA/RPSMA or SMA/TNC config SKUs; TE Connectivity push-pin TRA*/TRAB* series.

## Ruckus T350se / T750SE
Confirmed from Ruckus datasheets/QSG: SE models have external N-type female Wi-Fi ports (2 on T350se, 4 on T750SE) in addition to internal 120 deg sector. Profiles kept; external config `wifi-n.requirement` set to `required` so selectable matching uses those ports. Matcher also falls back to a config with Wi-Fi external interfaces when the default is internal-only.

## Screenshots

- Cisco 9130AXE: `/opt/cursor/artifacts/finder_9130axe_dart_direct.png`
- Juniper AP47E: `/opt/cursor/artifacts/finder_ap47e_mpc_direct.png`
- Allied Telesis TQ6702e GEN2 (N-female): `/opt/cursor/artifacts/finder_tq6702e_n_female_direct.png`
- Also under `/cursor/stores/bc-dff0ed48-cafa-48e8-bd44-7250d253f513/media/finder-compat/`
