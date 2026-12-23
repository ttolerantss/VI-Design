# Search log

Build 1.0.2.1, searched up to 23 December 2026. No third-party program was run.

## Game files

| Looked at | Found |
|---|---|
| `VehicleModelSets_*`, `popcycle`, `wanted/factions`, `dispatch`, `poppedprofiles`, dispatch and wanted tuning | The main chain |
| `montagne/vehicleinfo` | 52 recipes, 25 presets, 2 specs |
| Gameshapes (area polygons) | Law areas and pop zones |
| 974 scenario region files | 14,175 vehicle points, 571 police |
| `ai/carparks`, `popzonespawnerinfo`, `desiredpedinfohumans_*`, `shapespawnerinfo`, `pedschedulesets`, vehicle generator overview | Densities, ped counts, schedules |
| `data/default`, `common.meta`, `ccs_core_*.meta` | How files are registered |
| Raw hash search for every police set in files not decoded | Uses in `nie_*` street events. No use of `police_patrol` |
| Executable strings | No popcycle or vehicle set names. Only two recipe tag hashes |

## Checks

| Check | Result |
|---|---|
| Cracked names against their hash | 323 of 323 |
| Police in popcycle groups | 0, with no unresolved set |
| Zone schedules found in popcycle | 187 of 187 |
| Group shares add to 100 in all 12 slots | 137 of 137 schedules |
| Recipe deck against percentage | 385 options, 0 off by more than 1 |
| Area tags to recipe, police Montagne sets | one recipe each |
| Agency substitution | also described by the code read of native 0x285428D440A82814 |

## Code, natives and community sources

| Source | Found |
|---|---|
| openrage native and name lists | 653 related natives, 47 kept |
| OnlyMoisties native list, NotHGM hashes, OpenVI strings | Names, extra checks |
| q8j decompile | Executable code only. No game scripts |
| GTA V native list | Compared by name. No RDR2 source gave more |
| VISE docs and source | Spawn hook, density tests, file overlay |
| ViceHook docs | Part natives. Compatibility results with VODKA |
| VODKA source and changelog | Loads mods. No data overlay found |
| vicerpf docs | PSIN and resource writer, patches, loader, game tests |
| Kerosene notes | Preset and police kit tests |
| splitpath-kerosene | "Police Traffic" script; density does not add police |
| Sorry Officer source | Agency cars, presets and area ids, live tests |
| Florinida FR, Real Car Logos | Searched. Nothing about population or file loading |
| Mimi's Police Overhaul, VI-CopBlips, Help Me!, VI Trainer, MKTrainerVI, Vehicle Forge | Description or docs only. No population data edits |
| PortWatch | 267 listed mods checked from a saved copy. None edits population files. The live page did not resolve |

## Web searches

| Query | Result |
|---|---|
| "GTA VI mod police traffic population VehicleModelSets popcycle vehicle recipe modding" | GTA IV and V pages only |
| "GitHub GTA 6 PSIN writer RAGE9 PSO encode vicerpf openrage metadata edit" | awesome-gta6 list, vicerpf |

## Not done

- No in-game test.
- The mod source sweep read the mods named above, not all 267.
- morluto/rea and RDR2 documentation were not used for any claim here.
