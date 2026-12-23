# UI-related natives (GTA VI Xbox 1.0.2.1)

Built by `scripts/natives_ui.py`-style sweep (see README search log) from openrage `natives-gta6-merged.json` + `natives-gta6-labels.tsv`, OnlyMoisties `natives.json` and NotHGM `data/natives/natives.tsv` (6,831 distinct hashes). Selection = keyword hit in name/label (34 keywords) or namespace HUD/UIEVENTS/UIAPPS/UILOG/DATABINDING/PAD/MOBILE/TXD/LOCALIZATION, plus 22 UI natives found only in mod source. Category 14 keeps keyword noise (e.g. VEHICLE_CONTROL) so the counts stay honest.

- Names marked **(label)** are openrage behaviour labels for unnamed hashes [I], not real names.
- **Used by** = a working mod calls it in code or a how-to doc (source scan in `uiwork/modscan.json`, plus the mod reviews). VISE RE notes that only describe a native are not counted. Status words per mod are in modding-native-ui.md.
- Known conflicts: `0xFA1DBFBD03C82A74` is `UIAPPS::_PUSH_UI_NAVIGATION` in VISE/rage.tools (handler 0x044CCD60 unpacks a 20-byte request) but `DATABINDING::_DATABINDING_IS_DATA_PENDING` in openrage labels [?]. `0x028F05B3DB4CB0FA` is `SET_BLIP_PRIORITY` in the merged DB and Kerosene, but VISE and vicehook call it as `HUD::_CLEAR_MESSAGE_REQUEST(type,id)` [?].

**573 natives in 14 categories.**

## HUD messages, feeds, alerts, spinner, credits (30)

| Name | Hash | NS | Params | Ret | Used by |
|---|---|---|---|---|---|
| BUSYSPINNER_IS_ON | `0x209EC5DE7DC4084E` | HUD |  | BOOL |  |
| BUSYSPINNER_OFF | `0xF157B2F9A70BBE46` | HUD |  | void |  |
| _BUSYSPINNER_SET_TEXT | `0x33BAC61B8087328A` | HUD | const char* text | void |  |
| _EVENTS_UI_PEEK_CLEAR_MESSAGE (label) | `0xAA84235DDC85AA11` | UNKNOWN |  | void |  |
| _GET_MESSAGE_REQUEST_STATUS | `0x333B03B7D4BE2E66` | HUD | int type, int requestId | int | Kerosene, VISE, vicehook |
| _GET_STORED_MESSAGES (label) | `0x6F0BCBDE39C5E783` | UNKNOWN | int i0, int i1, int i2 | Any |  |
| _GET_STORED_MESSAGE_COUNT (label) | `0xF5680C120E9A5A0A` | UNKNOWN | int i0 | Hash |  |
| _IS_UI_MESSAGE_QUEUE_EMPTY | `0x3F6D1CC3BE72B720` | HUD |  | BOOL |  |
| _PLAY_HUD_MESSAGE_00 (label) | `0xC3D88B09FDB62E69` | UNKNOWN | Any any0 | Hash |  |
| _PLAY_HUD_MESSAGE_01 (label) | `0xE03ED5F3CF89BE78` | UNKNOWN | Any any0 | Hash |  |
| _PLAY_HUD_MESSAGE_02 (label) | `0x9E6D7DBA958A3325` | UNKNOWN | Any any0 | Hash |  |
| _PLAY_HUD_MESSAGE_03 (label) | `0x4D217EB6E757EA26` | UNKNOWN | Any any0 | Hash |  |
| _PLAY_HUD_MESSAGE_04 (label) | `0x808D0C83BECE7ACE` | UNKNOWN | Any any0 | Hash |  |
| _PLAY_HUD_MESSAGE_06 (label) | `0x8087DCA1216118D5` | UNKNOWN | Any any0 | Hash |  |
| _PLAY_HUD_MESSAGE_07 (label) | `0x5E66DD02E54CC35C` | UNKNOWN | Any any0 | Hash | VISE, VISE hud_hint (type 7) |
| _PLAY_HUD_MESSAGE_08 (label) | `0x980649006A81A193` | UNKNOWN | Any any0 | Hash |  |
| _PLAY_HUD_MESSAGE_11 (label) | `0xBA7724030088670D` | UNKNOWN | Any any0 | Hash |  |
| _PLAY_HUD_MESSAGE_12 (label) | `0xDEC439A6D9502CAB` | UNKNOWN | Any any0 | Hash |  |
| _RECORD_STORED_MESSAGE (label) | `0x14EE85DCABFB012E` | UNKNOWN | Any any0, int i1 | void |  |
| _REGISTER_UI_MESSAGE_CALLBACK | `0x586E9365017189CF` | HUD | int i0, Any any1 | void |  |
| _SET_CUSTOM_MESSAGE_STYLE (label) | `0x9477CE7F7543E254` | UNKNOWN | int i0 | void |  |
| _SET_PAUSE_MAP_MESSAGE (label) | `0x839E2CE34F6E837D` | UNKNOWN | Any any0 | void |  |
| _SHOW_WARNING_MESSAGE_WITH_OPTIONS (label) | `0x8D57FCA15522B1C4` | UNKNOWN | int i0, int i1, Any any2, int i3 | Any |  |
| _STOP_ACTIVE_MESSAGES_OF_TYPE (label) | `0xD462AAF772414BFB` | UNKNOWN | int i0 | void |  |
| _UI_CREDITS_PLAY | `0xC05AC6E32BFBAC7F` | HUD | int creditsHash | BOOL |  |
| _UI_CREDITS_RELEASE | `0x65093F2D88251388` | HUD | int i0 | BOOL |  |
| _UI_CREDITS_START | `0xCC7D7FF6B1E2AA87` | HUD | int i0, BOOL b1 | BOOL |  |
| _UI_CREDITS_STOP | `0xD37D3779046E96A2` | HUD | int creditsHash | BOOL |  |
| _UI_CREDITS_STOP (label) | `0xD89EAB9077B010AB` | UNKNOWN | int i0 | BOOL |  |
| _UNHOOK_UI_MESSAGE_CALLBACK (label) | `0x73B63EE760593425` | UNKNOWN | int i0 | void |  |

## Prompts and interactions (82)

