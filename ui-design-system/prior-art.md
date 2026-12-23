# Prior art (UI-relevant mods and tools)

The repos were read but **not run**. Claims come from their source and docs [3P].

| Repo | What it does for UI | Key technique / values | Licence |
|---|---|---|---|
| letilav0/VISE | mod host: `vise.gameui` C ABI, `ui_kit.luau` (sprite UI in a 1080 space, 360 sprites), overlay Canvas, vise-vfs | panel 32,32,44 @0.96; text 249,249,249; accent 253,138,180; pause panel 540 wide; highlight 475×60 at x33, rows 69.5 apart; title cap 32 with tracking 1.6; tabs 34 high, skew 3; switch 62×28; slider 181×13; hint cap 17 at y991; button disc 26 with a 2-px ring; 0.1 s screen fade | see repo |
| skuza/vodka, larpcity/larp | target runtime: mods folder, F9/F10 overlays, LARP_PROMPTS glyph redraw | no loose-file overrides | see repo |
| fxceless/bbc-mods | native pause clone, alerts, text hook | 0x019D49E0, 0x023598B0, 0x0375D280, 0x016B3200, 0x01B96760; xinput1_4 proxy (conflicts with VISE) | MIT |
| ClumsyPandal1/ML6 | native and sound research | FRONTEND_MENU_SOUNDS hashes (PS5) | see repo |
| hadobedo/FruitBasket | phone-app SDK generating RBF0; HTML previewer | measured guesses: COLOR_PURPLE #AE8AD8, COLOR_WHITE #F4F1FA, THEME_ACCENT_PRIMARY #EC8FB7, GRAY_LIGHT #B9C0C2 (others are labelled guesses) | MIT |
| dazacode/phone-kit, dazacode/vi-menu | phone kit, menu framework | — | MIT |
| 0x000NULL/vicerpf, vicehook | RPF tool + mod installer (text JSON, colour-table XML, RBF0 XML, PNG/DDS); RBF0 spec (FORMAT.md) | `vicerpf_mods.dll` disables the signature check | MIT |
| 0xAuro/NativeQuit | real pause entry via VISE `register_pause_entry` | bottom sheet from y757, #1F1F2D @0.98, top border #4E4660, pink rule #F06EA0 fading, bold title 42, buttons 104×40, 0.18 s cubic-out with a 26 px slide | GPL |
| HexAbyss/vice-patch | overlay pause and settings with measured values; style-key swap | rows x32 w480 h64 step72 from y216; selected #FFFFFF→#EBEBF0→#6E6E7A with ink #1C1C26; settings purple #623E69→#6A406E→#915187; tabs #F9F9F9/#1C1828 and #6F4F76/#E2D6E8; accent #FD8AB4; divider #7C6183; RefreshState 0x669EF0; Parse 0x4062610; Attach 0x57E5AB0; timecycle filters 0x52A9590 | MIT |
| alladeen321123/app-dock | phone render-target app | 690×1206, format 28 | MIT |
| ScymicX/iFruit-Store | custom phone app via RBF0 LOAD detour | 0x09DF920; `to_app_custom`; RawText binding; RT 512×1024, format 29 | GPL |
| lima-ux/neon-weapon-wheel | restyles the quick-select wheel through `styles_catalog.zmt` served by vise-vfs | `fiDeviceMemory::Open` 0x28C7780; COLOR_CURRENCY_STASH #22E8CD, COLOR_TEXT_CREDITS_FLASH #FF66E1; radius 16 | MIT |
| thyaguster/gta-vi-controller-icons-mod | swaps input glyphs | vector shapes in the GFx movie; ID table 30–39 etc.; 64-px cells; slot 0x62F3388 | MIT |
| dimouch-design/Leonida-Map-Tracker | blips, VISE map sprite/style | — | MIT |
| affifuddin-hazam/persistent-bodyguard | interaction groups, label renaming | — | GPL |
| iamdopamine/Meritline | native pause row, texture-dictionary injection | FNV-1a64 keys | none |
| Nagatito/bsvi | — | — | GPL |
| YeokiNoewChi/snapgun-quick, bigFloofster/completionistVI (theme), joeplenty/menyoo-dx12, liam-mcelhaney122/gta6-modding-sdk, lethaltoast/FruitBowl | misc UI / menus | — | MIT / none |
| vicdum/gta-6-turkce-yama | string-table format | — | see repo |
| HuanyeK framework, modpapi/scripthook-vi | — | returned 404 | — |

