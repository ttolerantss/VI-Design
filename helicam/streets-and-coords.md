# Streets, area names, lat/lon and other readouts

## 1. Street name at the aim point

**V (spec):** `streets.lua` and `street_labels.lua` use these calls:
- `GetStreetNameAtCoord(x,y,z)`, which returns (hash1, hash2)
- `GetStreetNameFromHashKey(hash)`, which returns the text
- `GetClosestVehicleNodeWithHeading` (grid sampling for the floating labels)
- `World3dToScreen2d` (label projection)
- a postal export (`nearest-postal`)

**VI:**
| Step | VI | Hash | Notes |
|---|---|---|---|
| Hash at a point | `PATH::GET_STREET_NAME_AT_COORD` | `0x4B3E1B3FD14BEF8D` | `(Vector3, Hash* street, Hash* crossing)`. Larp catalog: `v q q`. 3 script calls [3P openrage, larp]. The out pointers need 16-byte-aligned scratch (VISE ABI note). |
| Hash → text | **no native found** | n/a | Checked by name (`GET_STREET_NAME_FROM_HASH_KEY`), by GTA V 64-bit hash `0xD0EF8A959B8A4CB9` and jhash `0x1E8E3A4C`, and by the keyword STREET across every DB (search log). **Workaround:** ship a lookup table (below). |
| Nearest road node | `GET_CLOSEST_VEHICLE_NODE_WITH_HEADING` | `0x34DBCCABDC3002B3` | Out-vector aligned; **heading out in radians** [3P VISE]. Optional, because the table approach below makes the grid sampling unnecessary. |
| World → screen | `GET_SCREEN_COORD_FROM_WORLD_COORD` | `0x3374F13934AF2850` | `(v3, float*, float*) -> BOOL` [3P openrage; larp DRAW block] |
| (alt) world → HUD | `GET_HUD_SCREEN_POSITION_FROM_WORLD_POSITION` | `0x710EF4BD4C637E9D` | `(v3, float*, float*) -> int`. 401 script calls, the game's own choice for HUD markers [3P openrage]. |

### The lookup table [C chain, already proven in docs/map]
1. A road node's street hash = `joaat(<RoadNames> key)`, e.g. `CustomEntity19_3401` → `0xab32e576`.
2. That key maps to the `STREET_*_NAME` label, and the label maps to GLOBAL text, e.g. "Admiral Cswy".

All three hops were recomputed in `docs/map/coordinate-systems.md`, worked example B. `docs/map/data/streets.csv` holds **393 named streets** with that hash already.

`scripts/build_street_table.py` turns it into:
- `data/street_names.lua`: `return { [0xab32e576] = "Admiral Cswy", … }` for VISE Luau or a Lua port
- `data/street_names.json`: for the NUI page, FasterMP, or a C++/Rust plugin
- `data/street_names.h`: a sorted `kStreetNames[]` for `lower_bound`

Unknown hashes (unnamed service roads, motorway ramps) show nothing, the same as V's behaviour for empty names.

**FasterMP shortcut:** `map.location(x,y,z)` returns `{street, cross}` as localized text straight from the game ("Not checked in game yet"; it is fine to call every 250 ms) [3P FasterMP reference.md]. Use the table as the fallback.

### Floating street labels (ShotOver-style)
The V version grid-samples road nodes every `labelGridStep` metres around the camera and the aim point. In VI it is cheaper and steadier to **use the precomputed label anchors** in `streets.csv`: `label_x`, `label_y`, `label_angle_deg`, the length-weighted midpoint per street.
- Better still, use `docs/map/data/streets.geojson` / `road_nodes.csv` and pick, for each street, the polyline vertex nearest the heli inside the view frustum.
- This removes about 49–100 native calls per refresh, keeps the "closest-to-heli" rule, and works on platforms without the node native. z comes from road_nodes or a ground probe.
- Port: replace `sample_around()` with a spatial-grid query over a preloaded street-vertex table. Keep `project_and_send()` as is, swapping in `GET_SCREEN_COORD_FROM_WORLD_COORD`.