| Name | Hash | NS | Params | Ret | Used by |
|---|---|---|---|---|---|
| GET_ITEM_INTERACTION_PROMPT_PROGRESS | `0x31226DE2E6DC2476` | TASK | Ped ped0, BOOL b1 | int |  |
| UI_PROMPT_SET_HOLD_MODE | `0x8790E747CED66069` | HUD | int i0, int i1 | void |  |
| UI_PROMPT_SET_MANUAL_RESOLVED | `0xE5F7625EAC31B93F` | HUD | int i0, BOOL b1 | void |  |
| UI_PROMPT_SET_STANDARDIZED_HOLD_MODE | `0x97EAFF1094810C75` | HUD | int i0, int i1 | void |  |
| UI_PROMPT_SET_TAG | `0xD1E3705136AD7FE8` | HUD | int i0, Any any1 | void |  |
| UI_PROMPT_SET_TEXT | `0x62CFE87AB90C8339` | HUD | int i0, int i1 | void |  |
| _CLEAR_ENTITY_INTERACTION_BLIP (label) | `0x1EF22F2F686C14C4` | UNKNOWN | Entity entity0 | void |  |
| _CLEAR_ENTITY_INTERACTION_SLOT_PROMPT | `0xD92FEE40335611E3` | ENTITY | Entity entity, int slot | void |  |
| _GET_HAS_INTERACTION_BEEN_COMPLETED | `0xBBCAC00C33D6CC3C` | PLAYER | int i0 | BOOL | VISE prompt_helpers |
| _GET_LOCAL_PLAYER_INPUT_FOR_INTERACTION (label) | `0x53D9A003883D029E` | UNKNOWN | int i0 | int |  |
| _GET_MOBILE_PHONE_ITEM_INTERACTION_FOR_STATE | `0x1DC671CA5DD91A31` | MOBILE | Ped ped, int phoneState | Hash |  |
| _GET_PED_SLOT_ITEM_INTERACTION_STATE (label) | `0xF380A6478D1C5B1B` | UNKNOWN | Ped ped0 | int |  |
| _GET_PROMPT_TARGET_ENTITY (label) | `0x23E1FA79050558B9` | UNKNOWN |  | Entity |  |
| _GRANT_INTERACTION | `0x1E2183CFA8476A5B` | PLAYER | int interaction | void | VISE prompt_helpers |
| _MODIFY_PLAYER_UI_PROMPT | `0x0F91BE31F8AE2B9E` | PLAYER | int i0, Hash promptType, int promptMode, BOOL disabled | void |  |
| _MODIFY_PLAYER_UI_PROMPT_FOR_PED | `0x0658B9CA5C24C812` | PLAYER | int i0, Ped ped, Hash promptType, int promptMode, BOOL enabled | void |  |
| _REGISTER_STANDALONE_INTERACTION | `0x80354D9FD1E3C19F` | PLAYER | int i0, Vector3 vec1, Entity entity2, Vector3 vec3, BOOL b4, BOOL b5, int i6, BOOL b7 | int | VISE prompt_helpers |
| _RESET_PED_UI_PROMPTS_FOR_PLAYER | `0xA99AE56F6F8C13AB` | PLAYER | int player, Ped ped | void |  |
| _SET_ENTITY_INTERACTION_BLIP | `0xA91FFB6553372997` | ENTITY | Entity entity, int blip | void |  |
| _SET_ENTITY_INTERACTION_PROMPT | `0xB814DD7D7D67D47D` | ENTITY | Entity entity, int slot, Hash prompt | void |  |
| _SET_INTERACTION_PROMPT_TYPE (label) | `0x44726F38EDF74992` | UNKNOWN | Entity entity0, Hash hash1 | void |  |
| _SET_ITEM_PROMPT_INFO_REQUEST | `0xCAF09BEC02BE2E2B` | INVENTORY | Entity entity0, Any* p0 | void |  |
| _SET_MISSION_HUD_TRACKER_PROMPT_VISIBLE (label) | `0xFACDF60F3AFA851B` | UNKNOWN | BOOL b0 | void |  |
| _SET_PLAYER_ACTION_PROMPT_HOLD_TIMING (label) | `0x500B1E24F3ADC6D1` | UNKNOWN | int i0, int i1, int i2 | void |  |
| _SET_PLAYER_ACTION_PROMPT_INPUT_TIMING (label) | `0x5A42A88C8E7AD8BB` | UNKNOWN | int i0, int i1, int i2 | void |  |
| _SET_PLAYER_ACTION_PROMPT_INPUT_WINDOW (label) | `0xF634C00BC3BB6355` | UNKNOWN | int i0, int i1 | void |  |
| _SET_PLAYER_ACTION_PROMPT_ITEM_PRICE (label) | `0xFFF1E79D2F051FFC` | UNKNOWN | int i0, float f1 | void |  |
| _SET_PLAYER_ACTION_PROMPT_KEY_COUNT (label) | `0x5A8ADE4B0F7A70F5` | UNKNOWN | int i0, int i1 | void |  |
| _SET_PLAYER_ACTION_PROMPT_KEY_MASH_PARAMS (label) | `0xD5BE0FA996E3E704` | UNKNOWN | int i0, int i1, float f2, float f3, int i4, float f5 | void |  |
| _SET_PLAYER_ACTION_PROMPT_KEY_RHYTHM_PARAMS (label) | `0x8858FA4DABAF01CF` | UNKNOWN | int i0, int i1, float f2, float f3 | void |  |
| _SET_PLAYER_ACTION_PROMPT_KIND_BLOCKED (label) | `0x35C0E668B47569B5` | UNKNOWN | int i0 | void |  |
| _SET_PLAYER_ACTION_PROMPT_LABEL | `0x6377BDA09140EF83` | PLAYER | int action, Hash label | void | VISE |
| _SET_PLAYER_ACTION_PROMPT_LABEL_TEXT | `0xDA932CAEE92F54FB` | PLAYER | int action, Any text | void | VISE |
| _SET_PLAYER_ACTION_PROMPT_PRIORITY (label) | `0xD4F9C2B334B25C21` | UNKNOWN | int i0, int i1 | void |  |
| _SET_PLAYER_ACTION_PROMPT_PROCESS_HASH (label) | `0x0F8559501E73048A` | UNKNOWN | int i0, int i1 | void |  |
| _SET_PLAYER_ACTION_PROMPT_PROFILE (label) | `0xD27A4E61E75152D3` | UNKNOWN | int i0, Any any1 | void |  |
| _SET_PLAYER_ACTION_PROMPT_PROGRESS | `0x45D685814FA02FEC` | PLAYER | int action, float progress | void |  |
| _SET_PLAYER_ACTION_PROMPT_RADIAL_PROGRESS | `0x6835F9ADE2D4DF71` | PLAYER | int action, BOOL enable, float value, BOOL show, float progress | void |  |
| _SET_PLAYER_ACTION_PROMPT_SCALE (label) | `0x9716FF6D86EA6F24` | UNKNOWN | int i0, float f1 | void |  |
| _SET_PLAYER_ACTION_PROMPT_STYLE (label) | `0x948B0AEE2B0AB789` | UNKNOWN | int i0, int i1, int i2 | void |  |
| _SET_PLAYER_COOPERATE_PROMPT_THIS_FRAME | `0x255C369E30953857` | PLAYER | int i0, Vector3 vec1, BOOL b2, BOOL b3 | void |  |
| _UI_PROMPT_ALLOW_PROMPT_TYPE | `0x81B7D300CAD6E34D` | HUD | int type, BOOL allow | void |  |
| _UI_PROMPT_CLEAR_HORIZONTAL_ORIENTATION | `0xBEBD6CD59F6ACA73` | HUD | int id | void |  |
| _UI_PROMPT_CONTEXT_SET_ENTITY | `0x998BDC41B2EF8BF9` | HUD | Prompt prompt, Entity volume | void |  |
| _UI_PROMPT_CONTEXT_SET_POINT | `0xD3C7B04C517B3A11` | HUD | Prompt prompt, Vector3 coords | void |  |
| _UI_PROMPT_CONTEXT_SET_RADIUS | `0x48835B97F38E7FFE` | HUD | Prompt prompt, float radius | void |  |
| _UI_PROMPT_CONTEXT_SET_SCRIPT_VOLUME | `0x6E28700287481862` | HUD | int i0, int i1 | void |  |
| _UI_PROMPT_DELETE | `0xB2EC30A6FF121772` | HUD | Prompt prompt | void | VISE prompts |
| _UI_PROMPT_END_REGISTRATION | `0x5DD527460855D969` | HUD | Prompt prompt | void | VISE |
| _UI_PROMPT_GET_ACTIVE_PROMPT_TEXT | `0x3F87DCBC45A6BB22` | HUD |  | const char* |  |
| _UI_PROMPT_HAS_HOLD_MODE_COMPLETED | `0xBF10F9E81F09A0F9` | HUD | Prompt prompt | BOOL |  |
| _UI_PROMPT_IS_JUST_PRESSED | `0xE2C0533AD878339E` | HUD | Prompt prompt | BOOL | VISE |
| _UI_PROMPT_IS_PRESSED | `0xFF799680DE19F1DC` | HUD | Prompt prompt | BOOL |  |
| _UI_PROMPT_IS_PROMPT_ENABLED | `0x4A7480D7F2FF1220` | HUD | Prompt prompt | BOOL |  |
| _UI_PROMPT_IS_VALID | `0x22EA7656CB8B9604` | HUD | Prompt prompt | BOOL | VISE |
| _UI_PROMPT_REGISTER_BEGIN | `0xA5AE6BE6FB06821B` | HUD |  | Prompt | VISE |
| _UI_PROMPT_SET_ALLOWED_ACTION | `0x7C34F150A9A3E31E` | HUD | Prompt prompt, Hash action | void |  |
| _UI_PROMPT_SET_ATTRIBUTE | `0x1D1E7FC0A9F1892A` | HUD | Prompt prompt, int attribute, BOOL enabled | void |  |
| _UI_PROMPT_SET_CONTROL_ACTION | `0x6B5F7DA74ACAD48B` | HUD | Prompt prompt, Hash action | int | VISE |
| _UI_PROMPT_SET_ENABLED | `0xC59CF2DE75F04B2F` | HUD | Prompt prompt, BOOL toggle | void |  |
| _UI_PROMPT_SET_HOLD_AUTO_FILL_MODE | `0xC83EBA29C316CD18` | HUD | Prompt prompt, int autoFillTimeMs, int holdTimeMs | void |  |
| _UI_PROMPT_SET_HOLD_INDEFINITELY_MODE | `0x14D07D2E15A330B1` | HUD | Prompt prompt | void |  |
| _UI_PROMPT_SET_MASH_AUTO_FILL_MODE | `0x833997FE93C6A782` | HUD | Prompt prompt, int autoFillTimeMs, int mashes | void |  |
| _UI_PROMPT_SET_MASH_INDEFINITELY_MODE | `0xED8D8D8B8499176C` | HUD | Prompt prompt | void |  |
| _UI_PROMPT_SET_MASH_MANUAL_MODE | `0x742C3E39CD208D62` | HUD | Prompt prompt, float p1, float p2, float p3, float p4 | void |  |
| _UI_PROMPT_SET_MASH_MANUAL_MODE_DECAY_SPEED | `0x80464BCE82C6C3DB` | HUD | Prompt prompt, float speed | void |  |
| _UI_PROMPT_SET_MASH_MANUAL_MODE_INCREASE_PER_PRESS | `0x9FC957AA5F2E2863` | HUD | Prompt prompt, float rate | void |  |
| _UI_PROMPT_SET_MASH_MANUAL_MODE_PRESSED_GROWTH_SPEED | `0x67A7D3D6A9244D90` | HUD | Prompt prompt, float speed | void |  |
| _UI_PROMPT_SET_MASH_MODE | `0xF8E3808E209BDC40` | HUD | Prompt prompt, int mashes | void |  |
| _UI_PROMPT_SET_MASH_WITH_RESISTANCE_MODE | `0xA105860A32E4200E` | HUD | Prompt prompt, int mashes, float p2, float p3 | void |  |
| _UI_PROMPT_SET_PLAYER_INPUT_MODE (label) | `0xFBF3B1BC86379A34` | UNKNOWN | int i0, BOOL b1 | void |  |
| _UI_PROMPT_SET_PRESSED_TIMED_MODE | `0xAE2ABD89EB8C2C50` | HUD | Prompt prompt, int depletionTimeMs | void |  |
| _UI_PROMPT_SET_PRIORITY | `0x2F2E9D7635DB0AD7` | HUD | Prompt prompt, int priority | void |  |
| _UI_PROMPT_SET_REGISTER_HORIZONTAL_ORIENTATION | `0x14DD376A26BA6EA8` | HUD |  | Hash |  |
| _UI_PROMPT_SET_ROTATE_MODE | `0x04C2DA7E85418F6A` | HUD | Prompt prompt, float p1, int counterclockwise | void |  |
| _UI_PROMPT_SET_STANDARD_MODE | `0x66888BE43399A986` | HUD | Prompt prompt, int releaseMode | void | VISE |
| _UI_PROMPT_SET_TRANSPORT_MODE | `0x38C599AA7891B5CA` | HUD | Prompt prompt, int mode | void |  |
| _UI_PROMPT_SET_TYPE | `0x6406DC4E0B5A3BAF` | HUD | Prompt prompt, int type | void | VISE |
| _UI_PROMPT_SET_URGENT_PULSING_ENABLED | `0xF70580D33A0BD711` | HUD | Prompt prompt, BOOL toggle | void |  |
| _UI_PROMPT_SET_VISIBLE | `0x021F8A118EDEA533` | HUD | Prompt prompt, BOOL toggle | void |  |
| _UNREGISTER_INTERACTION_FOR_LOCAL_PLAYER (label) | `0xA39FA4DD3F91F338` | UNKNOWN | int i0 | void |  |
| _UNREGISTER_STANDALONE_INTERACTION | `0x00F6E2618E1D85F7` | PLAYER | int i0 | void | VISE prompt_helpers |

## List menu (21)

| Name | Hash | NS | Params | Ret | Used by |
|---|---|---|---|---|---|
| _GET_IS_UI_MENU_ITEM_SELECTABLE (label) | `0xD3F95347D3DD9734` | UNKNOWN | int i0 | BOOL |  |
| _IS_MISSION_HUD_ITEM_VISIBLE (label) | `0x2500C6A2BC6DF401` | UNKNOWN |  | BOOL |  |
| _SET_MISSION_HUD_ITEM_BLINK (label) | `0xE0C9334B1869D755` | UNKNOWN | BOOL b0 | void |  |
| _SET_MISSION_HUD_ITEM_COMPLETE (label) | `0x07ADF76021B07857` | UNKNOWN | BOOL b0 | void |  |
| _SET_MISSION_HUD_ITEM_DIM (label) | `0xA3F41E9C9B19696D` | UNKNOWN | BOOL b0 | void |  |
| _SET_MISSION_HUD_ITEM_ENABLED | `0x9C03F8DA7678F4D7` | HUD | BOOL toggle | void |  |
| _SET_MISSION_HUD_ITEM_METER_PROGRESS | `0x2393355D4F340732` | HUD | float progress | void |  |
| _SET_MISSION_HUD_ITEM_PULSE (label) | `0x0A0B3C3BB7F62F27` | UNKNOWN | BOOL b0 | void |  |
| _SET_MISSION_HUD_ITEM_STATE | `0xAB3E6B51C60B5BE5` | HUD | int state | void |  |
| _SET_MISSION_HUD_ITEM_STATUS_TEXT_INDEX (label) | `0xF9C7B0603C5413B9` | UNKNOWN | int i0 | void |  |
| _SET_MISSION_HUD_ITEM_STRIKE_THROUGH (label) | `0xFFA7F63EF8C094CD` | UNKNOWN | BOOL b0 | void |  |
| _SET_MISSION_HUD_ITEM_SUBTITLE_STRING | `0x85F3D981AA4FEC6E` | HUD | Any text | void |  |
| _SET_MISSION_HUD_ITEM_SUBTITLE_VISIBLE (label) | `0x4A35BECC7F043BEC` | UNKNOWN | BOOL b0 | void |  |
| _SET_MISSION_HUD_ITEM_TEXT_STRING | `0x42E150EA5A2EFDD7` | HUD | Any any0 | void |  |
| _SET_MISSION_HUD_ITEM_TITLE_LABEL_HASH | `0xF485F847455766CC` | HUD | Hash labelHash | void |  |
| _SET_MISSION_HUD_ITEM_TYPE | `0x496DE455D1CA1F5A` | HUD | int type | void |  |
| _SET_MISSION_HUD_ITEM_VARIANT | `0x47BEEDF1889C9B01` | HUD | int variant | void |  |
| _SET_MISSION_HUD_ITEM_VISIBLE | `0xE7D98FE45D1F8AA9` | HUD | BOOL toggle | void |  |
| _UPDATE_HUD_ITEM_LABEL | `0x42233A4468AF2D55` | HUD | const char* text, int index | void |  |
| _UPDATE_HUD_ITEM_STATE | `0x9D63480FCE794239` | HUD | BOOL toggle, int index | void |  |
| _UPDATE_HUD_ITEM_TEXT | `0x0F8F552D681885A3` | HUD | const char* text, int index | void |  |

## Mission HUD and objectives (36)

