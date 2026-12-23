# Reference screenshots wanted

The recreations in `../../recreations/` are built only from game data (layouts, styles, colour table, fonts, textures).
Where the data does not give a number, the pages mark the value **[I]**. In-game screenshots would let us check those
values and change them to [C].

## What to capture
Use a **3840×2160 (4K) output**, HDR **off**, with the default text size and default colour mode. Save **lossless PNG**
(Xbox capture → PNG). Drop the files in this folder, named as in the list below.

| File name | What to show | Checks |
|---|---|---|
| `pause-root.png` | Pause menu just opened, "Map" row focused, no submenu | blade gradient, row height/spacing, focus fill, logo position, background blur |
| `pause-game.png` | Pause menu → Game sub-blade open | sub-blade offset, header size, build-number row |
| `settings-display.png` | Settings → Display tab, Brightness row focused | tab shards, row height (132.6?), slider length, info-panel x (≈2503?) |
| `settings-toggle.png` | Any settings row with an ON toggle and one with OFF | toggle colours, knob size |
| `phone-home.png` | Phone up on the home screen | phone position on screen, wallpaper, icon grid, widget |
| `phone-app.png` | Phone → Messages (or Contacts) | list row heights, header |
| `hud-help.png` | A help prompt in the top-left (e.g. "Press … to …") | box padding, text size, blur |
| `hud-toast.png` | A feed toast/notification on the right | toast width, icon panel, colours |
| `alert.png` | Any warning/alert dialog (e.g. quit to dashboard) | modal dim, title size, divider |
| `loading.png` | A loading screen | art layering, spinner position |
| `map-legend.png` | **pass 4:** Pause → Map, legend open, first row focused | toolbar/legend positions, header tabs, clock placement |
| `store-home.png` | **pass 4:** Rockstar Store home, first tile focused | tile size, cover fade, focus outline offset |
| `photo-mode.png` | **pass 4:** Photo mode menu open with the grid on | panel background (the layout gives it no style), row heights |
| `hud-blur-check.png` | **pass 4:** a help box over a high-contrast edge (e.g. a building against sky) | **HUD blur radius** (estimated σ 24 px at 2160p) |
| `pause-blur-check.png` | **pass 4:** pause menu over the same scene, plus one frame of the scene unpaused | **pause blur radius** (σ 40 px est.), the −1 EV dim, contrast and vignette |
| `phone-home.png` (as above) | **pass 4:** also hold still in third person, default camera, standing | measure the 4 glass corners → `scripts/phone_placement.py --quad` gives the exact transform |

Optional (pass 4): a 60 fps clip of **holding d-pad down** in Settings for ~2 s. It confirms the repeat cadence (first repeat ≈ 500 ms, then 150 ms) and the 0.75 s scroll ease.

Optional: a short 60 fps clip of opening the pause menu and moving down two rows, to check the 0.2 s blade slide and
the 0.033 s row stagger in `../../motion-specs.md`.

Screenshots are Rockstar IP. Keep them private, as with `../fonts/NOTICE.md`.
