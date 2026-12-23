# A personal trainer for GTA VI: what to build it on

Written 2026-12-22. Target: Xbox Series build 1.0.2.1, on larpcity/VODKA first, VISE second. Offline story mode only.

Based on reading source code. Nothing here was built, run or tested in the game. Each claim is marked where it matters:
**repo says** (the project's own claim), **seen here** (from this machine's logs or earlier ViceEditor work), or
**inferred** (from reading code).

## 1. The answer

**Write a small, new C++ trainer as a ViceHook plugin. Draw a compact list menu with ViceHook's overlay, styled with the
GTA VI colours in `docs/ui-design-system`.** Borrow row-building ideas and option logic from Kerosene and ViceMenu, both
MIT, with credit. Don't fork any of the three menus.

Why:

- ViceHook works like Script Hook V: register a script, loop, call natives, wait a frame. That is the model Simple
  Trainer V was built on.
- It handles the hard parts: native calls, script timing, drawing, keyboard and pad reading, and holding keys back from
  the game.
- It already runs on this VODKA install (**seen here**, version 0.20.0).
- VISE has its own copy of the ViceHook interface, so one `.asi` can probably serve both hosts (**inferred**).
- The three menus are too large to own as a personal project: Kerosene is about 80,000 lines, VISE's menu about 116,000.
  nModMenu is smaller, but it is Rust and has 2,100 lines of input blocking tied to this exact game build.

**The main tradeoff:** starting fresh means far fewer features on day one. Kerosene already has nearly everything a
Simple Trainer user would expect. If the goal is mostly to *use* a trainer with a few personal extras, install Kerosene
and write an add-on for it. If the goal is your own trainer, with your own menu and keys, start fresh.

**The second tradeoff:** the menu will look like the game's UI but will be an overlay on top of it.

### Do any of these menus use the game's own UI?

| Menu | What draws it | What really comes from the game |
|---|---|---|
| nModMenu | Its own transparent window over the game (Direct2D) | Menu sounds and a live 3D weapon preview. The fonts are Rockstar's, but shipped as files inside the mod. The look is a very good imitation |
| Kerosene | ViceHook's overlay window (Direct2D) | Vehicle and item pictures read from your game files. The menu has its own look |
| VISE's menu | Dear ImGui in a transparent window (Direct3D 11), or inside the game's DX12 frame when ReShade is present | Nothing in the menu frame itself. It resembles a GTA V-style trainer |
| VISE's `ui_kit.luau` script library | **The game itself**, through its script sprite call | Fonts, images and drawing. This is the only truly game-drawn option found |

## 2. Recommended design

### Host and file

- One file, `MyTrainer.asi`, C++17, built with the Visual Studio 2022 Build Tools already used for ViceEditor.
- **VODKA:** put it beside `ViceHook.dll` in `%LOCALAPPDATA%\VODKA\mods`. VODKA leaves `.asi` files there to ViceHook.
- **VISE:** put the same file in VISE's `plugins` folder, with `enable_overlay=true`.
- Never run the real ViceHook and VISE's copy together. ViceHook's docs say only one runs per layer, and its issue #90
  (a crash about a minute in, on VODKA with both) is listed as unresolved.
- ViceEditor needs VISE for its pause-menu entry. **To use the trainer and ViceEditor in the same session, the host has to
  be VISE**, so test there early.

**Keep the same file loadable on both hosts.** VISE's copy exports 212 functions and ViceHook's SDK lists 317. These are
missing on VISE: `drawBlur`, `drawGradient`, `drawGameText`, `drawTextStyled`, `textStyleCreate`, `clipBegin`,
`layerBegin`, `blockGamePad`, `vehicleHandlingSet`, `vehiclePaintNearest`. Linking to one directly would stop the plugin
loading there. Look them up with `GetProcAddress` and fall back to `drawRect` and `drawText`.

If VISE's copy disappoints, `ViceEditor\src\vise\host_vise.cpp` is an in-house adapter that already provides the core
ViceHook calls on VISE's own interface. Its `blockGameInput` does nothing today and would need writing.

### Menu look

- Top-left list, about 10 to 12 visible rows, a title, a row counter and a one-line description.
- Panel `#20202C`, text `#F9F9F9` / `#C4C4C4`, accent `#FD8AB4`, focus row white fading to 30% with dark `#20202C` text,
  corner radius 8, fades of 0.1 to 0.2 s.
- Start with Segoe UI. Later, on ViceHook only, use the game's fonts from your own files through `gameAtlas` /
  `drawGameText` (needs `vicerpf.exe` and the game folder). Don't ship font files.

