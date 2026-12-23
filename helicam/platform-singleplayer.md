# Platform 1: single player on larp / LarpCity / VODKA

The target game is the Xbox build 1.0.2.1 running on PC through **larp** (LarpCity) or **VODKA**. There are three host options for the helicam:

| Host | Language | Natives | Overlay | Input | Status | Pick? |
|---|---|---|---|---|---|---|
| **VISE** (letilav0/VISE, commit 0c4beea) | Luau scripts or C++ plugins | `vise.native.call("NS::NAME", "sig", …)` / C++ `invoke_native`. Verified signature strings, e.g. `h,b->h`. | `vise.ui`: `draw_rect`, `draw_text` (with **`load_font` .ttf**, so ShareTechMono works), `draw_line`, `draw_image`, `canvas_*` RGBA streaming, ImGui windows, `register_hud` | `vise.input.is_down` / `just_pressed` (Win32 VK, friendly names), `pad_axis` sticks/triggers, `pad_just_pressed`. **No mouse-delta API in Luau.** | Active (2026-12-20); large verified native docs | **Primary** |
| **ViceHook / "ScriptHook-VI"** (0x000NULL/vicehook) | C++ (`scriptRegister`/`scriptWait`), Lua/Luau, JS, .NET | `nativeInit`/`nativePush64`/`nativeCall` (SHV-style). `natives-1794606036.json` | `drawRect` / `drawText` / `createTexture` + `drawImage` (0..1 coords, redrawn each frame), `showNotification` | `keyboardHandlerRegister`, `getPadState` (XInput, SDL3 under larp), `blockGameInput(KEYBOARD \| PAD_NAV)` | Active | **Fallback** (Kerosene builds on it) |
| **larp native mod** (`larp-mod-api`, Rust/C) | Rust/C DLL in `%LOCALAPPDATA%\larp\mods` | `m.call(hash, Args)`, typed `script::*` | Panels only: opaque ASCII text blocks (`show_panel`) | `key_pressed`, `pad`, `capture_input` | Active; used by FasterMP | Only if VISE and ViceHook are unavailable |

The original `modpapi/scripthook-vi` returned 404. "ScriptHook-VI" in practice means ViceHook's SHV-compatible API [3P PortWatch, vicehook README].

## No HTML/NUI in single player
- VISE, ViceHook and larp mods have no web view (search: `webview|ultralight|CEF|RmlUi` = 0 in VISE/ViceHook docs).
- The DW-Helicam overlay (`html/index.html`, css and js) **cannot be reused as is in SP**. Re-draw it with the host's 2D API, as follows.

| Overlay element (V html) | VISE Luau equivalent |
|---|---|
| CRT scanlines, vignette (`flir.css`) | `draw_image("helicam/crt.png", 0,0,1,1, …)`: pre-render the CSS effect to a PNG |
| Reticle (`reticle.js`, SVG) | `draw_line` × n plus `draw_rect`, or a PNG with `draw_image` |
| Compass tape (`compass.js`) | `draw_line` ticks + `draw_text`, clipped. Same maths as compass.js, so port the JS to Luau 1:1. |
| Telemetry blocks (`telemetry.js`, `coords-format.js`) | `draw_text` with `load_font("helicam/ShareTechMono.ttf", 14)`. Port the formatters 1:1. |
| Status / AP badges (`status.js`) | `draw_rect` (rounded) + `draw_text`, amber `#FFC430` |
| Street labels (`renderLabels`) | `draw_text` at the projected screen coordinates |

All the JS formatting and layout maths (degrees, DDM, units, label culling) is pure logic. It carries over as a line-by-line Luau port. See porting-plan.md.

## Input
- **Keys:** V uses `RegisterKeyMapping` defaults (Y, I, 1–4, SPACE, RSHIFT, X, PGUP, PGDN, DEL, END, K, U, H, O, J, =, −, ], [). Replace them with `vise.input.just_pressed("Y")` etc. The binds become a config table in `vise.storage`. All of these keys exist as VISE friendly names or VKs.
- **Mouse look** (V uses `GetDisabledControlNormal(0, 1/2)`) has three options:
  1. **Gamepad right stick:** `vise.input.pad_axis("RX"/"RY")`, which works today.
  2. **Mouse:** neither the VISE Luau nor the ViceHook SDK exposes mouse deltas. FasterMP notes that on larp the control natives don't see keys and mouse controls never read as pressed [3P FasterMP fivem.md / native-mods.md]. A **small C++ plugin** (VISE C++ or ViceHook) reading WinAPI Raw Input (`WM_INPUT`) or `GetCursorPos` deltas is needed [I]. It feeds the same `Camera.applyMouseDelta(dx, dy)`.
  3. **Fallback:** keys (arrows or numpad) with acceleration.
- **Zoom wheel** (V controls 16/17): read from Raw Input in the same plugin, or use PGUP/PGDN / pad triggers.
- **Blocking game input** while the camera is open: ViceHook `blockGameInput(VH_BLOCK_KEYBOARD)`, or VISE equivalents. `DISABLE_CONTROL_ACTION` 0xF863094301664992 takes **joaat32 action hashes** (e.g. INPUT_VEH_MOVE_UD 0x8A81C00C [3P lightbar]). Use it to stop the heli's own look and fire while the camera is held.

## Natives and ABI
Use the hashes in native-mapping.md. VISE helpers already wrap the tricky ABI:
- 16-byte entities
- radians
- the cam trailing BOOLs
- aligned out-vectors

When calling raw, follow the "VI ABI cheat-sheet" at the top of native-mapping.md.

## Helicopter detection
- The V script looks up a table of model names. In VI, use `IS_THIS_MODEL_A_HELI` 0xB9874E62FB539C94, which takes a 64-bit model key and was tested live [3P larp], plus an optional allow-list of 64-bit keys.
- VI helis present (joaat32 names, from DurtyFree vehicles.json):
  - buzzard, cargobob, crake, dzy200, dzy80, maverick
  - **polmav** (the only `FLAG_LAW_ENFORCEMENT`; 64-bit key `0x58fc7079f9a30aba` [3P florinida])
  - seasparrow, supervolito, swift, valkyrie, volatus
- **No frogger, annihilator or seasparrow3 equivalents.** Map the V config's per-model `camOffset` to these. Callsign and agency default to "VCPD AIR" / "VICE CITY PD" (the exe has the dispatch string "VCPD Helicopter" [3P q8j-dev decompile]).
- The 64-bit keys for the other helis are not collected yet. Compute them with MM3 (VISE has a helper), or read them from `GET_ENTITY_MODEL` on a spawned heli.

## Spotlight in SP
See spotlight.md. In short:
- `SET_VEHICLE_SEARCHLIGHT` on helis that have the searchlight part (slot `A3F3538A`)
- plus a `DRAW_LIGHT_WITH_RANGE` ground pool at the aim point every frame
- optionally the managed-light cone, or a C++ hook of `CVehicleLightComp::BuildDeferredLight`

## Safety and compat
- Everything is client-local, with no network.
- VISE profiles are per game build (1.0.2.1 / PE 0x6AF783D4). Hash calls are safe on other builds (a wrong hash fails cleanly per larp-mod-api), but RVA hooks (menyoo-style light scaling) are not.
