# Cinematic camera

## Confirmed
- **Player-facing mode.** These are en-US `GLOBAL` strings:
  - "Hold `~INPUT_REVEAL_HUD~` and press `~INPUT_CINEMATIC_CAM~` to enter Cinematic Camera."
  - "Hold `~INPUT_CINEMATIC_CAM_EXIT~` to exit cinematic camera."
  - Other labels: "Cinematic", "Cinematic Shooting", "Cameraman".
  - Look inputs `INPUT_CINEMATIC_CAM_LR` / `_UD` are in openrage `names-text`. `INPUT_STUNT_JUMP_CANCEL_CINEMATIC_CAMERA` and `INPUT_FOCUS_CAM` ("Hold … to look at the target") also appear.
- **Metadata (PSIN, `data.rpf` → `data/camera/cam_core.rpf`).** All are extracted; none are decoded.
  - `core_cinematic_director` (57 KB)
  - `core_cameras_cinematic` (41 KB)
  - `core_directors` (7 KB)
  - `core_cameras_shakes` (59 KB)
  - `core_camera_manager`
  - `core_conflict_matrix`
  - `core_gameplay_manager` (36 KB)
  - `core_module_data`
  - `core_side_select`
  - `default_hint_cam`
  - `script_custom_camera` (19 KB)
  - `switch_cameras`
  - `core_cameras_helpers`
  - `core_cameras_fishing_shakes`
  - `default_lens_models`
  - Per-vehicle cameras in `cam_generic.rpf` (181 entries, e.g. `vehicles/cars/sports`, `vehicles/aircrafts/heli_rear`). Location cameras in `cam_locations.rpf` (155 entries). Free-roam cameras in `cam_freeroam.rpf`.
  - The exe string `core_cameras_cinematic` sits in a function placed in `camera/camera_14416ca40.c` by gta-6-decompile.
- **Director singleton.** Per VISE `docs/re-deep/cam-hud-streaming-1.0.2.1.md`:
  - getter `camCinematicDirector` `0x04E76200`
  - `camGameplayDirector` `0x05073C10`
  - `camScriptDirector` `0x04EE7630`
- **Natives.**
  - Shipped names (RVA in brackets):
    - `IS_CINEMATIC_CAM_RENDERING` (`0x03CD3D20`)
    - `IS_CINEMATIC_IDLE_CAM_RENDERING` (`0x03CD3DC0`)
    - `IS_CINEMATIC_CAM_SHAKING`
    - `SHAKE_CINEMATIC_CAM`
    - `STOP_CINEMATIC_CAM_SHAKING`
    - `SET_CINEMATIC_CAM_SHAKE_AMPLITUDE`
    - `DISABLE_CINEMATIC_SLOW_MO_THIS_UPDATE`
    - `IS_CINEMATIC_FIRST_PERSON_VEHICLE_INTERIOR_CAM_RENDERING`
  - openrage labels:
    - `_TRIGGER_CINEMATIC_CAM_EXIT` (`0x2C3F3E766539A5C9`). It calls vfunc `+0x48` of singleton `0x144e76200`.
    - `_FORCE_CINEMATIC_CAM_THIS_UPDATE` (`0xD505EC79F6B13A40`). It sets `+0x3f6 |= 0x40` on camera manager `0x1498c1478` (130 call sites).
- **Slow motion and time.**
  - `SET_TIME_SCALE` (`0xAF7AB7A9697D509F`, RVA `0x03E91720`), `_GET_SCRIPT_TIME_SCALE`, `_RESET_TIME_SCALE_EFFECTS`.
  - `ACTIVATE/DEACTIVATE_AUDIO_SLOWMO_MODE`.
  - openrage label `_SET_WEATHER_TIME_SCALE` (`0x4D39395F74FBE457`), which scales the weather/environment delta.
  - `common.rpf` `data/pedtimewarpsettings.meta` (extracted).
  - Timecycle modifiers `ArcadeShooter_SlowMo(_Dark)`.
- **Exposure.** `SPOTMETER_cinematicCam`, `POSTFX_CinematicExposureSettings(2|Height)`, `CinematicExposureTest_*`.
- **Motion blur config.** `visualsettings.dat`:
  - `cam.followped.blur.*` (zoom/damage/falling/beta, cap 0.3)
  - `cam.aimweapon.blur.*`
  - `cam.followvehicle.*`
  - Natives: `SET_CAM_MOTION_BLUR_STRENGTH`, `ALLOW_MOTION_BLUR_DECAY`, `SET_GAMEPLAY_CAM_MAX_MOTION_BLUR_STRENGTH_THIS_UPDATE`, `_RESET_GAMEPLAY_CAM_MOTION_BLUR_SCALE`.

## Inferred
- GTA VI's cinematic camera is a player-toggled director mode, like GTA V's (hold to exit). Its shot selection is data-driven by `core_cinematic_director` / `core_cameras_cinematic`.
- **For the editor:** the cinematic director is a "free" source of automatic camera angles. An editor could set up its own shot grammar using the *same* camera metadata: `_LOAD_CAMERA_DATA_DICT` + `CREATE_CAMERA(hash)` builds a camera from a metadata hash (VISE: `CREATE_CAMERA` takes a u32 joaat; `DEFAULT_ANIMATED_CAMERA` is `0x397ED48C`).

## Unknown
- The camera class names and parameters inside the PSINs. Member names are hashes; they need a PSO decoder and a dictionary.
- Whether the cinematic director exposes a "shot list" API that could be driven for automatic editing.