### Keys

VODKA already uses F5 to F10, `[`, `]` and Alt+Enter. Kerosene uses F1 to F4, F11 and F12 there, and ViceHook uses Insert
and `` ` ``. Simple Trainer's reported default is F3 to open and the numpad to move, which fits.

| Action | Keyboard | Pad |
|---|---|---|
| Open / close | F3 | RB + D-pad right (suggested, changeable) |
| Up / down | Num 8 / 2 or arrows | D-pad |
| Change value | Num 4 / 6 or arrows | D-pad left / right |
| Select | Num 5 or Enter | A |
| Back | Num 0 or Backspace | B |

F3 clashes with Kerosene's Clean Mode if both are installed. Leave every action hotkey unset until chosen in the ini.

### Menu tree for version 1

```
Player     God mode · Heal · Never wanted · Clear wanted · Set wanted (0-6) · No ragdoll · Run speed · Invisible · Noclip
Vehicle    Repair · Vehicle god mode · Flip upright · Boost · Stop · Engine on/off · Doors · Clean
Spawn      Short favourites list · Spawn by name · Warp into it · Remove last one
Weapons    Give weapon (short list) · Infinite ammo
Teleport   Waypoint · Saved places · Save this place · Undo last teleport
World      Time · Freeze time · Weather · Game speed
Settings   Menu position and size · Reload ini · Turn everything off
```

### File layout

```
Trainer/
  build.bat
  LICENSE, THIRD_PARTY_NOTICES.md
  external/vicehook/        SDK headers and import library
  src/main.cpp              load, build check, main loop
  src/menu.cpp/.h           pages, rows, movement
  src/draw.cpp/.h           drawing plus optional ViceHook extras
  src/input.cpp/.h          keys, pad, blocking
  src/config.cpp/.h         ini read/write
  src/options/player.cpp, vehicle.cpp, spawn.cpp, weapons.cpp, teleport.cpp, world.cpp
  data/vehicles.txt, weapons.txt, places.ini
```

### Ini

```ini
[menu]
open=F3
open_pad=RB+DPAD_RIGHT
x=40
y=40
scale=1.0
remember_toggles=0

[hotkeys]
; empty = off
repair=
boost=
teleport_waypoint=
noclip=

[player]
god=0
never_wanted=0
run_speed=1.0
```

### Sketch of one option: Repair vehicle

Names and argument counts follow ViceHook's `natives.h`; the menu calls are the proposed ones. Not compiled.

```cpp
static void repairVehicle() {
    Ped me = PLAYER::PLAYER_PED_ID();
    if (!PED::IS_PED_IN_ANY_VEHICLE(me, FALSE, FALSE, FALSE)) { showNotification("Not in a vehicle"); return; }
    Vehicle v = PED::GET_VEHICLE_PED_IS_USING(me, FALSE);
    VEHICLE::SET_VEHICLE_FIXED(v);
    for (int t = 0; t < 8; ++t) VEHICLE::SET_VEHICLE_TYRE_FIXED(v, t);
    VEHICLE::SET_VEHICLE_ENGINE_HEALTH(v, 1.0f);        // see the note below: 1.0, not 1000
    VEHICLE::SET_VEHICLE_BODY_HEALTH(v, 1.0f);
    VEHICLE::SET_VEHICLE_PETROL_TANK_HEALTH(v, 1.0f);
    VEHICLE::SET_VEHICLE_DIRT_LEVEL(v, 0.0f);
}

vehiclePage.action("Repair vehicle", repairVehicle).hotkey("repair");

