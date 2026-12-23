# Platform notes: VODKA / larpcity and VISE

What each platform makes easy or hard for a recorder/editor mod. Sources: VISE `docs/abi.md`, `docs/hooks.md`, `include/vise.h` and `docs/re-deep/cam-hud-streaming-1.0.2.1.md`; vicehook SDK headers; larp-based mods (`Villain-GH/victory-mods`, `0xAuro/NativeFirstPerson`); and `PEVsufferer/ViceCam` and `crxhvrd/simplecameraVI`, which run on both. I did not find a public VODKA/larpcity API document, so the larp notes come from mod source.

## VODKA / larpcity ("larp")
- **What it is.** The Windows-compatibility/translation layer that runs the Xbox exe on PC, written in Rust (`larp-loader`, `larp-hle`, `larp-gpu` crates). It owns the D3D12 → host graphics path: replacement shaders, a host view heap, and vkd3d-proton on Linux.
- **What mods get.**
  - `larp_loader::callhook` gives call-site hooks with register access (`Regs`). NativeFirstPerson uses it to rewrite FOV at the final camera hand-off call (`0xC6CB20`).
  - `larp-gpu` overlays draw with per-pixel alpha over the frame (the speedometer). This is the natural place for a capture tap, because larp sees every present.
  - Built-in first person (`LARP_FIRST_PERSON`, the VODKA F7 toggle).
  - ASI/plugin loading, so vicehook/VISE plugins run inside it.
- **Hard parts.**
  - Patches are tied to larp commits and builds (NativeFirstPerson pins larp `55d0a172`).
  - Changes to the GPU path are larp-internal Rust patches (`git am` workflow), not a plugin ABI.
  - No documented stable API for frame readback.
  - On Linux/Proton the D3D12 calls are vkd3d-translated, so DXGI-level hooks may behave differently.

## VISE (VI Script Extender)
- **Natives.** `invoke_native(hash, ctx)` with 16 args and 4 returns, in 8-byte script cells. It is callable only on the script tick (`register_tick`). Natives are verified for 1.0.2.1 (`natives-verified-1.0.2.1.md`). VISE adds custom natives such as `VISE::_SET_TIMECYCLE_VAR_OVERRIDE` (used by `nofilter`), which is ideal for per-variable editor filters.
- **Engine hooks.** `register_hook` (ABI 1.6) detours game functions by RVA plus expected prologue bytes. This covers the camera update and director functions, for example the `camSetParamsCore` `0x0322AE00` and director getters from the VISE camera doc.
- **Overlay.** `register_hud` (ABI 1.4+) gives a per-frame 2D draw table:
  - rects, gradients and clip rects
  - Segoe UI text with weights
  - RGBA canvases/sprites (ABI 1.10)
  - `register_ui` for ImGui windows
  - pause-menu entries with icons (ABI 1.5/1.9; NativeFirstPerson puts its FOV slider there)
  - These are good enough for a timeline UI, but the timeline will look like VISE, not the game. The fwui/RBF game UI bridge (`game-ui-framework.md`, `game-ui-native-bridge.md`) is the path to a native look.
- **Other.** Luau scripting (`vise-luau`) for quick tools, events between plugins, keyboard events, fibers.
- **Missing.** No frame-capture or backbuffer-readback API and no audio-capture API in the ABI. ViceCam and SimpleCamera VI therefore bring their own capture path:
  - ViceCam hooks `IDXGISwapChain::Present` and `ID3D12CommandQueue::ExecuteCommandLists`.
  - SimpleCamera uses a ReShade add-on over a shared-memory channel.

## vicehook (ACDevkit/Kerosene SDK, 0x000NULL/vicehook)
- A ScriptHookV-style `nativecaller.h` / `natives.h` with a mods folder. SimpleCamera VI ships a build for it. It has the same native reach as VISE but no hook/overlay ABI.

## Recommendations for the recorder/editor
| Need | Use |
|---|---|
| Per-frame camera/entity sampling | VISE `register_tick` + `invoke_native` (`GET_FINAL_RENDERED_CAM_*`, `GET_ENTITY_*`) |
| Driving the playback camera | `CREATE_CAMERA` / `SET_CAM_PARAMS` / `RENDER_SCRIPT_CAMS` / DoF natives through VISE. For FOV outside [1,130] or tile-packed positions, see the VISE camera doc. |
| Filters | `SET_TIMECYCLE_MODIFIER(_STRENGTH)` with `PhotoMode_*` / `Cheat_Code_*`, or VISE `_SET_TIMECYCLE_VAR_OVERRIDE` |
| Slow-mo / freeze | `SET_TIME_SCALE` (it floors at about 1%, per SimpleCamera), `SET_GAME_PAUSED`, `_SET_WEATHER_TIME_SCALE` |
| Frame capture / export | Your own D3D12 Present hook (the ViceCam pattern) or a ReShade add-on (the SimpleCamera `SCFX` channel). Offline "render to images" with slow time scale gives a fixed frame rate. Real-time capture → hardware encoder (NVENC/AMF via Media Foundation) is possible from a Present hook but untested here. Under larp, a larp-gpu capture tap would be the most robust. |
| Editor UI | VISE `register_hud` / canvas now; fwui RBF layouts for a native look later |
| Input | VISE keyboard events plus your own XInput/raw-input suppression (the ViceCam pattern). VISE has no pad-blocking API. |
| Audio | No platform support. Capture via WASAPI loopback of the game process, or skip it. |
