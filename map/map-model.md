# The 3D pause-map / minimap model

## Where it lives [C]

The model lives in `levels.rpf → levels/americas/map/minimap/minimap_<tile>_3d01_<layer>`. These are RAGE9 drawable-dictionary resources (`ty4`; system and graphics segments).

There are **504 tiles** on a 21 × 24 grid of 1024 m. That matches `map_data` struct `0x01eda845`: `rows 24, cols 21, 504`.

There are 6 resources per tile:

| Layer resource | Sub-drawables (`maptile_3d01_<sub>_std`) | Verts | Tris |
|---|---|---|---|
| `terrain_std` | terrain, terrain_detail | 813k | 1.14M |
| `water_std` | water, water_routes, water_shallows | 156k | 150k |
| `routes_std` | routes_aplus, routes_ab, routes_cd, routes_lanes, routes_rail, routes_runway, routes_racetrack, routes_tunnels | 708k | 705k |
| `buildings_std` | buildings, helipads | 794k | 538k |
| `buildings_ind` | `<id>_building`, `_building_int` (+ `_hd`, `_hdg` variants) | 1.90M | 1.37M |
| `reflections` | reflections, reflections_blockers | 430k | 301k |

Per-tile, per-drawable bounds and counts are in `model/model_census.csv`.

### How the map draws it [C]

`data.rpf → data/ui/loose/map/data/map_data` names these exact drawables:
- **Struct `0x0e134128`** gives per-layer draw parameters for each `maptile_3d01_*_std` name: two floats `0xe3f4a507` / `0xcd2a3243`, plus a draw order `0x944e83a1`:

  | Draw order | Layers |
  |---|---|
  | 1 | water, tunnels, lanes |
  | 64 | terrain |
  | 112 | buildings, reflections |
  | 160 | roads |
  | 208 | rail |

- **Struct `0x01eda845`** groups them into 6 streamed tile layers on the 21 × 24 grid.
- **Struct `0x44c580df`** defines 4 map views (`EMBEDDED` plus three hashed names) over the same 21504 × 24576 m extent.

All of this is exported to `data/map_view_config.json`.

## Format notes [C]

Decoding is a port of forge9's drawable layout to Python (`scripts/drawable.py`):
- Positions are quantized, format 66: bias +0x60, axis +0x6C, scale +0x70. They decode **directly to world metres**.
- Normals are octahedral (semantic 4).
- Semantic 25 is an RGBA8 **palette index**, not a colour (e.g. roads `(10,35,0,10)`).
- The shaders are `3d88f3f5` / `83198b2a`, with no texture references.
- **Colour comes from a palette lookup in the map shader** [I]. The palette itself was not found.
- The GLBs therefore use a fixed colour per sub-layer (`COLORS` in `export_map_model.py`). This is a stand-in for the game's colours.

## Exports (`model\`, 133 MB total)

| File | Contents |
|---|---|
| `map_all_std.glb` (54 MB) | terrain + water + routes + buildings_std + buildings_ind (std), with no reflections and no hd |
| `map_terrain.glb`, `map_water.glb`, `map_routes.glb`, `map_buildings.glb`, `map_buildings_ind.glb`, `map_reflections.glb` | one layer each |
| `map_buildings_ind_hd.glb` | the `_hd` / `_hdg` building variants |
| `model_census.csv` | per tile × drawable: vertices, triangles, shader and bounds |

- **Node naming:** one glTF node per tile × sub-drawable, named `<tile>/<drawable>`.
- **Axes:** glTF Y-up, written as (x, z, −y) of game coordinates. 1 unit = 1 m.
- **Opening them:** they open in Blender and three.js / gltf viewers.
- **Textures:** none exist in the source, so none are exported.

## Not done / gaps

- Palette: location found (see below); values not decoded.

- **Palette.** The pause-map colour palette (index → RGBA) was not located. It is probably a shader constant buffer or a small texture in `textures.rpf textures/ui/ui_pausemenu/pausemenu_map` or `textures/ui_minimap/*` (**not extracted**).
- **Heightmaps.** `pause_map_heightmap` and `common.rpf data/levels/americas/pause_map_heightmap*.dat` were extracted to scratch but not decoded. The model already carries real Z, so this does not block anything.
- **Minimap.** The minimap uses the same tiles, since `map_data` drives both through the views above [I]. A separate 2D minimap raster was not found in `levels.rpf`. `textures/ui_minimap/{MINIMAP_MASKS, minimap_textures, minimap_graphics}` hold masks and graphics, not the map.
- **Interiors.** `data/ui/loose/map/data/map_interiors` (2,072 interior entries) and `map_interiors_attr` describe interior floor maps. They were dumped but not exported.

## Colour palette (deep pass) [C location, I values]

- The map colours are **not** in the tiles. `sub_142A62FC0` (map renderer TU `letterSpacing.cpp`) looks up a palette by key in the store `g_147BC7EA0 → 0x147457400` (entries at `+0x50`, u16 count `+0x58`; 52-byte entries = u32 key + 12 × RGBA8; lookup `sub_142A6A250`, default entry 0).
- The 12 colours are scaled `×1/255 × alpha` and uploaded as a 192-byte constant buffer to the `uiMap` shader variable `0x79253B68`. Shaders: `uiMap`, `minimap`, `minimap_interior`, `minimap_hd_buildings` (globals `0x147457208/210/218`).
- The store is filled from PSO data **[I: `map_data` struct `0x11213830`]**: 2 entries (keys `0x22a9e196`, `0x0e8585c0`), each with two 332-byte colour sets (`0xc274445a`, `0x7849f6d6`) of a type-80 `colors` array plus three hashes. Our PSIN reader does not decode type-80 inline arrays yet, so the RGB values are **still not extracted [?]**.
- Practical route: read the 192-byte CB live (hook the upload) or patch the store entry; both are untested.
