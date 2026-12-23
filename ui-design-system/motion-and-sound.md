# Motion and sound

## 1. Motion tokens (PSIN data.rpf `0x1C2A4000`) [C]
Each token is `{value, kind (0 = TIME seconds, 1 = SPEED), ease enum, optional custom curve}`. Animations reference them as `DurationId` strings of the form `DURATION+CURVE`.

| Duration token | Seconds |
|---|---|
| MOTION_DURATION_XFAST | 0.1 |
| MOTION_DURATION_FAST | 0.2 |
| MOTION_DURATION_NORMAL | 0.3 |
| MOTION_DURATION_SLOW | 0.4 |
| MOTION_DURATION_XSLOW | 0.5 |
| MOTION_DURATION_XXSLOW | 1.0 |
| MOTION_DURATION_TUTORIAL_PULSE | 1.0 |
| MOTION_DURATION_END_SCREEN_TRANSITION | 0.5 (ease 16 = circular) |
| MOTION_DURATION_END_SCREEN_FADE | 0.5 |

| Curve token | CSS equivalent | Character |
|---|---|---|
| CUSTOM_BEZIER_040_000_059_100 | `cubic-bezier(.40,0,.59,1)` | symmetric ease-in-out, **the house default** |
| CUSTOM_BEZIER_028_000_000_100 | `cubic-bezier(.28,0,0,1)` | strong ease-out ("snap in") |
| CUSTOM_BEZIER_000_082_020_100 | `cubic-bezier(0,.82,.20,1)` | very fast start, long settle (overshoot-free pop) |
| +QUAD | ease 3 = quadratic in-out | |

The curves are stored as 51 sampled points (block 0x175B6EEB). The bezier parameters are encoded in the names, and the samples agree with them.
Ease enum [3P DurtyFree enums]: 0 linear, 1–3 quad EI/EO/EIEO, 4–6 cubic, 7–9 quartic, 10–12 sine, 13–15 back, 16–18 circular, 19–21 expo, 22–23 elastic [I].

**Usage in the 190 animation graphs** (count of `DurationId`):
- XFAST + 040: 61
- FAST + 040: 37
- FAST + 028: 32
- FAST + 000_082: 32
- FAST: 23
- NORMAL + 040: 18
- HUD_FADE_IN_DURATION: 13
- FAST + QUAD: 11
- XFAST + 028: 10

**So the default UI transition is 0.1–0.2 s on (.40,0,.59,1).**

Named aliases:
- **HUD:** HUD_FADE_IN/OUT_DURATION = 0.2 s bezier-040; PROGRESS_FADE_DURATION = 0.3 s bezier-040; HUD_QUICK_SELECT_FADE_IN_DELAY 0.08; HUD_QUICK_SELECT_ITEM_SCROLL 0.1.
- **Pause:** PAUSE_MENU_SIMPLE_FADE = 0.2 s quad.
- **Glows and feed:** OBJECTIVE_GLOW_FADE_OUT 1.5 s and MISSION_NAME_GLOW_FADE_OUT 1.5 s (bezier-040); AREA_NAME_FEED_GLOW_FADE_OUT 1.3; AREA_NAME_FADE_IN_DELAY 0.2; OBJECTIVE_FADE_OUT_LENGTH 1.0 cubic-out; COUNTER_DATA_CHANGE_FADE_IN_DELAY 0.15.
- **Reticle message:** RETICLEMESSAGE_POS_ENTER = SHORT_ELASTIC (0.5 s elastic); RETICLEMESSAGE_ALPHA_ENTER/EXIT = MEDIUM_SMOOTH 0.25.
- **Other:** TRANS_ALPHA_ENTER = SHORT_SINE 0.25 s sine-out; SHOPS_BUSY_SPINNER_ROTATION 1.2 s/rev; MARQUEE_INITIAL_WAIT 0.3, REVERSE_WAIT 1.0; TYPING_TEXT_MEDIUM_SPEED 14 (speed); LEGAL_SCREEN_SCROLL_SPEED 6000 (speed); CHARACTER_SWITCH_TEMPERAMENT_DELAY 1.0.
- **Generic:** SHORT_ELASTIC 0.5, MEDIUM_ELASTIC 1.0, MEDIUM 0.25 cubic-out, LONG 0.75, MEDIUM_SMOOTH 0.25, LONG_SMOOTH 0.75, MEDIUM_LONG_SMOOTH 1.5, Immediate 0.

## 2. Animation graph model (`rage__fwuiAnimationNodeGraph`, 190 files) [C]
- A node tree. Each node has a `Target` (UI object path such as `TXT_ButtonText.Scale` or `RECT_Underline.Alpha`) and an `Op`:
  - TweenV2 (340), SetValueV2 (219), WaitV2 (134), TriggerAnimationEventV2 (36), GotoNodeV2 (11, used for loops), ToggleFadeV2 (7), WaitSyncV2 (3).
  - Children run after the parent completes. Siblings run in parallel.
