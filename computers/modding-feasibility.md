# Modding feasibility: computers and screens

Targets: **larpcity/VODKA** (primary), **VISE** (fallback), **SixM**. Tags: **[C]** game data/exe, **[3P]** third party, **[I]** inferred, **[?]** unknown.

## 1. Draw your own picture on a prop screen: FEASIBLE on larp/VODKA and VISE [3P working code + C natives]

Two published mods ship a working recipe on the **phone** entity:
- larp-bot `tracker_hack.luau` ~L3447–3600, crediting the VICEHUSTLING TRAP app
- app-dock `scripts/vodka_apps_hub.luau` L47–126, plus phone-kit `phone_kit_runtime.luau`

The same natives take any entity that has a render-target slot [C]:

```lua
-- once
local id   = GRAPHICS._ALLOCATE_RENDER_TARGET(1024, 576, 28, false)  -- 0x1C97BB4B57671734, fmt 28 = RGBA8
local orig = HUD._GET_ENTITY_RENDER_TARGET_ID(ent, 0)                -- 0x05DB53CE80F94EE6 (save the game's surface)
GRAPHICS._UPDATE_RENDER_TARGET_ON_ENTITY(ent, 0, id)                 -- 0x8322B5196D98C143
-- every frame
HUD.SET_TEXT_RENDER_ID(id)                                           -- 0xD72A98A81AAF321E
GRAPHICS._DRAW_SCRIPT_SPRITE_WITH_UV(...)                            -- 0x9F47B86CD5A28148 (or _DRAW_SPRITE_WITH_UV)
HUD.SET_TEXT_RENDER_ID(HUD.GET_DEFAULT_SCRIPT_RENDERTARGET_RENDER_ID())
-- every ~0.5 s: re-apply _UPDATE_RENDER_TARGET_ON_ENTITY (the game reclaims the slot)
-- on close: _UPDATE_RENDER_TARGET_ON_ENTITY(ent, 0, orig); on unload: _DEALLOCATE_RENDER_TARGET(id)  -- 0xB349B42239365CDF
```

**Finding the entity.**
- A spawned prop (`CREATE_OBJECT` with a model from `computer_props.csv`) is the simplest.
- For a map-placed PC/TV, use `GET_CLOSEST_OBJECT_OF_TYPE(model)`, or the map-entity variants: `_GET_RENDERTARGET_HASH_OF_MAP_ENTITY`, `_GET_SCRIPT_RENDER_ID_OF_MAP_ENTITY` + `_SET_SCREEN_ENABLED_ON_MAP_ENTITY` + `_SET_PINNED_MAP_ENTITY_RENDER_TARGETS`. This is the path `stuntpromoterlaunchparty` uses [C].

**Check the slot first.** `_GET_RENDERTARGET_NUM_OF_MODEL(hash64) > 0`. Models without a slot (most PCs, CCTV, tills?) cannot take a surface [?]; test the 93 candidates in `live_screen_props.csv`.

**What can be drawn:**
- sprites from any loaded texture dictionary (`TXD::REQUEST_STREAMED_TXD`, `_REQUEST_TEXTURE_DICTS_ASYNC`)
- VISE single pictures (`0x029E8E30`, PNG → texture, up to 32 at once, proven on the phone RT) [3P VISE]

There is no text-to-RT native: `DRAW_RECT` and the GTA V text natives are absent. Text has to be pre-rendered into textures, or drawn as glyph sprites.

**Video.** `_SET_BINK_MOVIE_FROM_HASH` + `_ATTACH_BINK_MOVIE_TO_ENTITY_RENDER_TARGET` + `PLAY_BINK_MOVIE` work with **game** Bink files [C, used by `Shared` and two activity scripts]. Custom Bink needs a file-replacement route (VISE VFS) [?].

## 2. Open the real laptop UI (MV_Laptop) at will: NOT YET [C/3P]

