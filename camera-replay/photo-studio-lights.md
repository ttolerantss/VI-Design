# Photo Studio lights: the game's own system, call for call

**Build:** GTA VI Xbox 1.0.2.1 (`game_scarlett_master.exe`), read only.

**Purpose:** let ViceEditor's Lighting tab drive the same light system that Photo Studio uses, in the same order and with the same arguments.

**Evidence markers:**
- **[C]** Confirmed. Read directly from the game's own script bytecode (the decrypted `GameModes` program) or from the exe's machine code.
- **[3P]** From a community database (VISE re-shards, ragetools/vi-natives, openrage). Not re-checked here.
- **[I]** Inferred.

---

## 1. Summary

1. **Which script runs Photo Studio.** The lights are run by the **`GameModes`** script program (`script_story000_master/GameModes` in `pack/story000/story000_script.rpf`). It is not run by `PHOTOMODE`, which is a 2 KB stub whose only call is `SET_THIS_SCRIPT_CAN_BE_PAUSED` [C]. An earlier sweep had skipped `GameModes`; this time it extracted and decrypted cleanly (4,587,520 bytes, hash 0x17CA1D94) and was disassembled in full.
2. **How the lights work.** Photo Studio lights are "managed lights":
   - They live in a pool of 0x90-byte records owned by a light-manager singleton (pointer at RVA `0x0A02D000`) [C].
   - The manager has a state: 0 = off, 1 = loading, 2 = ready.
   - It loads a **preset table of 6 entries** from `data/lighting/photomodelightpresets` [C]: Stage Light, Reflector, Camera Flash, Ring Light, Softbox, Bulb.
3. **Why ViceEditor crashed.**
   - ViceEditor calls `_ACTIVATE_SCRIPT_LIGHTS` and adds a light **in the same frame**. In that frame the manager is still in state 1 and the preset table pointer is still null.
   - It then calls `_GET_MANAGED_LIGHT_PRESET_MAX_INTENSITY(preset)`. That native reads `presets[preset] + 0x2B0` with **no null check and no bounds check** [C, exe bytes]. The read hits the null pointer and the game crashes.
   - The preset *setter* that runs just before it is bounds-checked and silently does nothing [C]. That is why the crash looks as if it follows the preset call.
   - **Fix:** after activating, wait until `_IS_CUSTOM_LIGHTS_ACTIVE()` is true and the preset count is greater than 0. Clamp every preset index to `0..count-1` before any `_GET_MANAGED_LIGHT_PRESET_*` call. Section 6 has the details.
4. **What the menu is.** The Photo Studio Lighting menu is 22 script-built rows, each a getter/setter pair belonging to `GameModes`. It is drawn by the `photo_mode_main` fwui screen through `UiPhotoModeDataProvider`. **A plugin cannot open or reuse it.** ViceEditor must rebuild the rows itself; section 5 has the spec to copy.

---

## 2. Natives used, with layouts

**Argument layout rules:**
- The ids are `int` script cells. Natives that take a preset index truncate it to **u8** (VISE stub reads) [3P, C for `0x0321…` from the exe].
- Vectors are passed as one 16-byte script `Vector3` (two cells). The script's `args=3` for `(id, vec)` counts the id cell plus two vector cells [C].
- The handles for the `…_FOR_PED` natives are 16 bytes [3P].
- **Name conflicts:** the names are VISE / vi-natives names, and openrage's older guesses appear in brackets. The two sources disagree on 6 of them, so always go by the hash.

