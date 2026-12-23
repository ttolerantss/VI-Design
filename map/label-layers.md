# Label layers

All coordinates are game world metres (`coordinate-systems.md`). Text is en-US from the `american_final` text tables (GLOBAL first). Every row carries a `source` column.

**Legend.** **[C]** means from game files. **[I]** means inferred. **[3P]** means third-party.

## Summary

| File (`data\`) | Features | Named | Geometry | Source |
|---|---|---|---|---|
| `streets.geojson` / `streets.csv` | 404 street features | 393 (391 distinct names) | MultiLineString + label anchor/angle | [C] road_nodes + LocationNameLookups + GLOBAL text |
| `roads_unnamed.geojson` | 158,584 edges | — | LineString, `lanes` | [C] road_nodes |
| `road_nodes.csv` | 219,087 nodes | 69,452 named edges | point + speed/type/lanes/flags | [C] |
| `map_labels_native.csv/.geojson` | **137 labels the pause map draws itself** | 137 | point + category + zoom window | [C] data.rpf `map_data` |
| `map_label_styles.csv` | 10 label categories | — | font, size, fill/outline colour ids | [C] map_data + ui-design-system `fwui_styles.json` |
| `map_label_zoom_classes.csv` | 13 zoom classes | — | zoom_min / zoom_max | [C] |
| `states.geojson` | 1 | 1 (Leonida) | Polygon | [C] gameshapes `map_regions_10_states` |
| `counties.geojson` | 5 | 5 | Polygon | [C] `map_regions_20_counties` |
| `districts.geojson` | 2 | 1 (Leonida Keys) | Polygon | [C] `map_regions_30_districts` |
| `municipalities.geojson` | 52 | 52 | Polygon | [C] `map_regions_40_city_town_rural` |
| `neighborhoods.geojson` | 182 | 27 by game label + 65 inferred | Polygon | [C] `map_regions_50_neighborhoods` |
| `subneighborhoods.geojson` | 837 | 2 by label + 128 inferred | Polygon (one box) | [C] `map_regions_90_subneighborhoods` |
| `water_bodies.geojson` | 66 | 65 + 1 inferred | Polygon | [C] `map_regions_97_water` |
| `regions_misc.geojson` | 3 (Vespucci, Casanova, Catalan islands) | 3 | Polygon | [C] `map_regions` |
| `locations_poi.geojson` | 82 named locations | 70 | 61 polygons, 12 cylinders, 6 boxes, 3 other | [C] `map_locations_poi` |
| `regions_and_locations.csv` | every row of the above region/POI layers | | label point + z range | [C] |
| `interior_names.csv/.geojson` | 1,846 points (739 distinct labels) | 1,704 | point (x, y, z) | [C] `LocationNameLookups.meta <InteriorNames>` |
| `map_buildings.csv` | 1,732 building boxes (AABB) | 131 by hash DB | box | [C] data.rpf `map_buildings`; names [3P] |
| `blip_types.csv` | 1,609 blip icon types | 96 by hash | — | [C] data.rpf `blip_data`; names [C/3P] (see below) |
| `map_text_en.tsv` | 1,622 STREET/REGION/LOCATION labels | 1,615 with text | — | [C] |
| `map_view_config.json` | map views, tile grid, layer draw order and alpha | | — | [C] |

## Streets

The road graph is in `levels.rpf → levels/americas/road_nodes/nodes<region>` (784 files). These are RAGE "0DRP" v0x7a resources, holding a node table (`0xa2a107f9`) and a link table (`0x7177e247`).

Node record, 0x34 bytes:

| Offset | Field |
|---|---|
| +0x00 | xyz |
| +0x14 | region / node ids |
| +0x20 | street hash |
| +0x24 | f16 speed (m/s) |
| +0x2B | node type (5 = highway) |
| +0x2C | link count |
| +0x2D | density |
| +0x30 | road flags |

Link record, 32 bytes:

| Offset | Field |
|---|---|
| +0 / +4 | from and to {region, node} |
| +0x1A / +0x1B | lanes |
| +0x1C | length |

Credit: the layout comes from VISE `docs/re-deep/zones-pathfind-scripts-1.0.2.1.md` [3P] and was confirmed here on the data.

How the named streets are built:
- The street hash is `joaat(<RoadNames> item key)`; see `coordinate-systems.md` example B.
- An edge takes a street name when both endpoints agree, or when only one endpoint is named.
- Named edges are chained through degree-2 vertices into polylines.

Columns in `streets.csv`:
- `label_x`, `label_y`, `label_angle_deg`: the midpoint of the longest segment, with the text angle clamped to −90…90. Use this as the label anchor.
- `max_lanes`, `highway`, `length_m`: for zoom filtering.

Known issues:
- 11 street hashes have no RoadNames entry (for example `099123bb`, 647 nodes). They are kept with an empty name.
- "Fortuna St" occurs twice.

### Merged centrelines (divided roads)

Divided roads (split highways, causeways, boulevards with a median) are stored in the road graph as two one-way
carriageways. Each link record holds its lane count in each direction (+0x1A / +0x1B), so a one-way link has 0 lanes
one way. Of 228,036 road links, 95,812 are one-way. [C]

`scripts/build_centerlines.py` merges each pair into a single centreline. [I, our own processing of [C] data]
- **What counts as a pair:** two one-way chains of the **same named street** running in opposite directions (direction
  dot < −0.8), with the gap measured across the road and at most 60 m.
- **Mutual check:** the partner's vertices must match back.
- **No one-off hits:** a neighbouring vertex must match the same partner at a similar gap.
- **Where the centreline goes:** one carriageway's paired vertices move to the midpoint and the other's are dropped.
  Unpaired stretches (slip roads, places where the carriageways split apart) stay put and join onto the centreline.
- **Unnamed roads are never merged.** Merging them turned car parks and service roads into tangles.

| | Before | After |
|---|---|---|
| Named streets (km of line) | 715 | 600 |
| Carriageway pairs merged | | 2,159 on 200 streets |
| Unnamed roads (km) | 1,787 | 1,787 (unchanged) |

Known leftovers:
- At some junctions where carriageways fan out, short stubs remain.
- Some boulevards stay as two lines where their carriageways are not parallel enough to pass the checks.

| File | Content |
|---|---|
| `streets_centerline.geojson` / `.csv` | One MultiLineString per named street, with a label anchor at half the length of its longest line, plus angle, lanes and the count of merged segments |
| `roads_unnamed_centerline.geojson` | Unnamed roads (same as `roads_unnamed`, chained into polylines) |
| `street_segments.csv` | Every merged segment (`street_hash, name, x1, y1, x2, y2, lanes, merged`), for lookups |
| `centerline_pairs.csv` | Each carriageway pair: street, chain ids, paired vertices, median gap |

**Coordinate → street lookup.** `scripts/street_at.py X Y` (or `--csv in.csv out.csv`) gives:
- the nearest named street within 40 m on the centrelines, with distance and snapped point;
- the nearest other street within 80 m, as a cross street;
- the subneighbourhood or neighbourhood, municipality and county (point in polygon).

This copies the game's own method: `GET_STREET_NAME_AT_COORD` gives the street hash of the nearest road node.
- **Check:** on 3,000 random named road nodes, it returns the node's own street for 2,936 (97.9%). The misses are at
  junctions, where two streets share a node.
- **10 m off the road:** 941 of 1,000 (94%).

Road class for zoom filtering:
- **From the road graph:** `node_type` and lanes.
- **From the drawn map:** the `routes_aplus` / `routes_ab` / `routes_cd` / `routes_lanes` / `routes_rail` / `routes_runway` / `routes_racetrack` / `routes_tunnels` sub-meshes in the model.

The road graph and the drawn map **align**: 99.6% of named-street nodes lie on route triangles.

**Intersections.** `road_nodes.csv` nodes with `link_count ≥ 3` are junctions. A separate `levels/americas/road_nodes/junctions` resource exists but was not decoded.

## Native map labels (what the pause map draws itself) [C]

These come from `data.rpf → data/ui/loose/map/data/map_data` (PSIN), struct `0xd4b18146`. The fields per label are:

| Field | Meaning |
|---|---|
| `0x7a05524a` | text label (e.g. `REGION_KELLY_COUNTY_NAME`) |
| `0x6c2ae706` | category (`map 0x101`). Each category names two fwui text styles (`0x78807d00`, `0x250eb718`). |
| `0x7c624548` | zoom class (`map 0x100`) with min and max zoom |
| `0xa27ee67f` | world position (vec4) |
| `0x5ec9c82c` | bool (meaning unknown) |

There are 137 labels: the state, 5 counties, municipalities, neighbourhoods, landmarks, islands, bays, rivers and seas. **This is the game's own label layer, and it has no street labels.** Street names are not drawn on the native pause map today; the game shows them only via `GET_STREET_NAME_AT_COORD` (HUD area/street name).

The styles resolve through `docs/ui-design-system/data/fwui_styles.json`. For example:

| Category | Font | Size (1080p) | Outline (2160p) |
|---|---|---|---|
| state | `$font1` | 88 px | 2 px, 50 % alpha, tracking 44 |
| counties | `$font16` | 56 px | 6 px |
| towns / neighbourhoods | `$font13` | 26–32 px | 9 px |
| water / natural | `$font12` | 23–26 px | — |

The colour fields are hashed colour ids, which the UI agent maps where it can.

## Region polygons (gameshapes) [C]

These are PSIN files in `levels.rpf → levels/americas/gameshapes/americascommon/americascommon/<layer>/all`. The decoder is `scripts/gameshapes.py`.

| Struct | Meaning |
|---|---|
| `0xb9a10baf` | entity: label hash, entity key hash (`CustomEntity19_*`), two 64-bit ids, type enum |
| `0xb55501c9` | shape header; field +24 is a PSIN reference to the shape |
| `0xfc24fa58` | polygon: outer ring of vec4 points, a second array (not decoded), z-min −100 / z-max 1600 |
| `0x101f5ed6` | box |
| `0xff9b7a19` | cylinder |
| `0x6e2015c9` | axis-aligned box |

**Pairing entity k ↔ shape header k** is checked on `map_locations_poi`:
- Every InteriorNames point whose label matches a POI entity falls **inside** that entity's polygon: 8/8.
- Pairing k ↔ k+1 instead gives 0/8.

**Naming.**
- 158 of 182 neighbourhoods and almost all sub-neighbourhoods have **no label hash** (label = 0), only an entity key. Their names are shown on the map via the native label table instead.
- Where exactly one native label point lies inside such a polygon, the polygon takes that name, marked `name_source = inferred:native-label-point-in-polygon` [I].
- Rows named by the game's own label hash have `name_source = game:label_hash`.

## Shops / businesses / POIs

- **`interior_names.*`** [C]. `<InteriorNames>` items are interior archetypes, each with one or more `<Name>` + `<Pos>` entries. They include:
  - gas stations (Xero, RON)
  - banks (Fleeca, Lombank)
  - 24/7 stores
  - motels (Starlet Motel ×108)
  - apartments, bars and clubs
  - police, courthouse and prison

  This is the best "shops and businesses" point layer. `category` is the label prefix. `INVALID` (141 rows) means unnamed placeholders.
- **`locations_poi.geojson`** [C]. These are the map's named "locations": 82 shapes, e.g. country clubs, the airport and the state park.
- **`shops_mapstates`** (deep pass) [C structure]: 729 shape headers `0xb55501c9`, each with an entity hash (`0xacec22be`) and a shape: 698 oriented boxes `0x101f5ed6` (centre `0x82dcc546`, rotation `0x8d559faf`, extents `0xd51b48db`) plus polygons, cylinders and axis boxes. Also 727 `0x24a5f8ac` records (name hash `0xaabbe900`, 725 unique) and 727 `0x02c8f8f2` map-state records. **The name hashes are unresolved**: 0 hits in 2.04 M known names (openrage names-text, NotHGM, our names), and a brute force of `CustomEntity%d_%d` (types 0–199 × ids 0–199,999) resolved only 10. The box positions are usable: 433 of 677 box centres lie within 40 m of a named business (`data\shops_mapstates_boxes.csv`). `shops_fleamarket` has no entities.

### Shops/businesses layer (deep pass) — `data\shops_businesses.csv/.geojson` [C points, I category]

Built by `scripts/build_shops.py` from the 1,846 InteriorNames points: points with the same label within 60 m are merged into **1,181 sites**, each classified by its interior archetype type code (2nd token, e.g. `GAS`, `BNK`, `CLT`, `FFD`, `JWL`, `LQR`, `HAR`, `TAT`, `INT101` = Starlet Motel) and name keywords. **545 sites are businesses** (397 distinct names); each row has the nearest named street (528 within 150 m), neighbourhood, municipality, county, the matching store blip icon/style and whether a `shops_mapstates` box is within 40 m (386).

| Category | Sites | | Category | Sites |
|---|---|---|---|---|
| restaurant / food / café | 115 | | electronics | 18 |
| clothing / shoes | 70 | | barber / salon | 17 |
| fuel (Xero 18, RON 7, …) | 42 | | guns | 17 |
| convenience / grocery (247 ×10) | 33 | | liquor | 16 |
| vehicle service / mod / repair | 29 | | motel / hotel | 14 / 14 |
| bank (Fleeca 8, Lombank 7, ShoreFront 6) | 26 | | pawn | 14 |
| other retail | 22 | | tattoo | 10 |
| leisure (bowling, golf, drive-in, …) | 21 | | car dealer | 10 |
| jewellery | 19 | | nightclub 8, bar 7, cash loans 7, other services 6, gym 4, offices 3, pharmacy 2, car wash 1 | |

By county: Vice-Dale 361, Mariana 71, Kelly 65, Leonard 32, Lummox 16. Non-business sites kept with `business=no`: residential 202, industrial 78, infrastructure 69, storage 61, transport 41, government 26, mission 19, hospital 7, other; 65 named sites stay `unclassified` and 35 are unnamed. Counts: `data\shop_categories.csv`.

Other shop sources noted, not yet joined: prop packs `am_shop_{food,electrical,fishing,thrift,liqour,pawn,fixings,artisan,gun,barber,grocery,jewellery,clothing,tattoo,laundry}` and `am_vendor` in levels.rpf; story `data/itemdatabase/catalog_shop_sp`; natives `_GET_STORE_LOCATION_CATEGORY` `0xF3D1E646C85D1103` and `_GET_STORE_LOCATION_STATUS` `0x9F423A432B425A7F` (in `natives_map.csv`).
- **Safehouses and other script blips.** Their positions are placed by scripts at run time (`BLIP_ADD_FOR_COORDS` / `_BLIP_ADD_FOR_STYLE`). They are **not** in a static file found here (**gap**).
  - Third-party lists exist for cross-checks: LMT `data/` (MapGenie / Gamersky derived, 4,000+ markers) [3P].
  - InteriorNames includes some safehouse interiors by name.

## Blips (icon catalogue) [C]

The blip catalogue comes from `data.rpf → data/ui/loose/map/data/blip_data`, `map 0x100`. It has **1,609 blip types**:
- The key is the blip icon hash, which is also the icon texture name; `0x21a5a8b0` equals the key.
- **359 of the 1,609 are now named** (96 in the first pass + 263 in the deep pass, column `name_source`):
  - 57 from the NotHGM hash database [3P]
  - the rest from `BLIP_*` strings (exe, scaleform, GLOBAL text `~BLIP_*~` tokens, VISE / vicehook / Kerosene, openrage names-text; 677 candidates) and generated shop names, joaat-matched [C match]
- **Shop icons** (`data\shop_blip_types.csv`): `BLIP_STORE_{BAR,BARBER,CAR_WASH,CLOTHES,CONVENIENCE,ELECTRONICS,FOOD,GAS_STATION,GUN,JEWELRY,LIQUOR,LOANS,PAWN,PAYNSPRAY,TATTOO}`, `BLIP_AMBIENT_STORE_*` (same set + 5 `MOD_CAR_*`), `BLIP_LOCATION_{BANK,HOTEL,NIGHTCLUB,STRIP_CLUB}` are all in blip_data. Matching style names (`BLIP_STYLE_STORE_GAS_STATION`, `…_FINANCE_BANK`, `…_FINANCE_PAWN`, …; 38 names) come from exe/text strings.

Blip **styles** are what natives take: `BLIP_STYLE_*`, about 150 names. They are the `joaat(lowercase name)` (vicehook research note [3P]).

Icon art:
- `textures.rpf → textures/ui/ui_hud/blips` (bitmap dictionary, not decoded)
- `docs/ui-design-system/assets/icons/gfx_startup_blip/` and `gfx_map/` (vector symbols, already rendered as SVG)

## Addresses (house numbers, postcodes)

**There is no address system in the files examined.**

Searches that found nothing:
- No house-number, postcode or address-range fields in the road graph, gameshapes or map UI data.
- No address strings in the 323,915 en-US text entries (deep-pass regex scan, `data\address_strings_en.tsv`): 2 house-number + street hits (both flavour: "206 Aralia Court.", one Snapmatic joke), 11 zip/postal hits (one "Postal Box … Vice City, Leonida 92518", one "PO Box … Los Santos", vehicle names), 4 suite/apartment hits, 62 "address" words, all dialogue. Native DB search: 4 natives contain `ADDRESS`, none relate to streets.

What does exist:
- Vice City streets follow a Miami-style quadrant grid (`NE 2nd St`, `NW 6th St`, `SW 1st St`, …).
- That makes a synthetic grid-address scheme natural. See `address-map-mod-plan.md`.

Not examined: delivery missions (script data). If a mission uses addresses, its text is not in the text tables under an address-like form.

## Text-label verification (deep pass) [C]

`scripts/verify_text_labels.py` resolves every label hash against `map_text_en.tsv` and GLOBAL text (`data\label_resolution.csv`):

| Layer | Resolved |
|---|---|
| streets | 393/393 have a label; 11 street hashes have no RoadNames key |
| native map labels | 137/137 |
| counties / municipalities | 5/5 / 52/52 |
| water | 65 (1 unlabelled) |
| POIs | 67 (15 unlabelled) |
| neighbourhoods / sub-neighbourhoods | 27 / 2 by label hash (the rest have label 0, as above) |
| interior names | 737 labels; 2 without text (`INVALID`, `LOCATION_GELLHORN_INTERNATIONAL_RACEWAY_CHANGING_ROOMS_REFRESHMENTS_NAME`) |

**Corrections** (`scripts/fix_label_keys.py`, 37 cells changed, key = the name whose joaat equals `label_hash`):
- East Lummox County was mislabelled `REGION_LUMMOX_COUNTY_SW_NAME` → `REGION_LUMMOX_COUNTY_E_NAME`.
- Lake Tallaloko used a non-existent key `REGION_LAKETALLOKO_NAME` → `REGION_LAKETALLALOKO_NAME`.
- 10 keys recovered: `REGION_KELLY_COUNTY_N/S_NAME`, `REGION_LEONARD_COUNTY_N/S_NAME`, `REGION_MARIANA_COUNTY_N_NAME`, `REGION_LUMMOX_COUNTY_E_NAME`, `REGION_MOREAU_NAME`, `LOCATION_DAWSON_DAM_NAME`, `REGION_PANOS_PLAZA_NAME`, `REGION_LAKETALLALOKO_NAME`.

## Natives for map / blip / street work (deep pass)

`data\natives_map.csv`: **265 natives** in 11 categories (zone/region/location 72, blip 60, GPS/route 28, street/road 26, text-label 21, interior 20, minimap/radar 16, pause-map 11, waypoint 5, marker 4, screen projection 2) with 64-bit hash, Xbox 1.0.2.1 handler RVA, params, script usage, VISE profile status and `used_by_mods` (43 rows used by working mods). GTA V names do **not** carry over: 0 of 115 GTA V map natives match by name, joaat or V hash (`natives_gta5_equivalents.tsv`); GTA V's `ZONE` namespace has no VI natives.
