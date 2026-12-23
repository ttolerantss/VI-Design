# UI sounds (pass 3)

Build: Xbox Series 1.0.2.1. Everything here was read from `audio.rpf` (28.5 GB) without writing to the game folder.
Tags: **[C]** read from game data/exe with an offset or value, **[I]** inferred, **[3P]** third-party, **[?]** unknown.
Script: `scripts/ui_soundsets.py`. Data: `data/ui_soundsets.tsv` (every UI soundset entry → wave), `data/soundsets_all.tsv`
(all 5,590 soundsets, 53 named), `data/audio_banks.tsv` (bank hash → AWC), `data/ui_sound_names.txt` (recovered names).
Audio: `assets/sounds/<SOUNDSET>/<SOUND>.opus` (603 files, 3.9 MB, **private reference only**, see `assets/sounds/NOTICE.md`).

## 1. Summary
- **Every menu click in the game is a real wave you can now hear and name.** [C] The pause, settings, map, shop, inventory,
  photo-mode, store, progress and all 14 phone-app soundsets resolve, through the sounds metadata, to Opus streams in one bank:
  `audio.rpf → sfx/Core.Resident/hUD.awc` (503 streams, all Opus 48 kHz; 462 mono, 41 stereo).
- **The menus share one small palette.** [C] NAV_UP/DOWN/LEFT/RIGHT, BUMPER_* and CONFIG_* in the pause, settings, map and shop
  sets all reach the same 92 ms tick (stream `0xBCA6F86`), through different wrappers (so volume/pitch may differ [I]).
  ACCEPT is a 405 ms wave (`0x1E21AD69`), BACK 214 ms (`0x12FF534E`), NAV_ERROR 1.44 s (`0xD75B0B1`), and
  DELETE/SELECT/RESTORE_*/HOLD_ACCEPT/PHOTO_STUDIO share a 469 ms confirm (`0x6677DAF`). Settings' CONFIG_LEFT/RIGHT
  (slider/stepper ticks) are a separate 19 ms click (`0x1F706B1`).
- **Phone apps have their own, softer palette** [C]: every PHONE_APP_*_SOUNDSET maps NAV_UP/DOWN to a 58 ms tick
  (`0x12FEBFD6`), ACCEPT to 803 ms, BACK to 407 ms, NAV_ERROR to 763 ms.
- **The phone's own sounds (`Phone_SoundSet_Default`) are mostly synthesized.** 28 of 33 entries end in class-20 objects that
  reference kind-16 objects in a separate schema-20 metadata file of bytecode records (`Core.Metadata/#7`), not waves.
  Only Hang_Up, WAYPOINT_SET, waypoint_remove and two unnamed entries are waves. [C structure / I "synth" meaning, medium]
- **SETTINGS and ACCOUNT_PICKER in PAUSE_MENU_SOUNDSET are silent**: they point at object ID 3, an empty wrapper
  (`06 00 ff…ff`). [C]
- **Mods can already play these.** bbc-mods calls the game's `PlaySoundFrontend(u32 soundHash, const char* soundSet, u8)`
  at `0x1443DD870` (RVA 0x043DD870, entry bytes `56 53 48 83 EC 38 89 CE 31 C9`) with `Text_Alert` / `Phone_SoundSet_Default`
  [3P, fxceless/bbc-mods `mods/intimacy/src/rva.rs`]; ML6 marks the same engine function live-tested on PS5 1.002.001 [3P].
  The exe calls it the same way: `sub_1443dd870(0x8869c087, "Phone_SoundSet_Default", 1)` and
  `sub_1443dd870(joaat("horse_breaking_start"), "HUD_Toast_Soundset", 0)` [C decompile `audio_1422b8610.cpp:987`,
  `audio_1443d5910.cpp:5964`]. This corrects motion-and-sound.md / VISE ("no front-end sound ids are known").

## 2. Where the data lives [C]
| Item | Archive entry | Offset in audio.rpf | Size (stored / decoded) |
|---|---|---|---|
| Sounds metadata (schema 166, 241,999 objects) | `Core.Metadata/#15` (name64 `0xEEA904BACAE41BBE`) | `0xB02000` | 5,792,128 / 15,574,463 |
| Synth/graph metadata (schema 20, 3,016 objects) | `Core.Metadata/#7` (`0x50834383F0E47910`) | `0xAAB000` | 349,040 / 1,136,793 |
| UI wave bank | `sfx/Core.Resident/hUD.awc` | `0x27A9AA000` | 5,853,792 |
| Character-switch bank | `sfx/Core.Resident/frontend.player_switch.awc` | `0x279E2B000` | 2,481,680 |
| Focus-mode bank | `sfx/Core.Resident/frontend.focus_mode.awc` | `0x279DE7000` | 276,240 |
| Warp bank | `sfx/Core.Resident/frontend.player_warp.awc` | `0x27A089000` | 70,704 |
| Camera pan bank | `sfx/Core.Resident/frontend.camera_pan_up_down.awc` | `0x279DD3000` | 78,352 |
| ATM bank | `sfx/core.script/aTM.awc` | `0x304718000` | 54,928 |
| Legacy phone bank | `sfx/Core.Resident/mobile.phone.generic.legacy.awc` | `0x27B2FA000` | 8,416 |

