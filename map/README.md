# GTA VI pause map / minimap: model, labels, coordinates

**Source:** our Xbox Series GDK install (`<game folder>`, build 1.0.2.1). It was only read; nothing in it was changed.

**Purpose:** groundwork for an in-game **address map** mod. See [`address-map-mod-plan.md`](address-map-mod-plan.md).

## Main findings

1. **The pause map is a 3D model in world metres.** It is 504 tiles of 1024 m in `levels.rpf levels/americas/map/minimap/`, with terrain, water, roads by class, buildings and reflections. The model → world transform is the **identity**. It was exported to `model/*.glb` (133 MB). See [`map-model.md`](map-model.md).
2. **Everything else is in the same world coordinates:**
   - the road graph
   - the region polygons
   - the native map labels
   - the business points
   
   Named-street nodes lie on the drawn road mesh: 99.6 % within 0 m, 99.9 % within 20 m (`scripts/verify_alignment.py`). See [`coordinate-systems.md`](coordinate-systems.md).
3. **Street names come from the game files.** There are 393 named street features (391 names). The chain is node street hash = `joaat(RoadNames key)` → `STREET_*_NAME` → GLOBAL text.
4. **The native map label layer has 137 labels:** state, counties, towns, neighbourhoods, water. Each has a font style and a zoom window (`map_data` in `data.rpf`). **It has no street labels.** That gap is what the mod fills.
5. **Region polygons:**

   | Layer | Count |
   |---|---|
   | state | 1 |
   | counties | 5 |
   | districts | 2 |
   | municipalities | 52 |
   | neighbourhoods | 182 |
   | sub-neighbourhoods | 837 |
   | water | 66 |
   | named locations | 82 |

   They come from the gameshapes PSINs. **Shops / businesses:** 1,846 named interior positions → 1,181 sites, **545 classified businesses** in 26 categories (`data\shops_businesses.*`, deep pass).
6. **There are no house numbers or postcodes anywhere.** Addresses must be synthesised. Vice City uses a Miami-style NE/NW/SE/SW grid, so a Miami-style number scheme fits.

7. **Deep pass (natives + decompile + working mods):**
   - **265 map / blip / street / zone / GPS natives** catalogued with hash, Xbox RVA, params and mod usage (`data\natives_map.csv`). GTA V names and hashes do not carry over (0/115).
   - **LMT's "PC build 1794606036" is the exe we studied** (same COFF timestamp and gate bytes), so its pause-map/minimap camera RVAs apply; full layout in `coordinate-systems.md` §3a.
   - **The native label table is a dynamic array with a u16 count**, so it can be extended (65,535 max); no declutter found; radar and pause map share it [I].
   - **Blips:** pool `fwuiBlip` (336 B each); a full pool returns handle 0, but the script-wrapper pool `__trap`s when full (crash risk).
   - **Palette:** 12-colour RGBA tables by key, uploaded to the `uiMap` shader; values not yet decoded.
   - **Text:** every street, county, municipality and native label resolves; 2 first-pass label-key errors fixed and 10 keys recovered. No address tables exist.
   - **Platforms:** VISE (VODKA/LarpCity) has blip + free-text APIs and a VFS; SixM is reported to be built on the ViceHook SDK.

[`label-layers.md`](label-layers.md) has per-layer details and counts.

## Files

```
README.md                  this file
map-model.md               the 3D model: format, layers, exports, gaps
coordinate-systems.md      world / model / tile grid / live pause-map projection / web-map calibration, worked examples
label-layers.md            every label layer, counts, provenance, gaps
address-map-mod-plan.md    data, rendering options (native label table / named blips / overlay), zoom bands, address scheme, gaps
prior-art.md               sources and credits
tooling-notes.md           how to reproduce; struct id cheat-sheet
viewer\                    3D address map: click a building, give it a number, click a street (open http://127.0.0.1:8765/viewer/ via the map-preview server)
preview.html (+ preview_data.js)   pan/zoom check of every layer (serve the folder: see tooling-notes)
scripts\                   all extraction code (stdlib Python)
model\                     map_all_std.glb, per-layer GLBs, model_census.csv
data\                      streets.geojson/.csv, road_nodes.csv, roads_unnamed.geojson,
                           streets_centerline.geojson/.csv, roads_unnamed_centerline.geojson, street_segments.csv, centerline_pairs.csv (divided roads merged; label-layers.md),
                           states/counties/districts/municipalities/neighborhoods/subneighborhoods/water_bodies/regions_misc/locations_poi.geojson,
                           regions_and_locations.csv, interior_names.csv/.geojson,
                           map_labels_native.csv/.geojson, map_label_styles.csv, map_label_zoom_classes.csv, map_view_config.json,
                           blip_types.csv, map_buildings.csv, map_text_en.tsv
                           deep pass: natives_map.csv, native_keyword_hits.tsv, natives_gta5_equivalents.tsv, mod_native_usage.tsv,
                           exe_map_addresses.tsv, portwatch_map_mods.tsv, label_resolution.csv, address_strings_en.tsv,
                           shops_businesses.csv/.geojson, shop_categories.csv, shop_blip_types.csv, shops_mapstates_boxes.csv
```