| Hash | Name (alias) | Args → return | What it does (record = `mgr+0x28 + id*0x90`) |
|---|---|---|---|
| `0x8A1A5522F534D835` | `_ACTIVATE_SCRIPT_LIGHTS` (`_ACTIVATE_SCENE_LIGHT_SAMPLER`) | `()` | If state == 0: state = 1 and a streaming request goes out for asset id `0x8A2DC969` (the preset file). It returns at once; the load is **asynchronous** [C exe `0x02361EE0`]. |
| `0xF43518F1377A2AB1` | `_IS_CUSTOM_LIGHTS_ACTIVE` | `() → BOOL` | Returns `state == 2` (`cmp ecx,2; sete al`) [C exe `0x04EEC1E0`]. **Wait on this.** |
| `0x901C13EBF2873B42` | `_DEACTIVATE_SCRIPT_LIGHTS` (`_DEACTIVATE_MOVABLE_LIGHTS`) | `()` | Frees the record and ped lists, sets state = 0 and releases the requests. The game calls it **only if `_IS_CUSTOM_LIGHTS_ACTIVE()`** is true [C script `func_0F604A`]. |
| `0x11368BCD95E31E73` | `_ADD_MANAGED_LIGHT` (`_ADD_LIGHT_SAMPLE`) | `() → u32 id` | Reuses the first record with the freed flag `+0x7F == 1`, or appends one. It returns the **index**, so 0 is a valid first id. No state check [C exe `0x02361BE0`]. |
| `0xF29380B47E3A6801` | `_REMOVE_POSITIONED_LIGHT` | `(int id) → u32 remaining` | Sets `+0x7F = 1` and `+0x81 = 1`. Returns how many records are still in use [3P; C call sites]. |
| `0x5C24185C34EB3087` | `_GET_MANAGED_LIGHT_COUNT` | `() → u32` | Counts records with `+0x7F == 0`. The game allows a new light only while this is **< 5** [C `func_025046`]. |
| `0x93E605BB2CA1AE3F` | `_GET_MANAGED_LIGHT_PRESET_COUNT` | `() → u32` | `u16` at `mgr+0x18`. **0 until the load finishes** [C exe]. |
| `0x0321DB0FF7E8A7FE` | `_SET_PRESET_INDEX_OF_LIGHT` (`_SET_POSITIONED_LIGHT_DEFINITION`) | `(int id, u8 preset)` | Writes `+0x44 = preset`. If `preset < count`, it copies the preset's shadows flags, type, intensity, falloff, cone angles, area size, colour and more into the record; otherwise it does nothing. Sets `+0x80 = 1` [C exe `0x0450FEA0` → `0x0235F7A0`]. The id is **not** range-checked. |
| `0x4433B5071F5FDAB2` | `_GET_PRESET_OF_MANAGED_LIGHT` | `(int id) → u8` | `+0x44` |
| `0xF4B208C4B724634B` | `_GET_MANAGED_LIGHT_PRESET_MAX_INTENSITY` | `(u8 preset) → float` | `presets[p] + 0x2B0`. **No null or bounds check** [C exe `0x045176C0`]. |
| `0x97A19F4DC914609B` | `_GET_MANAGED_LIGHT_PRESET_INTENSITY_CURVE` | `(u8 preset) → int` | `presets[p] + 0x2B8`. No check [C]. |
| `0xE3CE3A8A20411C7B` | `_GET_LOCAL_PLAYER_LIGHT_PRESET_AREA_SCALED` | `(u8 preset) → BOOL` | `presets[p] + 0x2B4`. No check [3P/C pattern]. |
| `0x8869149D210074DD` | `_GET_MANAGED_LIGHT_PRESET_TITLE` | `(u8 preset) → Hash` | `presets[p] + 4`, a text label hash. Pass it to the game's localized-text native [C]. |
| `0xFBA93D8672D24441` / `0x7ED12AA35AEFA0C9` | `…_PRESET_TEXTURE_DICT` / `…_PRESET_ICON` | `(u8) → u32` / `(u8) → u64` | `+0` and `+8`, the two halves of the preset's menu icon reference. |
| `0x6DE1B7DFF88BCCBE` | `_SET_LIGHT_POSITION` | `(int id, Vector3)` | `+0x10`; `+0x80 = 1` |
| `0xC0BACCE30B51C3D2` | `_SET_LIGHT_DIRECTION` | `(int id, Vector3 unit)` | `+0x20`; `+0x80 = 1` |
| `0x36689205015F57C6` | `_SET_LIGHT_TANGENT` | `(int id, Vector3 unit)` | `+0x30`; `+0x80 = 1` |
| `0x878AF648126F5AA0` | `_SET_LIGHT_TYPE` | `(int id, u8 type)` | `+0x43`. Types: 0 point (omni), 1 spot, 2 area, 3 rect (area with barn-door angles). |
| `0x30C8ED8D2018A988` | `_SET_LIGHT_INTENSITY` | `(int id, float)` | `+0x48`; `+0x81 = 1` |
| `0x7EB0DE33FDE2E64E` | `_SET_LIGHT_FALLOFF` | `(int id, float metres)` | `+0x4C`; `+0x80 = 1`. Getter: `0x67EC1C807B7699DB` `_GET_MANAGED_LIGHT_FALLOFF`. |
| `0x35C71FAC24C9D519` | `_SET_LIGHT_COLOUR` | `(int id, Vector3 rgb 0..1)` | Packed as RGBA8 into `+0x78`. Getter: `0xE8F471CCECC1DDA3` `_GET_MANAGED_LIGHT_COLOUR` (returns 0..1). |
| `0x8472E3D7B337BF50` | `_SET_LIGHT_MOVING_SHADOWS` (`_SET_LIGHT_INTERIOR_ONLY`) | `(int id, BOOL)` | `+0x41`. Getter: `0xC9FF06A12F33D1D1`. |
| `0xFD87F42BFDE69021` | `_SET_LIGHT_SHADOWS_ENABLED` | `(int id, BOOL)` | `+0x42`. Getter: `0xA5D62948F380AB65`. |
| `0xE998671F8936516F` | `_SET_LIGHT_VISIBLE` | `(int id, BOOL)` | `+0x40`. Getter: `0x9C19A5E2E977D6C3`. |
| `0x96E1A749575028DD` / `0xF01696A418381024` | `_SET_LIGHT_AREA_HEIGHT` / `_WIDTH` | `(int id, float m)` | `+0x58` / `+0x5C`. Getters: `0x0C1B0CE52D9F9DE1` / `0xB2CAE6886EA68034`. |
| `0x58ED5B3D7759DB80` / `0x7F915646B0FA53CA` | `_SET_SPOT_LIGHT_INNER_ANGLE` / `_OUTER_ANGLE` | `(int id, float rad)` | Spot cone. Getters: `0x31E7474CF5A25DAC` / `0xFCF65A8A1F781AF0` (radians). |
| `0x68AB1A770D784686` + `0xBC6DD5B70B37AD93` | `_SET_RECT_LIGHT_HORIZONTAL_ANGLE_LEFT` / `_RIGHT` | `(int id, float rad)` | Always set as a pair, to the same value. Getter: `0xEF7E0783BE5A240B`. |
| `0x83F2E001054E1B01` + `0xDCB62106D19F9F6E` | `_SET_RECT_LIGHT_VERTICAL_ANGLE_BOTTOM` / `_TOP` | `(int id, float rad)` | Pair. Getter: `0x4A845CCF34305926`. |
| `0x6FA839AEDCE7E1F0` | `_SET_IS_POSITIONED_LIGHT_EDITING_ACTIVE` (`_SET_CUSTOM_LIGHTS_ENABLED`) | `(BOOL)` | Writes `mgr+0x58`. See section 3.4. |
| `0x52D6F505B13A14A4` | `_SET_SPOT_LIGHT_ACTIVE_INDEX` | `(int id or -1)` | `mgr+0x5C`: which light is selected in the editor [3P]. |
| `0xC69645F312B47851` / `0xE9017602FFA7F6F6` | `_ENABLE_MANAGED_LIGHTS_FOR_PED` / `_DISABLE_…` | `(Ped)` | Adds or removes a ped in the manager's ped list (`mgr+0x3C/+0x40`). |
| `0x1D77FD96640D7676` | `MISC::_EVALUATE_EASING_CURVE_LERP` | `(int curve, float t, float a, float b) → float` | Intensity mapping (section 3.2). |
| `0xA2BD4F18E965537B` / `0xEB6E2CA502645108` | `MISC::ACTIVATE_GOAL_CONTEXT` / `DEACTIVATE_GOAL_CONTEXT` | `(Hash*)` | Photo Studio wraps its session in goal context `0xB4DF29D2` (name not resolved). |