static void scriptMain() {
    loadConfig(); buildMenu();
    for (;;) { readInput(); applyToggles(); drawMenu(); WAIT(0); }
}
// DllMain, on attach: scriptRegister(module, scriptMain);
```

**The projects disagree on vehicle health.** ViceHook's menu and Kerosene write `1000`, as in GTA V. VISE's reverse
engineering says the scale is 0 to 1, because the game stores `1 - health` as damage. Kerosene's own notes say the value
reads back as 1.0 after writing 1000. `1.0` is the sensible first test.

### Plan

0. **Shell.** One page, open/close, movement, ini, and Repair. Test on VODKA and then on VISE: does it load, do the keys
   work, does the game ignore them while the menu is open, does the pad work? Go no further until this passes.
1. **Core options.** The version 1 tree without spawning or noclip.
2. **Bigger options.** Noclip, vehicle spawner, saved places, then saved vehicles and a mod shop.
3. **Polish.** Game fonts, gradient, blur, menu sounds and vehicle pictures.

## 3. Alternatives considered

| Option | Good | Why not first choice |
|---|---|---|
| Kerosene add-on (`include/kerosene_addon.h`) | Least work; get a full trainer today | Lives under Add-ons in Kerosene's menu, and depends on Kerosene |
| ViceMenu page or Lua mod | Very quick; its Lua example already has repair, flip and boost. ViceMenu itself is the closest to Simple Trainer | Still someone else's menu |
| Fork Kerosene | Most features | 80,000 lines and fast-moving upstream |
| Fork nModMenu | Best look | Rust; build-specific hooks; ships Rockstar fonts and art |
| Fork VISE's menu | Many features | 116,000 lines, and VISE only |
| VISE `ui_kit.luau` | Truly drawn by the game; reloads while playing | Its game-drawn mode needs VISE. Limited to 400 sprites a frame, shared by all scripts |

`ui_kit.luau` is the route to pick if "drawn by the game" matters more than running on VODKA first.

## 4. How each project works

### Menu drawing

- **ViceHook overlay** (`vicehook/src/overlay.cpp:1-60`): a click-through window on top of the game, painted in software
  and hidden when empty. Only changed parts are repainted. The game should be borderless, not exclusive full screen.
  An optional `in_frame=1` mode (`src/present.cpp:1-10`) draws inside the game's frame instead. That allows real blur but
  hooks the graphics present calls, so it carries more risk. ViceHook's authors state that this game's scripts have no
  drawing natives like GTA V's; VISE's sprite call is the exception found.
- **Kerosene** (`src/ui.cpp:3695, 3854, 3870, 4061`): its own menu engine on ViceHook's draw calls, with themes.
- **nModMenu** (`src/core/window.rs:35-90`, `src/core/render.rs`): its own top-most window and renderer. Sounds call the
  game's PlaySound at a fixed address (`src/core/sound.rs`). Fonts are compiled in (`src/core/ui.rs:134-137`).
- **VISE menu** (`plugins/vise-menu/src/overlay_d3d11.cpp`, `overlay_dx12.cpp`, `menu_overlay.cpp`): ImGui 1.91.6. If one
  drawing route fails it tries the other.

A separate window is safer than hooking graphics, since a drawing bug is less likely to take the game down. The costs are
that capture tools may miss it, and that it can't blur the game behind it.

### Input

- **VODKA** reads the keyboard with `GetAsyncKeyState` (`larp-hle/src/modules/gameinput.rs:2920-2931`) and uses raw input
  only for mouse look. From VODKA 0.8.1 source.
- **ViceHook** hooks `GetAsyncKeyState`, XInput and SDL (`src/input.cpp:1-60, 248, 294-404, 842`) and reports "nothing
  pressed" to the game while blocked. That should cover VODKA's keyboard (**inferred**). Blocks lapse by themselves if
  the plugin stops. Pads read directly over USB/HID are not held back.
- Use `keyboardHandlerRegister`, `blockGameKey` for the menu's keys only, and `blockGameInput(VH_BLOCK_PAD_NAV)`.
- **On VISE**, ViceHook's `getPadState` always said "no controller" in ViceEditor (**seen here**). ViceEditor reads
  `xinput1_4.dll` directly, and the trainer should do the same there.
- **Kerosene** (`src/pads.cpp:1-37, 727-760`) adds its own PlayStation/Switch pad support, and still lets you drive or
  walk with the menu open.
- **nModMenu** (`src/core/input_block.rs`, 2,106 lines) combines several hooks, including fixed game addresses.
- **VISE menu** (`overlay_d3d11.cpp:254-346`) replaces the host program's `GetAsyncKeyState` import.

### Structure

| | Kerosene | nModMenu | VISE menu | ViceMenu |
|---|---|---|---|---|
| Language | C++17 | Rust 2024 | C++20 | C++ |
| Loads as | ViceHook plugin | Native mod that looks up ViceHook functions | VISE plugin | ViceHook plugin |
| Game calls run on | ViceHook script, plus a second script for slow jobs | ViceHook-supplied entry points and own hooks | Queue run on VISE's script thread | ViceHook script |
| Adding an option | One line: `.action("Instant Repair", ...)` (`src/vehicles.cpp:1159`) | Edit a tab's row list, view and handler (`src/core/tab.rs:113`) | One `make_action(...)` row (`trainer.cpp:12738`) | One list entry (`menu/pages/vehicle.cpp:6-60`) |
| Hotkeys | Any row | Yes (`src/core/binds.rs`) | Up to 64 | Any item |
| Settings | `settings.ini` | `ModMenu.ini` | JSON in `%LOCALAPPDATA%\VISE` | `ViceMenu.ini` |
| Reload while playing | Through ViceHook | Not established | VISE reloads plugins | Through ViceHook; Lua too |

## 5. Features

Key: **G** = the repo says it was seen working in the game. **Y** = present; no per-feature in-game claim was found or
checked. **-** = not found or not checked. VISE's README calls its natives "100% verified", but that mostly means checked
in the game's binary; its `docs/live-verification.md` covers live checks for v0.6.0. nModMenu's screenshots show it
running, and its source comments mostly say "verified statically".

| Feature | Kerosene | nModMenu | VISE menu | Native or function |
|---|---|---|---|---|
| God mode | Y | Y | Y | `SET_ENTITY_INVINCIBLE` 0x3BD903475A3C78C9 |
| Never wanted | Y | Y | Y | `SET_MAX_WANTED_LEVEL` 0x11DC91E6D75B42D3, `CLEAR_PLAYER_WANTED_LEVEL` 0x6D738559B1B46693 |
| Set wanted level | Y | - | Y | 0x88C97E5E37D82C5F (`VI_RAISE_PLAYER_WANTED_LEVEL` in ViceHook) |
| Run speed | Y | Y | - | `SET_PED_MOVE_RATE_OVERRIDE` 0x5AF5C62EF7A407F0 |
| Super jump | G | Y | Y | No native found by Kerosene; it pushes the player |
| Noclip | Y | Y | Y | `SET_ENTITY_COORDS_NO_OFFSET` 0x53E25C7ADC65CCAE is the likely basis |
| Model changer | G | - | - | Not traced |
| Spawn vehicle | G | Y | Y | ViceHook `spawnVehicle` |
| Repair | G | Y | Y | `SET_VEHICLE_FIXED` 0x562E51A9867EED7D and health calls |
| Vehicle paint | G | - | - | Not traced |
| Saved vehicles | Simulator only | Y | Y | Project code |
| Boost | Y | - | - | `SET_VEHICLE_FORWARD_SPEED` 0x60ED09180606D50B |
| Give weapons | Y | - | - | ViceHook `giveWeapon` |
| Infinite ammo | Y | - | Y | `SET_PED_INFINITE_AMMO_CLIP` 0x494358BE0455E1F9 |
| Teleport to waypoint | Y | Y | Y | `IS_WAYPOINT_ACTIVE` 0x3954A11BDFD4E440, waypoint position 0x3C0878C4D64CF2F8 |
| Set time | "Done" | Y | Y | `SET_CLOCK_TIME` 0x04D21127C5AD3A60 |
| Weather | "Done" | Y | Y | ViceHook `SET_WEATHER_TYPE` 0x01F6A4A5A6E8B0E5; VISE 0x5E2192A205C1C357 |
| Game speed | "Done" | - | - | `SET_TIME_SCALE` 0xAF7AB7A9697D509F |
| Freeze / clone / delete people | G | - | - | Not traced |
| Traffic and crowd density | Y | - | - | 0x03D84ECC9F9C8B14, 0x20E10293D13ADD21 |

Kerosene's claims are in `docs/FEATURES.md`. "Done" is its own word there and doesn't say "works in game".

Three differences from GTA V when porting code: vehicle and ped names use a 64-bit hash rather than joaat, entity handles
are 16 bytes, and headings are in radians. Teleports can also fail silently; ViceMenu's `teleport()`
(`menu/menu.cpp:199` onward) checks the result and retries, and is worth porting.

## 6. Licences

Kerosene, nModMenu, VISE and ViceHook are all MIT. Code can be reused if their copyright and licence text stay with it.

- ViceHook's native list derives from the ScriptHook VI NativeDB, CC BY 4.0: credit it.
- Location lists from gtadb.org in Kerosene and nModMenu are CC BY 4.0: credit them.
- **Don't ship:** nModMenu's `fonts/GTAArtDeco-*.ttf`, `assets/vehicle_thumbs.pak`, `assets/weapon_art.pak` and
  `attachments.pak`; Kerosene's `data/pricedown` letter images and banners. MIT on the code doesn't cover Rockstar's or a
  font maker's work.
- Kerosene credits some GPL projects as research only. Don't copy from those.

## 7. Risks

- **Game updates.** Native hashes tend to survive better than fixed addresses. The plan uses only natives and ViceHook
  functions; game sounds would need a fixed address, so they wait until stage 3. Check the build stamp `1794606036` at
  start and stay off otherwise.
- **Host updates.** ViceHook promises never to remove or change an exported function (`STABILITY.md`). VISE's copy
  follows it with gaps.
- **Online.** ViceHook shuts itself down if BattlEye or EasyAntiCheat is loaded (`src/core.cpp:60-65, 1037-1110`).
  Kerosene and nModMenu have an offline-only notice and rely on ViceHook. No anti-cheat check turned up in a search of
  VISE's `core` and `plugins` folders, so the trainer should do its own. The game's network natives return 0 in this build
  according to VISE's notes, so they can't detect online play.
- **Saves.** Spawned vehicles, wanted changes and teleports during missions can break a mission or be saved. Back up saves,
  keep toggles off at start, and include "Turn everything off".

## 8. Not proven yet

1. That ViceHook's key blocking works on the VODKA version now installed.
2. That one `.asi` loads and draws on both ViceHook and VISE's copy.
3. That `blockGameKey` and pad blocking have any effect on VISE. The functions exist there; the effect wasn't confirmed.
4. The vehicle health scale (1.0 or 1000).
5. Every "G" in the table: those are the projects' claims.

Stage 0 settles 1 to 4.

## Search log

**Source read** (shallow clones, never built or run)

| Project | Commit |
|---|---|
| Kerosene v0.14.5-alpha | `b7c889337af42b31fd467815cd65faa8f42b17cd` |
| nModMenu v1.2.1 | `e659d3c0b50445b8d7d2381003fbeed6cb8b134d` |
| VISE, after 0.9.7 | `ea3b8f544f7cdbeaa08ee7c50b55eaad99332952` |
| ViceHook 0.30.0 | `6ae555e29313f30c34d3688b5dc26e7fbcd0ff2e` |
| VODKA 0.8.1 (older local copy) | `da4549a766325faecbd58d7c0b830b1614d2b44b` |

**Local evidence:** `VODKA\mods\ViceHook.log` (ViceHook 0.20.0 on VODKA: 6,820 natives bound, overlay ready, pads
read); `ViceEditor\DESIGN.md` (pad problem on VISE); `ViceEditor\src\vise\host_vise.cpp`; `docs\ui-design-system`.

**Native databases**

- Merged list (`natives-gta6-merged.json`): 15 core hashes queried, 15 found. They cover vehicle fixed, engine, body, tank,
  dirt and tyre; invincible; max and clear wanted; coords; waypoint active and position; time scale; clock; infinite clip.
- OnlyMoisties `natives.tsv`: `SET_VEHICLE_FIXED` and `SET_CLOCK_TIME` found. `SET_VEHICLE_ENGINE_HEALTH`,
  `VI_RAISE_PLAYER_WANTED_LEVEL`, `_GET_WAYPOINT_COORDS` and `SET_WEATHER_TYPE` not found by name; names may differ there.
- ViceHook `natives.h`: used for the names and argument lists above.

**Decompile:** greps for the engine, fixed and body hashes, and for `SET_VEHICLE_ENGINE_HEALTH`, gave 0 hits. The searches
had time limits, so this doesn't show they are absent. The health-scale evidence comes from VISE's
`docs/re-deep/vehicle-physics-controls-1.0.2.1.md`.

**ViceHook exports compared with VISE's copy:** 317 against 212.

**PortWatch** (`/api/lab/mods`, 2026-12-22, 323 mods): "trainer" 30, "mod menu" 22, "menu" 156, "simple trainer" 0. Also
worth a look: Octane (a trainer on ViceHook), VI Trainer, Veyron (native-inspired look). Not read in depth.

**Anti-cheat names** in VISE `core` and `plugins`, nModMenu `src` and Kerosene `src`: 0 hits.

**Web:** one search for Simple Trainer V's defaults: F3 opens, numpad 8/2/4/6/5/0 navigates. The hits were community pages,
not the trainer's own readme, and gave no pad defaults
([tenkeyless version](https://www.gta5-mods.com/de/misc/simple-trainer-tenkeyless),
[keyboards without a numpad](https://nl.gta5-mods.com/misc/simple-trainer-for-gta-v-better-controls)).

**Not done:** menyoo-dx12 wasn't reviewed; the game's text tables weren't searched, since no option here depends on them;
features marked "-" were not searched exhaustively.
