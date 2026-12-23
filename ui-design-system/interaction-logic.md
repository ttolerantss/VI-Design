# Interaction logic: lists, menus, tabs (pass 4)

Build: Xbox Series 1.0.2.1. Machine-readable values: [`data/interaction.json`](data/interaction.json).
Labels: **[C]** confirmed (VA, file or value given), **[I]** inferred (with confidence), **[U]** unknown.

## Method

All of this is static analysis. Nothing was run.

1. **Input layer.** I extracted `data.rpf` → nested `data/control/common/#2_a568ae90_3557263f88ce0394` (PSIN) with `rpf9tool.py extract --nested`.
   - `scripts/input_processors.py` decodes all 41 step processors (struct `0xc6240ef8`) and 1,154 ActionMappingDescription rows (input → processor hash).
   - Enum names come from the PSO schema (`psoschema.1.0.2.1.schema.json`).
2. **Widgets.** I followed the PSO `x-registerFn` → factory → ctor → vtable for:
   - `uiScreenNavigationBehavior`
   - `rage::fwuiScrollViewer`
   - the linear item container
   - `uiScreenTabControlBehavior`

   I then read the vfuncs in the q8j decompile and checked vtable slots against the exe with my own PE reader (no third-party binaries).
3. **Data usage.** `scripts/nav_props.py` aggregates property values over the 1,303 exported layout XMLs. That shows which values Rockstar actually uses, not just the code defaults.
4. **Prior art and other sources.** I swept the native DBs, mod source, PortWatch and the awesome list / rea README (see the search log).

## 1. Key / stick repeat [C]

Repeat is produced by the **input-mapping step processors**, before the UI sees anything. The list widgets just receive extra `ItemNavigateAll` messages.

How a step works:
- It waits for its Conditions (trigger on source index: `1 DOWN, 2 UP, 3 PRESSED, 5 RELEASED`).
- It runs for `Duration` ms.
- Flag bits (enum `0x859644a3`): `1 STOP, 2 WAIT, 4 ACTIVATE, 8 REPEAT_STEP, 16 NEXT_STEP`.
- A `RepeatTimeCurve` (CurveLib, `13 = TYPE_EXPONENTIAL_IN`) ramps the step time from `Duration` to `RepeatTargetDuration` over `u16@36` ms.

| Processor | Used by | Steps (Duration, flags) | Meaning |
|---|---|---|---|
| `0x63e25320` (54 rows) | FRONTEND_NAV_UP/DOWN/LEFT/RIGHT, GAME_MENU_UP/DOWN/LEFT/RIGHT, GAME_MENU_STICK_*, GAME_MENU_RIGHT_STICK_*, FRONTEND_MAP_NAV_*, MAP_MENU_LEFT/RIGHT, HUD_QUICK_SELECT_STICK_*, RADIAL_MENU_SLOT_NAV_NEXT/PREV, quick-select audio skip | PRESSED 0 [WAIT, ACTIVATE] → DOWN **350** [WAIT] → DOWN **150** [WAIT, ACTIVATE\|REPEAT_STEP] | fire on press, wait 350, then every 150 ms; **no acceleration** |
| `0x54bd588a` | SHOP_MENU_LEFT/RIGHT (+stick) | press → 200 → curve EXP_IN 200→**80** over **3000** ms → 80 repeat | accelerating |
| `0xdf2290a9` | GAME_MENU_INCREASE/DECREASE_SLIDER | press → **150** → **75** repeat | slider |
| `0x996b3358` | (no rows in this file) [U] | press → 350 → EXP_IN 300→75 over 3000 → 75 | accelerating list |
| `0x9bf69f5c` | (no rows) [U] | 20 → 150 → 150 repeat | |
| `0x96d04da8` | ACCEPT/CANCEL, GAME_MENU_TAB_LEFT/RIGHT, FRONTEND_LB/RB/LT/RT | basic, no steps | **no repeat** |

Timing of the first repeat: step 3 is WAIT+ACTIVATE, so it waits its full 150 ms before firing.
- First repeat at **≈500 ms** after the press [I-high]. The alternative reading, 350 ms, is [I-low].
- After that, one repeat every 150 ms.