## Confidence

| Item | Confidence |
|---|---|
| Model and world coordinates, tile grid, street chain, label table, region polygons, InteriorNames | **[C]** confirmed from game files (archive / entry / struct ids are in each doc) |
| Neighbourhood names filled by point-in-polygon; the meaning of the zoom scalar; the minimap sharing the tiles | **[I]** inference |
| Native handler RVAs, blip pool, map manager/instance/view layout, label array, palette store | **[C]** read from the q8j decompile of this exe |
| Hash names for blips and buildings; LMT camera offsets (now confirmed to be this exe); web-map calibration; blip native behaviour; VISE/vicehook APIs | **[3P]** third-party |
| Business categories (from archetype codes + name keywords); label-table sharing by radar; VISE VFS override of `map_data` | **[I]** inference |
| Shipped `fwuiBlip` pool size, palette RGB values, `shops_mapstates` names, font faces | **[?]** open |

## Appendix: Search log (deep pass, 2026-12-20)

**1. Native DBs** (`scripts/sweep_natives.py`; merged 6,831 natives). Hits per keyword (openrage names / NotHGM / any DB unique; OnlyMoisties' name column is mostly `_0x` placeholders, so it scored 0–1 everywhere):
BLIP 44/44/83 · MAP 38/38/311 · MINIMAP 9/10/15 · RADAR 3/3/7 · PAUSEMAP 2/2/5 · PAUSE_MAP 0/0/1 · FRONTEND 5/5/10 · WAYPOINT 54/54/89 · GPS 17/17/27 · ROUTE 39/39/69 · STREET 1/1/3 · ZONE 15/15/35 · AREA 136/137/239 · REGION 5/5/19 · COUNTY 0/0/0 · NAME_AT_COORD 1/1/2 · PATH 17/18/85 · NODE 20/20/47 · ROAD 15/16/32 · LABEL 15/15/32 · TEXT 62/62/162 · MARKER 3/3/5 · INTERIOR 24/24/35 · HUD 21/21/119 · SCALEFORM 0/0/1 · MOVIE 16/16/19 · GFX 1/1/1 · FOW 6/6/8 · LOCATION 37/37/135 · ADDRESS 0/0/4 · SCREEN_COORD 1/1/1. Full table: `data\native_keyword_hits.tsv`. GTA V equivalents: 115 GTA V names (alloc8or) tested by name, joaat and 64-bit hash → **0 matches**.

**2. Decompile (q8j, text search):** native handlers via the native registration table (lock `g_14AAD44E0`); `fwuiBlip` / `0xB6C60388` → blip pool ctor; `0x8CB13B20` → script-wrapper pool; `pausemap`/`radar` joaat → `sub_145841B30`; `0xd4b18146` / `mt_%u` → `letterSpacing.cpp` label code; `uiMap` / `0x79253B68` → palette upload; `GET_STREET_NAME_AT_COORD` → `sub_144486500`. 53 addresses kept (`data\exe_map_addresses.tsv`). Not found: `LocationNameLookups` loader, label declutter, font slot table.

**3. Mods** (cloned, read, never run): LMT, LeonidaInteractiveMap, LootGoblinTracker, gta6-gps-hud, x3GPS, VISE, vicehook, Kerosene, WorldSmith, menyoo-dx12, ViceSub ×2 → 103 native/hook uses (`data\mod_native_usage.tsv`); ViceSub 0 map hits. PE probe of the exe we studied confirmed LMT's build id.

**4. PortWatch** (`/api/lab/mods`, one fetch, 267 mods; the API ignores search params, so filtered locally): map 39 · minimap 11 · blip 6 · gps 12 · street 21 · address 5 · waypoint 17 · marker 12 · navigation 9 → **74 unique mods** (`data\portwatch_map_mods.tsv`).

**5. Text tables** (323,915 en-US strings): label resolution as in `label-layers.md`; address regexes: house number + street 2, zip/postal 11, suite/apt 4, "address" 62 (all flavour/dialogue).

**6. Shops:** 1,846 InteriorNames points → 1,181 sites → 545 businesses; 677 `BLIP_*` candidate names → blip_types named 96 → 359 (+263); `shops_mapstates` 725 name hashes vs 2.04 M names → 0, `CustomEntity%d_%d` brute force (200 × 200,000) → 10.
