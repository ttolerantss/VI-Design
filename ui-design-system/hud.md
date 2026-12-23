# HUD

The movie views are MV_HUD (+ HudBottomCenter, HudTopMost), MV_HudReticle and MV_HudQuickSelect. The Scaleform movie is `platform_xbsx/hud/Main.gfx` (data.rpf `0x11786000`) [C].

## 1. Structure [C]
- **Safezones** (`uiSafezone`, style SAFEFRAME_HUD = 5×5 grid inside the 0.95×0.90 HUD safeframe):
  - SFZ_Compass (UICompassSceneHost, movie `minimap`, DrawPriority 11)
  - SFZ_PointsOfInterest (DrawPriority 8; canvas bound to `PlayerOverheadManager.DynamicItems` → `player_overhead/controls/player_overhead_basic`)
  - SFZ_InWorldInputHints (uiPriorityCanvas; predicate `Predicate_POI`)
  - Each is shown and hidden through visibility slots with `hud/animations/fade_in` / `fade_out` (0.2 s).
- **Controls (`hud/controls/*`):**
  - Weapon and status: active_weapon(+_ammo_counter), ammo_counter, threat_ring, wanted_stars, player_status_indicators, heat_status_indicator(s), cctv_indicator, cash_limit_indicator, parachute_indicator, meter_microgame.
  - Location and vehicle: area_name(+_feed), compass_bar, minimap, gps_directional, vehicle_name / vehicle_info_icon / vehicle_limit_indicator (+ _idle variants).
  - Missions and messages: objective_feed / objective_breadcrumb(s_stack) / objective_template, 3_2_1_countdown, end_screen/wasted_busted_failed, end_screen_help_text, mission_complete_stinger.
  - Other: character_switch(_single), subtitles (subtitle/caption/onscreen_translation templates), ai_assistant_reticle, item_browsing/product_panel_stat.
- **Input hints:** hud_input_hint, in_world_input_hint (+ _adorned/_fadeless/_unoccluded/_template), quick_nav_input_hint. Prompt picker items: top / center / bottom / spacer.
- **Feeds (`hud/feeds/*`):** help_feed/help_template; toast_feed(_stack) with toast/_skinny/_special/_tutorial templates; ticker_feed (ticker/_with_icon); mission_name_feed; reticle_message_feed (simple/special); relationship_feed_animation_0..3.
- **Modular HUD (`hud_modular/*`):** central_message(+template), game_update_message, position, progress_meter_{multiplier, percentage, top_central}, score_timer_* (score, time, target, universal, top_central L/R), scoreboard / mini_scoreboard / mini-golf variants.

## 2. Look [C styles]
| Element | Recipe (2160p) |
|---|---|
| Help box | HUD_HELP_GRID: 32 px padding all round. HUD_HELP_BACKGROUND: vertical gradient BACKGROUND_XDARK 100% → BACKGROUND_DARK 70%, plus a 3-px STROKE_DARK outline at offset 2. Text HUD_HELP_TEXT ($font12, 52/68/84, TEXT_LIGHT_HIGH). Prompt glyphs inline |
| Toast | HUD_TOAST_BACKGROUND: gradient BACKGROUND_DARK 70%→100%, plus a 3-px STROKE_DARK at 30%. Icon tile HUD_TOAST_ICON_BACKGROUND: gradient BACKGROUND_LIGHT 100%→30%. Title $font11 64–84 with +0.6 tracking, XHIGH. Body $font12. Sound HUD_Toast_Soundset |
| Radar clock | HUD_RADAR_CLOCK_BACKGROUND: BACKGROUND_DARK 30%, radius 24/32. Text $font15 32–52 with a 12-px outline |
| Objective | $font13 52/68/84, XHIGH, EFFECT_OUTLINE 12 px. No plate. Glow layer HUD_OBJECTIVE_TEXT_GLOW fades out over 1.5 s |
| Area / vehicle name | HUD_TEXT_AREA_NAME $font12; HUD_TEXT_VEHICLE_NAME $font11 (header case). Area-name feed glow fades out over 1.3 s |
| Cash | HUD_STATS_CASH $font19, VALUE_NEUTRAL, 8-px outline. AS3 `general.hud.CashCounter` animates the digits |
| Ammo | $font18 (monospaced condensed) XHIGH, 12-px STROKE_DARK outline |
| Central message (WASTED, etc.) | HUD_MESSAGE_TITLE $font3 (Pricedown) **390 px** in CENTRAL_MESSAGE_DEFAULT/FAILURE/BUSTED; subheader HUD_CENTRAL_MESSAGE $font11 160 px, +1.1 tracking, 3-px outline |
| Countdown | HUD_MODULAR_COUNTDOWN $font25 312 px, 4-px STROKE_DARK outline, plus a drop-shadow variant |
| Subtitles | $font12 48/68/108 (up to 160), max width 1500, centred |
| Background blur | HUD_EFFECT_BACKGROUND_BLUR (218 uses) sits behind most plates and is the key "native" ingredient |
| Meters | FillColor METER_HEALTH / ARMOR / STAMINA / SPECIAL_ABILITY / OXYGEN / VEHICLE_BOOST on METER_BACKGROUND / TRACK. Radial meters use StrokeThickness 48/60 |

