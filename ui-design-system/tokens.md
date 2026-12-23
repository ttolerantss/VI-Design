# Design tokens

Machine-readable version: [tokens.json](tokens.json). Per-style detail: `data/fwui_styles.json`.

## 1. How colour works in the engine [C]
- Layouts and styles never hold RGB. They reference **named colours** (`COLOR_*`) plus an **alpha in percent** (u8 0–100).
  - Example: `{"color":"COLOR_BACKGROUND_DARK","alpha%":70}`.
- Names resolve through `platform:/data/ui/loose/main_colortable.zmt`. **Pass 2 decrypted it** (per-entry RPF9 cipher, `scripts/rpf9_member.py`) and decoded all values: `data/main_colortable.json`, swatches in `assets/colortable.html`. [C]
  - PSIN block 0x100: **1,010 records** of `{u32 joaat(name), Color32[4]}`; bytes are R,G,B,A (confirmed by the `_GET_COLOR_FROM_NAME` handler, which unpacks R = bits 0–7) [C, decompile `sub_1444f62b0`].
  - Block 0x101: 9 inline text colour codes, key = joaat of the letter: `~P~` 0x4E74A425, `~E~` COLOR_ENEMY, `~D~` COLOR_ORANGE, `~F~` COLOR_FRIENDLY, `~T~` 0x1CD085CD, `~M~` COLOR_GRAY, `~O~` COLOR_OBJECTIVE, `~C~` COLOR_COMPANION, `~Q~` COLOR_PURE_WHITE [C].
  - Text can also name a colour directly: `~COLOR_BLUE~`, `HC_0x%08x`, or `~BLIP_X|COLOR_PERSONAL~` (decompile `sub_141b713d0`) [C].
  - **Four columns.** The runtime picks one column, `store+0x50`, copied from settings field +0x2D8 when settings change (decompile `sub_145ea88e0`). Column 0 is the default. Columns 1–3 only move hues (reds go orange, pinks go yellow, blues shift) and leave neutrals alone, so they are almost certainly colour-vision accessibility modes [I-medium; the setting's name is hashed and not recovered].
  - A missing name returns the column's fallback colour from the file header [C].
- Names: 198 come from game strings, 37 from dictionary matches and 139 from joaat brute force (`data/main_colortable.json` `name_source`). **636 hashes still have values but no name** [?].
- Alpha values in styles: 0, 5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, plus -2 as a sentinel.
- Gradient fills (`0xCB35F060`) are lists of stops `{pos 0–1, colour name, alpha%}`, plus an angle field: -90 = vertical, -85 = slightly skewed, -79 for the pause backdrop. **Gradients almost always vary alpha on a single colour.** They do not blend two hues.
- `data/fwui_styles.json` now carries an `rgb` next to every colour reference (3,634 of them). All 157 previously unnamed colour hashes in the catalog now have values; 31 of them have names.

## 2. Core palette (column 0) [C — read from the decrypted table]
| Role | Name → value |
|---|---|
| Base surface | BACKGROUND_DARK **#20202C** · BACKGROUND_XDARK **#111111** · PURPLE_XDARK #20202C · READ_OVERLAY_BACKGROUND #20202C · MODAL_BACKGROUND #000000 |
| Light surface | BACKGROUND_LIGHT **#F9F9F9** · WHITE #F9F9F9 · PURE_WHITE #FFFFFF |
| Text on dark | TEXT_LIGHT_EMPHASIS_XHIGH **#F9F9F9** · _HIGH **#E6E6E6** · _MEDIUM **#C4C4C4** · _LOW **#ABABAB** |
| Text on light | TEXT_DARK_EMPHASIS_XHIGH **#111111** · _HIGH **#20202C** · _MEDIUM **#404040** · _LOW **#676767** |
| Strokes / effects | STROKE_DARK #20202C · STROKE_LIGHT #F9F9F9 · EFFECT_OUTLINE #111111 · EFFECT_DROP_SHADOW #111111 |
| Accent | THEME_ACCENT_PRIMARY **#FD8AB4** (cols 1–3: #EF61AE / #F364B2 / #F277A4) · _DISABLED #C4C4C4 · THEME_ACCENT_SECONDARY #F9F9F9 · THEME_ACCENT_PRIMARY_PHONE_DEFAULT #111111 |
| State | STATE_FOCUS #F9F9F9 · STATE_HOVER #FD8AB4 · STATE_DISABLED #676767 · STATE_NEUTRAL_DISABLED #313131 · STATE_WARNING #D8303A · STATE_SUCCESS #7ADD95 · STATE_FAILURE #D8303A · STATE_STUN #5EC1FF · STATE_STUN_CLIP #3091CA |
| Values | VALUE_POSITIVE #7ADD95 · VALUE_NEGATIVE #D8303A · VALUE_NEUTRAL #F9F9F9 · VALUE_WARNING #F09999 |
| Meters | METER_HEALTH #F4ADC6 · METER_ARMOR #01A2FC · METER_STAMINA #75EAD5 · METER_OXYGEN #75EAD5 · METER_SPECIAL_ABILITY #A588FF · METER_FILL_VEHICLE_BOOST #5DD5F0 · METER_BACKGROUND #111111 · METER_TRACK_NEUTRAL #202020 · METER_TRACK_DISABLED #313131 |
| Central messages | CENTRAL_MESSAGE_DEFAULT #F9F9F9 · _FAILURE #D8303A · _BUSTED #2099CD |
| Missions / map | MISSION #FD8AB4 · MISSION_STORY / MISSION_NAME / OBJECTIVE #FF74A6 · MISSION_NAME_FLASH #FFE0EB · TASK_DEFAULT #F9F9F9 · PERSONAL / COMPANION #26F7DB · WAYPOINT #22E8CD · FRIENDLY #5ECDFF · WANTED / DAMAGE / NOTIFICATION_BADGE #D8303A · HEAT #7A1919 · COLLECTIBLE_UNIQUE / WEAPON_UNIQUE / STORE_ITEM_NEW #FFD464 · HUD_STREET_NAME #006C4D · SUBTITLE_TEXT #888888 |
| Reticle / wanted | RETICLE_DEFAULT #FFFFFF · RETICLE_ENEMY #FF0000 · RETICLE_FRIENDLY #5ECDFF · WANTED_STAR_ACTIVE #FFFFFF · WANTED_STAR_INACTIVE #888888 |
| Basic hues | RED #D8303A · RED_BRIGHT #FF0000 · BLUE #2099CD · GREEN #7ADD95 · YELLOW #FFD464 · ORANGE #F6A990 · PURPLE #AA81DE · PURPLE_LIGHT #D5B4DB · PURPLE_DARK #432B4F · PINK #FD8AB4 · TEAL #22E8CD · GOLD / CASH_GOLD #7E6B29 · GRAY #888888 |
| Grey ramp | GRAY_XXLIGHT #E6E6E6 · GRAY_XLIGHT #C4C4C4 · GRAY_LIGHT #ABABAB · GRAY_XDARK #313131 · BLACK #111111 · PURE_BLACK #000000 · MASK #000000 · INPUT_CONTROL_BACKGROUND #313131 · PSI_ICON_BACKGROUND #404040 |
| Phone OS | PHONE_OS_BLUE #2A7EFC · PHONE_OS_RED #E42A20 · PHONE_OS_GRAY_DARK #404040 · PHONE_OS_GRAY_LIGHT #F2F2F7 · OS_GRAY_MID #C3C3CA · PHONE_CARD_BACKGROUND #F9F9F9 · PHONE_BACKGROUND_DEFAULT #C4C4C4 · PHONE_APP_NAVIGATION_BAR_BACKGROUND #F9F9F9 · STATE_HOVER_OS_DEFAULT #F9F9F9 |
| Per-app accents | PAYMENT #6E1ED3 (focus #2D0C57) · GALLERY / PHONE_SETTINGS #2A7EFC · VEHICLE_MANAGEMENT #22E8CD (bg #282834) · TEXT_MESSENGER #2572E6 (outgoing bubble #CFE2FF) · CONTACTS focus #048738 (bg #E6E6E6) · NEWS focus #FF3A30 (bg #F9F9F9) · FITNESS #9FB1BA (bg #000000 / #181B1C; RED #FF4343, AMBER #FF8A00, GREEN #54AA66) · TAXI bg #181E36 / #30354B · CRYPTO bg #2E0832 (gradient #190527) · DATING_GREEN #43FFB0 |
| Credits / misc | DUSTY_NEON_GRADIENT_1..4 #432B4F → #503359 → #5F3C67 → #915187 · TEXT_CREDITS_TITLE #FF8DA9 · TEXT_CREDITS_FLASH #FF66E1 · CURRENCY_STASH #22E8CD · TROPHY_GOLD #FAB708 · _SILVER #959595 · _BRONZE #AB5215 |

### Corrections to pass 1
- **Confirmed:** #20202C ink, #F9F9F9 XHIGH and #FD8AB4 accent (VISE and vice-patch measured these correctly).
- **HIGH/MEDIUM/LOW** are neutral greys #E6E6E6 / #C4C4C4 / #ABABAB, not FruitBasket's bluish #F2F2F2 / #BCC1C9 / #8B9099.
- **WHITE is #F9F9F9**, the same as BACKGROUND_LIGHT and STROKE_LIGHT. It is not lavender #F4F1FA, and PURE_WHITE is #FFFFFF.
- **STATE_FOCUS is #F9F9F9**, and **STATE_HOVER is the pink accent**, not a light tone.
- **STROKE_DARK = #20202C** and **EFFECT_OUTLINE = #111111**, so outlines are darker than plates.
- **The settings purple is DUSTY_NEON_GRADIENT_1..4** (#432B4F → #915187). vice-patch's #623E69→#915187 is a measured mix of these.
- FruitBasket's other guesses were close or wrong: PURPLE #AE8AD8 vs #AA81DE, GRAY_LIGHT #B9C0C2 vs #ABABAB, accent #EC8FB7 vs #FD8AB4.
- Several mods draw a pink rule in #F06EA0 (NativeQuit, vice-patch). That value is **not in the table**; use #FD8AB4.

## 3. Palette from GFX movie shapes [C]
These literal RGB values sit inside the Scaleform movies (`scripts/gfxinfo.py`). Movies bake their own art colours; runtime-coloured parts come from the table above.
- **Core ink:** `#20202C` (= COLOR_BACKGROUND_DARK).
- **HUD:** #FFF9CB, #495664, #6D6E8C, #8E8FBC, #797AA0, #9FA0C6 (lavender-grey ramp), #FFE35B, #FF3333, #AA5DD4, #5B1E85, #E3883B, #FFC289, #FFDE98. Gradients #FF0700→#20202C, #596371→#7B97B0, #E65186→#FFE35B.
- **Phone:** #61469B, #BB3693, #D4FFDE, #D2A6F3, #FFC924, #F4911E, #6612D1, #7653AB, #0D0525. Gradients #A588B6→#D5D1D9 and #50BBDE→#A3E5F3.
- **Loading screens (2560×1440):** "Vice" gradient #FFAF00 → #FF6BD2 → #FF0081 → #BE0084 → #850186; teal #DBE9CC → #91BCC8 → #5E92A0; fade to #20202C.
- **Credits backdrops:** #403C67→#17172C, #237287→#28375C, #915187→#432B4F (= DUSTY_NEON_GRADIENT_4→_1), #6B2E47→#3E1A37, plus #4A5B9B.
- **Input icons:** #000000 / #FFFFFF / #676767 (= STATE_DISABLED).

## 4. Surface recipes (decoded styles) [C]
Resolved with the table: BACKGROUND_DARK = #20202C, BACKGROUND_XDARK = #111111, BACKGROUND_LIGHT / STATE_FOCUS / STROKE_LIGHT / WHITE = #F9F9F9, STROKE_DARK = #20202C, PURPLE_XDARK = #20202C.
So the help plate is #111111 → #20202C at 70%, and the focused row is a #F9F9F9 gradient (100% → 30%) with a 3-px #F9F9F9 stroke at 30%.

| Style | Recipe |
|---|---|
| BACKGROUND_PAUSE_MENU | gradient angle -79: BACKGROUND_DARK 100% @0.2 → 80% @1.0 |
| HUD_TOAST_BACKGROUND | vertical gradient BACKGROUND_DARK 70% → 100%; outline STROKE_DARK 30%, 3 px, offset 2 |
| HUD_HELP_BACKGROUND | vertical gradient BACKGROUND_XDARK 100% → BACKGROUND_DARK 70%; outline STROKE_DARK 100%, 3 px, offset 2 |
| STAT_INFO_PANEL_TITLE_BACKGROUND_GRADIENT | vertical gradient PURPLE_XDARK 70% → 100% |
| MENU_BACKGROUND_NEUTRAL_ENABLED | BACKGROUND_DARK at **0%** (rows are transparent until focused) |
| MENU_BACKGROUND_FOCUSED_ENABLED | gradient angle -85: STATE_FOCUS 100% @0.5 → 30% @1.0; outline STROKE_LIGHT 30%, 3 px |
| DIVIDER_LIGHT | BACKGROUND_LIGHT 20% |
| DIVIDER_LIGHT_GRADIENT_FADE_RIGHT | BACKGROUND_LIGHT 20% @0.54 → 0% @1.0 (horizontal) |
| CONTROL_SCROLLBAR_NUB | WHITE 20%, radius 8 |
| HUD_EFFECT_BACKGROUND_BLUR | effect property `0xF2AA5C5C` id 0xDD31FA76 (a blur effect; 218 layout uses) |
| PHONE_APP_NAME_BACKGROUND_RADIUS | radius 48 or 64 (by variant) |

## 5. Shape and line [C]
- **Corner radii (RadiusX, 2160p):** 16 is dominant (78 uses). Others: 40, 32, 24, 8, 4, 12, 22, 56, 48, 4.5, 3, 20, 25. Phone: 48/64.
- **Stroke `Thickness`:** 3 (710 uses), 6 (219), 4 (62), 9, 28, 24. `StrokeThickness` 60/48 is used for radial meters.
- **Rule heights:** 3 px (275) and 2 px (73).
- **Text outline thickness:** 12 (in-world/HUD text), 8 (cash), 4 (countdown), 3 (central message).

## 6. Type scale
See typography.md. In 2160p: 44 · 52 · 64 · 68 · 72 · 78 · 84 · 96 · 108 · 112 · 160 · 312 · 390.
