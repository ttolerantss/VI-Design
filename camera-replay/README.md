# GTA VI camera systems: research for a recorder and editor mod

**Scope.** This folder documents the camera-related systems in GTA VI so that a mod can add an in-game video recorder and editor that works like the GTA V Rockstar Editor. The modes covered are the phone camera, the DSLR camera, first person, photo mode ("Photo Studio") and the cinematic camera. These notes are research only. A recorder and editor has since been built on them; what it taught us is in [in-game findings](../in-game-findings/README.md).

**Build.** Xbox Series ("Scarlett") build **1.0.2.1**, run on PC through VODKA/larpcity:

- Executable: `game_scarlett_master.exe`
- TimeDateStamp `0x6AF783D4`
- ImageBase `0x140000000`
- SizeOfImage `0xB06D000`

The RVAs quoted in these docs are image-relative for this build. They match the RVAs used by VISE, vicehook, vicerpf, forge9 and larp.

**Evidence policy.** Every document separates three kinds of statement:

- **Confirmed**: tied to a file path, offset, string, hash or RVA that I checked myself or that a cited source verified against the binary.
- **Inferred**: my reasoning from that evidence.
- **Unknown**: could not be determined.

The labels "per <repo>" and "per openrage label" mark third-party claims that I did not re-verify.

## Headline findings

1. **No Rockstar Editor or replay system ships in the 1.0.2.1 retail build.** Confidence: high.
   - No replay, clip, montage or editor strings in the exe.
   - No `REPLAY`/`RECORDING` native namespace.
   - No replay assets in any archive name list.
   - No replay classes in the symbols mined by the gta-6-decompile project.
   - The only "Replay" UI text belongs to *Mission Replay* (`IB_REPLAY`, `Replay Task`).
   - See [replay-remnants.md](replay-remnants.md).
2. **Photo mode is called "Photo Studio" (`PM_INDX_PHOTOMODE`).** It runs on the new fwui/RBF UI framework, driven by an engine-side data provider (`UiPhotoModeDataProvider`).
   - The `photomode` script exists, but its entry is tiny (912 bytes, encrypted).
   - Settings found: camera, effects and lighting tabs; filter and filter intensity; DoF, focus distance and aperture; exposure, contrast, saturation, gamma, shadows and highlights; vignette, grain, lens flare, chromatic aberration and sharpness; 8 aspect ratios; placeable lights; presets.
   - Most of these are timecycle/animpostfx modifiers (`PhotoMode_*`) that a mod can apply itself.
3. **The phone camera is engine task `0x1cd`.** It has a filter list and a lens/pose list, selfie mode, grid, flash/light and a WAiNK "AI scan" collectible mode. Photos are saved through the `*_HIGH_QUALITY_PHOTO` natives into a local gallery. The gallery UI can play **video** through a Bink playbar, but only pre-rendered `.bk2` social videos are known.
4. **Camera metadata is PSIN.** It lives in `data/camera/cam_core.rpf` (`core_cinematic_director`, `core_cameras_cinematic`, `default_lens_models`, `script_custom_camera`, …), plus `cam_generic`, `cam_locations` and `cam_freeroam`.
5. **Usable building blocks exist:**
   - Scripted cameras: `CREATE_CAMERA`, `SET_CAM_PARAMS`, `RENDER_SCRIPT_CAMS`.
   - DoF and motion-blur natives.
   - `SET_TIME_SCALE`.
   - 16 shipped "cheat" screen filters (`Cheat_Code_*`): Videotape, Fisheye, Pixel Art, and others.
   - The `PhotoMode_*` timecycle modifiers.
   - Present/D3D12 hooks from VISE or larp, plus a ReShade capture channel (SimpleCamera VI).
6. **Closest prior art:** `crxhvrd/simplecameraVI`. It provides a free cam, a keyframe timeline with ease/spline/slerp, vehicle path clips, IGCS DoF, and frame-by-frame render-to-images through a ReShade add-on. A recorder/editor mod should build on that model. See [prior-art.md](prior-art.md).

## Documents

| File | Contents |
|---|---|
| [phone-camera.md](phone-camera.md) | Phone camera app, selfie, filters/lenses, gallery, photo save natives, storage |
| [dslr-camera.md](dslr-camera.md) | DSLR item: what little was found, lens models |
| [first-person.md](first-person.md) | First-person camera: natives, larp/NativeFirstPerson RVAs, head-bob, FPS light |
| [photo-mode.md](photo-mode.md) | Photo Studio: UI, events, settings, timecycle modifiers, labels |
| [photo-studio-lights.md](photo-studio-lights.md) | Photo Studio lights, from the decompiled `GameModes` script: call order, arguments, the 6 presets, menu rows, the ViceEditor crash cause and fix |
| [cinematic-camera.md](cinematic-camera.md) | Cinematic director/camera, slow-mo, shake, natives, metadata |
| [replay-remnants.md](replay-remnants.md) | **High priority.** The search for replay/editor code and assets, with method and results |
| [editor-gap-analysis.md](editor-gap-analysis.md) | Each Rockstar Editor feature: what the game gives, what to build, how |
| [platform-notes.md](platform-notes.md) | What VODKA/larpcity and VISE make possible or hard |
| [prior-art.md](prior-art.md) | Existing VI camera/capture/replay mods and what they teach |
| tooling-notes.md | Scripts, formats, offsets, credits |
| `scripts/` | Python scripts (stdlib only, run with `python -I`) |

## Blockers

- Script bytecode entries (`*.zscript`) are CTR-encrypted per entry. My extractor does not decrypt them; vicerpf/openrage can. Because of this, `photomode` and the camera app scripts were not disassembled.
- PSIN member names are 32-bit hashes, and I did not decode PSIN camera metadata to named fields. Decoding them needs a schema-driven decoder (vicerpf `pso.rs`) plus a hash dictionary (NotHGM / openrage vocabulary).
- No disassembler was available (REA needs IDA/Ghidra/Hopper and a setup I was told not to run). RVA-level claims therefore come from VISE, openrage and larp, and are cited.
