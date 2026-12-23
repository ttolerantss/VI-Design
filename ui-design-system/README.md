# GTA VI UI design system: reverse-engineering notes

This is the target build: Xbox Series "Scarlett" 1.0.2.1 (`game_scarlett_master.exe`), run on PC through VODKA/larp.
The install at `<game folder>` was only read, never written to.

**Goal:** new mod UI that looks *native*, meaning it is drawn by, or indistinguishable from, the game's own fwui/Scaleform pipeline.

## Evidence labels used throughout
- **[C] Confirmed**: read directly from game data or the exe. Every [C] item comes with a file, offset or value.
- **[I] Inferred**: reasoned from patterns, names or measurements, with a confidence of high, medium or low.
- **[3P] Third-party**: comes from a prior-art repo or mod (see prior-art.md), not re-verified here.
- **[?] Undetermined**: not recovered. The blockers are listed below.

## Files
| File | Contents |
|---|---|
| [tech-stack.md](tech-stack.md) | fwui (RBF0 layouts) → Scaleform GFx renderer, data stores, archive locations |
| [tokens.md](tokens.md) / [tokens.json](tokens.json) | colour names and known values, alpha scale, radii, strokes, type scale, motion |
| [typography.md](typography.md) | the 17 font faces, metrics, `$fontN` usage, text-style recipes |
| [layout.md](layout.md) | 2160-px space, safeframes, grids, sizes, the pause-menu grid |
| [iconography.md](iconography.md) | texture dictionaries, vector icons in GFX, input glyphs, reticles, blip emoji |
| [motion-and-sound.md](motion-and-sound.md) | motion tokens, easing curves, visibility animations, sound sets and sound names |
| [components.md](components.md) | the fwui element vocabulary and the reusable styled components |
| [hud.md](hud.md) | HUD surfaces: safezones, feed, toasts, help, reticles, meters, central messages |
| [phone.md](phone.md) | phone OS and apps |
| [pause-menu.md](pause-menu.md) | pause/frontend menu, settings, map, photo mode, store, alerts |
| [other-surfaces.md](other-surfaces.md) | loading screens, credits, vehicle instruments, ATM, laptop, arcade, character switch, in-world prompts |
| [modding-native-ui.md](modding-native-ui.md) | how to add native-looking UI on larpcity/VODKA (+VISE): native calls, asset replacement, overlays |
| [prior-art.md](prior-art.md) | existing UI mods and what each one proves |
| tooling-notes.md | scripts, methods, and credits for every source used |
| [natives-ui.md](natives-ui.md) | **pass 2:** 573 UI-related natives in 14 categories, with hash, params and which working mods use them |
| `data/fwui_styles.json` | all 1,127 decoded style entries from the fwui style catalog. 903 have names (127 added in pass 2), and every colour reference carries its `rgb` |
| `data/main_colortable.json` | **pass 2:** the decrypted colour table: 1,010 colours × 4 columns, 391 named (17 added in pass 3) |
| `data/fwui_styles_resolved_names.json` | style names recovered by brute force: 127 in pass 2 (`resolved`) and 35 in pass 3 (`resolved_pass3`) |
| `assets/colortable.html` | swatch page for the colour table |
| `assets/fonts/` | 17 TTFs converted from the game font library. **Private reference only, see NOTICE.md** |
| `assets/icons/` | SVGs rendered from GFX vector symbols: input glyphs, HUD reticles, blip emoji, phone and map symbols |
| `scripts/` | reproducible Python scripts; run them with `python -I` |
| [screens/README.md](screens/README.md) | **pass 3:** per-screen blueprints (11 recipes: pause menu, settings, map, phone home, phone apps, HUD toast, help text, alert dialog, loading, store, photo mode) and an index of all 1,303 layouts |
| `layouts/` | **pass 3:** every fwui layout as XML plus resolved JSON with solved 2160p boxes, styles, colours, fonts, English text, textures, bindings and animations; `layouts/index.tsv` |
| [motion-specs.md](motion-specs.md) | **pass 3:** all 191 animation graphs as timelines with CSS easing, plus where each is triggered |
| [scaleform-behaviour.md](scaleform-behaviour.md) | **pass 3:** what the AS3 code does (and doesn't): style → Scaleform field mapping, highlight rings, gradients, text extensions |
| [sounds.md](sounds.md) | **pass 3:** UI soundsets, per-action sounds, banks and how to play them from a mod |
| [recreations/](recreations/) | **pass 3/4:** 3840×2160 HTML/CSS recreations (pass 3: pause menu, settings, phone home, HUD toast + help; pass 4: map, store, photo mode, loading, alert dialog, and the phone placed on screen), each with a [C]/[I] table |
| `assets/textures/` | **pass 3:** 2,646 UI textures as PNG with `index.csv` (layout references). **Private reference only, see NOTICE.md** |
| `assets/sounds/` | **pass 3:** 603 UI sounds (.opus). **Private reference only, see NOTICE.md** |
| [assets/reference/README.md](assets/reference/README.md) | **pass 3:** list of in-game screenshots needed to verify the [I] values |
| [interaction-logic.md](interaction-logic.md) / `data/interaction.json` | **pass 4:** native list/tab logic from static analysis: key repeat (350/150 ms), stick threshold, wrap flags, scroll-follow padding and tween, tab paging, focus memory, with VAs and pseudo-code |
| [kit/](kit/README.md) | **pass 4:** component kit: `tokens.css` (generated), `components.css`, `ui-list.js` (game repeat/wrap/scroll/stagger + UI sounds), `index.html` gallery (keyboard, mouse, gamepad), README for VODKA/VISE/FasterMP NUI and plain pages. **Loads private assets, see kit/NOTICE.md** |
| `data/names_pass4_accepted.tsv` | **pass 4:** provenance of every name recovered in pass 4 (352 names + 22 PSO field/type names) |
| [effects.md](effects.md) | **pass 4:** blur, pause-menu post-FX (HUD_PauseMenu stack), fwui glow/drop-shadow/blur filters, text outlines, CSS + WebGL equivalents; values in data/effects.json |
| `data/fontmap.json` | **pass 3:** `$fontN` → face, for all 13 language sheets |
| `data/animations.json`, `data/motion_durations.json` | **pass 3:** animation graphs and the 99 duration tokens / 20 aliases / 3 curves |
| `data/value_conversions.json` | **pass 3:** 193 state → style maps (focus/disabled styling) |
| `data/ui_soundsets.tsv` (+ `soundsets_all.tsv`, `audio_banks.tsv`, `ui_sound_names.txt`) | **pass 3:** 2,265 UI sound rows |
| `data/abc/` | **pass 3:** AS3 dumps of 58 GFX movies, new colour names, identifier list |

## Ten-line summary
1. Every 2D UI surface is a **fwui** layout tree: binary-XML RBF0 with Grid, StackPanel, UIText, UIRectangle, UIImage, Prefabs, Styles, MVVM bindings and AnimationNodeGraphs. It is rendered through **Scaleform GFx** (AS3 movies). [C]
2. Look is driven by **named styles** (578 used in layouts, 1,172 in the catalog). Styles point at **named colours** (`COLOR_*`) whose RGBA live in `main_colortable`. Pass 2 decrypted that file: 1,010 colours, each with 4 columns (default + 3 inferred colour-vision modes). [C]
3. The core palette is confirmed from the table:
   - ink BACKGROUND_DARK **#20202C** and XDARK **#111111**;
   - text XHIGH/HIGH/MEDIUM/LOW **#F9F9F9 / #E6E6E6 / #C4C4C4 / #ABABAB**;
   - accent THEME_ACCENT_PRIMARY **#FD8AB4**, which is also STATE_HOVER;
   - focus STATE_FOCUS **#F9F9F9**. [C]
4. Panels are not flat. They use **vertical gradients** of the same colour (alpha 70%→100%), a 3-px stroke at 30% alpha, and frequently a background blur (`HUD_EFFECT_BACKGROUND_BLUR`). [C]
5. The type family is **GTA Art Deco**: regular, bold, condensed bold, condensed heavy, currency, gamer and monospaced cuts. Phone apps use **Robin Pro**; big stingers use **Pricedown**. [C] faces / [I] mapping
6. The type scale in 2160-p is 52/68/84 for body text, chosen by a user text-size setting. Headers use condensed faces with positive tracking. Text in the world gets a 12-px dark outline. [C]
7. Motion uses short durations (0.1–0.5 s) with a custom cubic-bezier (.40,0,.59,1), and glows fade out over long 1.3–1.5 s tails. [C]
8. Every menu emits sounds from per-menu soundsets: NAV_UP/DOWN, ACCEPT, BACK, NAV_ERROR and others. [C]
9. Input glyphs and reticles are **vector shapes** in GFX movies, not bitmaps. [C]
10. The most native route for a mod is to (a) drive existing UI through natives or the HUD message records (prompts, list menu, the type 7 hint box; see modding-native-ui.md for which have been seen working), or (b) serve a modified RBF0 or styles file through a VFS hook (neon-weapon-wheel ships this). Where an overlay is unavoidable, use the tokens here. GTA V's script Scaleform and DRAW_TEXT/DRAW_RECT natives are gone; only sprite drawing (`_DRAW_SCRIPT_SPRITE_WITH_UV`, at most 400 per frame) remains. [C natives DB / 3P]

### Pass 3 in brief
- **Layouts:** all 1,303 layouts are exported and solved to 2160p boxes (`layouts/`). There are 11 screen recipes (`screens/`) and 4 HTML recreations (`recreations/`). [C structure / I computed positions]
- **Correction:** the UI does slide. The pause blade comes in from x −1088 over 0.2 s, and list rows slide 20 px with a 0.033 s stagger. [C]
- **Fonts:** `$font16` is condensed heavy and `$font19` is Pricedown. The full slot table is in typography.md. [C]
- **States:** focus and disabled looks are style swaps from `valueConversions`, with no tween. [C]
- **Assets:** 2,646 textures, 603 UI sounds and 17 more colour names. Sounds play natively from the feedback contexts, never from AS3. [C]

### Pass 4 in brief
- **Interaction [C]:** menu nav fires on press, repeats after ≈500 ms then every 150 ms (input step processor `0x63e25320`: 350 ms WAIT + 150 ms steps), no acceleration; sliders 150/75 ms; shop L/R ramps 200→80 ms over 3 s; LB/RB/accept/back never repeat. Stick = press at |v| ≥ 0.5, analog deadzone 0.2. Wrap is opt-in per list (`WRAPPING_Y` in 54 layouts); scroll-follow keeps 2 rows of padding with a 0.75 s quadratic ease-out; tabs move ±1, no wrap by default [I-medium]; focus memory only with `RESTORE_FOCUS_ON_NAVIGABLE_NAV`. See interaction-logic.md.
- **Effects:** the pause menu is the animpostfx stack `HUD_PauseMenu` (two half-res Gaussian layers, `#20202C` vignette, grain, gamma, LUT; timecycle −1 EV, contrast 1.25) [C]. The HUD plate blur is an image style sampling a pre-blurred full-screen texture (`0xdd31fa76`) [C]. Blur radii σ 24 px (HUD) / 40 px (pause) at 2160p are [I]. 57 fwui glow/drop-shadow/blur filters and the text-outline presets are [C]. See effects.md.
- **Phone:** no position/rotation/scale native exists in this build [C]; the canvas is drawn into a render target shown on the handset's glass; raise/lower blends are 0.5 s (player raise 0.33 s) [C]. The on-screen pose is a pinhole estimate [I-low]; `scripts/phone_placement.py --quad` turns 4 measured corners into the exact CSS. See screens/phone-home.md.
- **Names:** styles 236→196 unresolved, value conversions 102→92, colours 619→480 unnamed, UI sounds 513→350 (decoy-controlled brute force, ≈2.5e10 candidates; brute-forced names are [I-high]).
- **Recreations:** 5 new pages (map, store, photo mode, loading, alert) plus real input glyphs and prompt strips; fixed two pass-3 rendering bugs (trapezoid clip-path was emitted as invalid `%%` CSS; the selected tab shard was drawn at its authored alpha 0).
- **Kit:** `kit/` turns all of the above into reusable CSS/JS.

## Main blockers (after pass 4)
**Solved in pass 3:** texture pixels (2,646 PNGs), the `$fontN` → face map (`data/language_sheets`), motion tokens (the full `durationData` store), the layout and animation export, state styling (value conversions), and the UI sound banks.

**Solved in pass 4:** native interaction logic (repeat, stick, wrap, scroll follow, tabs, focus memory: interaction-logic.md), the pause-menu post-FX stack and all fwui filter/outline values (effects.md), phone raise/lower timing and screen mapping, 352 more names, the component kit.

**Still open:**
- **Blur radii [I]:** the HUD plate blur and pause blur sizes live in renderer code/shader defaults, not in UI data. One 4K screenshot each (`hud-help.png`, `pause-root.png`) settles them; the other route is the blur technique's defaults in the shader database (fxdb).
- **Phone pose on screen [I-low]:** set by the held-phone animation clips and the gameplay camera (state 16 camera-override bit 0x40, unnamed). Needs `phone-home.png` (measure the 4 glass corners) or decoding the hold clips. The render-target size is 512×1024 per a runtime mod vs 512×512 per VISE [I-medium].
- **Interaction details [U]:** mouse-wheel step size, the users of two repeat profiles (`0x996b3358`, `0x9bf69f5c`), the first-repeat reading (500 ms [I-high] vs 350 ms [I-low]), whether tabs default to wrap. A 60 fps clip of holding d-pad down would confirm the repeat cadence.
- **Screen-level positions are computed [I].** Runtime-sized content (list contents, feed text, the map itself) still needs the screenshots in [assets/reference/README.md](assets/reference/README.md). Multi-line text wrapping is not in the layout solver (the store paragraph is wrapped by the browser).
- **Unrendered parts:** the map itself, the 3D phone body, the pause-world LUT (`0x7dcce352`) and grain, BC6H HDR images (2), 8 tiled textures missing from every store, and the stack params inside the `PROMPT_ORIENTATION_*` styles (flattened by styles_summary.py; re-applied by name in recreate.py).
- **Names:**
  - 196 of the 269 catalog style names are unresolved.
  - 92 of the 193 value-conversion ids are unresolved (and the 4-state conversion type 0x90130782).
  - 480 of the 1,010 colours have no name (values all known).
  - 350 UI sound names are unresolved (case of brute-forced sound names is unknowable).
  - The blur texture `0xdd31fa76` and the BlurType/GaussianMode enum names.
- **The 4 colour columns:** the colour-vision reading is still inferred (settings field +0x2D8).
- **Front-end sound from a mod:** bbc-mods already calls the engine's `PlaySoundFrontend` (0x1443DD870) with the game's own sets [3P]. The script-native route (`_AUDIO_SOUND_SET_SOUND_PLAY_FRONTEND`) has still not been tested by us in game.
- **Native verification and the two hash conflicts:** unchanged from pass 2 (see natives-ui.md).

## Appendix: pass 2 search log
All queries were read-only. Third-party code was read but not run; its logic was ported into `scripts/`. Hit counts are exact unless marked ≈.

### 1. Native databases
Union of openrage `natives-gta6-merged.json` (6829 entries in 59 namespaces incl. UNKNOWN + `natives-gta6-labels.tsv`), OnlyMoisties `natives.json` and NotHGM `data/natives/natives.tsv`: **6,831 hashes**. Script: `scripts/natsweep.py`.
The match is case-insensitive over namespace + name + labels; UI, APP, TEXT, RECT, HELP, FEED, MENU and FONT are matched as whole words.

| Keyword | Hits | Keyword | Hits | Keyword | Hits |
|---|---|---|---|---|---|
| HUD | 192 | UI | 101 | SCALEFORM | 1 |
| MOVIE | 16 | GFX | 1 | FRONTEND | 8 |
| PAUSE | 27 | MENU | 2 | TEXT | 45 |
| DRAW_ | 8 | SPRITE | 5 | RECT | 3 |
| FONT | **0** | COLOUR | 8 | COLOR | 4 |
| HELP | 3 | NOTIFICATION | 2 | FEED | 7 |
| SUBTITLE | 2 | PROMPT | 72 | BLIP | 67 |
| MINIMAP | 12 | RADAR | 5 | PHONE | 18 |
| CELLPHONE | **0** | APP | 1 | WARNING | 3 |
| BUSYSPINNER | 3 | LOADING | 7 | SOUND_FRONTEND | **0** |
| PLAY_SOUND | 2 | INPUT | 26 | CONTROL | 73 |
| BUTTON | **0** | | | | |

- The union of keyword hits is 511 natives.
- Adding the HUD, UIEVENTS, UIAPPS, UILOG, DATABINDING, PAD, MOBILE, TXD and LOCALIZATION namespaces, plus 22 natives found only in mod source, gives **573 natives** in natives-ui.md.
- **118 of the 573 are used by at least one of the 18 mods scanned.**

### 2. Decompile (q8j-dev/gta-6-decompile)
Index of 2,092,549 string literals.

| Query | Hits | Query | Hits |
|---|---|---|---|
| colortable | 1 | colorstore / GetColor | 0 |
| colorblind / colourblind | 0 | protan / deuteran / tritan | 0 |
| accessib | 5 (Scaleform stubs) | `COLOR_` | 8 |
| fontmap | 1 | fontlib | 9 |
| `$font` | 4 | face names (art_deco, pricedown, robin_pro…) | 0 |
| font | 42 | bezier / easing / tween / cubic | 0 / 0 / 0 / 0 |
| motion | 298 (non-UI) | duration | 49 (non-UI) |
| safeframe | 64 (unrelated) | styles catalog / textstyle | 0 |
| feedback | 0 | dataprovider | 0 |
| fwui | 4 | `platform:/data/ui` | 9 |
| rockstar.* | 5 | RTTI rage/fwui/GFx classes | 0 of 191 |

Code xrefs:
- GetColour `sub_14047e790`: 111 call sites in 37 files.
- Alpha variant `sub_1416d5ff0`: 11 sites.
- `sub_1422fd830`: 7 sites.

### 3. Mod source scan
Script: `scripts/modscan2.py`. Files listing more than 150 natives were treated as databases and skipped.

| Mod | Natives referenced | UI natives |
|---|---|---|
| VISE | 1,447 | 102 (most in its RE notes) |
| vicehook | 257 | 25 |
| Kerosene | 563 | 31 |
| WorldSmith | 323 | 8 |
| gta6master (oakboat) | 259 | 5 |
| Leonida-Map-Tracker | 17 | 8 |
| app-dock | 7 | 4 |
| bbc-mods | 77 | 3 (its UI is RVA-driven) |
| vice-hud-meters | 21 | 3 |
| HelpMe | 99 | 1 |
| menyoo-dx12 | 31 | 0 |
| FruitBowl | 2 | 0 (uses the VISE API) |

NativeQuit, vice-patch, neon-weapon-wheel, controller-icons, Meritline and SumoNoir-Achievements reference 0 natives; they use RVAs, the VISE ABI or file replacement. WorldSmith was cloned from GitLab and gta6master from oakboat/gta6master.

### 4. PortWatch catalogue
`https://portwatch-vi.xyz/api/lab/mods` lists 267 mods. Hits are body / name+summary:

| Keyword | Hits | Keyword | Hits | Keyword | Hits |
|---|---|---|---|---|---|
| hud | 30 / 8 | ui | 16 / 2 | menu | 102 / 39 |
| theme | 16 / 2 | phone | 34 / 16 | app | 48 / 10 |
| notification | 7 / 1 | font | 10 / 0 | colour | 17 / 0 |
| color | 9 / 0 | overlay | 23 / 4 | pause | 34 / 3 |
| scaleform | 0 / 0 | | | | |

- The name/summary union is 67 mods.
- Newly read: bwcon/vice-hud-meters, Sumo1433/SumoNoir-Achievements, keiranross/HelpMe and WorldSmithVI/WorldSmithTrainerVI.

### 5. Name resolution
**Colour table names.** Scripts: `scripts/colortable.py`, plus the brute-force passes recorded in tooling-notes.md.

| Source | Names found |
|---|---|
| game name lists (`work/names.tsv`, 694,761 entries) | 196 |
| `COLOR_*` strings from layouts, exe, native DBs, VISE, FruitBasket, neon-weapon-wheel, vice-patch, vicerpf and Kerosene (239 candidates) | +2 |
| tarekmania/gta6-namehash `dictionary.json` + exe strings (940,995 words, tried as `COLOR_`+w) | +37 |
| token brute force (346-token vocabulary; COLOR_+1–3 tokens and known-prefix+1–2 tokens; ≈10 M candidates) | +142, 3 rejected as junk |

**Style names.** Of 396 unresolved:
- the direct word list gave 0;
- known-prefix (955 prefixes) + 1–2 tokens (300-token vocabulary) gave **127**;
- 269 remain.

### 6. Encrypted payloads
- Ported HolyRoses/gta6-explorer `rpf9_payload_crypto.py` (itself adapted from forge9, MIT) into `scripts/rpf9_member.py`, reading every table and key from the local exe.
- data.rpf has **335 encrypted entries**. All **47** under `data/ui/` decrypted to valid RBF0/PSIN, including main_colortable, prompts, fullscreen_messages, busy_spinner, the pause_menu feedback contexts, helpDataset_core, uiFeedConditions, uiConditionStore and the boot flow.

### 7. FontMap
Searched for `$font\d+`:

| Searched | Result |
|---|---|
| gfxfontlib_efigs.gfx | 0 |
| all carved GFX/RBF/PSIN files | 12 files, all of them layout `Font` attributes or `default_instruments.gfx` `$font1` |
| exe (decompile) | `$font0`, `$font1` and `$font7` only |

No slot → face table exists in any of these.

## Appendix: Pass 3 search log
All queries were read-only. No third-party code or binaries were run. Third-party data (PSO schema, native DBs, enum dumps) was read as data. Hit counts are exact unless marked ≈.

### 1. Game files (main thread)
| Source / query | Hits |
|---|---|
| data.rpf `^data/ui/` extraction (rpf9_member.py) | 1,364 entries (1,175 RBF0, 87 GFX, 75 ty5, 27 PSIN), 0 errors; 51 unnamed |
| Layouts exported | 1,303 (1,175 named + 128 carved-unmapped: 125 subtitle containers, 1 settings controls, 2 tunables) / 20,096 elements |
| american_final text tables | 1,115 tables / 323,915 strings |
| Text refs in layouts | 8,293 / 8,285 resolved to English |
| Styles used by layouts | 585 / 2 unresolved (SAFEFRAME_MAIN_SCREEN, SAFEFRAME_PROMPTS: these are safeframe configs, not catalog styles) |
| Animation graphs | 191 / 1,030 trigger refs / 0 unresolved |
| `durationData` PSIN | 99 tokens / 20 aliases / 3 curves (51 samples each) |
| `valueConversions` PSIN | 193 conversions; 91 named by joaat of the 91 layout `SourceID`s (848 `StyleConversion` uses) |
| Style-name brute force (brute_styles3.py: 28,248 stems × 38 state suffixes (+20 second suffixes), 1,500 prefixes × 400 × 150 tokens, ≈ 110 M candidates) | 35 new names (33 catalog + 2 value-conversion-only); 236 of 269 remain |
| Colour names from the AS3 string pools (merged) | +17 (619 unnamed remain) |

### 2. Native databases (openrage merged / openrage labels / OnlyMoisties / NotHGM)
Substring match over whole entries, descriptions included, so short words overcount ("TAB" matches "table", "STORE" matches "restore", "TWEEN" matches "between").

| Query | Hits | Query | Hits |
|---|---|---|---|
| LAYOUT | 142 / 0 / 0 / 113 | STYLE | 98 / 3 / 1 / 19 |
| ANIM | 170 / 31 / 9 / 79 | TWEEN | 288 / 1 / 0 / 10 |
| FADE | 24 / 5 / 1 / 7 | FOCUS | 60 / 11 / 0 / 23 |
| SCROLL | **0 / 0 / 0 / 0** | TAB | 780 / 72 / 5 / 124 |
| WARNING_MESSAGE | 1 / 1 / 0 / 0 | ALERT | 16 / 10 / 0 / 6 |
| TOAST | **0 / 0 / 0 / 0** | HELP | 211 / 1 / 0 / 1 |
| LOADING | 20 / 3 / 0 / 7 | STORE | 536 / 13 / 0 / 11 |
| PHOTO | 35 / 12 / 0 / 13 | PHONE | 38 / 1 / 0 / 17 |
| SAFE_ZONE / SAFEZONE | 0 / 0 / 0 / 0 each | ASPECT | 2 / 0 / 0 / 1 |
| TEXTURE | 29 / 9 / 0 / 7 | TXD | 11 / 1 / 0 / 7 |
| SOUND_FRONTEND | 0 / 0 / 0 / 0 | PLAY_SOUND | 3 / 0 / 0 / 2 |

Sound-specific native rows are in the sounds-fork table below.

### 3. Decompile (q8j-dev/gta-6-decompile `src/`)
One case-insensitive `grep -r -o` over the whole `src/` tree (it finished inside its 1,500 s limit).

| Query | Hits |
|---|---|
| valueConversions / durationData | 0 / 0 |
| WrapPanel / VirtualizingStackPanel / ScrollViewer | 0 / 0 / 0 |
| AnimationNodeGraph / StyledState / uiBehavior | 0 / 0 / 0 |
| language_sheets | 0 (the ABC fork found the FontMap through `Applying FontMap` and code xrefs instead) |
| safeframe_hud / SafeframeConfig | 0 / 0 |
| main_colortable | 1 |
| fwuiEaseType | 0 |
| PlaySoundFrontend | 0 |
| HUD_Toast_Soundset / PAUSE_MENU_SOUNDSET | 1 / 0 |

The decompile stores fwui class and field names only as hashes, which is why the PSO schema (§4) was the useful source for names.

### 4. Mod source (37 repos in the scratch `dl/` mirror; DB-only repos excluded)
| Query | Hits | Repos |
|---|---|---|
| fwui | 2,244 | 12 |
| rbf0 | 329 | 10 (vicerpf, gta6-explorer, iFruit-Store, bbc-mods, FruitBasket, larp, FruitBowl, modding-sdk, neon-weapon-wheel, …) |
| homescreen | 195 | 7 |
| pausemenu | 101 | 6 |
| phone_host | 15 | 3 (iFruit-Store, FruitBasket, modding-sdk) |
| main_colortable | 11 | 3 (vicerpf, Kerosene, neon-weapon-wheel) |
| wrappanel | 9 | 1 (modding-sdk PSO schema) |
| valueconversions | 8 | 1 (modding-sdk PSO schema) |
| playsoundfrontend | 7 | 2: **fxceless/bbc-mods `intimacy` plays the game's `Text_Alert` from `Phone_SoundSet_Default` via PlaySoundFrontend (RVA 0x1443DD870)**; ClumsyPandal1/ML6 lists `PlaySoundFrontend_str` (0x0494a800) as verified |
| durationdata / fwui_styles / safeframe | 0 / 0 / 0 | — |

**New source used:** liam-mcelhaney122/gta6-modding-sdk ships a named PSO schema for build 1.0.2.1 (`data/generated/pso/psoschema.1.0.2.1.schema.json`, 22,343 definitions, 10,956 named hashes). It confirms the `rage__LayoutParams` field names and corrects a left/right margin swap in a mid-pass draft; the export was rerun. It also confirms the content-mode and alignment enums, the text and stroke style field names (typography.md §7) and `rage__fwuiGradientParameters` (Type, Spread, Records {Ratio, Color, Alpha}, Translation, Rotation). It does **not** name the 4 state keys of the value conversions or the conversion type 0x90130782; those labels stay [I-high]. 120 joaat guesses for those keys gave 0 hits.

**Correction to pass 2 / sounds:** a published mod (bbc-mods) does play a game front-end sound, so the pass-2 claim that "no mod plays a game UI sound" is wrong. This still needs our own in-game test on this build.

### 5. PortWatch (`portwatch-vi.xyz/api/lab/mods`, fetched 2026-12-21: 289 mods; body / name+summary)
| Query | Hits | Query | Hits |
|---|---|---|---|
| layout | 26 / 0 | style | 48 / 13 |
| menu | 137 / 42 | pause | 53 / 3 |
| settings | 118 / 10 | phone | 53 / 23 |
| toast | 5 / 0 | notification | 16 / 1 |
| help | 38 / 1 | loading | 36 / 2 |
| store | 57 / 4 | photo mode | 1 / 0 |
| animation | 27 / 3 | tween | 60 / 5 (mostly "between") |
| recreat | 2 / 1 | rbf / fwui | 0 / 0 each |
| texture | 12 / 1 | sound | 36 / 4 |
| font | 14 / 0 | | |

### 6. Textures fork
| Source / query | Hits |
|---|---|
| data.rpf ty5 entries | 75 (all under data/ui/scaleform: 38 loading screens incl. spinner, 29 vehicle instruments, 3 general, 3 xbsx, 2 startup) |
| textures.rpf UI ty5 dictionaries (`textures/ui*`) | 17 (13 non-empty) |
| Layout `<TextureDictionary>` references | 376 across 9 dictionaries (controls_core 174, blips 104, pausemenu_textures 49, hud_textures 35, boot_flow 5, hud_modular 4, setting_visual_simulations 2, pausemenu_map 2, persistent_assets 1) |
| Layout `<TiledTextureId>` references | 1,592 total, 312 unique, 304 found in the texture stores |
| Texture stores searched for the 8 missing ids | 46 .ttpf files, 0 hits |
| GTA6-Asset-Info format docs read | 4 |
| Output | 2,646 PNGs; index.csv 2,657 rows; BC6H 2 failed |

### 7. Scaleform ABC + FontMap fork
| Source / query | Hits |
|---|---|
| ABC dump of 58 GFX movies | 828 classes / 7,172 methods |
| ABC string pools: `scroll\|focus\|tab` (list/menu logic) | 0 |
| ABC string pools: `trunc` | 3 (TextFieldEx get/setTruncate, TruncateChar) |
| ABC string pools: EASE / TWEEN constants | 11 names in 5 classes |
| ABC string pools: `$font` | 1 (`default_instruments` `$font1`) |
| ABC string pools: `COLOR_*` | 66, 17 of them new colour-table names |
| AS3 callers of `processSound` | 0 |
| Decompile (game/text + game/frontend): `Applying FontMap` | 1 (`text_14189e2c0.cpp`) |
| same: `$font` | 4 lines in 3 files |
| same: `gfxfontlib` | 3 |
| same: `0xa971d5e` | 2 files |
| same: `ScrollViewer\|TabHeaderControl\|ItemNavigatePage` (frontend only) | 0 |
| Exe raw scan: joaat of the 21 face names | 0 |
| Exe raw scan: joaat `$font0–63` as u32 | 11 ($font0/$font1 only) |
| Text interface table at RVA 0x6194EE0, slot +0x98 | → `sub_141d08050` |
| 5,072 carved/extracted UI files: face-name hashes | 0 real (3 coincidental) |
| 13,893 scratch files with ≥3 `$fontN` hashes | 1 (styles catalog) |
| data.rpf `data/*.psin` + 13 `textdatabases` (71 files) | 1: `language_sheets.psin` → 313 records / 13 sheets, all resolved |
| common.rpf `changesets/*` (21 files) | 0 font data |

### 8. Sounds fork
| Source / query | Hits |
|---|---|
| audio.rpf walk | 7,283 entries (103 packs, 7,162 ADAT, 18 metadata files) |
| UI-related bank names | 46 |
| joaat of 16 known set/sound names in Core.Metadata | 13 found, all in #15 |
| class-49 soundsets | 5,590 |
| Soundset names resolved (layouts + exe 91, NotHGM 1.73 M rows, work/names.tsv 694,761, brute force) | 53 |
| UI soundsets | 98 (34 named) |
| Sound-name brute force (4,000 tokens, 1–2 tokens, ≈32 M candidates) | 165 hits, 71 accepted |
| story000 sound metadata (11 entries) | 0 hits for the missing sets |
| Native DBs, SOUND / SOUND_SET / PLAY_SOUND: openrage merged | 38 / 15 / 2 |
| same, openrage labels | 4 / 0 / 0 |
| same, OnlyMoisties | 0 / 0 / 0 |
| same, NotHGM | 32 / 14 / 2 |
| Game scripts importing 0x313C | 46 of 738 |
| Decompile `soundset` | 5 hits in 4 files (full-tree search timed out) |
| Mod source: 0x313C58355FADCAEA | 28 files |
| Mod source: PLAY_FRONTEND / soundset / PlaySound / xaudio2 | 7 / 45 / 33 / 31 |
| PortWatch (289 mods): sound / audio / sfx | 36/4, 30/6, 1/0 |
| PortWatch: soundset, frontend, awc | 0 / 0 each |
| Opus browser playback check | 456 / 456 |

## Appendix: Pass 4 search log
All queries were read-only; the exe was disassembled/decompiled statically and never run. No third-party code or binaries were executed (no pip installs of binary wheels; no capstone). Third-party data (PSO schema, native DBs, dictionaries, PortWatch JSON) was read as data. Downloads went to separate empty folders in a local work area. Hit counts are exact unless marked ≈. Full per-topic tables: interaction-logic.md (§ Pass 4 search log), effects.md §9, screens/phone-home.md (search log), tooling-notes.md (names).

### 1. Native interaction logic (exe, data, decompile)
| Source / query | Hits |
|---|---|
| data.rpf `data/control/common` PSIN: input step processors decoded (`scripts/input_processors.py`) | 41 processors, 1,154 action rows; 54 rows on menu nav `0x63e25320` (350/150 ms) |
| same: rows on `0x996b3358` / `0x9bf69f5c` | 0 / 0 |
| exe: vtables found | `uiScreenNavigationBehavior` 0x1461b9f10, `rage::fwuiScrollViewer` 0x146311fe0, `uiScreenTabControlBehavior` 0x1461ba3e0 |
| decompile `f0x28_16` (step runtime hunt) | 1,467 files (too generic; step runtime not located) |
| decompile `class_146311fe0::ctor` / `f0x3a4_32\|f0x3a8_32` | 2 files / 3 lines |
| layouts: NavData Flags WRAPPING_Y / WRAPPING_X / RESTORE_FOCUS | 54 / 14 / 5 |
| layouts: ScrollBoundryBegin / End; MomentumType / MomentumDurationId | 41 / 39; 56 / 54 |
| layouts: tab-control `Wrap` | 1 (false) |

### 2. Effects
| Source / query | Hits |
|---|---|
| `0xdd31fa76` bytes in data/ui | 1 (styles_catalog only) |
| `0xdd31fa76` in hash DBs / decompile src | 0 / 0 |
| filter types in the SDK PSO schema | 6 |
| filter blocks in styles_catalog: Blur / Glow / DropShadow / Bevel | 2 / 20 / 35 / 0 |
| decrypted `animpostfx_stacks` (652 KB): `HUD_PauseMenu` stack records | 1 (@0x5afe0) |
| pause/HUD timecycle modifiers (TC_mods_APFX.xml …) | 7 |
| shaders.rpf entries / "blur" in exe strings | 3 / 10 |
| GlowFilter in the ABC dumps | 1 file |

### 3. Phone placement
| Source / query | Hits |
|---|---|
| story000 scripts decrypted; distinct phone natives used across 743 programs | 14 |
| `_CREATE_MOBILE_PHONE_FOR_PED` call sites (gamemodes_story000 / Shared) | 8 / 6, no position args |
| phone render target (`Shared` func_5151F2) | 512×512 fmt 28 |
| `data/iteminteractions/iteminteractioninfo.psin` phone states | 154 (blend in/out 0.5 s) |
| camera data name sweep (84,651 candidates) | 13 raw hits, all chance |

### 4. Names (`scripts/brute_names4.py`, `scripts/sweep_names4.py`)
| Source / tier | Accepted |
|---|---|
| dictionary sweep of every local source (6,966 files: names.tsv, hashdb, exe strings, alltext, tarekmania, NotHGM, openrage, OnlyMoisties, DurtyFree, OpenVI, PSO schema, layouts, ABC) | 10 colours [C], 41 sounds [C], 5 value conversions [C], 2 soundsets [C], +5 `COLOR_`+word |
| GTA V `HUD_COLOUR_*` list (236 names) as COLOR_ candidates | 34 |
| PSO schema: value-conversion type/field hashes | 22 of 32 |
| meet-in-the-middle brute force, ≈2.5e10 candidates, each tier against equal random decoys | 290 accepted / 265 rejected as collisions |
| GitHub update check of the 7 dictionary repos | all at HEAD, no new lists |

### 5. Native databases (openrage merged / NotHGM / OnlyMoisties)
| Query | Hits |
|---|---|
| PHONE / MOBILE / CELL_CAM / CELLPHONE / FINGER (openrage) | 23 / 28 / 12 / 0 / 0 |
| same (NotHGM) | 17 / 21 / 5 / 0 / 0 |
| same (OnlyMoisties) | 0 each |
| phone position / rotation / scale / lerp natives (all) | 0 |
| SCROLL / CURSOR / DEADZONE / REPEAT in OnlyMoisties names (6,650) | 0 |
| KEY_REPEAT / ScrollViewer / NavigatePage / deadzone / INPUT_FRONTEND_NAV_ / CURSOR_SCROLL (files) | 0 / 8 / 2 / 16 / 7 / 12 (hash lists only) |
| BLUR / POSTFX / TIMECYCLE / GLOW / SHADOW | see effects.md §9 |

### 6. Decompile (q8j-dev/gta-6-decompile)
| Query | Hits |
|---|---|
| phone / handset (C source + symbol files) | 0 |
| `0xdd31fa76` | 0 |
| ScrollViewer ctor / momentum fields | 2 files / 3 lines |

### 7. Mod source (local mirror + newly linked)
| Query | Hits |
|---|---|
| repeat/scroll/nav queries over 11 repos (VISE, larp, vodka, vi-menu, phone-kit, menyoo-dx12, neon-weapon-wheel, app-dock, FruitBasket, FruitBowl, iFruit-Store) | 6 / 3 / 1 / 41 / 2 / 7 files; concrete repeat values: phone-kit 0.35/0.07 s, FruitBasket 0.34 s, menyoo-dx12 420 ms (none from the game) |
| backdrop / animpostfx / HUD_PauseMenu / blur | 60 / 71 / 9 / 168 files |
| files mentioning phone: phone-kit / app-dock / iFruit-Store / FruitBasket / FruitBowl / VISE / larp / vodka / vi-menu | 17 / 2 / 34 / 229 / 4 / 100 / 16 / 25 / 3; none sets a phone position |
| awesome-gta6-reverse-engineering | 10 shader tools listed (PercyStar viewer cloned, read only); 4 phone lines; README 404 on one fetch |
| morluto/rea README | 0 hits for phone / repeat / scroll / deadzone / navigat / fwui |

### 8. PortWatch (`portwatch-vi.xyz/api/lab/mods`, 307 mods)
| Query | Hits |
|---|---|
| repeat / scroll / deadzone / navigat / fwui | 10 / 13 / 3 / 52 / 0 |
| blur / glow / postfx | 8 / 19 / 0 |
| phone | 58 (new: vice-real-phone, victory-mods, scorpion-youtube-phone, FruitBridge) |
