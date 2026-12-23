# Computer and screen props

Build: Xbox Series 1.0.2.1. Tags: **[C]** confirmed from game data or the exe, **[3P]** third-party, **[I]** inferred, **[?]** unknown.

## Method

1. Candidate names came from OpenVI-CE `levels.txt`: 1,928 names matched computer/screen words [3P name list, C entries].
2. `rpf_pick.py extract` pulled every `levels.rpf → levels/americas/props/**` entry whose name matches the computer regex (see tooling-notes.md). That gave 2,687 manifest rows. 1,244 of them were duplicates, because each prop is listed under both props and propsets.
3. `screen_census.py` read every drawable or fragment for:
   - node/bone names (`Screen`, `Screen_01`, `TV_Screen`, `InteractionPoint_01`, `ScopingPoint_01`, …)
   - shader hashes
   - texture slots
4. `build_props.py` dropped LODs and false positives (privacy screens, display cases, cigar kiosks, signs, cables, helipad lights …) and assigned a category. It also added the 64-bit model hash from vicehook `menu/spawnlist.h` [3P] for 860 of the 861 models.

Results: `data/computer_props.csv` (861 rows) and `data/live_screen_props.csv` (93 rows).

## Counts [C]

| Category | Props | With a screen node | Examples |
|---|---|---|---|
| static_screen_emitter (`le_screen_*`, `le_*_screen`) | 636 | n/a | bank PC/CCTV screens (fleeca/lombank/sinfrontera), hospital, modshop, CCTV 4x3/16x9 `_anim`, hack tablet, hotel tablet, bus stop |
| atm | 27 | 25 | `prop_am_atm_fleeca_01a`, `_mazebank_`, `_lombank_`, `_int_*`, `prop_am_cs_atm_machine_01a/02a` |
| tv | 24 | 22 | `prop_am_tv_01a`…`_11a`, `prop_am_tv_display_mount_01a`, `prop_am_ld_tv_sn42_01a` |
| cctv (monitors/control desks) | 11 | 5 | `prop_am_cctv_monitor_01a/02a/03a`, `prop_am_cctv_control_01a/01b/02b/03a/04a`, `prop_am_cctv_wall_01a` (9 screens) |
| cctv_camera_infra | 27 | 0 | cameras, poles, DVR |
| monitor | 19 | 9 | `prop_am_monitor_lcd_01a/d/g/j`, `_crt_01a`, `_medical_01a/02a`, `prop_am_vertical_monitor_lcd_01a/02a`, `mint_monitor_arm_*` |
| desktop_pc | 11 | 2 | `prop_am_pc_01a/01b` (monitor + screen), `prop_am_pc_tower_01a…05a`, keyboard, mice |
| laptop | 9 | 7 | `prop_am_laptop_01a/b/c`, `_02a/02b`, `prop_am_laptop_briefcase_01a`, `prop_am_ld_laptop_cal_01a`, `prop_am_ld_laptop_karim_01a`, `Prop_AM_Desk_Office_laptop_01a` |
| till_pos | 9 | 7 | `prop_am_till_01a/01b/02a/02b/03a/04a`, `prop_am_self_service_till_01a`, `prop_am_till_scanner_01a`, `prop_am_toll_payment_01a` |
| kiosk_ticket_vending | 20 | 7 | airport check-in, metro tickets, `tickets_kiosk_amloco`, fast-food order kiosk, parking meters, car-wash ticket, vending machines |
| server_network | 10 | 3 | `prop_am_server_01a…07a`, `prop_am_server_small_01a`, modem |
| tablet | 5 | 0 | `prop_am_tablet_01a/02a`, `prop_am_tablet_screen_01a`, `prop_am_ld_borescope_tablet_01a`, `prop_am_cs_jacks_tablet_01a` |
| arcade_gaming | 14 | 3 | `prop_am_arcade_game_01a…04a`, `_faile_01a`, `_hunting_01a`, jukeboxes, game console |
| digital_display_sign | 16 | 1 | `prop_am_screen_bowling_01a`, metro screen, roadside digital gantry, club screens `le_z_sb01_screen_*` |
| marine_vehicle_console | 9 | 1 | `prefab_am_int_console_*` (boat bridge), `prop_am_dyno_console_02a` |
| keyboard_peripheral | 14 | 1 | projectors, barcode/retina/RFID/baggage scanners, fob scanners |
| **Total** | **861** (225 devices + 636 emitters) | **93** | |