## Added in pass 2 [3P; read, not run]
| Repo | What it does for UI | Key facts |
|---|---|---|
| 0x000NULL/vicehook | HUD hint/tip/toast records, prompts, subtitle renderer, phone app tile through data binding | phone example "Tested in game … under VODKA"; blip colour modifiers RED 216,48,58 = COLOR_RED, PURPLE 170,129,222 = COLOR_PURPLE, PINK 255,116,166 = COLOR_OBJECTIVE |
| ACDevkit/Kerosene | own overlay menu ("Vice Violet" theme #A66BFF / #FF5FA8; Segoe UI) | uses no game UI except blips; calls 0x028F05B3DB4CB0FA as SET_BLIP_PRIORITY (conflict) |
| WorldSmithVI/WorldSmithTrainerVI (GitLab) | own GDI F8 menu, neon palette | not native-looking; uses DISABLE_CONTROL_ACTION, blips, FOW |
| oakboat/gta6master | Dear ImGui window | not native-looking |
| bwcon/vice-hud-meters | relationship/criminal-profile meters (own drawing, Saira Condensed) | icons can be extracted from hud.gfx TemperamentComp/RelationshipComp |
| Sumo1433/SumoNoir-Achievements | layered-window unlock toasts with a synthesised sound | no natives |
| keiranross/HelpMe | phone 911 app on VISE phone API; reuses the Settings screen | |
| lethaltoast/FruitBowl | VISE Luau phone apps (home slots 12–14) | "100% Binary-Verified" |

FruitBasket's colour guesses are now superseded by the decrypted table: tokens.md §2.

The list came from the coordinator's PortWatch mods list, a pass 2 PortWatch keyword query (README search log) and the awesome-gta6-reverse-engineering index.

## nModMenu (33noah3/nModMenu v1.2.1, commit e659d3c; MIT) [3P; source read on 2026-12-22, not run]
**Verdict: a close redraw of the game's look, not the game's own UI.**
- **Drawing:** Direct2D and DirectWrite into a separate topmost, click-through window composed over the game with DirectComposition (`src/core/window.rs`, `src/core/render.rs`). It uses no fwui, Scaleform, HUD records or script sprites. That is route E in modding-native-ui.md.
- **Why it looks native:** GTA Art Deco fonts in the right cuts, white fading focus row, faded dividers, accent #FD8AB4, text #F9F9F9 / #E6E6E6, black-ringed button glyphs. These match tokens.md. Animation is its own: 0.15 s open, 0.19 s page change, ease-out cubic.
- **Limits:** no real background blur (its author tried the system blur and dropped it), and it can't sit behind game UI.
- **Genuinely from the game: menu sounds** (`src/core/sound.rs`). It calls the game's PlaySound at RVA 0x01D28D60 `(frontend entity, sound, set, u8, u8, f32)`, entity global 0x0AB43450, after `audFrontendAudioEntity::Update` 0x043D89D0. All names below were re-hashed here and match:

| Event | Sound | Set |
|---|---|---|
| open / close | `pause` 0x9D8CDDC8 / `resume` 0x2505A370 | `FRONTEND_MENU_SOUNDS` 0xC39B8368 |
| move / change | `NAV_UP` 0xDCC558BB / `NAV_RIGHT` 0x4C3FE1E7 | `INVENTORY_WEAPON_MENU_SOUNDSET` 0xF42F04DB |
| tabs | `BUMPER_LEFT` 0x94C04065 / `BUMPER_RIGHT` 0xBE530FA2 | same |
| accept / back / error | `ACCEPT` 0x5DAFDC72 / `BACK` 0x37418674 / `NAV_ERROR` 0x44DE791C | same |
| confirm | `SELECT` 0x45021B6F | `SHOP_MENU_SOUNDSET` 0xFD94C5AA |

- **Genuinely from the game: 3D weapon preview** (`src/weapons/preview3d.rs`). A real weapon object from `_CREATE_WEAPON_OBJECT_ASYNC` 0x369B62E9F091CA37, a script camera and a dark mat prop as backdrop; the menu is drawn round it. Useful for our own vehicle or item previews.
- **Input:** `src/core/input_block.rs` blocks game input while the menu is open, including VODKA's separate keyboard/mouse path.
- **Reuse:** the code is MIT. The four bundled GTAArtDeco TTFs are Rockstar/Colophon property; don't ship them.
