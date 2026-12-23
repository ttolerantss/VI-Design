# GTA VI computers, screens and the "internet": research

Build: Xbox Series **1.0.2.1** (`<game folder>`), read only. Mod targets: larpcity/VODKA → VISE fallback; SixM.
Tags: **[C]** confirmed from game data, exe or decrypted scripts · **[3P]** third-party repo/database · **[I]** inferred · **[?]** unknown.

## Summary

- **861 computer/screen props** [C]: 225 device props in 15 classes, plus 636 static `le_screen_*` emissive panels.
  - Device classes: ATMs 27, TVs 24, monitors 19, kiosks/ticket/vending 20, CCTV desks/monitors 11 (+27 cameras/poles), PCs 11, servers 10, laptops 9, tills 9, tablets 5, arcade 14, signs 16, marine consoles 9, scanners/projectors 14.
  - Police in-car MDTs (`cmn_int_police_laptop_01/02`, nine `<car>_int_pol_laptop_mount_1`) exist as vehicle parts.
- **93 props have a modelled screen node** (`Screen`, `Screen_01`, `TV_Screen`, …) with emissive-layer materials [C]. These are the live-screen candidates. Whether a slot exists is a per-archetype runtime table, queried with `_GET_RENDERTARGET_NUM_OF_MODEL`.
- **What is actually live** [C]:
  - **laptop UI** (MV_Laptop, heist planning)
  - **ATM UI** (MV_ATM)
  - **phone** (MV_Phone)
  - **TV/video walls** (Bink)
  - mission-drawn sprites (bankheistprepstealsafe)
- I decrypted 743 of 745 script programs and decoded their native calls. Only **10 programs** touch render-target or Bink natives. `Shared` holds the generic UI-on-prop code.
- **Interaction:** an engine prompt (entity-interaction natives) leads to `_TASK_ENTITY_INTERACTION` / scenario anims (USB-stick hack, typing, terminal), and in heist planning to the laptop UI. "Hack the computer" missions use **no screen UI** [C].
- **Internet/OS:** there is **no browser and no browsable website** [C].
  - Websites: 0 browsable. The text has 6 in-fiction domains (poozle.info, sandsoftime.info, …) used in email read overlays, plus brand names.
  - The laptop OS is one fwui flow with **4 screens**: Desktop (placeholder "DESKTOP"), Gallery, Notepad ("HELLO WORLD"), and ExCon slideshow + password login.
  - It uses the same UI framework as the phone, whose apps (Snapmatic, news) are the de facto internet.
- **Modding:**
  - Drawing your own sprites onto any prop render-target slot **works on larp/VODKA and VISE**. Working code exists in larp-bot, app-dock and phone-kit (phone).
  - Bink on props: yes.
  - Opening the real laptop UI: no API yet.
  - SixM (sixm.win): no client scripts, so only a fake full-screen HTML "computer".

## Index

| File | Contents |
|---|---|
| [props.md](props.md) | prop inventory, nodes, shaders, how to test for a slot |
| [live-screens.md](live-screens.md) | the GTA VI render-target model, the 60 natives, **which game scripts use them** |
| [interaction.md](interaction.md) | prompts, docking, anims/scenarios, cameras, laptop UI, robbery fixtures, why it is limited |
| [websites-and-os.md](websites-and-os.md) | browser/website verdict, domain sweep, laptop OS screens, phone overlap |
| [modding-feasibility.md](modding-feasibility.md) | RT drawing recipe, platform matrix (larp/VODKA, VISE, SixM, FasterMP), blockers |
| [prior-art.md](prior-art.md) | mods and research used |
| tooling-notes.md | scripts, reproduce steps, format findings |
| `data/computer_props.csv` | 861 props: model, 64-bit hash [3P vicehook], archive entry, category, type, screen/interaction nodes, shaders |
| `data/live_screen_props.csv` | 93 live-screen candidates + evidence + RT binding route |
| `data/placements.geojson` | 527 points: 8 bank security PCs [3P Bank-Heist-Mod] + 519 named venues whose interior type implies screen props [I] |
| `data/websites.csv` | 15 domains/brands (0 browsable) |
| `data/pages.csv` | 22 UI pages/surfaces (laptop, ATM, phone, arcade, read overlay) |
| `data/script_screen_natives.tsv` | 220 rows: program × render-target/Bink/UIAPPS/interaction/fixture native, with call counts (128 programs) |
| `previews/laptop_and_atm.html` | schematic previews of Desktop, Gallery, Notepad, ExCon login and the ATM menu |
| `scripts/` | all tools (see tooling-notes.md) |

