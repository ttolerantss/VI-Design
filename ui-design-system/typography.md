# Typography

## 1. Font library [C]
`gfxfontlib_efigs.gfx` (data.rpf `0xADF3000`) holds 17 DefineFont3 faces: quadratic outlines on a 1024-unit em, in twips.
`gfxfontlib_jefigs`, `_chinese_simplified`, `_chinese_traditional`, `_japanese` and `_korean` add noto_sans_jp/tc, mantou_sans and ot_pudshingocoeizstdn_med.
The library also exports AS3 symbols `fontlib.gfxfontlib_efigs.Main_<face>`.

| id | Face | Role (inferred) | Ascent/Descent (1024 em) | Space |
|---|---|---|---|---|
| 3 | gta_art_deco_regular | UI body | 1044.5 / 307.2 | 307 |
| 17 | gta_art_deco_bold | emphasis, menu bold | 1044.5 / 307.2 | 307 |
| 16 | gta_art_deco_condensed_bold | headers, tabs, prompts | 1044.5 / 307.2 | 205 |
| 6 | gta_art_deco_condensed_heavy | big HUD headers | 1044.5 / 307.2 | 205 |
| 11 | gta_art_deco_gamer_condensed_bold | gamer tags / prompts (inferred) | 1044.5 / 307.2 | 205 |
| 9 | gta_art_deco_currency_condensed_bold | cash ($ glyph differs) | 1044.5 / 307.2 | 205 |
| 10 | gta_art_deco_condensed_bold_monospaced | timers, ammo (20 glyphs: digits and separators) | | 205 |
| 15 | gta_art_deco_regular_monospaced | tabular figures (20 glyphs) | | 307 |
| 4 / 8 | robin_pro_regular / bold | phone OS and apps (inferred) | 1013.75 / 317.45 | 287 |
| 1 | futura_book | legal and credits (inferred) | 1289.2 / 339 | 315 |
| 13 / 2 | pricedown / pricedown_italic | stingers: WASTED, mission passed, logo | 811 / 243.7 | 226 |
| 7 | rage_italic | script / signature | 887.8 / 420.85 | 273 |
| 5 | machine_pro | arcade / in-world signage (inferred) | 955.4 / 310.25 | 287 |
| 12 | gta_subtract | arcade / stylised (inferred) | 982 / 259 | 254 |
| 14 | bookman_oldstyle_bold | credits headers (inferred) | 963.5 / 236.5 | 348 |

Art Deco metrics [C]: cap height 716.8, x-height 532.5, descender about 212–230 (1024 em). That is a tall x-height (0.52 em) geometric grotesk.
Converted TTFs live in `assets/fonts/` (private reference only, see NOTICE.md). `specimen.html` renders them; they were checked visually and render correctly in Chromium.

## 2. `$fontN` slots → faces (pass 3: **solved**) [C]
The FontMap is data, not code. It lives in **`data.rpf` → `data/language_sheets`** (PSIN, 18,936 bytes; extract with `scripts/rpf9_member.py … language_sheets`). It holds **13 language sheets** of 24-byte records `{u32 joaat(face), u32 joaat("$fontN"), u32 joaat(bold face) or 0, u32 0, u32 0, u8 mask, pad}`; 313 records in total. Decoder: `scripts/fontmap.py`, output `data/fontmap.json`.

How it was traced [C decompile + exe]: the text interface table at RVA `0x6194EE0` (`g_146194ee0`, read from `game_scarlett_master.exe`) has `+0x98 = sub_141d08050`. That walks the current language's records and passes each to `sub_144037ca0`, which resolves the five hashes to strings and calls `sub_141cf9980` (FontMap add) with `($fontN, face, bold face, …)`. GFx then logs `Applying FontMap: "`. Face strings are not in the exe, which is why pass 2 found nothing; the hashes resolve against the identifiers inside `gfxfontlib_*.gfx`.

**EFIGS sheet (English and the 8 other Latin/Cyrillic sheets are identical except for one EN row):**