These are not in the props tree (vehicle parts, names only from `levels.txt`) [C name]:
- `cmn_int_police_laptop_01/02`
- `<car>_int_pol_laptop_mount_1` for bison1800, buffalo, buffalo6, dominator, gauntlet4, granger, landstalker2, lowline and montagne, which are the police in-car MDTs

Also in the level files:
- `bk04_aptf1b_wrecked_computer` and `ky35_hse1b_broken_laptop` (mission-dressing props)
- `dn28_off1b_lobby_1_digital_direct_kiosk`

## Drawable facts [C]

**Screen nodes.** The modelled screen is a separate named node:
- `Screen` / `Screen_01` / `TV_Screen` / `screen_01` / `Screen_Break` (tv_07a)
- multi-screen props: `prop_am_till_01b` has `Screen_01` and `Screen_02`; `prop_am_cctv_wall_01a` has `Screen_01`…`Screen_09` with `Monitor_01`…`_09`; `prop_am_server_06a` has 2

**Interaction nodes.** These props also carry `InteractionPoint_01`, and some carry `ScopingPoint_01`:
- tills and the self-service till
- CCTV monitors 01a/02a
- TVs 02a/03a/11a
- arcade cabinet faile
- the cabinet display

`InteractionPoint_01` is where the game's entity-interaction system docks the ped (see interaction.md).

**Shaders.** Shader names were resolved by joaat brute force:

| Hash | Shader | On screen props | Elsewhere |
|---|---|---|---|
| bcf03fc1 | standard | 151 | 546 |
| e0b4c573 | standard_decal | 133 | 214 |
| 512937b5 | standard_dirt | 55 | 134 |
| e3ba3129 | standard_alpha | 52 | 117 |
| **f119f925** | **standard_emissive_layer** | **50** | 35 |
| **c18881f1** | **standard_dirt_cutout** | 26 | 10 |
| **2b086876** | **standard_dirt_decal** | **22** | 2 |
| 00b1ecac | standard_emissive | 9 | 20 |
| db8b21bd | standard_emissive_layer_alpha | 2 | 0 |
| 4035d47e | standard_emissive_layer_dirt | 2 | 0 |
| d41ddcc3 | standard_decal_blend | 2 | 54 |

- There is **no dedicated "screen" or render-target shader**. Screens use `standard_emissive_layer` (glow) and `standard_dirt_decal` (glass grime) on the `Screen` node [C].
- Which texture slot the runtime swaps for a render target is not stored in the drawable. It comes from a per-archetype render-target table in the exe. `_GET_RENDERTARGET_HASH_OF_ENTITY` reads it: table `DAT_1476611a8`, 0xF0-byte entries, 4 slots of 0x38 bytes [3P openrage natives notes].
- Most texture-name hashes are generic shared textures and stay unresolved [?]. Two resolve to the model's own name: `prop_am_pc_01a` and `prop_am_monitor_medical_01a`.

## How to tell if a prop has a live screen

The drawable alone cannot prove it [I]. A screen node plus an emissive-layer material marks a candidate (93 props). For proof, query the archetype at runtime:

```lua
local n = GRAPHICS._GET_RENDERTARGET_NUM_OF_MODEL(model_hash64)   -- 0xBB2B5BD41887D70D
for i = 0, n - 1 do
  local rt = GRAPHICS._GET_RENDERTARGET_HASH_OF_MODEL(model_hash64, i)  -- 0x667EB624B4425D48
end
```

The game's own `shared` and `Native` scripts call exactly these two natives before binding UI to a prop (see live-screens.md) [C].

The 636 `le_screen_*` emitters are static emissive planes ("le" = light emitter, in `props/lighting/am_lights_emitters`). They show baked or animated (`_anim`) textures, not render targets [I].