| Name | Hash | NS | Params | Ret | Used by |
|---|---|---|---|---|---|
| UILOG_HAS_DISPLAYED_CACHED_OBJECTIVE | `0xAD391AC84969651A` | UILOG |  | BOOL |  |
| UILOG_SET_CACHED_OBJECTIVE | `0xBB8C275AF34A2E1E` | UILOG | Any any0 | void | VISE, vicehook |
| _ACQUIRE_MISSION_HUD | `0x97EEEEFD6783B02A` | HUD |  | BOOL |  |
| _CLEAR_CACHED_OBJECTIVE | `0xD884BE07200F2BE8` | UILOG |  | void | VISE, vicehook |
| _DISABLE_UILOG_THIS_FRAME (label) | `0xAEB8E37D5C576D96` | UNKNOWN |  | void |  |
| _GET_OBJECTIVE_BLIP_SPRITE (label) | `0xA1A61CD4B04C12D2` | UNKNOWN | int i0 | int |  |
| _IS_MISSION_HUD_SECTION_VISIBLE | `0x606094A750936A9A` | HUD |  | BOOL |  |
| _RELEASE_MISSION_HUD | `0x450048896ACC781D` | HUD |  | void |  |
| _SET_COMPASS_OBJECTIVE_AREA (label) | `0x100DBD1AE690A29E` | UNKNOWN | Vector3 vec0, float f1 | void |  |
| _SET_MISSION_HUD_ALERT_ACTIVE | `0xB819FB65FCC30E80` | HUD | BOOL toggle | void |  |
| _SET_MISSION_HUD_LIST_VISIBLE | `0x17C0A88F751A05B8` | HUD | BOOL toggle | void |  |
| _SET_MISSION_HUD_MENU_SELECTION (label) | `0x5759F88045FD963B` | UNKNOWN | int i0 | void |  |
| _SET_MISSION_HUD_NOTIFICATION_VISIBLE | `0x63DCA37ACEEB4F2E` | HUD | BOOL toggle | void |  |
| _SET_MISSION_HUD_OBJECTIVE_VISIBLE (label) | `0xCFD6BFD1A35A78BB` | UNKNOWN | BOOL b0 | void |  |
| _SET_MISSION_HUD_OFFSET_FOR_BLIP (label) | `0x5E846A0948D8F87E` | UNKNOWN | int i0, Vector3 vec1 | BOOL |  |
| _SET_MISSION_HUD_PAGE_INDEX (label) | `0x5D7C108BC74F3DF9` | UNKNOWN | int i0 | void |  |
| _SET_MISSION_HUD_PHASE (label) | `0xA13EF22DF0391F39` | UNKNOWN | int i0 | void |  |
| _SET_MISSION_HUD_PRIMARY_COUNTDOWN_VISIBLE (label) | `0xAFF208DDC8B4C431` | UNKNOWN | BOOL b0 | void |  |
| _SET_MISSION_HUD_PRIMARY_DISTANCE_VISIBLE (label) | `0x857775369522F3A0` | UNKNOWN | BOOL b0 | void |  |
| _SET_MISSION_HUD_PRIMARY_LIST_A_VISIBLE (label) | `0xA863083947C9A379` | UNKNOWN | BOOL b0 | void |  |
| _SET_MISSION_HUD_PRIMARY_LIST_B_VISIBLE (label) | `0x3762FC4AB11922A4` | UNKNOWN | BOOL b0 | void |  |
| _SET_MISSION_HUD_PROGRESS_VISIBLE (label) | `0x5CDF5DE5F3CFF660` | UNKNOWN | BOOL b0 | void |  |
| _SET_MISSION_HUD_REMAINING_COUNT (label) | `0xAC9301077972357B` | UNKNOWN | int i0 | void |  |
| _SET_MISSION_HUD_SHOW_TIMER | `0x0FEB1DD85C7F7C88` | HUD | BOOL b0 | void |  |
| _SET_MISSION_HUD_TIMER_DURATION | `0xA99153DE76E59E09` | HUD | int i0 | void |  |
| _SET_MISSION_HUD_TRACKER_METER_VISIBLE (label) | `0x59C0A44CFA888289` | UNKNOWN | BOOL b0 | void |  |
| _SET_MISSION_HUD_TRACKER_NUMBER (label) | `0x878D83ABCF43CA9F` | UNKNOWN | int i0 | void |  |
| _SET_MISSION_HUD_TRACKER_PICTURE_HASH (label) | `0xBE8B351153531D78` | UNKNOWN | int i0 | void |  |
| _SET_MISSION_HUD_TRACKER_RANGE (label) | `0x3588A5F8928F688C` | UNKNOWN | int i0 | void |  |
| _SET_MISSION_HUD_TRACKER_SIGNAL_LEVEL (label) | `0x2BD60A8B614B9930` | UNKNOWN | int i0 | void |  |
| _SET_MISSION_HUD_TRACKER_SUPPRESSED (label) | `0xE315A1D13DBC3C79` | UNKNOWN | BOOL b0 | void |  |
| _SET_OBJECTIVE_BLIP_ACTIVE | `0x08D576189DCC9F68` | MAP | int blip, BOOL toggle | BOOL |  |
| _SET_WORLD_OBJECTIVE_MARKER (label) | `0x77105413AE30A73F` | UNKNOWN | int i0, int i1, int i2, Vector3 vec3 | void |  |
| _UILOG_PRINT_CACHED_OBJECTIVE | `0x2138E9FF1666FAAD` | UILOG | int i0 | void | VISE |
| _UILOG_SET_CACHED_OBJECTIVE_STEP_COUNT | `0xBC671A895B9B396C` | UILOG | int i0 | void |  |
| _UILOG_SET_CACHED_OBJECTIVE_STEP_STATE | `0xDF8AF69AD9259531` | UILOG | int i0, int i1 | void |  |

## Text and localisation (36)

| Name | Hash | NS | Params | Ret | Used by |
|---|---|---|---|---|---|
| DOES_TEXT_BLOCK_EXIST | `0xCF71285B5BAF0D63` | HUD | int i0 | BOOL |  |
| DOES_TEXT_LABEL_EXIST | `0x8BA6C1B45C849525` | HUD | int i0 | BOOL | VISE |
| GET_CURRENT_LANGUAGE | `0x397CA033246E825A` | LOCALIZATION |  | int | bbc-mods |
| HAS_ADDITIONAL_TEXT_LOADED | `0x6B56EBD5447CE98C` | HUD | int i0 | int |  |
| SET_TEXT_RENDER_ID | `0xD72A98A81AAF321E` | HUD | int renderId | void | app-dock |
| TEXT_BLOCK_DELETE | `0xB256518B77DAB261` | HUD | int i0 | void |  |
| TEXT_BLOCK_IS_LOADED | `0xDBAB40D05DCF1C47` | HUD | int i0 | BOOL |  |
| TEXT_BLOCK_IS_STREAMED | `0x7DA0B9A687078D28` | HUD | int i0 | BOOL |  |
| TEXT_BLOCK_REQUEST | `0x0AEFBBF666EBA88C` | HUD | int i0 | BOOL |  |
| _ALTER_PLAYER_ACTION_SET_HELP_TEXT (label) | `0xA752236B2DB6B400` | UNKNOWN | Vector3* outVec0, Any any1, Any* ref2, Any any3, Any any4, Any any5, Any any6 | void |  |
| _BLIP_SET_TEXT | `0x6D506409F43F5177` | MAP | int i0, Any any1 | void |  |
| _BLIP_SET_TEXT_BY_HASH | `0xDDBB343E2839E45E` | MAP | int blip, Hash textLabel | void | VISE, vicehook |
| _CREATE_COPY_OF_LOCALIZED_TEXT | `0xEA1B663679B66ED1` | HUD | Any* ref0 | Any |  |
| _CREATE_EMPTY_LOCALIZED_TEXT | `0xF6A70862450D627C` | HUD |  | Any |  |
| _CREATE_LOCALIZED_TEXT | `0x2383CE86E9D52467` | HUD | int i0, int i1, Any any2 | Any | VISE |
| _CREATE_LOCALIZED_TEXT_FROM_INT | `0xD6D72999D007EBF0` | HUD | int value | Any |  |
| _CREATE_LOCALIZED_TEXT_FROM_LABEL_WITH_ARG | `0x6A8A4B809BEC56D9` | HUD | int flags, int text_hash, Any arg | Any |  |
| _CREATE_LOCALIZED_TEXT_WITH_ARGS | `0xC353F42F8DF7CA46` | HUD | int i0, int i1, Any any2, Any any3 | Any |  |
| _FIND_ENTITY_RADIO_ARTIST_TEXT | `0x4561E0BA4D1CE9CA` | AUDIO | Entity entity0 | int |  |
| _FIND_ENTITY_RADIO_SONG_TEXT | `0x2698153DBC2B0B9A` | AUDIO | Entity entity0 | int |  |
| _GET_SCALEFORM_HASH_FROM_STRING (label) | `0x57DDE4CA53308CAD` | UNKNOWN | const char* str0 | Any |  |
| _GET_TEXT_MESSAGE_DATA | `0x85CF5CC01E0013D5` | MISC | Hash message, BOOL* found | Any* |  |
| _GET_TEXT_MESSAGE_DATA_VERSION | `0x6E4F3215992D8BC6` | MISC |  | int |  |
| _GET_TEXT_MESSAGE_SLOT_COUNT | `0x1E39988B8EE0911D` | MISC |  | int |  |
| _GET_TEXT_THREAD_PARTICIPANTS (label) | `0xE6730FDAA0BDEE03` | UNKNOWN | int i0 | Entity |  |
| _GET_VEHICLE_MAKE_TEXT_FROM_MODEL (label) | `0x9226881282A84EA0` | UNKNOWN | Any any0 | Any |  |
| _GET_VEHICLE_MAKE_TEXT_INFO_FROM_MODEL (label) | `0x71BAF6DA5F71A88F` | UNKNOWN | Any any0, Any* ref1, Any* ref2 | BOOL |  |
| _HUD_QUEUE_TEXT_ENTRY (label) | `0x3D12B03B73A11760` | UNKNOWN | Any any0, BOOL b1, BOOL b2, BOOL b3, int i4 | void |  |
| _HUD_QUEUE_TEXT_ENTRY_WITH_SUBTEXT (label) | `0xD508CB8181F36F94` | UNKNOWN | Any any0, Any any1, BOOL b2, BOOL b3, BOOL b4, int i5 | void |  |
| _IS_LOCALIZED_TEXT_EMPTY | `0x018EAFFAA2C501E5` | HUD | Any text | BOOL |  |
| _SET_SIGN_TEXT_DIGITS | `0xE6A2A7B65BB06E72` | ENTITY | Entity entity, int slot, BOOL spaced, int digit0, int digit1, int digit2, int digit3, int digit4, int digit5, int digit6, int digit7 | void |  |
| _SET_SIGN_TEXT_LABEL | `0xF109D710F4ED27E7` | ENTITY | Entity entity, int slot, Hash textLabel | void |  |
| _STRING_TO_TEXT_LABEL | `0x05F33D59170214EA` | MISC | Any any0, Any* ref1, int i2 | void |  |
| _TEXT_BLOCK_REQUEST_ASYNC | `0x42687BA33EC86A16` | HUD | int i0, Any any1, int i2 | Any |  |
| _TEXT_LABEL_TO_STRING | `0x1DB1E7D1420C2FDB` | MISC | Any* ref0, Any any1 | Any |  |
| _UI_CONTEXT_GET_TEXT_LABEL (label) | `0xBA435D08165B8026` | UNKNOWN | int i0, int i1, Any* ref2 | BOOL |  |

## Map, blips, radar, waypoint (80)