---

## 3. The exact call sequences from `GameModes` [C]

The function names below are byte offsets in the program's code. They come from `scripts/script_disasm.py`.

### 3.1 Entering Photo Studio (`func_25E9C2`, then `func_0F4C50(self, TRUE)`)

```
ACTIVATE_GOAL_CONTEXT(&0xB4DF29D2)
_ACTIVATE_SCRIPT_LIGHTS()                 // 0x8A1A… -> manager state 1, preset file streams in
...                                       // postfx stack, sound bank, weather time scale 0, camera setup
_ENABLE_MANAGED_LIGHTS_FOR_PED(PLAYER_PED_ID())   // 0xC696…; the exit path calls _DISABLE_… instead
```

No light is created here. The player has to open the Lighting tab and press "Add Light", which is many frames later, so the preset load has already finished. **The game never adds a light in the activation frame.**

### 3.2 "Add Light" (`func_0F7A2A(self, slot)`; slot is 0–4, the Light ~1~…~5~ stepper)

The UI path only reaches this when `slot` is empty and `_GET_MANAGED_LIGHT_COUNT() < 5`.

```
id = _ADD_MANAGED_LIGHT()                                  // 0x1136…
_SET_PRESET_INDEX_OF_LIGHT(id, 0)                          // 0x0321…  preset 0 = Stage Light
rgb = _GET_MANAGED_LIGHT_COLOUR(id)                        // read back the preset's colour -> HSV for the menu rows

P = GET_ENTITY_COORDS(PLAYER_PED_ID(), FALSE)
C = GET_FINAL_RENDERED_CAM_COORD()
pos = C + 0.5 * (P - C)                                    // halfway between camera and player
dir = normalize(P - pos)
d = pos - P
rot = ( -atan2(d.z, sqrt(d.x^2 + d.y^2)), 0, atan2(d.y, d.x) + pi/2 )   // radians, kept in the script record
if (!GET_SCREEN_COORD_FROM_WORLD_COORD(pos, &sx, &sy)) {   // halfway point is off screen:
    rot = GET_FINAL_RENDERED_CAM_ROT(2)                    // use the camera's rotation instead
    dir = normalize(matrixFromRot(rot).forward)
    pos = C + dir                                          // 1 m in front of the camera
}
// The record also stores slider state: intensity slider = 50, plus H/S/V from rgb.

_SET_LIGHT_POSITION(id, pos)                               // 0x6DE1…
_SET_LIGHT_DIRECTION(id, dir)                              // 0xC0BA…
_SET_LIGHT_VISIBLE(id, TRUE)                               // 0xE998…
_SET_LIGHT_FALLOFF(id, 2.5)                                // 0x7EB0…   (overrides the preset's 8 or 12 m)
// select the slot, refresh the menu

preset = _GET_PRESET_OF_MANAGED_LIGHT(id)                  // 0x4433…
t      = 50 / 100.0                                        // the intensity slider value
I = _EVALUATE_EASING_CURVE_LERP(_GET_MANAGED_LIGHT_PRESET_INTENSITY_CURVE(preset), t,
                                0.001, _GET_MANAGED_LIGHT_PRESET_MAX_INTENSITY(preset))
if (_GET_LOCAL_PLAYER_LIGHT_PRESET_AREA_SCALED(preset))    // only Reflector
    I *= _GET_MANAGED_LIGHT_AREA_HEIGHT(id) * _GET_MANAGED_LIGHT_AREA_WIDTH(id)
_SET_LIGHT_INTENSITY(id, I)                                // 0x30C8…

M = matrixFromRot(rot, order 2)                            // script-library helper (import 2 @ 190674)
_SET_LIGHT_DIRECTION(id, normalize(M.row1))                // forward
_SET_LIGHT_TANGENT(id, normalize(M.row0))                  // right
```