- **What animates:** overwhelmingly **Alpha** (340 targets), then **Scale** (46), Visible (25), and rarely Rotation or Color. ~~There is almost no positional sliding.~~ **Corrected in pass 3:** there is sliding, on the `OFFSET_X`/`OFFSET_Y` targets that pass 2 did not count (see section 5).
  - The look is fades and small scale pops, for example a tab label scaling 1.0→1.25 with its underline fading in over FAST + (0,.82,.2,1).
- Loops are built with GotoNode, for example `card_glint`: alpha 85→25→100 over 1 s each, forever.
- Visibility slots: `uiVisibilityAnimationBehavior` maps UI_VISIBILITY_STATE_ANIMATED_SHOW/HIDE to `hud/animations/fade_in` / `fade_out`.
  - Slots include UI_VISIBILITY_SLOT_COMPASS, _POINTS_OF_INTEREST, _IN_WORLD_INPUT_HINTS(_AND_PROMPT_PICKER).
- Flow blocks preload their animations, e.g. `shops_main` loads `product_panel_enter/exit`, `background_gradient_fade_in/out`, `enter/exit_animation`, `tile_item_enter`, `tile_row_tab_change_enter/exit` and `controls/user/animations/tab_shard_(un)selected`.
- Measured by others [3P]: the VISE pause highlight snaps instantly with no tween. Screens open with about a 0.1 s fade. The NativeQuit sheet uses a 0.18 s cubic-out fade with a 26 px slide; that slide is the mod's own choice, not native.

### Motion rules for native-feeling mod UI [I]
- Fade in over 0.1–0.2 s with `cubic-bezier(.40,0,.59,1)`. Fade out the same way, or faster.
- On focus change: move the highlight instantly, then fade or scale-pop the label (1.0→1.25 scale is used only for tab text).
- ~~Do not slide panels across the screen.~~ (pass 3) Slides exist but are reserved: the pause blade slides in from x −1088 over 0.2 s, and list rows slide 20 px with a fade. Elsewhere use alpha, and scale ≤ 1.05.
- Glow or attention effects decay slowly (1.3–1.5 s). Pulses are 1.0 s.

## 3. Sound [C]
Each menu has a `uiFeedbackContext` (28 files) with a `DefaultSoundSet` and a `NavigationFeedbackList` of `uiSoundNavigationFeedback {InputStyle, Direction, sound {SoundName, SoundSet}}`.
- **Sound sets:**
  - Menus: INVENTORY_WEAPON_MENU, MAP_MENU, SHOP_MENU, INVENTORY_TRAY_MENU, SETTINGS_MENU, PHOTO_MODE_MENU, INVENTORY_RADIO_MENU, ARCADE_GAME_MENU, ROCKSTAR_STORE, PROGRESS_MENU.
  - Phone: PHONE_APP_{WHATUP, SNAPMATIC, WEATHER, SETTINGS, SCOOTERBROS, RYDEME, PROPERTY, PESTER, NEWS, GALLERY, FITNESS, DACITYCOIN, CONTACTS, CAMERA}, plus PHONE_APP_SOUNDSET.
  - All of the above carry the `_SOUNDSET` suffix. HUD toasts use HUD_Toast_Soundset (exe string).
- **Sound names:** NAV_UP, NAV_DOWN, NAV_LEFT, NAV_RIGHT, BUMPER_LEFT, BUMPER_RIGHT, BACK, ACCEPT, NAV_ERROR, CONFIG_LEFT, CONFIG_RIGHT, NEXT_ITEM, PREV_ITEM, SELECT, NAV_WHEEL, TOGGLE_STATS, SET_DESTINATION, RESTORE_DEFAULT, OPTION.
- **Pause menu (pass 2, from the decrypted `persistent_assets/feedback_contexts/pause_menu_feedback`)** [C]:
  - DefaultSoundSet **PAUSE_MENU_SOUNDSET**.
  - INPUT_NAV_STYLE_VERTICAL previous/next → NAV_UP / NAV_DOWN.
  - HORIZONTAL → NAV_LEFT / NAV_RIGHT.
  - PAGE_PRIMARY → BUMPER_LEFT / BUMPER_RIGHT.
  - Also ACCEPT, BACK, DELETE, PHOTO_STUDIO, RESTORE_DEFAULT, RESTORE_ALL, SETTINGS, ACCOUNT_PICKER and NAV_ERROR.
  - The config and article feedback contexts use the same set.
- Other set names in the exe: HUD_Toast_Soundset, HUD_Map_Expand_Reveal_Sounds and Phone_SoundSet_Default [C decompile].
- To make a mod menu sound native, play the same `SoundName` from the closest set. The candidate native is `_AUDIO_SOUND_SET_SOUND_PLAY_FRONTEND` 0x313C58355FADCAEA.
  - **No working mod does this yet.** VISE: "No front-end sound ids are known for this build … the screens are silent".
  - The mods that make sounds play their own WAVs: Meritline, SumoNoir, menyoo-dx12 and HelpMe. vicehook uses XAudio2. [3P]
  - Treat sound as unverified [?].

