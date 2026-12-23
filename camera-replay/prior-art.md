# Prior art (GTA VI mods)

I read these repos' source only and did not run anything. All of them target VODKA/larp, VISE or vicehook on 1.0.2.1.

| Repo | What it does | Takeaways for the recorder/editor |
|---|---|---|
| **crxhvrd/simplecameraVI** (port of crxhvrd/simplecamera for GTA V) | Free cam (roll, FOV, drone physics, shake, follow); **Camera Sequence** keyframe timeline; **Vehicle Clips** that record a driven car's path and replay it (Physics / Exact / Exact+collision); phone-as-camera via WebXR; **Render to Images**; IGCS DoF; world freeze, slow-mo, time and weather | The closest thing to a Rockstar Editor camera workflow. `src/sequence.cpp`: pose keyframes with ease types (linear/in/out/in-out), quaternion **slerp** for rotation, a time-aware cubic **Hermite** position spline (Catmull-Rom kept for reference), closed loops, distribute/scale/bake, and JSON sequences. `src/render.cpp`: slow time scale (min 1%) plus a shared-memory `FxCaptureBlock` ('SCFX', mapping `Local\SimpleCameraFxCapture`) that a ReShade add-on answers by writing PNG/JPEG. Motion blur comes from averaged sub-frames. Natives used: `CREATE_CAMERA`, `SET_CAM_COORD/ROT/FOV`, `RENDER_SCRIPT_CAMS`, `ATTACH_CAM_TO_ENTITY`, `SET_TIME_SCALE`, `SET_GAME_PAUSED`, `SET_FOCUS_POS_AND_VEL`, `GET_FINAL_RENDERED_CAM_*`. **Use this as the design baseline.** |
| **bwcon/vice-mission-replay** | Replays story missions from a chosen part | It uses **no** engine replay system. It backs up saves, clears mission-complete flags or jumps story flow (`flow_read.h`, `flow_rules.h`) and re-dates the autosave. This confirms there is no native replay. |
| **0xAuro/NativeFirstPerson** | Native first person, FOV 70–120 set from a VISE pause-menu slider | larp hook RVAs for directors, view state and FOV publish (see [first-person.md](first-person.md)). Its `vise.rs` draws the game's selected-row gradient in VISE, a useful UI-matching reference. |
| **PEVsufferer/ViceCam** | DX12 free cam with waypoints and tours | VISE backend or standalone with its own native table and `scrThread_interp` hook. Hooks Present/ResizeBuffers/ExecuteCommandLists and input APIs, with a render-thread → script-thread mailbox. A template for a capture plus editor-UI plugin. |
| **kzolka/GalleryExporter** | Exports phone-gallery photos to JPEG | Photo storage is `%APPDATA%\<runner>\data\7952987A\storage\`, with an embedded JPEG (SOI…EOI). |
| **keiranross/nofilter** (Luau) | Removes the default vignette and colour filter | Holds timecycle vars each frame with `VISE::_SET_TIMECYCLE_VAR_OVERRIDE`. This is the mechanism for editor filter tracks. |
| **Villain-GH/victory-mods** | larp patches: first person, driving cam, speedometer | larp-internal hooks (`larp_loader::first_person`, `drivecam`, `larp-gpu` overlay). Patch 0005 notes the phone-at-face DoF pull to about 12 cm. |
| **reqlay/fp-drivecam** | First-person driving cam (Rust) | Same family as NativeFirstPerson (`hook.rs`, `fov.rs`, `physics.rs`). |
| **Dev-gu/Riptide** | Trainer with collision free cam | Cloned but not reviewed in depth. |
| **letilav0/VISE** docs | Host ABI; camera/HUD/streaming RE doc | Camera pool, director getters, FOV clamp, camera frame layout, 42 camera natives with RVAs. |
| **jokinclown1/gta6-vr-mod**, **joeplenty/menyoo-dx12** | VR (depth/present hooks); spooner/free cam | Clone attempted but did not finish in time. Not reviewed. |

Not available or not reviewed: `modpapi/scripthook-vi` (repo not found), `HexAbyss/vice-patch`, `dedmuus/VISE-Tobii`, `TheImZguy/IMZMapEditor`, `Raxu14/palmline`, `vilaherba-design/gta6-vr`, `liam-mcelhaney122/gta6-modding-sdk`, `Audacity6L/Audacity-6-Modloader`.
