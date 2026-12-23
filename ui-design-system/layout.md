# Layout

## 1. Coordinate space [C]
- Layouts are authored at **3840×2160**. Full-screen widths of 3840 appear 46× and heights of 2160 72×.
- Scale everything by 0.5 for a 1080p mental model. VISE's kit draws in a 1920×1080 space [3P].
- Loading-screen art is 2560×1440. input_icons.gfx has a 1920×1080 stage.

## 2. Safeframes (`rage__SafeframeConfig`) [C]
| Key | X | Y | Notes |
|---|---|---|---|
| default | 0.90 | 0.90 | |
| safeframe_hud | **0.95** | (inherits 0.90) | user-adjustable via `display.hud.safeframePercentageX/Y` |
| safeframe_prompts | 0.90 | 0.90 | |
| safeframe_main_screen / _adaptive | 1.0 | 1.0 | full-bleed menus |
| safeframe_all_screens | — | — | MaxDisplay 5 (multi-monitor) |

There are profiles per display layout: DISPLAY_LAYOUT_DEFAULT, DISPLAY_LAYOUT_1x1_LANDSCAPE, and so on.
HUD regions are `uiSafezone` roots styled `SAFEFRAME_HUD`, for example SFZ_Compass, SFZ_PointsOfInterest and SFZ_InWorldInputHints. Each holds a SceneHost or MovieView with a `DrawPriority`: compass 11, POI 8.
The SAFEFRAME_HUD style places children in a **5×5 grid** (grid-child span 5×5) [C]. Children use row/column 1 of that grid.

## 3. Layout primitives [C]
- `LayoutParams`: width/heightContentMode (CONTENT_MODE_AUTO | RAW), horizontalAlignment (HALIGN_LEFT/CENTER/RIGHT/STRETCH), verticalAlignment (VALIGN_TOP/CENTER/BOTTOM/STRETCH), min/maxWidth, min/maxHeight, padding.
- `rage__GridParams` columns and rows: `{size, type: SIZING_TYPE_PIXEL | SIZING_TYPE_AUTO | (star)}`. Children use `rage__GridChildParams {row, column, rowSpan, columnSpan}`.
- StackPanel, Viewbox and Canvas (`rage__fwuiCanvas`, `uiPriorityCanvas`) for absolute placement.

## 4. Spacing scale (2160p) [C]
- **Padding:** 16 (414 uses), 32 (124), 8 (93), 4 (77), 24 (70), 14 (48), 48 (28), 10, 40, -3. This is an **8-px grid with a 16-px default**, so 8 px at 1080p.
- **Common element sizes (width/height):** 64 (icons, about 900 uses), 52, 48, 70, 96, 128, 60, 68, 45, 150, 260, 380, 784, 864, 960.
- **`size` values (grid tracks, icons):** 32, 16, 48, 8, 64, 40, 22, 24, 128, 56.

## 5. Menu metrics [C unless marked]
| Thing | 2160p | 1080p |
|---|---|---|
| MENU_BLADE (side menu column) | grid columns **1088 px** + * | 544 (VISE measured 540 [3P]) |
| Pause screen grid | columns 64 / * / 64; rows 56 / 256 / 120 / * / 56 | 32 / * / 32; 28 / 128 / 60 / * / 28 |
| Menu list item (MENU_LISTITEM_LAYOUT_PARAMS) | max width 1920; columns 32 / 1286* / 32 / 618* / 32; min height 128 | 960 wide, 64 tall (vice-patch measured rows 64 tall at a 72 step [3P]) |
| Header tab group height | 72 / 104 / 128 (text-size variants) | 36 / 52 / 64 |
| Menu header max width | 1816–1840 | about 910 |
| Prompt icon | 64 / 80 / 96 | 32 / 40 / 48 |
| Slider track | max 367 wide, 3 tall, at 30% BACKGROUND_LIGHT | 184 × 1.5 (VISE 181×13 hit area [3P]) |
| Notification badge | 32×32, RED_BRIGHT | 16×16 |
| Phone home tile | 144×144 | phone canvas about 864×1536 [3P] |
| Subtitles max width | 1500 | 750 |

## 6. Composition patterns [I]
- **Blade + content:** a left column holds the list (`MENU_BLADE`, about 544 px at 1080p) over a darkened, blurred backdrop (BACKGROUND_PAUSE_MENU: a -79° gradient of dark ink at 100%→80%). The right side holds an info panel or a 3D/map view.
- **Rows** are transparent at rest. Focus paints a light gradient that fades to 30% toward the right, plus a 3-px light stroke at 30%. Text on the focused row switches to dark ink.
- **Dividers** are 2–3 px rules at 20% light, often fading out to the right.
- **HUD** elements sit inside the 95%×90% safeframe and use outlines rather than plates. Toasts and help are the exceptions: they use translucent plates with a gradient and a 3-px stroke.

## 7. Pass 3: solved layouts [C structure / I computed boxes]
`scripts/layout_export.py` re-runs fwui layout (Grid PIXEL/AUTO/STAR tracks, StackPanel, WrapPanel, margins, min/max, alignment, the safeframe inset, text measured with the real TTF advances) on all 1,303 exported layouts. It writes `box: [x, y, w, h]` for every element to `layouts/**.json`. Screen-level boxes are [I]; the pixel sizes they are built from are [C].

Numbers confirmed by the solve:
- **Pause blade:** 1088 wide; list at x 64, y 432; rows 128 + 16.
- **Settings list:** x 64, y 348, 1874×1400. The settings info panel starts at x ≈ 2503 [I].
- **List row columns:** 32 / 1286* / 32 / 618* / 32, min height 128. The row height with a 52-px label is ≈132.6 [I].
- **Phone canvas:** 864×1536. The home grid is 672 wide with 32 spacing.
- **Hashed style-layout fields** [3P, confirmed by name in the liam-mcelhaney122/gta6-modding-sdk PSO schema for 1.0.2.1, `rage__LayoutParams`]: 0x9b74e628 widthContentMode, 0x001098c1 heightContentMode, 0xc59856d1 horizontalAlignment, 0xf9b3e658 verticalAlignment, 0x5137b1bd leftMargin, 0x1b59899c rightMargin, 0x21bb0c13 topMargin, 0xd3bca472 bottomMargin, 0xdaccf529 maxWidth, 0x11510dcb maxHeight, 0x756e09e3 minWidth, 0x7c4ac5f2 minHeight. (A mid-pass draft had left and right swapped; the export was rerun with the corrected labels.)
