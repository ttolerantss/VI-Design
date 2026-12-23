# Photo mode ("Photo Studio")

## Confirmed

### Naming and entry
- **Pause-menu entry.** The entry label `PM_INDX_PHOTOMODE` shows as **"Photo Studio"** (en-US `GLOBAL` text table, `data/lang/american_final/GLOBAL`).
- **Script.** A program named `photomode` exists: `joaat("photomode")` is a program hash in openrage `names-programs.tsv`. It appears as `PHOTOMODE` in OpenVI-CE `story000_script.txt`. Its entry in `story000_script.rpf` is 912 bytes and CTR-encrypted, so it was not disassembled.
- **Exe strings.** `photo_mode`, `photomode` and `photomode_chromaticaberration` appear in openrage `names-text.tsv` (strings list).
- **Natives.** All names below are openrage estimates from handler reads, marked *low* confidence by openrage.
  - `GRAPHICS::_SET_PHOTO_MODE_ACTIVE_THIS_FRAME`: hash `0x21A3A4042A77F3DC`, RVA `0x03C15AD0`. It copies the frame counter into a global. Script `visitcow` calls it right before `FREE_MEMORY_FOR_HIGH_QUALITY_PHOTO` / `BEGIN_TAKE_HIGH_QUALITY_PHOTO`.
  - `CAM::_SET_PHOTO_MODE_FILTER_SETTINGS`: hash `0xE7F3E8D743D569FC`, RVA `0x045070E0`. Signature `(struct*, int)`. It copies a 32-byte struct to `FUN_143224290(DAT_1498c14c8, &s, int)`. The `gamemodes` script's "photo camera" calls it.
  - `CAM::_SET_CAMERA_DOF_SETTINGS`: hash `0x120682EEA28614CE`, RVA `0x04506210`. It takes a struct and passes the vector at +0x10 and the value at +0x20 to camera system `0x149e24e70+0x1B8`. Used by the `gamemodes` photo camera.
  - `GRAPHICS::_GET_VALUE_OF_PHOTO_SETTING`: hash `0x8DF6C5F2C685DE34`, RVA `0x03C0CC30`.

### UI (fwui / RBF layouts, `data/ui/ui_content/photo_mode/…`)
These files were extracted from `data.rpf` and converted with `scripts/rbf2xml.py`. The relevant files are `screens/photo_mode_main`, `photo_mode_app_host`, `controls/photo_mode_unsaved_list_item`, `animations/photo_mode_enter` and `feedback_contexts/photo_mode_menu_feedback`.

- **Movie host.** `MV_PhotoMode_Root` is hosted as a `generic_movie`.
- **Event channel `PHOTOMODE`.** Messages: `back`, `toggle_ui`, `restore_default`, `move`, `angle`, zoom, `delete_light`, `WARP_LIGHT`, `RESET_CAMERA`, `take_screenshot`, and `light_camera_toggle` (disabled in layout).
- **Input messages.**
  - `AcceptHold` → take screenshot.
  - `AnalogMove` / `AnalogMoveSecondary` → move / angle.
  - `ItemNavigatePageSecondary` → zoom.
- **Data provider `UiPhotoModeDataProvider`.** Fields: `_uiVisible`, `_gridVisible`, `_aspectRatio`, `_menuTabs`, `_menuList`, `_headerText`, `_footerText`, `_toolTipText`, `_listFocusIndex`, plus prompt-visibility flags.
- **Aspect ratios.** 16:9, 1.85:1, 2:1, 2.35:1, 4:3, 1:1, 4:5, 9:16.
- **List item types.** `preset_save`, `slider`, `stepper`, `button_toggle`, `slider_color_picker`, `value`. There is also an "unsaved" list item, which implies saved presets.
- **Sound set.** `PHOTO_MODE_MENU_SOUNDSET`.

### Text labels (en-US `GLOBAL`)
Labels were resolved by joaat. Where a name is attached, I hash-confirmed it; the remaining text strings sit near these labels but are unnamed.

