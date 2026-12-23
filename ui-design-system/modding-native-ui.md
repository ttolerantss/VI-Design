# Making native-looking UI on larpcity/VODKA (+ VISE)

Target: mods for **larpcity/VODKA** running the Xbox Scarlett 1.0.2.1 build, with **VISE** (letilav0/VISE) as the fallback host.
Pass 2 cross-checked the native hashes against three native DBs and the decompile (natives-ui.md). RVAs are still [3P]: they come from mod source and are valid for 1.0.2.1 only.

## 0. Pick a route (most native → least)
| # | Route | Native fidelity | Effort / risk |
|---|---|---|---|
| A | **Call existing UI through natives**: HUD messages, help feed, prompts, list menu, alerts, sounds | 100%: it *is* the game UI | low; limited to what the templates offer |
| B | **Data/asset replacement through a VFS hook**: edit RBF0 layouts, the styles catalog, text tables, textures | 100% | medium; needs a VFS/file-open hook and RPF9 knowledge |
| C | **Inject into live fwui**: clone a pause row, register a new pause entry, swap style keys, push UI navigation | about 100% | high; RVA hooks, so build-specific |
| D | **Render target**: draw into a phone or in-world render target | high, if you use the tokens | medium |
| E | **Overlay**: VISE ui_kit sprites/Canvas, or a VODKA ImGui/F9-F10-style overlay | depends entirely on matching the tokens | low, but it looks "overlaid" unless done carefully |

## A. Natives and HUD records [pass 2: checked against mod source; full list in natives-ui.md]
GTA V's script Scaleform, DRAW_RECT and DRAW_TEXT natives **do not exist** in this build. The 6,831-hash sweep found 0 hits for FONT, BUTTON or SOUND_FRONTEND, and SCALEFORM matched only a hash helper label. [C]
**Status key:** "seen working" = a mod says it ran in the game. "byte-checked" = the code was matched against the exe but never run.

