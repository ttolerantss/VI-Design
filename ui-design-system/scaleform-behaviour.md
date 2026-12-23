# Scaleform (AS3) behaviour

Pass 3. Covers what the ActionScript 3 bytecode inside the game's GFx movies does, and what it doesn't do.
Labels as in README.md: [C] read from the bytecode (class/method/constant quoted), [I] inferred, [?] unknown.

## 1. Method
- `scripts/abcdump.py` is an AVM2 parser and disassembler written from Adobe's *AVM2 Overview* (abcFile layout, ch. 4; instruction set, ch. 5). The opcode table was checked against the RABCDAsm and JPEXS opcode lists, which were read but not run.
- It also has a small stack evaluator for class static initialisers. That recovers literal constants, `Vector.<Number>` ease tables and `Hash.atStringHash("…")` arguments; they land in each class's `static_values`.
- Input: the 58 carved non-font, non-static-loading-screen GFX movies (`work/work/files_data`, the same bytes as `data/ui/scaleform/*` in data.rpf).
- Output: `data/abc/<offset>_<movie>.json`, one file per movie. Each file holds the string pool, every class (super, interfaces, instance/static traits with types and constant values, `static_values`) and a full disassembly for the `rockstar.*`, `general.hud|phone|minimap.*`, `scaleform.*`, `*.Main` and `vehicle_instruments.lib.*` classes.
- Totals: 58 movies, 828 class definitions (363 distinct names), 7,172 methods.
- `data/abc/_uppercase_identifiers.txt` lists 403 upper-case identifiers from the string pools, for name brute-forcing.
- `data/abc/_new_color_names.tsv` holds **17 colour-table names not resolved before** (listed in §7).

```
python -I scripts/abcdump.py <movie.gfx> data/abc/<name>.json --disasm "<class regex>"
python -I scripts/abcdump.py <movie.gfx> --summary
```

## 2. Big picture [C]
- **There is no AS3 list, scroll, tab, menu or focus-navigation code in any movie.**
  - No class or string in the 58 movies contains scroll / tab / list / focus / select logic. The only hits are `TextFieldEx` selection-colour setters, `Highlight*` drawing classes and the `SELECT` input-icon label.
  - The pause menu, settings, store, map frame and phone lists are fwui element trees (RBF0) laid out and animated by native code. Scaleform only draws them: each element is a `flash.display.Sprite` (`rage__fwuiDisplayObjectBehavior`).
  - So list scrolling, focus movement and tab switching follow the RBF0 data (ScrollViewer, TabHeaderControl, `rage__fwuiInputMessageItemNavigatePage`, AnimationNodeGraphs) and native code. Their algorithms are **not** in AS3 [C absence]. The native fwui class names are hashed in the exe; 0 hits for `ScrollViewer|TabHeaderControl|ItemNavigatePage` in the decompile's frontend folder [?].
- **AS3 is a thin renderer.** Every movie's document class extends `rockstar.core.Gfx` (a `Sprite`).
  - The engine bridge is `rockstar.core.ExternalInterface.call(hash, …)`, which prepends `"RAGE"`.
  - Hashing goes through the native side: `Hash.atStringHash`, `atLiteralStringHash`.
  - Colours: `ColorStore.getRGB/getARGB/getColorFromShortCode` → `fwuiColorStore.GetRGB` / `.GetRGBA` / `.GetColorFromShortCode`.
  - Styles: `StyleManager.acquireStyle` → `fwuiStyleManager.AcquireStyle`.
  - Sound: `Gfx.processSound` → `Gfx.ProcessSound`. No AS3 class calls it, so UI sounds are triggered natively.
- **Animation is frame-based at 30 fps** (`Compass.SECONDS_TO_FRAMES = 30`; every movie header says 30 fps). Eases are **pre-baked per-frame lookup tables** (`Vector.<Number>`), stepped from an `ENTER_FRAME` handler. Tweens are not computed at runtime. The one exception is `rockstar.tween.ease.Quad` (`easeIn/easeOut/easeInOut(t,b,c,d)`, the standard Penner quad).

