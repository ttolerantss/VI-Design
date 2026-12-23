# How the player interacts with computers

Tags: **[C]** game data/exe (incl. decrypted script native lists), **[3P]** third party, **[I]** inferred, **[?]** unknown.

## Short version

There is **no free-use computer** in GTA VI 1.0.2.1 [C]:
- No world PC, laptop or terminal opens a desktop on its own.
- There is no browser.

Computers appear in four ways:

| Kind | Where | What the player sees | Driven by |
|---|---|---|---|
| **Mission laptop UI** (MV_Laptop) | heist planning (bank heist set-up/finale), a few story beats | Desktop + Gallery (planning photos), Notepad, ExCon slideshow/login, drawn on the laptop screen | mission script → `Shared` binds the fwui movie to the laptop entity's render target [C/I] |
| **"Hack / use the computer" interaction** | airportheistdatahack ("Hack the ~o~computer~s~", "Find a ~o~computer~s~ with database access"), BillionairePenthouse ("Use the ~o~computer~s~"), Discoverables terminals | Prompt → walk-up → typing/USB-stick animation or a short cut-scene. **No screen UI** | entity-interaction + scenario + anim natives [C] |
| **Inspect/read** | discoverables and secrets: "Investigate the Laptop", "Search the laptop for information", "A chat window on a laptop describes a meteorite…", password puzzles ("Find the laptop password", "Password clues may be in the apartment") | Full-screen **read overlay** text (emails, chat logs) or a password prompt ("PASSWORD INCORRECT~n~~n~PASSWORD:" GLOBAL 43109F8F) | read_overlay_flow + Discoverables script [C] |
| **Always-on device UIs** | ATMs (25 props with a `Screen` node), the phone, arcade cabinets | ATM menu (on prop or screen-space), phone OS, arcade games | `atmrobbery` / ATM flow, phone, `arcadegame*` scripts [C] |

Ambient peds also "use" computers through scenarios. There is no player UI for these. The scenario hashes below come from vicehook `menu/scenariolist.h` [3P]; the anim dictionaries are in NotHGM game-file names [3P/C]:

| Scenario | Hash |
|---|---|
| sit chair atdesk computer (ifruit) | 0x03F03A9A |
| sit officechair atdesk computer | 0xEA729A0C / 0x5E1190F3 |
| sit chair attable laptop | 0xBC102F77 / 0x18E41A64 |
| sit bench laptop | 0x77B8BC60 |
| stand counter laptop | 0x478E9675 |
| lying ground facedown laptop | 0x4F17FABC |
| tablets | 0x277906BC, 0x3CA30931, 0x671519D0 |
| stand cellphone payterminal | 0xFED8352F |
| prop atm withdrawal | 0x873C02E9 |
| cash-register shopkeeper | 0xADCC3522, 0x08E71CA4, 0x8C3D7CA7 |

## Step by step: a mission "use the computer" [C natives, I order]

The order below is inferred from which natives each program imports. Scripts are encrypted per entry. I decrypted them (`rpf9ctr.py`) but did **not** lift their control flow. Only the set of natives and their call counts are known [C].

1. **Trigger and prompt.**
   - The script registers the computer entity:
     - `PLAYER::_REGISTER_ENTITY_INTERACTION` / `_REGISTER_STANDALONE_INTERACTION`
     - `_ADD_INTERACTION_OPTION(group, verb)` 0xA484B343073ABC02 and `_ADD_INTERACTION_OPTION_FLAG`
     - `ENTITY::_SET_ENTITY_INTERACTION_ENABLED/FLAGS`
     - `_REGISTER_INTERACTION_CALLBACK` 0xF6EC0E721D91F1EA
   - The prompt label comes from `PLAYER::_SET_PLAYER_ACTION_PROMPT_LABEL` or `_MODIFY_PLAYER_UI_PROMPT`.
   - Focus comes from `_ADD_PLAYER_INTERACTIVE_FOCUS_PRESET_AT_COORDS`.
   - Interactions are switched with `_GRANT_INTERACTION(_GROUP)`, `_HALT_INTERACTION` and `_INHIBIT_INTERACTION`. The engine shows the prompt; there is no script-drawn help text.