```text
// d-pad / stick menu nav (processor 0x63e25320)
onPress:            emit(dir)
held >= 350 ms:     arm
every 150 ms after: emit(dir)          // 1st repeat ≈ 500 ms after press
// accelerating variant (shop L/R, 0x54bd588a)
interval(t) = 200 + (80-200) * expIn(clamp(t/3000,0,1)); after 3 s → 80 ms
```

## 2. Stick → navigation [C]

| Path | Rule | Source |
|---|---|---|
| Stick/d-pad as nav **buttons** (`uiInputContextNavigateAllAction`, `NavigateAction`) | axis is "down" when \|v\| ≥ **0.5**. JustPressed = down && !wasDown. | `sub_142252730`, `sub_1452d2920`, `sub_140763780` |
| `rage__fwuiInputMessageAnalogMove` (cursor / free scroll) | \|v\| ≤ **0.2** → 0; 0.2 < \|v\| ≤ 0.5 → ±2; \|v\| > 0.5 → ±4 | `sub_142a2b660` (via `sub_142a29b10`) |
| Message type `0xf27210c7` | int value → `trunc(v*1000)` | `sub_142a29b50` |

- The deadzone is checked per axis. No radial deadzone was seen [U].
- Hold actions: with `assumeCollisionDelay` and no `delayDuration`, the delay is **250 ms**. The timeout is 3000 / 1000 ms (`sub_1422532f0`) [C].

## 3. List navigation and wrap [C]

`uiScreenNavigationBehavior` (vtable `0x1461b9f10`, size 440, NavData @+120, Flags @+0x158). Its `vf21` = `sub_14232fe90` reads the message:
- NavigateAll gives `int8 dx,dy` at +0x10/+0x11.
- `sub_14232ffc0` then routes it:
  - no children and no items → scroll-only (`sub_1423306e0`)
  - items → linear (`sub_1423303f0`)
  - otherwise → spatial (`sub_142330070`)

**NAV_FLAGS** (enum `0x3274685f`):

| Value | Flag | Bit mask |
|---|---|---|
| 1 | WRAPPING_X | 0x2 |
| 2 | WRAPPING_Y | 0x4 |
| 3 | RAYCAST | 0x8 |
| 7 | RESTORE_FOCUS_ON_NAVIGABLE_NAV | 0x80 |
| 8 | TAKE_NAVIGABLE_FOCUS_ON_FOCUS_HINT | |
| 9 | INSTANT_SCROLL_ON_FOCUS_HINT | |

How often layouts set them:

| Flags value | Layouts |
|---|---|
| WRAPPING_Y | 54 |
| WRAPPING_X | 14 |
| Y + INSTANT_SCROLL | 9 |
| X + Y + INSTANT_SCROLL | 8 |
| RAYCAST | 6 |
| RESTORE_FOCUS | 5 |
| X + Y | 2 |
| NONE | 2 |

The linear container step is `class_14631ad00::vf97` (`0x142a3d620`) → `sub_142a364b0`:

```text
step(list, d):                              // d = ±1 from NavigateAll
  vertical = list.isVertical                // sub_142a3b620
  if !vertical and layoutDir == RTL: d = -d // f0x68 == 2  [I-medium]
  wrap = NavData.Flags & (vertical ? 4 : 2)
  i = focus + sign(d)
  while 0 <= i < count:                     // sub_142a365b0
      if item[i].focusable: return i        // unfocusable / hidden items are skipped
      i += sign(d)
  if !wrap: post BoundaryEvent(focusX, focusY, dx, dy); return NOT_CONSUMED  // focus stays
  return d > 0 ? firstFocusable() : lastFocusable()   // sub_142a36650 / sub_142a366b0
```

- **Wrap off by default.** It is opt-in per navigable.
- Whether a held repeat wraps: no press-vs-repeat check exists anywhere in this path, so a held stick wraps and keeps cycling (`wrap_only_on_fresh_press = false`) [I-medium].
- Spatial grids (`sub_142330920`) pick the nearest candidate by squared center distance (center = pos + size·0.5, `sub_1423308a0`). With WRAPPING flags they recurse from the opposite edge.

## 4. Scrolling (rage::fwuiScrollViewer) [C]

Vtable `0x146311fe0`, size 1248, factory `sub_145912980`, ctor in `network_145912980.cpp`.

Fields and defaults:

