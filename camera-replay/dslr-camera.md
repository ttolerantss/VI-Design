# DSLR camera item

## Confirmed (thin)
- **Audio bank `dslr_camera.awc`.** Found by name in the OpenVI-CE archive name lists.
- **Viewfinder modifiers.** `CamViewfinderClarity` and `CamViewfinderClarity_Dark` are timecycle modifiers in `common.rpf`. They apply an exposure tweak and `desaturation 1.1`. They are probably applied while looking through a camera viewfinder.
- **Equipment lens modifiers.** `Equipment_BugCamLens`, `Equipment_CCTVLens` and `Equipment_DroneLens` look like lens looks for other camera-like gadgets. They are worth reusing as editor filters.
- **Lens models.** `data/camera/cam_core/default_lens_models` is a 1,936-byte PSIN, so the camera system has lens models (probably focal length/sensor/DoF). Not decoded.
- **Focus natives.**
  - `CAMERA::_SET_CAM_FOCUS_DISTANCE` (`0xE48A98CDEE0CD449`, RVA `0x03CD65F0`).
  - `_SET_CUSTOM_CAM_DOF_PARAMS` (`0x0B0E404D1B486BA1`, RVA `0x03CD6B10`). It takes `(cam, struct*)` and copies `{int, floats, bytes}` into a camera command.
  - `_CLEAR_CAM_DOF_PARAMS` (`0x2CF00221E03938D8`).
- **Prop.** `prop_am_camera_shoulderrig_01a` (a shoulder-rig video camera) is in NotHGM `game-files`.
- **Social-feed text.** The `SNAPMATIC` text table includes lines such as "you're gonna want a 300mm lens MINIMUM". This is flavour text and is not evidence of a mechanic.

## Inferred
- The DSLR is probably an inventory item whose aim mode reuses the phone-camera or photo pipeline with a different lens model and the viewfinder modifier. I found no DSLR-specific UI layout under that name. It may share `app_camera` or use an item-interaction layout.

## Unknown
- The item name and hash, the script name, and the zoom range or focal lengths.
- Whether DSLR photos go to the same gallery.

**Next step:** decode `default_lens_models.psin` with a vicerpf-style PSO decoder and the NotHGM/openrage dictionaries, and search `iteminteraction*` names for `dslr`/`camera`.
