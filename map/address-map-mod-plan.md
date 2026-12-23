# Address map mod: plan

**Goal:** show street names (and later addresses) on the native pause map, and if possible the minimap. They should look like the game's own labels.

**Targets:** VODKA / LarpCity, with VISE as a fallback (or as the add-on that unlocks the best option).

**Legend.** **[C]** means confirmed in game files. **[3P]** means reported by another project. **[I]** means inference. **[?]** means untested.

## 1. Data you already have (all world metres, aligned)

| Need | File | Status |
|---|---|---|
| Street centrelines + names | `data/streets.geojson` (404 features, 391 names) | [C] game road graph; named nodes 99.6 % on drawn roads |
| Label anchor + angle per street | `data/streets.csv` `label_x/label_y/label_angle_deg` | derived (longest segment midpoint) |
| Road class for zoom | `road_nodes.csv` `node_type` (5 = highway), lanes, `speed_ms`; model sub-layers `routes_aplus/ab/cd` | [C] |
| Intersections | `road_nodes.csv` with `link_count ≥ 3` | [C] |
| Localised street text | text labels `STREET_*_NAME` in the GLOBAL table (`map_text_en.tsv`) | [C]; other languages come free if you reference the label hash |
| Region / neighbourhood names for an address line | `neighborhoods/municipalities/counties.geojson`; native label table | [C] / [I] for inferred names |
| Businesses | `interior_names.csv` (1,846 points) | [C] |
| Native label look | `map_label_styles.csv` (fonts `$font12/13/16`, sizes, outlines) + `map_label_zoom_classes.csv` | [C] |
| House numbers / postcodes | — | **does not exist in the game data**: must be synthesised (§4) |

## 2. How the native map draws labels [C]

The pause map is a 3D scene (`map_data` views, layers and tiles). On top of it the game draws **one point-label table**: `data.rpf → data/ui/loose/map/data/map_data`, struct `0xd4b18146`, 137 entries. Each entry has:
- a text label hash
- a category, which picks two fwui text styles (font, size, fill and outline colours)
- a zoom class, which gives the min/max zoom where the label is shown
- a world position
- a bool

**Labels have no rotation field.** They are horizontal, centred text. **There are no street labels in it.**

Blips are a separate system. `blip_data` holds 1,609 icon types and styles `BLIP_STYLE_*`. Scripts create blips at run time.

## 3. Rendering options, best first

### A. Add entries to the native label table (most native, preferred if VISE is available) [I, untested]

Add an entry to `map_data` `0xd4b18146` for each street label point:
- **label** = `joaat("STREET_<X>_NAME")`. The text already exists and is localised.
- **category** = a new `map 0x101` entry that points to a fwui text style. Clone the town style (`$font13`, 26 px, 9 px outline) or make a smaller/lighter variant.
- **zoom class** = a new `map 0x100` entry, for example min 0.30, max 1.0 (above the neighbourhood band 0.15–0.30). Tune it in game. Add a second class for highways (`node_type 5`, `routes_aplus`), for example min 0.2.
- **position** = `label_x/label_y` + terrain z. Long streets need one entry every ~400–800 m at high zoom. Generate these from `streets.geojson`.

How to ship it:
- **Delivery:** VISE's loose-file VFS (`vise-vfs.asi`, `mods/<mount>/<path>` overrides [3P]) can replace `data/ui/loose/map/data/map_data`. Check the mount name. The file is a PSIN, so you need a **PSIN writer**: re-serialise with the added rows. `scripts/psin.py` reads PSIN today; writing it is new work.
- **Risks:**
  - ~~a capacity limit on labels~~ **closed [C]:** the consumer `sub_142A5F4F0` reads `mapData(+0x199C0)->+0x20` as a dynamic array (ptr `+0x88`, **u16 count `+0x90`**, 64-byte entries), so up to 65,535 labels fit; live labels go into a growable swiss-table at view `+0x7B0` (grows ×2). Each label becomes a Scaleform text field `mt_%u` (`sub_142A60A20`).
  - label-collision logic: **no declutter or label cap was found** in the renderer TU; overlapping labels will simply overlap [I]. Keep density low per zoom class.
  - minimap: radar and pause map share the same TU and the same mapData table [I], so added labels probably also show on the radar view when their zoom class allows.
  - horizontal text only, so it does not follow the road angle
  - VODKA alone has no file-override layer **[3P]**: our VODKA folder is in fact a VISE install, and VISE's VFS maps `mods/platform/data/...` → `platform:/data/...` without decryption. Overriding `map_data` that way is **[I, untested]**.