## 4. Pass 2 notes [C/3P]
- **Exe:** the decompile has **no** bezier, easing, tween or cubic strings. The motion tokens above exist only in the PSIN store.
- **Busy spinner:** the decrypted `busy_spinner` graph tweens Rotation 0→358 over `BUSY_SPINNER_ROTATION` and loops with GotoNode.
- **Mod timings measured from the game** (VISE, from `pause-and-settings-motion.mp4` at 60 fps):
  - the pause highlight jumps in one frame;
  - screens fade in over 0.1 s.
- **Mod timings not measured:**
  - VISE key repeat: 0.38 s first, then 0.085 s, then 0.045 s after 1.6 s.
  - NativeQuit modal: 0.18 s in, 0.16 s out.
  - vice-patch row delay: 200 ms.

## 5. Pass 3: full motion export [C unless marked]
Full per-graph timelines are in **[motion-specs.md](motion-specs.md)** (generated by `scripts/anim_export.py`; machine-readable in `data/animations.json`). Every duration token is in `data/motion_durations.json` (`scripts/durations.py`, from the decrypted `data/ui/loose/durationData` PSIN).

- **Graphs:** 191 graphs, 1,030 trigger references from layouts (visibility show/hide, bound flag true/false, enter/exit, item added, binding trigger, cascade). All 1,030 resolve to a graph.
- **Tween targets by property:** Alpha 139, Scale 19, **OFFSET_X 12**, RAW_COLOR 12, **OFFSET_Y 8**, XOffset 3, YOffset 1, Visible 1 (unique tween nodes after prefab de-duplication).
- **Duration store:** 99 tokens, 20 aliases, 3 sampled curves (51 points each, block 0xcdaff092). The ease enum (`rage__fwuiEaseType`, [3P] DurtyFree) is stored per token: 0 linear, 3 quad EIEO, 5 cubic EO, 11 sine EO, 16 circ EI, 23 elastic EO.
- **Corrections to section 1:** `BUSY_SPINNER_ROTATION` = **1.6 s**/rev (SHOPS_ variant 1.2 s); `MEDIUM` = 0.25 s **cubic EO**; `SHORT_SINE` 0.25 s sine EO; `SHORT_ELASTIC` 0.5 s elastic EO; `MOTION_DURATION_END_SCREEN_TRANSITION` 0.5 s circ EI.

### Key timelines
| Graph | What happens | CSS equivalent |
|---|---|---|
| `blade_slide_in` (pause menu) | OFFSET_X −1088 → 0 over 0.2 s, bezier .40/0/.59/1 | `transform: translateX(-1088px→0); transition: .2s cubic-bezier(.40,0,.59,1)` |
| `list_item_slide_and_fade_in` | OFFSET_X −20 → 0 over 0.1 s, bezier .28/0/0/1; Alpha 0 → 100 over 0.1 s quad in-out | `.1s cubic-bezier(.28,0,0,1)` + `opacity .1s cubic-bezier(.455,.03,.515,.955)` |
| `pause_menu_enter` | cascades `list_item_slide_and_fade_in` over the rows with a **0.033 s** stagger (2 frames at 60 fps) | `transition-delay: calc(var(--i) * 33ms)` |
| `busy_spinner` | Rotation 0 → 358 over 1.6 s, linear, loop | `animation: spin 1.6s linear infinite` |
| HUD `fade_in` / `fade_out` | Alpha over HUD_FADE_IN/OUT_DURATION (0.2 s bezier-040) | `opacity .2s cubic-bezier(.40,0,.59,1)` |

### State styling (value conversions) [C]
`data/value_conversions.json` (decoded from `data/ui/loose/valueConversions`) holds 193 conversions that map a control state to a style. 91 are named from layout `SourceID`s. Example: `common_controls+list_item_background` → NEUTRAL_ENABLED `MENU_BACKGROUND_NEUTRAL_ENABLED`, FOCUSED_ENABLED `MENU_BACKGROUND_FOCUSED_ENABLED`, and the two DISABLED variants. The state labels on the four hashed keys are [I-high]. The switch is a style swap, with no tween: this agrees with the pass-2 measurement that the highlight jumps in one frame.

## 6. Pass 3: sounds
See **[sounds.md](sounds.md)** for the full write-up (from the sounds fork). In brief [C]:
- UI sounds live in `audio.rpf` Core.Metadata entry #15. The main bank is `sfx/Core.Resident/hUD.awc`, Opus at 48 kHz.
- 98 UI soundsets (34 named) and 2,265 sound rows are in `data/ui_soundsets.tsv`. 603 sounds are exported as `.opus` in `assets/sounds/` (private reference; see NOTICE.md).
- **No AS3 code plays a sound** (`Gfx.ProcessSound` has 0 callers). Sounds are triggered natively from the feedback contexts in section 3.
- **Correction to section 3:** a published mod does play a game UI sound. fxceless/bbc-mods (`intimacy`) plays `Text_Alert` from `Phone_SoundSet_Default` through PlaySoundFrontend at RVA 0x1443DD870 [3P], and ML6 lists `PlaySoundFrontend_str` as verified. The native route is `PlaySoundFrontend` / `_AUDIO_SOUND_SET_SOUND_PLAY_FRONTEND` (0x313C58355FADCAEA), with the set and sound names in `sounds.md`; 46 of 738 game scripts import it. Still [?] until it is tested in game.