## Open items

1. Per-instance map placements of props: the CMapData entities were not decoded.
2. Runtime check of which of the 93 candidates have RT slots.
3. `GameModes` and `coastguardstealhelis` programs were not extracted.
4. String literals in programs (pooled data is whitened).
5. 9 shader hashes are unresolved.
6. WorldSmith Trainer VI source was not available.

---

## Appendix: Search log

Every source was checked before anything was called absent. "Hits" = matching rows or lines.

### A. Native databases (keyword sweep, `scripts/native_sweep.py`)

Sources:

| Short name | File |
|---|---|
| merged | openrage `natives-gta6-merged.json` (6,829 natives) |
| labels | `natives-gta6-labels.tsv` |
| handlers | `handlers.tsv` |
| programs | `names-programs.tsv` |
| methods | `names-methods.tsv` |
| text | `names-text.tsv` |
| types | `names-types.tsv` |
| fields | `names-fields.tsv` |
| moisties | OnlyMoisties/gta6-native-db |
| hgm_natives | NotHGM/gta6-hash-database `data/natives/natives.tsv` |
| vicehook | vicehook `vscode/natives.json` |

| Keyword | merged | labels | handlers | programs | methods | text | types | fields | moisties | hgm | vicehook |
|---|---|---|---|---|---|---|---|---|---|---|---|
| RENDERTARGET | 6 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 5 | 0 |
| RENDER_TARGET | 7 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 0 |
| NAMED_RENDERTARGET | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| TEXT_RENDER_ID | 4 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| RT_ | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| COMPUTER | 0 | 0 | 0 | 0 | 0 | 4 | 1 (`ComputerActionData`) | 0 | 0 | 0 | 0 |
| LAPTOP | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| PC_ | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| DESKTOP | 0 | 0 | 0 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| BROWSER | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| WEB / WEBSITE / INTERNET / URL / EMAIL / KIOSK / SECURITY_CAM | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| MONITOR | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| SCREEN | 38 | 4 | 10 | 0 | 0 | 10 | 0 | 0 | 0 | 16 | 11 |
| TV_ | 1 | 0 | 0 | 0 | 0 | 4 | 0 | 0 | 0 | 1 | 1 |
| CCTV | 0 | 0 | 0 | 0 | 0 | 8 | 0 | 0 | 0 | 0 | 0 |
| HACK | 0 | 0 | 0 | 3 | 0 | 30 | 0 | 0 | 0 | 0 | 0 |
| TERMINAL | 2 | 0 | 0 | 0 | 0 | 3 | 0 | 0 | 0 | 0 | 0 |
| ATM | 4 | 0 | 0 | 2 | 0 | 1 | 0 | 0 | 0 | 0 | 0 |
| SCALEFORM | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| MOVIE | 18 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 16 | 2 |
| GFX | 1 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 1 | 1 |
| UI_ | 102 | 23 | 43 | 0 | 0 | 0 | 0 | 0 | 0 | 72 | 43 |
| APP_ | 35 | 9 | 3 | 0 | 0 | 3 | 1 | 0 | 1 | 18 | 3 |
| PHONE | 32 | 1 | 1 | 2 | 0 | 23 | 1 | 0 | 0 | 17 | 1 |
| CELLPHONE | 1 | 0 | 0 | 0 | 0 | 9 | 0 | 0 | 0 | 0 | 0 |
| SCENARIO | 111 | 11 | 47 | 0 | 0 | 36 | 7 | 0 | 0 | 75 | 48 |
| INTERACT | 243 | 65 | 12 | 1 | 0 | 100 | 18 | 3 | 0 | 118 | 14 |
| PROMPT | 77 | 17 | 38 | 0 | 0 | 4 | 3 | 0 | 0 | 55 | 38 |
| BINK | 20 | 0 | 0 | 0 | 0 | 16 | 3 | 0 | 0 | 16 | 1 |