## 3. Style system in AS3 (`rockstar.fwui.styles.*`) [C]
`StyleManager.acquireStyle(hash)` receives a flat array from native code and builds `StyleProperty` objects by class hash. Each factory consumes fields in this order:

| Property (class hash string) | Field order |
|---|---|
| `fwuiLayoutParamStyleProperty` | leftMargin, topMargin, rightMargin, bottomMargin, maxWidth, maxHeight, width, height, minWidth, minHeight, widthContentMode, heightContentMode, horizontalAlignment, verticalAlignment, flowDirection |
| `rage__fwuiTextStyleProperty` | font (string "$fontN"), hAlign, vAlign, fontSize, truncationType, aaType, letterSpacing, lineSpacing, paragraphStyle, autoSize |
| `fwuiStrokeStyleProperty` | hinting, scalingType (NORMAL/HORIZONTAL/VERTICAL/NONE), joinType (ROUND/BEVEL/MITER), capType (ROUND/NONE/SQUARE), thickness, miter, fill parameters |
| `fwuiFillStyleProperty` | fill type (1 = solid, 2 = gradient, 3 = image), then parameters |
| solid | colorId (colour hash), alpha |
| gradient | type (LINEAR/RADIAL), spread (PAD/REFLECT/REPEAT), matrix a,b,c,d,tx,ty, stopCount, then per stop `(ratio 0–1 ×255, colorId, alpha)` |
| image | textureData, txdId, textureId, repeat, smooth, matrix |

Enum orders [C, from the `get*AsString` switch tables]:
- hAlign: 0 left, 1 right, 2 center, 3 justify.
- vAlign: 0 top, 1 center, 2 bottom.
- AA type: joaat("advanced") → ADVANCED, joaat("normal") → NORMAL.
- paragraphStyle: 1 means `wordWrap`; ≥1 means `multiline`.

Text fill sets `textColor` and the text field's `alpha`. Text stroke calls `TextFieldEx.setOutline(thickness)` and `setOutlineColor((alpha<<24)|rgb)`. Truncation is not applied in AS3 (see typography.md §6).

## 4. Focus / highlight drawing [C]
| Class | Drawing | Constants |
|---|---|---|
| `rockstar.display.Highlight` (menus, map, generic) | `lineStyle(6, 0xFFFFFF, 1, no hinting, NORMAL, caps NONE, joint MITER)`; `drawRect(3, 3, w-6, h-6)`, a square-cornered 6-px white ring drawn **inside** the bounds | THICKNESS 6, OFFSET 3, COLOR 0xFFFFFF, ALPHA 1 |
| `rockstar.display.HighlightPhone` (phone, HUD) | rounded rect, round caps and joints, white, inset by thickness/2 | `_thickness` 3 (ctor halves it for the offset), `_diameter` (corner) 96 |
| `rockstar.display.MessageBubbleHighlight` | same outline around a chat bubble with tail | radius 24, thickness 3, tail 16×32 |
| `rockstar.display.MessageBubble` | chat bubble: solid or 2-stop linear gradient fill (alphas [1,1], spread pad), optional outline (colour, thickness, alpha 0–100); the outgoing tail flips side | `_radius` 24, TAIL_WIDTH 16, TAIL_HEIGHT 32, DEFAULT_COLOR 0xFFFFFF; bit flags 1…4096 |
| `rockstar.display.Glow` | `GlowFilter` wrapper (colour from ColorStore, alpha, blur, strength, quality 0/1/2 → LOW/MEDIUM/HIGH) | — |

The highlight geometry doesn't move by itself. Native code resizes it (`width`/`height` setters redraw) and repositions it per focused element. How that movement is eased is in the RBF0 animation graphs [I-high].

## 5. Motion constants found in bytecode [C]
All at 30 fps. "Frames" means `ENTER_FRAME` ticks.

