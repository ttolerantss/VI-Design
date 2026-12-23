# Native mapping: DW-Helicam (GTA V / FiveM) → GTA VI 1.0.2.1

Source spec: `FLIR-script\client\*.lua` (read only). All **56 game natives** and **11 FiveM runtime APIs** the client uses were extracted by `scripts/native_lookup.py` (output: `data/native_lookup_raw.tsv`) and cross-checked by `scripts/native_sweep.py` against every source in the [Search log](#search-log). The search log's per-source hit counts are in `data/sweep_natives.tsv` and `data/sweep_keywords.tsv`.

Status legend:
- **MAP**: the same native exists in VI. "ABI" marks a changed signature or units.
- **ALT**: a different VI native does the job.
- **WORK**: no VI native exists; a script or data workaround is given.

Evidence tags:
- **[3P-or]** openrage merged.json / handlers.tsv
- **[3P-VISE]** VISE natives-verified-1.0.2.1 / re-deep
- **[3P-larp]** FasterMP's `crates/larp-mod-api/natives/catalog.tsv` and TESTED.md
- **[3P-VH]** ViceHook `data/natives-1794606036.json` / docs
- [I] inferred, [?] unknown

## VI ABI cheat-sheet (applies to every row)
- **Entity** (Ped / Vehicle / Entity) handles are **16 bytes** (2 cells). **Cam** handles are i32 [3P-VISE, larp].
- **Headings and rotations are radians** (0 = north, counter-clockwise). **FOV is in degrees** [3P-VISE, larp TESTED].
- **Model hashes are 64-bit** (MurmurHash3_x64_128 low 64). Weapon, timecycle, postfx, camera-type and control hashes are **joaat32** [3P-VISE, larp].
- **Out-vectors** (`Vector3*`) need 16-byte-aligned buffers [3P-VISE].
- On larp, the pad/control natives do not see keyboard keys. Use the platform's key API [3P-larp native-mods.md]. See platform-singleplayer.md.

Coverage: **41 MAP** (14 with ABI changes) + **7 ALT** + **8 WORK** = 56. **None is a hard blocker.** Two WORK rows are the weakest substitutes:
- **DRAW_SPOT_LIGHT:** cone light quality.
- **GET_VEHICLE_NUMBER_PLATE_TEXT:** plate readout.

## 1. Camera (camera.lua)
| FiveM | VI native | Hash | Status | Notes |
|---|---|---|---|---|
| CreateCam | `CREATE_CAMERA` | `0x15B993B9A8320786` | ALT | `(u32 joaat("DEFAULT_SCRIPTED_CAMERA"), BOOL) -> i32`. String `CREATE_CAM` was removed [3P-VISE cam-hud-streaming]. |
| SetCamCoord | `SET_CAM_COORD` | `0x611B6219061182BE` | MAP ABI | + trailing BOOL dirty flag (default false; it must be passed) [3P-VISE] |
| SetCamRot | `SET_CAM_ROT` | `0xF52878E69C20597E` | MAP ABI | radians, order 2, + trailing BOOL [3P-VISE] |
| SetCamFov | `SET_CAM_FOV` | `0x77262BD6D89991A6` | MAP | degrees. Sub-1° untested [?] |
| SetCamActive | `SET_CAM_ACTIVE` | `0x9EC7FF3778D6A435` | MAP | |
| RenderScriptCams | `RENDER_SCRIPT_CAMS` | `0x1B6BD1B0CCD7EE98` | MAP | 6 args |
| DestroyCam | `DESTROY_CAM` | `0x2802AEBAB1981F49` | MAP | `(i32, BOOL)` |
| SetCamAffectsAiming | none | n/a | WORK | Not needed in a heli. Block the attack/aim controls while the cam is open. |
| GetOffsetFromEntityInWorldCoords | `GET_OFFSET_FROM_ENTITY_IN_WORLD_COORDS` | `0x4F1ED7B7E7660CD7` | MAP ABI | 16-byte entity. `ATTACH_CAM_TO_ENTITY` 0x904F5A6D023F2080 is the better option. |

## 2. Vision (vision.lua)
| FiveM | VI | Hash | Status | Notes |
|---|---|---|---|---|
| SetNightvision | `SET_NIGHTVISION` | `0x2F40D851A5AE175E` | MAP (weak) | The native exists, but ViceHook reports its effect is missing from 1.0.2.1 data. **Use timecycle `EquipmentNightVision`** via `SET_TIMECYCLE_MODIFIER` 0xDF6B189FEBC2F881 (vision-modes.md). |
| SetSeethrough | `_SET_SEETHROUGH` (`_SET_THERMAL_VISION_ACTIVE`) | `0xC9A1158E603136A2` | MAP | Works per ViceHook [3P-VH] |

## 3. Spotlight (spotlight.lua)
| FiveM | VI | Hash | Status | Notes |
|---|---|---|---|---|
| DrawSpotLight | none (no name, no V-hash/jhash match anywhere) | n/a | WORK | Use one of: **(a)** `DRAW_LIGHT_WITH_RANGE` 0xF206D80B2D261FB3 at the aim point; **(b)** the real searchlight gadget `SET_VEHICLE_SEARCHLIGHT` 0x656F4E4D7BF52DB0 (`h,b,b,b`) + aim via `_SET_VEHICLE_WEAPON_AIM_AT_COORD` 0xA7EA74E43F9AD851 [?]; **(c)** managed spot light pool [?]. See spotlight.md. |
| Entity(veh).state (state bag) | n/a | n/a | platform | FasterMP has state bags. SP doesn't need sync. sixm.win has no client. |
| GetGamePool('CVehicle') | n/a (FiveM runtime) | n/a | platform | Use `GET_PED_NEARBY_VEHICLES` 0x05DEF27D30079634 / `GET_CLOSEST_VEHICLE` 0xC9BAE7E4AD0BA2FC, or FasterMP's prelude `GetGamePool` (within 424 m) [3P FasterMP prelude.luau]. |

## 4. Lock-on, LRF, ray-casts (lockon.lua)
| FiveM | VI | Hash | Status | Notes |
|---|---|---|---|---|
| StartExpensiveSynchronousShapeTestLosProbe | same | `0x5CE1AA79C886F927` | MAP ABI | larp catalog `v v i v i q`: (from, to, flags, entity16, int) -> handle [3P-larp] |
| GetShapeTestResult | same | `0xAEF704E212175383` | MAP ABI | Aligned outs. Status 2 = ready [3P-VISE] |
| GetEntityCoords / GetEntityModel / GetEntitySpeed | same | `0x6C660BB25792A0F9` / `0x6DEF2C9A2589560C` / `0x5ACC207E04945AEF` | MAP (model is 64-bit) | |
| IsEntityAPed / IsEntityAVehicle / IsEntityDead | same | `0xD225B15A307E896E` / `0xA03313B33C26950B` / `0x18AFB44582A4E077` | MAP | |
| GetDisplayNameFromVehicleModel | same | `0x18E48FD30685E9FA` | MAP ABI | 64-bit model |
| GetLabelText | none | n/a | WORK | Candidates: `_CREATE_LOCALIZED_TEXT` 0x2383CE86E9D52467 (returns a text object, not a string [?]) or `GET_MAKE_NAME_FROM_VEHICLE_MODEL` 0x0ED48AFE8A2DE9E3. **Recommended:** ship a model→name table from the DurtyFree vehicles.json. |
| GetVehicleNumberPlateText | none (**removed in 1.0.2.1**) | n/a | WORK | VISE: the plate text lives in `CPlateData` (≤ 8 glyph-encoded chars, `CVehicleModComponent + 0x508`), readable only by memory from a native plugin [3P-VISE vehicle-paints]. Otherwise show "—" or a pseudo plate. |
| IsPedMale | same | `0x8B7745B99260A055` | MAP | |
| GetVehiclePedIsIn | `GET_VEHICLE_PED_IS_IN` (openrage label: `GET_VEHICLE_PED_IS_USING`) | `0xE5D157829F6B52FE` | ALT (name dispute) | `h,b->h`. VISE names it _IS_IN, openrage _IS_USING. Same hash, 5,404 calls. |
| IsPedInAnyVehicle | same | `0xE2DA35F466854298` | MAP | |
| TriggerEvent (`flir:lock`) | n/a | n/a | platform | |

## 5. Telemetry, streets (telemetry.lua, streets.lua, street_labels.lua)
| FiveM | VI | Hash | Status | Notes |
|---|---|---|---|---|
| GetEntityHeading | same | `0x91D0AAF83DCF226A` | MAP ABI | radians |
| GetEntityVelocity | same | `0x27306B56B7FA2D4E` | MAP | |
| GetGroundZFor_3dCoord | `GET_GROUND_Z_AND_NORMAL_FOR_3D_COORD` | `0x9CE61954D5D63565` | ALT | V's native is absent. This is VISE's documented replacement; `_GET_GROUND_Z_AND_MATERIAL_FOR_3D_COORD` 0x004F7197441A49C1 also works [3P-VISE world-systems.json]. |
| GetLocalTime | `GET_POSIX_TIME` | `0x587B1BAA6FCC752B` | ALT | `GET_LOCAL_TIME`/`GET_UTC_TIME` were removed [3P-VISE weather-time]. `_GET_POSIX_TIME_MS` 0x92024E199580110E, or the OS clock in a plugin. |
| GetStreetNameAtCoord | `GET_STREET_NAME_AT_COORD` | `0x4B3E1B3FD14BEF8D` | MAP ABI | `(v3, Hash*, Hash*)`, aligned outs |
| GetStreetNameFromHashKey | none | n/a | WORK | Lookup table `data/street_names.*` (393 streets) generated from docs/map. FasterMP: `map.location()`. |
| GetClosestVehicleNodeWithHeading | same | `0x34DBCCABDC3002B3` | MAP ABI | aligned outs, heading in radians |
| World3dToScreen2d | `GET_SCREEN_COORD_FROM_WORLD_COORD` | `0x3374F13934AF2850` | MAP | Alt: `GET_HUD_SCREEN_POSITION_FROM_WORLD_POSITION` 0x710EF4BD4C637E9D |
| GetGameTimer | same | `0x582C0998B0981713` | MAP | |

## 6. Main loop, HUD, input (main.lua)
| FiveM | VI | Hash | Status | Notes |
|---|---|---|---|---|
| PlayerPedId | same | `0x6471F11FF69D8A77` | MAP | |
| GetPedInVehicleSeat | same | `0x8F49AC9944BF22DD` | MAP | |
| GetVehicleClass (15/16) | same | `0xB9A1D69F41F0839E` | MAP (semantics?) | Class numbering is not verified for VI. **Use `IS_THIS_MODEL_A_HELI` 0xB9874E62FB539C94** (larp-tested live) [3P-larp TESTED]. |
| GetHashKey | same | `0x36D40BF6D8EA1B16` | MAP (semantics!) | Returns joaat32. **Vehicle models need 64-bit MM3 keys:** precompute them (polmav = `0x58fc7079f9a30aba` [3P florinida]) or compute MM3 in the plugin. |
| IsEntityDead | same | (see §4) | MAP | |
| HideHudComponentThisFrame | none | n/a | WORK | VI has no HUD-component API (sweep: 0). The VI HUD auto-hides after ~11 s [3P FasterMP `hud.visible`]. Hide the minimap with `_SET_SHOW_MINIMAP_OVERRIDE` 0xA1EA197B49682366 [3P-VISE]. |
| DisplayRadar | `_SET_SHOW_MINIMAP_OVERRIDE` | `0xA1EA197B49682366` | ALT | `DISPLAY_RADAR`/`DISPLAY_HUD` are absent [3P-VISE] |
| IsRadarHidden | none | n/a | WORK | Track the state in the script |
| DisableControlAction | same | `0xF863094301664992` | MAP ABI | **joaat32 action hashes**, e.g. INPUT_VEH_MOVE_UD 0x8A81C00C [3P lightbar] |
| GetControlNormal | same | `0xACD84A9C13C36472` | MAP ABI | joaat32 action |
| GetDisabledControlNormal | `GET_CONTROL_UNBOUND_NORMAL` / `GET_CONTROL_NORMAL` | `0x13ADF63AA47B2F63` / `0xACD84A9C13C36472` | ALT | There are no `*_DISABLED_*` variants in VI. **Mouse look:** use the platform's raw mouse delta (VISE input / ViceHook `getPadState` / WinAPI), because control natives miss the keyboard and mouse on larp. |
| IsControlJustPressed | same | `0xE224B6D0A7FBE8EF` | MAP ABI | |
| IsDisabledControlJustPressed | `IS_CONTROL_JUST_PRESSED` | `0xE224B6D0A7FBE8EF` | ALT | Same caveat as above |
| RegisterKeyMapping / RegisterCommand | n/a | n/a | platform | VISE `vise.input`, ViceHook `keyboardHandlerRegister`, FasterMP's own `RegisterKeyMapping` |

## 7. Autopilot (autopilot.lua)
| FiveM | VI | Hash | Status | Notes |
|---|---|---|---|---|
| TaskHeliMission | same | `0x785D414B252FD61E` | MAP ABI | **21 cells: two extra trailing vectors** (pass 0). Mission 4 (go to) was checked in game [3P-VH DRIVING.md]. The orbit and cruise logic port as they are. |
| TaskHeliLand | none | n/a | WORK | Options: `TASK_HELI_MISSION` with V's land mission types (19/20) [?]; `_TASK_HELI_GO_TO_COORD` 0x7A6DF518FE8F00DA; or DW-Helicam's existing "force finish" scripted descent (SetEntityVelocity), which already works without TaskHeliLand. |
| BringVehicleToHalt | same | `0x61CD95DFD9F4170F` | MAP | |
| ClearPedTasks | same | `0xE9500D321E10C3ED` | MAP ABI | `(Ped, BOOL, BOOL)` |
| GetEntitySpeed / IsEntityInAir / DoesEntityExist | same | `0x5ACC207E04945AEF` / `0xB68DFF497791C813` / `0xD1F0E9882BD42914` | MAP | |
| GetWaterHeight | same | `0xD77EC09603574DC0` | MAP | |
| SetEntityCoords / SetEntityVelocity | same | `0xF9F5FD94F97BC258` / `0x91692E90E3664484` | MAP | |
| (new, useful) | `_SET_HELI_DESIRED_HEADING`, `_SET_HELI_AVOIDANCE_ENABLED`, `_SET_HELI_WAYPOINT_SPEED_MULTIPLIER` | `0xE94D8ED728CDA515`, `0x214452E3787C9FCD`, `0x004EEA922F2370BD` | n/a | "matchCameraHeading" and terrain avoidance [3P-or] |

## 8. FiveM runtime APIs (not game natives)
| API | larp/VODKA + VISE (Luau) | ViceHook (C++) | FasterMP resource | sixm.win |
|---|---|---|---|---|
| CreateThread / Wait | `vise.on_tick` + coroutine helpers | `scriptRegister` + `scriptWait` | same (FiveM compat) | server only |
| AddEventHandler / TriggerEvent | `vise.events` | own dispatcher | same | `msix.on/emit` (server) |
| RegisterCommand | VISE console command API | n/a | same | `msix.commands.register` |
| RegisterKeyMapping | `vise.input.just_pressed(vk)` | `keyboardHandlerRegister` | **same** (keyboard) | interface `hotkey` F2–F12 only |
| SendNUIMessage | **no HTML**: VISE `register_hud`/canvas/ImGui | **no HTML**: `drawRect`/`drawText`/`drawImage` | **same (WebView2 NUI)** | `msix.ui.emit` to an HTML interface, fed by the server |
| GetCurrentResourceName / GetResourceState | n/a (plugin name) | n/a | same | `msix.resources` |
| Entity().state | not needed (SP) | not needed | **state bags for shared cars** | n/a |
| GetGamePool | `GET_PED_NEARBY_VEHICLES` etc. | same | prelude `GetGamePool` | n/a |

---

## Search log

The sweep ran on **2026-12-20**. Every FLIR native was looked up in four ways in each source:
1. its SNAKE_CASE GTA V name (word-boundary regex);
2. its **GTA V 64-bit hash** and **GTA V jhash**, both from alloc8or/gta5-nativedb-data natives.json, downloaded as data;
3. the VI hash found by `native_lookup.py`;
4. 29 keywords, counted as case-insensitive substrings.

The scripts are `scripts/native_lookup.py` and `scripts/native_sweep.py`; the config is `scripts/sweep_config.example.json`. The raw results are `data/sweep_natives.tsv` (per source × native) and `data/sweep_keywords.tsv`, and the samples are in scratch `helicam_sweep_out/sweep_samples.txt`.

### A. Native DBs
| Source | Files | Keyword hits (selected) | Key results |
|---|---|---|---|
| openrage `natives-gta6-merged.json` | 1 | SEARCHLIGHT 8, SPOT_LIGHT 8, DRAW_LIGHT 1, _LIGHT_ 81, HELI 83, CAMERA 144, CAM_ 176, NIGHTVISION 10, SEETHROUGH 6, THERMAL 0, TIMECYCLE 12, POSTFX 102, SHAPE_TEST 15, STREET 8, ZONE 93, HUD_ 82, TASK_HELI 13 | The base of every VI hash in this doc. Searchlight trio, DRAW_LIGHT_WITH_RANGE, managed-light pool (est names), `_SET_VEHICLE_WEAPON_AIM_AT_COORD`, the misnomer `_UPDATE_SCRIPTED_SPOT_LIGHT` = prefetch frustum. Exact-name hits for the 41 MAP natives. |
| openrage `natives-gta6-labels.tsv` | 1 | SPOT_LIGHT 4, _LIGHT_ 28, CAMERA 29, HUD_ 46 | Same names, no new ones |
| openrage `handlers.tsv` | 1 | CAMERA 68, CAM_ 43, DRAW_LIGHT 1, SHAPETEST 6 | Call counts: SET_VEHICLE_SEARCHLIGHT 110 calls in 29 scripts; SET_NIGHTVISION 1; _SET_SEETHROUGH 1; DRAW_LIGHT_WITH_RANGE 7 |
| openrage `names-native-hash-slots.tsv` | 1 | CONTROL 9 | Control natives take Hash (joaat32) actions |
| OnlyMoisties `natives.json` / `.h` / `.tsv` | 3 | CAMERA 1–2, VEHICLE_ ≤ 25, others 0 | Small subset. No searchlight, vision or street natives beyond openrage's. |
| NotHGM `data/natives/natives.tsv` | 1 | SEARCHLIGHT 3, SPOT_LIGHT 3, DRAW_LIGHT 1, HELI 15, CAMERA 116, NIGHTVISION 2, SEETHROUGH 2, STREET 1 | Same set (mirrors OnlyMoisties + openrage) |
| NotHGM `data/community/hashes_*.tsv` (85 MB, 16 files) | 16 | SEARCHLIGHT 109, SPOTLIGHT 544, … | **String-hash preimages, not natives.** Its GTA V name / V-hash hits (e.g. `DRAW_SPOT_LIGHT`, `xD0F64B265C8C8B33`) are joaat entries of GTA V native names from the "tarekmania" list. They do **not** show the native exists in VI. |
| FasterMP `crates/larp-mod-api/natives/catalog.tsv` + `ours.json` + TESTED.md (larp's own handler dump, 6,817 natives, 68 stubs) | in FasterMP row | n/a | Every MAP hash above is a `real` handler (not a stub). It gives arg-cell shapes, e.g. TASK_HELI_MISSION has 14 slots/21 cells. The managed-light setters sit in the PLAYER block. IS_THIS_MODEL_A_HELI and GET_FINAL_RENDERED_CAM_ROT were tested live. |
| ViceHook `data/natives-1794606036.json` | in vicehook row | DRAW_LIGHT 18 | Confirms DRAW_LIGHT_WITH_RANGE `(v3,i,i,i,f,f)`, TASK_HELI_MISSION 21 args, GET_HUD_SCREEN_POSITION… |

**Per-native checks for the 8 WORK + 7 ALT rows**: name, V-hash and V-jhash hits across all VI DBs (excluding NotHGM community string hashes):

| GTA V native | V hash | Name hits in VI DBs | V-hash / jhash hits | Mod-source name hits | Verdict |
|---|---|---|---|---|---|
| DRAW_SPOT_LIGHT | 0xD0F64B265C8C8B33 | 0 | 0 / 0 | 0 | absent |
| HIDE_HUD_COMPONENT_THIS_FRAME | 0x6806C51AD12B83B8 | 0 | 0 / 0 | 0 | absent |
| GET_STREET_NAME_FROM_HASH_KEY | 0xD0EF8A959B8A4CB9 | 0 | 0 / 0 | 0 | absent |
| SET_CAM_AFFECTS_AIMING | 0x8C1DC7770C51DC8D | 0 | 0 / 0 | 0 | absent |
| IS_RADAR_HIDDEN | 0x157F93B036700462 | 0 | 0 / 0 | 0 | absent |
| GET_LABEL_TEXT | (FiveM alias of `_GET_LABEL_TEXT`) | 0 | n/a | 0 | absent |
| GET_VEHICLE_NUMBER_PLATE_TEXT | 0x7CE1CCB9B293020E | 0 | 0 / 0 | VISE 5: "REMOVED from 1.0.2.1" | absent (removed) |
| TASK_HELI_LAND | (FiveM-era name) | 0 | n/a | 0 | absent |
| CREATE_CAM | 0xC3981DCE61D9E13F | 0 | 0 / 0 | VISE 17, ViceCam 5, gta6master 1: "removed → CREATE_CAMERA" | ALT |
| DISPLAY_RADAR | 0xA0EBB943C300E693 | 0 | 0 / 0 | VISE 12: "absent → _SET_SHOW_MINIMAP_OVERRIDE" | ALT |
| GET_GROUND_Z_FOR_3D_COORD | 0xC906A7DAB05C8D2B | 0 | 0 / 0 | VISE 4: replacement table | ALT |
| GET_LOCAL_TIME | 0x50C7A99057A69748 | 0 | 0 / 0 | VISE: "removed"; FasterMP prelude shim | ALT |
| GET_VEHICLE_PED_IS_IN | 0x9A9112A0FE9A4713 | 0 in openrage (labelled _IS_USING) | 0 / 0 | VISE/ViceHook/FasterMP: = 0xE5D157829F6B52FE | ALT |
| GET_DISABLED_CONTROL_NORMAL | 0x11E65974A982637C | 0 | 0 / 0 | 0 | ALT (no disabled variants) |
| IS_DISABLED_CONTROL_JUST_PRESSED | 0x91AEF906BCA88877 | 0 | 0 / 0 | 0 | ALT |

The VI hashes of the 41 MAP natives were also found in 7–13 mod sources each (`data/sweep_natives.tsv`, column `vi_hash_hits`), e.g.:
- SET_CAM_ROT: 56 hits in 8 sources
- GET_STREET_NAME_AT_COORD: 55 hits in 9
- SET_NIGHTVISION: 76 hash hits (VISE, ViceCam)
- _SET_SEETHROUGH: 76 hash hits

**No GTA V 64-bit hash or jhash of any FLIR native appears in any VI DB.** VI rehashed every native, so V hashes can't be reused.

### B. q8j-dev/gta-6-decompile
- `tools/symbols/{rtti_classes,functions,places}.tsv`:
  - searchlight 0, spotlight 0, vision 0, thermal 0
  - light 2 (`vfx/pedFpsLight.c`, `vfx_lightningStrike`)
  - heli 1: `vehicles_141acd010.c`, whose dispatch-name switch returns **"VCPD Helicopter"** vs "Dispatch"
  - camera 6,822 (path tags only)
- `src/americas/src/sub_story/game/{camera,vfx}` (4,924 + 1,891 + 3,060 + 1,182 files): `grep -l -iE 'Heli|Searchlight|Spotlight'` returned **0 files**. The decompile is address-named C with few strings.
- The full-tree grep (413,100 files) had not finished when this doc was written, so coverage is limited to the symbol tables and the camera/vfx directories.

### C. Mod sources (word/keyword grep, files counted ≤ 15 MB)
| Source (files) | SEARCHLIGHT | SPOTLIGHT | DRAW_LIGHT | NIGHTVISION | SEETHROUGH | THERMAL | TASK_HELI | Key results |
|---|---|---|---|---|---|---|---|---|
| VISE (971) | 50 | 0 | 7 | 69 | 12 | 73 | 49 | SET_VEHICLE_SEARCHLIGHT `h,b,b,b` confirmed. NV/thermal stack hashes. CREATE_CAMERA joaat. Removed-native lists (plate text, DISPLAY_RADAR, GET_LOCAL_TIME, GET_GROUND_Z…). `vise-menu` sandbox uses DRAW_LIGHT_WITH_RANGE. |
| ViceHook (748) | 1 | 1 | 18 | 36 | 25 | 67 | 39 | **NV native effect missing in data → EquipmentNightVision timecycle**; thermal = 0xC9A1158E603136A2. TASK_HELI_MISSION 21 cells, mission 4 tested. `veh_proxy_searchlight` model key 0xF2B6D0CBE6B1E19B. |
| Kerosene (362) | 11 | 21 | 3 | 2 | 1 | 1 | 5 | **Searchlight part slot `A3F3538A`** and 5 searchlight parts. Roof/truck "spotlights" parts. DRAW_LIGHT_WITH_RANGE intensity scale (12 invisible … 1000 floods). |
| menyoo-dx12 (113) | 0 | 2 | 0 | 62 | 0 | 201 | 0 | `CVehicleLightComp::BuildDeferredLight` 0x04db5e10, light record layout (+0x84 type 2 = spot, +0x60/+0x64 cone). Engine NV/thermal fx functions. HLSL Ironbow FLIR palette. |
| gta6master-vodka (106) | 0 | 0 | 0 | 2 | 0 | 4 | 0 | `cam.thermal` registered but not implemented |
| keiranross/lightbar (2) | 0 | 0 | 0 | 0 | 0 | 0 | 0 | joaat32 control hashes (INPUT_VEH_HORN 0x63A0D258, INPUT_VEH_MOVE_UD 0x8A81C00C), GET_VEHICLE_PED_IS_USING |
| vicenativeels (9) | 0 | 0 | 1 | 1 | 1 | 0 | 2 | ViceHook SDK headers (drawRect/drawText/drawImage, keyboardHandlerRegister) |
| simplecameraVI (55) | 0 | 4 | 1 | 1 | 1 | 0 | 2 | Scripted free cam, VI rotation and FOV |
| ViceCam (44) | 3 | 0 | 1 | 8 | 1 | 5 | 3 | `rage_cam_session.cpp` cam lifecycle. CREATE_CAM→CREATE_CAMERA note. |
| NativeFirstPerson (18) | 0 | 0 | 0 | 0 | 0 | 0 | 0 | FOV and bone-attached camera (FOV 208 hits) |
| florinida-fr (223) | 6 | 2 | 0 | 0 | 0 | 0 | 0 | **Air support heli: polmav 64-bit key, DRAW_LIGHT_WITH_RANGE fake spotlight, TASK_HELI_CHASE, CREATE_CAMERA(joaat)**. Police vehicle-part pairs. |
| VIbrant (43) | 0 | 0 | 0 | 0 | 0 | 0 | 0 | DRAW_LIGHT_WITH_RANGE + _SET_LIGHTS_INTENSITY_FOR_ENTITY (hash only) |
| GrandTheftMenu (48) | 0 | 1 | 0 | 9 | 0 | 0 | 0 | helicopter spawn list. NV toggle via timecycle |
| IkBrian VI-Trainer (20) | 0 | 0 | 0 | 0 | 0 | 0 | 0 | n/a |
| FasterMP / ex-SixM (1,188) | 0 | 0 | 14 | 0 | 0 | 0 | 20 | `light.set` (DRAW_LIGHT_WITH_RANGE), `camera.set` (FOV ≥ 5), `map.location`, `screen.effect`/`filter` allow-lists, larp native catalog, "control natives don't see keys" |
| PlaySixM launcher (16) | 0 | 0 | 0 | 0 | 0 | 0 | 0 | launcher only |
| sixm.win llms-full.txt (1) | 0 | 0 | 0 | 0 | 0 | 0 | 0 | "Client-side scripts … Not yet" |
| bcortezf VI-MP (922) | 0 | 0 | 3 | 7 | 7 | 0 | 6 | CFX-style schema. Nothing new for lights. |
| xel framework (407) | 0 | 1 | 0 | 0 | 0 | 0 | 0 | n/a |

**Sources that could not be checked:**
- `modpapi/scripthook-vi`, `CodingRule/SixM` and `WorldSmithVI/WorldSmithTrainerVI` all returned **404** on clone, even though PortWatch lists them.
- FLIR natives found in "ScriptHook-VI" therefore rest on ViceHook and VISE, which expose the same native table.

### D. PortWatch API (267 mods, `mods.json` pulled 2026-12-20)
| Query | Hits | Relevant mods |
|---|---|---|
| heli / helicopter | 0 / 2 | ItsMK1/florinida-fr (air support), APOTHEKKER/GrandTheftMenu (spawn) |
| spotlight / searchlight | 1 / 0 | florinida-fr |
| police | 32 | florinida-fr, IkBrian/VI-CopBlips, keiranross/lightbar, … |
| drone | 4 | bwcon/vice-city-fpv, 0x-denzel/LeonidaFPV (scripted drone cams) |
| camera | 32 | crxhvrd/simplecameraVI, PEVsufferer/ViceCam, 0xAuro/NativeFirstPerson, … |
| flir / thermal | 0 / 0 | n/a |
| night vision | 1 | YeokiNoewChi/larp-bot |
| overlay | 23 | VISE, ViceHook, menyoo-dx12 overlays |
| sixm / fastermp | 6 / 2 | PlaySixM/launcher, traidy2222/FasterMP, CodingRule/SixM (404), bcortezf/VI-MP |

**No existing VI helicam, FLIR or heli-turret mod was found.** DW-Helicam VI would be the first.