**What creation does not set:**
- It never sets colour, type, shadows or cone. All of those come from the preset copy.
- **Tangent is always set.** Rect and area lights need it.
- One branch applies only to two other game modes (mode hash `0x3582B8D4` / `0x1E2A35C2`). It transforms the position through a quaternion and does not apply in Photo Studio.

### 3.3 Changing the preset (`func_0F8015(self, preset, fromUi)`)

```
_SET_PRESET_INDEX_OF_LIGHT(id, (u8)preset)    // re-copies type, colour, shadows, falloff, cone, area size from the preset
// re-enable rows 43 (On/Off), 54 (Intensity), 46 (Shadows), 44 (Rotation)
rgb = _GET_MANAGED_LIGHT_COLOUR(id)            // -> H, S, V rows
I = lerp as in 3.2, using the light's stored slider value
_SET_LIGHT_INTENSITY(id, I)
// refresh the menu (type-specific rows show or hide)
```

Position, direction and tangent are **not** reapplied, because the preset copy does not touch them. Falloff **is** reset to the preset's value (8 or 12 m).

### 3.4 Tabs, editing flag, removal, exit

- **Editing flag:** on every menu-tab or visibility change, the game calls `_SET_IS_POSITIONED_LIGHT_EDITING_ACTIVE( uiVisible && (tab == 4 /*Lighting*/ || editState == 2) )` [C `func_2C9209`, `func_0F5B78`]. When the UI is hidden it calls `…(FALSE)`, and it calls `…(FALSE)` again at cleanup.
  - In the shipped game, lights stay lit on the other tabs while the flag is false.
  - [I] So the flag probably drives editor-only helpers (the selection highlight and the "light from camera" proxy), not whether lights render.
- **Selection:** when a light is selected, the menu-refresh function `func_0F7120` calls `_SET_SPOT_LIGHT_ACTIVE_INDEX(id)`; with nothing selected it calls it with -1.
- **Delete Light** (`IB_DELETELIGHT`, `func_25EBF7` case 41):
  1. `_REMOVE_POSITIONED_LIGHT(id)`
  2. Clear the slot.
  3. Refresh the menu.
- **Leaving Photo Studio** (`func_211B61`, then `func_0F604A`, then `func_0F4C50(self, FALSE)`):
  1. `_REMOVE_POSITIONED_LIGHT(id)` for every slot.
  2. `if (_IS_CUSTOM_LIGHTS_ACTIVE()) { _DEACTIVATE_SCRIPT_LIGHTS(); DEACTIVATE_GOAL_CONTEXT(&0xB4DF29D2) }`
  3. `_DISABLE_MANAGED_LIGHTS_FOR_PED(ped)`
  4. `_SET_IS_POSITIONED_LIGHT_EDITING_ACTIVE(FALSE)`

### 3.5 Limits [C]

**Count**
- 5 lights. This is a script rule: `_GET_MANAGED_LIGHT_COUNT() < 5`. The exe's record list grows without a fixed cap. [I] Keep to 5; the renderer was only ever tested with 5.

**Intensity**
- The slider runs 0–100 and defaults to 50.
- Intensity = easing curve from 0.001 to the preset's max: Stage 10, Reflector 20, Camera Flash 15, Ring Light 15, Softbox 10, Bulb 60. The Reflector also multiplies by area width × height.

**Range (falloff)**
- slider/100 × 50, so 0–50 m. New lights start at 2.5 m (slider 5). A preset change resets it to 8 or 12 m.

**Cone and rect angles**
- Spot cone: degrees on screen, radians in the native. Outer is kept ≥ inner, and inner ≤ outer (each setter clamps against the other).
- Rect angles: degrees → radians; each axis sets both of its natives.

---

## 4. The six presets (`data/lighting/photomodelightpresets`, PSIN, decrypted) [C]

The file's entries are 0x2C0 bytes apart, the same stride as the runtime table.

**Mapping file fields to runtime fields**
- Header fields: title at file +4 and description at +8 match the runtime layout.
- The light block sits 4 bytes further on in the file than in the runtime struct. The type byte, colour, max intensity, curve, cone angles and area halves all line up under a +4 shift [I, consistent across all 6].

| # | Title (label) | Description | Type | Max intensity | Curve | Area-scaled | Cone inner / outer | Area w × h (m) | Falloff | Colour (RGB) |
|---|---|---|---|---|---|---|---|---|---|---|
| 0 | Stage Light (`E86B776B`) | Strong key light. | 1 spot | 10 | 22 | no | 20° / 60° | 0.1 × 0 | 8 m | 255, 239, 225 |
| 1 | Reflector (`8B228D7F`) | Bounces ambient light. | 3 rect | 20 | 1 | **yes** | 20° / 60° | 0.75 × 0.75 | 8 m | 255, 255, 255 |
| 2 | Camera Flash (`88C6A4A7`) | Subject-focused light. | 1 spot | 15 | 22 | no | 10° / 80° | 0.05 × 0 | 12 m | 237, 250, 255 |
| 3 | Ring Light (`E3A00975`) | Bright, soft portrait light. | 1 spot | 15 | 22 | no | 10° / 80° | 0.3 × 0 | 12 m | 206, 241, 255 |
| 4 | Softbox (`05FCF8DE`) | Diffused fill light. | 3 rect | 10 | 22 | no | n/a | 0.75 × 0.75 | 12 m | 255, 255, 255 |
| 5 | Bulb (`1FA6C67D`) | Omnidirectional light. | 0 point | 60 | 22 | no | n/a | 0.02 × 0 | 12 m | 255, 223, 181 |

