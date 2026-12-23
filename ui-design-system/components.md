# Components

## 1. fwui element vocabulary [C]
- **Roots:** UIScreen (136), UIMovieView (65), rage__fwuiPrefab (603), rage__fwuiSubscreenPrefab (14), rage__fwuiCoreControlPrefab (11), rage__fwuiFlowBlock (61, state machines that load resources and route between screens), uiSafezone (HUD).
- **Containers:** rage__fwuiPanel, rage__fwuiGrid, StackPanel, Viewbox, rage__fwuiCanvas, uiPriorityCanvas, ScrollViewer (+ scrollviewer_mask).
- **Leaves:** UIText, UIRectangle (Style or Color/Alpha, RadiusX, Thickness), UIImage (TextureDictionary + Texture, or TiledTextureId; Stretch), and SceneHosts (UICompassSceneHost, UIPointsOfInterestSceneHost).
- **Behaviours:**
  - uiVisibilityBehavior / uiVisibilityAnimationBehavior (slots)
  - rage__fwuiSetRootPredicateBehavior
  - rage__fwuiDisplayObjectBehavior (SymbolName → AS3 class)
  - uiScreenHotkeyBehavior (HintText IB_*, Message, ScriptEventOp, FlowOp)
- **Bindings:** BindingSet/LinkRequests `{MemberPath PATH_LOCAL, BindingSetup PATH_ABSOLUTE e.g. PlayerOverheadManager.DynamicItems, Converter e.g. rage__fwuiUIItemCreatorConversion {DefaultType prefab}}`. StyleConversion maps state → style name.
- **Input messages:** rage__fwuiInputMessageAccept, Back, ExitMenu, ItemNavigatePage, MenuOption, Toggle, AcceptHold, PreAccept, ResetDefaultSingleOption; uiInputMessageWheel*, uiInputMessagePhotoMode, ToggleExtraInfo.
- **Hint labels:** IB_SELECT, IB_BACK, IB_ADJUST, IB_EXIT, IB_SCROLL, IB_ACCEPT, IB_TOGGLE.

## 2. Core control library (`controls/core/*`, `core_controls/core/*`) [C ids]
- **controls/core:** blip, breadcrumb, button_toggle, checkbox, divider, divider_list_item, divider_solid, headset, labeled_checkbox, labeled_icon, list_item_background, list_scroll_arrow_up/down, menu_item_new, meter, meter_segmented, pagination_indicator, pagination_pip, pill_counter, radial_meter, radio_button, slider, stat_meter, stepper.
- **core_controls/core:** button_control, category_filter/header/indicator_control, data_tab_control, navigation_support_control, scroll_bar_control, tab_control, tab_header_control, tab_item_control.

## 3. User controls (`controls/user/*`, about 120) [C ids]
- **List items:** list_item_menu_navigation(_condensed/_numbered), list_item_slider, list_item_stepper, list_item_checkbox, list_item_button_toggle, list_item_radio_toggle, list_item_meter, list_item_value, list_item_subheader(_small, _breadcrumb, _switch_group), list_item_confirmation, list_item_icon_image, list_item_expand_on_focus_{slider, slider_balance, slider_color_picker, stepper, button_toggle, preset_save}, list_item_fixed_height_*, list_item_label_only_right_aligned.
- **Headers and tabs:** menu_header(_no_tabs/_short), tab_group(_dot/_icon/_short), tab_icon, tab_shard(_icon), menu_sort, breadcrumb.
- **Panels:** info_panel, stat_info_panel (+ _activity_hub, _item_description, _picker, _weapon_wheel), product_info_panel(_stat), info_card_modifier, info_callout, info_label_banner(_stat), info_labeled_{checkbox, counter, icon, meter, stat_meter, vehicle_meter, limit_indicator}, info_ped_group, info_vehicle_condition.
- **Misc:** hud_cash / non_hud_cash, item_counter(_overlay), notification_badge, sticker, background_blade, background_image, brand_name, mod_brand_panel / mod_group / mod_group_item (vehicle mods), picker_general_host / picker_item_audio / picker_item_floor, side_menu_host, switch_group, options_root_index, tiled_highlight_phone, tiled_hover_highlight_phone, grid_item_medium.
- **Feature prefixes:** map_scripted, task_log, progress, shops, hud/controls/input_hints, hud_quick_select, hud_modular/{scoreboard, score_timers, messages}, phone/app_*, notification_center, settings_menu, arcade_game, hud/feeds/{toast, ticker, help, reticle_message, mission_name}.

