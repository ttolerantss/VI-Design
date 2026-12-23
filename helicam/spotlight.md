# Helicopter spotlight in GTA VI

Target build: Xbox Series `game_scarlett_master.exe` 1.0.2.1 (PE timestamp 0x6AF783D4), run on PC under larp / VODKA.

Evidence tags:
- **[C]** confirmed from game data or the exe
- **[3P]** from a third-party repo or DB (the source is named)
- **[I]** inferred
- **[?]** unknown or untested

## TL;DR

GTA VI has three ways to light the ground from a helicopter. Only the first is the game's own heli searchlight.

| # | Mechanism | What it is | Scriptable aim? | Who uses it |
|---|---|---|---|---|
| 1 | **Vehicle searchlight gadget**: `SET_VEHICLE_SEARCHLIGHT` | A physical searchlight part (fragment + bones) bolted to the heli. The game aims and lights it as a vehicle "gadget" with its own light. | Indirect only: AI or task targeting, or the mounted-weapon target natives [I] | Story/AI police helis, 110 script calls [3P openrage] |
| 2 | **`DRAW_LIGHT_WITH_RANGE`**, drawn every frame | Point light (omni) at a position. No cone. | Full: you choose the position each frame | ItsMK1/florinida-fr AI air support; FasterMP `light.set` |
| 3 | **Script/photo-mode "managed light" pool** (`_ADD_LIGHT_SAMPLE` + `_SET_LIGHT_*` estimates) | Real spot or area lights with direction, cone angles, falloff and shadows. Photo mode and gamemodes place them; gamemodes caps them at 5. | Full in theory: position, direction, cone | Photo mode, `gamemodes` script [3P openrage exe-behaviour] **[?] untested in world space** |

**Recommendation for DW-Helicam VI:**
1. When the heli has a searchlight, use #1 for "the light is on" (other players and AI see the real part light up).
2. Use #2 as a ground "pool" at the aim point. This is the proven method; two mods already ship it.
3. Prototype #3 as the real cone. Ship it only once it is confirmed in game.

GTA V's `DRAW_SPOT_LIGHT` (FiveM `DrawSpotLight`) has **no VI equivalent** under any name or hash in any source checked (see the native-mapping.md search log).

## 1. Vehicle searchlight gadget (the game's own)

### Natives
| Native | Hash | Signature (VI) | Notes |
|---|---|---|---|
| `VEHICLE::SET_VEHICLE_SEARCHLIGHT` | `0x656F4E4D7BF52DB0` | `(Vehicle veh, BOOL on, BOOL p2, BOOL p3)` | rva 0x04A944E0, 110 calls in 29 scripts [3P openrage handlers.tsv]. GTA V had `(veh, toggle, canBeUsedByAI)`; VI adds a third BOOL [3P VISE ragetools diff]. The 5 arg cells include the 16-byte entity handle. |
| `VEHICLE::IS_VEHICLE_SEARCHLIGHT_ON` | `0x75184D8663916D1F` | `(Vehicle) -> BOOL` | 3 calls |
| `VEHICLE::_DOES_VEHICLE_HAVE_A_SEARCHLIGHT` | `0xE92BFD6718D9FDC2` | `(Vehicle) -> BOOL` | 1 call. Scripts check this before calling `SET_VEHICLE_SEARCHLIGHT(veh,1,1,0)`. |

**Exe behaviour** [3P openrage merged.json evidence, exe-ghidra]:
- `SET_VEHICLE_SEARCHLIGHT` looks up vehicle component `0x30031`, the vehicle *gadget list*. It is the same component the forklift, handler-frame, digger-arm and rappel natives use.
- For each gadget of kind 1 (searchlight) it toggles the gadget entity's component slot `0x1c`.
- The reason code is 3 when the vehicle is the player's, and 5 otherwise.
- `p2` is written to gadget `+0xe5` and `p3` to gadget `+0xe6`. Meaning [?]: from GTA V's `canBeUsedByAI`, `p2` is probably "AI may aim it" [I].

The searchlight is therefore a gadget entity attached to the vehicle, not a light flag on the vehicle itself [I, from the code path].