| Name | Hash | NS | Params | Ret | Used by |
|---|---|---|---|---|---|
| BLIP_ADD_FOR_COORDS | `0x09692FFDAAB262AC` | MAP | Hash blipHash, Vector3 coords | Blip | Kerosene, Leonida-Map-Tracker, VISE, vicehook |
| BLIP_ADD_FOR_ENTITY | `0x2591839EDC08B3D0` | MAP | Hash blipHash, Entity entity, Hash hash2, int i3, Vector3 vec4, BOOL b5 | Blip | Kerosene, Leonida-Map-Tracker, VISE, WorldSmith, vicehook |
| BLIP_ADD_FOR_RADIUS | `0x15C345EFBC2ED6F4` | MAP | Hash blipHash, Vector3 coords, float radius, BOOL b3 | Blip | VISE |
| BLIP_ADD_MODIFIER | `0x40E921D099D2C9B5` | MAP | Blip blip, Hash modifierHash | BOOL | Kerosene, VISE, vicehook |
| BLIP_REMOVE_MODIFIER | `0xC2873E904FA62842` | MAP | Blip blip, Hash modifierHash | BOOL | Kerosene, VISE, vicehook |
| BLIP_SIREN | `0x73BC36E97F8814A2` | AUDIO | Vehicle vehicle0 | void |  |
| DOES_BLIP_EXIST | `0xBF7F4C4E327D05E8` | MAP | Blip blip | BOOL | Kerosene, Leonida-Map-Tracker, VISE, vicehook |
| GET_BLIP_COORDS | `0x684259FCDFE3CE68` | MAP | Blip blip | Vector3 | Kerosene, Leonida-Map-Tracker, VISE, vicehook |
| GET_BLIP_FROM_ENTITY | `0x4292902F92D3BE57` | MAP | Entity entity, Hash hash1 | Blip | Kerosene, VISE |
| GET_GPS_BLIP_ROUTE_FOUND | `0x41605FF979625534` | PATH |  | BOOL |  |
| GET_GPS_BLIP_ROUTE_LENGTH | `0x0A37557A444BA3C3` | PATH |  | int |  |
| IS_WAYPOINT_ACTIVE | `0x3954A11BDFD4E440` | MAP |  | BOOL | gta6master, Leonida-Map-Tracker |
| MAP_ENABLE_REGION_BLIP | `0x0F729B8EE9DD1766` | MAP | Hash hash0, Hash hash1 | void |  |
| REMOVE_BLIP | `0xB8555AB50D3C3625` | MAP | Any* blip | void | Kerosene, Leonida-Map-Tracker, VISE, WorldSmith, vicehook |
| RESET_MINIMAP_FOW | `0x9388A28D14C34CC7` | MAP | Hash hash | void | Kerosene |
| SET_BLIP_COORDS | `0x1DC2B631B0098B0A` | MAP | Blip blip, Vector3 pos | BOOL | Kerosene, Leonida-Map-Tracker, VISE, vicehook |
| SET_BLIP_NAME_TO_PLAYER_NAME | `0xE43D4BA6F6C22A5C` | MAP | Blip blip, int i1 | void |  |
| SET_BLIP_PRIORITY | `0x028F05B3DB4CB0FA` | MAP | int i0, int i1 | void | Kerosene, VISE, vicehook (as _CLEAR_MESSAGE_REQUEST); Kerosene (as SET_BLIP_PRIORITY) |
| SET_BLIP_SCALE | `0x84D05DA82C78BBE9` | HUD | Blip blip, float scale | BOOL | Kerosene, VISE, vicehook |
| SET_BLIP_SCALE_2D | `0xD46FFD61197283D9` | HUD | int blip, float scaleX, float scaleY | BOOL | Kerosene |
| SET_BLIP_SPRITE | `0xF812ADA38B08B2CD` | MAP | Blip blip, Hash hash, BOOL p2 | void | Kerosene, Leonida-Map-Tracker, VISE, vicehook |
| SET_MINIMAP_FOW_REVEAL_COORDINATE | `0xA99134918CCB7BFD` | MAP | Vector3 coords, Hash p3 | void | Kerosene, WorldSmith, gta6master |
| SET_MINIMAP_HIDE_FOW | `0x1B95E258670B3C14` | MAP | BOOL b0 | void | VISE |
| SET_RADAR_ZOOM | `0x43ACC5F135472E82` | HUD | int i0 | void |  |
| SET_RADAR_ZOOM_TO_DISTANCE | `0xF55FE44ED5868091` | HUD | float f0 | void |  |
| SET_WAYPOINT_OFF | `0xFDF2CBC60573BE17` | MAP |  | void | gta6master, Leonida-Map-Tracker |
| TRIGGER_SONAR_BLIP | `0xC3203F118D22BCD0` | HUD | Hash typeHash, float x, float y, float z | void |  |
| UNLOCK_MINIMAP_ANGLE | `0xE8643D5FAC8C2171` | MAP |  | void |  |
| VEHICLE_WAYPOINT_PLAYBACK_GET_IS_PAUSED | `0xE74F4F76B292CF54` | TASK | Vehicle vehicle | BOOL |  |
| VEHICLE_WAYPOINT_PLAYBACK_PAUSE | `0x8C99943A75B1953C` | TASK | Vehicle vehicle | void |  |
| WAYPOINT_PLAYBACK_GET_IS_PAUSED | `0x2BC0FE348FEC8A58` | TASK | Ped ped | BOOL |  |
| WAYPOINT_PLAYBACK_PAUSE | `0x55F9012AF0CBDAB9` | TASK | Ped ped, BOOL p1, BOOL p2, BOOL p3 | void |  |
| _ADD_PROP_TO_MINIMAP | `0x57744004EC6DEFA2` | MAP | Hash minimapProp, float x, float y, int i3, int p4 | void |  |
| _ATTACH_BLIP_TO_PLAYER_ACTION (label) | `0xD53B89EF900F8F54` | UNKNOWN | int i0, int i1 | void |  |
| _BLIP_ADD_FOR_MAP_AREA | `0xBC36B10812F5D5B8` | MAP | Hash hash0, int i1, BOOL b2, BOOL b3 | int |  |
| _BLIP_ADD_FOR_MAP_AREA_AT_COORDS | `0xD25677C4A0CFEB4F` | MAP | int i0, int i1, Vector3 vec2, BOOL b3, BOOL b4 | int |  |
| _BLIP_ADD_FOR_STYLE | `0x3D69D139C1A6C206` | MAP | Hash styleHash | Blip | vicehook |
| _BLIP_ADD_FOR_VOLUME | `0x5CBBC18F5910F3AB` | MAP | Hash blipHash, Volume volume, BOOL b2 | Blip |  |
| _BLIP_ADD_STYLE | `0x665C250F429D2678` | MAP | Blip blip, Hash styleHash | BOOL |  |
| _BLIP_CLONE | `0x5733B712B1BCAFC1` | MAP | int blipId | int |  |
| _BLIP_OVERRIDE_COLOUR (label) | `0xB8122E322D15FD34` | UNKNOWN | int i0, BOOL b1, int i2 | BOOL | Kerosene, VISE, vicehook |
| _BLIP_OVERRIDE_FLASHING (label) | `0x432C7F795B63E048` | UNKNOWN | int i0, BOOL b1, BOOL b2 | BOOL | Kerosene, VISE |
| _BLIP_OVERRIDE_POSITION | `0x054A6C54798FC8A8` | MAP | int i0, BOOL b1, Vector3 vec2 | BOOL |  |
| _BLIP_SET_ATTACHED_ENTITY | `0x62918CED7CBC0752` | MAP | Blip blip, Entity entity, Hash style, int p3, BOOL p4 | Blip | Kerosene |
| _BLIP_SET_STYLE | `0x67B53D6E12269B48` | MAP | Blip blip, Hash styleHash | BOOL | Kerosene, VISE |
| _CLEAR_BLIP | `0xD1E674FEFE46D735` | MAP | Blip blip | BOOL | Kerosene, vicehook |
| _CLEAR_BUDDY_BLIP | `0xAB23D30A68850FA4` | PED | Ped ped | void |  |
| _CLEAR_PAUSEMAP_COORDS | `0xBFD357D58360B320` | MAP |  | void |  |
| _FIND_BLIP_LOCATION | `0xF57F32D06A5B1F7F` | MISC | int i0 | int |  |
| _FIND_BLIP_LOCATION_AND_INDEX | `0xA959FDDA343677C8` | MISC | int blip | Any |  |
| _FORCE_ENTITY_COP_BLIP_ALERT (label) | `0x1B2FD25990E7ED74` | UNKNOWN | Any any0, Any any1, BOOL b2 | void |  |
| _FORCE_ENTITY_COP_BLIP_SEARCH (label) | `0xD7387DCE9FF752DA` | UNKNOWN | Any any0, Any any1, BOOL b2 | void |  |
| _GET_ACTIVE_WAYPOINT_COORDS | `0x3C0878C4D64CF2F8` | MAP |  | Vector3 | gta6master, Leonida-Map-Tracker |
| _GET_BLIP_NAME_FOR_LOCATION_SLOT | `0xBCB25652C4E6398B` | MISC | int location, int slot | Hash |  |
| _GET_LOCATION_BLIP_COORDS | `0x47BC079321F54746` | MISC | int i0, int i1 | Entity |  |
| _GET_RADAR_BLIPS_BY_CATEGORY (label) | `0x85C1827BF34DD7A0` | UNKNOWN | Any* ref0, Any* ref1, Any* ref2, Any* ref3, Any* ref4, Any any5, Any any6, Any any7 | void |  |
| _IS_BLIP_ATTACHED_TO_ANY_ENTITY | `0x7072A1E116098987` | MAP | Blip blip | BOOL |  |
| _IS_STORED_ROUTE_TO_BLIP (label) | `0x8F65275C99A73674` | UNKNOWN | int i0, int i1, BOOL b2, BOOL b3 | BOOL |  |
| _PLAYER_MARK_WAYPOINT_TO_BLIP (label) | `0x0CC0B6F6B3F609C7` | UNKNOWN | int i0, int i1 | void | VISE |
| _REGISTER_ENTITY_WAYPOINT (label) | `0xFFE8FBF09FF2555D` | UNKNOWN | Any any0, int i1 | void |  |
| _REMOVE_BLIP_AND_LINKED_HANDLE | `0xC1E34A625065B4E0` | MAP | Blip* blip, Any* linkedHandle | void |  |
| _REMOVE_COP_BLIP_FROM_PED (label) | `0x908FD97ABB8ECB62` | UNKNOWN | Entity entity0 | void |  |
| _REMOVE_PROP_FROM_MINIMAP | `0x5DD14C111FA80156` | MAP | Hash minimapProp | void |  |
| _RESET_MINIMAP_CURRENT_ZONE | `0xA880E58B7A250B3F` | MAP |  | void | VISE |
| _RESET_RADAR_GPS_FLAG (label) | `0xB6FE1171701C7161` | UNKNOWN | int i0 | void |  |
| _SET_BLIP_NAME_TO_PED_NAME | `0x2DC925CBECF754D5` | MAP | Blip blip, Entity ped | void |  |
| _SET_BLIP_STATE_FOR_REGION (label) | `0xB055034BCD00FCF6` | UNKNOWN | Hash hash0, BOOL b1 | void |  |
| _SET_BLIP_TYPE_ENABLED | `0xF2E464A4CC623307` | MAP | Hash type, BOOL toggle | void |  |
| _SET_CURRENT_MAP_ZONE | `0x439336FF59A81362` | MAP | Hash zone | void | Kerosene |
| _SET_MINIMAP_FOW_REVEAL_SCRIPT_AREA | `0xD914996C71387FF6` | MAP | int i0, Hash hash1 | void |  |
| _SET_MINIMAP_FOW_SHOULD_UPDATE | `0x0815AC2C9CD55EF4` | MAP | BOOL toggle, Hash p1 | void | Kerosene, WorldSmith |
| _SET_MINIMAP_SCRIPT_OVERRIDE (label) | `0xC153EA3E71DE8BD8` | UNKNOWN | BOOL b0 | void |  |
| _SET_NEW_WAYPOINT_AT_COORD | `0x43D5F41AED047FF0` | HUD | float f0, float f1, float f2, int i3 | void | VISE |
| _SET_PAUSEMAP_COORDS_WITH_RADIUS | `0xB8D738A41F77B3E7` | MAP | Vector3 coords, float radius, BOOL b2 | void |  |
| _SET_RADAR_CONFIG_TYPE | `0x6E0415B22141DB98` | MAP | int i0 | void |  |
| _SET_REGION_BLIP_DISABLED (label) | `0x5B5F6F49EEC1A08B` | UNKNOWN | Hash hash0 | void |  |
| _SET_SHOW_MINIMAP_OVERRIDE (label) | `0xA1EA197B49682366` | UNKNOWN | BOOL b0 | void | VISE |
| _SET_VERTICAL_INDICATOR_ON_BLIP (label) | `0xB4FE99E6417FB9C0` | UNKNOWN | int i0, BOOL b1 | BOOL | VISE |
| _TRIGGER_SONAR_BLIP_ON_ENTITY | `0x5A3B2836F385DD76` | MAP | Hash typeHash, Entity entity, float f2 | void |  |
| _UNLOCK_BLIP_LOCATION (label) | `0x6FB943AA32795E6E` | UNKNOWN | int i0, int i1 | void |  |

