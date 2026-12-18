# Compatibility gaps worklist

**STOP FOR REVIEW.** Step 1 only. Do not fill connector data until Dan says go.

Branch: `cursor/compat-gaps-worklist-1581`

Scope rules for Step 2 (after approval):
- Sources: vendor datasheets, installation guides, and antenna guides only (Cisco Antenna Guide and AP hardware installation guides; Juniper/Mist hardware guides; AccelTex/Hubbell, Ventev, and other antenna makers' spec sheets).
- Record each source on the entry's `sources`.
- If a document does not state a value, leave it `null` and list that gap in the PR.
- Never infer gender or pin maps from a photo or from a similar model.
- Do not touch `search-core.js` or `search-antenna.js` (PR #83).

## Baseline (from current compatibility index build)

- Incomplete AP profiles: **30** (complete: 18)
- Status totals: direct_fit=314, review_required=4800, incompatible=27478
- Review rows with `ANTENNA_RF_INTERFACE_MISSING`: **691**
- Review rows with `AP_NO_WIFI_INTERFACE`: **2037**
- `direct_fit` counts per AP (non-zero only):
  - `alcatel-lucent:ap1572`: 8
  - `aruba:ap-504`: 13
  - `aruba:ap-514`: 55
  - `aruba:ap-518`: 26
  - `aruba:ap-574`: 19
  - `aruba:ap-584`: 34
  - `aruba:ap-734`: 14
  - `aruba:ap-754`: 7
  - `cisco-meraki:cw9163e`: 13
  - `cisco-meraki:cw9177e`: 5
  - `cisco-meraki:cw9179f`: 34
  - `cisco-meraki:mr76`: 34
  - `cisco:cw9163e`: 13
  - `cisco:cw9177e`: 5
  - `cisco:cw9179f`: 34

---

## 1. Cisco DART

### 1a. AP `path_groups`

| AP | Gap | Planned document |
|---|---|---|
| `cisco:9120axe` (dart-4 config) | `antenna_configurations.dart-4.external_interfaces.dart-4.path_groups` empty | Cisco Catalyst 9120AX Getting Started Guide: https://www.cisco.com/c/en/us/td/docs/wireless/access_point/9120ax/quick/guide/ap9120ax-getstart.html ; RP-TNC/DART config note: https://www.cisco.com/c/en/us/support/docs/wireless/catalyst-9120axe-access-point/221864-configure-rp-tnc-antennas-on-c9115axe-c9.html |
| `cisco:9130axe` | `dart-8.path_groups` empty | Cisco Catalyst 9130AX Getting Started Guide: https://www.cisco.com/c/en/us/td/docs/wireless/access_point/9130ax/quick/guide/ap9130ax-getstart.html ; Deployment Guide DART A-H RF map: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-9100ax-access-points/deployment-guide-c07-743490.html |
| `cisco:cw9174e` | `dart-8.path_groups` empty | CW9174E Hardware Installation Guide: https://www.cisco.com/c/en/us/td/docs/wireless/access_point/cw917x/c9174e/install-guide/b-hig-cw9174e.html ; CW9174 Deployment Guide: https://www.cisco.com/c/en/us/td/docs/wireless/access_point/technical-reference/cw9174-deployment-guide.html |
| `cisco-meraki:cw9174e` | `dart-8.path_groups` empty | Same CW9174E HIG / Deployment Guide (shared hardware with `cisco:cw9174e`) |

Notes for Step 2:
- Fill only what those guides state for which DART pins/paths serve which radio/band.
- If a guide names ports A-H without a full path_groups structure suitable for the schema, capture what is stated and leave unspecified parts `null`, listing them in the PR.

### 1b. Antenna `path_bands` (27 DART antennas + ATS-01145 iface gap)

Target set from the brief: AIR-ANT2566D4M-DS, AIR-ANT2566P4W-DS, C-ANT9101..9104, AccelTex ATS DART models, Ventev M60...D...3699 models. Count with existing `rf_interfaces` = **27**. `ATS-01145` is DART but currently has **no** `rf_interfaces` (also listed under section 4).

| SKU | Variant / paths today | `path_bands` | Planned document |
|---|---|---|---|
| `AIR-ANT2566D4M-DS` | dart-4 / 4 | null | Cisco installation guide (ant2566d4m-ds.pdf) - https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2566d4m-ds.pdf |
| `AIR-ANT2566P4W-DS` | dart-4 / 4 | null | Cisco installation guide (ant2566p4w-ds) - https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2566p4w-ds.html |
| `C-ANT9101` | dart-8 / 8 | null | Cisco installation guide (ant9101.pdf) - https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant9101.pdf |
| `C-ANT9102` | dart-8 / 8 | null | Cisco installation guide (ant9102.pdf) - https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant9102.pdf |
| `C-ANT9103` | octal-right-angle / 8 | null | Cisco installation guide (ant9103.pdf) - https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant9103.pdf |
| `C-ANT9104` | dart-8 / 8 | null | Cisco installation guide (b-ant9104ax_ig.pdf) - https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/b-ant9104ax_ig.pdf |
| `ATS-02691` | octal-straight / 8 | null | Hubbell SPEC ATS-ATS02691-SPEC-EN (REV 10/2026) - https://hubbellcdn.com/specsheet/ATS-ATS02691-SPEC-EN.pdf |
| `ATS-02693` | octal-right-angle / 8 | null | Hubbell SPEC ATS-ATS02693-SPEC-EN (REV 10/2026) - https://hubbellcdn.com/specsheet/ATS-ATS02693-SPEC-EN.pdf |
| `ATS-01062` | octal-straight / 8 | null | Hubbell SPEC ATS-ATS01062-SPEC-EN (REV 10/2026) - https://hubbellcdn.com/specsheet/ATS-ATS01062-SPEC-EN.pdf |
| `ATS-01064` | octal-right-angle / 8 | null | Hubbell SPEC ATS-ATS01064-SPEC-EN (REV 10/2026) - https://hubbellcdn.com/specsheet/ATS-ATS01064-SPEC-EN.pdf |
| `ATS-01096` | dart-4 / 4 | null | Hubbell SPEC ATS-ATS01096-SPEC-EN (REV 10/2026) - https://hubbellcdn.com/specsheet/ATS-ATS01096-SPEC-EN.pdf |
| `ATS-01107` | dart-4 / 4 | null | Hubbell SPEC ATS-ATS01107-SPEC-EN (REV 10/2026) - https://hubbellcdn.com/specsheet/ATS-ATS01107-SPEC-EN.pdf |
| `ATS-01144` | octal-straight / 8 | null | Hubbell SPEC ATS-ATS01144-SPEC-EN (REV 10/2026) - https://hubbellcdn.com/specsheet/ATS-ATS01144-SPEC-EN.pdf |
| `ATS-01145` | (no rf_interfaces) / - | null | Hubbell SPEC ATS-ATS01145-SPEC-EN (REV 10/2026) - https://hubbellcdn.com/specsheet/ATS-ATS01145-SPEC-EN.pdf |
| `ATS-01147` | octal-straight / 8 | null | Hubbell SPEC ATS-ATS01147-SPEC-EN (REV 10/2026) - https://hubbellcdn.com/specsheet/ATS-ATS01147-SPEC-EN.pdf |
| `ATS-01148` | octal-right-angle / 8 | null | Hubbell SPEC ATS-ATS01148-SPEC-EN (REV 10/2026) - https://hubbellcdn.com/specsheet/ATS-ATS01148-SPEC-EN.pdf |
| `ATS-01150` | octal-straight / 8 | null | Hubbell SPEC ATS-ATS01150-SPEC-EN (REV 10/2026) - https://hubbellcdn.com/specsheet/ATS-ATS01150-SPEC-EN.pdf |
| `ATS-01152` | octal-right-angle / 8 | null | Hubbell SPEC ATS-ATS01152-SPEC-EN (REV 10/2026) - https://hubbellcdn.com/specsheet/ATS-ATS01152-SPEC-EN.pdf |
| `ATS-01156` | octal-straight / 8 | null | Hubbell SPEC ATS-ATS01156-SPEC-EN (REV 10/2026) - https://hubbellcdn.com/specsheet/ATS-ATS01156-SPEC-EN.pdf |
| `ATS-01157` | octal-right-angle / 8 | null | Hubbell SPEC ATS-ATS01157-SPEC-EN (REV 10/2026) - https://hubbellcdn.com/specsheet/ATS-ATS01157-SPEC-EN.pdf |
| `ATS-02587` | octal-straight / 8 | null | Hubbell SPEC ATS-ATS02587-SPEC-EN (REV 10/2026) - https://hubbellcdn.com/specsheet/ATS-ATS02587-SPEC-EN.pdf |
| `ATS-02588` | octal-right-angle / 8 | null | Hubbell SPEC ATS-ATS02588-SPEC-EN (REV 10/2026) - https://hubbellcdn.com/specsheet/ATS-ATS02588-SPEC-EN.pdf |
| `ATS-02839` | octal-right-angle / 8 | null | Hubbell SPEC ATS-ATS02839-SPEC-EN (REV 10/2026) - https://hubbellcdn.com/specsheet/ATS-ATS02839-SPEC-EN.pdf |
| `ATS-02840` | octal-straight / 8 | null | Hubbell SPEC ATS-ATS02840-SPEC-EN (REV 10/2026) - https://hubbellcdn.com/specsheet/ATS-ATS02840-SPEC-EN.pdf |
| `M6040040MO1D83699` | dart-8 / 8 | null | Ventev SPEC 227468 (Rev. 110222) - https://ventevinfra.com/wp-content/uploads/vsepcs_227468_DARTant_110222.pdf |
| `M6060060MO1D83699` | octal-right-angle / 8 | null | Ventev SPEC 249891 - https://ventevinfra.com/wp-content/uploads/249891_2.4_5GHz-6dBi-Outdoor-Omni-Antenna-with-8-Port-DART-Connector.pdf |
| `M6060060P1D43699D` | dart-4 / 4 | null | Ventev SPEC 273519 - https://ventevinfra.com/wp-content/uploads/273519_2.4_5GHz-6dBi-Wi-Fi-Directional-Antenna-with-4-Port-DART-Connector-1.pdf |
| `M6060060D1D83699` | octal-right-angle / 8 | null | Ventev SPEC 229080 (Rev. 011823) - https://ventevinfra.com/wp-content/uploads/vspecs_229080DirDART_011623.pdf |

Also related (DART free-text, no structured iface; counted in section 4): `CW-ANT-T-O2-D8`, `CW-ANT-T-D2-D8` (Meraki FAQ + 9174 datasheet).

---

## 2. Juniper 6-pin

### 2a. AP port / path_groups gaps

| AP | Gap | Planned document |
|---|---|---|
| `juniper:ap45e` | `six-scan-6pin.path_groups` empty (4-pin dual-band already has path_groups) | AP45 datasheet: https://www.juniper.net/content/dam/www/assets/datasheets/us/en/access-points/ap45-datasheet.pdf ; Attach External Antennas: https://www.juniper.net/documentation/us/en/hardware/ap45/topics/task/ap-45-attach-antennas.html ; JP AP45E external antenna guide: https://www.juniper.net/content/dam/www/assets/additional-resources/jp/ja/2023-1/ap45e-spec-external-antenna.pdf |
| `juniper:ap47e` | `tri-band-6pin.path_groups` + `six-scan-6pin.path_groups` empty (5 GHz 4-pin already has path_groups) | AP47 datasheet: https://www.juniper.net/content/dam/www/assets/datasheets/us/en/access-points/ap47-access-point-datasheet.pdf ; Attach External Antennas: https://www.juniper.net/documentation/us/en/hardware/ap47/topics/task/ap-47-attach-antennas.html ; JP AP47E external antenna guide: https://www.juniper.net/content/dam/www/assets/additional-resources/jp/ja/2025/ap47e-spec-external-antenna.pdf |
| `juniper:ap36m` | pluggable `dual-band-4pin.path_groups` + `six-6pin.path_groups` empty | AP36M datasheet (HPE PSNow a50014091enw): https://www.hpe.com/psnow/doc/a50014091enw |

### 2b. New Juniper antenna catalog entries

Catalog today: **0** antennas with manufacturer/vendor Juniper or Mist.

Planned research documents:
- Juniper AP45 / AP47 / AP36M datasheets and hardware attach-antenna pages (above)
- Juniper JP Mist AP product-spec external-antenna PDFs for AP45E and AP47E
- AccelTex 10MPC installation guide (for connector topology language only; AccelTex SKUs already in catalog): https://acceltex.agiliron.net/collateral/files/10MPC%20Antenna%20Installation%20Guide.pdf

**Finding for Dan (needs decision before inventing SKUs):** public Juniper/Mist AP guides describe proprietary 4-pin / 6-pin pluggable ports, but the approved antenna tables in those guides list **AccelTex MPC** SKUs (for example ATS-OO-2456-466-10MPC-36, ATS-OP-2456-8-10MPC-36, ATS-OP-2456-81010-14MPC-36), not Juniper-branded antenna part numbers. No Juniper-own Wi-Fi antenna SKUs were found in those datasheets/guides during this worklist pass.

Proposed Step 2 options (pick one when approving):
1. Skip "new Juniper antenna entries"; instead ensure AccelTex MPC `rf_interfaces` (section 4) mate correctly to the Juniper pin-block variants.
2. If Dan knows Juniper-branded SKUs, provide the SKU list + datasheet URLs and we will add them with full RF interfaces only from those sheets.

---

## 3. Connector gender

### 3a. Incomplete AP profiles (gender and related hard facts)

All incomplete profiles from the build (`completeness.status = incomplete`): **30**.

| AP | Missing fields | Planned document |
|---|---|---|
| `allied-telesis:tq6702e-gen2` (Allied Telesis TQ6702e GEN2) | `antenna_configurations.default.external_interfaces.wifi-n.connector.gender` | Allied Telesis TQ6702e GEN2 datasheet: https://www.alliedtelesis.com/sites/default/files/file/2023-09/ati-tq6702e-gen2-ds.pdf (install/hardware guide if datasheet lacks gender) |
| `arista:c-460e` (Arista C-460E) | `antenna_configurations.default.external_interfaces.wifi-rpsma.connector.gender` | Arista C-460E datasheet + Antenna Selection Guide: https://www.arista.com/assets/data/pdf/Datasheets/Arista-C-460E-Datasheet.pdf ; https://www.arista.com/assets/data/pdf/Datasheets/Antenna-Selection-Guide.pdf |
| `arista:o-405e` (Arista O-405E) | `antenna_configurations.default.external_interfaces.wifi-n.connector.gender` | Arista O-405E datasheet + Antenna Selection Guide: https://www.arista.com/assets/data/pdf/Datasheets/Arista-O-405E-Datasheet.pdf ; https://www.arista.com/assets/data/pdf/Datasheets/Antenna-Selection-Guide.pdf |
| `arista:o-435e` (Arista O-435E) | `antenna_configurations.default.external_interfaces.wifi-n.connector.gender` | Arista O-435E datasheet + Antenna Selection Guide: https://www.arista.com/assets/data/pdf/Datasheets/Arista-O-435E-Datasheet.pdf ; https://www.arista.com/assets/data/pdf/Datasheets/Antenna-Selection-Guide.pdf |
| `aruba:ap-764` (Aruba AP-764) | `antenna_configurations.default.external_interfaces.gnss-rpsma.connector.gender`<br>`antenna_configurations.default.external_interfaces.iot-rpsma.connector.gender` | Aruba AP-764 / 760 Series QuickSpecs / installation guide: https://www.hpe.com/psnow/doc/a00147705enw (Wi-Fi gender already female; need explicit IoT + GNSS RP-SMA gender) |
| `cambium:xe3-4tn` (Cambium XE3-4TN) | `antenna_configurations.default.external_interfaces.gps-sma.connector.gender` | Cambium XE3-4TN datasheet + install guide: https://brandcentral.cambiumnetworks.com/m/1605ffefa3814519/original/XE3-4TN-Wi-Fi-6-Outdoor-Access-Point-Data-Sheet.pdf (GPS SMA gender) |
| `cisco-meraki:cw9174e` (Cisco Meraki CW9174E) | `antenna_configurations.default.external_interfaces.dart-8.path_groups` | See section 1 (path_groups); no gender required for proprietary DART |
| `cisco-meraki:mr46e` (Cisco Meraki MR46E) | `antenna_configurations.default.external_interfaces.wifi-rptnc.connector.gender`<br>`antenna_configurations.default.external_interfaces.wifi-rptnc.path_groups` | Meraki MR46E datasheet / install guide: https://documentation.meraki.com/MR/MR_Datasheets/MR46E_Datasheet (RP-TNC gender + path_groups) |
| `cisco:9115axe` (Cisco 9115AXE) | `antenna_configurations.default.external_interfaces.wifi-rptnc.connector.gender` | Cisco Catalyst 9115AX Getting Started Guide: https://www.cisco.com/c/en/us/td/docs/wireless/access_point/9115ax/quick/guide/ap9115ax-getstart.html ; Cisco Antenna Guide PDF: https://www.cisco.com/c/en/us/products/collateral/wireless/aironet-antennas-accessories/product_data_sheet09186a008008883b.pdf |
| `cisco:9120axe` (Cisco 9120AXE) | `antenna_configurations.dart-4.external_interfaces.dart-4.path_groups`<br>`antenna_configurations.rp-tnc.external_interfaces.wifi-rptnc.connector.gender` | Cisco Catalyst 9120AX Getting Started Guide + Antenna Guide (RP-TNC gender) + DART path_groups per section 1 |
| `cisco:9130axe` (Cisco 9130AXE) | `antenna_configurations.default.external_interfaces.dart-8.path_groups` | See section 1 (path_groups) |
| `cisco:cw9174e` (Cisco CW9174E) | `antenna_configurations.default.external_interfaces.dart-8.path_groups` | See section 1 (path_groups) |
| `cisco:iw9167e` (Cisco IW9167E) | `antenna_configurations.default.external_interfaces.gnss-tnc.connector.gender`<br>`antenna_configurations.default.external_interfaces.wifi-n.connector.gender`<br>`antenna_configurations.default.external_interfaces.wifi-n.path_groups` | Cisco Catalyst IW9167E datasheet / Heavy Duty AP install guide: https://www.cisco.com/c/en/us/products/collateral/wireless/catalyst-iw9167-series/cat-iw9167e-heavy-duty-ap-ds.html |
| `extreme:ap3000x` (Extreme AP3000X) | `antenna_configurations.default.external_interfaces.wifi-rpsma.connector.gender` | Extreme AP3000X datasheet / install guide (linked in profile rf_sources) |
| `extreme:ap4020fx` (Extreme AP4020FX) | `antenna_configurations.default.external_interfaces.wifi-rpsma.connector.gender` | Extreme AP4020FX Installation Guide (profile datasheet_url) |
| `extreme:ap4020x` (Extreme AP4020X) | `antenna_configurations.default.external_interfaces.wifi-rpsma.connector.gender` | Extreme AP4020X Installation Guide (profile datasheet_url) |
| `extreme:ap4060x` (Extreme AP4060X) | `antenna_configurations.default.external_interfaces.ble-n.connector.gender`<br>`antenna_configurations.default.external_interfaces.wifi-n.connector.gender` | Extreme AP4060X datasheet / install guide (profile rf_sources) |
| `extreme:ap410e` (Extreme AP410e) | `antenna_configurations.default.external_interfaces.ble-rpsma.connector.gender`<br>`antenna_configurations.default.external_interfaces.wifi-rpsma.connector.gender`<br>`antenna_configurations.default.external_interfaces.wifi-rpsma.path_groups` | Extreme AP410e datasheet / install guide (Wi-Fi RP-SMA gender + path_groups; BLE RP-SMA gender) |
| `extreme:ap5022fx` (Extreme AP5022FX) | `antenna_configurations.default.external_interfaces.breakout.path_groups.mode-only.bands` | Extreme AP5022 product/install docs for breakout `mode-only` band assignment (not gender) |
| `fortinet:fap-222kl` (Fortinet FAP-222KL) | `antenna_configurations.default.external_interfaces.gnss-n.connector.gender`<br>`antenna_configurations.default.external_interfaces.lorawan-n.connector.gender`<br>`antenna_configurations.default.external_interfaces.lte-n.connector.gender`<br>`antenna_configurations.default.external_interfaces.wifi-n.connector.gender` | FortiAP Series datasheet: https://www.fortinet.com/content/dam/fortinet/assets/data-sheets/pdf/fortiap-series.pdf (+ model hardware guide if gender not stated) |
| `fortinet:fap-243k` (Fortinet FAP-243K) | `antenna_configurations.default.external_interfaces.scan-rpsma.connector.gender`<br>`antenna_configurations.default.external_interfaces.wifi-rpsma.connector.gender` | FortiAP Series datasheet (RP-SMA Wi-Fi + scan genders) |
| `fortinet:fap-432g` (Fortinet FAP-432G) | `antenna_configurations.default.external_interfaces.iot-n.connector.gender`<br>`antenna_configurations.default.external_interfaces.wifi-n.connector.gender`<br>`antenna_configurations.default.external_interfaces.wifi-scan-n.connector.gender` | FortiAP Series datasheet (N-type Wi-Fi / scan / IoT genders) |
| `fortinet:fap-433g` (Fortinet FAP-433G) | `antenna_configurations.default.external_interfaces.wifi-rpsma.connector.gender` | FortiAP Series datasheet (RP-SMA gender) |
| `fortinet:fap-443k` (Fortinet FAP-443K) | `antenna_configurations.default.external_interfaces.scan-rpsma.connector.gender`<br>`antenna_configurations.default.external_interfaces.wifi-rpsma.connector.gender` | FortiAP Series datasheet (RP-SMA Wi-Fi + scan genders) |
| `juniper:ap27e` (Juniper AP27E) | `antenna_configurations.default.external_interfaces.wifi-rpsma.connector.gender` | Juniper AP27E datasheet: https://h20195.www2.hpe.com/v2/getpdf.aspx/a00156795enw.pdf |
| `juniper:ap36m` (Juniper AP36M) | `antenna_configurations.pluggable-blocks.external_interfaces.dual-band-4pin.path_groups`<br>`antenna_configurations.pluggable-blocks.external_interfaces.six-6pin.path_groups` | See section 2 (path_groups) |
| `juniper:ap45e` (Juniper AP45E) | `antenna_configurations.default.external_interfaces.six-scan-6pin.path_groups` | See section 2 (path_groups) |
| `juniper:ap47e` (Juniper AP47E) | `antenna_configurations.default.external_interfaces.six-scan-6pin.path_groups`<br>`antenna_configurations.default.external_interfaces.tri-band-6pin.path_groups` | See section 2 (path_groups) |
| `linksys:wrt54g` (Linksys WRT54G) | `antenna_configurations.default.external_interfaces.wifi-rptnc.connector.gender` | Linksys WRT54G / WRT54GL datasheet: https://downloads.linksys.com/downloads/datasheet/WRT54GL_V11_DS_NC-WEB,0.pdf (+ hardware guide if gender not stated) |
| `meter:mw09` (Meter MW09) | `antenna_configurations.default.external_interfaces.wifi-unknown.connector.family` | Meter MW09 hardware docs: https://docs.meter.com/hardware/access-points/mw09 (connector family; see section 4) |

### 3b. Antennas with connector family but no gender (**130**)

Counts by family: `n`=31, `rp-sma`=48, `rp-tnc`=48, `sma`=1, `tnc`=2

Rule: use each antenna's own Hubbell/AccelTex/Ventev/Cisco/OEM **spec sheet** already listed in `sources` / `datasheet_urls`. If that sheet does not state male/female, leave `gender` null and report it.

| SKU | Family | Planned document (primary source on entry) |
|---|---|---|
| `ATS-03414` | `rp-sma` | https://hubbellcdn.com/specsheet/ATS-ATS03414-SPEC-EN.pdf |
| `ATS-01123` | `rp-sma` | https://hubbellcdn.com/specsheet/ATS-ATS01123-SPEC-EN.pdf |
| `ATS-02692` | `rp-sma` | https://hubbellcdn.com/specsheet/ATS-ATS02692-SPEC-EN.pdf |
| `ATS-02959` | `rp-sma` | https://hubbellcdn.com/specsheet/ATS-ATS02959-SPEC-EN.pdf |
| `ATS-03114` | `n` | https://hubbellcdn.com/specsheet/ATS-ATS03114-SPEC-EN.pdf |
| `ATS-03411` | `rp-sma` | https://hubbellcdn.com/specsheet/ATS-ATS03411-SPEC-EN.pdf |
| `ATS-03115` | `n` | https://hubbellcdn.com/specsheet/ATS-ATS03115-SPEC-EN.pdf |
| `ATS-01112` | `n` | https://hubbellcdn.com/specsheet/ATS-ATS01112-SPEC-EN.pdf |
| `ATS-01125` | `rp-tnc` | https://hubbellcdn.com/specsheet/ATS-ATS01125-SPEC-EN.pdf |
| `ATS-01127` | `rp-sma` | https://hubbellcdn.com/specsheet/ATS-ATS01127-SPEC-EN.pdf |
| `ATS-02589` | `rp-sma` | https://hubbellcdn.com/specsheet/ATS-ATS02589-SPEC-EN.pdf |
| `ATS-03113` | `n` | https://hubbellcdn.com/specsheet/ATS-ATS03113-SPEC-EN.pdf |
| `ATS-03283` | `n` | https://hubbellcdn.com/specsheet/ATS-ATS03283-SPEC-EN.pdf |
| `ATS-03289` | `rp-sma` | https://hubbellcdn.com/specsheet/ATS-ATS03289-SPEC-EN.pdf |
| `M6060060P1D53602` | `rp-tnc` | https://ventevinfra.com/wp-content/uploads/283634_2-4_5GHz-6dBi-Wi-Fi-Penta-Patch-Antenna-with-5-RPTNC-Connectors-1.pdf |
| `5060060D336RA02` | `rp-tnc` | https://ventevinfra.com/wp-content/uploads/215098.pdf |
| `M6120120MP1D43607` | `rp-sma` | https://ventevinfra.com/wp-content/uploads/vspecs_610816_2400-6000MHzDirectionalAnt_022025.pdf |
| `M7080080P1D43620` | `rp-sma` | https://ventevinfra.com/wp-content/uploads/vspec_607902_DirectionalAntenna_030824.pdf |
| `AIR-ANT2524DB-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2524.pdf |
| `AIR-ANT2524DG-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2524.pdf |
| `AIR-ANT2524DW-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2524.pdf |
| `AIR-ANT2524DW-RS` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2524.pdf |
| `AIR-ANT2535SDW-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2535sdwr.pdf |
| `AIR-ANT2535SDW-RS` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2535sdwr.pdf |
| `AIR-ANT2524V4C-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2524v4c.pdf |
| `AIR-ANT2524V4C-RS` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2524v4c.pdf |
| `AIR-ANT2544V4M-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2544v4m-r.pdf |
| `AIR-ANT2544V4M-RS` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2544v4m-r.pdf |
| `AIR-ANT2566P4W-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2566p4w.pdf |
| `AIR-ANT2566P4W-RS` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2566p4w.pdf |
| `AIR-ANT2566D4M-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2566d4m.pdf |
| `AIR-ANT2566D4M-RS` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2566d4m.pdf |
| `AIR-ANT1728` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant1728.pdf |
| `AIR-ANT2440NV-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2440nv.pdf |
| `AIR-ANT2451NV-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2451nv.pdf |
| `AIR-ANT2460NP-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2460np.pdf |
| `AIR-ANT2465P-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2465.pdf |
| `AIR-ANT2485P-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2485.pdf |
| `AIR-ANT2410Y-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2410Y.pdf |
| `AIR-ANT5140NV-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant5140nv.pdf |
| `AIR-ANT5160NP-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant5160np.pdf |
| `AIR-ANT2430V-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2430v.pdf |
| `AIR-ANT2422DW-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/2422dw.pdf |
| `AIR-ANT2422DG-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/an2422dg.pdf |
| `AIR-ANT25137NP-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant25137npr.pdf |
| `AIR-ANT2451V-R` | `rp-tnc` | https://www.cisco.com/c/en/us/td/docs/wireless/antenna/installation/guide/ant2451.pdf |
| `AI-DP04360S` | `rp-sma` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `ML-2452-APA2-01` | `rp-sma` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `ML-2452-APA2-02` | `rp-sma` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `ML-2452-HPA5-036` | `rp-sma` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `ML-2452-HPA6-01` | `n` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `ML-2452-HPAG4A6-01` | `n` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `ML-2452-HPAG5A8-01` | `n` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `ML-2452-PTA2M2-036` | `rp-sma` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `ML-2452-PTA4M4-036` | `rp-sma` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `ML-2452-PNA5-01R` | `n` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `ML-2452-SEC6M4-036` | `rp-sma` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `ML-2452-PNA7-01R` | `n` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `AI-DQ04360S` | `rp-sma` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `WS-AI-DQ05120` | `rp-sma` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `WS-AI-5Q04060` | `rp-sma` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `WS-AI-2Q05060` | `rp-sma` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `WS-AI-DE07025` | `rp-sma` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `WS-AI-5Q05025` | `rp-sma` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `WS-AI-DE10055` | `rp-sma` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `WS-AO-DQ05120N` | `n` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `WS-AO-5Q04060N` | `n` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `WS-AO-5Q05025N` | `n` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `WS-AO-DQ04360N` | `n` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `AH-ACC-ANT-AX-KT` | `sma` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `AI-DS0305360-RPSMA` | `rp-sma` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `AIO-DD75060-RPSMA` | `rp-sma` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `AIO-DD05120-RPSMA` | `rp-sma` | https://documentation.extremenetworks.com/wireless/Antenna_Guide/downloads/WiFi6_Antennas_Guide.pdf |
| `AIO-DD15020-RPSMA` | `rp-sma` | https://documentation.extremenetworks.com/Wi-Fi7%20Antenna%20Guide/downloads/Wi-Fi7_Antenna_Guide.pdf |
| `AIO-DQ15021-RPSMA` | `rp-sma` | https://documentation.extremenetworks.com/Wi-Fi7%20Antenna%20Guide/downloads/Wi-Fi7_Antenna_Guide.pdf |
| `AIO-HQ17020` | `rp-sma` | https://documentation.extremenetworks.com/Wi-Fi7%20Antenna%20Guide/downloads/Wi-Fi7_Antenna_Guide.pdf |
| `AI-TH06120` | `rp-sma` | https://documentation.extremenetworks.com/Wi-Fi7%20Antenna%20Guide/downloads/Wi-Fi7_Antenna_Guide.pdf |
| `AI-TH08055` | `rp-sma` | https://documentation.extremenetworks.com/Wi-Fi7%20Antenna%20Guide/downloads/Wi-Fi7_Antenna_Guide.pdf |
| `AI-TH14035` | `rp-sma` | https://documentation.extremenetworks.com/Wi-Fi7%20Antenna%20Guide/downloads/Wi-Fi7_Antenna_Guide.pdf |
| `AI-TP05360` | `rp-sma` | https://documentation.extremenetworks.com/Wi-Fi7%20Antenna%20Guide/downloads/Wi-Fi7_Antenna_Guide.pdf |
| `AI-TQ06120` | `rp-sma` | https://documentation.extremenetworks.com/Wi-Fi7%20Antenna%20Guide/downloads/Wi-Fi7_Antenna_Guide.pdf |
| `AI-TQ08055` | `rp-sma` | https://documentation.extremenetworks.com/Wi-Fi7%20Antenna%20Guide/downloads/Wi-Fi7_Antenna_Guide.pdf |
| `AI-TS06360` | `rp-sma` | https://documentation.extremenetworks.com/Wi-Fi7%20Antenna%20Guide/downloads/Wi-Fi7_Antenna_Guide.pdf |
| `AIO-HQ17020-N` | `n` | https://documentation.extremenetworks.com/Wi-Fi7%20Antenna%20Guide/downloads/Wi-Fi7_Antenna_Guide.pdf |
| `AIO-TQ06120-N` | `n` | https://documentation.extremenetworks.com/Wi-Fi7%20Antenna%20Guide/downloads/Wi-Fi7_Antenna_Guide.pdf |
| `AIO-TQ08055-N` | `n` | https://documentation.extremenetworks.com/Wi-Fi7%20Antenna%20Guide/downloads/Wi-Fi7_Antenna_Guide.pdf |
| `AIO-TQ14035-N` | `n` | https://documentation.extremenetworks.com/Wi-Fi7%20Antenna%20Guide/downloads/Wi-Fi7_Antenna_Guide.pdf |
| `AIO-TS06360-N` | `n` | https://documentation.extremenetworks.com/Wi-Fi7%20Antenna%20Guide/downloads/Wi-Fi7_Antenna_Guide.pdf |
| `AT-1212-DP` | `n` | https://productresources.vistancenetworks.com/admin/ImageServer.php?ID=0c03717d3d1fd216fabfcf2eeebc8bb6c1e6c24f5c1d3b11bbcb086053c45ade:209284@kbl572&class=Mamfile&rand=c36952271c2d16c4763d5e260926fc5e&omitPreview=true&downloadname=RUCKUS_AT-1212-DP_external.pdf |
| `AT-2101-DP` | `n` | https://productresources.vistancenetworks.com/admin/ImageServer.php?ID=8c67c4ad27f40a9d44789a3039e64848933dfea0d26b815da73fb994a908208d:209287@kbl572&class=Mamfile&rand=6a57b4ecd104948415f977df065a24c5&omitPreview=true&downloadname=RUCKUS_AT-2101-DP_external.pdf |
| `AT-2401-DP` | `n` | https://productresources.vistancenetworks.com/admin/ImageServer.php?ID=d94228f04fc756ccea6091e99972824f2ecbc5a2b66a9169d2379dbb19bcad23:209289@kbl572&class=Mamfile&rand=b014cc15d8b0625635837409e4674664&omitPreview=true&downloadname=RUCKUS_AT-2401-DP_external.pdf |
| `ANT-D60-2X2-02` | `n` | https://www.cambiumnetworks.com/wp-content/uploads/Cambium_Networks_XE3-4TN_Antenna_Guide.pdf |
| `MA-ANT-20` | `n` | https://meraki.cisco.com/lib/pdf/meraki_datasheet_antenna_omni_4_7dBi.pdf |
| `MA-ANT-21` | `n` | https://meraki.cisco.com/lib/pdf/meraki_datasheet_antenna_5GHz_sector_13dBi.pdf |
| `MA-ANT-23` | `n` | https://meraki.cisco.com/lib/pdf/meraki_datasheet_antenna_2GHz_sector_11dBi.pdf |
| `MA-ANT-25` | `n` | https://meraki.cisco.com/lib/pdf/meraki_datasheet_antenna_dual_band_patch_8dBi_6dBi.pdf |
| `MA-ANT-27` | `n` | https://meraki.cisco.com/lib/pdf/meraki_datasheet_antenna_dual_band_sector__9dBi_12dBi.pdf |
| `MA-ANT-3-A1` | `rp-tnc` | https://meraki.cisco.com/lib/pdf/meraki_datasheet_MA-ANT-3-A.pdf |
| `MA-ANT-3-A5` | `rp-tnc` | https://meraki.cisco.com/lib/pdf/meraki_datasheet_MA-ANT-3-A.pdf |
| `MA-ANT-3-A6` | `rp-tnc` | https://meraki.cisco.com/lib/pdf/meraki_datasheet_MA-ANT-3-A.pdf |
| `MA-ANT-3-B1` | `rp-tnc` | https://meraki.cisco.com/lib/pdf/meraki_datasheet_MA-ANT-3-B.pdf |
| `MA-ANT-3-B5` | `rp-tnc` | https://meraki.cisco.com/lib/pdf/meraki_datasheet_MA-ANT-3-B.pdf |
| `MA-ANT-3-B6` | `rp-tnc` | https://meraki.cisco.com/lib/pdf/meraki_datasheet_MA-ANT-3-B.pdf |
| `MA-ANT-3-C5` | `rp-tnc` | https://meraki.cisco.com/lib/pdf/meraki_datasheet_MA-ANT-3-C.pdf |
| `MA-ANT-3-C6` | `rp-tnc` | https://meraki.cisco.com/lib/pdf/meraki_datasheet_MA-ANT-3-C.pdf |
| `MA-ANT-3-D5` | `rp-tnc` | https://meraki.cisco.com/lib/pdf/meraki_datasheet_MA-ANT-3-D.pdf |
| `MA-ANT-3-D6` | `rp-tnc` | https://meraki.cisco.com/lib/pdf/meraki_datasheet_MA-ANT-3-D.pdf |
| `MA-ANT-3-E5` | `rp-tnc` | https://meraki.cisco.com/lib/pdf/meraki_datasheet_MA-ANT-3-E.pdf |
| `MA-ANT-3-E6` | `rp-tnc` | https://meraki.cisco.com/lib/pdf/meraki_datasheet_MA-ANT-3-E.pdf |
| `MA-ANT-3-F5` | `rp-tnc` | https://meraki.cisco.com/lib/pdf/meraki_datasheet_MA-ANT-3-F.pdf |
| `MA-ANT-3-F6` | `rp-tnc` | https://meraki.cisco.com/lib/pdf/meraki_datasheet_MA-ANT-3-F.pdf |
| `CW-ANT-O1-NS-00` | `n` | https://meraki.cisco.com/product/wi-fi/wireless-accessories/wireless-accessories-antennas/cw-ant-o1-ns-00/ |
| `CW-ANT-D1-NS-00` | `n` | https://meraki.cisco.com/product/wi-fi/wireless-accessories/wireless-accessories-antennas/cw-ant-d1-ns-00/ |
| `CW-ANT-T-O4-R` | `rp-tnc` | https://documentation.meraki.com/Wireless/Operate_and_Maintain/FAQs/Frequently_Asked_Questions_regarding_Cisco_Meraki_Antennas |
| `PSKN4-2400RT` | `tnc` | https://www.mobilemark.com/download/2036/tech-sheets/7944/pskn4-2400rt.pdf |
| `PSN3-2400RT` | `tnc` | https://www.mobilemark.com/download/2032/cellular-iot-m2m/7271/pskn3-2400-pskn3-3500-psn3-2400-pskn3-24-55s-spec-sheet.pdf |
| `MCMI24583RPSMA` | `rp-sma` | https://pctel.com/datasheets/miniature-ceiling-mount-dual-band-antenna.pdf |
| `PCTMI2458-RPC` | `rp-tnc` | https://pctel.com/datasheets/low-profile-access-point-antenna-for-broadband-wireless.pdf |
| `PCTMI245871-RPC` | `rp-tnc` | https://pctel.com/datasheets/low-profile-tri-band-wifi-access-point-antenna.pdf |
| `L000684-03` | `rp-sma` | https://www.te.com/commerce/DocumentDelivery/DDEController?Action=srchrtrv&DocNm=ENG_DS_ANT-DS-L000684_A4&DocType=DS&DocLang=EN |
| `L000684-04` | `rp-sma` | https://www.te.com/commerce/DocumentDelivery/DDEController?Action=srchrtrv&DocNm=ENG_DS_ANT-DS-L000684_A4&DocType=DS&DocLang=EN |
| `L000962-01` | `rp-sma` | https://www.te.com/commerce/DocumentDelivery/DDEController?Action=srchrtrv&DocNm=ENG_DS_ANT-DS-L000962_A1&DocType=DS&DocLang=EN |
| `L000962-02` | `rp-sma` | https://www.te.com/commerce/DocumentDelivery/DDEController?Action=srchrtrv&DocNm=ENG_DS_ANT-DS-L000962_A1&DocType=DS&DocLang=EN |
| `PSQ24495-91RSM` | `rp-sma` | https://www.te.com/commerce/DocumentDelivery/DDEController?Action=srchrtrv&DocNm=ANT-DS-PSQ24495_1119&DocType=DS&DocLang=EN |
| `S24517PT36RSM` | `rp-sma` | https://www.te.com/commerce/DocumentDelivery/DDEController?Action=srchrtrv&DocNm=ANT-DS-S24517PT&DocType=DS&DocLang=EN |
| `S24493TS36RSM` | `rp-sma` | https://www.te.com/content/dam/te-com/documents/consumer-devices/global/te-connectivity-antenna-catalog.pdf |
| `ANT-W63-SPNF1` | `n` | https://www.te.com/content/dam/te-com/documents/consumer-devices/global/te-connectivity-antenna-catalog.pdf |
| `VLQ24593BN4N-518B` | `rp-sma` | https://www.te.com/content/dam/te-com/documents/consumer-devices/global/te-connectivity-antenna-catalog.pdf |
| `VLQ24593WN4N-518BA` | `rp-sma` | https://www.te.com/content/dam/te-com/documents/consumer-devices/global/te-connectivity-antenna-catalog.pdf |
| `VMD24493RSM-366` | `rp-sma` | https://www.te.com/content/dam/te-com/documents/consumer-devices/global/te-connectivity-antenna-catalog.pdf |

---

## 4. Missing interfaces

### 4a. Antennas with no `rf_interfaces` (**33**)

| SKU | Free-text connector | Planned document |
|---|---|---|
| `ATS-01082` | SMA and RPSMA | https://hubbellcdn.com/specsheet/ATS-ATS01082-SPEC-EN.pdf ; https://hubbellcdn.com/specsheet/ATS-OO-9in1-2832-5SP-4RPSP-18%20Spec%20Sheet.pdf |
| `ATS-02624` | 4 MPC and 6 MPC | https://hubbellcdn.com/specsheet/ATS-ATS02624-SPEC-EN.pdf ; https://hubbellcdn.com/specsheet/ATS-OO-2456-466-10MPC-36%20Spec%20Sheet.pdf |
| `ATS-01145` | Right Angle DART | https://hubbellcdn.com/specsheet/ATS-ATS01145-SPEC-EN.pdf ; https://hubbellcdn.com/specsheet/ATS-OP-2456-13-8PRADART-ND-36%20Spec%20Sheet.pdf |
| `ATS-02625` | 4 MPC and 6 MPC | https://hubbellcdn.com/specsheet/ATS-ATS02625-SPEC-EN.pdf ; https://hubbellcdn.com/specsheet/ATS-OP-2456-477-10MPC-36%20Spec%20Sheet.pdf |
| `ATS-02626` | 4 MPC and 6 MPC | https://hubbellcdn.com/specsheet/ATS-ATS02626-SPEC-EN.pdf ; https://hubbellcdn.com/specsheet/ATS-OP-2456-81010-10MPC-36%20Spec%20Sheet.pdf |
| `ATS-02789` | 4 MPC and 6 MPC | https://hubbellcdn.com/specsheet/ATS-ATS02789-SPEC-EN.pdf ; https://hubbellcdn.com/specsheet/ATS-OP-2456-8-10MPC-36%20Spec%20Sheet.pdf |
| `ATS-02855` | 4 MPC and 6 MPC | https://hubbellcdn.com/specsheet/ATS-ATS02855-SPEC-EN.pdf ; https://hubbellcdn.com/specsheet/ATS-OP-2456-7-10MPC-36%20Spec%20Sheet.pdf |
| `ATS-03464` | 4 MPC and 6 MPC | https://hubbellcdn.com/specsheet/ATS-ATS03464-SPEC-EN.pdf ; https://hubbellcdn.com/specsheet/ATS-OP-2456-5-10MPC-36_Specsheet.pdf |
| `ATS-03951` | MPC | https://hubbellcdn.com/specsheet/ATS-ATS03951-SPEC-EN.pdf ; https://hubbellcdn.com/specsheet/ATS-03951_Spec_Sheet.pdf |
| `ATS-03952` | MPC | https://hubbellcdn.com/specsheet/ATS-ATS03952-SPEC-EN.pdf ; https://hubbellcdn.com/specsheet/ATS-03952_Spec_Sheet.pdf |
| `ATS-03953` | MPC | https://hubbellcdn.com/specsheet/ATS-ATS03953-SPEC-EN.pdf ; https://hubbellcdn.com/specsheet/EP-ACC-SPEC-EN-03494.pdf |
| `ATS-03954` | MPC | https://hubbellcdn.com/specsheet/ATS-ATS03954-SPEC-EN.pdf ; https://hubbellcdn.com/specsheet/ATS-03954_Spec_Sheet.pdf |
| `ATS-03955` | MPC | https://hubbellcdn.com/specsheet/ATS-ATS03955-SPEC-EN.pdf ; https://hubbellcdn.com/specsheet/EP-ACC-SPEC-EN-03493.pdf |
| `VEN612069` | RPSMA Male/N-Male | https://ventevinfra.com/wp-content/uploads/vspecs_610822_612069_256DirectionalAnt_073025.pdf ; https://ventevinfra.com/product/terrawave-2-4-5-6-ghz-6-6-6-dbi-directional-antenna/ |
| `M7060060MP1D43620` | RPSMA Male/N-Male | https://ventevinfra.com/wp-content/uploads/vspecs_610822_612069_256DirectionalAnt_121324.pdf ; https://ventevinfra.com/product/2-4-5-6-ghz-6-6-6-dbi-directional-antenna/ |
| `M6040060MO1D103688` | 4x Male MSoc, 6x Male MSoc | https://ventevinfra.com/wp-content/uploads/vspecs_607087_MimoOmni_073124.pdf ; https://ventevinfra.com/product/terrawave-2-4-5-6-ghz-4-6-6-dbi-wi-fi-6e-mimo-omni-antenna-with-10-lead-male-msoc-connector/ |
| `M6080100MP1D103688` | Male MSoc | https://ventevinfra.com/wp-content/uploads/607084.pdf ; https://ventevinfra.com/product/terrawave-2-4-5-6-ghz-8-10-10-dbi-wi-fi-6e-mimo-panel-antenna-with-10-leads-4-lead-male-msoc-and-6-lead-male-msoc-connectors/ |
| `M6040070MP1D103688` | 4x Male MSoc, 6x Male MSoc | https://ventevinfra.com/wp-content/uploads/vspecs_607085_MimoPatch_072324-3.pdf ; https://ventevinfra.com/product/terrawave-2-4-5-6-ghz-4-7-7-dbi-wi-fi-6e-mimo-patch-antenna-with-10-lead-male-msoc-connector/ |
| `CW-ANT-T-O2-D8` | DART8 | https://documentation.meraki.com/Wireless/Operate_and_Maintain/FAQs/Frequently_Asked_Questions_regarding_Cisco_Meraki_Antennas ; https://www.cisco.com/c/dam/en/us/products/collateral/networking/wireless/access-points/wireless-9174-series-access-points-ds.pdf |
| `CW-ANT-T-D2-D8` | DART8 | https://documentation.meraki.com/Wireless/Operate_and_Maintain/FAQs/Frequently_Asked_Questions_regarding_Cisco_Meraki_Antennas ; https://www.cisco.com/c/dam/en/us/products/collateral/networking/wireless/access-points/wireless-9174-series-access-points-ds.pdf |
| `PSKN3-24/55` | SMA / RPSMA (config) | https://www.mobilemark.com/download/2032/cellular-iot-m2m/7271/pskn3-2400-pskn3-3500-psn3-2400-pskn3-24-55s-spec-sheet.pdf ; https://www.mobilemark.com/product/pskn3-24-55/ |
| `PSKN3-2400S` | SMA / RPSMA (config) | https://www.mobilemark.com/download/2032/cellular-iot-m2m/7271/pskn3-2400-pskn3-3500-psn3-2400-pskn3-24-55s-spec-sheet.pdf ; https://www.mobilemark.com/product/pskn3-2400s/ |
| `PSKN4-W6E` | SMA / RPSMA | https://www.mobilemark.com/download/2037/wifi-networks/9470/pskn4-w6e-spec-sheet.pdf ; https://www.mobilemark.com/product/pskn4-w6e-wifi-6e-rubber-duck/ |
| `PSTN2-2400/5600` | SMA / TNC (config) | https://www.mobilemark.com/download/2037/wifi-networks/7465/pstn2-2200-pstn2-3200-pstn2-4500-pstn2-2400-5500-spec-sheet.pdf ; https://www.mobilemark.com/product/pstn2-2400-5600/ |
| `PSTG0-2400` | SMA / TNC (config) | https://www.mobilemark.com/download/2032/cellular-iot-m2m/7274/pstg0-900-1900-pstg0-925-1800-pstg0-915-pstg0-2400-spec-sheet.pdf ; https://www.mobilemark.com/product/pstg0-2400/ |
| `A10245B` | SMA / config | https://www.mobilemark.com/download/2037/wifi-networks/7439/a10245b-spec-sheet.pdf ; https://www.mobilemark.com/download/2040/mobile/7165/a10245bmm.pdf |
| `A212405B` | SMA / config | https://www.mobilemark.com/download/2037/wifi-networks/7442/a212405b-data-sheet.pdf ; https://www.mobilemark.com/product/a212405b/ |
| `TRA24-49003` | Push pin | https://www.te.com/content/dam/te-com/documents/consumer-devices/global/te-connectivity-antenna-catalog.pdf |
| `TRA24003` | Push Pin | https://www.te.com/content/dam/te-com/documents/consumer-devices/global/te-connectivity-antenna-catalog.pdf |
| `TRA58003` | Push Pin | https://www.te.com/content/dam/te-com/documents/consumer-devices/global/te-connectivity-antenna-catalog.pdf |
| `TRAB24-49003` | Push pin | https://www.te.com/content/dam/te-com/documents/consumer-devices/global/te-connectivity-antenna-catalog.pdf |
| `TRAB24003` | Push Pin | https://www.te.com/content/dam/te-com/documents/consumer-devices/global/te-connectivity-antenna-catalog.pdf |
| `TRAB58003` | Push Pin | https://www.te.com/content/dam/te-com/documents/consumer-devices/global/te-connectivity-antenna-catalog.pdf |

### 4b. Meter MW09 connector family

| Item | Gap | Planned document |
|---|---|---|
| AP `meter:mw09` | `wifi-unknown.connector.family` incomplete (`vendor-proprietary` / `unpublished`) | Meter MW09 hardware docs: https://docs.meter.com/hardware/access-points/mw09 |

If Meter docs still do not publish the family, leave unpublished/`null` per policy and keep `review_required`.

---

## 5. Ruckus T350se / T750SE external Wi-Fi ports

| AP | Current profile claim | Planned confirmation documents |
|---|---|---|
| `ruckus:t350se` | Selectable: internal 120 deg sector **or** external config with **2x N female** Wi-Fi ports (profile marked complete) | T350 datasheet: https://webresources.ruckuswireless.com/datasheets/t350/ds-ruckus-t350.pdf (states "Internal 120 deg sectorized + N type female external connectors"); T350SE Quick Setup Guide: https://support.ruckuswireless.com/documents/3933-ruckus-t350se-ap-quick-setup-guide |
| `ruckus:t750se` | Selectable: internal 120 deg sector **or** external config with **4x N female** Wi-Fi ports (profile marked complete) | T750 datasheet: https://webresources.ruckuswireless.com/datasheets/t750/ds-ruckus-t750.pdf ("4x N-type female connectors"); T750SE Quick Setup / outdoor AP user guide (N-type install + sealing) |

Worklist question for Step 2 (answer in PR after reading those docs):
- Do these models have external Wi-Fi antenna ports?
- If the datasheet/QSG language is only "optional external" for a different radio purpose, or if SE units are internal-only in practice, say whether they should be removed from the external-capable AP profile list.
- Preliminary reading for review (not filled yet): both datasheets explicitly mention N-type female external connectors on the SE SKUs, so removal is unlikely unless Dan wants a different bar for "external-capable."

---

## Step 2 fill order (after Dan says go)

1. Cisco DART (AP path_groups, then antenna path_bands)
2. Juniper 6-pin (AP ports/path_groups, then new Juniper antennas **or** AccelTex MPC path per Dan's decision above)
3. Connector gender (incomplete AP profiles, then 130 antennas)
4. Missing interfaces (33 antennas + Meter MW09 family)
5. Ruckus T350se / T750SE confirmation note in the PR

Then: `npm run build`, `npm test`, `npm run lint`; before/after index counts; Finder screenshots for 9130AXE, AP47E, and one fixed-gender case.

## Out of scope this PR

- Any data fills (wait for approval)
- Edits to `search-core.js` / `search-antenna.js`
- Merging
