# Iconography and textures

## 1. Two kinds of icon [C]
1. **Vector symbols inside GFX movies.** These are input glyphs, reticles, wanted star, threat cone, blip emoji, relationship/temperament faces, the AI-assistant marker and mission-complete stingers. They scale perfectly.
   I rendered them to SVG with `scripts/gfx2svg.py` into `assets/icons/` (contact sheets: `_gfx_sheet.html` and `input_icons_xbsx/_sheet.html`).
2. **Bitmap textures in texture dictionaries** (`ttdb` RDS5 pools, BC-compressed). Layouts reference them by dictionary + name, or by `TiledTextureId`. **The pixels were not decoded here [?].**

## 2. Input glyphs (`input_icons.gfx`, symbols `platform_xbsx.input_icons.Main_Button_N`) [C]
Style: a white disc or keycap with a 2-px-equivalent black outline and a black letter. D-pad tiles are dark grey #676767 with a white highlighted arm.
| N | Glyph | N | Glyph |
|---|---|---|---|
| 4–7 | D-pad up/down/left/right highlighted | 8–11 | D-pad all / combos |
| 12–20 | Left stick: up, down, left, right, click (L3, with cap), neutral, up-down, left-right, rotate | 21–29 | Right stick: same set |
| 30 A · 31 B · 32 X · 33 Y | face buttons (letters, no Xbox colours) | 34 LB · 35 LT · 36 RB · 37 RT | shoulder keycaps |
| 38 Menu (≡) · 39 View (⧉) | | 58 / 59 | L / R stick rotate (alternate) |

The ID table agrees with the controller-icons mod [3P]. `rockstar.input_icons.InputIconV2` animates them for hold, mash, rotate and gutter.

## 3. HUD vector symbols (platform_xbsx/hud/Main) [C]
- **Reticles:** Auto, AutoInaccurate, Center, Dot, GrenadeLauncher, POI, Pistol, RocketLauncher, Shotgun, Simple, SimpleShotgun, Sniper, SportBall, VehicleRocket. Thin white lines with a dark outline.
- WantedStar, Threat (cone), PersistentCenterDot, MeterMicrogame, MissionCompleteStinger.
- Relationship / Temperament components and BLIP_EMOJI_* (hearts, devils, faces in a lavender/pink/green palette with thick dark outlines).
- AIAssistant marker (a corner-bracket frame).
Rendered SVGs: `assets/icons/gfx_hud/`. Generic, phone, map and startup-blip sets are in sibling folders.
Note: gradient fills are approximated in the SVGs, and bitmap fills and text are skipped.

## 4. Texture dictionaries referenced by layouts [C names]
| Dictionary | Contents (texture names seen) |
|---|---|
| controls_core | lock, stepper, checkbox_tick, arrow, alert_halo, tab_group_overflow |
| pausemenu_textures | index_settings(_focus), index_photomode, other index_* tiles (64×64 [3P]), VI logo 260×256 [3P]; texture-set key 0xF12C8D5E71C5119B [3P] |
| hud_textures / hud_modular | player_status_*, prompt_status_*, trophy, star |
| blips | map blips (styles in `map/data/fwuiAreaBlipStyle`) |
| boot_flow, setting_visual_simulations, pausemenu_map, persistent_assets | boot/legal art, settings previews, map |

TiledTextureIds: weapon_glow, PHONE_OS_ARROW, PHONE_OS_LOCK, PHONE_OS_EXTERNAL, APP_NAVIGATION_BAR_BACK, menu_store_item_new, stat_arrow_up/down, SOCIAL_PROFILE_OFF, veh_*.
`Stretch` modes: FILL, UNIFORM_TO_FILL, NONE.

## 5. Icon style rules [I]
- Pictograms are **solid white silhouettes** on dark with a heavy dark outline when they sit over the world. In menus they have no outline.
- Status emoji use a soft palette (lavender #8E8FBC, pink #E65186, lime green, peach #FFC289) with a 2–3 px dark keyline.
- The standard icon box is 64 px (2160p), so 32 px at 1080p. Prompt icons are 64/80/96 by text size.

## 6. Pass 2 [3P from working mods]
**Texture sets.** Keys are the low 64 bits of MurmurHash3-x64-128 of the lower-case name (VISE `ui_kit_draw.luau`):

| Set | Key | Textures |
|---|---|---|
| pause tabs | 0xF12C8D5E71C5119B | `index_options_main` (260×256 VI logo); `index_map/_game/_offers/_help/_photomode/_settings/_quit`, each with `_focus` (64²); `selection_arrow_left/right` |
| controls | 0x75C5206AEF67001B | `lock`, `slider_nub` 12×44, `stepper` 32×64, `checkbox_tick/cross`, `star` 128² |
| spinner | 0x5901D069D0C283AC | `busy_spinner` |
| screens | 0x97AF5E91D0CF2A75 | `menu_item_en_selected` 960×128, `background_qr_sign_in`, `background_warning`, `background_settings` (2048×1024) |

**Blip sprites confirmed in game** (Leonida-Map-Tracker, by trial):
- `blip_weapon_pistol`, `blip_cash`, `blip_car`, `blip_boat`, `blip_plane`, `blip_lock`, `blip_npc`, `blip_taxi`, `blip_van`, `blip_objective`, `blip_wanted_star`.
- `blip_emoji_*`: skull, camera, money, fire, heart, star, eyes, diamond, gun, bomb, party, poop, 100, thumbs_up, sunglasses.
- A sprite name that doesn't exist gives an invisible blip.

**Blip styles:**
- `blip_style_pickup_object` and `_pickup_weapon`.
- BLIP_STYLE_WAYPOINT 0x85C4987B, FRIENDLY 0xFAAB68A9, OBJECTIVE 0x1857A152, SAFEHOUSE 0xFA79D23F.
- BLIP_STYLE_NORTH and DEBUG_PINK draw nothing.

**Input-icon movie** (controller-icons mod):
- The movie is found by its structure. Its URL builder is the pointer slot 0x62F3388.
- The exe formats `gamepad_icons%s.gfx` with the suffix `_xboxseriesx` [C decompile].
- Icon classes end in `_<n>` with the same ids as §2.