**Key results:**
- 60 render-target, screen and Bink natives (live-screens.md).
- Script types `ComputerActionData`, `MediaBinkData`, `MediaBinkSlot`, `PhoneBinkActionData`, `RobberyTillInfo`, `IUiApp`, `EntityInteractionConfiguration`, `TaskInteractionActionData`.
- UIAPPS has only 3 natives (`_UIAPP_GET_HANDLE_BY_HASH`, `_SET_UIAPP_EVENT_HANDLER`, `_CLOSE_ALL_UIAPPS`).

**GTA V names checked by exact name and joaat:**

| Result | Names |
|---|---|
| Absent everywhere | REGISTER/IS/RELEASE/LINK_NAMED_RENDERTARGET, GET_NAMED_RENDERTARGET_RENDER_ID, IS_NAMED_RENDERTARGET_LINKED, SET_SCRIPT_GFX_DRAW_BEHIND_PAUSEMENU, all `*_SCALEFORM_MOVIE*`, DRAW_RECT, DRAW_SPRITE, BEGIN/END_TEXT_COMMAND_DISPLAY_TEXT, SET_TV_CHANNEL |
| Present | SET_TEXT_RENDER_ID, GET_DEFAULT_SCRIPT_RENDERTARGET_RENDER_ID, SET_SCRIPT_GFX_DRAW_ORDER, SET_BINK_MOVIE, PLAY_BINK_MOVIE, DRAW_BINK_MOVIE, SET_BINK_MOVIE_TIME |

**NotHGM community hashes** (`data/community/hashes_0..2.tsv`):
- All sources: RENDERTARGET 102, BROWSER 29, WEBSITE 16, INTERNET 15, EMAIL 113, LAPTOP 412, CCTV 460, HACK 915, TERMINAL 382, KIOSK 582, SCREEN 3,586, BINK 224. The browser/website/email hits are GTA V / tool names (source "tarekmania"), not GTA VI content.
- Rows sourced from game files (1,004,174): browser 2 (a prop `prop_am_art_browser_01a`), website 2, internet 1, email 0, laptop 264, computer 58, cctv 347.
- Key anims:
  - `robbery@hack@usb_stick@laptop`
  - `discoverables@discort@ig1_terminal_interaction`
  - `deal_aprt@ig4_activity_laptop`
  - `mini_game@padhacking@door|largesafe|smallsafe`
  - `cin@air_hack_int`, `cin@air_final_mcs9_watch_cctv`
  - the `ambient@scenarios@…@computer|laptop|atm|payterminal` families

### B. Script program names (`names-programs.tsv`, 747 rows / 446 named; OpenVI `story000_script.txt`)

- Matches:
  - `airportheistdatahack(intro)`
  - `atmrobbery`, `atmmugging`, `cubanatmrobbery`
  - `arcadegamehunter`, `ArcadeGameSurvivor`, `arcadegametwinstickshooter`, `arcadegamepuzzleadventure`
  - `storepage`, `worldshops`
  - `Discoverables`, `bankheistsetup/finale`, `BillionairePenthouse`
- **No** browser, internet, web, website, cctv, terminal or laptop program [C].

### C. Decrypted scripts (new: `rpf9ctr.py` + `script_natives.py`)

- Source: `pack/story000/story000_script.rpf`, 745 encrypted ty89 programs. 743 were decrypted, and 141,247 (program, native) rows were decoded.
- Render-target / Bink users: Shared, Native, bankheistprepstealsafe, stuntpromoterlaunchparty, multilevelmarketingwarehouse, Discoverables, circlesofhelldrugtrip, #75, #476, partnerconversationvignette.
- 97 programs use `_TASK_ENTITY_INTERACTION`.
- Results in `data/script_screen_natives.tsv`.

### D. Decompiled code (q8j-dev/gta-6-decompile, `tools/symbols` + `src`)

- Queries: rendertarget, render_target, browser, web, laptop, computer, hack, cctv, terminal, kiosk, atm, email, internet, website.
- Hits: `HAL::PushRenderTarget` (scaleform HAL), `XGCreateTextureComputer`, `game/task/fullScreen.c` ("fullScreenInteractive"), Bink 3rd-party, `scaleform_1453896f0.cpp`, `scene_141e490f0.c`.
- **0** browser, web, laptop, hack, cctv, terminal, kiosk, atm, email or internet classes.
- Exe strings: only `HAL::PushRenderTarget`, `XGCreateTextureComputer`, `fullScreenInteractive`, `water_compressed_simulation_rendertarget`.