### Game data [3P DurtyFree gta-vi-data-dumps, cross-checked against the archive listing]
- **Weapon** `vehicle_weapon_searchlight` (joaat `0xCDAC517D`):
  - WeaponRangeInVehicle 150
  - WeaponRange 50
  - LightRadiusMult 1.0
  - VehicleAttackAngle 25
  - CameraFov 35

  As in GTA V, the searchlight is modelled as a *vehicle weapon*, so a seat that "aims" the searchlight weapon aims the light [I, GTA V precedent + data].
- **Bones:** `VEH_SEARCHLIGHT_BASE` / `VEH_SEARCHLIGHT_BARREL` (eHierarchyId 213/214 and 241/242).
- **Fragments:**
  - `cmn_searchlight_heli_01`, `cmn_searchlight_heli_02`
  - `cmn_searchlight_drone_01`
  - `cmn_police_searchlight_01/02`
  - `cmn_searchlight_boat_01a/b/c`
  - `searchlightbase_mod1`, `searchlight_mount`
  - `*_pol_searchlight_01_mount`, `*_pol_spotlight_mount`
  - `cmn_lights_roof_spotlight_*`, `cmn_lights_truckbed_spotlight_*`
  - drawable `veh_proxy_searchlight`
- **Scenario flag:** `UseSearchlight` (AI scenario points can use searchlights).
- **Vehicle part catalogue:** the searchlight is an installable vehicle part.
  - Kerosene `data/vehicle_parts.txt` lists slot `S|A3F3538A|Lights|Searchlight` with these parts [3P Kerosene]:
    - `4B4B5159` Searchlight Heli 1
    - `554FE566` Searchlight Heli 2
    - `F098A698` Searchlight Drone 1
    - `F0FD9898` Searchlight 1
    - `F834A706` Searchlight 2
  - ItsMK1/florinida-fr fits the pair `{0xa3f3538a, 0x454727a6}` as one of its police "dashcam, scanner and searchlight" parts. Kerosene's slot list identifies `0xA3F3538A` as the searchlight slot, so this resolves which florinida pair is the searchlight [3P].
  - **A heli without the part probably makes `_DOES_VEHICLE_HAVE_A_SEARCHLIGHT` return false. Fit it first** with the part-fitting path that florinida, Kerosene and FasterMP's `car.fit` use [I].
- `exe_strings.txt` has no "searchlight" string [C, grep -i returned nothing]. `visualsettings.dat` has no searchlight keys; it has only `lights.volume.phasefunction.spot` anisotropy 0.65 / minimum 0.3, which affects the volumetric look of every spot light [C].

### Aiming the gadget [I/?]
There is no `SET_VEHICLE_SEARCHLIGHT_TARGET`-style native. These are the candidates, all **untested** for the searchlight:

| Native | Hash | Signature | Why it might work |
|---|---|---|---|
| `_SET_VEHICLE_WEAPON_AIM_AT_COORD` | `0xA7EA74E43F9AD851` | `(Vehicle, int seat?, Hash weapon, Vector3, BOOL, BOOL, BOOL)` | 24 calls. Takes a weapon hash, so pass `vehicle_weapon_searchlight` 0xCDAC517D. **Best candidate.** |
| `SET_MOUNTED_WEAPON_TARGET` | `0xD392D44633276DE6` | `(Ped shooter, Ped target, Vehicle targetVeh, Vector3)` | 47 calls. GTA V used it for turret aim. |
| `TASK_VEHICLE_AIM_AT_COORD` / `TASK_VEHICLE_AIM_AT_PED` | `0x07BB43F0BB83E161` / `0xD4F74F681BE77AA6` | `(Ped, Vector3)` / `(Ped, Ped)` | AI copilot aims. Needs an AI ped in the searchlight seat. |
| `SET_CURRENT_PED_VEHICLE_WEAPON` | `0x3D3C62558A3AA67C` | `(Ped, Hash) -> BOOL` | Selects the searchlight "weapon" for a seat |

So the "real" light can be made to follow the FLIR aim point by putting an AI or the player in the searchlight seat and aiming its weapon each tick. **This needs an in-game test** (porting-plan.md step S3).