**Field notes**
- **Type:** the engine's light-type flag maps to the record type as 1→0, 2→1, 4→2, 0x20→3 [C exe `0x0235F8A0`]. No preset uses type 2.
- **Rect angles:** both default to 90°.
- **Title text:** fetch it at run time with `_GET_MANAGED_LIGHT_PRESET_TITLE(i)` and the localized-text native, so it follows the game's language. The English strings above are from `GLOBAL`.

---

## 5. The Lighting menu spec (`func_2124EB` builds it) [C rows, I labels]

**How rows are built**
- Each row is `(UI id, getter, setter, default, …, tab = 4)`. Row types: `0x144A` slider, `0x165A` stepper or slider with a clamp callback, `0x109` toggle.
- **Labels:** the labels in the table are the strings sitting next to these rows in `GLOBAL`, matched by meaning [I].
- **Ranges:** the slider ranges sit inside the row-type objects and were not decoded. The ranges in the table come from the setter maths.

| UI id | Row | Shown for | Getter → setter (what it calls) | Value → native |
|---|---|---|---|---|
| 42 | **Light ~1~–~5~** (slot stepper) | always | selected slot | selects the light, or adds one when the slot is empty (3.2) |
| 39 | **Preset** (6 icons + title) | always | `_GET_PRESET_OF_MANAGED_LIGHT` | 3.3 |
| 43 | **Light On/Off** | light exists | `_GET_MANAGED_LIGHT_VISIBLE` | `_SET_LIGHT_VISIBLE(id, b)` |
| 44 | **Rotation** "The rotation of the light." | light exists | stored rot.y | slider default 90 (0..180 [I]) → roll = (v−90)° → rebuild matrix → `_SET_LIGHT_DIRECTION(row1)` + `_SET_LIGHT_TANGENT(row0)` |
| 45 | **Type** | light exists | `_GET_MANAGED_LIGHT_TYPE` | `_SET_LIGHT_TYPE`, then by type: 1 → cone 30°/60°; 2 → area 0.1 × 0.1 m; 3 → area 1.0 × 1.0 m, horizontal angle 90° (left + right), vertical angle 0° (bottom + top). Then recompute intensity [C `func_0F88D9`] |
| 46 | **Shadows** (3-way) | light exists | `+0x41` / `+0x42` | 0 = both off; 1 = moving on, static off; 2 = moving off, shadows on |
| 47 | **Inner angle** | spot | `_GET_SPOT_LIGHT_INNER_ANGLE`×57.2958 | default 30; clamped ≤ outer; `_SET_SPOT_LIGHT_INNER_ANGLE(id, deg·π/180)` |
| 48 | **Outer angle** "The range of the outer light." | spot | `_GET_SPOT_LIGHT_OUTER_ANGLE`×57.2958 | default 60; clamped ≥ inner; `_SET_SPOT_LIGHT_OUTER_ANGLE` |
| 49 | **Area size** (both) | area or rect | area h | v/100 m to both `_SET_LIGHT_AREA_HEIGHT` and `_WIDTH`, then recompute intensity |
| 50 | **Horizontal angle** | rect | `_GET_RECT_LIGHT_HORIZONTAL_ANGLE` | deg → rad to `…_HORIZONTAL_ANGLE_LEFT` + `_RIGHT` |
| 51 | **Vertical angle** | rect | `_GET_RECT_LIGHT_VERTICAL_ANGLE` | deg → rad to `…_VERTICAL_ANGLE_BOTTOM` + `_TOP` |
| 52 | **Width** | area or rect | `_GET_MANAGED_LIGHT_AREA_WIDTH` (+0x5C) | default 60; v/100 m to `_SET_LIGHT_AREA_WIDTH`, then recompute intensity |
| 53 | **Height** | area or rect | `_GET_MANAGED_LIGHT_AREA_HEIGHT` (+0x58) | default 60; v/100 m to `_SET_LIGHT_AREA_HEIGHT`, then recompute intensity |
| 54 | **Intensity** "The intensity of light color." | light exists | stored slider | 0..100, default 50 → easing lerp (3.2) → `_SET_LIGHT_INTENSITY` |
| 55 | **Falloff** "The distance covered by the light." | light exists | `_GET_MANAGED_LIGHT_FALLOFF`/50×100 | v/100×50 m → `_SET_LIGHT_FALLOFF` |
| 58 / 59 / 60 | **Colour** (slider colour picker: hue, saturation, brightness) | light exists | stored H/S/V | HSV (hue in degrees, S and V 0..100) → RGB 0..255 → ×1/255 → `_SET_LIGHT_COLOUR` |

**Prompts** (from the `photo_mode_main` layout):
- `IB_DELETELIGHT` "Delete Light"
- `PHOTOMODE_WARP_LIGHT` "Snap to Camera", which moves the selected light to the camera.
- `light_camera_toggle`, which is present but disabled.

