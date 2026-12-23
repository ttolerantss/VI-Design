# Rockstar Editor feature gap analysis

**Key.** **Game** = what 1.0.2.1 provides (evidence in the linked docs). **Build** = what the mod must supply. **Platform** = VISE (V), larp (L), own D3D12/ReShade hook (D). Difficulty runs from 1 (easy) to 5 (very hard).

## The core architectural decision
GTA V's editor replays an engine-level recording of entities, physics, audio and effects. **GTA VI has no such recorder** (see [replay-remnants.md](replay-remnants.md)). There are two realistic designs:

- **A. Live-camera recording (recommended first).**
  1. While the player plays, capture frames to video in real time. Optionally record the camera path and entity transforms at the same time.
  2. The "editor" then edits *video*: trim, speed, filters re-applied in post, transitions, audio.
  3. Camera re-framing after the fact is impossible in this design.
- **B. Re-staged replay (Rockstar-Editor-like, partial).**
  1. Record the transforms of the player, vehicles and selected peds every tick (SimpleCamera already does this for vehicles: "Vehicle Clips").
  2. Replay them by driving entities (Exact = teleport each frame; Physics = velocity) while a free or keyframed camera films.
  3. Render offline with "Render to Images".
  4. Limits: no recorded animations or ragdoll, no recorded explosions, particles or other peds' AI. These would need per-ped anim state capture (`GET_ENTITY_ANIM_CURRENT_TIME` and similar) and are very hard.

## Feature table
| Rockstar Editor feature | Game provides | Build | Platform | Diff. |
|---|---|---|---|---|
| Start/stop recording (hotkey) | Nothing (no `REPLAY_*` natives) | Input binding; recorder state | V keyboard events; D input hooks | 1 |
| Buffer ("last 30 s") recording | Nothing | Ring buffer of encoded frames (A) or transform samples (B) | D (GPU readback + encoder) | 4 |
| Clip library / save | Gallery stores photos only; the Bink playbar exists in the gallery UI | Own clip files (MP4 for A, JSON + samples for B); library UI | V HUD/canvas; native look via fwui RBF | 2–4 |
| Thumbnails | `BEGIN_TAKE_HIGH_QUALITY_PHOTO` / `SAVE_HIGH_QUALITY_PHOTO` save to the gallery | Grab one frame from capture | D | 2 |
| Timeline: trim, split, markers | Nothing | Timeline model (SimpleCamera `sequence.cpp`: keyframes, distribute/scale/bake) | V | 3 |
| Free camera (6-DoF, range limit) | Script cams: `CREATE_CAMERA`, `SET_CAM_PARAMS`, `RENDER_SCRIPT_CAMS`; photo mode has a free cam ("Free Camera" `IB_FREE_CAM`) | Fly controller (SimpleCamera / ViceCam) | V | 2 |
| Preset cameras (target, chase, orbit) | `ATTACH_CAM_TO_ENTITY`, `POINT_CAM_AT_ENTITY`; metadata cams via `CREATE_CAMERA(hash)` + `_LOAD_CAMERA_DATA_DICT` (cinematic/vehicle cams in `cam_core` / `cam_generic`) | Preset menu | V | 2 |
| Camera keyframes & interpolation (smooth/linear, ease) | Nothing native (GTA V had `SET_CAM_ACTIVE_WITH_INTERP`; VI has `_STOP_RENDERING_SCRIPT_CAMS_USING_BLEND` and catch-up natives) | Hermite/Catmull-Rom position + slerp rotation + eases (port SimpleCamera) | V | 2 |
| FOV / zoom | `SET_CAM_FOV` (clamped 1–130°, VISE doc) | UI | V | 1 |
| Depth of field (focus distance, aperture, auto-focus) | `_SET_CAM_FOCUS_DISTANCE`, `_SET_CUSTOM_CAM_DOF_PARAMS(cam, struct*)`, `_CLEAR_CAM_DOF_PARAMS`, openrage `_SET_CAMERA_DOF_SETTINGS`; photo mode has DoF/Aperture/Focus Distance | Decode the DoF struct layout (VISE doc / script call sites); or IGCS DoF via ReShade | V / D | 3 |
| Camera shake | `SHAKE_CAM`-family / `SHAKE_CINEMATIC_CAM`; `core_cameras_shakes`; VISE hashes `HAND_SHAKE 0xEC6AA82D`, `DRUNK_SHAKE 0x38208C89` | UI | V | 1 |
| Filters / effects | `PhotoMode_*` Min/Max modifiers; `PhotoMode_FilterSpecial05–10`; 16 cheat filters (`Cheat_Code_*`, `CheatCODE_*`: Golden Hour, Videotape, Fisheye, Pixel Art, Faded Glory…); `Equipment_*Lens`; animpostfx stack natives; VISE `_SET_TIMECYCLE_VAR_OVERRIDE` | Filter track keyed on the timeline. In design A, filters must be applied *during* capture or re-done in post. | V | 2 |
| Saturation, contrast, vignette, grain… | Photo-mode modifiers / timecycle vars | Sliders | V | 2 |
| Letterbox / aspect ratio | Photo mode supports 8 ratios (UI-side framing); cheat filters 01/10 change aspect | Draw bars or crop during export | V HUD / D | 1 |
| Playback speed / slow-mo | `SET_TIME_SCALE` (≥1%), `ACTIVATE_AUDIO_SLOWMO_MODE` | Design A: resample in post. Design B: drive time scale during render | V | 2 |
| Time of day / weather override | Clock/weather natives (used by SimpleCamera) | Per-clip env state | V | 1 |
| Hide HUD / player | `_SET_UI_STATE`, `_SET_SHOW_MINIMAP_OVERRIDE`, `SET_ENTITY_VISIBLE` | — | V | 1 |
| Streaming at a distant camera | `SET_FOCUS_POS_AND_VEL`, `LOAD_SCENE_START_SPHERE`, openrage `_CONFIGURE_FOCUS_FRUSTUM` | Keep focus on the camera | V | 2 |
| Audio: game audio, music, SFX layers | No capture API | WASAPI loopback; music tracks are the user's own | D (OS) | 3 |
| Text / titles | — | Overlay text during export, or a post step | V / D | 2 |
| Transitions (fade) | `_INITIATE_SCREEN_FADE_OUT` / `_REVOKE_SCREEN_FADE_OUT` (VISE doc) | In-game fade, or crossfade in post | V | 2 |
| Export / render video | Nothing (no Bink encoder; Scaleform video encoder stubbed) | Real-time Present capture → Media Foundation H.264/HEVC, or offline image sequence → ffmpeg (SimpleCamera approach) | D / L | 3–4 |
| Entity re-staging (design B) | `SET_ENTITY_COORDS_NO_OFFSET`, velocity, waypoint recordings | Per-frame transform recorder/player (SimpleCamera Vehicle Clips) | V | 3 (vehicles) / 5 (peds) |
| Native-looking editor UI | fwui RBF framework, `PHOTOMODE`/`CELLPHONE` patterns, photo-mode list item types (slider, stepper, toggle, colour picker) | Author new RBF layouts and a data provider, or mimic them in a VISE canvas | V game-ui bridge | 4 |

## Recommended order
1. Free cam + keyframe sequence + filters/DoF. Port SimpleCamera's model to VISE.
2. Offline "render to images" + ffmpeg assembly, for a working export.
3. Real-time capture (Present hook → hardware encoder) and a clip library. Do this inside larp if possible.
4. Vehicle/player transform clips (design B) for re-framing.
5. A native-styled UI built on fwui RBF.
