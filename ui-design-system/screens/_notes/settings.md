**How it fits together.**
- **Background:** `DUSTY_NEON_RIGHT_TOP_GRADIENT`, a 4-stop gradient from #915187 to #432B4F at 45°, plus the `MENU_BACKGROUND_GENERAL_ART_9` layer.
- **Header:** at (64,56). "SETTINGS" uses `MENU_SUBHEADER` (72 px condensed bold, tracking .6).
- **Tab group:** at y 152 (72 tall), between the LB/RB glyphs. Each tab is a `tab_shard`: a trapezoid filled `NAVIGATION_CONTROL_ON_ENABLED` (#F9F9F9) when selected, with label `NAVIGATION_CONTROL_TEXT_ON_ENABLED` (#111111) or `…_OFF_ENABLED` (#F9F9F9).
- **List:** starts at y 348 and is 1874 px wide. Rows are `MENU_LISTITEM_LAYOUT_PARAMS` (columns 32 / 1286* / 32 / 618* / 32, min height 128).

**Row controls** [C styles via value conversions]:
- **Slider:** the meter fill is `INPUT_CONTROL_ON_ENABLED` (#FD8AB4) on a #F9F9F9 30% track, and the value label sits at the right.
- **Toggle:** 128×64, radius 32.
  - ON: `toggle_button_background_on` → style 0x2269799d (#FD8AB4, 3 px #20202C stroke), with the knob on the right.
  - OFF: `SOCIAL_MEDIA_LIVESTREAM_FEED_PANEL_OUTLINE` (#F9F9F9 30%, 3 px #F9F9F9 60% stroke), with the knob on the left.
  - The knob is style 0x885ea66b (#F9F9F9).
- **Stepper:** the value label, an "n / N" counter, and the 64-px `controls_core/stepper` arrows.

**Info panel.** It sits at x ≈ 2503 [I]: a 72-px subheader, a paragraph, and a preview image from `settings-previews`.

**Recreation.** ../recreations/settings.html.