| Slot | Face | Bold runs use | Styles using it (count) / examples |
|---|---|---|---|
| $font0 | gta_art_deco_regular | gta_art_deco_bold | engine default for language checks (`sub_142236240`) |
| $font1 | gta_art_deco_regular | gta_art_deco_bold | GFx default text format (36 px); 4 styles |
| $font3 | **pricedown** | — | 42: HUD_MESSAGE_TITLE (390 px stingers) |
| $font7 | gta_art_deco_gamer_condensed_bold | — | gamer tags: exe `~fo|$font7~%s~fo~` |
| $font11 | gta_art_deco_condensed_bold | — | 254: headers, tabs, MENU_SUBHEADER, NAVIGATION_CONTROL_TEXT_*, HUD_TOAST_TEXT_TITLE |
| $font12 | gta_art_deco_regular | gta_art_deco_bold | 174: MENU_TEXT_*, HUD help/toast body, subtitles |
| $font13 | gta_art_deco_bold | — | 118: MENU_TEXT_BOLD_*, TITLE_*_V3, PICKER_TEXT |
| $font14 | robin_pro_bold | — | 390: phone headers/values, ATM buttons, PAYMENT_APP_TEXT_CASH_MAIN |
| $font15 | robin_pro_regular | robin_pro_bold | 1,366: phone OS and apps body, PHONE_CLOCK |
| $font16 | **gta_art_deco_condensed_heavy** | — | 45: BUTTON_PROMPT_TEXT_*, MISSION_NAME_FEED_TITLE_* |
| $font17 | gta_art_deco_regular_monospaced | — | 3 |
| $font18 | gta_art_deco_condensed_bold_monospaced | — | 57: timers, FPS counter, positions |
| $font19 | **pricedown** | — | 45: **HUD_STATS_CASH**, ACTIVE_WEAPON_TEXT_AMMO_*, CREDITS_THEME_NAME_* |
| $font20 | bookman_oldstyle_bold | — | 0 styles |
| $font21 | futura_book | — | 23: arcade game text |
| $font22 | machine_pro | — | 9: arcade titles |
| $font23 | gta_subtract | — | 9: arcade leaderboard |
| $font24 | gta_art_deco_currency_condensed_bold | — | inline currency runs: exe `~fo|FontName=$font24~` |
| $font25 | pricedown_italic | — | 5: HUD_MODULAR_COUNTDOWN* |
| $font26 | rage_italic | — | 5: CREDITS_THEME_TITLE_*, CREDITS_HEADER_1_TEXT |
| $font27 | gta_art_deco_regular | gta_art_deco_bold | EN sheet: mask 1 → art deco, mask 2 → noto_sans_jp_medium |
| $font28 | gta_art_deco_regular | gta_art_deco_bold | 1: CREDITS_JOB_TITLE_TEXT |
| $font29 | gta_art_deco_bold | — | 4: CREDITS_NAME_TEXT* |
| $font30 | gta_art_deco_condensed_bold | — | 3: CREDITS_HEADER_2/3_TEXT |

Slots 2, 4–6, 8–10 have no record (unused).

**Corrections to the pass-2 inference:** $font16 is condensed **heavy** (not gamer); $font19 (cash, ammo) is **Pricedown**, not the currency cut; $font3 and $font25 confirmed Pricedown / Pricedown Italic; $font21–23 are futura_book / machine_pro / gta_subtract; $font26 is rage_italic, $font28–30 are art deco regular/bold/condensed bold; $font14/15 Robin Pro bold/regular confirmed. The currency cut is only reached through `$font24` inline runs.

**CJK sheets** [C]: sheet 3 (Simplified Chinese) maps body slots to noto_sans_sc_regular/bold and $font3 to ideafonts_chunhei; sheet 5 (Japanese) noto_sans_jp_medium/extra_bold, condensed slots ($font11/16/22/23) to ot_pudshingocoeizstdn_med; sheet 9 (Korean) suite_medium/extra_bold; sheet 12 (Traditional Chinese) taipei_sans_tc_regular, noto_sans_tc_extra_bold, mantou_sans for $font3. In every sheet $font7, $font19, $font24 and $font28–30 keep the Latin faces, and $font25 stays pricedown. Sheet → language order follows the 13 non-empty records of the same file's language block (Pt, ES, RU, zh-Hans, FR, JA, es-MX?, IT, PL, KO, EN, DE, zh-Hant) [I-high].