## 2. Area / zone names (V "zone" line, postal)
- No `GET_NAME_OF_ZONE` equivalent found (keyword ZONE: only damage zones, ambient audio zones, `_SET_CURRENT_MAP_ZONE` 0x439336FF59A81362 and `_SET_ZONE_ENABLED`).
- **Workaround [C data]:** do point-in-polygon on `docs/map/data/neighborhoods.geojson`, then `municipalities.geojson`, then `counties.geojson`, all in world metres. Fall back to the nearest native label in `map_labels_native.csv`.
- **Postal:** the V script calls the `nearest-postal` export, and Leonida has no postal grid. Options:
  - **(a)** the synthesized Miami-style address from `docs/map/address-map-mod-plan.md` §4, e.g. "1450 NE 2nd Ave", which is more useful to a police RP;
  - **(b)** a postal table generated the same way the GTA V community made theirs.

  Keep the export hook so that a SixM or FasterMP server can provide its own.

## 3. Lat/lon projection for Leonida
The V script uses a fake flat projection: `lat = baseLat + y / metersPerDegLat` and `lon = baseLon + x / metersPerDegLon`, with Los Santos pinned to Los Angeles. VI world axes are the same: +X east, +Y north, metres [C, docs/map/coordinate-systems.md].

Anchor: native label `REGION_VICE_CITY_NAME` is at world (−979.04, 563.96) [C map_data] and is pinned to downtown Miami (25.7743 N, 80.1937 W).

| Preset | baseLat | baseLon | metersPerDegLat | metersPerDegLon | Effect |
|---|---|---|---|---|---|
| **`true_metres`** (default) | **25.7692** | **−80.1839** | **110 780** | **100 246** (= 111 320 · cos 25.77°) | Same behaviour as the V script: 1 m in game = 1 m on the globe. Vice City reads as Miami. The whole map spans only about 0.17° lat (≈ 19 km), so the Keys read as "south Miami". |
| `florida_fit` [I] | 25.7692 | −80.1839 | ≈ 2 200 | ≈ 2 600 | The map's 19 km north-south stretches to ≈ 8.7°, about Key West to Jacksonville, so the coordinates look like real Florida. Illustrative only; tune by eye. |

**Derivation of `true_metres`:**
- baseLat = 25.7743 − 563.96 / 110 780 = 25.7692
- baseLon = −80.1937 + 979.04 / 100 246 = −80.1839

These are config values only: `telemetry.lua` and `coords-format.js` (DDM/DD/DMS) port unchanged.

## 4. Other readouts (telemetry.lua)
| V | VI | Notes |
|---|---|---|
| `GetEntityCoords` / `GetEntitySpeed` / `GetEntityVelocity` | `0x6C660BB25792A0F9` / `0x5ACC207E04945AEF` / `0x27306B56B7FA2D4E` | 1:1. Entities are 16 bytes. |
| `GetEntityHeading` | `0x91D0AAF83DCF226A` | radians to degrees |
| `GetGroundZFor_3dCoord(x,y,5000)` | `GET_GROUND_Z_AND_NORMAL_FOR_3D_COORD` `0x9CE61954D5D63565`, or `_GET_GROUND_Z_AND_MATERIAL_FOR_3D_COORD` `0x004F7197441A49C1` | The V name/hash is absent. Larp catalog for `0x9CE6…`: `v q q q`, i.e. pos plus three out pointers (z, normal, …?) [3P]. Aligned outs. Alternatively, ray-cast straight down with the LOS probe. |
| `GetLocalTime` | `GET_POSIX_TIME` `0x587B1BAA6FCC752B` / `_GET_POSIX_TIME_MS` `0x92024E199580110E` | Or the OS clock in a native plugin. FasterMP's prelude already provides `GetLocalTime` [3P]. |
| `GetWaterHeight` | `GET_WATER_HEIGHT` `0xD77EC09603574DC0` | 1:1 (autopilot LZ check) |
| `GetVehicleNumberPlateText` | **not found** | `GET_VEHICLE_PLATE_TYPE` 0x326D86CE4371B078 exists. FasterMP notes that a car's plate text is empty. Workaround: show model/make plus "NO PLATE", or a hash-derived pseudo plate. |
| `GetDisplayNameFromVehicleModel` + `GetLabelText` | `GET_DISPLAY_NAME_FROM_VEHICLE_MODEL` `0x18E48FD30685E9FA` + `GET_MAKE_NAME_FROM_VEHICLE_MODEL` `0x0ED48AFE8A2DE9E3` | `GET_LABEL_TEXT` is absent. `_CREATE_LOCALIZED_TEXT` 0x2383CE86E9D52467 is a candidate [?], or ship a name table from the DurtyFree vehicles.json. Model keys are 64-bit MM3. |
| `IsPedMale` | `IS_PED_MALE` `0x8B7745B99260A055` | 1:1 |
