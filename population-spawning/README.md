# How GTA VI picks and spawns vehicles and peds

Xbox Series build 1.0.2.1. Nothing here has been tried in the game by this project.

Labels: **[data]** read from game files. **[code]** read from the game's code by the native database, or from mod source. **[community]** tested in game by someone else. **[inferred]** fits the evidence, not shown. **[untested]** nobody has tried it as far as I found.

## Short answer

- Police cars are not in the traffic groups. None of the 137 traffic schedules contains one. **[data]** A community mod found the same from the other side: raising traffic density never brought more police. **[community]**
- The police area you are in decides the agency. The agency swaps a general request ("police_offroad") for its own vehicle set. The set names the car and the tags for its recipe. The recipe rolls the livery. **[data]**
- A new police Montagne livery is therefore one more option, with a percentage, in the livery slot of an agency's recipe. That gives **area and share**.
- **An exact number** ("never more than three") has no simple data setting. Use a plugin for that, or hand-placed parking spots.
- Try the plugin route first (route C) with a livery the game already has. Then try the data route (route A) for the real livery.

## The Montagne chain, worked through for Vice City

| Step | Record | Value |
|---|---|---|
| 1. Area | polygon `region_vicecity`, component 0x9f84d0ae | faction `LawViceCity`, dispatch response 0x5b6323db |
| 2. Request | dispatch, a parking spot or a script | asks for a set such as `police_offroad` |
| 3. Agency's set | `platform:/data/ai/wanted/factions`, `ModelSets` | `police_offroad` -> 0xa8480f65 |
| 4. Car | `VehicleModelSets_Custom`, set 0xa8480f65 | `montagne`, weight 1, tags `police` + `AREA_VICECITY` |
| 5. Recipe | `montagne/vehicleinfo` | the only recipe with both tags: `MONTAGNE_POLICE_VCPD` 0x77cbf166 |
| 6. Livery | recipe slot `livery` | 0xb692b4df 65%, 0x87e79dd1 35% |
| 7. Paint and extras | `dependentRecipes`, `childRecipes`, other slots | matching paint, unit numbers, bull bar, police equipment |
| 8. Crew | faction ped set `dispatch_police` -> 0xb2983d16 | man 1.0, woman 0.1, so about 91% / 9% |

