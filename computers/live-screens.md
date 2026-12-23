# Live screens: how GTA VI puts pictures on props

Tags: **[C]** game data/exe, **[3P]** third party, **[I]** inferred, **[?]** unknown.

## 1. GTA V vs GTA VI

| GTA V | GTA VI 1.0.2.1 |
|---|---|
| `REGISTER_NAMED_RENDERTARGET("tvscreen")` + `LINK_NAMED_RENDERTARGET(model)` + `GET_NAMED_RENDERTARGET_RENDER_ID` | **Gone.** No database has any of the NAMED_RENDERTARGET natives, by name or joaat [C/3P sweep] |
| texture named `script_rt_<name>` in the model's txd | No `script_rt_*` texture names resolve. Screens use `standard_emissive_layer` [C] |
| Scaleform movie drawn into the RT (`DRAW_SCALEFORM_MOVIE`) | Scaleform script natives are gone. UI is **fwui RBF0** movies with `uiRenderTargetModelBehavior` [C] |
| `SET_TEXT_RENDER_ID(id)` + `DRAW_SPRITE` / `DRAW_RECT` | `SET_TEXT_RENDER_ID` remains. Drawing uses `_DRAW_SCRIPT_SPRITE_WITH_UV`, `_DRAW_SPRITE_WITH_UV`, `_DRAW_SPRITE_ARX_WITH_UV`. `DRAW_RECT` / `DRAW_SPRITE` by name are absent [C/3P] |
| TV channels (`SET_TV_CHANNEL`, playlists) | Only `CLEAR_TV_CHANNEL_PLAYLIST` survives. Video is **Bink** attached to entity render targets [C] |

**The GTA VI model.** Each archetype (model) has up to **4 render-target slots** in an exe table [3P openrage notes].
- A script reads them with `_GET_RENDERTARGET_NUM_OF_MODEL` / `_GET_RENDERTARGET_HASH_OF_MODEL` (model) or `_GET_RENDERTARGET_HASH_OF_ENTITY` / `_OF_MAP_ENTITY` (instance).
- Something is then put into a slot:
  - a script-allocated surface: `_ALLOCATE_RENDER_TARGET(w, h, fmt, b)` + `_UPDATE_RENDER_TARGET_ON_ENTITY(ent, slot, id)`
  - a Bink movie: `_ATTACH_BINK_MOVIE_TO_ENTITY_RENDER_TARGET`, `_UPDATE_BINK_MOVIE_ON_ENTITY` / `_ON_MAP_ENTITY` / `_ON_MODEL`
  - an fwui movie view whose data provider owns `_renderTargetId`: MV_Laptop, MV_ATM, MV_Phone
- `_SET_SCREEN_ENABLED_ON_ENTITY` / `_ON_MAP_ENTITY` switches the screen on.

## 2. The render-target natives (60 found)

The full list with hashes and evidence is in `work/comp\rt_natives_full.txt`. It is summarised in README "Search log". Key natives:

