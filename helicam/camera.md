# Camera: DW-Helicam gimbal camera → GTA VI

## What the V script does (spec)
`client/camera.lua`:
1. `cam = CreateCam("DEFAULT_SCRIPTED_CAMERA", true)`, then `RenderScriptCams(true, false, 0, true, true)` and `SetCamAffectsAiming(cam, false)`.
2. A render thread runs every frame, guarded by a generation counter so stale threads exit:
   - **Position:** `GetOffsetFromEntityInWorldCoords(heli, camOffset)`. The per-model `camOffset` in config is e.g. (0, 3.8, −0.6).
   - **Rotation:** the gimbal state is heading and pitch in degrees, with world-stabilised yaw (bank compensation). Mouse deltas come from `GetDisabledControlNormal(0, 1/2)` × sensitivity × (fov / 50). The rotation is smoothed with `Util.lerpAngle` (factor 0.18) and pitch is clamped to [−89, +20].
   - **Locks:**
     - *Entity lock:* heading and pitch are computed with `atan2` toward the entity's coords plus an offset.
     - *World lock:* the same toward a fixed point.
   - `SetCamCoord`, then `SetCamRot(pitch, 0, heading, 2)` and `SetCamFov(fov)`.
   - **FOV:** smooth zoom between 50° and 0.5°, plus presets of 30 / 10 / 2.7 / 0.5°.
3. **Close:** `RenderScriptCams(false…)`, then `DestroyCam`.

The maths (gimbal, smoothing, locks, FOV curve, generation counter) is engine-independent and carries over unchanged. Only the native layer changes.

## VI native map
| V call | VI native | Hash | VI signature / quirk | Tag |
|---|---|---|---|---|
| `CreateCam("DEFAULT_SCRIPTED_CAMERA", true)` | `CREATE_CAMERA` | `0x15B993B9A8320786` | `(u32 camHash, BOOL active) -> i32`. **Takes joaat32 of the camera *type*, not a string.** Use `joaat("DEFAULT_SCRIPTED_CAMERA")`. ItsMK1/florinida-fr does exactly this. | [3P VISE natives-verified; openrage; florinida] |
| (alt) | `CREATE_CAMERA_WITH_PARAMS` | `0xD81D29F467466460` | `(u32 hash, v3 pos, v3 rot, f32 fov, BOOL active, i32 rotOrder) -> i32` | [3P VISE] |
| `SetCamCoord` | `SET_CAM_COORD` | `0x611B6219061182BE` | `(i32 cam, v3 pos, BOOL)`. **New trailing BOOL** ("dirty/immediate"; pass true). | [3P VISE ABI change] |
| `SetCamRot(p, 0, h, 2)` | `SET_CAM_ROT` | `0xF52878E69C20597E` | `(i32 cam, v3 rot, i32 order, BOOL)`. **Radians**, rot order 2 = YXZ as in V, **new trailing BOOL**. | [3P VISE] |
| `SetCamFov` | `SET_CAM_FOV` | `0x77262BD6D89991A6` | `(i32, f32 degrees)`. VISE clamps its helper to [1, 130]. | [3P VISE] |
| `SetCamActive` | `SET_CAM_ACTIVE` | `0x9EC7FF3778D6A435` | `(i32, BOOL)` | [3P VISE] |
| `RenderScriptCams` | `RENDER_SCRIPT_CAMS` | `0x1B6BD1B0CCD7EE98` | `(BOOL render, BOOL ease, i32 ms, BOOL, BOOL, i32)`, 6 args as in V | [3P VISE] |
| `DestroyCam` | `DESTROY_CAM` | `0x2802AEBAB1981F49` | `(i32, BOOL)` | [3P VISE] |
| `SetCamAffectsAiming` | none found | n/a | Not needed: in a heli the player isn't aiming. **Workaround:** block the aim/attack controls while open (see controls). | sweep: 0 hits |
| `GetOffsetFromEntityInWorldCoords` | `GET_OFFSET_FROM_ENTITY_IN_WORLD_COORDS` | `0x4F1ED7B7E7660CD7` | Entity is 16 bytes, returns v3 | [3P openrage] |
| (better) | `ATTACH_CAM_TO_ENTITY` | `0x904F5A6D023F2080` | `(i32 cam, Entity16, v3 offset, BOOL relative)`. Lets the engine keep the camera glued to the heli, which removes one frame of lag. The rotation is still set each frame. | [3P VISE] |
| (lock helper) | `POINT_CAM_AT_ENTITY` / `POINT_CAM_AT_COORD` | `0xF8B2C59E03D79819` / `0xE3C5BF3D6B74C6CB` | Engine-side look-at. It loses the smoothing curve, so prefer the script's own atan maths. | [3P VISE] |
| reading back | `GET_FINAL_RENDERED_CAM_COORD` / `_ROT` / `_FOV` | `0x13D4BE90ACAD1FDA` / `0x7A22D9359FD97A42` / `0xE1AF7095FB508868` | ROT is in radians; larp tested it live: "x pitch, z heading; forward = (−sin z, cos z)" | [3P FasterMP TESTED.md] |
| `GetEntityHeading` | `GET_ENTITY_HEADING` | `0x91D0AAF83DCF226A` | **Radians.** 0 = north, counter-clockwise. | [3P VISE, larp] |

