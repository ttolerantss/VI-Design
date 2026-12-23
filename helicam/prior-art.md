# Prior art and sources

All third-party sources were cloned into new empty scratch directories, read only, and **never built or executed**. No prebuilt binaries (including openrage's .exe files) were run. Logic is re-expressed in our own scripts.

## GTA VI mods and frameworks
| Repo (commit / date) | What it gave this research | Licence note |
|---|---|---|
| **letilav0/VISE** (0c4beea, 2026-12-20) | Verified native signatures for 1.0.2.1 (`docs/natives-verified-1.0.2.1.md`, `docs/re-deep/*`): camera ABI (radians, trailing BOOLs, `CREATE_CAMERA` joaat), NV/thermal stack hashes, the removed-natives lists (plate text, DISPLAY_RADAR, GET_LOCAL_TIME, GET_GROUND_Z), `SET_VEHICLE_SEARCHLIGHT h,b,b,b`. Also the Luau `vise.ui` / `vise.input` API used in platform-singleplayer.md. | check the repo LICENSE before reusing code |
| **0x000NULL/vicehook** (ViceHook, "ScriptHook-VI") | `natives-1794606036.json`; `docs/VICEMENU.md` (thermal = the GET_USINGSEETHROUGH setter; NV = `EquipmentNightVision` because the native effect is missing); `docs/DRIVING.md` (`TASK_HELI_MISSION` 21 cells, mission 4 tested); SDK overlay and input API | n/a |
| **ACDevkit/Kerosene** | `data/vehicle_parts.txt` (searchlight slot `A3F3538A` + heli/drone searchlight parts); `research/sandbox/NOTES.md` (DRAW_LIGHT_WITH_RANGE intensity scale); sanctioned optional client mod for SixM Online | n/a |
| **joeplenty/menyoo-dx12** | `src/hook.rs`: `CVehicleLightComp::BuildDeferredLight` 0x04db5e10 and the deferred-light record (type 2 = spot, cone +0x60/+0x64, range +0x40, intensity +0x44); engine NV/thermal fx functions; HLSL Ironbow FLIR palette | n/a |
| **ItsMK1/florinida-fr** | The only VI police air support found: polmav 64-bit key `0x58fc7079f9a30aba`, `DRAW_LIGHT_WITH_RANGE` fake spotlight (245,246,255, range 9, intensity 7), `TASK_HELI_CHASE` offset {0,−22,48}, `CREATE_CAMERA(joaat"DEFAULT_SCRIPTED_CAMERA")`, police part pairs | n/a |
| **traidy2222/FasterMP** (formerly SixM, b0287a5) | FiveM-compat layer (`docs/modding/fivem.md`, `reference.md`, `prelude.luau`): `light.set`, `camera.set`, `map.location`, `screen.effect`/`filter`, state bags, NUI; larp native catalog and TESTED.md; larp-mod-api | n/a |
| **PlaySixM/launcher** (c676fd1) + sixm.win docs (`llms.txt`, `llms-full.txt`) | sixm.win resource model (server Lua 5.4 `msix`, HTML interfaces, no client scripts yet, Kerosene optional) | n/a |
| keiranross/lightbar | joaat32 control action hashes; `GET_VEHICLE_PED_IS_USING` usage | n/a |
| paulohenriquekavasouza/vicenativeels | ViceHook SDK header (`main.h`): draw, input, notification API | n/a |
| properrrr/VIbrant | `DRAW_LIGHT_WITH_RANGE` + `_SET_LIGHTS_INTENSITY_FOR_ENTITY` | n/a |
| crxhvrd/simplecameraVI, PEVsufferer/ViceCam, 0xAuro/NativeFirstPerson | VI scripted-camera patterns (free cam, cinematic smoothing, bone-attached FOV) | n/a |
| dliedke/gta6master-vodka | `cam.thermal` registered but unimplemented (negative result) | n/a |
| APOTHEKKER/GrandTheftMenu, IkBrian/VI-Trainer, bcortezf/VI-MP, xel-framework/xel, YeokiNoewChi/larp-bot | swept, nothing new for lights or cameras (counts are in the native-mapping.md search log) | n/a |
| bwcon/vice-city-fpv, 0x-denzel/LeonidaFPV (PortWatch) | drone FPV cameras: confirm the scripted-camera approach | not cloned |
| modpapi/scripthook-vi, CodingRule/SixM, WorldSmithVI/WorldSmithTrainerVI | **404** at research time | n/a |

## Data and native DBs
| Source | Use |
|---|---|
| openrage 0.2.0 `gta6_script_names/` (merged.json, labels.tsv, handlers.tsv, names-native-hash-slots.tsv), at `<reference>/openrage-0.2.0-windows-x64` | Primary VI native names, hashes, script call counts, exe-behaviour evidence |
| OnlyMoisties/gta6-native-db, NotHGM/gta6-hash-database | Cross-check (NotHGM `community/` is string-hash preimages, **not** native presence) |
| DurtyFree/gta-vi-data-dumps | vehicles.json (heli list, flags), weapon `vehicle_weapon_searchlight`, bones, fragments |
| alloc8or/gta5-nativedb-data `natives.json` (downloaded as data) | GTA V names, 64-bit hashes and jhashes for the sweep |
| q8j-dev/gta-6-decompile | symbol tables; "VCPD Helicopter" dispatch string |
| PortWatch `mods.json` (267 mods) | mod discovery |
| This repo: `docs/map/*` (streets.csv, geojson, coordinate-systems.md), `docs/camera-replay/*` (timecycle dumps, visualsettings), `docs/ui-design-system/modding-native-ui.md` | street hash chain, world axes, timecycle modifiers, native UI routes |

## The spec
`FLIR-script` (DW-Helicam, GTA V FiveM resource, cerulean/lua54): README, fxmanifest, config, client/*.lua, html/*. Read only; nothing was modified.

## Not found anywhere
**No existing GTA VI helicam, FLIR or heli-turret mod** (PortWatch: flir 0, thermal 0, heli 0, searchlight 0; GitHub sweeps of the repos above found none). A DW-Helicam VI port would be the first.