## Phone (21)

| Name | Hash | NS | Params | Ret | Used by |
|---|---|---|---|---|---|
| IS_PED_RUNNING_MOBILE_PHONE_TASK | `0x7D0DA88AD501AD08` | PED | Ped ped, BOOL b1 | BOOL | Kerosene, vicehook |
| _CAN_PED_ENTER_MOBILE_PHONE_STATE | `0x6F1311684178A291` | MOBILE | Ped ped0, int i1, BOOL b2 | BOOL |  |
| _CAN_PED_USE_MOBILE_PHONE | `0xC8FCA87ACD4A3FA2` | MOBILE | Ped ped | BOOL |  |
| _CAN_PED_USE_PHONE_CAMERA | `0xCA39FC3F1EE623A8` | MOBILE | Ped ped | BOOL |  |
| _CAN_PED_USE_PHONE_WHILE_HOLDING_ITEM (label) | `0x6B3565F08B6C6D72` | UNKNOWN | Ped ped0 | BOOL |  |
| _CREATE_MOBILE_PHONE_FOR_PED | `0x2EFDEBB5CEDC5AA1` | MOBILE | Entity entity0, BOOL b1, int i2, float f3, BOOL b4, Any any5, BOOL b6 | void |  |
| _CREATE_MOBILE_PHONE_FOR_PED_WITH_PARAMS | `0x540105F37D54FE21` | MOBILE | Ped ped, Any* params | void | VISE |
| _DESTROY_MOBILE_PHONE_FOR_PED | `0x90BBF18029130F9D` | MOBILE | Ped ped0, BOOL b1, BOOL b2 | void |  |
| _EXIT_CELL_CAM_FOR_PED | `0x63F2CFDEDA1DC8D3` | MOBILE | Ped ped | void |  |
| _GET_CELL_CAM_FILTER_INDEX | `0x19A0C5033BDC7EBE` | MOBILE | Ped ped | int |  |
| _GET_CELL_CAM_LENS_INDEX | `0x94DEE5E8B9DAF941` | MOBILE | Ped ped | int |  |
| _GET_CELL_CAM_NUM_FILTERS | `0x82ED7FBC8826B3C3` | MOBILE | Ped ped | int |  |
| _GET_CELL_CAM_NUM_LENSES | `0xED5232186B69FB6C` | MOBILE | Ped ped | int |  |
| _GET_MOBILE_PHONE_FILTER_COUNT | `0x7ADC4412C0653115` | MOBILE |  | int |  |
| _GET_MOBILE_PHONE_MODEL_FOR_PED | `0xC9C4698B309482AE` | MOBILE | Ped ped | Hash | app-dock |
| _GET_MOBILE_PHONE_STATE_FOR_PED | `0xA0567FFC02A30D36` | MOBILE | Ped ped0 | int |  |
| _GET_PLAYER_MOBILE_PHONE_MODE | `0xEE08AEB317290C94` | MOBILE | Ped ped0 | int |  |
| _IS_PED_MOBILE_PHONE_ACTIVE | `0x7030AF245D52AA90` | MOBILE | Ped ped | BOOL |  |
| _SET_MOBILE_PHONE_STATE_FOR_PED | `0xC0E4642E65478112` | MOBILE | Ped ped0, int i1 | void | VISE |
| _SET_MOBILE_PHONE_TASK_STATE_FOR_PED | `0x5014CBD0304182E2` | MOBILE | Ped ped, int state, BOOL flag, float duration | void |  |
| _SET_PLAYER_MOBILE_PHONE_MODE | `0xFB2F78A04FC0C8EE` | MOBILE | Ped ped, int mode | void | VISE |

## UI apps, events, data binding (36)

| Name | Hash | NS | Params | Ret | Used by |
|---|---|---|---|---|---|
| DATABINDING_ADD_DATA_BOOL_FROM_PATH | `0x7147EE9826BD19E9` | DATABINDING | Any any0, int i1, BOOL b2 | Hash |  |
| DATABINDING_ADD_DATA_FLOAT | `0xC3856A76111FE6C8` | DATABINDING | int i0, int i1, float f2 | Hash |  |
| DATABINDING_READ_INT | `0x7DA68AEDA8F87B28` | DATABINDING | int p0 | int |  |
| EVENTS_UI_IS_PENDING | `0x9C0D08DD9812A586` | UIEVENTS | Hash hash | BOOL |  |
| EVENTS_UI_PEEK_MESSAGE | `0x0D8086C86FDC8EFC` | UIEVENTS | Hash hash, Any* eventData | BOOL | vicehook |
| EVENTS_UI_POP_MESSAGE | `0x0B7137C67175DC96` | UIEVENTS | Hash hash | void |  |
| _CLOSE_ALL_UIAPPS | `0xDCF3A5ED52848F08` | UIAPPS |  | BOOL | VISE |
| _DATABINDING_ADD_DATA_BOOL_BY_HASH | `0xD1358F29436A2C51` | DATABINDING | int p0, Hash p1, BOOL p2 | Hash | vicehook |
| _DATABINDING_ADD_DATA_CONTAINER_BY_HASH | `0xA4497DA86744EBCB` | DATABINDING | int p0, Hash p1 | Hash |  |
| _DATABINDING_ADD_DATA_CONTAINER_FROM_PATH_BY_HASH | `0x8717141B28246B54` | DATABINDING | const char* p0, Hash p1 | Hash | vicehook |
| _DATABINDING_ADD_DATA_INT_BY_HASH | `0x0BCAF521D9806AD8` | DATABINDING | int p0, Hash p1, int p2 | Hash |  |
| _DATABINDING_IS_SOURCE_REGISTERED | `0x0621945AFE1CE937` | DATABINDING | Hash hash0 | BOOL |  |
| _DATABINDING_READ_DATA_BOOL | `0x92832914A11042B4` | DATABINDING | int p0 | BOOL |  |
| _DATABINDING_REGISTER_CALLBACK_INVOKER | `0x2FF1727E1E30FCCF` | DATABINDING | Any callback | void |  |
| _DATABINDING_REGISTER_OBJECT | `0xA6F162820AC173A1` | DATABINDING | int i0, Any* ref1 | void | VISE |
| _DATABINDING_REGISTER_TYPE | `0x5AF1636DA00F3260` | DATABINDING | Any type | BOOL |  |
| _DATABINDING_REMOVE_DATA_ENTRY | `0xFABE0D25F5166C72` | DATABINDING | Hash entryId | void |  |
| _DATABINDING_UNREGISTER_OBJECT | `0x74EC2C525D399F5C` | DATABINDING | Any* ref0 | void | VISE |
| _DATABINDING_WRITE_DATA_BOOL | `0x6EFB988F547774B4` | DATABINDING | int p0, BOOL p1 | void | vicehook |
| _DATABINDING_WRITE_DATA_FLOAT | `0x14EA256C20AFB413` | DATABINDING | int p0, float p1 | void |  |
| _DATABINDING_WRITE_DATA_INT | `0xC8994726CCA3C094` | DATABINDING | int p0, int p1 | void |  |
| _EVENTS_UI_NOTIFY_ARRAY_ADDED_AT | `0x8B6E7A69382F1CE0` | UIEVENTS | Any any0, int i1 | void |  |
| _EVENTS_UI_NOTIFY_ARRAY_ADDED_BY_HASH | `0x320756966C76D04C` | UIEVENTS | int i0, Any any1 | void |  |
| _EVENTS_UI_NOTIFY_ARRAY_ALL_CHANGED | `0x3E9C0A165D5D2381` | UIEVENTS | Any array | void |  |
| _EVENTS_UI_NOTIFY_ARRAY_APPENDED | `0xBDA2D65CB47B15BE` | UIEVENTS | Any any0 | void | VISE |
| _EVENTS_UI_NOTIFY_ARRAY_APPENDED_BY_HASH | `0x11C13DD5C42EF056` | UIEVENTS | int i0, Any any1 | void |  |
| _EVENTS_UI_NOTIFY_ARRAY_CLEARED | `0xE8F92156D811AA3F` | UIEVENTS | Any any0 | void | VISE |
| _EVENTS_UI_NOTIFY_ARRAY_CLEARED_BY_HASH | `0x94A25E5BB1EDF88E` | UIEVENTS | int i0, Any any1 | void |  |
| _EVENTS_UI_NOTIFY_ARRAY_REMOVED_AT | `0xB780F85471953647` | UIEVENTS | Any any0, int i1 | void |  |
| _EVENTS_UI_NOTIFY_ARRAY_REMOVED_AT_BY_HASH | `0x48F7582B86E94FA9` | UIEVENTS | int i0, Any any1, int i2 | void |  |
| _EVENTS_UI_NOTIFY_FIELD_CHANGED | `0x635B9DBEC306DF1D` | UIEVENTS | Any any0 | void | VISE, vicehook |
| _EVENTS_UI_NOTIFY_FIELD_CHANGED_BY_HASH | `0x329EE9EE5730DA8C` | UIEVENTS | int i0, Any any1 | void |  |
| _EVENTS_UI_NOTIFY_OBJECT_CHANGED | `0x507C851CDE6B95C6` | UIEVENTS | Any any0 | void |  |
| _EVENTS_UI_NOTIFY_OBJECT_CHANGED_BY_HASH | `0x73E57080F44AEB90` | UIEVENTS | Hash sourceHash, Any object | void |  |
| _SET_UIAPP_EVENT_HANDLER | `0x5CD6498ACC3ED36E` | UIAPPS | int i0, int i1, Any any2 | void |  |
| _UIAPP_GET_HANDLE_BY_HASH | `0x89ED4E3CEB6ADDBD` | UIAPPS | int i0 | Any |  |

## Drawing, textures, render targets, movies, screen fx (44)