Checked two ways: native 0x285428D440A82814 does step 3 in code (general set in, the agency's own set out), and I matched the tags of every police Montagne set against all 52 Montagne recipes. Each area tag pair matches exactly one recipe.

### Which agency uses the Montagne for what

| Agency | Montagne used for | Recipe |
|---|---|---|
| Vice City | off-road, light tactical, `police_montagne`, half of `police_patrol` | VCPD |
| Key Lento | off-road, `police_montagne`, half of `police_patrol` | KEYLENTO |
| Vice-Dale County | half of `police_patrol` | VICEDALE |
| Airport | off-road, `Police_Tactical`, `police_montagne` | VICEDALE |
| Kelly County, Ambrosia | light tactical; `Police_Tactical` and `police_montagne` | KELLYCOUNTY; KELLYCOUNTY_4_STAR |
| Leonard County, Waning Sands | same split | LEONARDCOUNTY; LEONARDCOUNTY_4_STAR |
| Belville | `Police_Tactical`, `police_montagne` | LEONARDCOUNTY_4_STAR |
| Port Gellhorn | `Police_Tactical`, `police_montagne` | KELLYCOUNTY_4_STAR |
| Coastguard, faction 0x3d9d98a5 | light tactical, `Police_Tactical` | KELLYCOUNTY; KELLYCOUNTY_4_STAR |
| Mariana, Lummox, Vice Beach, Hamlet, Capri, Watson Bay, Grayson, Millport | never | none |

Full tables: `faction_vehicle_sets.csv`, `faction_ped_sets.csv`, `law_areas.csv`.

### Livery shares by recipe **[data]**

| Recipe | Normal | 4 star | 5 star |
|---|---|---|---|
| VCPD | 0xb692b4df 65, 0x87e79dd1 35 | 40 / 40 / none 20 | none |
| KELLYCOUNTY | 0x6f1a2174 90, 0xe0b8b562 10 | 0x71eb6445 100 | 0xe0b8b562 100 |
| VICEDALE | 0x95751f71 65, 0x02e0f0ad 35 | 35 / 30 / none 35 | none |
| KEYLENTO | 0x3d690294 42, 0xfec0d8ca 43, 0xab9c92fd 10, 0x8e65deb6 5 | 0x3d690294 80, 0x8e65deb6 10, none 10 | none |
| LEONARDCOUNTY | 0x6314f401 100 | 0xbb80d2f4 100 | 0xf2986de8 100 |
| HIGHWAYPATROL | 0x43d8da44 100 | - | - |
| NATIONALCOASTGUARD | 0x66413f71 100 | - | - |

The recipe also stores a **deck**: a shuffled list of option numbers. VCPD has 20 cards, 13 of option 0 and 7 of option 1, which is 65/35. All 385 options I checked match their percentages. Change both together.

**Highway Patrol:** the recipe and four officer profiles exist, but no vehicle set names the recipe and no area polygon names the agency. I could not find where it spawns.

## Where police cars come from

1. **Dispatch** (wanted level). `data/dispatch`. See `dispatch_requests.csv`.
   - A `police_car` order tries sets in turn: off-road set if the terrain asks for it, then the star sets, then `police_sedan`.
   - The star sets apply only in Vice City and Vice-Dale. In Vice City they hold Buffalo, Lowline and Stanier, no Montagne.
   - So in Vice City a dispatched Montagne comes from off-road terrain or a light tactical order. Light tactical first appears in phase 4 (3 stars, **[inferred]**).
   - Vehicles spawn 250 to 425 m away.
2. **Parked at fixed points**. `scenarioregions`. 571 police vehicle points, 193 of which can give a Montagne. See `placed_police_vehicles.csv` for coordinates, hours, chance and set.
3. **Street events**. The `nie_*` files place some, for example at 19:00 to 03:00.
4. **Cruising patrols: not solved.** `police_patrol` is in every main agency's table, but no data file I decoded asks for it. Code probably does.

## Ordinary traffic

| Question | Where | How it works |
|---|---|---|
| Which cars | `levels/americas/popcycle` | schedule -> groups (`cars_sedan`, `Vans`...) -> vehicle sets with a percentage -> condition tags (`Used`, `Worn`...) with a percentage |
| Where | pop zone component 0x379b30ac | zone names its schedule. All 187 resolve |
| When | 12 values per group | adds up to 100 in every slot. Two-hour slots **[inferred]** |
| How many moving | pop zone component 0xd33f460e | 12-slot density, for example 100 90 30 30 50 100... |
| How many parked | same component | 100 parked, 50 low priority, 10 preassigned is typical |
| Car parks | `ai/carparks` | 1,492 car parks, 349 density tables |
| Placed car chance | component 0x1b317e14 | default chance plus overrides by time |
| Rare cars | component 0xfb502255 | set, hours, number of vehicles per time period, road types |
| Kept out of an area | component 0xcddaee80 | list of recipe tags not allowed there |

Tables: `traffic_schedules.csv`, `traffic_zones.csv`.

`0xfb502255` is the closest thing in data to "this many, here, at these hours". Whether it accepts a police set with a crew is **[untested]**.

Overall limits: vehicle budget native 0 to 2, and pools of 700 vehicles and 600 peds measured by VISE. **[community]**

## Tags: who supplies them

- **Recipe tags** describe the recipe: `BASE_RECIPE`, `SECONDARY_RECIPE`, `TYPE_*`, `SUBTYPE_*`, `AREA_*`, `COUNTY_*`, `BRAND_*`, `police`, `NOT_AMBIENT`.
- **The vehicle set asks for tags.** It has numbered layers: 0 is the base recipe, 2 a named recipe, 7 the agency or area. Layer 1 (0x7dcf8976) is not identified.
- **Zones remove tags** through 0xcddaee80. Time only changes shares.
- **Required and Blocked are about the driver.** VCPD requires `PoliceViceCityPD` and `VC_CRUISER`. Those tags are on officer profiles in `data/ai/poppedprofiles`. Officer profiles in turn require the vehicle tag `police`. **[data]** That the driver is what gets checked is **[inferred]**.
- Star tags: 0x300db776 = 1, 0x553fb86d = 2, 0x8d38a8f7 = 3, 0x5d2d61b8 = 4, 0x7c4a5af4 = 5. Meaning shown by the recipe names; the tag text is not cracked.

`cracked_names.tsv` lists 323 names. Every one hashes to its value. Hashes shown bare in these files are not cracked.

## Peds

Same pattern:

`faction ModelSets` -> ped set (weights) -> profile in `poppedprofiles` (model, loadout, health, tags, faction) -> model and outfit.

Street peds: `ai/popzonespawnerinfo` (751 entries with min and max count, chance, hours) and `ai/desiredpedinfohumans_*` (time window, set, percentage, outfit variation set).

**To add an officer variation:** add a profile that copies an existing one with a different model or outfit, then add it to the agency's ped set with a weight. Keep the tags, or the car and officer may stop matching. **[untested]**

## Three ways to add a variation

### A. Data edit, by area

Make the livery first (`docs\vehicle-liveries\README.md`, "Adding a livery": mod record, the spec's `usableMods`, texture, matching paint). Then, for Vice City at 20%:

1. In `montagne/vehicleinfo`, open `MONTAGNE_POLICE_VCPD`, slot `livery`.
2. Add the option. Set 52 / 28 / 20.
3. Replace the deck with 25 cards: 13 of 0, 7 of 1, 5 of 2, shuffled.
4. Add the matching entry to each `dependentRecipes` list, so the paint fits.

- **Good:** the game does the rest. Works for parked, dispatched and event cars.
- **Limits:** area means agency. For a smaller place, give a parking point its own set, or draw a new law polygon. Kelly's recipe also serves Ambrosia and the coastguard, and the 4 star one Port Gellhorn too.
- The star recipes for Vice City are separate, but no police set I found asks for them.

### B. Data edit, across the map

Do step A in these seven recipes: VCPD, VICEDALE, KEYLENTO, KELLYCOUNTY, KELLYCOUNTY_4_STAR, LEONARDCOUNTY, LEONARDCOUNTY_4_STAR. Add NATIONALCOASTGUARD if wanted.

That covers every place that already uses a police Montagne. Eight agencies never do. For those, add `montagne` with a weight to their sets in `VehicleModelSets_Custom`: share = its weight / total weight. For example, Lummox `police_patrol` 0xdb3c0dd2 holds Bison 1 and Stanier 1; Montagne at 0.5 gives 20%.

- Use layer 2 with a named recipe there. No Montagne recipe carries those agencies' tags.
- Adding a second recipe with the same tags, instead of a second option, is riskier. How the game chooses between two matches is unknown.

### C. Plugin, while the game runs

A ViceHook plugin for VODKA:

1. Look for newly created Montagnes with an officer or police parts.
2. Get the area with `_GET_JURISDICTION_AT_COORDS` 0x59419E5A4F5129FB. The area ids are in `law_areas.csv` (Vice City 0x53d45990).
3. Roll the share. Stop if the cap for that area is reached.
4. Add the livery with 0xF8D9720AB9633C40 (vehicle, livery hash). Read the slot back to check.
5. Remember each vehicle handled so it is never rolled twice.

- **Good:** true caps, any area shape, no game files changed, easy to remove.
- **Limits:** only liveries the game already has, until a new one is added by data. Cars can change in view if caught late.
- **Known traps [community]:** a whole preset only took on a car that had just been created. The police kit refuses paint, so pick a livery that suits the paint already there. Sorry Officer gets round this by starting from the civilian kit, but then the game no longer counts it as a police car.

**To get more police cars**, not just dressed ones, the plugin must create them. Two mods do so: Sorry Officer creates agency patrols with liveries by area, and splitpath-kerosene swaps passing cars for 3 to 16 patrols.

### Which one

| | Area | Share | Exact number | New livery | Files changed | Risk |
|---|---|---|---|---|---|---|
| A | agency | yes | no | yes | 1, plus texture | loading not proven |
| B | whole map | yes | no | yes | 1 or 2, plus texture | loading not proven, more edits |
| C | any shape | yes | yes | existing only | none | low |

**Start with C**, then use A for the real livery. The final mod is likely both: A supplies the livery, C supplies caps.

## Test plan

1. **C, read only.** Log every police Montagne: area, livery part, age, population type. This also shows where cruising patrols come from.
2. **C, one car.** Swap 0xb692b4df for 0x87e79dd1 on a fresh Vice City Montagne. Both are Vice City liveries. Check paint, lights and numbers.
3. **C, share and cap.** 20% in Vice City only, cap 3. Drive in and out of Key Lento.
4. **A, loading test.** Change VCPD to 0 / 100 with every deck card set to 1. The file stays the same size. Then look at Vice City parking points that only ever hold a Montagne at 100% chance: (-483, -330), (-469, -329), (-463, -329) and (-750, -199). All liveries should be the second one.
5. **A, an added option.** Add a third option using a livery that exists, to prove list growth.
6. **A, the new livery.** Then B if you want it everywhere.

Remove the previous test before each step. Keep a copy of your save.

## Loading changed data files

| File | Kind | Route |
|---|---|---|
| `platform:/data/ai/VehicleModelSets_*`, `wanted/factions`, `poppedprofiles`, `popcycle` | plain PSIN file | loose file |
| `montagne/vehicleinfo` in `vehicle_metadata.rpf` | streamed resource | rebuilt archive |

- **VODKA** itself loads `.dll` and `.asi` files from `mods\`. I found no data overlay in its own source or changelog.
- **VISE** (`vise-vfs.asi`, already in your VODKA plugins) reads `mods\platform\...` as `platform:/...` and single streamed files from `mods\stream\`. **[code]** No one has documented it with these population files. The exact file name and extension it needs for them is **[untested]**.
- **VISE's stream folder does not suit the vehicle file.** It matches by file name only and drops the folder. Every vehicle's file is called `vehicleinfo`. **[code]**
- **vicerpf** writes both formats from XML, can add list items with a small `.patch.json`, and rebuilds the archive. Its loader `vicerpf_mods.dll` goes in VODKA's `mods` folder. A rebuilt PSIN file was read and parsed by the running game. Its rebuilt archive was opened under VODKA in one test, though VODKA lost the graphics device in both runs. **[community]**
- vicerpf is third-party code, so I read it but did not run it. You can run it yourself, or its writer can be ported.
- **Registry:** none needed to change an existing file. A new `VehicleModelSets_*` file needs a row in `data/default`. **[inferred]** Editing the existing `_Custom` file avoids that.

## Natives

`natives.csv` has 47. Most names are community estimates; use the hash.

Gone since GTA V, by name: `GET_ZONE_POPSCHEDULE`, `OVERRIDE_POPSCHEDULE_VEHICLE_MODEL`, `ENABLE_DISPATCH_SERVICE`, `CREATE_SCRIPT_VEHICLE_GENERATOR`, `SET_SCENARIO_GROUP_ENABLED`, `SET_SCENARIO_TYPE_ENABLED`, `SET_PED_MODEL_IS_SUPPRESSED`, `SET_PED_POPULATION_BUDGET`, `SET_VEHICLE_MOD`, `GET_VEHICLE_LIVERY`. The GTA VI list has many unnamed entries, so some may exist under another name.

Still there: the per-frame density multipliers, `SET_CREATE_RANDOM_COPS`, `SET_VEHICLE_MODEL_IS_SUPPRESSED`, `SET_VEHICLE_POPULATION_BUDGET`, vehicle generator switches.

Closest replacements: parts, recipes and presets instead of `SET_VEHICLE_MOD`; faction and dispatch response natives instead of dispatch services. There is no known native that changes a popcycle schedule.

VISE can also block or replace a spawn before it happens, but only by model. It cannot change the recipe.

## Open questions

1. What creates cruising patrols, and is `police_patrol` used for them?
2. Does VISE serve an edited population file?
3. Does the game use the percentage, the deck, or both?
4. What picks between two recipes with the same tags?
5. Is there a limit on liveries per vehicle?
6. Where does Highway Patrol spawn?
7. Can the livery be added to a police car the game has already dressed?

Steps 1, 2 and 4 of the test plan answer questions 1, 7 and 3. How the search was done: `search-log.md`. To rebuild the tables: `scripts\build_csv.py` and `scripts\build_natives.py` (they expect the decoded files in this session's scratch folder).