### E. Mod source (grep for RT/screen/Bink/computer natives and words)

| Repo | Files hit | Key result |
|---|---|---|
| vicehook | 27 | `natives.json` RT natives; `menu/spawnlist.h` 64-bit model hashes; `menu/scenariolist.h` laptop/computer/ATM scenarios |
| VISE | 35 | RT dispatch RVAs; GET_DEFAULT_SCRIPT_RENDERTARGET_RENDER_ID NOOP; phone RT 512x512 from `shared`; no laptop/UI-app open API |
| larpcity_larp / skuza_vodka | 30 / 25 | GPU "Compute" code only, no RT natives in scripts |
| gta6-modding-sdk, chiev-vi, FasterMP, florinida-fr, VI-MP | 18 / 12 / 11 / 8 / 7 | declarations only |
| app-dock | 1 | **working RT recipe** (`vodka_apps_hub.luau` L47–126) |
| phone-kit | 2 | **working RT recipe** |
| larp-bot | n/a | **working RT recipe** + CCTV via scripted camera + fixture kinds |
| Bank-Heist-Mod | n/a | 8 bank security-PC coordinates, own prompts |
| Kerosene | 2 | `natives.h` declarations; menu laptop/computer scenarios |
| iFruit-Store, victory-mods, FruitBowl, gta6master-vodka | 5 / 5 / 2 / 2 | no RT usage |
| menyoo-dx12 | 5 | "COMPUTER" enum in coop.rs, docs mention laptops (hardware) |
| ML6, bsvi, VI-Trainer | 1 each | no RT usage |
| WorldSmith Trainer VI | n/a | not cloned or available [?] |

### F. PortWatch catalogue (`https://portwatch-vi.xyz/api/lab/mods`, 268 mods, fetched with a generic client)

| Query | Hits | Key result |
|---|---|---|
| computer | 2 | n/a |
| laptop | 1 | FAVELA, unrelated |
| screen | 73 | UI/HUD mods |
| tv | 1 | n/a |
| monitor | 8 | n/a |
| hack | 2 | larp-bot, Bank-Heist-Mod |
| browser | 15 | desktop launchers |
| website | 11 | n/a |
| internet | 10 | n/a |
| cctv | 2 | larp-bot, Bank-Heist-Mod |
| rendertarget | 1 | minepunk-vi, a DX12 hook |
| bink | 1 | openRAGE tool |
| atm | 0 | n/a |
| scaleform | 0 | n/a |

**No mod uses in-world computer screens.**

### G. Text tables (`mapwork\all_en.tsv`, 323,915 strings / 1,115 tables)

- Domain regex: 9 matches, 6 in-fiction domains + rockstargames.com (`data/websites.csv`).
- Word counts:

| Word | Count |
|---|---|
| .com | 6 |
| .net | 1 |
| .info | 12 |
| www. | 4 |
| http | 1 |
| website | 19 |
| browser | 3 |
| internet | 52 |
| laptop | 14 |
| computer | 30 |
| email | 20 |
| password | 16 |
| hack | 125 |
| cctv/security cam | 35 |
| desktop | 1 |
| login | 1 |

- Brands: Snapmatic 17,449, WAiNK 143, Lifeinvader 24, Booty Bang 21, Bleeter 5, EyeStream 4, Eyefind 3, Bet Junkie 3.
- Mission tables: AIR_HACK, BIL_PENT, BAN_SAFE, SECREDMS1.

### H. Game files

- **levels.rpf props.** 37,459 entries in props + propsets. Regex extraction: 2,687 rows → 861 classified props. The census used 2 name lists (OpenVI levels.txt and textures.txt).
- **common.rpf UI.**
  - 609 UI resource paths. Laptop 9, ATM 13, phone 184, arcade 36, read_overlay 3; **browser/web 0**.
  - fwui flow blocks decoded: laptop_launcher, atm and all phone apps.
- **story000_script.rpf**: see C.
- **Map metadata.** `levels/americas/map/**/<block>_metadata` ty74 entries located. 2 were sampled (`ss_02_generic`, `ss_40_generic` = CMapTypes); CEntityDef placements were not decoded.