**Named bezier tables (`general.hud.WantedStar`, 50 samples, `t = i/50`, i = 0…49):**
- `EASE_IN_040_000_059_100` = cubic-bezier(**.40, 0, .59, 1**). Checked: max error 0.0008 against a computed bezier. This confirms the PSIN motion token as the runtime standard curve.
- `EASE_IN_028_000_000_100` = cubic-bezier(**.28, 0, 0, 1**), max error 0.0005.
- `general.hud.WantedStars.EASE_OUT_IN_000_082_020_100`: a 100-sample out-then-in curve built on (0, .82, .2, 1). It drops 1 → 0 over frames 0–51, then rises 0.37 → 1.
- `EASE_WARNING_ALPHA` [0, .253, .687, .872, .95, .988, 1, …mirrored] and `EASE_WARNING_SCALE` 1 → 1.1 → 1 (12 frames, a pulse).

**Input prompt icon (`rockstar.input_icons.InputIconV2`, also in HUD/map/generic)**
- `ENABLED_EASE` alpha [.223, .506, .758, .933, 1] (5 frames ≈ 167 ms).
- `PRESSED_EASE` [.407, .788, .918, .981, 1] (5 frames), with `PRESSED_SCALE` 0.8.
- `MASH_EASE` 9-frame scale dip 1 → .8 → ~1.
- `HOLD_EASE` 59 frames: 15 at 1, then easing to 0.8.
- `WIGGLE_OFFSET` x px [1.52, 3, -1.55, -6, -3.32, 3.1, 6, 5.24, 2.96, 0.85, 0] (11 frames).
- `HINT_ANIMATION` 41 frames: hold, then a dip to .8 and recovery.
- `GUTTER_FADE_ANIMATION` 16 frames [0, .01, .04, .08, .14, .22, .32, .44, .56, .68, .78, .86, .92, .96, .99, 1].
- `ROTATE_DURATION` 360, `COMPLETION_GLOW_ALPHA` .5, glow scale .68 (no gutter) / 1.0, icon offset (-32, -32) → 64-px icon.
- Colours: COLOR_PROMPT_NEUTRAL, COLOR_PROMPT_PRESSED, COLOR_PROMPT_GUTTER_BACKGROUND, COLOR_STROKE_DARK, COLOR_STATE_DISABLED, COLOR_THEME_ACCENT_PRIMARY.
- `InputIconHint`: `SCALE_EASE` [.62 … 1] (12 frames) and `ALPHA_EASE` [1, 1, 1, .334, … 0] (12 frames), a pop-in ring that fades.

**Wanted stars (`general.hud.WantedStar(s)`)**
- MAX_STARS 6, STAR_SPACING 72, offset (32, 32).
- Durations in frames: COLOR_CHANGE 6, GLOW_FADE_IN 6, GLOW_FADE_OUT 30, WARN_FADE_IN 6, WARN_FADE_OUT 30, REVEAL_MOVEMENT 6, REVEAL_ALPHA 3, WIGGLE 10 (amplitude 7.626, frequency 0.5).
- Flashing delta 1/30. BACKGROUND_ALPHA 0.3.
- Colours: COLOR_WANTED_STAR_{BACKGROUND, OUTLINE, ACTIVE, INACTIVE, HEAT}.
- States: OFF, PRE_ARRIVAL, IN_PURSUIT, LOST_VISUAL, HEAT.

**Compass (`general.hud.Compass`)**
- Content 1145 wide, 5–18 tall; outline 11–24; glow 30–66.
- `SIZE_TWEEN` [0, .071, .471, .687, .826, .897, .95, .977, .995, 1] (10 frames; nearest bezier (.28, 0, 0, 1), error 0.023, so [I]).
- DURATION_NORMAL 9, DURATION_SLOW 12, pulse loop 60 / move 45 / fade-in 15 / fade-out 21, escaped 60 frames.
- Alpha: inactive 0.3, active 1, pulse max 0.6.
- Edge fade gradients 34 px wide at minimum height and 10 px at maximum.
- Police flash sequence uses `WantedFlashes` (COLOR_RADAR_POLICE_RED/BLUE and their _DARK pairs).

**Cash counter (`general.hud.CashCounter`)**
- Style HUD_STATS_CASH / HUD_STATS_CASH_DISABLED; outline 9 px COLOR_EFFECT_OUTLINE.
- Count-up: wait 5 frames, then 10 frames (fast: 0 + 7). Each frame adds `round((goal - shown) / framesLeft)`, which is linear.
- Prefix "$"; thousands separated with ",".