| Name | Hash | NS | Params | Ret | Used by |
|---|---|---|---|---|---|
| DOES_STREAMED_TXD_EXIST | `0x883D2D2F45FE9C4D` | TXD | Hash txdHash | BOOL |  |
| DRAW_BINK_MOVIE | `0xC55C0C33D58CEC75` | GRAPHICS | int binkMovie, float p1, float p2, float p3, float p4, float p5, int r, int g, int b, int a | void |  |
| GET_DEFAULT_SCRIPT_RENDERTARGET_RENDER_ID | `0x92C93F43E72CA7D7` | HUD |  | int | app-dock |
| GET_HUD_SCREEN_POSITION_FROM_WORLD_POSITION | `0x710EF4BD4C637E9D` | HUD | Vector3 world, Vector3* screenX, Vector3* screenY | int |  |
| GET_IS_INITIAL_LOADING_SCREEN_ACTIVE | `0x24BA3073F323F757` | DLC |  | BOOL |  |
| GET_IS_LOADING_SCREEN_ACTIVE | `0x6F9A64F38E2B40A7` | DLC |  | BOOL | vice-hud-meters |
| GET_SCREEN_COORD_FROM_WORLD_COORD | `0x3374F13934AF2850` | GRAPHICS | Vector3 world, float* screenX, float* screenY | BOOL | WorldSmith, HelpMe |
| HAS_STREAMED_TXD_LOADED | `0xEAF6001B418DA6E2` | TXD | Hash txdHash | BOOL | VISE |
| IS_SCREEN_FADED_IN | `0x0430B50DC8065BD9` | CAMERA |  | BOOL | WorldSmith |
| IS_SCREEN_FADED_OUT | `0x20D007B80AB8D37F` | CAMERA |  | BOOL | WorldSmith, vice-hud-meters |
| PLAY_BINK_MOVIE | `0xA5016779EEC949E3` | GRAPHICS | int binkMovie | void |  |
| RELEASE_BINK_MOVIE | `0x1F33DC2C833FD48B` | GRAPHICS | int binkMovie | void |  |
| REQUEST_STREAMED_TXD | `0x4B9BA7B224E42F80` | TXD | Hash txdHash, BOOL p1 | void | VISE |
| SET_BINK_MOVIE_AUDIO_FRONTEND | `0xAC491CAF5FD9421C` | GRAPHICS | int i0, BOOL b1 | void |  |
| SET_BINK_MOVIE_TIME | `0x68E60CFD8037E898` | GRAPHICS | int i0, float f1 | void |  |
| SET_BINK_MOVIE_VOLUME | `0x1EB7555E83290BD6` | GRAPHICS | int i0, float f1 | void |  |
| SET_NO_LOADING_SCREEN | `0x55FC706AA347CEA9` | SCRIPT | BOOL toggle | void |  |
| SET_SCRIPT_GFX_DRAW_ORDER | `0xE374C7EB303387C6` | GRAPHICS | int drawOrder | void | VISE |
| SET_STREAMED_TXD_AS_NO_LONGER_NEEDED | `0x089D534D7DCD0C82` | TXD | Hash txdHash | void |  |
| SHUTDOWN_LOADING_SCREEN | `0x7779252003E86281` | SCRIPT |  | void |  |
| STOP_BINK_MOVIE | `0x2A7CF556B27DD496` | GRAPHICS | int i0 | void |  |
| _ALLOCATE_DYNAMIC_TEXTURE (label) | `0x1C97BB4B57671734` | UNKNOWN | int i0, int i1, int i2, BOOL b3 | int | app-dock |
| _ANIMPOSTFX_STOP_STACKHASH_POSTFX | `0x0A91EC79125A3413` | GRAPHICS | Hash effectNameHash | void | VISE ui_kit |
| _ATTACH_BINK_MOVIE_TO_ENTITY | `0x9260B80BE1CB2C3A` | GRAPHICS | int binkMovie, Entity entity | void |  |
| _ATTACH_BINK_MOVIE_TO_ENTITY_RENDER_TARGET | `0x48A2E72C85A0662A` | GRAPHICS | int i0, Entity entity1, int i2 | void |  |
| _DRAW_SCRIPT_SPRITE_WITH_UV | `0x9F47B86CD5A28148` | GRAPHICS | Any dict, int texture, float x, float y, float width, float height, float heading, int red, int green, int blue, int alpha, float u1, float v1, float u2, float v2 | void | VISE |
| _DRAW_SPRITE_ARX_WITH_UV | `0x7EA9CE4910A25596` | GRAPHICS | Any dict, Any texture, float x, float y, float width, float height, float heading, int red, int green, int blue, int alpha, int p11, float u1, float v1, float u2, float v2 | void |  |
| _DRAW_SPRITE_WITH_UV | `0x8D4DB9B0A2CE7065` | GRAPHICS | Any dict, Any texture, float x, float y, float width, float height, float heading, int red, int green, int blue, int alpha, float u1, float v1, float u2, float v2 | void | VISE |
| _GET_BINK_MOVIE_LOAD_STATE | `0x0435B9DE747F9CE2` | GRAPHICS | int i0 | int |  |
| _GET_ENTITY_RENDER_TARGET_ID | `0x05DB53CE80F94EE6` | HUD | Entity entity0, int i1 | int | app-dock |
| _GET_GALLERY_PHOTO_TEXTURE_NAME | `0x0DD94444C5DCA0B1` | GRAPHICS | int i0, BOOL b1 | Entity |  |
| _IS_ANIMPOSTFX_STACKHASH_PLAYING | `0x651F95D81107C58A` | GRAPHICS | Hash effect | BOOL | VISE ui_kit |
| _IS_TEXTURE_IN_DICT | `0x42128CC45D5AE796` | GRAPHICS | Any* ref0, Hash dict | BOOL | VISE ui_kit |
| _PAUSE_BINK_MOVIE | `0xC8E7BC3D89BC19D4` | GRAPHICS | int i0 | void |  |
| _PLAY_ANIMPOSTFX_STACKHASH | `0x4750A74C6472A2B3` | GRAPHICS | Hash effect | void | VISE ui_kit (HUD_PauseMenu postfx) |
| _REQUEST_TEXTURE_DICTS_ASYNC | `0xBD5AB7AE2F0DABE6` | TXD | Any txdHashes, Any token, int resultType | Any | VISE |
| _SET_BINK_MOVIE_FROM_HASH | `0x41A3B779106F0024` | GRAPHICS | int i0, BOOL b1, BOOL b2, int i3, BOOL b4, float f5 | int |  |
| _SET_ENTITY_BINK_MOVIE_AUDIO | `0xF8D32A3691B174F6` | GRAPHICS | int binkMovie, Entity entity, float volume, BOOL toggle | void |  |
| _TEXTURE_REQUEST_HAS_FAILED | `0xE8AC2129CAFCF569` | TXD | Any any0, int i1 | BOOL |  |
| _TEXTURE_REQUEST_HAS_LOADED | `0x5884F8A080EB112A` | TXD | Any any0, int i1 | BOOL |  |
| _UPDATE_BINK_MOVIE_ON_ENTITY | `0xB385BE27CFC70B7A` | GRAPHICS | Entity entity, int slot, int binkMovie | BOOL |  |
| _UPDATE_BINK_MOVIE_ON_MAP_ENTITY | `0xE309B60C1D5C5EFE` | GRAPHICS | int mapEntity, int slot, int binkMovie | BOOL |  |
| _UPDATE_BINK_MOVIE_ON_MODEL | `0x8355B9036B837360` | GRAPHICS | Hash modelHash, int slot, int binkMovie | BOOL |  |
| _UPDATE_RENDER_TARGET_ON_ENTITY (label) | `0x8322B5196D98C143` | UNKNOWN | Entity entity0, int i1, int i2 | int | app-dock |

## Sound (10)

| Name | Hash | NS | Params | Ret | Used by |
|---|---|---|---|---|---|
| ENABLE_STALL_WARNING_SOUNDS | `0x9808304D3EA6F829` | AUDIO | Vehicle vehicle, BOOL toggle | void |  |
| IS_GAME_IN_CONTROL_OF_MUSIC | `0xAB5BBB5919FF09E0` | AUDIO |  | BOOL |  |
| PAUSE_SCRIPTED_CONVERSATION | `0x9328D4ED7ACF5288` | AUDIO | int p0, BOOL p1, BOOL p2, BOOL p3, BOOL p4 | void |  |
| PLAY_SOUND | `0x2DD645A598C57886` | AUDIO | Ped ped0, Vector3 vec1, BOOL b2, BOOL b3 | void |  |
| _AUDIO_ASSET_ITEM_ACTIVATE_FROM_FRONTEND | `0xD248BA70D9C37382` | AUDIO | int i0 | void |  |
| _AUDIO_ASSET_ITEM_DEACTIVATE_FROM_FRONTEND | `0xF3129B08E12A6992` | AUDIO | int i0 | void |  |
| _AUDIO_ASSET_ITEM_TRIGGER_FROM_FRONTEND | `0x1D7887320A03644B` | AUDIO | int assetItem | void |  |
| _AUDIO_SOUND_SET_SOUND_PLAY_FRONTEND | `0x313C58355FADCAEA` | AUDIO | int i0 | void |  |
| _IS_ANY_SCRIPTED_CONVERSATION_PAUSED | `0xA284EF8E7B88B751` | AUDIO | BOOL thisScriptOnly | BOOL |  |
| _PLAY_SOUND_FROM_SCRIPTED_PED_AMBIENT_SPEECH | `0xC38393964E7013EC` | AUDIO | int scriptedSpeech | int |  |

## Input (80)

