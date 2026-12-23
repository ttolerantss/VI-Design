# Vision modes: EO / HEAT (thermal) / NV

DW-Helicam (V) cycles three modes:

| Mode | V implementation |
|---|---|
| **EO** | `SetNightvision(false)` and `SetSeethrough(false)` |
| **HEAT** | `SetSeethrough(true)` |
| **NV** | `SetNightvision(true)` |

GTA VI has the same two switches and adds a timecycle and AnimPostFX layer. Tags: [C] game data, [3P] third party, [I] inferred, [?] unknown.

## 1. Direct equivalents (1:1)

| V native (FiveM) | VI native | Hash | VI signature | Evidence |
|---|---|---|---|---|
| `SetNightvision` | `GRAPHICS::SET_NIGHTVISION` | `0x2F40D851A5AE175E` | `(BOOL)`, rva 0x03C159B0 | [3P openrage named; VISE re-deep "live"; larp catalog real handler]. It starts and stops AnimPostFX stack **NightVision `0xBA6F5E18`** [3P VISE binary-verified]. |
| `SetSeethrough` | `GRAPHICS::_SET_SEETHROUGH` (VISE: `_SET_THERMAL_VISION_ACTIVE`) | `0xC9A1158E603136A2` | `(BOOL)`, rva 0x03C164E0 | [3P openrage; VISE "live"; larp catalog real]. It starts and force-finishes AnimPostFX stack **ThermalVision `0x26B87DAC`** [3P VISE]. |
| `GetUsingnightvision` | `GET_USINGNIGHTVISION` | `0x52ABE06D336CE110` | `() -> BOOL` | [3P] |
| `GetUsingseethrough` | `GET_USINGSEETHROUGH` | `0x0B15CA92A2856813` | `() -> BOOL` | [3P] |

Each switch has exactly one script call site in the shipped scripts (1 call per handlers.tsv), so the game uses them rarely. How faithful the thermal look is in VI (heat signatures on peds and engines, or just a grade) is **[?] until it is tested in game**.

**Field reports (these change the plan):**
- **Thermal works.** ViceHook's VICEMENU docs (live-tested on 1.0.2.1) describe thermal vision as "a native with no name in the native list, found as the setter of what GET_USINGSEETHROUGH reads". That is `0xC9A1158E603136A2`.
- **The native night vision does not.** According to the same docs, `SET_NIGHTVISION` "starts an effect this build's data doesn't have". ViceHook therefore implements NV with the timecycle preset **`EquipmentNightVision`** instead [3P vicehook docs/VICEMENU.md]. Their larp compat self-test logs record `thermal 0/1` [3P vicehook docs/compat].
- menyoo-dx12 calls the engine functions behind both directly (`gfx_set_nightvision_fx` / `gfx_set_thermal_fx`; the example config leaves their RVAs at 0) and adds its own HLSL "Ironbow" palette for a FLIR look [3P menyoo-dx12 src/hook.rs, config].
- gta6master-vodka registers `cam.thermal`, but its refresh function always clears it, so thermal is not implemented there [3P analysis/pc-modifier-review.md].

**Decision:**
- NV = the timecycle `EquipmentNightVision` as the primary method; `SET_NIGHTVISION` is an optional extra.
- HEAT = `_SET_SEETHROUGH`.

No V `SEETHROUGH_SET_*` tuning natives (heat scale, fade, noise) were found under any name in any source (search log, keywords SEETHROUGH / HEATSCALE / THERMAL). Thermal tuning is therefore whatever the ThermalVision postfx stack does by default.

## 2. Extra layers available in VI

### AnimPostFX stack natives (all [3P openrage], joaat32 hashes)
| Native | Hash | Use |
|---|---|---|
| `_PLAY_ANIMPOSTFX_STACKHASH` | `0x4750A74C6472A2B3` | `(Hash)`. Play NightVision or ThermalVision directly without the toggle native. 402 calls. |
| `_ANIMPOSTFX_STOP_STACKHASH_POSTFX` | `0x0A91EC79125A3413` | `(Hash)` |
| `_SET_ANIMPOSTFX_STRENGTH` | `0xA4D48DB9354B22D2` | `(Hash, float)`. Gives the "gain" knob V's helicam lacked. |
| `_IS_ANIMPOSTFX_STACKHASH_PLAYING` | `0x651F95D81107C58A` | `(Hash) -> BOOL` |
| `ANIMPOSTFX_STOP_ALL` | `0xB39B02DE99A9F5F2` | cleanup |

