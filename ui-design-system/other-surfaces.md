# Other surfaces

## Loading screens [C]
- 36 GFX movies `loading_screen_00..35`, each with a 2560×1440 stage.
- Brand gradients:
  - Vice sunset: #FFAF00 → #FF6BD2 → #FF0081 → #BE0084 → #850186.
  - Teal: #DBE9CC → #91BCC8 → #5E92A0.
  - Every screen fades to #20202C.
- Boot flow: `boot_flow`/`boot_flow_new` textures and prefabs; BOOT_FLOW_LEGALS_SCROLL uses LEGAL_SCREEN_SCROLL_SPEED (6000).
- SDR calibration screen: uiSdrCalibrationTexture.

## Credits [C]
- MV_CreditsHost. Page screens: SCRN_CreditsPageScrolling and SCRN_CreditsPageStatic{Center, CenterLeft, CenterRight, TopLeft, TopRight, BottomLeft, BottomRight(Narrow), SplitBottom}.
- Text styles: CREDITS_* in $font26/28/29/30. Theme titles have DROP_SHADOW / NARROW_GLOW / WIDE_GLOW layers.
- Backdrop gradients: #403C67→#17172C, #237287→#28375C, #915187→#432B4F, #6B2E47→#3E1A37, #4A5B9B. COLOR_TEXT_CREDITS_TITLE; COLOR_TEXT_CREDITS_FLASH ≈ #FF66E1 [3P].

## Vehicle instruments (VIT) [C]
- Dashboard displays are full GFX movies rendered to in-car render targets: `vit_*` movies plus MV_VIT_* views.
  - Generic sets: analog / default / generic instruments.
  - Era sets: Decades 30s/50s/60s/70s/90s–10s.
  - Vehicle sets: High_End_Cars 1–6, Trucks, Aircraft 1–4, Boat, Buzzard, Motorcycle lcd/tft/digital-analog, Ganado, Montagne, Schutzen, Tulip.
- `default_instruments.gfx` references `$font1`.
- This is the in-world screen pattern for a mod: a GFX or fwui view drawn into a render target.

## In-world UI [C]
- In-world input hints and the prompt picker (SFZ_InWorldInputHints). Player overheads (`player_overhead_basic`). POIs and blips (UIPointsOfInterestSceneHost).
- In-world text uses a 12-px EFFECT_OUTLINE instead of a plate.
- Prompts: `common:/data/control/prompts.meta`. VODKA redraws prompt glyphs via LARP_PROMPTS [3P].

## ATM, laptop, arcade, read overlay, drone, livestream [C ids]
- **ATM** (MV_ATM; ATM_Deposit/Withdraw; ATM_TEXT_* in $font14/15; steppers).
- **Laptop** (MV_Laptop; LAPTOP_APP_*).
- **Arcade** (MV_ArcadeGame; SCRN_ArcadeControls/Leaderboard/Notes/End_Screen; ARCADE_GAME_* in $font21/22/23; ARCADE_GAME_MENU_SOUNDSET).
- **Read overlay** (MV_Read_Overlay; READ_OVERLAY_SUBHEADER).
- **Drone overlay** (MV_Drone_Overlay). **Social media livestream** (SOCIAL_MEDIA_LIVESTREAM_INDICATOR_TEXT). **Meditation minigame**.

## Character switch [C]
- `hud/controls/character_switch(_single)`. CHARACTER_BANNER_ITEM_TEXT ($font11). HUD_CHARACTER_SWITCH_MISSION_COUNT.
- Temperament and relationship vector icons (`assets/icons/gfx_generic`, `gfx_hud`). CHARACTER_SWITCH_TEMPERAMENT_DELAY 1.0 s.

## Subtitles [C]
125 `CMovieSubtitleContainer` files hold cutscene subtitle timing. The on-screen style is HUD_SUBTITLE_TEXT (see hud.md).

## Pass 2: decrypted boot and alert layouts [C]
The per-entry cipher hid these layouts in pass 1. They now decode (`scripts/rpf9_member.py` + `rbf2xml.py`):
- **boot_flow_new:**
  - screens: splash, legal_notices, rsg_legal, hdr, hud_adjustments, language_selection_new, initial_interaction(_account_picker);
  - flows: boot_flow_main, entitlement_flow;
  - controls: language_selection_menu_item, policy_text_page.
- **social_club:** loading, host, qr_ready, error.
- **persistent_assets:** prompts (SAFEFRAME_PROMPTS, PROMPT_STRIP_ENTRY, PROMPT_ORIENTATION_*, PROMPT_ACTION_ICON, BUTTON_PROMPT_TEXT_NEUTRAL_ENABLED, HUD_DIVIDER_GRADIENT), fullscreen_messages (the alert screen), busy_spinner, tiled_(hover_)highlight(_alt), the feedback contexts, inputicon_prompt_template, prompt_breadcrumb_template.
- **loose:** helpDataset_core, uiFeedConditions, compassBarStateDataStore, uiConditionStore, uiQrCodes, the pointsOfInterest and mapPing controllers.
