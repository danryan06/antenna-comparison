# Usage counting (GoatCounter)

antennacomparison.com counts page views and device/section opens with GoatCounter
(site code `antennacomparison`, https://antennacomparison.goatcounter.com). The same scheme runs on
apcomparison.com and switchcomparison.com; the dashboard lives in the private
`danryan06/site-stats` repo.

## Antenna site

**Loading under the strict CSP.** `count.js` is self-hosted as
`js/vendor/goatcounter-count.v5.js` (GoatCounter's released v5 file, ISC license, unmodified), so
`script-src` stays `'self'`. The only CSP change is that `connect-src` and `img-src` allow
`https://antennacomparison.goatcounter.com`, where counts are sent by `sendBeacon` or a 1×1 image.
`.github/scripts/test-csp.js` expects exactly that policy. To update `count.js`, replace the vendored
file with a newer released `count.vN.js` from https://github.com/arp242/goatcounter (`public/`) and
update the script tags.

**Pages** (`data-page` on the `usage.js` tag of each HTML file):

| File | Path |
|---|---|
| `index.html` | `antenna/page/table` |
| `antenna.html` | `antenna/page/detail` |
| `finder.html` | `antenna/page/finder` |
| `compare.html` | `antenna/page/compare` |
| `submit.html` | `antenna/page/submit` |
| `edit.html` | `antenna/page/edit` |
| `changes.html` | `antenna/page/changes` |
| `404.html` | `antenna/page/not-found` |

**Sections** (fixed list). Nothing on the detail page expands, so a "section" counts when a visitor
opens one of its images or picks a pattern port:

| Section | When it counts | Present when |
|---|---|---|
| `patterns` | a radiation pattern opened in the lightbox, or a pattern port chip clicked | `pattern_images` is not empty |
| `drawing` | the mechanical drawing opened in the lightbox | `dimension_image_url` with `dimension_image_kind` mechanical |
| `photos` | the main photo or an additional product photo opened in the lightbox | `image_url` or `images` present |

Included parts and sources are always visible and have no interaction, so they are not tracked.

**Hook points** (all in `js/antenna.js`):

- `load()`: `trackAntenna()` right after `currentEntry = entry` → `antenna/<vendor-sku>`
  (old Ventev/AccelTex SKU links resolve to the canonical entry first, so they count under the
  canonical slug)
- `galleryFigure()` click: `trackAntenna(TRACK_SECTION_BY_KIND[kind])` (pattern → `patterns`,
  dimension → `drawing`, photo → `photos`)
- `addPortPicker()` chip click: `trackAntenna('patterns')` (the default port shown on load does not count)
- hero image zoom (`heroZoom.onclick` in `load()`): `trackAntenna('photos')`
- `trackAntenna()`: wrapper at the top of the file

## Naming scheme (identical on all three sites)

| What | Path | Example |
|---|---|---|
| Page view | `<site>/page/<page>` | `ap/page/finder`, `switch/page/closet-sizer` |
| Device opened (event) | `<site>/<vendor-model>` | `ap/cisco-cw9171i`, `antenna/ventev-m6060060o1d43620e`, `switch/cisco-c9300-48p` |
| Section expanded (event) | `<site>/<vendor-model>/<section>` | `ap/cisco-cw9171i/mounts`, `switch/cisco-c9300-48p/transceivers` |

- `<site>` is `ap`, `antenna` or `switch`.
- `<vendor-model>` is `slug(vendor, model-or-part-number)` taken from the site's data file, never from
  display text or URLs:
  - AP: `slug(vendor, model)` from `ap_data.json` (same value as the `ap.html?id=` slug)
  - Antenna: `slug(vendor, sku)` from `antenna_catalog.json` (same as the `antenna.html?id=` slug)
  - Switch: `slug(vendor, sku)` from `data/families/*.json` (`HPE Aruba` + `JL658A` → `hpe-aruba-jl658a`)
- `slug(...parts)` joins the parts with `-`, lowercases, collapses every run of non `[a-z0-9]`
  characters to `-` and trims leading/trailing `-`.
- Section names come only from the fixed list below. Adding one means updating this file and the
  catalog builder in `danryan06/site-stats` (`scripts/catalog.mjs`), or the dashboard will list it
  as unmatched.
- A device or section is counted once per page load (`trackView` remembers what it sent); a section
  counts only when it is expanded or opened, never on collapse.

## How it works

- `usage.js` (identical file on all three sites) defines `trackView(path, title)`,
  `trackPage(path, title)` and `slug(...parts)`. It wraps `goatcounter.count()`; calls made before
  `count.js` has loaded are queued and sent once it loads. If GoatCounter is blocked, the queue is
  dropped and every call is a silent no-op. Call sites also guard with `if (window.trackView)`, so
  the pages work even if `usage.js` itself is blocked.
- The GoatCounter tag sets `data-goatcounter-settings='{"no_onload":true}'`, so GoatCounter never
  records the raw URL (query strings, generated filter URLs, hash routes). Page views are counted only
  through `trackPage()` with the clean paths below.

## Privacy

GoatCounter defaults only: no cookies, no user or session IDs, no fingerprinting. Event names contain
only catalog data (vendor and model/part number) and the section name; nothing a visitor types.

## Debugging

In the browser console:

```js
localStorage.setItem('gc-debug', '1')   // then reload: every path is logged as [goatcounter] ...
localStorage.removeItem('gc-debug')     // turn it off
```

GoatCounter does not send from `localhost`/`127.0.0.1`, so locally the log shows the paths but
nothing reaches the dashboard. To stop counting your own visits on the live site, open the site with
`#toggle-goatcounter` once (GoatCounter's built-in switch).
