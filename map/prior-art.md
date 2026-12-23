# Prior art and credits

I cloned each project's source into scratch (`work/dl\`) and read it. **None of their code or binaries was executed.** Where I needed their logic, I ported it to `scripts\` and say so below.

| Project | What it gave this work | How it was used |
|---|---|---|
| **forge9** (`ref-forge9`: `docs/drawable_format.md`, `src/formats/drawable.rs`, `resource.rs`) | RAGE9 drawable layout: quantized positions, clustered index buffers, vertex semantics | ported to `scripts/drawable.py` |
| **0x000NULL/vicerpf** and the camera-replay agent's `rpf9tool.py` | RPF9 TOC decryption and layout; per-entry CTR encryption, which is not implemented, so 4 map UI entries were skipped | `scripts/rpf9tool.py` (copied from `docs/camera-replay/scripts`) |
| **ui-design-system agent** (`docs/ui-design-system`) | PSIN reader (`psin.py`, `psin_dump.py`), `namedict.py`, `rbf2xml.py`, `gfx2svg.py`, the `fwui_styles.json` text styles, blip and map SVGs | copied unchanged into `scripts\`; styles joined in `map_label_styles.csv` |
| **OpenVI-CE-Team/GTA6-StringsDatabase** | archive entry name lists (`levels.txt`, `common.txt`, `data.txt`, `textures.txt`, `pack/story000`) | to find entries by name |
| **letilav0/VISE** `docs/re-deep/zones-pathfind-scripts-1.0.2.1.md` | CPathNode and link record layout, zone natives, `g_minimapMgr` notes | layout confirmed on the data |
| **letilav0/VISE** README | the `vise-vfs.asi` loose-file overrides and `vise-textures.asi` texture add | cited in the mod plan |
| **ACDevkit/Kerosene** `research/streets/NOTES.md`, `research/map/NOTES.md` | the street hash → `LocationNameLookups` RoadNames → text chain; fog-of-war map hash `0x36548962` | the chain was re-derived and confirmed. `0x36548962` also appears in `map_data` (`0xc39e3c76` field `0x2c1e80b6`). |
| **0x000NULL/vicehook** (`docs/research/peds-blips-mission-flag.md`, `sdk/inc/main.h`, `src/spawn.cpp`) | in-game tests of `BLIP_ADD_FOR_COORDS`, `_BLIP_SET_TEXT_BY_HASH` (`mapMarkerName`), styles `BLIP_STYLE_*` = joaat(lowercase) | cited in the mod plan (option B) |
| **dimouch-design/Leonida-Map-Tracker** (MIT; derived from **LeonidaInteractiveMap 1.0.0** by its original authors) | pause-map `grcViewport` projection (map manager RVA `0x074FC260`, `+0x1A4E0`, `joaat("pausemap")`), the overlay approach, minimap camera, MapGenie/Gamersky Web Mercator calibration (`coords.h`), 4,000+ third-party markers | the formulas are documented in `coordinate-systems.md`; their marker data is **not** imported |
| **NotHGM/gta6-hash-database** (community TSVs, `data/natives/natives.tsv`) | names for some hashes (57 blips, 131 map buildings); native ids and namespaces | third-party names in `blip_types.csv` and `map_buildings.csv`, flagged in the column header |
| **OnlyMoisties native DB / openrage listings** (via the NotHGM `natives.tsv` sources column) | native names: `GET_STREET_NAME_AT_COORD`, `BLIP_*`, `_SET_PAUSEMAP_COORDS_WITH_RADIUS`, … | cited |

## Deep pass (natives, decompile, mods) — additional sources

| Source | What it gave | How used |
|---|---|---|
| **q8j GTA VI decompile** (Xbox 1.0.2.1, read as text) | native handlers, blip pool + `fwuiBlip`, script-wrapper pool `__trap`, map manager / instance / view layout, label table consumer (`letterSpacing.cpp`), palette store + `uiMap` CB, street lookup | `data\exe_map_addresses.tsv` (53 rows); facts tagged [C] where read from code |
| **openrage** `gta6_script_names` (names, names-text) | native names + per-script usage, 2.04 M names for hash resolution | `natives_map.csv` script columns; blip / shop name resolution. Its `.exe` tools were **not run** |
| **OnlyMoisties/gta6-native-db** | native hashes, params, handler RVAs | merged in `sweep_natives.py` |
| **NotHGM/gta6-hash-database** | native names, `rage__fwuiMapTextData` = `0xd4b18146` | merged; struct name confirmed |
| **alloc8or/gta5-nativedb-data** | GTA V natives for the equivalence check | `natives_gta5_equivalents.tsv` (0/115 match) |
| **letilav0/VISE** docs + Luau API | `GameUI.blip`, text hook (1,024), `map.style/sprite/row`, VFS `mods/platform/data`, verified-native profile, VODKA/LarpCity support | `vise_profile_status` column; mod plan platforms table |
| **0x000NULL/vicehook** | `textLabelSet` (256), `mapMarkerName`; note that SixM is built on the ViceHook SDK | mod plan |
| **ACDevkit/Kerosene** | street / map notes (already credited) | re-checked |
| **dimouch-design/Leonida-Map-Tracker** + **SuperReshui/LeonidaInteractiveMap** | camera hub `0x07F00518`, camera/viewport offsets, gate bytes, minimap camera | `coordinate-systems.md` §3a; RVAs confirmed for this exe |
| **Matotoru/LootGoblinTracker** | blip / map native usage | `mod_native_usage.tsv` |
| **garuspl/gta6-gps-hud** | GPS manager `0x7BC7E88` | §3a |
| **Alexr03/x3GPS** | `start_route` detour `0x2A780B0`, handler-by-RVA calls | `mod_native_usage.tsv` |
| **trustxix/gta6-mod-worldsmith** (GPL-3; its NOTICE asks for credit) | native usage for world/map edits | read only; no code copied |
| **menyoo-dx12** | `g_radar_zoom_scale` `0x06D31440`, `set_bigmap_mode` `0x044EE250` | §3a |
| **KeJunMao/ViceSub**, **gaoliang/vice-sub** | nothing map-related (0 hits) | — |
| **VODKA / larp** installs (user's folders) | confirmed the VODKA folder is a VISE install | mod plan |
| **PortWatch** (`portwatch-vi.xyz/api/lab/mods`) | 267 mods; 74 map-related (GTAVIMap Native, GTA VI RPC, VI-CopBlips, CompletionistVI, SixM …) | `data\portwatch_map_mods.tsv` |

## Data provenance rule used in `data\`

- **`source` columns** say `game: <archive> <entry> (<struct>)` for everything decoded from the install.
- **Third-party values** appear only as names for hashes (blips, buildings). Those columns are labelled `(resolved by hash)` / `(third-party hash db)`.
- **No third-party coordinates** are mixed into the data files.
- **Inferred values** carry `name_source = inferred:*` (polygons named by the native label point inside them).

## Things looked for but not found or used

- **LeonidaInteractiveMap (original).** Only seen through LMT's derivative.
- **The openrage `.exe` tools.** Not run, as the task rules require.
- **A "gta6 rea repo" tool** that does map export. I found no ready-made pause-map exporter. The pieces exist across forge9 (drawables), vicerpf (RPF), the PSIN readers and VISE (path nodes), and they were combined here.
