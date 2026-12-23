# First-person camera

## Confirmed
- **Natives.** Names come from the native DBs; RVAs are per openrage/vicehook.
  - `IS_FIRST_PERSON_CAMERA_ACTIVE` (`0xE391F2AC5DB3E2CB`, RVA `0x03CD41A0`).
  - `IS_FIRST_PERSON_AIM_CAM_ACTIVE` (`0xB4913DED09CECB3A`).
  - `_IS_IN_FULL_FIRST_PERSON_MODE` (`0x6BA55EF6A2A154F5`).
  - `IS_CINEMATIC_FIRST_PERSON_VEHICLE_INTERIOR_CAM_RENDERING`.
  - openrage label `_FORCE_FIRST_PERSON_CAM_IN_VEHICLE` (`0x3D071693B6654C41`). It sets bit 5 of `+0x3f7` on camera object `0x1498c1478`.
- **Head bob.** `common.rpf` `data/pedheadbobsettings.meta`, class `CPedHeadbobSettingsManager`, holds `OnFootSettings` and `InTransportSettings`. It contains 84 `ConditionalBodyBlendTemplates` with `pCondition`, `Priority` and `BodyBlendTemplateId`, plus `GenreIntensityMap` and `IntensitySettingsMap`.
- **First-person ped light.** `common.rpf` `data/visualsettings.dat` sets `pedFpsLight.*`: intensity 6, radius 16, cone angles 30/45, falloff exponent 128, volume intensity 0.05.
- **Weapon blur.** The same file sets `cam.fpsweapon.blur` 0.001, `cam.fpsweapon.blur.cap` 1 and `cam.fpsweapon.sniperinitime` 300.
- **Spotmeter modifiers.** `SPOTMETER_FPS` and `SPOTMETER_phoneFPS`.
- **Engine hooks (larp → `0xAuro/NativeFirstPerson` `src/hooks.rs`, `src/fov.rs`).** These are RVAs for a larp build. They are consistent with 1.0.2.1 (the VISE gameplay-director getter is `0x05073C10`).
  - Camera globals:
    - gameplay director `0x99FECE8`
    - dominant director `0x98C14E8`
    - directors `0x98C14F4`
    - current camera `0x98C1580`
    - camera class `0x98C1590`
  - Functions and patch sites:
    - `set_view_mode` `0x5711080`
    - `apply_dist_mode` `0x5710FC0`
    - `get_pref_dist` `0x6DE5D0`
    - `update_presets` `0x4224500`
    - view-state pre-toggle call `0x42242BA` → `0x20B9640`
    - camera post-FX start call `0x4238A7D` → `0xB2CB00`
    - first-person prompt allow patch `0x36CA407`
  - FOV publish call: `0xC6CB20`, with FOV at stack frame `+0x50`.
  - View-state object: `0x5073C20`; vtables `0x65B7D70` (view) and `0x65B6020` (gameplay).
  - Gameplay camera fields: FP active `+0xBEC`, switched-to-TP `+0xBF1`, switched-to-FP `+0xBF2`, metadata `+0x270` (FP blink `+0x190`).
  - Camera class hashes: on foot `0xA2E92989`, in vehicle `0x1F13C983`.
  - The larp header comment says the old "camera selector `0x8317A0`" was replaced by `view_state::Update` hooks.
- **Existing mods** (see [prior-art.md](prior-art.md)):
  - VODKA's F7 first-person toggle.
  - `0xAuro/NativeFirstPerson`: native first person, FOV 70–120 set from the pause menu.
  - `reqlay/fp-drivecam`.
  - `Villain-GH/victory-mods` (`first_person.rs`, `phone_focus.rs`, a driving cam).
  - `fxceless/bbc-mods` (a first-person module).
  - `dedmuus/VISE-Tobii`.

## Inferred
- Retail 1.0.2.1 has first-person code paths (gameplay director flags and FP camera classes), but the toggle is gated. Mods unlock it by patching the prompt/view-state path instead of adding a new camera.
- **For a recorder:** "first-person clips" would record the final rendered camera (`GET_FINAL_RENDERED_CAM_COORD/ROT/FOV`, or VISE's `g_finalRenderedCamPos` `0x14A02CF70`). No first-person-specific API is needed.

## Unknown
- The first-person camera metadata names inside `onfoot/camera/player/common.psin` (that PSIN was extracted but not decoded).
- Whether larp build `55d0a172` is byte-identical to this install's exe. NativeFirstPerson byte-checks its sites before patching, which suggests the RVAs are build-specific.