## 2. `DRAW_LIGHT_WITH_RANGE` (proven fallback)

| Native | Hash | Signature |
|---|---|---|
| `GRAPHICS::DRAW_LIGHT_WITH_RANGE` | `0xF206D80B2D261FB3` | `(Vector3 pos, int r, int g, int b, float range, float intensity)`, rva 0x03C07A90, 7 calls in 5 scripts [3P openrage, named] |
| `_SET_LIGHTS_INTENSITY_FOR_ENTITY` (est) | `0x53A80D1BF83F0785` | used by VIbrant [3P] |

Shipping users:
- **ItsMK1/florinida-fr, air support:** the polmav AI heli (model key `0x58fc7079f9a30aba`) "spotlights" its target by calling `DRAW_LIGHT_WITH_RANGE(target + (0,0,1), 245,246,255, range 9, intensity 7)` every frame while it has line of sight [3P].
- **FasterMP `light.set`:** a resource-kept light drawn every frame with `DRAW_LIGHT_WITH_RANGE`. Range is at most 50 and intensity at most 20. It can be bound to a shared car's offset or bone [3P FasterMP docs/modding/reference.md].

**Intensity scale is disputed:**
- Kerosene's live notes say that, drawn every frame, intensity 12 "is invisible", about 100 is dim, 250 is good and 1000 floods the area [3P Kerosene research/sandbox/NOTES.md].
- florinida uses 7, and FasterMP caps `light.set` at 20.

The scale probably depends on the time of day and exposure [I]. Calibrate in game at night before fixing the mapping below.

Porting DW-Helicam's `DrawSpotLight(origin, dir, …)`:
1. Ray-cast from the camera (the FLIR lock-on already computes the aim point).
2. Draw `DRAW_LIGHT_WITH_RANGE` at `aim + n·0.5` (n = surface normal, or +Z).
3. Map the radius to `range = clamp(spotRadius * 1.2, 3, 50)` and the brightness to `intensity = clamp(brightness * 1.75, 1, 20)` [I, tuning].
4. Optionally add a second, dimmer, wider light for falloff.

Limits: there is no beam in the air and no hard cone edge. The light spills omni-directionally onto walls next to the target.

## 3. Managed / photo-mode lights (true cone candidate) [?]

openrage's exe analysis describes a script light pool: 0x90-byte records at `DAT_14a02d000`, used by photo mode (`_GET_MANAGED_LIGHT_PRESET_*`) and the gamemodes script (limited to 5 lights). Record fields: type (1 = spot, 2/3 = area), position, direction, tangent, colour (0..1 floats), intensity, falloff (default 2.5), inner angle (+0x60, default 30°), outer angle (+0x64, default 60°), shadows, visible.

| Estimated name [3P openrage est, unnamed] | Hash |
|---|---|
| `_ACTIVATE_SCENE_LIGHT_SAMPLER` | `0x8A1A5522F534D835` |
| `_ADD_LIGHT_SAMPLE` → returns slot | `0x11368BCD95E31E73` |
| `_SET_POSITIONED_LIGHT_DEFINITION` | `0x0321DB0FF7E8A7FE` |
| `_SET_LIGHT_TYPE` (1 = spot) | `0x878AF648126F5AA0` |
| `_SET_LIGHT_POSITION` | `0x6DE1B7DFF88BCCBE` |
| `_SET_LIGHT_DIRECTION` | `0xC0BACCE30B51C3D2` |
| `_SET_LIGHT_TANGENT` | `0x36689205015F57C6` |
| `_SET_LIGHT_COLOUR` (vec 0..1) | `0x35C71FAC24C9D519` |
| `_SET_LIGHT_INTENSITY` | `0x30C8ED8D2018A988` |
| `_SET_LIGHT_FALLOFF` | `0x7EB0DE33FDE2E64E` |
| `_SET_LIGHT_SHADOWS_ENABLED` | `0xFD87F42BFDE69021` |
| `_SET_LIGHT_VISIBLE` | `0xE998671F8936516F` |
| inner / outer cone setters (labelled `_SET_SPOTTING_CONE_*`, but they write light-record +0x60/+0x64; radians) | `0x58ED5B3D7759DB80` / `0x7F915646B0FA53CA` |
| `_GET_SPOT_LIGHT_INNER_ANGLE` / `_OUTER_ANGLE` | `0x31E7474CF5A25DAC` / `0xFCF65A8A1F781AF0` |
| `_SET_CUSTOM_LIGHTS_ENABLED` | `0x6FA839AEDCE7E1F0` |
| `_DEACTIVATE_MOVABLE_LIGHTS` | `0x901C13EBF2873B42` |
| `_GET_MANAGED_LIGHT_COUNT` | `0x5C24185C34EB3087` |
| `_SET_POSITIONED_LIGHT_MIN/MAX_PITCH`, `_MIN/MAX_YAW` (est) | `0x83F2E001054E1B01` / `0x68AB1A770D784686`, `0xDCB62106D19F9F6E` / `0xBC6DD5B70B37AD93` |