- The game opens it from mission scripts through `Shared`, which allocates and binds the surface and sets the data providers through DATABINDING/UIEVENTS. Mods cannot call script-internal functions.
- `UIAPPS` natives exposed to scripts are only `_UIAPP_GET_HANDLE_BY_HASH`, `_SET_UIAPP_EVENT_HANDLER` and `_CLOSE_ALL_UIAPPS`. VISE notes that `_PUSH_UI_NAVIGATION` takes a 20-byte navigation request, not an app hash, and no verified "open app X" exists [3P VISE game-ui-framework.md].
- Possible routes:
  - (a) A native bridge (VISE `vise.gameui` C++ side) that calls the fwui app stack. Not built for the laptop yet.
  - (b) Wait for a mission state where the laptop is open, and hijack its data providers with DATABINDING writes [?].
- Even then there is little content: Desktop / Gallery / Notepad / ExCon.

## 3. Add pages or apps: PARTIAL

- **New "pages"** are easiest as **your own RT drawing (section 1)**: a mod-owned OS skin drawn with sprites onto a laptop or monitor prop. It is fully under mod control. Input comes from `PAD` natives while the player is "seated" (your own prompt + scenario).
- **New fwui screens (RBF0)** inside `laptop_launcher` would need repacking `common.rpf` UI blocks:
  - VISE VFS can override files [3P]
  - authoring RBF0 needs an encoder; only decoders exist here
  - [?] whether the game validates them

## 4. Interact with world computers: FEASIBLE

- Use the engine's own interaction system:
  - `_REGISTER_ENTITY_INTERACTION` / `_ADD_INTERACTION_OPTION` / `_SET_PLAYER_ACTION_PROMPT_LABEL` / `_TASK_ENTITY_INTERACTION`, as the game scripts do [C natives]
  - or the simpler mod-side prompt helpers that Bank-Heist-Mod uses [3P]
- The seat or typing anims exist as scenarios (`sit officechair atdesk computer` 0xEA729A0C …).
- Robbery fixtures give bank/shop PC and camera transforms (`_GET_ENTITY_FIXTURE_TRANSFORM`).

## 5. CCTV feeds on monitors: WORKAROUND ONLY

- No native renders a camera into a texture [C: no scripted-camera-to-RT native in any database].
- larp-bot's CCTV uses a full-screen scripted camera at fixture transforms [3P].
- A monitor could show a **still** that the mod captured earlier: photo-mode / `BEGIN_TAKE_HIGH_QUALITY_PHOTO` → local photo texture [?].

## Platform matrix

| Capability | larp/VODKA (Luau, raw natives) | VISE (Luau + C++ SDK) | SixM (sixm.win / PlaySixM) | FasterMP (ex-SixM) |
|---|---|---|---|---|
| Draw sprites onto a prop screen | **Yes** (proven on phone, app-dock/phone-kit) | **Yes** (+ PNG pictures) | **No**: server Lua + HTML pages only, no client natives [3P, see ../helicam/platform-sixm.md] | Only if its curated API exposes the RT natives [?] |
| Bink on a prop | Yes (game movies) | Yes | No | ? |
| Open MV_Laptop | No (no API) | Bridge work needed | No | No |
| Custom computer "OS" (own RT UI + PAD input) | **Yes** | **Yes** | HTML `panel` page as a full-screen fake computer (not on the prop) | NUI page (WebView2) as a full-screen fake computer |
| Prompts / interaction at world PCs | Yes | Yes | No (no client scripts); Kerosene companion mod allowed [3P] | Yes, if the API allows |

## Blockers

1. Scripts are encrypted per entry. I decrypted them (`rpf9ctr.py`), but only their native imports are decoded, not their logic.
2. The archetype → RT-slot table is runtime-only. Checking which props take a surface needs an in-game query.
3. `GET_DEFAULT_SCRIPT_RENDERTARGET_RENDER_ID` is a NOOP returning a fixed value [3P VISE], and the game reclaims entity slots every frame or so. Re-apply about every 0.5 s.
4. There are no scaleform or text-to-RT natives, so all text must be textures.
5. There is no laptop/UI-app open API.
6. SixM has no client scripting yet [3P].