`mask` [C]: a record with mask ≠ 0 is applied only if bit `1 << sub_145a7ea80()` is set; `sub_145a7ea80` reads bit 2 of `g_147453dbc` [I: a regional/alternate-font flag]. Only the EN `$font27` rows use it.

## 3. Text-style record (`0x817F7129`) [C fields, I labels]
| Field | Meaning | Common values |
|---|---|---|
| `0x4F77C288` | font slot (joaat $fontN) | see above |
| `0x2A3F3AFD` | point size in 2160p | 84 (729 records), 68 (700), 52 (656), 44, 64, 72, 96, 56, 48, 108, 112, 78, 160, 312, 390 |
| `0x2BAED8C4` | line spacing → AS3 `TextFormat.leading` (px) [C name in AS3, I-high field match] | body +9; condensed headers -12 … -16.5; display -23 / -35 |
| `0x5783F24C` | letter spacing → AS3 `TextFormat.letterSpacing` (px) [C name in AS3, I-high field match] | body -0.2 / -0.1; condensed +0.5 … +1.1; mission name +3.38 |
| `0x42AB6841` | truncation character | 8230 (U+2026 …) or -1 (none) |
| `0x551C3AE3` | **horizontal align** 0 left, 1 right, 2 center (3 justify) [C enum order from AS3 `TextStyleProperty.getHAlignAsString`; field match I-high: HUD_STATS_CASH/ammo = 1, MENU_STAT = 0] | |
| `0x01F9E9B9` | **vertical align** 0 top, 1 center, 2 bottom [C enum order from `getVAlignAsString`; I-high field match, 1,818 of 2,559 records = center] | |
| `0x4F7D3D07` | 4.0 everywhere [I = min auto-shrink or outline quality] | |

Variants: a style has up to three records keyed **1, 3 and 4**, typically sizes 52 / 68 / 84. This is almost certainly the **user text-size setting** (small/medium/large) [I-high]. At the default 1080p output, divide by 2: **26 / 34 / 42 px**.

## 4. Recipes (2160p; halve for 1080p) [C]
| Use | Slot | Size (variants) | Leading / tracking | Colour | Outline |
|---|---|---|---|---|---|
| Menu row | $font12 | 52/68/84 | 9 / -0.2 | TEXT_LIGHT_EMPHASIS_HIGH | — |
| Menu row bold | $font13 | 52/68/84 | 9 / -0.1 | TEXT_LIGHT_EMPHASIS_HIGH | — |
| Menu subheader | $font11 | 72/78/84 | -16 / 0.6 | TEXT_LIGHT_EMPHASIS_XHIGH | — |
| Header tab | $font11 | 64/68/84 | -15 / 0.5 | active THEME_ACCENT_PRIMARY, inactive TEXT_LIGHT_HIGH | — |
| Info item | $font11 | 52/68/84 | -12 / 0.9 | TEXT_LIGHT_HIGH | — |
| Button prompt | $font16 | 52/64/68/84 | -16.5 / 0.7 | TEXT_LIGHT_XHIGH | EFFECT_OUTLINE 12 |
| HUD help / toast body | $font12 | 52/68/84 | 9 / -0.2 | TEXT_LIGHT_HIGH | — |
| HUD toast title | $font11 | 64/68/84 | -23 / 0.6 | TEXT_LIGHT_XHIGH | — |
| Objective | $font13 | 52/68/84 | 9 / -0.1 | TEXT_LIGHT_XHIGH | EFFECT_OUTLINE 12 |
| Subtitles | $font12 | 48/68/108 (160 max) | 9 / -0.2 | TEXT_LIGHT_HIGH | layout max width 1500 |
| Cash | $font19 = **pricedown** | 64/68/84 | 0 / 0 | VALUE_NEUTRAL | EFFECT_OUTLINE; the AS3 `CashCounter` forces a 9-px `COLOR_EFFECT_OUTLINE` outline [C] |
| Ammo | $font18 | 52/68/84 | -12 / 0 | TEXT_LIGHT_XHIGH | STROKE_DARK 12 |
| Central message | $font11 | 160 | -35 / 1.1 | TEXT_LIGHT_XHIGH | EFFECT_OUTLINE 3 |
| Stinger title | $font3 | 390 | -10 / 0 | CENTRAL_MESSAGE_DEFAULT | — |
| Radar clock | $font15 | 32–52 | 0 / 0 | TEXT_LIGHT_XHIGH | EFFECT_OUTLINE 12 |