### A1. What has been seen working in the game [3P, with the status words each repo uses]
| Surface | How | Who / status |
|---|---|---|
| **Hint box (HUD type 7)** | Build a 0xF8 record: title `+0x60`, body `+0x70`, category 0xF77A5ECE, type `+0x48`, seconds `+0x4C` (≤ 60; 0 = until cleared). Post with `post(mgr,type,rec)`, RVA 0x1CA1CD0 | VISE `_SHOW_HINT` (demo "yes"); vicehook `hudHint` (shipped 0.14.0); NativeQuit uses it through VISE |
| **List menu** (the game's "fridge" menu, ≤ 12 rows) | `_TASK_CLEAR_LIST_MENU_ITEMS` 0x868B9264EC2C9BAA → `_CREATE_LOCALIZED_TEXT` 0x2383CE86E9D52467 `(0,label,0)` → `_INSERT_LIST_MENU_ITEM` 0x3D12B03B73A11760 → `_OPEN_LIST_MENU_AT_COORDS` 0x99E3B31A96BBCDB7 `(0,0,0)` = centred → `_UPDATE_LIST_MENU_ITEM_STATE` 0x9D63480FCE794239 → `_CLOSE_LIST_MENU` 0x147BAA06E0592E15 | VISE `list_menu_helpers.luau` (demo "yes"). Only one exists game-wide, and no native reads back the highlight |
| **Interaction prompt** | `_REGISTER_STANDALONE_INTERACTION` 0x80354D9FD1E3C19F / `_GRANT_INTERACTION` 0x1E2183CFA8476A5B / `_GET_HAS_INTERACTION_BEEN_COMPLETED` 0xBBCAC00C33D6CC3C / `_UNREGISTER…` 0x00F6E2618E1D85F7 | VISE `prompt_helpers.luau` (demo "yes") |
| **Map blip styles and sprites** | `BLIP_ADD_FOR_COORDS` 0x09692FFDAAB262AC, `SET_BLIP_SPRITE` 0xF812ADA38B08B2CD, `_BLIP_SET_TEXT_BY_HASH` 0xDDBB343E2839E45E, `BLIP_ADD_MODIFIER` 0x40E921D099D2C9B5, `_BLIP_OVERRIDE_COLOUR` 0xB8122E322D15FD34. Styles: BLIP_STYLE_WAYPOINT 0x85C4987B, FRIENDLY 0xFAAB68A9, OBJECTIVE 0x1857A152, SAFEHOUSE 0xFA79D23F, `blip_style_pickup_object`. A sprite name that doesn't exist gives an invisible blip | VISE map styles ("Run in game"); vicehook ("seen drawn … 2026-12-15"); Kerosene; Leonida-Map-Tracker (found by in-game trial) |
| **Phone app tile via data binding** | `_DATABINDING_ADD_DATA_CONTAINER_FROM_PATH_BY_HASH` 0x8717141B28246B54 `(0, joaat("examplephoneapp"))`, `_DATABINDING_ADD_DATA_BOOL_BY_HASH` 0xD1358F29436A2C51, `_DATABINDING_WRITE_DATA_BOOL` 0x6EFB988F547774B4. Focus comes from `EVENTS_UI_PEEK_MESSAGE` 0x0D8086C86FDC8EFC on channel `cellphone` (`item_focused` / `item_selected`) | vicehook `examples/phone-app` ("Tested in game on Xbox Series 1.0.2.1 under VODKA") |
| **Phone render target** | `_ALLOCATE_RENDER_TARGET` 0x1C97BB4B57671734 (690×1206, format 28), `_GET_ENTITY_RENDER_TARGET_ID` 0x05DB53CE80F94EE6, `_UPDATE_RENDER_TARGET_ON_ENTITY` 0x8322B5196D98C143, `SET_TEXT_RENDER_ID` 0xD72A98A81AAF321E, `GET_DEFAULT_SCRIPT_RENDERTARGET_RENDER_ID` 0x92C93F43E72CA7D7 | app-dock ("Tested … VODKA and VISE 0.9.0") |
| **Sprite UI using game textures** | `_DRAW_SCRIPT_SPRITE_WITH_UV` 0x9F47B86CD5A28148 `(u64 dict, u32 tex, x,y,w,h,rot, r,g,b,a, u0,v0,u1,v1)`; `SET_SCRIPT_GFX_DRAW_ORDER` 0xE374C7EB303387C6 (4 is the game default, 3–5 sit above the HUD). Limit 400 sprites per frame; a 2048² picture was refused | VISE ui_kit, run in game |
| **Pause backdrop effect** | `_PLAY_ANIMPOSTFX_STACKHASH` 0x4750A74C6472A2B3 with 0xF4089660 = joaat("HUD_PauseMenu"); stop with 0x0A91EC79125A3413 | VISE ui_kit |
| **Restyle native widgets** | Serve an edited `platform:/data/ui/styles_catalog.zmt` through vise-vfs (`fiDeviceMemory::Open` 0x28C7780). Same size as the original; colours are referenced by joaat of the lower-case name | neon-weapon-wheel (tested on Vodka 0.5.5/0.8.1) |
| **Custom pause row / Settings page by cloning** | Deep-clone the stock Settings button (0x019D49E0), then route through the landing page 0xEC2120BE / Settings app 0x72417E17 | bbc-mods (works on LARP 1.2.2–1.4+ and VODKA 0.6.3–0.7.0+); Meritline ("Experimental") |
| **Help-feed and banner toasts by direct post** | Feed object 0x078AEF28. Channel 1 banner → 0x0225C6F0; channel 4 help (`hud/feeds/help/help_template`) → 0x0225CB60 (ctor 0x0237EA50, kind 0xEDE11BCF); channel 7 modal choice → 0x0225CCB0 | bbc-mods |
| **Hide the HUD** | `_SET_HUD_ENABLED` 0xE51744387071BD00 (bool) + `_SET_SHOW_MINIMAP_OVERRIDE` 0xA1EA197B49682366 | VISE says "binary-verified" only. SimpleCamera recorded `_SET_HUD_ENABLED` as doing nothing in one test [?] |

### A2. Present and byte-checked, but not yet seen working [3P VISE "byte-checked, not run"]
- **HUD message records** (`_PLAY_HUD_MESSAGE_xx` natives or direct record builds). Records are built in `text_1444f14c0.cpp` and posted through `sub_141ca1cd0` [C decompile]. Request ids are at msg+0x30.

| Type | Native | Size | Draws | Fields | Category | Default s |
|---|---|---|---|---|---|---|
| 0 banner | 0xC3D88B09FDB62E69 | 0xD8 | title + picture | title +0xD0, picture +0x60/+0x98 | 0xB603BEDA | 4 |
| 1 big | 0xE03ED5F3CF89BE78 | 0x70 | headline + body | +0x60 / +0x58 | 0 | 4 |
| 2 | 0x9E6D7DBA958A3325 | 0x68 | refused by the game's filter | | | |
| 3 green bar | 0x4D217EB6E757EA26 | 0x80 | bar, **no text drew** | +0x60 | 0 | |
| 4 tip | 0x808D0C83BECE7ACE | 0x68 | one line | +0x60 | 0xEDE11BCF | 7.5 |
| 6 pink line | 0x8087DCA1216118D5 | 0x70 | one line | +0x60 | 0 | |
| 7 hint / choice | 0x5E66DD02E54CC35C | 0xF8 | title + body; **the 4 answer rows never drew** | +0x60 / +0x70 / rows +0x78 | 0xF77A5ECE | 8 |
| 8 three lines | 0x980649006A81A193 | 0x88 | lines | +0x58 / +0x60 | 0 | |
| 11 toast | 0xBA7724030088670D | 0x68 | one line | +0x60 | 0 | 5 |
| 12 card | 0xDEC439A6D9502CAB | 0xC8 | title + line + picture | +0x98 / +0xA8 / picture +0x58 | 0x33104E7C | 5 |

- Types 5, 9, 10 and 13 have no builder. Cancel with `0x028F05B3DB4CB0FA(type,id)` and poll with `_GET_MESSAGE_REQUEST_STATUS` 0x333B03B7D4BE2E66.
- **Prompt manager:** `_UI_PROMPT_REGISTER_BEGIN` 0xA5AE6BE6FB06821B → `_SET_TYPE` 0x6406DC4E0B5A3BAF (7, then 17) → `_SET_CONTROL_ACTION` 0x6B5F7DA74ACAD48B (`INPUT_CONTEXT_A` = 0x5181713D) → `_SET_STANDARD_MODE` 0x66888BE43399A986 (0) → plain-string label (setter RVA 0x508D30) → `_END_REGISTRATION` 0x5DD527460855D969. Poll with `_IS_JUST_PRESSED` 0xE2C0533AD878339E; delete with 0xB2EC30A6FF121772. The game's interaction *group* menu "never drew".
- **Alert page:**
  - `push(mgr 0x053D54B0, headingHash, bodyLiteral, ButtonConfig{5×u32}, priority, bg)` at 0x023598B0.
  - Backgrounds 1–6: 0x0BE3F066, 0x9E2894F1, 0x6F1DB6BC, 0x5F9E8F30, 0x87E45FB3, 0x750CBA04.
  - Buttons: A 0xBECD815A, B 0x946F81F8, X 0x2C7A6CD3, Y 0x8980CFAB.
  - The layout is `persistent_assets/fullscreen_messages` (SCRN_AlertScreen, SAFEFRAME_MAIN_SCREEN; hotkeys Accept/Back/Option/OptionAlt/Start, each with a Hold variant) [C, decrypted].
- **Pause and Settings rows** cloned from the layout source, and the phone grid write. Status: "byte-checked, not run".
- **Text:** `_CREATE_LOCALIZED_TEXT` 0x2383CE86E9D52467 and `DOES_TEXT_LABEL_EXIST` 0x8BA6C1B45C849525. For custom words, hook text lookup (VISE 0x037580D0; bbc-mods and vice-patch 0x0375D280). VISE serves hashes 0x4C415250+n ("LARP") and 0x4C41424C+n ("LABL").
- **Objective line:** UILOG manager 0x09E24DE8. Its `+0x130` text buffer is used by both VISE and vicehook.
- **Subtitle:** vicehook calls the renderer directly (add 0x27F76F0, remove 0x27F7D40).

### A3. In the native DBs but unused by any mod [C names / I labels]
- **Mission HUD family:** 36 natives, `_ACQUIRE_MISSION_HUD` 0x97EEEEFD6783B02A … `_SET_MISSION_HUD_ITEM_*`.
- **Credits:** `_UI_CREDITS_START/PLAY/STOP/RELEASE`.
- **Busy spinner:** `BUSYSPINNER_IS_ON` / `_OFF`, `_BUSYSPINNER_SET_TEXT` 0x33BAC61B8087328A.
- `_SHOW_WARNING_MESSAGE_WITH_OPTIONS` 0x8D57FCA15522B1C4 (label), `_HUD_QUEUE_TEXT_ENTRY` (label), `_SET_HUD_FOCUS_ELEMENT` (label).
- **UI apps:** `UIAPPS::_PUSH_UI_NAVIGATION` 0xFA1DBFBD03C82A74. Its name is disputed [?] and the 20-byte request struct is unverified.
- **Colour natives:**
  - `_GET_COLOR_FROM_NAME` 0x05064E36467E22D2 `(Hash name, int* r,g,b,a)` returns the active column of the colour table [C decompile].
  - 0x971B9E922E84EFBD only stores a colour-name hash at game state +0x312C [C].
- **Sound:** `_AUDIO_SOUND_SET_SOUND_PLAY_FRONTEND` 0x313C58355FADCAEA and `PLAY_SOUND` 0x2DD645A598C57886. nModMenu and bbc-mods do play game UI sounds, but by calling the game's function directly (see prior-art.md). VISE says "No front-end sound ids are known for this build … the screens are silent". The decrypted pause feedback context names **PAUSE_MENU_SOUNDSET** with NAV_UP/DOWN/LEFT/RIGHT, BUMPER_LEFT/RIGHT, ACCEPT, BACK, DELETE, PHOTO_STUDIO, RESTORE_DEFAULT, RESTORE_ALL, SETTINGS, ACCOUNT_PICKER and NAV_ERROR [C]. Those are the names to try first.

## B. Data/asset replacement [3P + C formats]
- **VODKA:** loads from its `mods` folder. It does **not** support loose-file overrides of game archives, and its F9/F10 overlays are its own UI. Use a VFS hook from a DLL mod or from VISE.
- **VISE vise-vfs:**
  - neon-weapon-wheel serves `mods\platform\data\ui\styles_catalog.zmt`, hooking `fiDeviceMemory::Open` at 0x28C7780.
  - This is the proven way to **restyle native UI** by editing `Style → Fill/Gradient → COLOR_*` records. The struct hashes are in tokens.md and the decoded catalog is `data/fwui_styles.json`.
- **vicerpf:** mod install supports text JSON, colour-table XML, RBF0 XML and PNG/DDS. `vicerpf_mods.dll` disables the signature check. **An edited RBF0 has not been shown working in game.**
- **RBF0 layouts:** `scripts/rbf2xml.py` decodes them. iFruit-Store detours RBF0 LOAD (0x09DF920) to inject a phone app (`to_app_custom`) and uses a RawText binding for live text. FruitBasket/phone-kit generate RBF0 for phone apps.
- **Text tables:** `data/lang/american_final.rpf/*.zldbmt`, joaat keys; format documented by turkce-yama / OpenVI StringsDatabase.
- **Textures:** Meritline shows texture-dictionary injection (FNV-1a64 keys). The pause icon set key is 0xF12C8D5E71C5119B; controls 0x75C5206AEF67001B.

## C. Live fwui injection [3P]
- **VISE `vise.gameui`** C ABI: `register_pause_entry` (host vtable offset 184) and `set_pause_page_active` (200). NativeQuit uses these to add a real pause row.
- **bbc-mods:** pause-row clone at 0x019D49E0; alert page push 0x023598B0; parRbfReader ctor 0x016B3200; `UIScriptEventMgr::PushEvent` 0x01B96760.
- **vice-patch:** swaps style keys via RefreshState 0x669EF0; pause hooks Parse 0x4062610 / Attach 0x57E5AB0; Settings label 0x2226FB22.
- **controller-icons:** swaps the input-icon movie slot at 0x62F3388.

### C2. VISE game-UI address table (1.0.2.1) [3P VISE `core/src/game_ui.cpp`, docs/ui]
| Surface | Addresses |
|---|---|
| HUD manager | getter 0x1390610, post 0x1CA1CD0, alloc 0x4F97130, set_string 0xC1B970 |
| HUD record constructors | type 0 0x587B1A0, 1 0x237E6E0, 3 0x237F7D0, 4 0x237EA50, 6 0x237F6F0, 7 0x237F610, 8 0x237E7D0, 11 0x5A7A130, 12 0x237F0E0 |
| Prompts | pool 0x29E8D30, string setter 0x508D30 |
| Objective | manager pointer 0x09E24DE8, set 0x01504870, clear 0x01A309E0 |
| Alert page | manager 0x053D54B0; push 0x023598B0, remove 0x02358900, update 0x02359A50, button event 0x02358620 |
| Pause | attribute 0x44FDF0, insert_after 0x4FB59E0, is_panel 0x593240, screen-manager slot 0x0999ABD8; highlight bit 0x2000 at widget +0x148 |
| Settings | section count 0x239E0A0, row maker 0x23A1050 |
| TxdStore | 0x0AB42E88 (vtable 0x61CF7C0) |
| HUD-enabled byte | 0x149E24F68 |

The colour store sits at `*0x149E24DB8`: records at +0x28, active column at +0x50. GetColour is `sub_14047e790(store, &out, hash)` [C decompile].

## D. Render targets [3P]
- **Phone:** app-dock uses 690×1206 (format 28); iFruit-Store uses 512×1024 (format 29). Draw your own app with phone tokens: light background gradient, 32-radius cards, Robin-style text, dark-on-light.
- **In-world screens:** follow the VIT pattern (other-surfaces.md).

## E. When an overlay is unavoidable: matching recipe
Use VISE `ui_kit.luau` (sprite-drawn, 1080 space) or your own renderer, and follow these rules (all values at 1080p):
1. **Fonts:** GTA Art Deco. Regular for body, bold for emphasis, condensed bold for headers/tabs/prompts, currency cut for money, monospaced cut for timers. Phone: Robin Pro. Use VISE `game_atlas()` or the game font library at runtime; **do not ship the TTFs**.
2. **Sizes:** body 26/34/42 px (follow the user's text-size setting if you can read it; default 34). Subheaders 36–42 condensed with +0.6 tracking. Body tracking -0.2.
3. **Colours:**
   - Panel #20202C (BACKGROUND_DARK) at 70–100% as a *vertical gradient*; help plates run #111111 → #20202C. Add a 1.5-px (3 @2160) stroke: #20202C, or #F9F9F9 at 30%. [C]
   - Text: XHIGH #F9F9F9, HIGH #E6E6E6, MEDIUM #C4C4C4, LOW #ABABAB. On light surfaces: #111111 / #20202C / #404040 / #676767. [C]
   - Accent #FD8AB4 for the active tab, toggle-on, slider fill and hover. Do **not** use #F06EA0, which some mods use but is not a game colour. [C]
   - Focus: a #F9F9F9 gradient fading to 30% toward the right, with dark ink #20202C. [C]
4. **Blur:** put a background blur behind plates. That is HUD_EFFECT_BACKGROUND_BLUR, used 218 times; an overlay without blur reads as fake.
5. **Shape:** radius 8 px (16 @2160) for cards; dividers 1–1.5 px at 20% white, fading out to the right.
6. **Spacing:** 8-px grid (16 @2160), 16-px padding inside plates, list rows 64 tall, the side blade 544 wide with 16-px gutters.
7. **Motion:** alpha fades of 0.1–0.2 s with `cubic-bezier(.40,0,.59,1)`; highlight moves instantly; no sliding panels; glow decays 1.3–1.5 s.
8. **Sound:** play NAV_* / ACCEPT / BACK from PAUSE_MENU_SOUNDSET or the closest menu soundset. nModMenu ships working code for this through the game's PlaySound (addresses and hashes in prior-art.md); not yet run by us.
9. **Glyphs:** use the game's vector input icons (`assets/icons/input_icons_xbsx` shows the shapes): a white disc, a 1–2 px black ring, black letters, no Xbox colours.
10. **Safe area:** keep HUD additions inside 95%×90% of the screen; full-screen menus may go edge to edge.
11. **Over the world:** HUD text over the 3D world gets a dark outline (6 px @1080 equivalent: 12 @2160) instead of a plate.

## Licence and safety notes
- The extracted fonts and icons are Rockstar/foundry IP. Use them for local reference only and draw them from the game at runtime.
- Respect each prior-art repo's licence (prior-art.md). Several are GPL.