| Name | Hash | NS | Params | Ret | Used by |
|---|---|---|---|---|---|
| ARE_PLANE_CONTROL_PANELS_INTACT | `0x5D6E3ED8190FB1A0` | VEHICLE | Vehicle vehicle, BOOL p1 | BOOL |  |
| CLEAR_POP_CONTROL_SPHERE | `0x02A77F5F1904E205` | PED |  | void |  |
| CONTROL_LANDING_GEAR | `0xEA900015AEBAFFA7` | VEHICLE | Vehicle vehicle0, int i1 | void |  |
| DISABLE_CONTROL_ACTION | `0xF863094301664992` | PAD | int control, Hash action, BOOL disableRelatedActions | void | HelpMe, VISE, WorldSmith, bbc-mods, vice-hud-meters |
| ENABLE_CONTROL_ACTION | `0xA29B3EAACAEDDFDA` | PAD | int control, Hash action, BOOL enableRelatedActions | void |  |
| GET_CONTROL_HOW_LONG_AGO | `0x6D512745282DD0AA` | PAD | int control | int |  |
| GET_CONTROL_NORMAL | `0xACD84A9C13C36472` | PAD | int control, Hash action | float | Kerosene, Leonida-Map-Tracker, VISE |
| GET_CONTROL_UNBOUND_NORMAL | `0x13ADF63AA47B2F63` | PAD | int control, Hash action | float | Kerosene |
| GET_CONTROL_VALUE | `0x9792D3D826A18617` | PAD | int control, Hash action | Hash |  |
| IS_CONTROL_JUST_PRESSED | `0xE224B6D0A7FBE8EF` | PAD | int control, Hash action | BOOL | VISE |
| IS_CONTROL_JUST_RELEASED | `0x62C7BE19AF06BFDA` | PAD | int control, Hash action | BOOL |  |
| IS_CONTROL_PRESSED | `0x6A8DA5B50C5DE432` | PAD | int control, Hash action | BOOL | Kerosene, VISE |
| IS_CONTROL_RELEASED | `0x0C7788229B711C18` | PAD | int control, Hash action | BOOL |  |
| IS_LOOK_INVERTED | `0xED7FFEF28849EDAC` | PAD |  | BOOL |  |
| IS_PLAYER_CONTROL_ON | `0xBF3072E0CFFAE89E` | PLAYER | int i0 | BOOL | VISE |
| IS_USING_KEYBOARD_AND_MOUSE | `0xD81D48E75A8E2B98` | PAD | int control | int |  |
| NETWORK_HAS_CONTROL_OF_NETWORK_ID | `0x1FDEAE79B2C9F8F0` | NETWORK | Entity entity0 | int |  |
| NETWORK_REQUEST_CONTROL_OF_NETWORK_ID | `0xD050042F598F4C99` | NETWORK | Entity entity0 | void |  |
| RESET_PLAYER_INPUT_GAIT | `0x4D8B7D649E5D1135` | PLAYER | int i0 | void |  |
| SET_CAM_CONTROLS_MINI_MAP_HEADING | `0x59FFED67E470C31A` | CAMERA | Cam cam, BOOL toggle | void |  |
| SET_CONTROL_SHAKE | `0xECA72F2AB74C7793` | PAD | int control, int duration, int frequency | void | bbc-mods |
| SET_CONTROL_VALUE_NEXT_FRAME | `0x045C4FA1175DA798` | PAD | int control, Hash action, float value | BOOL | WorldSmith, vicehook |
| SET_INPUT_EXCLUSIVE | `0x11D6124E121B891A` | PAD | int control, Hash action | void | vice-hud-meters |
| SET_PLAYER_CONTROL | `0xD9EE36D7A7D55161` | PLAYER | int i0, int i1, int i2 | void | WorldSmith |
| SET_VEHICLE_DOOR_CONTROL | `0x457EB1302A80EF14` | VEHICLE | Vehicle vehicle, int doorId, int speed, float angle | void |  |
| SET_VEHICLE_OUT_OF_CONTROL | `0x6F3C6EA75E7D4D13` | VEHICLE | Vehicle vehicle, BOOL killDriver, BOOL explodeOnImpact, Ped culprit | void | VISE |
| SIMULATE_PLAYER_INPUT_GAIT | `0xBDD3BCAA05F3F9C3` | PLAYER | int i0, float speed, int duration, float heading, BOOL p4, BOOL p5 | void | gta6master |
| STOP_CONTROL_SHAKE | `0xA1732372C73E95CF` | PAD | int control | void |  |
| _ADD_CONTROL_REQUEST | `0xFCF521ABE199E7EF` | PAD | Hash presetName, int type, int layer | int |  |
| _ADD_CONTROL_REQUEST_THIS_FRAME (label) | `0x57C08508BA6108A5` | UNKNOWN | Hash hash0, int i1 | int |  |
| _ADD_VEHICLE_CONTROL_INPUT_MODIFIER | `0x15A392F3BE10012F` | VEHICLE | Vehicle vehicle, Any modifier | void |  |
| _ALLOW_PERSCHAR_AMBIENT_CONTROL | `0xC6A930DA49A1808C` | PERSCHAR | Entity perschar | void |  |
| _CAMERA_SET_SCRIPT_CONTROLLED_VIEW (label) | `0x4A6B5CCCEFA7811A` | UNKNOWN | BOOL b0 | void |  |
| _CLEAR_INPUT_STATE_OVERRIDE (label) | `0x3C57127C15FAD15A` | UNKNOWN | Hash hash0 | void |  |
| _CLEAR_NAMED_VEHICLE_CONTROL_INPUT | `0x7DA10FE89C13A666` | VEHICLE | Vehicle vehicle, Hash inputName, int mode, int p3 | void |  |
| _CLEAR_PLAYER_BEHAVIOUR_OVERRIDE_CONTROL (label) | `0x2B3D885A120B181C` | UNKNOWN |  | void |  |
| _CLEAR_SCRIPT_CONTROL_OF_ELEVATOR | `0x56A85F0636EC3719` | MISC | int elevator | void |  |
| _CONTROL_SCRIPTED_MODE_STATE (label) | `0x2BA2D5BE6349EA8C` | UNKNOWN | int i0, BOOL b1 | void |  |
| _CREATE_DIALOGUE_CONTROLLER (label) | `0xAC1459FCF4E74606` | UNKNOWN |  | Any |  |
| _CREATE_SCRIPT_CONTROLLER_INSTANCE (label) | `0xC0D92276715AAD62` | UNKNOWN |  | Any |  |
| _DEACTIVATE_CONTROL_REQUEST (label) | `0xB02B860C01D73770` | UNKNOWN | int i0 | BOOL |  |
| _DEBOUNCE_CONTROL_ACTION | `0xDD8467BEF78551EA` | PAD | int control, Hash action | void |  |
| _DELETE_CONTROL_ACTION_STATE (label) | `0x4ED9C8D299271553` | UNKNOWN | int i0, Hash hash1 | void |  |
| _DISABLE_PLAYER_CONTROL_OF_ELEVATOR | `0xBB645630B481D399` | MISC | int elevator, BOOL toggle | void |  |
| _DOES_CONTROL_REQUEST_EXIST | `0xCAFD8DEBD7A755B7` | PAD | int i0 | BOOL |  |
| _ENABLE_VEHICLE_DIRECT_CONTROL | `0x12200912444685B0` | VEHICLE | Vehicle vehicle, BOOL toggle | void |  |
| _GET_FISHING_REEL_INPUT | `0x790A5E6474E3089F` | TASK | Ped ped0, Vector3* outVec1 | BOOL |  |
| _GET_INPUT_ACTION_FOR_SCRIPT | `0xA1607A446D5B2865` | PAD | Hash action | Any |  |
| _GET_INPUT_LAYER_PRESET | `0x47E1A0E4C2A8730C` | PAD | int i0 | int |  |
| _GET_IS_VEHICLE_SCRIPT_CONTROLLED (label) | `0x2FB2FA06BE5442A1` | UNKNOWN | Vehicle vehicle0 | BOOL |  |
| _GET_PLAYER_CONTROL_ENABLED (label) | `0xDDDB538E4C474272` | UNKNOWN |  | BOOL | VISE |
| _GET_PLAYER_HOLD_INPUT_PROGRESS | `0xADD262B0CC2E22FE` | PLAYER | int i0 | float |  |
| _GET_PLAYER_HOLD_NAMED_INPUT_PROGRESS | `0xEDC25D1410AB9091` | PLAYER | int i0, Hash hash1 | float |  |
| _HAS_CONTROL_OF_REPLICATED_OBJECT (label) | `0x3B2296A3689A826F` | UNKNOWN | Any any0 | int |  |
| _OVERRIDE_PERSCHAR_AMBIENT_CONTROL (label) | `0x89D1EBF498A64119` | UNKNOWN | Entity entity0 | void |  |
| _REMOVE_LOCAL_PLAYER_CONTROL_OVERRIDE | `0x9C50EA5369F459D8` | PLAYER | Player player | void |  |
| _SET_FLIGHT_CONTROL_LIMIT (label) | `0x975A19DEEE7F7124` | UNKNOWN | Vehicle vehicle0, float f1 | void |  |
| _SET_FLIGHT_CONTROL_SCALE (label) | `0xDC7C7DA891F2910A` | UNKNOWN | Vehicle vehicle0, float f1 | void |  |
| _SET_INPUT_PRESET (label) | `0x5E0E983A5EDC26DE` | UNKNOWN | Hash hash0, Hash hash1 | void |  |
| _SET_IS_SCRIPT_CONTROLLED_VEHICLE (label) | `0x9C072E35609D58C4` | UNKNOWN | Vehicle vehicle0, BOOL b1 | void |  |
| _SET_LIGHTS_TO_CONTROL_INPUT_STATE (label) | `0xE4DD7ADCA161102B` | UNKNOWN | Vehicle vehicle0, int i1, BOOL b2, int i3, int i4 | void | VISE |
| _SET_LOCAL_PLAYER_CONTROL_OVERRIDE | `0x6C70E4773327B89A` | PLAYER | Player player, BOOL toggle | void |  |
| _SET_POP_CONTROL_SPHERE | `0xC8DA141170B917D8` | PED | Vector3 coords, float min, float max | void |  |
| _SET_POP_CONTROL_SPHERE_PED_COUNT (label) | `0xB9C4B7B3F8775C43` | UNKNOWN | int i0 | void |  |
| _SET_SPORTS_PED_CONTROL_SCALE (label) | `0x9E756C70052AED9B` | UNKNOWN | Ped ped0, BOOL b1, float f2 | void |  |
| _SET_VEHICLE_AIR_CONTROL_ENABLED (label) | `0xCEE10C4718B0D4AD` | UNKNOWN | Vehicle vehicle, BOOL toggle | void |  |
| _SET_VEHICLE_ALLOW_SCRIPTED_INPUT (label) | `0x94B68849B4AE98AD` | UNKNOWN | Vehicle vehicle0, BOOL b1 | void |  |
| _SET_VEHICLE_ARTICULATED_JOINT_CONTROL_ENABLED (label) | `0xE6589CA2122D5D42` | UNKNOWN | Vehicle vehicle0, BOOL b1 | void |  |
| _SET_VEHICLE_CONTROL_INPUT_ENABLED | `0xCE8D72FFBB04E340` | VEHICLE | Vehicle vehicle, Any input, BOOL toggle | void |  |
| _SET_VEHICLE_CONTROL_INPUT_FLOAT | `0x67ECBD982B3D09A5` | VEHICLE | Vehicle vehicle0, Any any1, float f2, int i3 | void |  |
| _SET_VEHICLE_CONTROL_INPUT_INT | `0xB400FB7162A3A5BE` | VEHICLE | Vehicle vehicle0, Any any1, int i2, int i3 | void |  |
| _SET_VEHICLE_OVERRIDE_CONTROL_INPUTS | `0x25E1A7CCE49C0CF5` | VEHICLE | Vehicle vehicle, BOOL toggle | void |  |
| _SHUTDOWN_PC_SCRIPTED_CONTROLS (label) | `0xBD005E57FD17BD69` | UNKNOWN |  | void |  |
| _START_VEHICLE_CONTROL_INPUT_MODIFIER (label) | `0xD37DE96EBD7E76AF` | UNKNOWN | Vehicle vehicle0, int i1 | void |  |
| _STOP_VEHICLE_CONTROL_INPUT_MODIFIER (label) | `0xA6B7FAA17851B238` | UNKNOWN | Vehicle vehicle0, int i1 | void |  |
| _TRY_GET_VEHICLE_CONTROL_INPUT_INT | `0x42BCC36F0815FE67` | VEHICLE | Vehicle vehicle0, Any any1, Any* ref2 | BOOL |  |
| _TRY_GET_VEHICLE_CONTROL_INPUT_VALUE | `0x2FB102F52A8CC950` | VEHICLE | Vehicle vehicle0, Any any1, Vector3* outVec2 | BOOL | VISE |
| _TRY_GET_VEHICLE_CONTROL_SCHEME (label) | `0x6FB8352B1760566E` | UNKNOWN | Vehicle vehicle0, Any any1 | void |  |
| _UI_CONTEXT_GET_CONTROL_TYPE (label) | `0xCD925ECB4523357F` | UNKNOWN | int i0, Any* ref1 | BOOL |  |
| _UPDATE_PED_POPULATION_IN_POP_CONTROL_SPHERE | `0xE651EE13D1357758` | PED | BOOL toggle | void |  |

## Colour (11)

| Name | Hash | NS | Params | Ret | Used by |
|---|---|---|---|---|---|
| SET_PARTICLE_FX_LOOPED_COLOUR | `0x9E39EF33DC678603` | GRAPHICS | int ptfxHandle, float r, float g, float b, BOOL p4 | void | Kerosene |
| SET_PARTICLE_FX_NON_LOOPED_COLOUR | `0x9A885CA49F47A412` | GRAPHICS | float r, float g, float b | void |  |
| SET_PLAYER_PARACHUTE_SMOKE_TRAIL_COLOR | `0x2DF725BF818561D3` | PLAYER | int i0, int i1, int i2, int i3 | void |  |
| _GET_COLOR_FROM_NAME | `0x05064E36467E22D2` | HUD | Hash colorNameHash, int* red, int* green, int* blue, int* alpha | void |  |
| _GET_MANAGED_LIGHT_COLOUR | `0xE8F471CCECC1DDA3` | GRAPHICS | int light | Vector3 |  |
| _SET_CUSTOM_MP_HUD_COLOR (label) | `0x4CEC6D72819958AA` | UNKNOWN | int i0 | void |  |
| _SET_INTERIOR_COLOUR (label) | `0xF572D40E6E37C972` | UNKNOWN | Vehicle vehicle0, int i1, int i2, int i3 | void |  |
| _SET_ITEM_COLOUR_TINT | `0x95D7E0D259589299` | OBJECT | Object object, Hash tintHash | void |  |
| _SET_LIGHTS_COLOR_FOR_ENTITY | `0x9DD690B6913D5986` | GRAPHICS | Entity entity, int red, int green, int blue | void |  |
| _SET_LIGHT_COLOUR | `0x35C71FAC24C9D519` | GRAPHICS | int light, Vector3 rgb | void |  |
| _SET_UI_STATE_COLOUR (label) | `0x971B9E922E84EFBD` | UNKNOWN | int i0 | void |  |

## HUD state, pause, loading (56)

