# Tech stack

## Pipeline [C]
```
game code / script natives ──► data providers (MVVM, e.g. pause_menu.DataProvider.PauseMenuVisible)
                                     │  BindingSet/LinkRequests (PATH_LOCAL ◄─ PATH_ABSOLUTE, converters)
RBF0 layouts (fwui) ─────────► element tree: UIScreen / UIMovieView / Prefab / Grid / StackPanel / UIText / UIRectangle / UIImage
   + style catalog (PSIN)            │  Style="NAME" → fills, gradients, outlines, text styles, radius, grid params
   + colour table (main_colortable)  │  COLOR_* → RGBA
   + motion tokens (PSIN)            │  AnimationNodeGraph / uiVisibilityAnimationBehavior
                                     ▼
                         Scaleform GFx movies (AS3) render it:
                         every element → rage__fwuiDisplayObjectBehavior SymbolName=flash.display.Sprite
                         custom widgets = AS3 classes (general.hud.Compass, ThreatRing, WantedStars, CashCounter, rockstar.display.Highlight …)
                         fonts = gfxfontlib_<lang>.gfx (DefineFont3), via FontLib/FontMap ($fontN)
```

## Evidence
| Claim | Evidence |
|---|---|
| Scaleform GFx renderer | exe strings `Scaleform::Render::HAL`, `scaleform_shaders_*` (blur, shadow, liverenderer variants), `gfxfontlib_%s%s`, `gfxfontlib.swf`, `FontLib not installed.`, `Applying FontMap: "` (`work/exe_strings.txt`, about 0x6788715) [C] |
| fwui layouts are RBF0 | 1,263 RBF0 payloads carved from `data.rpf`, all decoded by `scripts/rbf2xml.py` with 0 failures [C] |
| Root types | rage__fwuiPrefab 603, AnimationNodeGraph 190, UIScreen 136, CMovieSubtitleContainer 125, UIMovieView 65, FlowBlock 61, uiFeedbackContext 28, SubscreenPrefab 14, CoreControlPrefab 11, uiSafezone 4, rage__SafeframeConfig 1, InputContextStyleStore 1 [C] |
| Styles catalog | PSIN payload at data.rpf `0x1C33F000`. Struct Style `0xEBBC845F`; 1,172 styles. Decoded to `data/fwui_styles.json`. Prior art serves it as `platform:/data/ui/styles_catalog.zmt` [C]/[3P] |
| Motion tokens | PSIN at data.rpf `0x1C2A4000`, blocks 0x100 / 0x101 / 0x175b6eeb [C] |
| Colour table | exe string `platform:/data/ui/loose/main_colortable`. Not found as plaintext; joaat("color_white") = 0x41DD2EAF is absent from raw data.rpf, so the payload is encrypted [C]/[?] |
| Other UI data stores (exe strings) | `helpDataset_core`, `uiConditionStore`, `feeds/uiFeedConditions`, `map/data/fwuiAreaBlipStyle`, `gps`, `map_buildings`, `fog_data`, `common:/data/control/prompts.meta`, `all/config/main-templates-1.json` [C] |
| Rich text | `<FONT FACE='%s' SIZE='%d' COLOR='#..' LETTERSPACING='%f' KERNING='0'>` and `~fo|FontName=$font24~` / `~fo|$font7~%s~fo~` inline font tokens [C] |
| GFX movies | 87 GFX movies in data.rpf, including `platform_xbsx/hud/Main`, `general/phone/Main`, `input_icons`, `map_scripted_movie`, `generic_movie`, `startup_blip`, 36 loading screens, credits, 30+ `vit_*` vehicle-instrument movies, and the font libraries [C] |

## Movie views (UIMovieView names) [C]
MV_HUD (+ HudBottomCenter, HudTopMost), MV_HudReticle, MV_HudQuickSelect, MV_PauseMenu_Root (+ PAUSEMENU_SIMPLE, ModalAlerts, fps_counter),
MV_Phone, MV_Phone_Camera, MV_PhotoMode_Root, MV_Map_Scripted_App_Host, MV_Settings_Host, MV_ShopMenu, MV_RockstarStore, MV_ProgressMenu_Root,
MV_HelpMenu_Root, MV_SaveLoad_Game, MV_Game_Restart, MV_CreditsHost, MV_ATM, MV_Laptop, MV_ArcadeGame, MV_Meditation_Minigame, MV_Read_Overlay,
MV_Drone_Overlay, MV_Social_Media_Livestream, MV_Content_Card_Host, MV_Activity_Launcher_Host, MV_Generic_Dynamic_List_Host,
MV_Storage_Management_Menu_Host, MV_Task_Log_Host, and the vehicle instruments: analog/default/generic plus MV_VIT_* sets (Aircraft 1–4, Boat, Buzzard,
Decades 30s/50s/60s/70s/90s–10s, High_End_Cars 1–6, Motorcycle lcd/tft/digital-analog, Trucks 1–2, Ganado, Montagne, Schutzen, Tulip).

## Where things live in the archives [C]
- `data.rpf`: RBF0 layouts, PSIN stores, most GFX movies, font libraries, and the `lang/american_final.rpf/*.zldbmt` text tables.
- Texture pixels are in `ttdb/*.ttpf` RDS5 pools (BC/bcpack). Not decoded here; see tooling-notes.md.
- RPF9 payloads are zlib (`78 DA`) or raw. Files over 64 KiB are runs of 64 KiB inflated chunks at 16-byte alignment. Some payloads are encrypted.

## Pass 3 pipeline [C]
1. Extract `data/ui/**` from data.rpf with `rpf9_member.py`: 1,364 entries (1,175 RBF0, 87 GFX, 75 ty5, 27 PSIN).
2. `layout_export.py` resolves each layout (styles → colours → fonts via `fontmap.json`, text keys → English, textures → PNG) and solves the boxes. Output: `layouts/`.
3. `anim_export.py` + `durations.py` produce `motion-specs.md`, `data/animations.json` and `data/motion_durations.json`.
4. `screen_recipe.py` writes `screens/*.md`. `recreate.py` writes `recreations/*.html`.
5. Forks: `ty5dict.py` / `ui_textures.py` (textures), `abcdump.py` / `fontmap.py` (AS3, FontMap) and `ui_soundsets.py` (sounds).