**Can a plugin open or reuse this menu? No.**
- The menu is a `GameModes`-owned UI app (`photomode`, `0xE1B6886F`). It is bound through `UiPhotoModeDataProvider` to that script's own state object (`self+520` slot array, `self+528` selection).
- No native opens Photo Studio at its Lighting tab or hands its rows to another script.
- **What ViceEditor can reuse:**
  - The **light system**: every native above works from any script context, because none checks the caller.
  - The **preset titles and icons**: `_GET_MANAGED_LIGHT_PRESET_TITLE`, `…_TEXTURE_DICT`, `…_ICON`.
  - The **row layout**: rebuild it in ViceEditor's own UI.

---

## 6. Why ViceEditor crashed, and the fix

### What ViceEditor does

ViceEditor's `camtrack.cpp drawLights()` and `nat.h` run these steps in one frame:

1. The first frame with a light calls `nat::activateLights()`.
2. Then, **in the same frame**, it calls `nat::addLight()`. That returns 0, a valid first index, and the log prints "added game light 0".
3. Then `lightPreset(0, l.preset)`. Preset count is still 0 (state 1), so the copy is skipped without harm [C exe `0x0235F7B5`–`0x0235F7C0`: `movzx ecx,word[mgr+18h]; cmp eax,edi; jbe skip`].
4. Then `lightPos`, `lightDir` and, if custom, `lightColour`. These are harmless.
5. Then **`nat::lightPresetMax(l.preset)`**, which is `0xF4B2…`. In the exe:
   ```
   mov rax,[0x0A02D000]           ; manager
   movzx edx, cl                  ; preset (u8)
   mov rcx,[rax+10h]              ; preset table pointer: NULL while loading
   call 0x0235F890                ; return rcx + edx*0x2C0
   vmovss xmm0,[rax+2B0h]         ; read: access violation at 0x2B0 + preset*0x2C0
   ```
   **That read is the crash** [C exe `0x045176C0`, `0x0235F890`].

The same fault fires on any frame where `l.preset >= presetCount`, for example a saved project that has preset 6+ or −1 (−1 truncates to 255). That happens even after the presets have loaded.

### Other differences from the game

- **Order of intensity and falloff:** ViceEditor calls `lightIntensity` before `lightFalloff`. Order makes no difference, but the game sets falloff first, then intensity.
- **Wrong intensity formula:** ViceEditor uses `max × power`. The game uses the easing lerp `EVALUATE_EASING_CURVE_LERP(curve, t, 0.001, max)`, and for the Reflector also multiplies by area w×h. The result is a different brightness for the same slider value.
- **No tangent:** `_SET_LIGHT_TANGENT` is never called. Rect lights (Reflector, Softbox) then have an undefined orientation around their axis.
- **Shadows half done:** only `_SET_LIGHT_SHADOWS_ENABLED` is driven. The game's 3-way shadow option also sets `_SET_LIGHT_MOVING_SHADOWS`.
- **Preset re-sent every clip change:** the preset is re-sent whenever `g_presetSet` was reset. Each re-send restores the preset's falloff, type and colour. ViceEditor does set those again afterwards in the same frame, which is fine, but only if `lightColour` is sent every time. Today it is sent only when `customColour` is set, so the preset colour wins otherwise. That matches the game.
- **Deactivate not gated:** `clearLights()` calls `deactivateLights()` without checking `_IS_CUSTOM_LIGHTS_ACTIVE()`. The game gates it.
- **Ped list not touched:** `_ENABLE_MANAGED_LIGHTS_FOR_PED` and `_DISABLE_…` are never called.
  - [I] The game adds the player ped for the Photo Studio session. Without it, managed lights may not light that ped, or may light it differently. **Test this** (see section 7).

### The fixed order (drop-in for `drawLights`)

```
// once, when the Lighting tab is first used (not per frame):
ACTIVATE_GOAL_CONTEXT? -> skip; Photo Studio only. [I] Try without it first; add it only if lights do not render.
_ACTIVATE_SCRIPT_LIGHTS()
for each actor the lights should light: _ENABLE_MANAGED_LIGHTS_FOR_PED(ped)

// every frame:
if (!_IS_CUSTOM_LIGHTS_ACTIVE() || _GET_MANAGED_LIGHT_PRESET_COUNT() == 0) return;   // still loading
n = presetCount
for each clip light i (at most 5):
    if (id[i] < 0) {                                  // create, as 3.2
        id[i] = _ADD_MANAGED_LIGHT()
        _SET_PRESET_INDEX_OF_LIGHT(id[i], clamp(l.preset, 0, n-1)); lastPreset[i] = that
        _SET_LIGHT_VISIBLE(id[i], TRUE)
        _SET_LIGHT_FALLOFF(id[i], 2.5)
    }
    p = clamp(l.preset, 0, n-1)
    if (p != lastPreset[i]) { _SET_PRESET_INDEX_OF_LIGHT(id[i], p); lastPreset[i] = p }   // then re-send everything below
    _SET_LIGHT_VISIBLE(id[i], placed)
    if (!placed) continue
    _SET_LIGHT_POSITION(id[i], pos)
    M = rotation matrix from the light's aim (pitch, yaw) plus roll
    _SET_LIGHT_DIRECTION(id[i], M.forward)
    _SET_LIGHT_TANGENT(id[i], M.right)
    if (l.customColour) _SET_LIGHT_COLOUR(id[i], rgb/255)
    _SET_LIGHT_FALLOFF(id[i], l.softness /* metres, 0..50 */)
    I = _EVALUATE_EASING_CURVE_LERP(_GET_MANAGED_LIGHT_PRESET_INTENSITY_CURVE(p), l.power /*0..1*/, 0.001,
                                    _GET_MANAGED_LIGHT_PRESET_MAX_INTENSITY(p))
    if (_GET_LOCAL_PLAYER_LIGHT_PRESET_AREA_SCALED(p)) I *= _GET_MANAGED_LIGHT_AREA_HEIGHT(id[i]) * _GET_MANAGED_LIGHT_AREA_WIDTH(id[i])
    _SET_LIGHT_INTENSITY(id[i], I)
    shadows: 0 -> MOVING(0), ENABLED(0); 1 -> MOVING(1), ENABLED(0); 2 -> MOVING(0), ENABLED(1)

// teardown (leaving the editor, unloading the plugin):
for each id: _REMOVE_POSITIONED_LIGHT(id)
for each ped: _DISABLE_MANAGED_LIGHTS_FOR_PED(ped)
if (_IS_CUSTOM_LIGHTS_ACTIVE()) _DEACTIVATE_SCRIPT_LIGHTS()
```