| Field | Offset | Code default | Typical layout value |
|---|---|---|---|
| `ScrollBoundryBegin` / `End` | +896 / +900 | 0 | **2** (25/23 layouts); 1 ×12; 3 ×4 |
| `Duration` | +904 | hash `0x6751cd87` [U name] | |
| `MomentumType` | +932 | **-1 = no tween, instant jump** | **EASE_quadratic_EO** ×56 |
| `MomentumDurationId` | +936 | `SHORT_SINE` (0.25 s) | **LONG_SMOOTH = 0.75 s** ×54 |

Follow-focus with padding (`sub_142a3f5c0` → `sub_142a3f730`):

```text
onFocusChanged(newIdx, dir):
  if dir < 0: t = max(newIdx - ScrollBoundryBegin, 0)
  else:       t = min(newIdx + ScrollBoundryEnd, count - 1)
  skip zero-size / unfocusable items while moving t toward newIdx
  scrollMinimallySoThat(item[t].rect inside viewport)  // x: sub_14585e610, y: sub_14585e620
```

Tween (`vf115` start = `0x142a2a4e0`; `vf128` tick):

```text
startScroll(delta):
  if MomentumType == -1 or MomentumDurationId == 0: jump; return   // sub_142a3dc40
  base = target; remaining = delta; t0 = now_ms                    // restarts from current pos
tick:
  dur = DurationStore(MomentumDurationId) * 1000                    // sub_142a3f2b0
  e = ease(min((now - t0)/dur, 1), MomentumType)                    // sub_140427cb0
  pos = base + remaining * (1 - e)                                  // quadratic EO: e = t*(2-t)
```

Other scrolling details:
- HasItemsAbove/Below use a 0.01 px epsilon (`sub_142a3f300` / `sub_142a3f330`). Each flag change fires a property event (`sub_145800150`).
- `ResetScrollOnContentChange` is true in 15 layouts.
- `SeamlessScrollViewer`: `CentralizeFocusItem` true ×3, `MaxObjectsToDisplay` 5/3, item scroll `HUD_QUICK_SELECT_ITEM_SCROLL` = 0.1 s.

Row entrance:
- `list_item_slide_down_and_fade_in`: OFFSET_Y −20 → 0, 0.2 s, `cubic-bezier(.28,0,0,1)`.
- Children are staggered by **0.033 s** (`PlayAnimationInChildren … stagger 0.033`, `DelayBetweenChildren 0.033` ×7) [C].

## 5. Tabs (uiScreenTabControlBehavior) [C unless marked]

Vtable `0x1461ba3e0`, size 728. Factory `sub_14232a0a0`, ctor in `control_14232a0a0.cpp`.
- `PrimaryMode` @721 (ctor = 1) selects the message via `sub_14232af60`:
  - 1 → `ItemNavigatePage` (`0x0095f643`): FRONTEND_LB −1 / RB +1
  - 0 → `ItemNavigatePageSecondary` (`0x366a3efb`): LT / RT
- `vf21` (`0x14232aa60`): data > 0 → next (`sub_14232bdb0`), < 0 → prev (`sub_14232be00`). Page size is 1 tab. The message is always consumed.

```text
next: if cur == count-1: if !Wrap: stay; else cur = 0   else cur++
prev: if cur == 0:       if !Wrap: stay; else cur = count-1   else cur--
```

- `Wrap` @722 is not set in the ctor. The only layout that sets it uses `false` → default **no wrap** [I-medium].
- LB/RB **do not repeat** (processor `0x96d04da8`).
- `StartingTab` 0. `TabHeaderControl` `InitialTab` is 0 or 1.

## 6. Focus memory [C]

- Moving into a child navigable with `RESTORE_FOCUS_ON_NAVIGABLE_NAV` (Flags bit 0x80, tested as `(int8)Flags < 0`) restores that navigable's last focus: `sub_142330070` → `sub_14232e970(nav,1,1)`.
- Without it, focus goes to the candidate nearest the projected current position (`sub_14232ed00`, `sub_140b45710`).
- Only 5 layouts opt in (e.g. phone `homescreen_main`). Elsewhere, re-entering a list does not remember the row.
- Separately, `uiSetFocusOnNavigableBehavior.FocusIndex` sets an explicit initial focus.

## 7. Mouse / wheel [U mostly]

