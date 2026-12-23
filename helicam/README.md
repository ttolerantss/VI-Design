# DW-Helicam → GTA VI: research and porting plan

Goal: port the GTA V/FiveM helicam **DW-Helicam** (`FLIR-script`, used as the behaviour spec) to GTA VI 1.0.2.1 for two targets:
1. **Single player** on larp/LarpCity/VODKA, with VISE as the host and ViceHook ("ScriptHook-VI") as the fallback.
2. **SixM** (sixm.win / PlaySixM).

Evidence tags in every doc: **[C]** game data/exe · **[3P]** third-party repo/DB (named) · **[I]** inferred · **[?]** unknown or untested.

## Key findings
- **Spotlight.** VI has a real heli searchlight, but it is a vehicle *gadget*, not a script light.
  - `SET_VEHICLE_SEARCHLIGHT` 0x656F4E4D7BF52DB0 takes `(veh, on, p2, p3)` (one more BOOL than V) and toggles a searchlight gadget entity (vehicle component 0x30031).
  - The light comes from an installable part (slot `A3F3538A`: Searchlight Heli 1/2, Drone 1…) and the `vehicle_weapon_searchlight` weapon data (range 150 in vehicle, aim angle 25°, camera FOV 35).
  - V's `DRAW_SPOT_LIGHT` **does not exist** in VI under any name or hash.
  - Working substitute: `DRAW_LIGHT_WITH_RANGE` drawn every frame at the aim point. This is what the only VI police-heli mod (florinida-fr) and FasterMP's `light.set` use.
  - Candidates for a true cone, all untested: steering the real searchlight with `_SET_VEHICLE_WEAPON_AIM_AT_COORD`, the photo-mode "managed light" spot pool, and a native-plugin hook of `CVehicleLightComp::BuildDeferredLight` (light type 2 = spot).
  - See spotlight.md.
- **Natives.**
  - Of the FLIR script's **56 game natives**: **41 map 1:1** (14 with ABI changes: 16-byte entities, radians, cam trailing BOOLs, joaat32 controls, 64-bit models), **7 have an alternative native**, and **8 have no VI native** but do have a script or data workaround.
  - **None is a hard blocker.**
  - Every row was checked by name, GTA V 64-bit hash and jhash across 9 DB files and 20 mod repos. See native-mapping.md and its Search log.
- **Vision.** HEAT = `_SET_SEETHROUGH` 0xC9A1158E603136A2, which works. NV = timecycle `EquipmentNightVision`: `SET_NIGHTVISION`'s effect is reportedly missing from 1.0.2.1 data.
- **Camera.** Use `CREATE_CAMERA(joaat"DEFAULT_SCRIPTED_CAMERA")` with radians and trailing BOOLs. The gimbal maths ports unchanged. FOV below 1° is untested.
- **Streets.** `GET_STREET_NAME_AT_COORD` exists, but no hash→text native does. We generate a 393-street table from docs/map. The Leonida lat/lon preset pins Vice City to Miami.
- **Platforms.**
  - **SP: fully feasible.** VISE Luau handles natives and 2D overlay. Mouse look needs a small raw-input C++ helper.
  - **sixm.win: blocked**, because client scripts are "Not yet" and only server Lua and HTML HUD pages exist.
  - **FasterMP** (the separate "previously SixM" project): **partly feasible.** The NUI overlay, `light.set` + state bags and `map.location` work. It has no thermal/NV, no mouse, FOV ≥ 5° and no autopilot without a companion native mod.

## Files
| File | Content |
|---|---|
| [spotlight.md](spotlight.md) | Searchlight gadget, parts, weapon data, DRAW_LIGHT_WITH_RANGE, managed light pool, engine light record, AI vs player, sync |
| [native-mapping.md](native-mapping.md) | All 56 natives + 11 FiveM APIs by category, with status/hash/ABI; **Search log** appendix |
| [vision-modes.md](vision-modes.md) | EO/HEAT/NV recipes, timecycles, AnimPostFX, per-platform reach |
| [camera.md](camera.md) | Scripted gimbal camera in VI, unit rules, FOV floor, game heli/drone cams |
| [streets-and-coords.md](streets-and-coords.md) | Street lookup table, labels, zones/addresses, Leonida lat/lon presets, telemetry natives |
| [platform-singleplayer.md](platform-singleplayer.md) | VISE / ViceHook / larp mod hosts, overlay without HTML, input, heli list |
| [platform-sixm.md](platform-sixm.md) | sixm.win vs FasterMP vs CodingRule/SixM; what ports and what is blocked; sync design |
| [porting-plan.md](porting-plan.md) | Core/adapter architecture, file-by-file plan, what carries over unchanged, step order, risk tests R1–R10 |
| [prior-art.md](prior-art.md) | Every source used, with credit |
| tooling-notes.md | Scripts, data files, gotchas, test harness |
| `scripts/` | `native_lookup.py`, `native_sweep.py` (+ `sweep_config.example.json`), `build_street_table.py` |
| `data/` | `native_lookup_raw.tsv`, `sweep_natives.tsv`, `sweep_keywords.tsv`, `street_names.{lua,json,h}` |
