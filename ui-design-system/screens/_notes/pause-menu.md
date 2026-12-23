**How it fits together.** The root is a 1088-px-wide blade (`MENU_BLADE`, `BACKGROUND_PAUSE_MENU` gradient) on the left edge, over the blurred game frame. The logo (`index_options_main`, 256×256) sits at (64,56) and the list starts at y 432. Each row is 128 px tall with 16 px between rows: a 64-px icon at x+32 and a 52-px Art Deco Regular label at x 176. [C sizes / I computed boxes]

**States.** Focus is a style swap through value conversions [C]:
- `common_controls+list_item_background`: `MENU_BACKGROUND_NEUTRAL_ENABLED` → `MENU_BACKGROUND_FOCUSED_ENABLED`.
- `common_controls+list_item_text_body_conversion`: `MENU_TEXT_NEUTRAL_ENABLED` (#E6E6E6) → `MENU_TEXT_FOCUSED_ENABLED` (#20202C).
- The icon swaps from `IMG_Icon` to `IMG_Icon_Focused` (`index_*_focus.png`).
- Nothing tweens: the highlight moves in one frame.

**Motion.** The blade enters with `blade_slide_in` (x −1088 → 0, 0.2 s, bezier .40/0/.59/1). The rows then cascade with `list_item_slide_and_fade_in` (20 px slide + fade, 0.1 s, a 0.033 s stagger per row).

**Sound.** `PAUSE_MENU_SOUNDSET`: NAV_UP/NAV_DOWN for rows, BUMPER_LEFT/RIGHT for tabs, ACCEPT/BACK.

**Recreation.** ../recreations/pause-menu.html shows the root blade with "Map" focused. The settings page (../recreations/settings.html) shows the header tab group with one tab open.