| Label | Text |
|---|---|
| `PM_INDX_PHOTOMODE` | Photo Studio |
| `PHOTOMODE_TAB_CAMERA` / `_EFFECTS` / `_LIGHTING` | Camera / Effects / Lighting |
| `PHOTOMODE_FILTER`, `PHOTOMODE_FILTER_INTENSITY` | Filter, Filter Intensity |
| `PHOTOMODE_EXPOSURE`, `_CONTRAST`, `_VIBRANCY`, `_GAMMA`, `_SHADOWS`, `_HIGHLIGHTS` | Exposure, Contrast, Saturation, Gamma, Shadows, Highlights |
| `PHOTOMODE_VIGNETTE`, `_GRAIN`, `_LENS_FLARE`, `_BLOOM`, `_SHARPNESS` | Vignette, Grain, Lens Flare, Bloom, Sharpness |
| `PHOTOMODE_WARP_LIGHT` | Snap to Camera |
| `PHOTOMODE_RESET_CAMERA` | Reset Camera |
| `IB_TAKESCREENSHOT` | Save Photo |
| `IB_HIDE_UI`, `IB_RESTOREDEFAULT`, `IB_DELETELIGHT`, `IB_BACK` | Hide UI, Restore Default, Delete Light, Back |
| `IB_FREE_CAM` | Free Camera |
| (unnamed) | Depth of Field, Focus Distance, Aperture, Field of View, Camera Pitch, Roll, Aspect Ratio, Preset, Chromatic Aberration, Tint, Intensity, Light ~1~, Light On/Off, Lighting, Focus |

### Effects (timecycle modifiers, `common.rpf` `TC_mods_APFX.xml`, group `animpostfx`)
The full parameter dump is in `work/work/tc_photomode.txt`.
- **Min/Max slider pairs.** Each slider interpolates between two modifiers:
  - `PhotoMode_BloomMin/Max`: `postfx_intensity_bloom` 0 → 1.
  - `PhotoMode_ExposureMin/Max`: `postfx_color_grading_alt_global_gain_a` 0 → 2.
  - `PhotoMode_LensFlaresMin/Max`: 0 → 0.1.
  - `PhotoMode_ColorTempMin/Max`: `postfx_white_balance_dst_color_temp`, max 8000.
  - Also `ColorTint`, `Vibrancy` and `Gamma` Min/Max pairs, and `ShadowsBright/Dark` and `HighlightsBright/Dark`.
- **One-shot modifiers.**
  - `PhotoMode_ChromaticAberration`: coeff −0.1, coeff2 −0.05.
  - `PhotoMode_TransformMirrorX`: `postfx_uv_transform_flip_x` 1. The menu has a mirror label (`MENU_MIRROR` "Mirror").
- **Filters.** `PhotoMode_FilterSpecial05`–`10`, each with a `_Dark` variant. Example: 06 uses `lens_dist_coeff` 0.75. Filters 01–04 were not found under that name.
- **Lights.** `data/lighting/photomodelightpresets` is a PSIN in `data.rpf`. Its entry is encrypted and not decoded.

## Inferred
- Photo mode is engine-driven, with a small script wrapper. The UI talks to C++ through `UiPhotoModeDataProvider` and the `PHOTOMODE` event channel. Sliders lerp a Min/Max modifier pair, which fits the `animpostfx` group's per-slot strength natives (`_SET_ANIMPOSTFX_STACKHASH_SLOT_STRENGTH`).
- **For the editor:** an editor can reproduce every Photo Studio effect by blending the same `PhotoMode_*` modifiers with `SET_TIMECYCLE_MODIFIER(_STRENGTH)` or the animpostfx stack natives, or with VISE's `_SET_TIMECYCLE_VAR_OVERRIDE` (see `keiranross/nofilter`). Doing it this way gives a look that matches the game's own.
- The photo-mode free camera is a scripted or "custom" camera. `script_custom_camera.psin` in `cam_core` is the likely metadata.

## Unknown
- How the free-cam range limit is enforced and its value. GTA V used ~16 m (the `PM_RANGE` "Range" label exists, but it belongs to the pause menu).
- The RVA of the photo-mode camera class.
- The full list of filter names and which `FilterSpecial` modifiers belong to which name.
- The contents of the lighting presets.