### B. Named blips at street anchors (works on VODKA today, via vicehook / VISE natives) [3P-tested]

- **`BLIP_ADD_FOR_COORDS(style, pos)`** (`0x09692FFDAAB262AC`) draws on the pause map **and** the minimap.
- **`_BLIP_SET_TEXT_BY_HASH(id, joaat("STREET_X_NAME"))`** (`0xDDBB343E2839E45E`) names it. The vicehook SDK calls this `mapMarkerName`. Tested in game: a label hash made the map show its text.
- **`_BLIP_SET_TEXT`** (`0x6D506409F43F5177`) exists for free strings [?].
- **Visible styles:** waypoint, friendly, objective and safehouse were seen drawn. Pick an unobtrusive style, or under VISE swap its icon for a tiny dot via `vise-textures` [3P].
- **What it looks like:** the name shows as the blip's tooltip and legend entry, not as permanent text. It is good for "what street is this" when hovering, not for reading the map at a glance.
- **Cost:** about 400 to a few thousand blips. **Blip limit (deep pass) [C structure, ? value]:** blips live in pool `g_147BC6828` (element 0x150 = 336 B, `+0xC` capacity, `+0x10` used). Capacity comes from gameconfig pool `fwuiBlip` (joaat `0xB6C60388`, code default 1); the shipped value is inside gameconfig in an RPF and was not read. When the pool is full `BLIP_ADD_FOR_COORDS` returns handle 0 (safe). **But** each script blip also takes an 80-byte wrapper from pool `g_149E24D78` (gameconfig `0x8CB13B20`), which hits `__trap` (crash) when exhausted, so cap the mod's own blips well below what you see working (LMT-style mods keep a few hundred). Handle = `(index<<8)|gen`.
- **Free text:** VISE's text hook (`GameUI` text, 1,024 custom strings per session) or vicehook `textLabelSet` (256 labels) let a blip show an arbitrary string such as a synthesised address [3P]. Create blips only inside the visible map rectangle (read via option C's camera, or bucket by tile) and recycle them.

### C. Overlay text drawn by the mod, aligned to the 3D map (works on VODKA + ViceHook, as LMT does) [3P]

This is how Leonida-Map-Tracker draws 4,000+ icons:
1. Read the pause-map `grcViewport` composite matrix (`coordinate-systems.md` §3).
2. Project world points.
3. Draw them in its own overlay window (DirectComposition; it falls back to an image copy under Proton).

For streets, draw rotated text along `streets.geojson` segments with the game's font metrics. To match the native look:
- **Fonts:** `$font13` / `$font12`. The font files are in the UI agent's notes (`docs/ui-design-system/typography.md`; the slot→face map is not found).
- **Style:** a white fill with a dark 9 px (2160p) outline.
- **Zoom:** hide below zoom 0.30.

Pros:
- road-following text
- full control of density and collisions