## 4. Anatomy of key components (2160p) [C]
| Component | Spec |
|---|---|
| **Menu list item** | Row max 1920 wide, min 128 tall. Grid 32 / label* / 32 / value* / 32. Background MENU_BACKGROUND_NEUTRAL_ENABLED (transparent) → MENU_BACKGROUND_FOCUSED_ENABLED (STATE_FOCUS gradient 100→30% at -85°, plus a 3-px STROKE_LIGHT outline at 30%). Text MENU_TEXT_NEUTRAL_ENABLED (52/68/84). A NEW marker uses COLOR_STORE_ITEM_NEW. A divider DIVIDER_LIGHT_GRADIENT_FADE_RIGHT 3 px tall. Navigation chevron icon 64×64 |
| **Checkbox** | CHECKBOX_BACKGROUND_NEUTRAL: BACKGROUND_DARK 30% + 3-px STROKE_LIGHT 30%. CHECKBOX_CHECKMARK_NEUTRAL uses the `checkbox_tick` texture |
| **Slider** | track INPUT_CONTROL_SLIDER_TRACK_NEUTRAL_ENABLED (BACKGROUND_LIGHT 30%), 3 px high, max 367 wide. Fill INPUT_CONTROL_ON_ENABLED = THEME_ACCENT_PRIMARY 100% |
| **Toggle on** | INPUT_CONTROL_ON_ENABLED (accent pink) |
| **Scrollbar** | nub CONTROL_SCROLLBAR_NUB = WHITE 20%, radius 8 |
| **Header tabs** | MENU_HEADER_TAB_GROUP height 72/104/128. Active text THEME_ACCENT_PRIMARY; inactive TEXT_LIGHT_HIGH. Selected-tab animation: text scales 1→1.25 and the underline fades in over FAST + (0,.82,.2,1) |
| **Focus ring (widgets/phone)** | WIDGET_FOCUS_ADORNMENT: no fill, 4-px PURE_WHITE outline, radius 44. Phone APP_TILE_FOCUSED: 4-px STATE_HOVER_OS_DEFAULT outline |
| **Notification badge** | 32×32 RED_BRIGHT with a 3-px STROKE_LIGHT 30% ring |
| **Toast / help plate** | see hud.md |
| **Button prompt** | icon 64/80/96 (MENU_PROMPT_ICON_SCALE) + BUTTON_PROMPT_TEXT ($font16, 12-px EFFECT_OUTLINE) |

## 5. Scaleform AS3 widget classes (inside GFX) [C]
general.hud.Compass, general.hud.ThreatRing, general.hud.WantedStars, general.hud.CashCounter, general.minimap.Altimeter, rockstar.display.Highlight, rockstar.display.HighlightPhone, MessageBubble, Waveform, rockstar.fwui.foundation.ColorStore (the runtime colour table), rockstar.fwui.styles.*, rockstar.input_icons.InputIconV2.

## 6. Resolved colours (pass 2) [C]
| Component | Colour |
|---|---|
| Menu row focus | STATE_FOCUS #F9F9F9 |
| Hover | STATE_HOVER = accent #FD8AB4 |
| Disabled | #676767 |
| Neutral-disabled | #313131 |
| Checkbox background | #20202C at 30% with a #F9F9F9 30% stroke |
| Slider track | #F9F9F9 at 30% |
| Slider fill / toggle-on | #FD8AB4 |
| Toggle off (INPUT_CONTROL_BACKGROUND) | #313131 |
| Scrollbar nub | #F9F9F9 at 20% |
| Notification badge | RED_BRIGHT #FF0000 (columns 1–3: #FF8400 / #FF5400 / #FF1414) |
| WIDGET_FOCUS_ADORNMENT ring | PURE_WHITE #FFFFFF |

## 7. Pass 3: component states and behaviour
- **States:** `data/value_conversions.json` has 193 state → style maps (91 named). Toggles, list rows, tab shards, phone contacts and payment buttons all swap styles on focus and disable [C].
- **Behaviour:** AS3 has no list, scroll or focus logic; it is native. See [scaleform-behaviour.md](scaleform-behaviour.md) [C].
- **Highlight ring:** 6 px white; the phone variant is 3 px with a 96-px corner [C].
- **Per-component blueprints:** `screens/*.md`. Every prefab under `controls/` is exported with solved boxes in `layouts/` (index: [screens/README.md](screens/README.md)).
