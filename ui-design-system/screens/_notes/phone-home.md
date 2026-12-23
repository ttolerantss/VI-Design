**Canvas.** Every phone screen is laid out in the 864×1536 `PAN_PhoneContent` of `phone_host` [C]. Where the phone sits on the 3840×2160 screen, and its bezel, come from the 3D phone model and code, not the layouts [?].

**Home screen.**
- **Status bar:** 147 px tall, with the `PHONE_CLOCK_SMALL` clock (Robin Pro Regular 64).
- **Widget card:** at (48,179), 768×236, `WIDGET_BACKGROUND` (#20202C 60%, radius 40).
- **App grid:** a WrapPanel at (96,≈500), 672 px wide, with 32-px spacing, so 4 tiles per row.
- **App tile:** 144×144, made of:
  - a blurred shadow, `APP_ICON_BACKGROUND_BLUR`;
  - a 128-px icon at (8,8);
  - the `APP_TILE_FOCUSED` ring when focused;
  - the name pill `PHONE_APP_NAME_BACKGROUND_RADIUS` (#20202C 60%, radius 48, Robin Pro 44).

**Recreation.** ../recreations/phone-home.html uses the real wallpaper and app-icon textures. The icon order is arbitrary [I]. Since pass 4 it shows the 1:1 canvas on the handset glass, placed on the 3840×2160 screen with a raise/lower demo. The **Flat 1:1 canvas** button shows it untransformed at (2752, 480).

## Phone placement on screen (pass 4)

**Summary.** GTA VI has no 2D phone viewport like GTA V's `SET_MOBILE_PHONE_POSITION` / `SCALE` scheme. The UI canvas is drawn into a render target, and the glass of a 3D handset samples that target. A ped holds the handset through item-interaction clips, and the gameplay camera frames it.
- **What is [C]:** the canvas → render-target → glass chain, and the raise/lower blend times.
- **What is not stored as numbers:** where the glass lands on screen. That needs the clip bone tracks and the camera metadata, both still undecoded. The pose below is an estimate.

### 1. Natives and scripts [C]

| Fact | Evidence | Tag |
|---|---|---|
| No `SET/GET_MOBILE_PHONE_POSITION/ROTATION/SCALE`, `MOVE_FINGER` or `PHONE_LERP` native exists | 0 hits in openrage merged, OnlyMoisties and NotHGM (search log below) | C |
| The phone natives that remain are state/task calls: `_CREATE_MOBILE_PHONE_FOR_PED` (274 calls in 91 programs), `_DESTROY_` 284/88, `_GET_..._STATE_` 265/109, `_SET_..._STATE_` 95/41, `_CREATE_..._WITH_PARAMS` 66/25, `IS_PED_RUNNING_MOBILE_PHONE_TASK` 522/167 | `comp/script_natives_all.tsv` (743 decrypted programs) | C |
| `_CREATE_MOBILE_PHONE_FOR_PED` always takes the pattern (ped, 0, **state**, **-1.0f**, 0, 8 zero bytes, bool), i.e. no position and "use the state's own blend" | `gamemodes_story000` 0x24955, 0x249E2 (state 15), 0x2D625 (4), 0x16C540 (5), 0x212A5E (15), 0x2140A7 (0), 0x2A7DD1 (11), 0x2A8A91 (7); `Shared` 0x3D7922 (13), 0x3D7B80 (21), 0x3D7CE3 (6), 0x3D7D65 (4), 0x3D7E38 (15), 0x5809E4 (0), 0x94EFEB (15) | C |
| `_SET_MOBILE_PHONE_TASK_STATE_FOR_PED(ped, 9, true, 1.5f)` | `gamemodes_story000` 0x81BB..0x81C5 | C |
| `_SET_MOBILE_PHONE_TASK_STATE_FOR_PED(ped, 9, false, -1.0f)` | `Shared` 0x580A2A..0x580A34 | C |
| `_SET_MOBILE_PHONE_STATE_FOR_PED(ped, 5)` | `gamemodes_story000` 0xC68B2 | C |
| The generic script render-target helper allocates **512×512, format 28** (R8G8B8A8_UNORM) | `Shared` func_5151F2: `push_bit 9; push_bit 9; push_u8 28` → native 0x03C052D0 at 0x515200 | C |
| The target is bound to entity slot 0 | `_UPDATE_RENDER_TARGET_ON_ENTITY(e, ?, 0, id)` at `Shared` 0x51525F | C |
| VISE ties that 512×512 helper to `UiCellphoneApplicationBase._renderTargetId` | VISE `phone-3d-apps-1.0.2.1.md`, their `gamemodes.#script` 0x21B459 (a different build of the program from our `gamemodes_story000`) | 3P |

### 2. Canvas → texture → glass

| Value | Tag |
|---|---|
| Logical canvas 864×1536 (`PAN_PhoneContent`) inside `VB_PhoneScaler` with **`STRETCH_TYPE_FILL`**, so the canvas is scaled non-uniformly to whatever size the target has | C |
| `uiRenderTargetModelBehavior`, `ClearRenderTargetEveryFrame=true` | C |
| Texture size at runtime: **512×1024 RGBA8, 1 mip**. vice-real-phone (`src/link.h` `kPictureW/H = 512, 1024`) detects the phone's colour target by this size on the PC runner and overwrites it successfully. VISE reads 512×512 statically (row above). | 3P, conflicting; 512×1024 has runtime evidence [I-medium] |
| The glass UV spans the whole target. Full-frame replacements from phone-kit (690×1206) and vice-real-phone appear on the glass edge to edge, and the glass measures about 9:16 in their in-game crops (≈380×685 px) | I-high |
| Net mapping: the canvas pixel (u,v) lands at glass (u/864, v/1536). The texture's anisotropy (0.593×0.667 texel per canvas px at 512×1024) only blurs; it does not change the layout. | I-high |

### 3. Raise / lower timing [C] (`data/iteminteractions/iteminteractioninfo.psin`, `CPhoneItemInteractionState`, 154 records)

| Field | Value |
|---|---|
| `BlendInDuration` / `BlendOutDuration` | **0.5 s / 0.5 s** in all 154 states (this is the default the scripts' -1.0 selects) |
| `BlendInDurationPlayer` | -1 (inherit) in 127 states; **0.33 s** on PhoneState 0 (`rh@portrait@generic`, main portrait use); 0.0 / 0.25 / 0.5 in others |
| `ExitTransition.BlendDuration` | 0.25 s typical; 0.1, 0.5, 0.7 (spectate), 0.8, 1.0 in a few |
| `RHLHTransition` (hand swap), height transitions | 0.25 s |
| Zoom state (PhoneState 9, `portrait@generic@zoom@male/female`) | transitions 0.33 s; variant `BlendInDurationPlayer` 0.66 s |
| HUD state (PhoneState 16, Name 0x70330986) | clipset `ambient@iteminteraction@cellphone@{rh,lh}@portrait@hud`; base clips 0xcd368af3 (default), 0xd3efe7a1 (two-handed weapon aimed), 0xe9d10003 (one-handed) |
| `CameraOverrideFlags` | bit 6 (0x40) is set **only** on PhoneState 16. Bit 1 is on the "camera regular" states 2/13/23/28 and bit 2 on the selfie states 3/14. The flag names are unresolved [C bits, I meaning]. |
| Home-screen content fade | `mask_fade_in` / `mask_fade_out` 0.2 s linear (motion-specs.md) |

There is also a clipset `ambient@iteminteraction@cellphone@rh@portrait@generic@oversholder` [C string]. The blend curve is not stored per state; RAGE anim blends ramp weight over the duration [I-low: easing shape unknown].

### 4. Camera / depth cues (3P)
- **Depth-of-field focus distance** (Villain-GH/victory-mods `phone_focus.rs`, title image offsets 0x9199b00…):
  - ≈0.7 m with the phone up and ringing;
  - **0.25 m reading texts**;
  - 0.3–0.4 m on speaker;
  - ≈0.12 m at the face (first person).
- **Camera metadata.** `data/camera/*.psin` holds the camera definitions, but their names are 32-bit hashes. A joaat sweep over 84,651 phone-related candidate names found no hit in a hash-typed field (the 13 raw hits were unaligned or non-hash collisions). The phone/HUD camera stays unidentified [U].

### 5. Projection to 3840×2160 [I-low]
`scripts/phone_placement.py` models a pinhole camera (16:9, vertical FOV) with the glass as a 9:16 rectangle. It returns the four corners, a summary, and the CSS `matrix3d` that maps the 864×1536 canvas onto them.

Default pose (estimates, calibrated only by eye against the 3P in-game crops):

| Parameter | Value | Basis |
|---|---|---|
| Vertical FOV | 50° | guess |
| Distance to glass | 0.25 m | DoF while reading |
| Glass height | 0.135 m | typical handset |
| Offset from view axis | x +0.035 m, y −0.012 m | estimate |
| Yaw / pitch (top away) / roll | −8° / +8° / −4° | estimate |

Result:

| Output | Value |
|---|---|
| Corners TL TR BR BL | (1927,560) (2584,625) (2574,1849) (1862,1829) |
| Glass centre | ≈ (2237, 1216) |
| Glass size | ≈ 686 × 1248 px, scale ≈ 0.81 of the canvas |
| Top-edge slope | +5.7° clockwise. The crops show ≈3–5° on the top edge and ≈8° lean on the left edge. |

CSS, applied to the 864×1536 canvas with `transform-origin: 0 0`:
```
transform: matrix3d(0.875074789,0.103232613,0,4.45331828e-05,-0.137109078,0.733708039,0,-5.07264724e-05,0,0,1,0,1927.26122,559.59756,0,1)
```
**For an exact 1:1 frame:** measure the glass corners in a 4K screenshot and run `python -I scripts/phone_placement.py --quad x0 y0 x1 y1 x2 y2 x3 y3` (TL TR BR BL). The output is the exact homography for that frame.

**Bezel [I-low]**, from 3P crops: the glass is about 88% of the body width and 85% of its height. The top bezel is ≈6.6% of glass height, the bottom ≈11.7% (with a slot), and the sides ≈6.5% of glass width. Large rounded corners, with a speaker slot and front camera at the top.

**Slide keyframes [C duration, I path/easing]:**
```
#rig.raise{animation:phoneRaise .5s cubic-bezier(.25,.1,.25,1) both}
#rig.lower{animation:phoneLower .5s cubic-bezier(.42,0,.58,1) both}
@keyframes phoneRaise{from{transform:translate(420px,1650px) rotate(22deg)}to{transform:none}}
@keyframes phoneLower{from{transform:none}to{transform:translate(420px,1650px) rotate(22deg)}}
#rig.raise .content{animation:glassFade .2s linear .3s both}   /* mask_fade_in 0.2 s [C] */
```
The rotation origin is the glass centre. The real path is the intro clip of the held-phone state (from `heldatside` up to portrait), so the offsets are a stand-in.

### 6. Open
- Decode the anim clips `ambient@iteminteraction@cellphone@rh@portrait@{generic,hud}` (anim.rpf) for the phone-prop bone transform.
- Find the camera definition behind `CameraOverrideFlags` bit 6.
- Settle 512×512 vs 512×1024 on Xbox, for example by tracing gamemodes `_renderTargetId` in the program VISE used.
- Measure the handset glass in the phone prop drawable.

### Search log (pass 4, phone placement)

| Source | Query | Hits |
|---|---|---|
| openrage natives-gta6-merged | PHONE / MOBILE / CELL_CAM / CELLPHONE / FINGER | 23 / 28 / 12 / 0 / 0 |
| NotHGM natives.tsv | PHONE / MOBILE / CELL_CAM / CELLPHONE / FINGER | 17 / 21 / 5 / 0 / 0 |
| OnlyMoisties natives.json | same five | 0 / 0 / 0 / 0 / 0 |
| all three DBs | SET/GET_MOBILE_PHONE_POSITION, _ROTATION, _SCALE, MOVE_FINGER, PHONE_LERP | 0 |
| 743 decrypted scripts | MOBILE/PHONE natives | 14 distinct natives, see section 1 |
| q8j decompile | phone/handset in src/*.c; phone/cellphone/mobile/handset/finger in symbols, rtti, paths, traces | 0; 0 |
| q8j decompile | handler TUs | sub_144c12940/128e0/16e80 present as thin wrappers; sub_144c22140 (create impl) not generated |
| exe strings | phone, handset, cellcam, mobile | 6 (no camera/placement names) |
| OpenVI strings DB | *phone* | 3,520 unique; clipsets portrait@hud, portrait@generic@oversholder |
| data.rpf | `data/iteminteractions/*`, `data/camera/*` | decrypted; CPhoneItemInteractionState 154 records |
| camera PSINs | joaat sweep of 84,651 phone candidates | 13 raw hits, 0 in hash fields |
| local mod source: files mentioning phone | phone-kit / app-dock / iFruit-Store / FruitBasket / FruitBowl / VISE / larp / vodka / vi-menu | 17 / 2 / 34 / 229 / 4 / 100 / 16 / 25 / 3 |
| local mod source: placement or RT native lines | same nine | 4 / 3 / 0 / 0 / 0 / 145 / 0 / 0 / 0 (none set a placement) |
| PortWatch /api/lab/mods (307 mods) | phone\|ifruit\|cellphone\|handset | 58. New and relevant: bwcon/vice-real-phone (512×1024 RT), Villain-GH/victory-mods (DoF), therealencryptedstudios/scorpion-youtube-phone, f-taj/FruitBridge |
| awesome-gta6-reverse-engineering README | phone\|ifruit | 4 lines, no placement data |
| morluto/rea README | phone\|ifruit | 0 |