**Rules that keep this safe:**
- Never call a `_GET_MANAGED_LIGHT_PRESET_*` with an unclamped index, or before the count is greater than 0.
- Never pass an id you did not get from `_ADD_MANAGED_LIGHT`. Setters do not range-check the id, so a stale id after `_DEACTIVATE_SCRIPT_LIGHTS` writes to freed memory. Clear `g_ids` when you deactivate. `clearLights()` already does this.
- Do not run ViceEditor's lights while the player is in Photo Studio. Both would share the one manager, and the game would remove or deactivate ViceEditor's lights. Check with `_IS_CUSTOM_LIGHTS_ACTIVE()` plus the game's own photo-mode state, or just turn the lights off while the pause menu is open.

---

## 7. Plan for ViceEditor's Lighting tab (`EditorLights=1`)

These steps are for the ViceEditor session. I changed no ViceEditor code.

1. **`nat.h`**
   - Add wrappers for: `0xF43518F1377A2AB1` (`lightsReady`), `0x36689205015F57C6` (`lightTangent`), `0x878AF648126F5AA0` (`lightType`), `0x8472E3D7B337BF50` (`lightMovingShadows`), `0x58ED5B3D7759DB80` / `0x7F915646B0FA53CA` (cone), `0x96E1A749575028DD` / `0xF01696A418381024` (area), the four rect-angle setters, `0x97A19F4DC914609B` (curve), `0xE3CE3A8A20411C7B` (area-scaled), `0x0C1B0CE52D9F9DE1` / `0xB2CAE6886EA68034` (area getters), `0x8869149D210074DD` (title), `0x4433B5071F5FDAB2`, `0xE8F471CCECC1DDA3`, `0x1D77FD96640D7676` (easing lerp), `0xC69645F312B47851` / `0xE9017602FFA7F6F6` (ped list).
   - Keep return types u32 where VISE says zero-extend.
2. **`camtrack.cpp`**
   - Split activation from drawing, and add the ready gate and the clamp (section 6).
   - Build direction and tangent from one rotation matrix: aim pitch and yaw plus a new **roll** field. Roll is row 44; the game stores roll = slider − 90°.
3. **`project.h` `Light`**
   - Add: `roll` (deg), `type` (−1 = from preset, 0–3), `shadowMode` (0/1/2), `innerDeg` / `outerDeg`, `areaW` / `areaH`, `rectH` / `rectV`, `hue` / `sat` / `val`.
   - Store intensity as the 0–100 slider value, not a multiplier.
   - **Defaults:**
     - Fresh light: preset 0, intensity 50, falloff 2.5.
     - Other fields: −1 means "keep the preset's value" until the user edits that field.
4. **Lighting tab UI, row for row from section 5**
   - The preset picker lists `_GET_MANAGED_LIGHT_PRESET_COUNT()` entries titled from `_GET_MANAGED_LIGHT_PRESET_TITLE`.
   - Show or hide the cone, area and rect rows by type, as the game does.
   - Cap the light count at 5.
   - Add "Snap to Camera", which sets pos to the camera position and dir to the camera forward, like `PHOTOMODE_WARP_LIGHT`.
