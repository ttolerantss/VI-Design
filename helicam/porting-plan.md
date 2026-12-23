# Porting plan: DW-Helicam (GTA V / FiveM) → GTA VI

`FLIR-script` is the **feature and behaviour spec**. Its natives, model names, NUI and FiveM APIs are GTA V, and their VI equivalents are in native-mapping.md. This plan separates:
- the **engine-independent core**, which carries over;
- the **game adapter**, which is rewritten per platform.

## 1. Architecture

```
            +--------------------------------------------------+
            |  helicam-core  (pure Lua/Luau, no natives)       |
            |  util · gimbal maths · smoothing · lock state     |
            |  machine · LRF · telemetry formatting · lat/lon   |
            |  autopilot planner · label culling · config       |
            +--------------------+-----------------------------+
                                 | IGame interface (≈ 30 fns)
         +-----------------------+------------------------+
         |                       |                        |
  adapter-vise (SP)       adapter-fastermp           adapter-vicehook (C++)
  vise.native.call        FiveM prelude + camera.set   nativeCall
  vise.ui draw_*          NUI html (unchanged)         drawRect/Text/Image
  vise.input              RegisterKeyMapping           keyboardHandlerRegister
```

`IGame` is the seam. Its functions:

| Group | Functions |
|---|---|
| Player / heli | `playerPed`, `vehicleOf`, `seatPed`, `isHeli`, `entityPos`, `entityHeadingDeg`, `entityVel`, `entitySpeed`, `offsetInWorld` |
| Camera | `camOpen`, `camSet(pos, pitchDeg, headingDeg, fov)`, `camClose` |
| World queries | `raycast(from, to) -> hit, pos, entity`, `groundZ`, `waterZ` |
| Streets | `streetAt(pos) -> name, cross` |
| Screen | `worldToScreen` |
| Vision | `vision(mode)` |
| Spotlight | `spotlight(state)` |
| HUD | `hideHud(bool)` |
| Input | `input()` (look dx/dy, zoom, edge-triggered actions) |
| Draw / UI | `ui(payload)` |
| Autopilot | `heliGoTo`, `heliHalt` |
| Misc | `now`, `notify` |

