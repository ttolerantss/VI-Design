# License plates in GTA VI (Xbox Series build 1.0.2.1)

Scope: how plates are built, what decides them, and how to change them from a mod. Target is larpcity/VODKA, with VISE as fallback.

Nothing here was run in the game. "Proven" means read directly from the game data or the game's machine code, or matched to an in-game screenshot. "Inferred" and "untested" are marked.



## Short answers

1. **Designs.** 95 plate records, 94 different backgrounds. 38 are sold in the mod shop; the rest only appear on spawned vehicles. There are plates for Leonida City, County, State and State Trooper, plus US Government. There is no fire plate, temporary paper plate, trailer plate, boat plate or aircraft plate.
2. **Text.** Eight characters, A–Z, 0–9 and space, drawn by the plate's shader from one of two font textures. Most Leonida plates read like `CN2  94T`, with two blanks in the middle so the picture shows.
3. **Who gets what.** Weighted "recipes" in the vehicle data. Normal Leonida traffic is 52% oranges, 28% bass, 20% flamingo. Some vehicles, presets and story cars have fixed designs or fixed text.
4. **Geometry.** One shared car plate model and one shared bike plate model. Most cars have a rear plate only. Frames and mounts are separate parts.
5. **Gameplay.** Registering a stolen car at Moses' garage or Pay 'n' Spray gives it a new random number. The mod shop changes the design only. I found no data or script that links the plate *text* to police recognition.
6. **Natives.** GTA V's get/set plate text and index natives are gone. Style is now a mod item. Text has a reset native but no set native.
7. **Modding.** Custom text works today through internal game functions, and existing mods do it. Replacing a design is a texture replacement. A brand-new design is possible in principle but untested.

## Recommended routes