Rules of thumb [I]:
- Body copy is sentence case at slightly negative tracking.
- Headers and tabs use condensed cuts with positive tracking, and are usually upper case (label strings).
- Anything over the 3D world gets a dark outline rather than a box.

## 5. Pass 2: what mods use [3P]
- **VISE** builds a runtime atlas from `gfxfontlib_efigs.gfx`: 8 fonts and 976 glyphs. It maps plain = art_deco_regular, bold = art_deco_bold, condensed = condensed_bold, heavy = condensed_heavy. In the repo it ships Roboto Medium as a stand-in.
- **Overlay mods** (vice-patch, Meritline) use Bahnschrift SemiBold Condensed for headers and Segoe UI for body, because the game face isn't on Windows.
- **VISE measured pause text:** cap height 17 with tracking 0.9; title cap 32 with tracking 1.6; alert title cap 53, condensed, tracking 2.15.

## 6. Pass 3: how text styles reach Scaleform [C, AS3 bytecode]
Decoded from `rockstar.fwui.styles.*` in the HUD/phone/map movies (`scripts/abcdump.py`, dumps in `data/abc/`). See scaleform-behaviour.md.
- `StyleManager.acquireStyle(hash)` calls the native `ExternalInterface` with atStringHash("fwuiStyleManager.AcquireStyle") and receives a flat array of style properties, each tagged by a class hash (`fwuiLayoutParamStyleProperty`, `fwuiFillStyleProperty`, `fwuiStrokeStyleProperty`, `rage__fwuiTextStyleProperty`).
- **Text property array order:** `font` (a *string*, e.g. "$font12"), hAlign, vAlign, fontSize, truncationType, aaType, letterSpacing, lineSpacing, paragraphStyle, autoSize.
- `apply()` builds a `TextFormat {font, align, size, letterSpacing, leading}`, calls `TextFieldEx.setVerticalAlign`, sets `wordWrap = (paragraphStyle == 1)`, `multiline = (paragraphStyle >= 1)`, and `antiAliasType` = ADVANCED for joaat("advanced") = 0x0B71A6A7 or NORMAL for joaat("normal") = 0x4F48E202.
- **Truncation is native.** `truncationType` is stored but never used in AS3. The `…` comes from Rockstar's `TextFieldEx.setTruncate / setTruncateChar` extensions, which the engine calls directly.
- **Text outlines** use `TextFieldEx.setOutline(px)` + `setOutlineColor(ARGB)` (stroke property → `SolidColorParameters.applyTextStroke`, alpha packed into the top byte).


## 7. Pass 3: text-style field names [3P, PSO schema]
The liam-mcelhaney122/gta6-modding-sdk PSO schema for build 1.0.2.1 (`rage__fwuiTextStyleProperty`, read as data) names the hashed fields used in `data/fwui_styles.json`:
- `leading?` = **LineSpacing**
- `tracking?` = **LetterSpacing**
- `enum_551c3ae3` = HAlign
- `enum_01f9e9b9` = VAlign
- `flag_8c176b32` = ParagraphStyle
- `u8_65c9e423` = WordWrapHintingThreshold
- `size_1080p` = PointSize
- `truncation_char` comes with TruncationType (0x42ab6841)

`f_4f7d3d07` is unnamed in the schema too. Further fields include CaseConversionType, TextSubstitutionType, AutoSize, WordWrapHinting and AntiAliasType. For strokes (`rage__fwuiStrokeStyleProperty`) the fields are Thickness, Miter, ScalingType, JoinType, CapType and Hinting. The value labelled `offset?` in the catalog is most likely Miter [I-low].
