# Prior art (mods and research touching computers and screens)

All of these were read as source only. No third-party code or binary was run.

| Project | What is relevant | Evidence |
|---|---|---|
| **YeokiNoewChi/larp-bot** (`tracker_hack.luau` ~L3447–3600) | Working entity render-target recipe on the phone (allocate 690x1206 fmt 28 → save `_GET_ENTITY_RENDER_TARGET_ID` → `_UPDATE_RENDER_TARGET_ON_ENTITY` → `SET_TEXT_RENDER_ID` + sprite → restore; re-apply every 0.5 s). Its CCTV feature uses a full-screen scripted camera at robbery-site fixtures ("The game has no 'security camera feed' a script can ask for"). Fixture kinds: 0 = 8 cameras, 2 = 4 counter items. Wall camera 0xF031198594174B3B, ceiling camera 0x0DBB54B0E7CB4895 | [3P] |
| **alladeen321123/app-dock** (`scripts/vodka_apps_hub.luau` L47–126) | The same RT recipe, as a phone "apps hub" | [3P] |
| **dazacode/phone-kit** (`phone_kit_runtime.luau`) | The same RT recipe; NOTICE credits | [3P] |
| **SIEMIPIER/Bank-Heist-Mod** (`bhm.luau`) | Its own prompts at 8 bank security-PC coordinates and server racks; `vise.native.call` with hash/signature strings | [3P] → `data/placements.geojson` |
| **letilav0/VISE** | `docs/ragetools-diff-report.md` (GET_DEFAULT_SCRIPT_RENDERTARGET_RENDER_ID is a NOOP; `_DEALLOCATE_RENDER_TARGET` 0xB349B42239365CDF); `docs/re-shards/hud-ui-camera-1.0.2.1.md` (RT native dispatch RVAs); `docs/re-deep/phone-3d-apps-1.0.2.1.md` (MV_Phone, the 512x512 RGBA8 surface allocated by `shared`, entity table 0xF10/0xF0/0x38 layout, single pictures via 0x029E8E30); `docs/game-ui-framework.md` (no verified open-app API; `_PUSH_UI_NAVIGATION` takes a 20-byte request) | [3P] |
| **0x000NULL/vicehook** | `menu/spawnlist.h` (64-bit model hashes, used for `model_hash64_3p`), `menu/scenariolist.h` (computer/laptop/ATM scenario hashes), `vscode/natives.json` (RT natives) | [3P] |
| **ACDevkit/Kerosene** | `sdk/vicehook/inc/natives.h` declares the RT natives; `docs/menu.json` lists laptop/computer scenarios. Nothing draws onto screens | [3P] |
| **0x000NULL/vicerpf** | Per-entry CTR cipher (`core/src/crypto.rs`, `exe.rs`), ported to `scripts/rpf9ctr.py` | [3P] |
| **openrage (ref source)** | `or-gta6-script` header/opcode table/operand whitening (ported to `scripts/script_natives.py`); `handlers.tsv`; `natives-gta6-merged.json`; CMapData member offsets | [3P] |
| **q8j-dev/gta-6-decompile** | Only engine-level hits: `HAL::PushRenderTarget` (scaleform), `XGCreateTextureComputer`, `fullScreenInteractive`, Bink 3rd-party. No browser/laptop/hack classes | [3P] |
| **PortWatch catalogue** (268 mods) | No mod uses in-world computer screens. "rendertarget" → minepunk-vi (a DX12 hook, not in-game RT); "hack"/"cctv" → larp-bot and Bank-Heist-Mod | [3P] |
| menyoo-dx12, larpcity_larp, skuza_vodka, FruitBowl, iFruit-Store, gta6master-vodka, victory-mods | No computer/RT usage. "Computer" hits in larp/vodka are GPU code (XG, ComputeR…) | [3P] |
| WorldSmith Trainer VI | Not available locally and not cloned. Listed on PortWatch only under "phone app" | [?] |

Earlier research in this repo:
- `docs/ui-design-system/other-surfaces.md`: MV_Laptop, MV_ATM, MV_ArcadeGame, the read overlay
- `docs/ui-design-system/modding-native-ui.md`: render-target natives, VFS routes
- `docs/map/`: coordinates and interior names
- `docs/helicam/platform-sixm.md`: SixM capability matrix