5. **Order of a field edit** (mirror the game's setters):
   - **Preset:** set the preset, then re-send colour (if custom), falloff, intensity and type overrides.
   - **Type:** set the type, then set the defaults for that type (type 1: cone 30/60; type 2: area 0.1 × 0.1; type 3: area 1.0 × 1.0, horizontal 90°, vertical 0°), then recompute intensity.
   - **Area size:** set it, then recompute intensity, because of the Reflector.
6. **Test steps in game (none of this has been run yet):**
   1. Enable lights, then wait for ready.
   2. Add one Stage Light next to the player.
   3. Change preset through all 6.
   4. Add 5 lights.
   5. Delete them all.
   6. Leave the editor, then open Photo Studio and confirm its lights still work.
   7. **Find out:** do managed lights render outside Photo Studio without `ACTIVATE_GOAL_CONTEXT(0xB4DF29D2)`? Does the player light correctly without `_ENABLE_MANAGED_LIGHTS_FOR_PED`?

---

## 8. Search log

| # | Where | Query or method | Result |
|---|---|---|---|
| 1 | openrage `natives-gta6-merged.json`, `natives-gta6-labels.tsv`, `handlers.tsv` (read as data) | regex `MANAGED_LIGHT\|POSITIONED_LIGHT\|LIGHT_SAMPLE\|_SET_LIGHT_\|14a02d000\|photo` | 50 natives on the light manager, with RVAs and record offsets. All "low" estimates except `_GET_MANAGED_LIGHT_COUNT`. |
| 2 | openrage `names-programs.tsv` | `photo\|studio` | `photomode` (0xE1B6886F) and `touristphoto`. No "studio" program. |
| 3 | Earlier decrypted scripts (computers sweep) | `script_natives` / new `script_disasm.py` on `gamemodes_story000.bin`, `PHOTOMODE.bin` | `gamemodes_story000` has **no** managed-light calls. `PHOTOMODE` is a stub. |
| 4 | `pack/story000/story000_script.rpf` | re-extracted `script_story000_master/GameModes` (`rpf_extract_one.py`, using `docs/computers/scripts/rpf9tool.py`) | Earlier sweep had skipped it. Now extracted 4.59 MB, chunked zlib plus striped CTR; this run raised no error. |
| 5 | `GameModes` disassembly (961k lines) | every call into the light manager | 116 call sites in about 60 functions. Creation `func_0F7A2A`, preset `func_0F8015`, menu `func_2124EB`, setup `func_25E9C2`, teardown `func_211B61` / `func_0F604A`, ped list `func_0F4C50`, edit flag `func_0F5B78` / `func_2C9209`, count gate `func_025046`. |
| 6 | exe `.text` (`pe_bytes.py`, decoded by hand) | impls `0x0450FEA0`, `0x0235F7A0`, `0x02361BE0`, `0x02361EE0`, `0x0451D040`, `0x04517600`–`0x04517850`, `0x04EEC1E0`, `0x004E8550`, `0x0235F8A0` | Bounds check in the preset setter. **No check in the preset getters.** Activation is async (state 1). `IS_CUSTOM_LIGHTS_ACTIVE` returns state == 2. ADD has no state check. Type mapping table. |
| 7 | VISE `docs/re-shards/hud-ui-camera-1.0.2.1.md`, `graphics-script-tasks-1.0.2.1.md`, `sweep-ped-entity-player-1.0.2.1.md` (`gh api`, v0.9.5) | hashes above | Current names and stub layouts (u8 truncation, v3 16 B, zero-extended u32 returns). `_SET_IS_POSITIONED_LIGHT_EDITING_ACTIVE` = `0x6FA839AEDCE7E1F0`. |
| 8 | ragetools/vi-natives `natives/GRAPHICS/*Light*.md` | `_ActivateScriptLights`, `_AddManagedLight`, `_IsCustomLightsActive`, `_SetIsPositionedLightEditingActive`, `_RemovePositionedLight`, `_GetManagedLightPresetMaxIntensity`, `_SetLightMovingShadows`, `_LoadGameModeLightingPreset` | Matches VISE. "Two streaming loads" on activate. Nothing about a ready wait. |
| 9 | VISE `scripts/examples/photo_mode_director.luau`, `plugins/vise-menu/src/freecam_photo.hpp` | light usage | Time-of-day presets only. No managed lights. |
| 10 | GitHub code search | `0x11368BCD95E31E73`, `_ADD_MANAGED_LIGHT` | Only native catalogues (vicehook, VISE, vi-natives, openrage, AmericasM, VINCO, palmhook, ExtendedShops). **No mod drives managed lights**, so ViceEditor would be the first. |
| 11 | PEVsufferer/ViceCam (GPL-3.0, tree listing only) | light files | No light code (freecam, overlay, inspector). Not used. |
| 12 | local clones in the earlier `dl/` folder (vicehook, VISE old, Kerosene, larpcity, vodka, …) | the same hashes | Catalogue entries only. |
| 13 | `data.rpf` `data/lighting/photomodelightpresets` | decrypted PSIN, scanned for `GLOBAL` text hashes | 6 presets with titles and descriptions; field values in section 4. |
| 14 | `photo_mode_main.rbf.xml` (earlier extraction) | `light`, `slider`, `stepper` | Delete / Snap prompts; list item types slider, stepper, colour picker. Ranges are not in the layout. |
| 15 | joaat brute force | `photomode`, `photomodelightpresets`, `photo_studio`, … against `0xB4DF29D2` and `0x8A2DC969` | Not resolved. |

**Not done:**
- Decoding the row-type constructors for exact slider min/max/step.
- Resolving the goal-context and asset hash names.
- PortWatch: its mods page has no lighting mods that use these natives; [I] going by search 10.
- Any in-game test.

**Tools** (in `docs/camera-replay/scripts/`, pure stdlib, run with `python -I`):
- `script_disasm.py`: decrypted script program → text listing. Opcode table parsed from openrage `or-gta6-script/src/opcode/table.rs`; source read only, never built or run.
- `pe_bytes.py`: PE section map plus a hex dump at an RVA.
- `rpf_extract_one.py`: extracts one entry through the per-entry cipher port in `docs/computers/scripts/rpf9tool.py`.