Cons:
- build-specific RVAs (LMT's PC build 1794606036 **is the exe we studied**: same COFF timestamp and gate bytes [C]; see `coordinate-systems.md` §3a)
- frame-latency sync (LMT keeps a keyframe ring buffer)
- not drawn by the game, so cursor picking needs its own code

### D. Minimap

- **Option B blips** appear on the minimap automatically.
- **Option C:** LMT also projects onto the minimap (`minimap_cam.cpp`, same map manager).
- **Option A:** the radar and pause-map views share the label renderer and the mapData table [I from the decompile], so the minimap probably reads `0xd4b18146` too; untested in game.

**Recommendation:**
1. Prototype **B**. Hours of work, no RE needed. It gives correct names, minimap support and localisation for free.
2. Build **C** for readable along-road street text on the pause map.
3. Pursue **A** with VISE when a PSIN writer exists. It is the only truly native look, but horizontal only.

## 4. Addresses (synthesised; nothing in game data)

The game has no house numbers. A consistent scheme:

- **Vice City grid** [I from street names]. Streets are `NE/NW/SE/SW n-th St/Ave`, which is a Miami-style quadrant grid. Do this:
  1. Fit the two axis streets: the N/S divider is the street where NE/NW meet, and the E/W divider is where NE/SE meet. Find both from `streets.geojson` names and geometry.
  2. Number like Miami: 100 numbers per block, with block length taken from the numbered streets' spacing. Odd numbers go on one side, even on the other (the sign of the cross product against street direction).
  3. Formula: `address = 100 * blocks_from_axis + 2*floor(offset_in_block / frontage) + side`.
- **Elsewhere** (Kelly / Leonard / Lummox / Mariana counties): use distance-along-street numbering from the street's start node, at 10 numbers per 30 m, odd/even by side.
- **Address line:** `<number> <street name>, <neighbourhood or municipality>, <county>, Leonida`. Get the region names with point-in-polygon on `neighborhoods/municipalities/counties.geojson`. Fall back to the nearest native label.
- **Where to show it:**
  - Option B: on a blip at the cursor or waypoint (`_GET_WAYPOINT_COORDS` `0x3C0878C4D64CF2F8`, then nearest street via `GET_STREET_NAME_AT_COORD` `0x4B3E1B3FD14BEF8D`, then the address formula).
  - Option C: in the mod's own card.

## 5. Zoom / LOD behaviour to copy [C values]

| Band (map zoom scalar) | Native content | Suggested street content |
|---|---|---|
| 0.01–0.045 | state, counties | none |
| 0.045–0.2 | towns, bays, rivers, islands | highways only (`node_type 5` / routes_aplus) |
| 0.15–0.30 | neighbourhoods, landmarks | + arterials (≥3 lanes, routes_ab) |
| ≥ 0.30 | (nothing native) | + all named streets (routes_cd), address numbers at the far end |

The road mesh layers fade with the map's own per-layer params (`map_data 0x0e134128`). Matching their thresholds keeps the labels in step with the roads.

### Platforms (deep pass) [3P]

| Platform | Natives | Text | File override | Notes |
|---|---|---|---|---|
| larp / VODKA (+VISE) | VISE `GameUI.blip` (BLIP_ADD_FOR_COORDS etc.), Luau natives | VISE text hook (1,024) | VISE VFS | VISE is verified on VODKA / LarpCity |
| vicehook SDK | `mapMarkerName`, raw natives | `textLabelSet` (256) | none | |
| SixM.win | via ViceHook SDK (vicehook research says SixM is built on it) | as vicehook | none found | not mentioned by VISE; untested |

Working map mods and what they use are in `data\mod_native_usage.tsv` (103 rows) and `data\natives_map.csv` (`used_by_mods`).

## 6. Open gaps

1. **PSIN writer.** Still needed for A. The VISE mount is now known (`mods/platform/data/...`); the label array has no fixed cap (closed).
2. **Blip limits.** Structure closed (pool `fwuiBlip`, 336 B; crash risk is the 80-byte script-wrapper pool). The shipped pool sizes need gameconfig from the RPF **[?]**.
3. ~~Pause-map RVAs~~ **closed**: LMT's PC build is this exe; full layout in `coordinate-systems.md` §3a.
4. **Live zoom.** How LMT's `camZoom` (`cam+0x314`) relates to the `map_data` zoom scalar (mgr `+0x4A0`) still needs one in-game reading.
5. **Fonts.** Font slot → face (`$font12/13/16`) still not found.
6. **Unnamed streets.** 11 street hashes and ~158 k unnamed edges. Alleys and ramps stay unnamed by design.
7. **Undecoded data:**
   - `shops_mapstates`: structure decoded (729 shapes, see `label-layers.md`), but its 725 name hashes are unresolved
   - the `junctions` resource and `pause_map_heightmap`
   - palette **values** (location found, see `map-model.md`)
8. **Script-placed blips.** Safehouses, shops' live blips and missions are created by scripts. The shop icon names are now known (`data\shop_blip_types.csv`) and `data\shops_businesses.csv` gives every business site, so a mod can place its own shop blips.
9. **Street lookup radius.** `GET_STREET_NAME_AT_COORD` queries up to 10 path nodes within 40 m [I]; points further from a named road return nothing, so use `streets.geojson` for the mod's own lookup.
