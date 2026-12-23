# Pause menu and frontend menus

Root view MV_PauseMenu_Root (+ PAUSEMENU_SIMPLE, ModalAlerts, fps_counter). Layout `SCRN_PauseMenu` (data.rpf `0x11F00000`, 5,732 lines of XML). UI app hash PauseMenu 0x01C46AD2 [3P]. Data binding `pause_menu.DataProvider.PauseMenuVisible` [C].

## 1. SCRN_PauseMenu tree (abridged) [C]
```
SCRN_PauseMenu                         hotkeys: IB_BACK→InputMessageBack, PM_INDX_PHOTOMODE→uiInputMessagePhotoMode
└ PAN_Menu_Open  (Style MENU_BLADE: columns 1088px | *)
  └ PREFAB_Options_Root_Index
    ├ PRE_Blade_Background  (Style BACKGROUND_PAUSE_MENU: -79° BACKGROUND_DARK 100%→80%)
    └ PAN_Navigation_Container › VB_Navigation_Scaler (Viewbox) › GRD_Navigation_Content
       ├ PAN_Navigation_Header › IMG_Logo_Large (texture index_options_main)
       └ PAN_Navigation_List_Host › STACK_Navigation_Root_Index
          ├ PREFAB_List_Item_Map        IMG_Icon index_map / IMG_Icon_Focused index_map_focus,
          │                             Cir_Alert (INPUT_CONTROL_ON_ENABLED = accent dot) + Alert_Halo_Pulse (alert_halo),
          │                             TXT_Label (marquee), PRE_Divider (DIVIDER_LIGHT_GRADIENT_FADE_RIGHT)
          ├ PREFAB_List_Item_Game       index_game(_focus)
          ├ PREFAB_List_Item_Offers     index_offers(_focus)
          ├ PREFAB_List_Item_Help       index_help(_focus)
          ├ PREFAB_List_Item_PhotoMode  index_photomode(_focus)
          ├ PREFAB_List_Item_Settings   index_settings(_focus)
          └ PRE_Item_Counter_Narration  "X / Y"
  SS_SaveGame_Index_Open › PREFAB_Options_SaveGame_Index (MENU_HEADER) › Save / Load / New / Exit, GRD_Build_Number (GAME_BUILD_FORMATTED)
  SS_Mission_Options (MISSION_OPTIONS_BACKGROUND_GRADIENT) › Mission_Info_Options_Panel (OVERLAY_MENU_* text,
     DIVIDER_LIGHT_GRADIENT_FADE_LEFT, MENU_LISTITEM_LAYOUT_PARAMS_AUTO_STAR) › Restart_Stage / Skip_Stage (lock icon) / Restart_Mission / Quit
```
Each index row is an icon (64×64, with a separate *_focus texture) plus a label. Focus swaps the icon texture and paints MENU_BACKGROUND_FOCUSED_ENABLED.
Other pause subscreens: `pause_menu/mission_info_options_panel` and `options_sub_savegame_index`.