2. **Docking and animation.**
   - `TASK::_TASK_ENTITY_INTERACTION(ped, params)` 0xCEEFB77101293046 moves the ped to the prop's `InteractionPoint_01` node (which the drawables have) and plays the interaction.
   - The alternative is scenario points attached to the entity: `CREATE_SCENARIO_POINT_HASH_ATTACHED_TO_ENTITY`, `TASK_USE_SCENARIO_POINT`.
   - Relevant anims:
     - `gameplay@interaction_prop@robbery@hack@usb_stick@laptop@insert/remove@mid`
     - `scripted@explorable_content@discoverables@discort@ig1_terminal_interaction`
     - `scripted@contact@deal_aprt@ig4_activity_laptop`
     - `scripted@mini_game@padhacking@door|largesafe|smallsafe@base` (keypad hacking)
     - the `cin@air_hack_int` and `cin@air_final_mcs9_watch_cctv` cut-scenes
3. **Camera.**
   - `CAMERA::_LOAD_CAMERA_DATA_DICT` / `_IS_CAMERA_DATA_DICT_LOADED` (airportheistdatahack, bankheistsetup) loads authored cameras.
   - Heist planning also uses `GET_GAMEPLAY_CAM_COORD/ROT`, `IS_SPHERE_VISIBLE` and `_RESET_GAMEPLAY_CAM_HEADING_AND_PITCH`.
4. **UI (laptop only).**
   - The planning-room laptop opens `laptop_launcher` (InputContextType `LAPTOP_UI`).
   - Back maps to `exit_ui_app`.
   - The UI app is found with `UIAPPS::_UIAPP_GET_HANDLE_BY_HASH`. Callers: `BankHeistFinale`, `Shared`, `scriptbase`, `Native`, program #476 and others.
   - Data goes in through `DATABINDING::_DATABINDING_REGISTER_OBJECT` + `UIEVENTS::_EVENTS_UI_NOTIFY_FIELD_CHANGED`.
   - `Shared` allocates and binds the surface: `_ALLOCATE_RENDER_TARGET` → `_UPDATE_RENDER_TARGET_ON_ENTITY` → `_SET_SCREEN_ENABLED_ON_ENTITY`.
   - Text: "The laptop ~BLIP_AMBIENT_COMPUTER~ shows the current heist progress…" (bank heist).
5. **Robbery fixtures.** Bank and shop PCs, tills and cameras are **robbery-site fixtures**:
   - `_GET_ENTITY_FIXTURE_TYPE_COUNT` 0x6A1E5D2F30F2398B, `_GET_ENTITY_FIXTURE_TRANSFORM`, `_GET/_SET_FIXTURE_ROBBERY_INFO`, `_GET_NEAREST_ROBBERY_SITE`.
   - `airportheistdatahack` uses these on the TSS-office computers.
   - larp-bot reports kind 0 = 8 cameras and kind 2 = 4 counter items (tills) [3P].
   - Bank-Heist-Mod places its own prompts at 8 bank security-PC coordinates [3P]; see `data/placements.geojson`.
6. **End.** `UILOG_SET_CACHED_OBJECTIVE` / `_UILOG_PRINT_CACHED_OBJECTIVE` advance the objective. `_TASK_CLEAR_ITEM_INTERACTION` and `_UNREGISTER_*INTERACTION*` clean up. `Discoverables` calls `_REMOVE_RENDER_TARGET_FROM_ENTITY` to give a terminal's screen back.

## Why it is so limited

- **No OS content exists.** The laptop movie has 4 screens, and two of them carry placeholder-like defaults ("DESKTOP" on a blue fill, "HELLO WORLD" in Notepad).
- There is no browser screen, no URL bar and no web-page layout anywhere in the 609 UI resource paths [C].
- "Computer" gameplay is a timed interaction (anim + camera) rather than a UI. The interaction ends when the anim or scene ends; nothing waits for input.
- The text lives in read overlays. Emails, chat logs and police reports are `GLOBAL` text labels shown in `read_overlay_flow`, not pages.

## How long it lasts [I]

- Interaction-only uses last as long as their anim or anim scene.
- The laptop UI stays open until the player presses Back (`exit_ui_app`) or the script closes it.
- The ATM stays open until the player exits.