**Other HUD widgets**
- `ThreatRing`: RADIUS 862, MAX_THREATS 16.
- `Threat`: `GLOW_FADE` 25-frame table, triangle scale 1–1.5.
- `MissionCompleteStinger`: 80×80, loop frames 30–59.
- `Meditation`: centre (1920, 1080), ellipse 1608×768.
- `MeterMicrogame`: stroke 3, alphas .15/.70.
- `Waveform`: 20 bars, 3 px wide, 2 px gap, played alpha 1, unplayed 0.5.
- `RelationshipComp`: 64×64.

The stage space confirms the 3840×2160 authoring space (Meditation centre 1920, 1080) [C].

## 6. Per-movie inventory (classes / methods / strings)
| Movie | Classes | Methods | Notes |
|---|---|---|---|
| platform_xbsx/hud Main | 91 | 779 | Compass, ThreatRing, WantedStars, CashCounter, Reticle (17 reticle classes), AIAssistant, Meditation, MeterMicrogame, MissionCompleteStinger, Highlight, HighlightPhone, MessageBubble, Glow, Waveform, InputIconV2/Hint/Target, styles, ColorStore, ease.Quad; loads `blip.gfx` at runtime |
| map_scripted_movie | 81 | 590 | blip classes (relationship/temperament/payment-app), WantedStars, CashCounter, Highlight, InputIcon, styles |
| generic_movie | 45 | 275 | Highlight, Swatch/HueSwatch (colour pickers), `fwui.display.Image` (Loader), InputIcon, blips |
| general/phone Main | 30 | 166 | Highlight, HighlightPhone, MessageBubble(+Highlight), Waveform (voice notes), PaymentApp tier animations, TaxiAppSplash |
| input_icons | 44 | 151 | `Main_Button_N` sprite assets only; InputIconV2 loads `input_icons.gfx` and picks `platform_<os>.input_icons.Main_Button_<id>` |
| startup/blip, credits, controller_test, drone_overlay, decoration_text, square | 18 / 7 / 12 / 8 / 5 / 7 | | |
| loading_screen_* (13 animated + spinner) | 7–8 each | 41–47 | `Main_Animation` timeline only |
| vehicle instruments (30+) | 3–21 | 19–280 | `vehicle_instruments.lib.*` dial base classes (Radial/Linear/Horizontal/Numerical/Animated dial) |
| gfxfontlib_* | | | `Main_<face>` `FontAsset` classes; the Main class just references them |

## 7. Names recovered for other passes [C]
The AS3 string pools give 17 `main_colortable` hashes that had no name. All are listed in `data/abc/_new_color_names.tsv`:
- COLOR_METER_TRACK_MICROGAME #8B727B, COLOR_PROMPT_GUTTER_BACKGROUND #ABABAB
- COLOR_RADAR_POLICE_BLUE #0066FF, COLOR_RADAR_POLICE_BLUE_DARK #003A91, COLOR_RADAR_POLICE_RED #D8303A, COLOR_RADAR_POLICE_RED_DARK #7B1B21
- COLOR_RETICLE_BUDDY #26F7DB, COLOR_RETICLE_CRITICAL_HIT #FFF72E, COLOR_RETICLE_DEAD #888888, COLOR_RETICLE_FATALLY_WOUNDED #AF1E3B
- COLOR_RETICLE_LOCK_ON_ACQUIRING #FEB101, COLOR_RETICLE_LOCK_ON_LOCKED #FF0000, COLOR_RETICLE_LOCK_ON_NOT_LOCKED #2EB95A
- COLOR_RETICLE_SHOT #F9F9F9, COLOR_RETICLE_SPORT_BALL #FD8AB4, COLOR_SPOTTING #FEB101, COLOR_TULIP_NEEDLES_DEFAULT #DC0711

## 8. Still unknown
- Native fwui list/scroll/tab/focus algorithms: scroll step, wrap-around, page size, repeat delay [?]. Use the RBF0 ScrollViewer and AnimationNodeGraph data, or observe in game.
- `truncationType` values and when the engine calls `TextFieldEx.setTruncate` [?].
- The meaning of the `sub_145a7ea80` flag that selects the EN `$font27` variant [I: regional alternate font].