- `audio.rpf` has 103 nested packs and 7,162 ADAT containers. Its column-store TOC is not found by `rpf9tool.py`'s 24-byte /
  compact probes, so `ui_soundsets.py` falls back to `parse_toc_indexed()` with the key that exposes the column ids. [C]
- The sounds metadata offset `0xB02000` matches GTA6-Asset-Info's "sound bodies" chain start [3P, `formats/18-radio.md`]. [C]
- `PLAYER_SWITCH_CUSTOM_SOUNDSET` (exe string; used by ML6) and `HUD_Map_Expand_Reveal_Sounds` are **not** in the core sounds
  file or in `story000.metadata`. Their home is unknown (another pack's metadata, probably). [?]

## 3. Formats
### 3.1 Sounds metadata (audMetadataFile, schema 166) [C]
`u32 schema, u32 data_len, data…, u32 len + table 1, u32 len + table 2, u32 n + n × (u32 name_hash, u32 data_offset)`, then:

| Part | Content |
|---|---|
| u32 0 | |
| u32 n1 (51,813) + n1 × u32 | data offsets of hash fields (fix-ups) |
| u32 n2 (138,581) + n2 × u32 | data offsets of **object-ID** fields (fix-ups) |
| u32 n3 (198,193) + n3 × (u32 name_hash, u32 kind) | **object table: an ID is an index into it.** Kinds: 2 = sound (196,942), 16 = external synth/graph object (911), 66, 256, 64, 1, 48 |

**Correction to GTA6-Asset-Info `17-other.md`:** for this file, child references are *not* data-offset-order ordinals.
Using data order, wrappers land on game objects (class 51/57/60) and randomized children are rarely in one bank; using the
object table, every PAUSE/SETTINGS/MAP chain ends in a simple sound in `hUD.awc` (1,952 rows). [C]

Object byte 0 is the class. Sound header field sizes follow `17-other.md`. `(0,1)` is variable-sized in about 2.6 % of
wrappers, so the script reads a wrapper's child from its **last 12 bytes** (child ID, u32, reference), as that page states. [C/3P]

| Class | Use in UI chains | Body |
|---|---|---|
| 49 `0x31` **soundset** | top level | `31 aa aa aa aa`, u16 count @+5, count × {u32 joaat(sound name), u32 object ID, u32 `0xFFFFFFFF`} @+7, sorted by name hash |
| 6 wrapper | every entry | last 12 bytes: child ID, u32, reference. Header (3,2) is a 4-byte category hash (`0xBF516EEE`, `0x01E27C7E` …) [I] |
| 14 randomized | variations | u8 n + n child IDs |
| 48, 2, 9, 27, 30 | some map/toast/wanted entries | child at body+0 (27/30/48) etc. (17-other.md table) |
| 12 **simple** | leaf | u32 bank hash, u32 wave hash (low 29 bits = AWC stream id) |
| 20 | phone sounds | first u32 = ID of a kind-16 object → schema-20 file `#7` record (class 1/3 bytecode). No wave. [I synth] |

- **Bank hash = joaat("<pack>/<bank>")**, e.g. joaat("Core.Resident/hUD") = `0xBF776689`. [C: 1,952 UI leaves match]
- A simple sound's object name hash often equals its wave hash. [C, observed]

### 3.2 AWC (ADAT) [C/3P]
Layout as GTA6-Asset-Info `structure/03-audio-awc.md`. hUD.awc: flags `0xFF210001`, 503 streams, header 20,874 bytes =
16 + 2·n (u16 first-chunk table, flag `0x10000`) + 4·(n+1) (flag `0x200000`) + 4·n stream words + 8 per chunk tag (1,978 tags).
Every UI stream has chunks `0x55` data, `0x76` format (32 bytes: u32 samples, u16 rate @8, codec @0x1C = 11 Opus, channels @0x1D),
`0xA3` seek table, often `0x36` peak. Opus packets sit in 2,048-byte blocks as `u16 len + packet`. [C]

### 3.3 Export [C]
`ui_soundsets.py --export <regex>` copies the Opus packets unchanged into Ogg Opus (RFC 7845; CRC-32 poly `0x04C11DB7`;
granule from the RFC 6716 TOC; last granule clamped to the format chunk's sample count; pre-skip 0 because the encoder delay
is not stored [I]). **All 456 files of the first export decoded in Chromium's `decodeAudioData` with the declared length
and non-zero peaks** (e.g. ACCEPT 0.405 s, NAV_UP 0.092 s, NAV_ERROR 1.440 s). No WAV: decoding Opus needs a full decoder,
and none was ported; any player (VLC, browsers, ffmpeg) reads the `.opus` files.

## 4. Soundsets found
| Soundset | joaat | Entries | Named | Resolve to a wave | Synth/empty | Banks |
|---|---|---|---|---|---|---|
| ATM_Frontend_Sounds | 0x4DD56674 | 15 | 10 | 15 | 0 | aTM.awc, hUD.awc |
| FRONTEND_MENU_SOUNDS | 0xC39B8368 | 68 | 18 | 65 | 3 | hUD.awc |
| HUD_Toast_Soundset | 0xA7389CF6 | 3 | 1 | 3 | 0 | hUD.awc |
| HUD_WANTED_STARS | 0x8393E544 | 7 | 2 | 7 | 0 | hUD.awc |
| INVENTORY_RADIO_MENU_SOUNDSET | 0xB9BA4C60 | 21 | 21 | 20 | 1 | hUD.awc |
| INVENTORY_TRAY_MENU_SOUNDSET | 0xF14B0B65 | 13 | 13 | 13 | 0 | hUD.awc |
| INVENTORY_WEAPON_MENU_SOUNDSET | 0xF42F04DB | 29 | 29 | 25 | 4 | hUD.awc |
| MAP_MENU_SOUNDSET | 0xB08A516C | 28 | 25 | 26 | 2 | hUD.awc |
| PAUSE_MENU_SOUNDSET | 0xA20024D0 | 18 | 18 | 16 | 2 | hUD.awc |
| payphone_sounds | 0x1EE89F39 | 6 | 4 | 3 | 3 | props.payphone.awc |
| PHONE_APP_BUCKME_SOUNDSET | 0xF3E68E26 | 11 | 11 | 11 | 0 | hUD.awc |
| PHONE_APP_CAMERA_SOUNDSET | 0x06AC6EC1 | 11 | 11 | 9 | 2 | hUD.awc |
| PHONE_APP_CONTACTS_SOUNDSET | 0x7AE19A51 | 11 | 11 | 11 | 0 | hUD.awc |
| PHONE_APP_DACITYCOIN_SOUNDSET | 0x78189D7D | 11 | 11 | 11 | 0 | hUD.awc |
| PHONE_APP_FITNESS_SOUNDSET | 0x52318F7D | 11 | 11 | 11 | 0 | hUD.awc |
| PHONE_APP_GALLERY_SOUNDSET | 0xB57A9D65 | 11 | 11 | 11 | 0 | hUD.awc |
| PHONE_APP_NEWS_SOUNDSET | 0x64382146 | 11 | 11 | 11 | 0 | hUD.awc |
| PHONE_APP_PROPERTY_SOUNDSET | 0xEC8073B1 | 11 | 11 | 11 | 0 | hUD.awc |
| PHONE_APP_RYDEME_SOUNDSET | 0x87B015D1 | 11 | 11 | 11 | 0 | hUD.awc |
| PHONE_APP_SCOOTERBROS_SOUNDSET | 0x939519CE | 11 | 11 | 11 | 0 | hUD.awc |
| PHONE_APP_SETTINGS_SOUNDSET | 0x84722470 | 11 | 11 | 11 | 0 | hUD.awc |
| PHONE_APP_SNAPMATIC_SOUNDSET | 0x9B79AC99 | 12 | 12 | 12 | 0 | hUD.awc |
| PHONE_APP_SOUNDSET | 0xC3969573 | 12 | 12 | 12 | 0 | hUD.awc |
| PHONE_APP_WEATHER_SOUNDSET | 0x0C58C644 | 11 | 11 | 11 | 0 | hUD.awc |
| PHONE_APP_WHATUP_SOUNDSET | 0xC0FD1E03 | 13 | 13 | 13 | 0 | hUD.awc |
| Phone_SoundSet_Default | 0x028C8633 | 33 | 17 | 5 | 28 | hUD.awc, mobile.phone.generic.legacy.awc |
| PHOTO_MODE_MENU_SOUNDSET | 0x127D66D9 | 17 | 15 | 15 | 2 | hUD.awc |
| pickup_sounds | 0x0B476BEC | 20 | 19 | 20 | 0 | hUD.awc |
| PROGRESS_MENU_SOUNDSET | 0x995DF877 | 11 | 11 | 11 | 0 | hUD.awc |
| relationship_sounds | 0x41D76FE3 | 16 | 0 | 16 | 0 | hUD.awc |
| ROCKSTAR_STORE_SOUNDSET | 0xEA10D70D | 14 | 14 | 14 | 0 | hUD.awc |
| SETTINGS_MENU_SOUNDSET | 0xD181A1DB | 14 | 14 | 14 | 0 | hUD.awc |
| SHOP_MENU_SOUNDSET | 0xFD94C5AA | 14 | 14 | 13 | 1 | hUD.awc |
| whatup_sounds | 0x2D2F242D | 6 | 6 | 6 | 0 | hUD.awc |

Unnamed soundsets with hUD/frontend waves: 64

#### PAUSE_MENU_SOUNDSET
| Sound | joaat | Object path | Wave (stream id) | Length s | File |
|---|---|---|---|---|---|
| ACCEPT | 0x5DAFDC72 | 6>14>12 | 0x1E21AD69 (hUD.awc) | 0.405 | `assets/sounds/PAUSE_MENU_SOUNDSET/ACCEPT.opus` |
| ACCOUNT_PICKER | 0xF4884F74 | 6 | (end class 6) |  |  |
| BACK | 0x37418674 | 6>14>6>12 | 0x12FF534E (hUD.awc) | 0.214 | `assets/sounds/PAUSE_MENU_SOUNDSET/BACK.opus` |
| BUMPER_LEFT | 0x94C04065 | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/PAUSE_MENU_SOUNDSET/BUMPER_LEFT.opus` |
| BUMPER_RIGHT | 0xBE530FA2 | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/PAUSE_MENU_SOUNDSET/BUMPER_RIGHT.opus` |
| CONFIG_LEFT | 0x44958A39 | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/PAUSE_MENU_SOUNDSET/CONFIG_LEFT.opus` |
| CONFIG_RIGHT | 0x6136D07B | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/PAUSE_MENU_SOUNDSET/CONFIG_RIGHT.opus` |
| DELETE | 0x3526ED1C | 6>14>12 | 0x6677DAF (hUD.awc) | 0.469 | `assets/sounds/PAUSE_MENU_SOUNDSET/DELETE.opus` |
| NAV_DOWN | 0xABA68430 | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/PAUSE_MENU_SOUNDSET/NAV_DOWN.opus` |
| NAV_ERROR | 0x44DE791C | 6>48>14>6>12 | 0xD75B0B1 (hUD.awc) | 1.440 | `assets/sounds/PAUSE_MENU_SOUNDSET/NAV_ERROR.opus` |
| NAV_LEFT | 0x4D99BF9C | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/PAUSE_MENU_SOUNDSET/NAV_LEFT.opus` |
| NAV_RIGHT | 0x4C3FE1E7 | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/PAUSE_MENU_SOUNDSET/NAV_RIGHT.opus` |
| NAV_UP | 0xDCC558BB | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/PAUSE_MENU_SOUNDSET/NAV_UP.opus` |
| PHOTO_STUDIO | 0x4244A53D | 6>14>12 | 0x6677DAF (hUD.awc) | 0.469 | `assets/sounds/PAUSE_MENU_SOUNDSET/PHOTO_STUDIO.opus` |
| RESTORE_ALL | 0xBF8560C8 | 6>14>12 | 0x6677DAF (hUD.awc) | 0.469 | `assets/sounds/PAUSE_MENU_SOUNDSET/RESTORE_ALL.opus` |
| RESTORE_DEFAULT | 0xC4524966 | 6>14>12 | 0x6677DAF (hUD.awc) | 0.469 | `assets/sounds/PAUSE_MENU_SOUNDSET/RESTORE_DEFAULT.opus` |
| SELECT | 0x45021B6F | 6>14>12 | 0x6677DAF (hUD.awc) | 0.469 | `assets/sounds/PAUSE_MENU_SOUNDSET/SELECT.opus` |
| SETTINGS | 0xA4FEB6F7 | 6 | (end class 6) |  |  |

#### SETTINGS_MENU_SOUNDSET
| Sound | joaat | Object path | Wave (stream id) | Length s | File |
|---|---|---|---|---|---|
| ACCEPT | 0x5DAFDC72 | 6>14>12 | 0x1E21AD69 (hUD.awc) | 0.405 | `assets/sounds/SETTINGS_MENU_SOUNDSET/ACCEPT.opus` |
| BACK | 0x37418674 | 6>14>6>12 | 0x12FF534E (hUD.awc) | 0.214 | `assets/sounds/SETTINGS_MENU_SOUNDSET/BACK.opus` |
| BUMPER_LEFT | 0x94C04065 | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/SETTINGS_MENU_SOUNDSET/BUMPER_LEFT.opus` |
| BUMPER_RIGHT | 0xBE530FA2 | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/SETTINGS_MENU_SOUNDSET/BUMPER_RIGHT.opus` |
| CONFIG_LEFT | 0x44958A39 | 6>14>6>12 | 0x1F706B1 (hUD.awc) | 0.019 | `assets/sounds/SETTINGS_MENU_SOUNDSET/CONFIG_LEFT.opus` |
| CONFIG_RIGHT | 0x6136D07B | 6>14>6>12 | 0x1F706B1 (hUD.awc) | 0.019 | `assets/sounds/SETTINGS_MENU_SOUNDSET/CONFIG_RIGHT.opus` |
| HOLD_ACCEPT | 0x1398A6B0 | 6>14>12 | 0x6677DAF (hUD.awc) | 0.469 | `assets/sounds/SETTINGS_MENU_SOUNDSET/HOLD_ACCEPT.opus` |
| NAV_DOWN | 0xABA68430 | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/SETTINGS_MENU_SOUNDSET/NAV_DOWN.opus` |
| NAV_ERROR | 0x44DE791C | 6>48>14>6>12 | 0xD75B0B1 (hUD.awc) | 1.440 | `assets/sounds/SETTINGS_MENU_SOUNDSET/NAV_ERROR.opus` |
| NAV_LEFT | 0x4D99BF9C | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/SETTINGS_MENU_SOUNDSET/NAV_LEFT.opus` |
| NAV_RIGHT | 0x4C3FE1E7 | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/SETTINGS_MENU_SOUNDSET/NAV_RIGHT.opus` |
| NAV_UP | 0xDCC558BB | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/SETTINGS_MENU_SOUNDSET/NAV_UP.opus` |
| RESTORE_ALL | 0xBF8560C8 | 6>14>12 | 0x6677DAF (hUD.awc) | 0.469 | `assets/sounds/SETTINGS_MENU_SOUNDSET/RESTORE_ALL.opus` |
| RESTORE_DEFAULT | 0xC4524966 | 6>14>12 | 0x6677DAF (hUD.awc) | 0.469 | `assets/sounds/SETTINGS_MENU_SOUNDSET/RESTORE_DEFAULT.opus` |

#### MAP_MENU_SOUNDSET
| Sound | joaat | Object path | Wave (stream id) | Length s | File |
|---|---|---|---|---|---|
| ACCEPT | 0x5DAFDC72 | 6>14>12 | 0x1E21AD69 (hUD.awc) | 0.405 | `assets/sounds/MAP_MENU_SOUNDSET/ACCEPT.opus` |
| BACK | 0x37418674 | 6>14>6>12 | 0x12FF534E (hUD.awc) | 0.214 | `assets/sounds/MAP_MENU_SOUNDSET/BACK.opus` |
| BUMPER_LEFT | 0x94C04065 | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/MAP_MENU_SOUNDSET/BUMPER_LEFT.opus` |
| BUMPER_RIGHT | 0xBE530FA2 | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/MAP_MENU_SOUNDSET/BUMPER_RIGHT.opus` |
| CHANGE_VIEW | 0x6A949A9A | 6>12 | 0x1C1566BA (hUD.awc) | 0.326 | `assets/sounds/MAP_MENU_SOUNDSET/CHANGE_VIEW.opus` |
| CONFIG_LEFT | 0x44958A39 | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/MAP_MENU_SOUNDSET/CONFIG_LEFT.opus` |
| CONFIG_RIGHT | 0x6136D07B | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/MAP_MENU_SOUNDSET/CONFIG_RIGHT.opus` |
| ENTER_LIST | 0xD15BBD60 | 6>12 | 0x18B35EA1 (hUD.awc) | 0.453 | `assets/sounds/MAP_MENU_SOUNDSET/ENTER_LIST.opus` |
| LIST_ITEM_SELECT | 0x067F0224 | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/MAP_MENU_SOUNDSET/LIST_ITEM_SELECT.opus` |
| NAV_DOWN | 0xABA68430 | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/MAP_MENU_SOUNDSET/NAV_DOWN.opus` |
| NAV_ERROR | 0x44DE791C | 6>48>14>6>12 | 0xD75B0B1 (hUD.awc) | 1.440 | `assets/sounds/MAP_MENU_SOUNDSET/NAV_ERROR.opus` |
| NAV_LEFT | 0x4D99BF9C | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/MAP_MENU_SOUNDSET/NAV_LEFT.opus` |
| NAV_RIGHT | 0x4C3FE1E7 | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/MAP_MENU_SOUNDSET/NAV_RIGHT.opus` |
| NAV_UP | 0xDCC558BB | 6>14>6>12 | 0xBCA6F86 (hUD.awc) | 0.092 | `assets/sounds/MAP_MENU_SOUNDSET/NAV_UP.opus` |
| Reset | 0xD424B9EA | 6>12 | 0x1EFEC0F8 (hUD.awc) | 2.171 | `assets/sounds/MAP_MENU_SOUNDSET/Reset.opus` |
| SET_DESTINATION | 0x91B48AD0 | 6 | (end class 6) |  |  |
| TOGGLE_INTERIORS | 0x0A235038 | 6>12 | 0x1C1566BA (hUD.awc) | 0.326 | `assets/sounds/MAP_MENU_SOUNDSET/TOGGLE_INTERIORS.opus` |
| WAYPOINT_SET | 0x5AFBAFCC | 6>12 | 0x110D4816 (hUD.awc) | 1.326 | `assets/sounds/MAP_MENU_SOUNDSET/WAYPOINT_SET.opus` |
| enter_context | 0xE5B65C75 | 6>12 | 0x1EFEC0F8 (hUD.awc) | 2.171 | `assets/sounds/MAP_MENU_SOUNDSET/enter_context.opus` |
| exit_context | 0x6D86E990 | 6 | (end class 6) |  |  |
| map_in | 0x680B2E0B | 27>30>9>12 | 0x11622B6E (hUD.awc) | 0.085 | `assets/sounds/MAP_MENU_SOUNDSET/map_in.opus` |
| map_move | 0x15251B10 | 27>30>9>12 | 0xDD5E455 (hUD.awc) | 0.102 | `assets/sounds/MAP_MENU_SOUNDSET/map_move.opus` |
| map_out | 0xDEDFD8B6 | 27>30>9>12 | 0x11622B6E (hUD.awc) | 0.085 | `assets/sounds/MAP_MENU_SOUNDSET/map_out.opus` |
| map_rotation | 0x498C1E2F | 27>30>9>12 | 0x16F776A3 (hUD.awc) | 0.147 | `assets/sounds/MAP_MENU_SOUNDSET/map_rotation.opus` |
| waypoint_remove | 0xACDA34F4 | 6>12 | 0x110D4816 (hUD.awc) | 1.326 | `assets/sounds/MAP_MENU_SOUNDSET/waypoint_remove.opus` |
| ? | 0x13D24812 | 6>12 | 0x1C1566BA (hUD.awc) | 0.326 | `assets/sounds/MAP_MENU_SOUNDSET/0x13D24812.opus` |
| ? | 0x35338D3A | 6>12 | 0x18B35EA1 (hUD.awc) | 0.453 | `assets/sounds/MAP_MENU_SOUNDSET/0x35338D3A.opus` |
| ? | 0x72EE52B6 | 6>12 | 0x1EFEC0F8 (hUD.awc) | 2.171 | `assets/sounds/MAP_MENU_SOUNDSET/0x72EE52B6.opus` |

#### HUD_Toast_Soundset
| Sound | joaat | Object path | Wave (stream id) | Length s | File |
|---|---|---|---|---|---|
| collectible_update | 0x13F721AC | 6>2>14>12 | 0x1E9A6788 (hUD.awc) | 0.691 | `assets/sounds/HUD_Toast_Soundset/collectible_update_0.opus` |
| collectible_update | 0x13F721AC | 6>2>14>12 | 0x167ECFF (hUD.awc) | 0.691 | `assets/sounds/HUD_Toast_Soundset/collectible_update_1.opus` |
| ? | 0xC0902AEB | 6>48>12 | 0x90E9E50 (hUD.awc) | 1.792 | `assets/sounds/HUD_Toast_Soundset/0xC0902AEB.opus` |
| ? | 0xE82218CD | 6>48>12 | 0x90E9E50 (hUD.awc) | 1.792 | `assets/sounds/HUD_Toast_Soundset/0xE82218CD.opus` |

#### PHONE_APP_SOUNDSET
| Sound | joaat | Object path | Wave (stream id) | Length s | File |
|---|---|---|---|---|---|
| ACCEPT | 0x5DAFDC72 | 14>6>6>12 | 0x1AB1028A (hUD.awc) | 0.803 | `assets/sounds/PHONE_APP_SOUNDSET/ACCEPT.opus` |
| BACK | 0x37418674 | 14>6>6>12 | 0xE8E8792 (hUD.awc) | 0.407 | `assets/sounds/PHONE_APP_SOUNDSET/BACK.opus` |
| BUMPER_LEFT | 0x94C04065 | 14>6>6>12 | 0x1A621FE5 (hUD.awc) | 0.067 | `assets/sounds/PHONE_APP_SOUNDSET/BUMPER_LEFT.opus` |
| BUMPER_RIGHT | 0xBE530FA2 | 14>6>6>12 | 0xBFE3109 (hUD.awc) | 0.057 | `assets/sounds/PHONE_APP_SOUNDSET/BUMPER_RIGHT.opus` |
| CONFIG_LEFT | 0x44958A39 | 14>6>6>12 | 0x4E92E10 (hUD.awc) | 0.093 | `assets/sounds/PHONE_APP_SOUNDSET/CONFIG_LEFT.opus` |
| CONFIG_RIGHT | 0x6136D07B | 14>6>6>12 | 0x4E92E10 (hUD.awc) | 0.093 | `assets/sounds/PHONE_APP_SOUNDSET/CONFIG_RIGHT.opus` |
| NAV_DOWN | 0xABA68430 | 14>6>6>12 | 0x12FEBFD6 (hUD.awc) | 0.058 | `assets/sounds/PHONE_APP_SOUNDSET/NAV_DOWN.opus` |
| NAV_ERROR | 0x44DE791C | 14>6>6>12 | 0xBB89A4A (hUD.awc) | 0.763 | `assets/sounds/PHONE_APP_SOUNDSET/NAV_ERROR.opus` |
| NAV_LEFT | 0x4D99BF9C | 14>6>6>12 | 0x1A25FB5 (hUD.awc) | 0.230 | `assets/sounds/PHONE_APP_SOUNDSET/NAV_LEFT.opus` |
| NAV_RIGHT | 0x4C3FE1E7 | 14>6>6>12 | 0x0180708 (hUD.awc) | 0.258 | `assets/sounds/PHONE_APP_SOUNDSET/NAV_RIGHT.opus` |
| NAV_UP | 0xDCC558BB | 14>6>6>12 | 0x12FEBFD6 (hUD.awc) | 0.058 | `assets/sounds/PHONE_APP_SOUNDSET/NAV_UP.opus` |
| OPTION | 0x6AB4C06D | 14>6>6>12 | 0x49861CA (hUD.awc) | 0.318 | `assets/sounds/PHONE_APP_SOUNDSET/OPTION.opus` |

#### HUD_WANTED_STARS
| Sound | joaat | Object path | Wave (stream id) | Length s | File |
|---|---|---|---|---|---|
| Evaded | 0xB3B4C6B9 | 6>12 | 0x16D3FA46 (hUD.awc) | 11.179 | `assets/sounds/HUD_WANTED_STARS/Evaded.opus` |
| appear | 0x200EA318 | 6>48>14>6>14>12 | 0x6B1292E (hUD.awc) | 3.755 | `assets/sounds/HUD_WANTED_STARS/appear_0.opus` |
| appear | 0x200EA318 | 6>48>14>6>14>12 | 0x21A9FF6 (hUD.awc) | 3.755 | `assets/sounds/HUD_WANTED_STARS/appear_1.opus` |
| appear | 0x200EA318 | 6>48>14>6>14>12 | 0xC66788F (hUD.awc) | 4.519 | `assets/sounds/HUD_WANTED_STARS/appear_2.opus` |
| appear | 0x200EA318 | 6>48>14>6>14>12 | 0x34F2662 (hUD.awc) | 4.519 | `assets/sounds/HUD_WANTED_STARS/appear_3.opus` |
| ? | 0x1C542E58 | 6>12 | 0xBF8B6B5 (hUD.awc) | 6.347 | `assets/sounds/HUD_WANTED_STARS/0x1C542E58.opus` |
| ? | 0x280A62E5 | 6>48>12 | 0x1AC1623B (hUD.awc) | 11.755 | `assets/sounds/HUD_WANTED_STARS/0x280A62E5.opus` |
| ? | 0x3A62E3DB | 6>12 | 0x887D097 (hUD.awc) | 6.763 | `assets/sounds/HUD_WANTED_STARS/0x3A62E3DB.opus` |
| ? | 0x8671B255 | 6>48>12 | 0x9CF0E99 (hUD.awc) | 13.483 | `assets/sounds/HUD_WANTED_STARS/0x8671B255.opus` |
| ? | 0x86787592 | 6>12 | 0x10EBFC51 (hUD.awc) | 15.189 | `assets/sounds/HUD_WANTED_STARS/0x86787592.opus` |

Rows marked `(end class N)` in the TSV: class 20 = synth reference (see 3.1); class 6 = empty wrapper (silent);
class 15/16/8/7 = chains the script does not follow yet. [C counts / I meaning]

## 5. Mapping to menus [C]
`uiFeedbackContext` files (pass 2) pick the set and sound names: `DefaultSoundSet` + `uiSoundNavigationFeedback
{InputStyle, Direction, sound {SoundName, SoundSet}}`. Pause menu: VERTICAL → NAV_UP/NAV_DOWN, HORIZONTAL → NAV_LEFT/RIGHT,
PAGE_PRIMARY → BUMPER_LEFT/RIGHT, then ACCEPT, BACK, NAV_ERROR … all in PAUSE_MENU_SOUNDSET (table above).

| Interaction | Set → sound | Wave | Length |
|---|---|---|---|
| Move focus in any frontend list | PAUSE/SETTINGS/MAP/SHOP → NAV_UP/DOWN | hUD `0xBCA6F86` | 92 ms |
| Change tab (LB/RB) | → BUMPER_LEFT/RIGHT | same tick | 92 ms |
| Slider / stepper in Settings | SETTINGS_MENU_SOUNDSET → CONFIG_LEFT/RIGHT | hUD `0x1F706B1` | 19 ms |
| Confirm | → ACCEPT | hUD `0x1E21AD69` | 405 ms |
| Back / close | → BACK | hUD `0x12FF534E` | 214 ms |
| Blocked input | → NAV_ERROR | hUD `0xD75B0B1` | 1.44 s |
| Reset to defaults / delete / hold-confirm | → RESTORE_DEFAULT, RESTORE_ALL, DELETE, HOLD_ACCEPT | hUD `0x6677DAF` | 469 ms |
| Set waypoint on the map | MAP_MENU_SOUNDSET → WAYPOINT_SET | hUD `0x110D4816` | 1.33 s |
| Phone app list move | PHONE_APP_*_SOUNDSET → NAV_UP/DOWN | hUD `0x12FEBFD6` | 58 ms |
| Collectible toast | HUD_Toast_Soundset → collectible_update | 2 variations | 691 ms |

## 6. Playing them from a mod
| Route | Calls | Status |
|---|---|---|
| Script natives | `_AUDIO_SOUND_SET_CREATE(joaat(set))` 0x4B41572D497CC750 → slot (4-slot pool); `_AUDIO_SOUND_SET_SOUND_CREATE(slot, joaat(sound))` 0x89D2DB8B713E6164 → sound (16-slot pool); `_AUDIO_SOUND_SET_SOUND_PLAY_FRONTEND(sound)` 0x313C58355FADCAEA; then `_AUDIO_SOUND_SET_SOUND_CLEANUP` / `_AUDIO_SOUND_SET_CLEANUP` | [3P openrage natives DB, exe-behaviour-medium]. 46 of 738 game scripts import PLAY_FRONTEND [C, `script_natives_all.tsv`]. Not seen in a mod yet |
| Engine function | `PlaySoundFrontend(u32 joaat(sound), const char* set, u8 load)` at `0x1443DD870` | [3P] used by bbc-mods (Xbox build); same signature live-tested in ML6 on PS5 |
| Own playback | decode the `.opus` files here and play through XAudio2 (vicehook's route) | works, but it is a copy, not the game mixer |

## 7. Open
- Class 15, 16, 8 and 7 chains, and the schema-20 synth records, are not followed. [?]
- 513 entry names in UI sets are still hashes; brute force (4,000-token vocabulary, 1–2 tokens, ≈32 M candidates) found 71. [?]
- 64 unnamed soundsets also use hUD/frontend waves (listed in the TSV with hashes). [?]
- Wrapper header field `(0,1)` size rule. [?]

## 8. Search log (pass 3, sounds)
| Source / query | Hits |
|---|---|
| audio.rpf TOC walk (nested) | 7,283 entries: 103 packs, 7,162 ADAT, 18 metadata |
| names containing front/menu/hud/phone/… (archive names) | 46; UI banks: hUD, frontend.{player_switch, focus_mode, player_warp, camera_pan_up_down}, aTM, props.payphone, mobile.phone.generic.legacy |
| joaat of 16 known set/sound names in the 18 Core.Metadata files | 13 found, all in `#15` (PAUSE/SETTINGS/MAP also in `#3` game objects) |
| class-49 soundsets in `#15` | 5,590 |
| soundset names resolved: layouts + exe strings (91) + NotHGM community (1,731,560 rows) + work/names.tsv (694,761) + brute force | 53 |
| UI soundsets (name regex or hUD/frontend leaves) | 98 (34 named) |
| brute force, sound entries | 71 accepted of 165 hits (sets: only `*_sounds`/`*_soundset` accepted) |
| story000.rpf `audio/story000.metadata` (11 entries) | 0 of PLAYER_SWITCH_CUSTOM / HUD_Map_Expand / Text_Alert |
| native DBs, "SOUND" names: openrage merged / labels / OnlyMoisties / NotHGM | 38 / 4 / 0 / 32; `SOUND_SET` 15 / 0 / 0 / 14; PLAY_SOUND 2 / 0 / 0 / 2 |
| game scripts importing 0x313C58355FADCAEA | 46 of 738 |
| decompile (`src/…/game/audio`) `soundset|sound_set` | 5 in 4 files (Phone_SoundSet_Default, PLAYER_SWITCH_CUSTOM_SOUNDSET, HUD_Toast_Soundset, TIME_LAPSE_SOUNDSET ×2); full-tree search timed out |
| mod source: `313C58355FADCAEA` | 28 files (vicehook, Kerosene, VISE, DBs); `PLAY_FRONTEND` 7; `soundset` 45 (bbc-mods, ML6, menyoo-dx12, VISE, sdk); `PlaySound` 33; `xaudio2` 31 |
| PortWatch `api/lab/mods` (289 mods) body / name+summary | sound 36/4, audio 30/6, soundset 0/0, frontend 0/0, sfx 1/0, awc 0/0 |
| Opus validation (Chromium decodeAudioData via a 127.0.0.1 server on `assets/sounds`, stopped after) | 456 / 456 decoded, 0 silent |

Credits: GTA6-Asset-Info (formats 17/18, structure 03; documentation), nineforge0/forge9 + 0x000NULL/vicerpf via `rpf9tool.py`,
HolyRoses/gta6-explorer `audio_ogg.py` (read for the pre-skip note), NotHGM/gta6-hash-database, openrage name/native lists
(data only), fxceless/bbc-mods and ClumsyPandal1/ML6 (read only), RFC 6716 / 7845 / 3533.
