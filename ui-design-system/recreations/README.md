# Recreations (pass 3 + 4)

These are static HTML/CSS pages at 3840×2160 that scale to the window. `scripts/recreate.py` generates them from the exported layouts, using the real fonts (`assets/fonts`), textures (`assets/textures`), colours and layout numbers. Hover any element to see its fwui type, name and style. Each page ends with a [C]/[I] table.

| Page | Shows | Fidelity |
|---|---|---|
| [pause-menu.html](pause-menu.html) | Root blade with the "Map" row focused | **Close to 1:1** for the blade, rows, icons, focus styling and logo. The game frame behind it is a stand-in [I]. |
| [settings.html](settings.html) | Settings header with the tab group ("Display" open), and subheader, slider, toggle on/off and stepper rows, plus the info-panel header | **Close to 1:1** for sizes and styles. Row and tab text are sample values. The info-panel position and slider length are [I]. |
| [phone-home.html](phone-home.html) | Phone home screen: status bar, assistant widget, app grid, wallpaper | **1:1 inside the 864×1536 canvas.** The phone's placement on screen and its body are [I]/missing. |
| [hud-toast-help.html](hud-toast-help.html) | Help box (top left) and feed toast (top right) | **Approximate.** Styles and sizes are [C]. Final positions depend on runtime feed stacking, and the input glyphs and blur radius are [I]. |
| [map.html](map.html) | **pass 4.** Pause map: header tabs with "Map" active, filter toolbar (pausemenu_map icons), legend list (real blip textures) with the first row focused, prompt strip | **Close to 1:1** for the frame, tabs, toolbar and legend rows. The map image itself is a placeholder (only its DUSTY_NEON backdrop is drawn); the legend entries are samples [I]. |
| [store.html](store.html) | **pass 4.** Rockstar Store home: cover info panel (title, Pricedown cash, sticker, paragraph), two tile rows with the first tile focused | **Close to 1:1** for structure, styles and the focus outline. Tile and cover art are stand-ins, since the store streams its own [I]; the cover's left fade is a CSS approximation of `store_cover_mask` [I]. |
| [photo-mode.html](photo-mode.html) | **pass 4.** Photo-mode menu: icon tab shards with LB/RB glyphs, "Camera" subheader, value rows (first focused, clipped to the scroll viewport), description, 16:9 thirds grid, prompts | **Close to 1:1** for the panel, rows and grid. The tab icons and the option names/values are stand-ins [I]. |
| [loading.html](loading.html) | **pass 4.** Loading screen plate with the busy spinner turning 358° per 1.6 s | Spinner **1:1** [C]. The loading art is one layer of loading_screen_00; real screens are layered GFX timelines [I]. |
| [alert-dialog.html](alert-dialog.html) | **pass 4.** Modal dialogue: 50% dim, solid band, light and theme dividers, 112 px title, body, Confirm/Cancel prompts | **Close to 1:1** for the template. The text is sample text [I]. |

Pass 4 also draws **real input glyphs** (`input_icons_xbsx/Main_Button_N`, default Xbox binding [I]) instead of placeholder circles. It fixes two pass-3 bugs: the tab shards' trapezoid `clip-path` was invalid CSS, and the selected shard was drawn at its authored alpha 0. The phone page now places the canvas on screen (Raise / Lower / Flat buttons).

To view them, serve the `ui-design-system` folder on 127.0.0.1 (the pages load `../assets/...`), e.g. `python -I -m http.server 8765 --bind 127.0.0.1 --directory <ui-design-system>`.
Fonts and textures are Rockstar IP for private reference only (see the NOTICE files).