### Timecycle modifiers (joaat32 hash argument)
| Native | Hash |
|---|---|
| `SET_TIMECYCLE_MODIFIER` | `0xDF6B189FEBC2F881` `(int hash)` |
| `SET_TIMECYCLE_MODIFIER_STRENGTH` | `0x3AB3C0C80248B363` |
| `SET_TRANSITION_TIMECYCLE_MODIFIER` | `0x0B7E27F3006D85F6` `(hash, float)` |
| `CLEAR_TIMECYCLE_MODIFIER` | `0x29CB6E04F1C0B50D` |

Modifiers present in game data [C, from the timecycle XML dump in the camera-replay work]:
- **`TC_mods_APFX.xml`:**
  - `EquipmentNightVision`, `EquipmentNightVision_Dark`
  - `Equipment_DroneLens`, `Equipment_DroneHit`, `Overlay_DroneDesat`
  - `Equipment_CCTVLens`, `Equipment_BugCamLens`
  - `Equipment_ScopeBinoculars`, `Equipment_ScopeSniper`, `EquipmentBorescope`
  - `Overlay_Telescope`
- **`TC_mods_postfx.xml`:** `POSTFX_NightVision`, a green grade (colour ≈ 0.67/0.88/0.74, vignette 1.2).
- **`timecycle_mods_4.xml`:** `CAMERA_secuirity` [sic], `CAMERA_secuirity_FUZZ`, `CAMERA_BW`.

### Recommended per-mode recipe [I]
| FLIR mode | Primary | Grade layer | Notes |
|---|---|---|---|
| EO (day TV) | none | `Equipment_DroneLens` at 0.4–0.7, or `CAMERA_BW` for "B/W TV" | Optional; gives the slightly desaturated "sensor" look |
| HEAT (WHOT) | `_SET_SEETHROUGH(true)` | none | If the in-game thermal turns out weak, fall back to `_PLAY_ANIMPOSTFX_STACKHASH(0x26B87DAC)` and `_SET_ANIMPOSTFX_STRENGTH`, plus `CAMERA_BW` for white-hot |
| NV | `SET_TIMECYCLE_MODIFIER(joaat("EquipmentNightVision"))` plus a strength | Optional `SET_NIGHTVISION(true)` | The native NV postfx is reportedly missing from the 1.0.2.1 data (ViceHook). Use the `_Dark` variant in bright scenes. |

Always clear on exit, in this order: `SET_NIGHTVISION(false)`, `_SET_SEETHROUGH(false)`, `CLEAR_TIMECYCLE_MODIFIER()`, then stop any stack hashes the mod started. DW-Helicam's `vision.lua` already has an "apply(mode) / reset()" shape that maps straight onto this.

## 3. Per platform
| Platform | What's reachable |
|---|---|
| **larp / VODKA + VISE** (Luau `vise.native.call` or C++ `invoke_native`) | Everything above. VISE ships `Graphics::kPostFxNightVision` constants and `animpostfx_play / stop / is_playing` helpers [3P VISE modding-guide]. |
| **ViceHook / ScriptHook-VI** (`nativeInit / Push / Call`) | Everything above, by hash. |
| **FasterMP** (formerly SixM): resources (sandboxed Luau) | **No raw natives.** `screen.effect(hash)` accepts only 12 allow-listed stack hashes, and NightVision/ThermalVision are *not* among them. `screen.filter(name)` accepts only names "seen working" (`POSTFX_DRUG_cokeGOOD`, `MKU_drugtrip_intro`, `Drug_Mandy_Spangled`, `timelapse_sleep`). The FiveM prelude has no `SetNightvision` / `SetSeethrough` [3P FasterMP reference.md + prelude.luau grep]. **Workaround:** a companion *native mod* DLL (`mods/sixm-mods/`, larp-mod-api `m.call(hash, args)`) that toggles the natives, triggered by the resource (see platform-sixm.md), or a FasterMP PR adding the hashes to the allow-list. |
| **sixm.win** (PlaySixM) | No client scripting, so not possible. |