## 2. Measurements
| Item | Value |
|---|---|
| Blade width | 1088 px @2160 = **544 @1080** [C]; VISE measured 540 [3P] |
| Screen grid | columns 64 / * / 64; rows 56 / 256 / 120 / * / 56 (2160p) [C] |
| Rows | vice-patch [3P]: x 32, w 480, h 64, step 72, first at y 216 (1080p). VISE [3P]: highlight 475×60 at x 33, rows 69.5 apart |
| Selected row | light gradient (#FFFFFF → #EBEBF0 → #6E6E7A per vice-patch) with dark ink #1C1C26 [3P]; engine style is STATE_FOCUS 100%→30% at -85° plus a 3-px STROKE_LIGHT outline at 30% [C] |
| Title | VISE: cap height 32, tracking 1.6 [3P] |
| Button hints | bottom row, y ≈ 991 @1080; disc 26 px with a 2-px ring; text cap 17 [3P]. Labels IB_SELECT / IB_BACK / IB_ADJUST / IB_EXIT / IB_SCROLL / IB_TOGGLE [C] |
| Open / close | PAUSE_MENU_SIMPLE_FADE 0.2 s quad [C]; highlight snaps instantly [3P] |

## 3. Settings (MV_Settings_Host, `settings_menu/*`) [C ids]
- List items (11 variants): slider, stepper, checkbox, toggle, colour picker, balance.
- info_boxes (6); controller_button_align_left/right.
- `setting_visual_simulations` textures preview settings.
- Soundset SETTINGS_MENU_SOUNDSET.
- vice-patch measured [3P]: the settings page uses a **purple gradient** backdrop #623E69→#6A406E→#915187. Tabs on #F9F9F9 with ink #1C1828; tabs off #6F4F76 with ink #E2D6E8. Accent #FD8AB4. Divider #7C6183. VISE measured tabs 34 px high with skew 3 (slanted "shard" tabs = `controls/user/tab_shard`), a switch of 62×28 and a slider of 181×13.

## 4. Map (MV_Map_Scripted_App_Host, `map_scripted/*`) [C ids]
header_tab(_group), filter_toolbar_item, info_items (7), list_item_map_legend_{code, script}, list_item_map_subcategory, map_cursor, map_scripted_cursor_tag, overlay_clock, tooltip_card, sticky_tooltip_card, tab_brief, tab_characters.
Map movie palette: #F3901E, #9966CC, #3F4A56 [C]. Blip styles in `map/data/fwuiAreaBlipStyle`. Sound MAP_MENU_SOUNDSET (SET_DESTINATION).

## 5. Other frontend menus [C ids]
- **Progress** (MV_ProgressMenu_Root): grid tiles (medium portrait/square, small landscape(+meter), large portrait), progress_info_panel (16 items), item lock states, footer_tip_text. Sound PROGRESS_MENU.
- **Shops** (MV_ShopMenu) and **Rockstar Store** (MV_RockstarStore): interactive_tile_list, product_panel enter/exit, background_gradient_fade, tab_shard animations, SHOP_ICON_NEW / menu_store_item_new, STORE_CURRENT/ORIGINAL_PRICE ($font19), SCR_Store_Purchase_Pending.
- **Inventory wheels** (MV_HudQuickSelect): stat_info_panel_weapon_wheel, INVENTORY_WEAPON/TRAY/RADIO_MENU soundsets, NAV_WHEEL sound, uiInputMessageWheel*. Prior art (neon-weapon-wheel) swaps MV_HudQuickSelect styles.
- **Help** (MV_HelpMenu_Root), **Save/Load** (MV_SaveLoad_Game, SCR_Save_Game_Operation_Pending), **Game restart**, **Task log**, **Storage management**, **Generic dynamic list**, **Activity launcher**, **Content card**.
- **Alerts:** ModalAlerts; FULLSCREEN_ALERT_HEADER_TEXT ($font11 160) / _BODY_TEXT ($font12); the alert page push RVA is 0x023598B0 [3P].

## 6. Pass 2 [C / 3P]
**Resolved colours:**
- Blade: BACKGROUND_PAUSE_MENU = #20202C at 100→80%.
- Focused row: #F9F9F9 at 100→30% with a #F9F9F9 30% stroke. Its text becomes dark ink #20202C.
- Active tab: #FD8AB4.
- The settings purple is DUSTY_NEON_GRADIENT_1..4: #432B4F, #503359, #5F3C67, #915187.

**Sound:** PAUSE_MENU_SOUNDSET (see motion-and-sound.md).

**Shared 1.0.2.1 constants** (vice-patch, bbc-mods and Meritline agree):
- Settings label 0x2226FB22.
- Sidebar list vtable 0x0631AD00 (id 0x2482E34C).
- Button vtable 0x06310470; text vtable 0x061A2C90.
- Landing page 0xEC2120BE; Settings app 0x72417E17; PauseMenu UI app 0x01C46AD2.

**Routes to a native pause entry:**
- VISE `register_pause_entry`, used by NativeQuit.
- bbc-mods deep clone, which works on LARP/VODKA.
- vice-patch style-key swap: refresh 0x669EF0, style key at widget +0x12C. Tested on VODKA only.

**Alert screen:** layout `persistent_assets/fullscreen_messages` → SCRN_AlertScreen / PAN_AlertScreenMessage, SAFEFRAME_MAIN_SCREEN. Hotkeys Accept, Back, Option, OptionAlt and Start, each with a Hold variant [C, decrypted].

## 7. Pass 3: blueprints and recreation
- Per-screen recipes with real 2160p boxes, styles (all text-size variants), colours, fonts, text and textures: [screens/pause-menu.md](screens/pause-menu.md), [screens/settings.md](screens/settings.md), [screens/map.md](screens/map.md), [screens/store.md](screens/store.md), [screens/photo-mode.md](screens/photo-mode.md), [screens/alert-dialog.md](screens/alert-dialog.md), [screens/loading.md](screens/loading.md).
- Static 3840×2160 recreations: [recreations/pause-menu.html](recreations/pause-menu.html), [recreations/settings.html](recreations/settings.html).
- **Correction:** the pause blade **does** slide. `blade_slide_in` tweens OFFSET_X −1088 → 0 over 0.2 s, and the rows cascade in with a 0.033 s stagger [C] (motion-and-sound.md §5).
- Focus is a style swap through `data/value_conversions.json` (`common_controls+list_item_background`, `+list_item_text_body_conversion`) [C].