## 2. File-by-file
| V file | Lines | What it is | Carry over? | VI work |
|---|---|---|---|---|
| `client/util.lua` | 131 | clamp, lerp, lerpAngle, heading normalize, dir↔heading/pitch, unit conversion, formatting | **1:1** (core). `vector3` → small vec table on SP; FasterMP has `vector3`. `Util.now` → `IGame.now`. | trivial |
| `config/config.lua` | 452 | per-model settings, units, coords, camera, zoom, lock, spotlight, AP, streets, UI, keys | **1:1 structure**, new values | Swap the heli table to the VI models (polmav, buzzard, maverick, swift, valkyrie, volatus, seasparrow, supervolito, cargobob, crake, dzy80/200) with 64-bit keys. `Config.Coords` gets the Leonida preset (streets-and-coords.md §3). Agencies become VCPD etc. Zoom presets get FOV ≥ 1° (SP) or ≥ 5° (FasterMP). Spotlight intensity needs recalibrating (spotlight.md §2). |
| `client/camera.lua` | 243 | gimbal state, smoothing, entity/world lock maths, generation-counter render loop | **Maths 1:1** (core); **native calls → adapter** | `CREATE_CAMERA(joaat)`, radians + trailing BOOLs (camera.md). FasterMP: `camera.set` per frame. |
| `client/lockon.lua` | 281 | scan→lock state machine, snap radius, ground projection, nearest-entity search, LRF | **State machine and maths 1:1** | Ray-cast → `IGame.raycast` (VI probe flags [?]: test whether V's 31 = all still applies). Entity pool → `GET_PED_NEARBY_VEHICLES/PEDS` or the FasterMP prelude. Descriptor: no plate (removed), name from a model table. |
| `client/telemetry.lua` | 118 | readouts, fake lat/lon, slant range, pan/tilt | **1:1** | Heading in radians → degrees in the adapter. `GetLocalTime` → `GET_POSIX_TIME` or the OS clock. `GetGroundZ` → `GET_GROUND_Z_AND_NORMAL_FOR_3D_COORD`. |
| `client/streets.lua` | 45 | street and postal at the aim point | **Logic 1:1** | Hash → name via `data/street_names.*`. Postal → synthesized address (docs/map plan §4) or a server export. |
| `client/street_labels.lua` | 183 | grid-sampled road-node labels, closest-to-heli per street | **Rework** (simpler) | Replace `sample_around` with a lookup in the precomputed street-vertex table from docs/map (`streets.geojson`/`road_nodes.csv`). Keep the projection and culling. |
| `client/spotlight.lua` | 182 | local + synced spotlight, 10 Hz state bag | **Sync logic 1:1**, drawing **rework** | Per spotlight.md: gadget on/off, plus a `DRAW_LIGHT_WITH_RANGE` pool at the aim point, plus an optional managed spot or a C++ light hook. Sync the **aim point**. |
| `client/vision.lua` | 75 | EO/HEAT/NV cycle | **Shape 1:1** | HEAT = `_SET_SEETHROUGH`. NV = timecycle `EquipmentNightVision`. Grade layers (vision-modes.md). FasterMP: native mod or upstream allow-list. |
| `client/autopilot.lua` | 841 | cruise/orbit/hover/land planner, LZ checks, force-finish | **Planner 1:1** (orbit geometry, speed match, LZ slope scan, stagnation timer) | `TASK_HELI_MISSION` has 21 cells (+2 vectors). No `TASK_HELI_LAND`, so use mission-type land [?] or the existing force-finish descent. Add `_SET_HELI_DESIRED_HEADING`. **SP only**: blocked in FasterMP resources. |
| `client/nui_bridge.lua` | 67 | `SendNUIMessage` show/hide/tick/labels at `telemetryHz` | **Payload builder 1:1** | SP: becomes `IGame.ui(payload)`, which the native draw layer consumes. FasterMP: unchanged. |
| `client/main.lua` | 667 | heli detection, access, key registration, HUD hide, payload build, open/close, exports | **Mostly 1:1** (payload, access, open/close flow) | Heli detection via `IS_THIS_MODEL_A_HELI` plus an allow-list. Keys → the platform input layer. HUD hide → `_SET_SHOW_MINIMAP_OVERRIDE`. Mouse → raw-input plugin or pad stick. |
| `html/index.html`, `css/flir.css`, `js/{app,compass,reticle,telemetry,status,coords-format}.js`, `fonts/ShareTechMono.ttf` | ~970 | overlay | **FasterMP: unchanged** (WebView2 NUI). **sixm.win:** as a `hud` page (CSP self, no inline scripts; `index.html` already loads external js). **SP: re-implement** in VISE `vise.ui` with the same layout constants; the JS formatters port 1:1 to Luau. | see platform-singleplayer.md |
| `fxmanifest.lua` | 39 | manifest | FasterMP: as is (drop `cerulean` if unsupported [?]). sixm.win: new `resource.toml` + `ui/helicam/manifest.json` (`kind = "hud"`). SP: VISE script folder or plugin manifest. | trivial |

**Engine-independent, carried over unchanged** (about 55–60 % of the ~3,800 client and html lines):
- util.lua
- the maths in camera.lua (gimbal, lerpAngle smoothing, lock atan2, FOV curve, generation counter)
- lockon.lua's state machine and snap radius
- the telemetry formatting and lat/lon projection
- the autopilot planner (cruise/orbit/hover/land geometry, speed matching, LZ checks, stagnation timers)
- the label culling (closest-to-heli, margin, max visible)
- the config structure
- the NUI payload schema
- the whole html/css/js overlay (on FasterMP and sixm.win; logic-only on SP)

## 3. Order of work (each step testable in game)
1. **S0 Spike (SP, VISE Luau):**
   - Open a scripted camera on the player's heli: `CREATE_CAMERA(joaat"DEFAULT_SCRIPTED_CAMERA")`, `ATTACH_CAM_TO_ENTITY`, `SET_CAM_ROT` in radians, `RENDER_SCRIPT_CAMS`.
   - Turn it with pad stick and arrow keys.
   - Test FOV 0.5 / 1 / 2.7.
2. **S1 Core extraction:** split util, gimbal, lock FSM, telemetry, autopilot planner and payload into `helicam-core` with no globals. Unit-test them outside the game (plain Lua 5.4 + Luau).
3. **S2 Overlay (SP):**
   - VISE draw layer: reticle, compass, telemetry text with ShareTechMono via `load_font`, CRT PNG.
   - Feed it the same payload as V's NUI.
4. **S3 Spotlight:**
   - (a) a `DRAW_LIGHT_WITH_RANGE` pool, calibrating intensity at night;
   - (b) `_DOES_VEHICLE_HAVE_A_SEARCHLIGHT` / `SET_VEHICLE_SEARCHLIGHT(h,1,1,0)` on polmav, then try `_SET_VEHICLE_WEAPON_AIM_AT_COORD(veh, seat, 0xCDAC517D, aim, …)` to steer the real beam;
   - (c) prototype the managed spot light (`_ADD_LIGHT_SAMPLE` + setters).
   
   Pick per result.
5. **S4 Vision:** HEAT via `_SET_SEETHROUGH`; NV via `EquipmentNightVision`; tune the grades.
6. **S5 Lock-on and LRF:** LOS probe flags, entity scan, descriptor (model-name table, no plate).
7. **S6 Streets and labels:** `street_names.lua`, the street-vertex index, the address line.
8. **S7 Mouse:** C++ raw-input helper (VISE C++ plugin or ViceHook) → `applyMouseDelta`. Wheel zoom.
9. **S8 Autopilot:** `TASK_HELI_MISSION` 21-cell, mission 4 cruise and orbit. Land via mission type [?] or force-finish.
10. **F1 FasterMP resource:**
    - the core + a FasterMP adapter: prelude natives, `camera.set` gimbal [?], `light.set` + state-bag sync, `map.location`, NUI unchanged;
    - EO mode only, keyboard look, FOV ≥ 5°.
11. **F2 FasterMP native companion** (optional): a larp-mod-api DLL for thermal/NV, mouse and autopilot, once a resource↔mod channel is confirmed.
12. **X1 sixm.win:** wait for client scripting. Meanwhile only a `hud` page fed by server pose data, or the SP build used alongside a sanctioned client mod (Kerosene) with no sync.

## 4. Risks and unknowns (in-game tests needed)
| # | Unknown | Test |
|---|---|---|
| R1 | Does `SET_CAM_FOV` accept < 1°? | S0 |
| R2 | Can the searchlight gadget be aimed by script? | S3b |
| R3 | Does the managed spot light render in world space at 50–600 m range? | S3c |
| R4 | `DRAW_LIGHT_WITH_RANGE` intensity scale (7 vs 250) | S3a |
| R5 | How faithful does `_SET_SEETHROUGH` look (heat signatures)? | S4 |
| R6 | LOS probe flag semantics in VI | S5 |
| R7 | Land mission type in `TASK_HELI_MISSION` | S8 |
| R8 | Does FasterMP `camera.set` work per frame at ms = 0 without hitches? | F1 |
| R9 | Is there a resource ↔ native-mod channel on FasterMP? | F2 |
| R10 | sixm.win client scripting timeline | external |