| Name | Hash | NS | Params | Ret | Used by |
|---|---|---|---|---|---|
| CLEAR_FLOATING_HELP | `0xB43236C66B9511CB` | HUD | int i0, int i1 | void |  |
| ENABLE_SWITCH_PAUSE_BEFORE_DESCENT | `0x634900612E798E5C` | STREAMING |  | void |  |
| PAUSE_CLOCK | `0x6D40C881B2E5A6F3` | CLOCK | BOOL toggle, BOOL unused | void | Kerosene, VISE, WorldSmith, gta6master, vicehook |
| SET_GAME_PAUSED | `0xD74E21B50513F772` | MISC | BOOL toggle | void | gta6master |
| SET_THIS_SCRIPT_CAN_BE_PAUSED | `0x860915E7CDEAC891` | MISC | BOOL toggle | void |  |
| TASK_PAUSE | `0x4F356FBD18C5D992` | TASK | Ped ped, int ms | void |  |
| _ACTIVATE_HUD_CONTEXT (label) | `0x21A883569B05C95E` | UNKNOWN | int i0 | void |  |
| _CLEAR_CURRENT_HUD_CONTEXTS (label) | `0xBAD6704308D2C74C` | UNKNOWN |  | void |  |
| _DEACTIVATE_HUD_CONTEXT (label) | `0xB34477990F300C57` | UNKNOWN | int i0 | void |  |
| _EVENTS_UI_LOAD_ASSET (label) | `0x1F7F71FFDCAB856A` | UNKNOWN | int i0 | BOOL |  |
| _GET_IS_PROGRESS_FEED_ACTIVITY_ENABLED (label) | `0x4D0BFDB9EB2EF3F4` | UNKNOWN |  | BOOL |  |
| _GET_IS_PROGRESS_FEED_EXTENDED_DURATION (label) | `0xBFCFFA7EB291CB6F` | UNKNOWN |  | BOOL |  |
| _GET_IS_PROGRESS_FEED_MISSION_ENABLED (label) | `0x4DD86ACDC0807F1A` | UNKNOWN |  | BOOL |  |
| _GET_IS_PROGRESS_FEED_PICKUPS_ENABLED (label) | `0xA190A50FF5C54423` | UNKNOWN |  | BOOL |  |
| _GET_IS_PROGRESS_FEED_SKILLS_ENABLED (label) | `0xD6634C05C27530A1` | UNKNOWN |  | BOOL |  |
| _GET_IS_PROGRESS_NOTIFICATIONS_ENABLED | `0x142630B569C4048E` | HUD |  | BOOL |  |
| _GET_IS_UI_FEED_SETTING_ENABLED (label) | `0xADC73992A7F4D4D9` | UNKNOWN |  | BOOL |  |
| _GET_PAUSE_STATE_FLAGS (label) | `0x720E1FEEB8C2F549` | UNKNOWN |  | BOOL |  |
| _HAS_UI_ASSET_LOADED (label) | `0xCBEFB608075B7A5B` | UNKNOWN | Any any0 | BOOL |  |
| _IS_CAMERA_DATA_DICT_LOADING | `0xD6B5E3B63D7A02DE` | CAMERA | int i0 | BOOL |  |
| _IS_CLOCK_PAUSED | `0xE140157F368C1995` | CLOCK |  | BOOL | VISE, gta6master |
| _IS_SWITCH_LOADING_COMPLETE (label) | `0x9BBE0965B5E99A20` | UNKNOWN |  | BOOL |  |
| _IS_UI_ASSET_READY (label) | `0x908357481A817D45` | UNKNOWN | int i0 | BOOL |  |
| _IS_UI_TRACKED_LOCATION_READY (label) | `0xBC8E9CF06B508AA4` | UNKNOWN | int i0 | BOOL |  |
| _IS_WORLD_ROUTE_PAUSED_FOR_PED (label) | `0x7CB0E71ADB135764` | UNKNOWN | Ped ped0 | BOOL |  |
| _ITEMDATABASE_FILLOUT_BUNDLE_UI_DATA | `0xC8D72D9C8B3C4EF6` | ITEMDATABASE | Hash bundle, Any* outData, int i2 | int |  |
| _ITEMDATABASE_FILLOUT_BUY_AWARD_UI_DATA | `0x319E2840072F6107` | ITEMDATABASE | Hash award, Any* outData, int i2 | BOOL |  |
| _ITEMDATABASE_FILLOUT_UI_DATA | `0x2398539F4790833D` | ITEMDATABASE | Hash key, Any* outData, int i2 | int | Kerosene |
| _KEEP_PED_ROUTE_PAUSED (label) | `0xB6B00B5C2A0CCECA` | UNKNOWN | Ped ped0, BOOL b1 | void |  |
| _LOG_UI_STATE | `0xB632FA114CF4ED4F` | MISC | Any any0 | void |  |
| _NOTIFY_HUD_METER_CHANGED (label) | `0xAD4B41008393E020` | UNKNOWN | int i0 | void |  |
| _PAUSE_ALL_PERSCHAR_SPAWNING (label) | `0xF1F46645103A3998` | UNKNOWN |  | void |  |
| _PAUSE_PERSCHAR_BY_HASH (label) | `0x42C4796C12979D28` | UNKNOWN | Hash hash0 | void |  |
| _PAUSE_PERSCHAR_SPAWNING (label) | `0x5B6ECB8753541626` | UNKNOWN | Hash hash0 | void |  |
| _PAUSE_PERSCHAR_TASKING (label) | `0x418F643703392472` | UNKNOWN | Entity entity0 | void |  |
| _PAUSE_SCRIPT_TIMER | `0x22659BE4BEDD26A1` | SCRIPT | int i0 | void |  |
| _SET_ARREST_ACTIVE (label) | `0x803612909A30AB6B` | UNKNOWN | BOOL b0 | void |  |
| _SET_ARREST_UI_ENABLED (label) | `0x48AD9944E854D3CD` | UNKNOWN | BOOL b0 | void |  |
| _SET_ARREST_WARNING_ENABLED (label) | `0xF3A4CABAD7CC3D19` | UNKNOWN | BOOL b0 | void |  |
| _SET_DISPATCH_PAUSED (label) | `0x58B086DFD377A745` | UNKNOWN | BOOL toggle | void |  |
| _SET_GAME_MODE_UI_STATE (label) | `0xA8A34E5AC8A36D95` | UNKNOWN | Any any0, BOOL b1 | void |  |
| _SET_HUD_ENABLED (label) | `0xE51744387071BD00` | UNKNOWN | BOOL b0 | void | VISE |
| _SET_HUD_FOCUS_ELEMENT (label) | `0x63FDF019F2DF4564` | UNKNOWN | int i0 | void |  |
| _SET_HUD_VIDEO_MODE_ACTIVE (label) | `0xA9E47CBABF8E33DD` | UNKNOWN | BOOL b0 | void |  |
| _SET_INSTANCE_LOADING (label) | `0x9EBFC4FFDE6EFF9F` | UNKNOWN | int i0 | void |  |
| _SET_MAIN_UI_NAVIGATION_TRACKING (label) | `0xCB698BE5499AABE9` | UNKNOWN | BOOL b0 | void |  |
| _SET_PAUSEMAP_ZONE_OVERRIDE_ACTIVE (label) | `0x93987664031AED3F` | UNKNOWN | BOOL b0 | void | VISE |
| _SET_PLAYER_ACTION_PAUSED (label) | `0x15233839FD942F2F` | UNKNOWN | int i0, BOOL b1 | void |  |
| _SET_SCRIPT_UI_STATE_HASH (label) | `0xA620727E5E485B16` | UNKNOWN | int i0 | void |  |
| _SET_UI_STATE (label) | `0xBCE56FD471D1867C` | UNKNOWN | int i0 | void |  |
| _SHOW_DIRECTIONAL_INDICATOR (label) | `0xE20766938C210BCF` | UNKNOWN | int i0, int i1, int i2 | void |  |
| _STOP_EVENTS_UI_PENDING (label) | `0x3A3FE635D3778266` | UNKNOWN |  | void |  |
| _UI_ASSET_RELEASE (label) | `0xD4B70328274D099E` | UNKNOWN | int i0 | void |  |
| _UI_CONTEXT_GET_USE_FLAGS (label) | `0x0272DACEE5EA99AD` | UNKNOWN | int i0, Any* ref1 | BOOL |  |
| _UI_FILLOUT_ITEM_DATA (label) | `0x8459F1A210ACB326` | UNKNOWN | int i0, Any any1 | BOOL |  |
| _UNSUBSCRIBE_UI_EVENT_TYPE (label) | `0x9C29E2041DC3644D` | UNKNOWN | int i0, int i1 | void |  |

## Other (keyword hits, mostly not UI) (30)

| Name | Hash | NS | Params | Ret | Used by |
|---|---|---|---|---|---|
| CLOSE_PATROL_ROUTE | `0x147BAA06E0592E15` | TASK |  | void | VISE list menu |
| DRAW_LIGHT_WITH_RANGE | `0xF206D80B2D261FB3` | GRAPHICS | Vector3 pos, int colorR, int colorG, int colorB, float range, float intensity | void | Kerosene, VISE |
| SET_FAR_DRAW_VEHICLES | `0x71172154609F503F` | STREAMING | BOOL b0 | void |  |
| _ADD_UNIQUE_HASH_OVERRIDE (label) | `0x22FB932ECB86D078` | UNKNOWN | int i0, int i1 | void |  |
| _CLEAR_FAR_DRAW_VEHICLES | `0x11563E280405C143` | STREAMING |  | void |  |
| _DATABINDING_FETCH_DATA_ASYNC (label) | `0x60C8B2411C930723` | UNKNOWN | Entity entity0, int i1, Any any2, int i3 | Any |  |
| _DATABINDING_IS_DATA_PENDING (label) | `0xFA1DBFBD03C82A74` | UNKNOWN | Entity entity0, int i1 | BOOL |  |
| _DELETE_AMBIENT_CONTEXT (label) | `0xB349B42239365CDF` | UNKNOWN | int i0 | void | app-dock |
| _DISABLE_FIGHT_ACTION_FLAGS (label) | `0xEF835089D65467A5` | UNKNOWN | int i0 | void |  |
| _GET_JURISDICTION_ENTRY (label) | `0xFB7FCD582A0EF376` | UNKNOWN | int i0, int i1, int i2 | Entity |  |
| _GET_JURISDICTION_ENTRY_COUNT (label) | `0x0679B1B4C9972BAE` | UNKNOWN | int i0, int i1 | int |  |
| _GET_RECT_LIGHT_HORIZONTAL_ANGLE (label) | `0xEF7E0783BE5A240B` | UNKNOWN | int i0 | float |  |
| _GET_RECT_LIGHT_VERTICAL_ANGLE (label) | `0x4A845CCF34305926` | UNKNOWN | int i0 | float |  |
| _GET_SOCIAL_FEED_DATA (label) | `0xCF39A624A3C86232` | UNKNOWN | int i0, Any* ref1 | Any |  |
| _IS_CURRENT_MUSIC_EVENT_ACTIVE (label) | `0x16F651EFEC6190D0` | UNKNOWN | int i0 | BOOL |  |
| _IS_FRONTEND_AUDIO_OPTION_ENABLED (label) | `0x89839F28C39A7645` | UNKNOWN |  | BOOL |  |
| _MARK_SCRIPT_RESOURCE_AS_NO_LONGER_NEEDED (label) | `0x22A0B8AD97FCFB23` | UNKNOWN | Any any0 | void |  |
| _NETWORK_SHOW_STORE_UI | `0xEADE61AC0844F396` | NETWORK | int productHash | BOOL |  |
| _NOTIFY_MAP_AREA_AT_COORD (label) | `0x99E3B31A96BBCDB7` | UNKNOWN | Vector3 vec0, float f1, int i2 | void | VISE list menu |
| _NOTIFY_PLAYER_OF_SCRIPT_AREA (label) | `0xEE600F22A0657B1F` | UNKNOWN | int i0, int i1 | void |  |
| _PUSH_RADIO_OVERRIDE_FOR_FRONTEND (label) | `0x9D27516D9F8BE4F7` | UNKNOWN | Any any0 | BOOL |  |
| _REMOVE_ACTIVE_SLOT (label) | `0x4D28C916FF0C513B` | UNKNOWN | int i0 | BOOL |  |
| _SET_BUNDLE_ITEM_HASHES (label) | `0x81713D36EB4F689D` | UNKNOWN | int i0 | void |  |
| _SET_CATALOG_ITEM_HASH (label) | `0xD06D42772CD2D365` | UNKNOWN | int i0 | void |  |
| _SET_ENTITLED_ITEM_HASHES (label) | `0x85DB40816CF87C8E` | UNKNOWN | Any any0 | void |  |
| _SET_FEATURED_ENTRY_INDEX (label) | `0x2C6E0E183E98C78F` | UNKNOWN | int i0 | void | VISE list menu |
| _SIGNAL_GAMEPLAY_MODE_RESET (label) | `0xB8FF9C2BD602D457` | UNKNOWN |  | void |  |
| _TASK_CLEAR_LAST_TASK (label) | `0x868B9264EC2C9BAA` | UNKNOWN |  | void | VISE list menu |
| _TRY_GET_INSTANCE_ATTRIBUTE_VECTOR (label) | `0x7C8D371B53AD0347` | UNKNOWN | int i0, int i1, int i2, Any* ref3 | BOOL |  |
| _TRY_GET_LOCATION_ATTRIBUTE_VECTOR (label) | `0xBB8624235B4B2E37` | UNKNOWN | int i0, int i1, Any* ref2 | BOOL |  |