- The scroll message id (`g_146969c78` = `0xbabe4d6d`) reaches ScrollViewer `vf116`. The offset is scaled by `sub_142a2a480` / `sub_142a2a4b0` (rect x / y). The wheel notch size was not found [U].
- Free scrolling: speed = `DurationStore(ScrollSpeed) × frame_dt × dir(clamped ±1)` (`sub_14232d1c0`).
  - Legal text uses `LEGAL_SCREEN_SCROLL_SPEED` = 6000.
  - `allowFreeScrolling=false` in 12 layouts.
- Cursor hover/click lives in `uiInputCursorInteractionProxyBehavior` / `uiClickable*`. Not analysed [U].
- Kit default [I-low]: one wheel notch = one nav step through the same padding logic.

## Recreation defaults (for the kit)

| What | Value |
|---|---|
| Repeat | 350 ms delay, first repeat ~500 ms, then 150 ms; no acceleration |
| Stick press | ≥ 0.5 |
| Analog deadzone | 0.2 |
| Wrap | vertical lists wrap only if flagged (most main menus are flagged WRAPPING_Y); wrap also happens while held |
| Scroll padding | 2 rows; 0.75 s `ease-out-quad` (`cubic-bezier(.25,.46,.45,.94)` ≈ t(2−t)); retarget from current position |
| Row entrance | −20 px Y, 0.2 s `cubic-bezier(.28,0,0,1)`, 33 ms stagger |
| Tabs | LB/RB ±1, no repeat, no wrap |
| Focus | not remembered unless flagged |

## Pass 4 search log

| Source | Query | Hits |
|---|---|---|
| exe / control PSIN | step processors (struct `0xc6240ef8`) decoded | 41 processors, 1,154 action rows |
| control PSIN | processors with any Duration > 0 | 39 |
| control PSIN | rows → `0x63e25320` (menu nav) | 54 |
| control PSIN | rows → `0x996b3358` / `0x9bf69f5c` | 0 / 0 |
| exe .data | u32 `0xc6240ef8` (step struct) | metadata only, 0 code xrefs |
| decompile (all src) | `f0x28_16` (step runtime hunt) | 1,467 files, too generic: runtime not located |
| decompile | `class_146311fe0::ctor()` (network/, frontend/) | 2 files |
| decompile | `f0x3a4_32\|f0x3a8_32` (MomentumType/Id) | 3 lines (network_142a270a0, frontend_142a3d190) |
| layouts (1,303 XML) | NavData `Flags` | see §3 (WRAPPING_Y 54, X 14, RESTORE 5) |
| layouts | `ScrollBoundryBegin` / `End` | 41 / 39 |
| layouts | `MomentumType` / `MomentumDurationId` | 56 / 54 |
| layouts | `uiScreenTabControlBehavior Wrap` | 1 (false) |
| native DBs (OnlyMoisties natives.tsv, 6,650 lines) | `SCROLL\|CURSOR\|DEADZONE\|REPEAT` in names | 0 |
| native DBs (OnlyMoisties + NotHGM, files) | `KEY_REPEAT\|repeatDelay` / `ScrollViewer\|SCROLL_DELTA` / `NavigatePage\|ItemNavigate` / `deadzone` / `INPUT_FRONTEND_NAV_` / `CURSOR_SCROLL\|SCROLL_UP\|WHEEL_UP` | 0 / 8 / 2 / 16 / 7 / 12 (hash lists only) |
| mod source (11 repos: VISE, larp, vodka, vi-menu, phone-kit, menyoo-dx12, neon-weapon-wheel, app-dock, FruitBasket, FruitBowl, iFruit-Store), files | same six queries | 6 / 3 / 1 / 41 / 2 / 7 |
| mod source | concrete repeat values | phone-kit 0.35 s / 0.07 s; FruitBasket 0.34 s; menyoo-dx12 bumper 420 ms; VISE evdev kKeyRepeat (OS) |
| `natives-ui.md` | all six queries | 0 each |
| PortWatch `/api/lab/mods` (1.35 MB) | repeat / scroll / deadzone / navigat / fwui | 10 / 13 / 3 / 52 / 0 (user-facing mod text; no native timings) |
| awesome-gta6-reverse-engineering README | (main and HEAD) | 404, not retrievable |
| morluto/rea README | repeat / scroll / deadzone / navigat / fwui | 0 each |

Scripts: `scripts/input_processors.py` (step-processor decoder), `scripts/nav_props.py` (layout property aggregator).