| Goal | Route | Status |
|---|---|---|
| (a) Custom text | At any time: call `SetPlateText`, then `ApplyPlateShader`, then copy the 8 bytes to the mod component (see [Runtime text](#runtime-text)). For a car you have just spawned, vicehook's plate function is simpler: call it right after the spawn. | The first is the same sequence the game's own reset native uses (proven from code), and VISE and menyoo ship it. vicehook reports the second working in game on larp. |
| (b) Replace a design | Make a `.dgtex` replacement for the design's albedo (512×256 BC1) and put it in `mods/textures`. | Tooling exists. VISE's docs say a full in-game check had not been done, and I have not tried it on plate textures. |
| (c) Brand-new design | Add a texture to the plate pool, then add a plate record, feature and mod to the in-memory catalogs at load. | Untested. BikeStripper already adds vehicle parts to the same kind of catalog in memory. |
| (d) Agency plates | Fit the existing City/County/State/Trooper mod to your vehicle, or replace the texture of one of those designs. For one plate per agency, you need (c). | The fitting route is what vehicle recipes do. Doing it from a mod is untested here. |

Start with (a) plus (b). They need no new game records. Remember that (b) changes that design on every vehicle that wears it, so pick a rare one, such as `sp_palusdei_01`.

## 1. Designs

Full list: `data/designs.csv` (index, names, hashes, texture store, font, text format, mod and item hashes). Images: `previews/designs/` (bare) and `previews/with-text/`.

Source: `packs.rpf` → vehicle metadata `_common/plates`, 95 records of type `CVehiclePlateData`.

| Index | Group | Mod shop tab |
|---|---|---|
| 0 | `default`, same art as #4 | |
| 1–6 | Leonida: Oranges, Bass, Flamingo, Classic White, Green, Red | STANDARD |
| 7–12 | Gloriana: three modern, three classic | STANDARD |
| 13–17 | Alderney, San Andreas, Liberty City, New Austin, North Yankton | |
| 18 | US Government | |
| 19–28 | Slogans and conspiracy | |
| 29–38 | Schools | SCHOOL |
| 39–42 | Veterans, troops, Mile Zero | |
| 43–54 | Brands and causes, including Support Firefighters (#53) and Supporting Our City's Heroes (#54) | |
| 55–61 | Sport | SPORT |
| 62–70 | Wildlife | WILDLIFE |
| 71–77 | US military | |
| 78–83 | Giorgio Gallo dealer plates | |
| 84–87 | Leonida City, County, State, State Trooper | |
| 88–94 | Dealer sale inserts with no number ("Gas Saver" and so on) | |

The shop tabs match published guides: 12 Standard, 10 School, 7 Sport, 9 Wildlife ([All Things How](https://allthings.how/gta-6-how-to-change-license-plate/), [GamerTweak](https://gamertweak.com/how-to-swap-plates-gta-6/)). Listed prices are $55, $80, $105 and $130, plus $5 for a frame ([games.gg](https://games.gg/grand-theft-auto-vi/guides/how-to-change-car-plates-in-gta-6/)). I took prices from the guides, not the game data.

**Textures.** Each design has one 512×256 BC1 colour texture and one BC5 normal map. The 94 colour textures use only 19 normal maps. The colour textures are in `data/ttdb/vehicles/ttdb_vehicles_loose_0_1.ttpf` and `ttdb_vehicles_loose_1_1.ttpf`. There are no masks and no tint field in the plate record.

**Naming.** For most designs the names follow this pattern, where `<stem>` is for example `leo_modern_01`:

- mod for cars: `front_rear_lplate_<stem>`; for bikes: `lplate_motorbike_<stem>`
- shop item: `vehiclemod_` + the mod name
- feature: `lplate_<stem>`
- texture: `veh_plate_<stem>_ab`. This holds for the state, Giorgio Gallo and most dealer designs. The specials, government and police textures use other names I did not recover, so use the 64-bit hash in the CSV.

Stems for #0, #13–17 and #26 are unresolved. Every other stem matched at least two independent hashes.

**Reflective setting.** There is one, but not per design. The plate shader (hash `0x0B11A70E`) has a `RetroReflectionTex` slot (`0xD9511328`), and the car plate model fills it with texture key `0x27CCCC1EC0CAFC5E`. The plate records have no reflective field, so unlike vehicle decals you cannot set it per design in data. That texture was not in my texture index, so I could not view it.

## 2. Text

**Fonts.** Two 512×256 distance-field atlases, 16×4 cells of 32×64: 0–9, then A–Z. Cells 36–39 are blank "random" cells and cell 63 is space. The shader's own values agree (`NumLetters` 16×4, `DistMapCenterVal` 0.5). See `previews/fonts/`.

| Font | Colour hash | Normal hash | Used by |
|---|---|---|---|
| Modern (thin) | `0xC7E5C681116A9F17` | `0xB853411731994523` | most designs |
| Classic (slab) | `0xB2F55F10299D90D3` | `0x213040FEAF774D19` | #0, #4–6, #10–12 |

The normal maps give the raised look (`FontNormalScale` is 1.0).

**Placement and colour.** 14 font formats set the text box, the text colour and the outline: `data/font_formats.csv`. The usual box is x 0.063–0.937, y 0.288–0.696 of the plate. Colours are stored ABGR (inferred: it is the order that gives red text on the red-printed plate).

**Random patterns** (`data/text_formats.csv`; `_` is a blank):

| Pattern | Format | Used by |
|---|---|---|
| `[A-I][A-Z]#__##[A-Z]` | `0xA1E34435` | almost all Leonida designs, modern Gloriana and State Trooper |
| `_AA_###_` | `0x0A888000` | classic Leonida and Gloriana |
| `AAA_####` | `0xBE9C30AB` | Alderney, San Andreas, New Austin, North Yankton |
| `AA#A###A` | `0x256FA87C` | Liberty City, default |
| `########` | `0xF2D080AE` | US Government, Leonida City, County, State |
| `_AAA###_`, all blank | `0xE307D5CF`, `0x22DBE1B3` | no design uses them |

The generator never puts W in the first position (it becomes X). It also checks each result against a blocked-word table and re-rolls, up to four more times.

**Characters.** Lower case becomes upper case. Any other symbol becomes one of the blank cells. Text shorter than eight is centred. These rules come from the disassembly of `SetPlateText`.

**Check against the game.** I drew `CN2  94T` on the oranges design from these values alone and compared it with the [mod-shop screenshot](https://static.allthings.how/wp-content/uploads/2026/11/05-plates-leonida-oranges-applied.webp). Font, position and spacing match. I found no clear photo of a police plate to compare.

## 3. What decides a vehicle's plate

A vehicle's design is a mod in slot `plate_front_rear`. Its text is either a mod in slot `plate_text` (`0xA622A940`) or random. Both are chosen by recipes when the vehicle is built, or listed in a preset.

Main recipes (all weights in `data/recipes.csv`):

| Recipe | Result |
|---|---|
| `0x4B3F6731` | oranges 52, bass 28, flamingo 20. The most common: used by 94 vehicles |
| `0x0116AC8D` | Leonida modern 70, Gloriana 20, five other states 2 each |
| `0x6115B9B7` / `0xBC553879` | modern cars in Leonida / Gloriana, with special designs mixed in for Leonida |
| `0x2BDB0561` / `0xDE658C47` | the classic-car versions |
| `0x1E98F373`, `0x8556DE17`, `0x9B6CB032`, `0x60E8B414` | always City, County, State, State Trooper |
| `0x7DCF8976` (car), `0xE23F0CDA` (bike) | always US Government |

Tags steer this: `lplate_modern`, `lplate_classic`, `lplate_motorbike_modern`, `lplate_motorbike_classic`, and `lplate_blocked`, which sits on emergency vehicle recipes. The Leonida and Gloriana region tags are inferred from which plates they give.

**Fixed text.** 722 stored strings in `data/fixed_texts.csv`: 425 shared ones (random-looking and vanity, such as `THG  LYF`) and the rest on individual vehicles. Themed recipes use a vanity text 25% of the time. A few strings run to 9 or 10 characters; only eight fit.

**Police, fire and government** (`data/government_plates.csv`, 318 recipes and presets on 25 vehicles):

- City and County plates cover nearly all marked police vehicles. County recipes carry tags for Kelly, Leonard, Vice-Dale, Mariana and Lummox. All counties share one design.
- State Trooper: recipes on `buffalo6`, `montagne` and `sovereign107`, and one `stanierg2` preset.
- `firetruk2` uses County (six recipes) and City (one). `ambulance2` uses County and State. The older `ambulance` uses normal civilian plates.
- Fleet-number mods (`_common/sign_emg_numbers`, 150 of them) each also carry a three-digit string of the same type as plate text, such as `558`. So a marked police car's plate probably shows its roof number. Inferred, not seen in game.

**Coverage.** 242 of 327 vehicle files reference a plate design or plate recipe. The other 85 are mostly boats, aircraft, bicycles, trains and plant. See `data/vehicle_assignment.csv`.

**Boats and aircraft** use painted lettering instead: `_common/sign_boat_numbers`, `sign_boat_names` and `sign_flight_numbers`. These use ordinary fonts, not the plate system.

## 4. Geometry

| Part | Model | Notes |
|---|---|---|
| Car plate | `veh_plate_1` (+ `_mid`, `_hi`) | 0.293 × 0.145 m, one mesh, plate shader |
| Car plate variants | `veh_plate_1_light`, `_med`, `_hvy` | Same shape and shader values. Only one per-vertex channel differs. 88 vehicles select one through their chassis mod. Purpose unknown |
| Bike plate | `veh_bike_plate_01` (+ `_med`) | 0.191 × 0.107 m; mesh 1 is the plate face |
| Mounts and frames | `veh_platemount_1`, `veh_plateframe_1`, `cmn_pframe_lr_01`–`14` | the 14 custom frames are shop items |

- **Attachment.** Bones `plate_f` and `plate_r`, or `mod_plate_f` and `mod_plate_r` when a bumper moves the plate.
- **UVs.** The artwork covers the whole 0–1 range, so the preview images are the full plate face.
- **Front plates.** Off by default. A trigger turns them on (`0x2AEF799D`, feature `0x4958BC77`). The five other-state designs switch the front plate on through a related feature (`0x42BEB2EF`).
- **Removing a plate.** The game has a "no plate" mod (`0x6ACCED78`) and hide triggers for front (`0x503C4352`) and rear (`0x68BD62CA`). [BikeStripper](https://github.com/admmurph/BikeStripper) hides the bones instead.
- **Dirt.** The shader has dirt, mud and dust inputs, so plates can get dirty. All start at 0 in the model.
- I found no plate-specific broken or bent model.

## 5. Gameplay

- **Registering** a stolen car is described in game as "Swap plates and register this vehicle as yours." In the scripts, the four functions that call the plate reset native do it alongside other work: two clear the wanted level and police records, and two remove the vehicle's Tracker mod.
- **Mod shop.** Design and mount only. You cannot type text.
- **Police.** Officers have lines about "running the plates", and patrol cars can carry plate readers (`cmn_police_plate_reader_01a`–`d`). The readers are cosmetic parts in the data. I found no native or script that reads a plate's text, so I would not expect changing the text alone to affect a wanted level. The engine code was not fully searched, so treat this as unproven.
- **Unused or cut leads.** Text exists for a "Plate Changer" tool (`tool_plate_changer`) and for changing plates at a safehouse. No script in the two sets I searched pushes the tool's hash.
- One script function lists the Gellhorn Raceway plate items next to other items, probably rewards or unlocks (not traced).

## 6. Natives

Full table: `data/natives.csv`.

| Native | Use |
|---|---|
| `0x326D86CE4371B078` `GET_VEHICLE_PLATE_TYPE(Vehicle)` | The code returns 3 (no plate data), 0 or 2. In GTA V, 0 is front and rear, 2 is rear only |
| `0x627BE048D91DF1C7` (Vehicle) | Gives the vehicle a new random number and removes a fixed plate text. Databases label it as an appearance or texture reset; the disassembly shows it is the plate |
| `0xF8D9720AB9633C40` (Vehicle, item) | Fit a mod item, including a plate design |
| `0xBAF45734DD937C4E` (Vehicle, item) | Remove a mod item |
| `0x5F92584040AFFA8B` (Vehicle, slot) | Item now in a slot |
| `0x0E0FD900737C79F8`, `0xE51D7285C47A12D1` | List a slot's items |

GTA V's `GET/SET_VEHICLE_NUMBER_PLATE_TEXT`, `..._TEXT_INDEX` and `GET_NUMBER_OF_VEHICLE_NUMBER_PLATES` have no match by name or by hash in any of the three databases.

Fitting by item only works for designs that have an item. The City, County, State and Trooper **car** mods have none, though their bike versions do. For those, use the internal add-mod function that Kerosene calls (RVA `0x03D1E560`, takes a mod hash).

## 7. Modding detail

### Runtime text

Addresses are RVAs for 1.0.2.1 only.

| Function | RVA |
|---|---|
| Get visual component from entity id (vehicle + `0x9C`); owner at `+0x08` | `0x04EC8C40` |
| Get plate data from owner | `0x0037D880` |
| `SetPlateText(plateData, ascii, 0, 8)` | `0x038A34C0` |
| `ApplyPlateShader(owner, plateData)` | `0x03D3B2B0` |
| Get mod component from entity id | `0x04E68150` |
| Read plate text | `0x012941F0` |
| Plate setup when a vehicle is built | `0x01293F30` |

Plate data holds eight glyph numbers at `+0x80` and the plate record at `+0x88`. The mod component keeps the text at `+0x508` and a flag at `+0x510`.

**A conflict between mods, explained.** vicehook says text only works if set within about a second of spawning. VISE, menyoo and [VanIty](https://github.com/properrrr/VanIty) change it at any time. Both are right. During setup the game reads `+0x508` once, so writing there later does nothing by itself. To change a plate that is already drawn you must also set the glyphs and re-apply the shader, which is exactly what the game's reset native does. If the vehicle has a fixed text mod, remove it too, or it wins at the next setup.

### Replacing a design

1. Find the design's `albedo_hash64` and `store` in `data/designs.csv`.
2. Draw a 512×256 image. Keep the text band (y 29–70%) readable and leave the middle quarter for a logo.
3. Build a `replace` file with VISE's [texture tool](https://github.com/letilav0/VISE), using that pool and hash.
4. Put it in `mods/textures`. This needs the `vise-textures` plugin. Whether that plugin loads under VODKA was not tested.

To move or recolour the text you would edit the design's font format in memory. Those records are shared between designs.

### Adding a design

You need a new texture in the pool, a `CVehiclePlateData` record, a feature pointing to it (type `0x27118382`), and a `CVehicleModData` in slot `plate_front_rear` whose elements copy an existing design's. To be random on vehicles it must also be in a recipe. The game finds plate records and formats by searching sorted in-memory catalogs by hash, so new entries must keep that order. I found no fixed limit on the number of designs, but did not test one.

### Agency plates

Fit City `0x56DFECD0`, County `0x9E57E129`, State `0xE2B5D2CF`, Trooper `0x6DD5E616` or US Government `0x8B99F1D5` with the add-mod function, then set the text to the unit number.

## Not proven, needs an in-game test

- Replacing a plate texture through `vise-textures`, and doing so on VODKA.
- Adding a new plate record at runtime.
- Whether police plates show the fleet number.
- What the `_light`, `_med` and `_hvy` plate models are for.
- Whether plate text affects police recognition at all.
- The reflective texture's look and whether replacing it works.

## Search log

| Source | Searched for | Result |
|---|---|---|
| `packs.rpf` vehicle metadata: `_common` plates, plate_texts, plate_text_controls, plate_recipes, police_platereaders, modtypes, sign_* | all records | 95 designs, 14 font formats, 7 text formats, 722 fixed strings (with vehicle files) |
| 327 vehicle metadata files | plate slots, mods, recipes, triggers | 242 with plates |
| Item catalog (27,114 items) | plate items | 107 of 177 plate items present; names found for the 38 shop designs |
| `levels.rpf` vehicle folders (46,501 entries) | plate, frame, mount models | 62 models extracted |
| Texture stores (352,417 textures) | all plate and font hashes | 117 of 117 found; reflective texture not found |
| English text (323,915 lines) | plate, registration | mod shop, registration, dialogue lines |
| Script disassembly: `Shared`, `gamemodes_story000` only | plate natives, 1,384 plate hashes | reset native 4 calls; preset plate type 3 calls; `GET_VEHICLE_PLATE_TYPE` 0 calls |
| openRAGE `natives-gta6-merged.json` | PLATE / 6 GTA V hashes | 2 / 0 |
| NotHGM hash database | PLATE / 6 GTA V hashes | 1 / 0 |
| OnlyMoisties native db | PLATE / 6 GTA V hashes | 0 / 0 |
| [gta-6-decompile](https://github.com/q8j-dev/gta-6-decompile) | 14 functions | 6 recovered; the others are not in the copy I had, so I disassembled the exe |
| Mod source: VISE, vicehook, Kerosene, menyoo-dx12, VanIty, BikeStripper, Octane, Riptide | plate handling | text: VISE, vicehook, menyoo, VanIty; style: menus through mod items; hiding: BikeStripper |
| [PortWatch mods API](https://portwatch-vi.xyz/api/lab/mods) (323 mods) | plate, livery | one plate mod (VanIty), one plate-removal mod (BikeStripper) |
| Web | designs, registration, police plates | guides linked above. gta.wiki refused image downloads, so police plates have no photo check |

Not searched: the other script archives, and the engine's police perception code.

## Files

- `data/` designs, font_formats, text_formats, fixed_texts, recipes, vehicle_assignment, government_plates, frames_mounts_other_mods, natives
- `previews/` contact sheets, `designs/`, `with-text/`, `fonts/`
- `scripts/` the scripts used. They expect already-decoded metadata and extracted models at the paths near the top of `common.py`, `mdl.py` and `comp.py`; build order is `tex2`, `veh`, `build`, `build2`
- `NOTICE.md` the extracted artwork is for private reference only