| Native | Hash | Notes |
|---|---|---|
| `GRAPHICS::_GET_RENDERTARGET_NUM_OF_MODEL` | 0xBB2B5BD41887D70D | 64-bit model hash → slot count |
| `GRAPHICS::_GET_RENDERTARGET_HASH_OF_MODEL` | 0x667EB624B4425D48 | model, slot → RT hash |
| `ENTITY::_GET_RENDERTARGET_HASH_OF_ENTITY` | 0x0966BC4A9F574FC6 | entity, slot 0..3 |
| `ENTITY::_GET_RENDERTARGET_HASH_OF_MAP_ENTITY` | 0xC65CB2F2359E5F03 | map-placed (non-script) entity |
| `HUD::_GET_ENTITY_RENDER_TARGET_ID` | 0x05DB53CE80F94EE6 | current surface id on the entity slot |
| `GRAPHICS::_GET_SCRIPT_RENDER_ID_OF_MAP_ENTITY` | 0xA465BA109B2A16B7 | render id for SET_TEXT_RENDER_ID |
| `GRAPHICS::_ALLOCATE_RENDER_TARGET` | 0x1C97BB4B57671734 | (w, h, fmt 28 = RGBA8, bool) → id; 400-slot pool |
| `GRAPHICS::_DEALLOCATE_RENDER_TARGET` | 0xB349B42239365CDF | |
| `GRAPHICS::_UPDATE_RENDER_TARGET_ON_ENTITY` | 0x8322B5196D98C143 | bind a surface to an entity slot |
| `GRAPHICS::_REMOVE_RENDER_TARGET_FROM_ENTITY` | 0x6CEAB8DEDA79634D | |
| `_SET_SCREEN_ENABLED_ON_ENTITY` | 0x86F7B27E53A30C34 | |
| `_SET_SCREEN_ENABLED_ON_MAP_ENTITY` | 0xBF35B4D438C3A2A1 | |
| `_SET_PINNED_MAP_ENTITY_RENDER_TARGETS` | 0x5AABB75840D3E886 | keep a map entity's RT alive |
| `_QUERY_SCREEN_MAP_ENTITY` | 0xE0FCB7D6D18D9593 | |
| `_UPDATE_RENDER_FLAGS_ON_ENTITY` | 0xAE2EBD5AE0226149 | |
| `_SET_ENTITY_RENDER_SETTINGS` | 0x1490BD4CB4A1F498 | |
| `HUD::SET_TEXT_RENDER_ID` | 0xD72A98A81AAF321E | |
| `HUD::GET_DEFAULT_SCRIPT_RENDERTARGET_RENDER_ID` | 0x92C93F43E72CA7D7 | NOOP with a hard-coded return in 1.0.2.1 [3P VISE] |
| `_DRAW_SCRIPT_SPRITE_WITH_UV` / `_DRAW_SPRITE_WITH_UV` / `_DRAW_SPRITE_ARX_WITH_UV` | 0x9F47B86CD5A28148 / 0x8D4DB9B0A2CE7065 / 0x7EA9CE4910A25596 | the only draw calls |
| Bink: `_SET_BINK_MOVIE_FROM_HASH`, `PLAY/STOP/_PAUSE/RELEASE_BINK_MOVIE`, `SET_BINK_MOVIE_TIME/VOLUME/AUDIO_FRONTEND`, `_ATTACH_BINK_MOVIE_TO_ENTITY(_RENDER_TARGET)`, `_UPDATE_BINK_MOVIE_ON_ENTITY/_MAP_ENTITY/_MODEL`, `_SET_ENTITY_BINK_MOVIE_AUDIO`, `DRAW_BINK_MOVIE`, `_GET_BINK_MOVIE_LOAD_STATE` | see rt_natives_full.txt | |

## 3. Which game scripts actually use them [C, new]

I decrypted the **743 compiled script programs** in `pack/story000/story000_script.rpf`. The CTR cipher was ported from vicerpf: `scripts/rpf9ctr.py`. 2 of the 745 entries could not be extracted: `GameModes` (the extractor gave no error text) and `coastguardstealhelis` (Python ran out of memory). Neither was retried.

`scripts/script_natives.py` then decoded every `call_native` instruction, using the opcode table and operand whitening ported from openrage `or-gta6-script`, and mapped handler RVAs to natives with openrage `handlers.tsv`. The decoded RVA totals match openrage's per-native "files" counts. For example, `_ALLOCATE_RENDER_TARGET` has files=1 in handlers.tsv, and the one program here is `Shared`.