### Unit conversion rule
Keep the V script's internal state in **degrees**, because the HTML overlay, compass and telemetry all expect degrees. Convert at the native boundary only:
- `SET_CAM_ROT(cam, {rad(pitch), 0, rad(heading)}, 2, true)`
- `heading_deg = deg(GET_ENTITY_HEADING(e))`

Both games use the same heading convention: 0 = north, counter-clockwise. The V `dirToHeadingPitch` / `headingPitchToDir` in `util.lua` therefore stay valid. In V, forward = (−sin h, cos h), and larp's note confirms the same formula for VI.

### FOV floor [?]
The V presets go down to **0.5°** (UNFOV) and 2.7° (NFOV). VISE's helper clamps FOV to ≥ 1°. Whether the engine itself accepts values below 1° is **untested**.
- **Plan:** try 0.5 in game.
- **Fallback:** clamp at 1.0°, and show the "digital zoom" in the overlay. Optionally add `_SET_CUSTOM_CAM_DOF_PARAMS` 0x0B0E404D1B486BA1 for focus blur.

## The game's own heli/drone cameras (reference, not reused)
- `data/camera/cam_generic/vehicles/aircrafts/heli_rear` and `generic` camera metadata exist [C, archive listing]. These are chase cams, not a turret camera.
- `vehicle_weapon_searchlight` has `CameraFov 35` [3P DurtyFree], which hints at a searchlight aim camera like GTA V's Polmav or Buzzard passenger seat [I].
- `valkyrie_nose_cam` fragment [3P DurtyFree]: a modelled nose turret camera.
- Drone gameplay exists: drone races (`_STAT_DRONE_RACE_RESULT`), the `Equipment_DroneLens` timecycle and `cmn_searchlight_drone_01` [C/3P]. PortWatch mods bwcon/vice-city-fpv and 0x-denzel/LeonidaFPV build drone cams with plain scripted cameras [3P PortWatch].
- No `HELI_CAM` / `heli turret` camera natives were found by name. Keyword HELI over all DBs returned only flight and task natives (search log).
- **Conclusion:** like DW-Helicam on V, build the camera from a scripted camera. Don't hijack a game camera.

## Prior art for VI scripted cameras
| Repo | What to borrow |
|---|---|
| crxhvrd/simplecameraVI | Free cam with the VI rotation and FOV conventions |
| PEVsufferer/ViceCam | Cinematic cam, mouse-look smoothing |
| 0xAuro/NativeFirstPerson | Camera attached to an entity bone at per-frame cost; VISE-compat JSON |
| ItsMK1/florinida-fr | `CREATE_CAMERA(joaat("DEFAULT_SCRIPTED_CAMERA"))` with rot order 2, used in a police mod |

## Platform notes
- **VISE / ViceHook / larp native mod:** the full table above applies.
- **FasterMP resource:** only `camera.set(at, look, fov 5..130, ms)`, a **still** camera that is at most 500 m from its look point; `camera.get()`; and `camera.clear`. To make a moving gimbal you would call `camera.set(at, look, fov, 0)` every frame [3P reference.md]. The "still camera" docs don't say per-frame updates are supported; this is [?]. **FOV is limited to ≥ 5°**, so NFOV (2.7°) and UNFOV (0.5°) can't be done. The "world loads around the player, not the camera" caveat is harmless for a heli camera. A companion native mod removes these limits.
- **sixm.win:** no client camera control.
