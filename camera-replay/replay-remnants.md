# Replay / Rockstar Editor remnants (high priority)

**Bottom line.** No replay recording system, clip format, director/editor UI or timeline code was found in the 1.0.2.1 retail build. Confidence: high for UI and assets, moderate–high for engine code. The usable "replay-ish" pieces are unrelated systems: mission replay, waypoint recordings and Bink movie playback. A Rockstar-Editor-style mod has to supply its own recording layer.

## What was searched, and the results

| # | Search | Source / method | Result |
|---|---|---|---|
| 1 | All exe strings (353,677 ASCII/UTF-16) for `replay`, `rockstar editor`, `montage`, `clip`, `director`, `timeline`, `keyframe` | `scripts/extract_strings.py` on `game_scarlett_master.exe` | **No replay/editor strings.** "director" appears only in unrelated contexts. `ClipStore` is an anim clip store. Scaleform `Capabilities.hasVideoEncoder`/`hasEmbeddedVideo` are stubs (gta-6-decompile annotates `hasVideoEncoderGet` at `0x144d190a0`). |
| 2 | RTTI | `.?AV` strings, about 133 kept, mostly Xbox services. gta-6-decompile `tools/symbols/rtti_classes.tsv` and `places.tsv` | No `CReplayMgr`, `camReplay*`, `CVideoEditor*` and the like. Camera code is one large block (`sub_story/game/camera/…`, about 6.8k functions) with no replay-named pieces. |
| 3 | Natives, all 6,829–6,831 | vicehook `sdk/abi/natives.txt`; OnlyMoisties native DB; openrage `natives-gta6-merged.json` (named, plus estimated labels for 2,831 unnamed) | No `REPLAY`/`RECORDING` namespace. GTA V's `REPLAY_*` and `_START_RECORDING`/`_STOP_RECORDING_AND_SAVE_CLIP` family is absent. "Recording" hits are all `*_WAYPOINT_RECORDING` (vehicle/ped route playback) and `STATS`/`LAW` "record" bookkeeping. |
| 4 | Archive names | OpenVI-CE name lists (data, common, packs, scripts), NotHGM `game-files` source, openrage vocabulary | No `replay`, `editor`, `clip_editor` or `montage` UI assets. `montage` hits are only cutscene anim names (`cin@…_montage_…`). |
| 5 | Script programs (2,122 names; 745 `.zscript` in `story000_script.rpf`) | OpenVI-CE `story000_script.txt`; openrage `names-programs.tsv` | No replay/editor script. Related names: `photomode`, `touristphoto`, `cashierselfie`, `clubvideo` / `clubvideointro` / `clubvideoaftermath` (a story activity), `compoundsan4sanrecordingstudio` (a location). |
| 6 | UI text, en-US `GLOBAL` (36,888 strings) | `scripts/texttable_dump.py`; labels resolved via joaat with RBF tokens, exe strings and the NotHGM dictionary (1.73M names) | 793 GTA V replay/editor label names (e.g. `HUD_REPLAY_*`, `MO_REPLAY_*`, `REPLAY_*`) were tested against all `GLOBAL` keys: **0 hits**. The "Replay" text is `IB_REPLAY` and `PROG_*_DESC_REPLAY` (mission replay). |
| 7 | Text strings with recording words | same dump | "Video Recorder" (`0x5F20D086`), "Play Recording" (`0xDDD9623F`), "Video Player" (`0xE300CA21`), "Record Height" (`0x1B505012`), "Record Distance" (`0x35E8C8F9`), "Clip Size", "Export List Completed" (a car export list). Their labels are unresolved, so context is unknown. See the inference below. |
| 8 | Input actions | openrage `names-text`; text tokens | No `INPUT_REPLAY_*` in game text or vocabulary sources. The NotHGM dictionary has GTA V `INPUT_REPLAY_*` names, but only from community GTA V lists, not `game-files`. |

## Pieces that do exist and are useful

- **Mission replay.** Labels `IB_REPLAY` "Replay", "Replay Task?" and "Once the task is completed, you'll be returned to your most recent save…", plus `PROG_*_DESC_REPLAY` mission summaries. This is a save/flow system (see `bwcon/vice-mission-replay`, which works by save backup and flow flags). It does not record video.
- **Waypoint recordings.** `TASK::*WAYPOINT_RECORDING*` and openrage `_CREATE_WAYPOINT_RECORDING_REQUEST/_PLAYBACK` (RVAs `0x02E0FE20` / `0x02E0FDB0`). These play pre-authored routes. They are not a runtime recorder.
- **Bink playback.**
  - `DRAW_BINK_MOVIE` and the `BinkDoFrame*` imports.
  - The gallery media modal Bink playbar (`binkMoviePhoneDisplayBehavior`).
  - `movies/snapmatic/*.bk2` and `movies/cutscene_exclusive/*.bk2`.
  - Playback is fully supported; no Bink *encoder* was found.
- **Social-video flavour.** The SNAPMATIC text table and `HUD::_SET_HUD_VIDEO_MODE_ACTIVE` (openrage label, `0xA9E47CBABF8E33DD`; purpose unclear). Footage post-FX is in `data/effects/footagepostfx` (encrypted PSIN, undecoded), and the timecycle modifier `MISSION_viral_video_exposure` is used for in-story "filmed" scenes.
- **CCTV.** "If you're recorded committing a crime…" text and `Equipment_CCTVLens`. This is gameplay logic, not capture.

## Inference on "Video Recorder" / "Play Recording"
These strings are isolated, with no layout, natives or scripts around them. The most likely explanation is in-world gadgets or apps: a camcorder or CCTV item, a voicemail/tape recorder (`AG_PAG_TAPERECORDER_*` text IDs exist), or a story phone app. A cut player-facing recorder is possible but unproven. **Next step:** resolve these four label hashes with the openrage text vocabulary (`names-text.tsv` / vocabulary.txt) or by finding which RBF layout or script references them.

## Not checked or not checkable
- **Script bytecode.** The CTR-encrypted `.zscript` entries were not decrypted, so script-side replay calls cannot be fully excluded. Since the natives are absent, any such calls would have nothing to invoke.
- **Unnamed engine code.** Code reached only through unnamed or stripped functions could exist (for example, a dormant capture path). The absence of strings, RTTI and natives makes a shippable replay system very unlikely.