| Program | Render-target / screen natives it calls | What it is |
|---|---|---|
| **Shared** (17 MB, the shared library) | `_ALLOCATE_RENDER_TARGET`×2, `_DEALLOCATE_RENDER_TARGET`, `_UPDATE_RENDER_TARGET_ON_ENTITY`, `_SET_SCREEN_ENABLED_ON_ENTITY`×2, `_GET_RENDERTARGET_NUM_OF_MODEL`×8, `_GET_RENDERTARGET_HASH_OF_MODEL`×4, `_GET_ENTITY_RENDER_TARGET_ID`×3, `_REMOVE_RENDER_TARGET_FROM_ENTITY`×4, `_QUERY_SCREEN_MAP_ENTITY`×4, `_UPDATE_RENDER_FLAGS_ON_ENTITY`×6, `_SET_ENTITY_RENDER_SETTINGS`, `SET_TEXT_RENDER_ID`, `_DRAW_SCRIPT_SPRITE_WITH_UV`, and all the Bink natives (`_UPDATE_BINK_MOVIE_ON_ENTITY/ON_MODEL`×5, `_ATTACH_BINK_MOVIE_TO_ENTITY(_RENDER_TARGET)`, `_SET_ENTITY_BINK_MOVIE_AUDIO`×13 …) | The generic "UI app on a prop" and "video on a prop" code. It binds MV_Laptop / MV_ATM / MV_Phone surfaces and TV Bink to entities |
| **Native** | `_GET_RENDERTARGET_NUM_OF_MODEL`, `_GET_RENDERTARGET_HASH_OF_MODEL`, `UIAPPS::_SET_UIAPP_EVENT_HANDLER`, `_UIAPP_GET_HANDLE_BY_HASH` | Engine-side glue |
| **bankheistprepstealsafe** | `_GET_RENDERTARGET_HASH_OF_ENTITY`×4, `_GET_ENTITY_RENDER_TARGET_ID`×4, `SET_TEXT_RENDER_ID`×4, `_DRAW_SCRIPT_SPRITE_WITH_UV`×2, `_DRAW_SPRITE_WITH_UV`×2, `TXD::_REQUEST_TEXTURE_DICTS_ASYNC` | Mission "steal the safe" at Gil's mansion. The text table BAN_SAFE has "Camera Operator" / "Director" / "Sound Operator", so this is probably a film-camera or monitor screen drawn by script [I] |
| **stuntpromoterlaunchparty** | `_GET_RENDERTARGET_HASH_OF_MAP_ENTITY`, `_GET_SCRIPT_RENDER_ID_OF_MAP_ENTITY`, `_SET_SCREEN_ENABLED_ON_MAP_ENTITY`×11, `_SET_PINNED_MAP_ENTITY_RENDER_TARGETS`, `_UPDATE_BINK_MOVIE_ON_MAP_ENTITY`×21, `PLAY_BINK_MOVIE`×15 | Party with video walls: Bink on map-placed screens |
| **multilevelmarketingwarehouse** | `_ATTACH_BINK_MOVIE_TO_ENTITY_RENDER_TARGET`×2, `_UPDATE_BINK_MOVIE_ON_MAP_ENTITY`, `_SET_BINK_MOVIE_FROM_HASH` | Warehouse screens (Bink `design_content_exclusive/csc_mlm_wrhs_bnk2_blcny`) |
| **Discoverables** | `_REMOVE_RENDER_TARGET_FROM_ENTITY` | clean-up after a discoverable's terminal ("discort ig1_terminal_interaction" anim) |
| **circlesofhelldrugtrip**, **#75 (0x1B8BD131)**, **#476 (0x9EDAAB12)** | `GET_DEFAULT_SCRIPT_RENDERTARGET_RENDER_ID` + `SET_TEXT_RENDER_ID` + sprite draws | Full-screen scripted sprites (the default target = screen), not props |
| **partnerconversationvignette** | `_GET_BINK_MOVIE_LOAD_STATE` | |

**No program** calls a render-target native for a desktop PC, CCTV monitor, till, kiosk or server [C]. Those screens are emissive textures unless `Shared` binds them generically. `Shared` is data-driven, so which archetypes it binds needs a runtime query [?].

`airportheistdatahack` (the "hack the computer at the TSS office" mission) calls **no** render-target natives [C]. It uses:
- robbery fixtures (`_GET_ENTITY_FIXTURE_TYPE_COUNT`, `_GET/_SET_FIXTURE_ROBBERY_INFO`)
- entity interaction (`_TASK_ENTITY_INTERACTION`, `_REGISTER_INTERACTION_CALLBACK`, `_SET_ENTITY_INTERACTION_*`)
- scenarios, a camera data dict and UILOG objectives

So the "hack" is an animated interaction, not an on-screen UI [C natives, I conclusion].

## 4. UI-on-prop surfaces [C]

| Movie view | Data provider | Size | Prop |
|---|---|---|---|
| MV_Laptop (`0011eb23c0`) | `UiLaptopApplicationBase._renderTargetId` | 3840x2160 view box | laptops (heist planning) |
| MV_ATM (`0011d48500`) | `UiAtmDataProvider._renderTargetId` | n/a | ATMs (the flow has `RenderTarget` and `ScreenSpace` modes) |
| MV_Phone (`000182_…#mt`) | `UiCellphoneApplicationBase._renderTargetId` | 864x1536 logical; 512x512 RGBA8 surface | the player's phone [C + 3P VISE `phone-3d-apps-1.0.2.1.md`] |
| VIT_* | vehicle instrument data | n/a | vehicle dashboards |

All of them use `uiRenderTargetModelBehavior` with `ClearRenderTargetEveryFrame` [C].

## 5. Bink videos on TVs [C]

- TVs: 22 TV props have a `Screen` node.
- Video: `Shared` holds the generic TV/Bink code, and two activity scripts drive their own walls.
- Movie names are content hashes (e.g. `design_content_exclusive/…`) in `movies.rpf`.
- There is no channel or playlist system beyond `CLEAR_TV_CHANNEL_PLAYLIST` [C].