**Cross-check** [3P FasterMP `crates/larp-mod-api/natives/catalog.tsv`, larp's own handler dump]: every setter above is a real handler (not a stub) in larp's **PLAYER** block. Each takes an int slot followed by a value:
- `i v` for position, direction, tangent and colour
- `i f` for intensity, falloff and the inner/outer cone
- `i i` for shadows and visible

`_ADD_LIGHT_SAMPLE` returns `q` (a 64-bit value). The two independent dumps agree on the argument shapes, so the "slot + setter" model is solid. What the natives are actually called is still an estimate.

**Engine light record (native-plugin route)** [3P menyoo-dx12 src/hook.rs]:
- menyoo hooks `CVehicleLightComp::BuildDeferredLight` (rva `0x04db5e10`) to rescale headlights.
- In the deferred light record, `+0x40` is range, `+0x44` is intensity and `+0x84` is the type (**2 = spot**). For spots, `+0x60` / `+0x64` hold the precomputed cone base radius and height.
- The searchlight gadget's light probably goes through the same builder [I]. A native plugin could hook it and scale the *real* searchlight's range, brightness and cone, which would give DW-Helicam's brightness and size keys on the genuine beam.
- This route is advanced, build-specific (RVAs change per game build) and SP-only.

Open questions [?]:
- Does the pool render outside photo mode and gamemodes?
- What is the range cap?
- Do the pitch/yaw clamps limit a downward heli beam?
- What does it cost per frame?

**Misnomer warning:** `_UPDATE_SCRIPTED_SPOT_LIGHT` 0xA199544B1C8095C8, `_IS_SCRIPTED_SPOT_LIGHT_VALID` 0x17DD3CABB194332B and `_REFRESH_SCRIPTED_SPOT_LIGHT` 0x2FAD4E388F044CC2 work on the handle that `_ADD_PREFETCH_FRUSTUM` 0x1901FB8088931194 (STREAMING) returns. They are **streaming frustums, not lights** [3P openrage evidence, re-read].

## AI vs player
- **AI:** scripts call `SET_VEHICLE_SEARCHLIGHT(heli, 1, 1, 0)`. The p2 "AI may use" flag is probably set [I]. Scenario points with `UseSearchlight` drive it on their own. The wanted-level heli is a `polmav` with dispatch name "VCPD Helicopter" (string in the exe function at 0x141ACD010, per the q8j-dev decompile) [3P].
- **Player:** the reason code is 3 when the vehicle is the player's [3P]. Whether a player seat gets a searchlight "weapon" to aim, as GTA V's Buzzard/Polmav passenger did, is [?]. The data has `vehicle_weapon_searchlight` with CameraFov 35, which hints at an aim camera [I].

## Sync (multiplayer)
- **DW-Helicam (V):** the state bag `Entity(heli).state.flirSpotlight` carries {on, dir, radius, brightness} at 10 Hz. Remote clients draw it.
- **FasterMP:** has entity state bags for shared cars and `light.set` with `{car, offset}`. The same model ports over: the publisher writes the aim point, and each client calls `light.set` or `DRAW_LIGHT_WITH_RANGE` locally.
- **sixm.win:** no client scripts, so nothing can draw a light (platform-sixm.md).
- If gadget #1 works, the game may sync it natively in larp/FasterMP shared cars [?].