## 3. Vector art [C]
Reticles, WantedStar, Threat cone, emoji blips and the AI-assistant frame are rendered in `assets/icons/gfx_hud/`.
HUD movie palette: #20202C ink; lavender ramp #6D6E8C / #797AA0 / #8E8FBC / #9FA0C6; #FFE35B; #FF3333; #FFF9CB; gradient #FF0700→#20202C (a red damage vignette, inferred).

## 4. Natives that drive it [pass 2: see modding-native-ui.md §A for the record layouts and status]
- `_PLAY_HUD_MESSAGE_00..12`. Record types: 0 banner, 1 big, 3 green bar, 4 tip, 6 pink line, 7 choice, 8 three lines, 11 toast, 12 card.
- Help feed `FeedsRoot.HelpFeed` (category 0xEDE11BCF). Only the type 7 hint box has been seen drawing from a mod. Type 3 drew no text, type 7's answer rows never drew, and the rest are byte-checked only [3P VISE].
- Native hashes [C, natives DB + decompile handlers 0x1444C1670…0x1444C1D30]: 00 0xC3D88B09FDB62E69, 01 0xE03ED5F3CF89BE78, 02 0x9E6D7DBA958A3325, 03 0x4D217EB6E757EA26, 04 0x808D0C83BECE7ACE, 06 0x8087DCA1216118D5, 07 0x5E66DD02E54CC35C, 08 0x980649006A81A193, 11 0xBA7724030088670D, 12 0xDEC439A6D9502CAB.
- Mission HUD natives (`_ACQUIRE_MISSION_HUD` + 30 `_SET_MISSION_HUD_*`) drive the modular HUD; no mod uses them yet.
- `_SET_HUD_ENABLED` 0xE51744387071BD00 hides the HUD and `_SET_SHOW_MINIMAP_OVERRIDE` 0xA1EA197B49682366 hides the minimap [3P VISE, binary-verified only].
- Prompts `_UI_PROMPT_REGISTER_BEGIN 0xA5AE6BE6FB06821B` …
- Screen effect HUD_PauseMenu 0xF4089660.
See modding-native-ui.md.

## 5. Resolved colours (pass 2) [C]
- Help plate: #111111 → #20202C at 70%, with a 3-px #20202C stroke.
- Toast: #20202C at 70→100%.
- Text: #E6E6E6 for HIGH, #F9F9F9 for XHIGH.
- Outlines: EFFECT_OUTLINE #111111.
- Meters:

| Meter | Colour |
|---|---|
| health | #F4ADC6 |
| armour | #01A2FC |
| stamina / oxygen | #75EAD5 |
| special ability | #A588FF |
| boost | #5DD5F0 |
| background | #111111 |
| track | #202020 |

- Central messages: default #F9F9F9, failure #D8303A, busted #2099CD.
- Objective, mission name and mission story: #FF74A6; the mission name flash is #FFE0EB.
- Street name: #006C4D. Subtitles: SUBTITLE_TEXT #888888 (style text uses TEXT_LIGHT_HIGH).
- Wanted star: active #FFFFFF, inactive #888888. Reticle enemy is #FF0000, friendly #5ECDFF.
- Busy spinner: animation graph `persistent_assets/animations/busy_spinner` rotates 0→358° over BUSY_SPINNER_ROTATION and loops via GotoNode [C, decrypted].

## 6. Pass 3: blueprints and recreation
- Recipes: [screens/hud-toast.md](screens/hud-toast.md) (standard, skinny, special and tutorial toasts) and [screens/help-text.md](screens/help-text.md). Recreation: [recreations/hud-toast-help.html](recreations/hud-toast-help.html).
- The solver applies the `SAFEFRAME_HUD` inset (0.95 × 0.90). The toast feed is right-aligned at x 3744, y ≈ 536; the help box is at about (160, 683) [C config / I solved].
- HUD sound: `HUD_Toast_Soundset` and the hUD bank. See [sounds.md](sounds.md).
