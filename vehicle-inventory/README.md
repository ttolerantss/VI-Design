# Vehicle inventory (trunk storage) and the mod system

Build: Xbox Series **1.0.2.1** (`<game folder>`, read only). Mod targets: **larpcity/VODKA** first, **VISE** as the fallback.

Tags:
- **[C]** confirmed in game data or the exe.
- **[3P]** third-party source that I read but did not run.
- **[I]** inferred.
- **[U]** unknown.

## Answers

### 1. What sets how much space a vehicle has

**Item data sets it, not code or the model.** Space comes from the SP item database `story000.rpf → data/itemdatabase/catalog_sp` (encrypted PSIN, table form) [C]. The chain:

1. Every vehicle spec is an item of group `vehicle`, for example `akane_base_spec`, item `0x83e6fb1e` [C].
2. Its category's layout record (table `0x2de9c089`) declares the hasslots. 357 of the 388 vehicle items have `slotid_trunk` with cardinality 1. All 357 also have `slotid_registration` and `0xf6a3f708` [C].
3. The vehicle item's field `0x093520c7` names a default-contents record (table `0x5b78db8f`). That record puts **one trunk item** into `slotid_trunk` [C].
4. The trunk item's layout has N hasslots, `slotid_trunk_slot_1 … _N`, each with cardinality 1, plus `slotid_unowned_weapons_0` with cardinality −1 (no limit) [C]. **N is the vehicle's storage size.**

| Trunk item (joaat) | Category / layout | Storage slots | Default on | Default-contents record |
|---|---|---|---|---|
| `vehicle_trunk_storage_2` (0x37055c7c) | 0x57bd8300 | 2 | 57 vehicles (sports/coupés) | 0x81b2a90c |
| `vehicle_trunk_storage_4` (0x53511513) | 0x7a36c7fa | 4 | 38 (sedans, compacts) | 0xdd3ee023, 0x14806128, 0x97799511 |
| `vehicle_trunk_storage_6` (0xd9f82267) | 0x5db00eed | 6 | 50 (SUVs, pickups) | 0x3b7e9d39 |
| `vehicle_trunk_storage_8` (0x151e18ae) | 0x40db5544 | 8 | **none** | — |
| `vehicle_trunk_storage_10` (0xc6986959) | 0x402e7771 | 10 | 11 (vans: burrito, speedo, rumpo, journey…) | 0xe32d86db |
| `vehicle_trunk_storage_16` (0x700fbc49) | 0xddf4b2ff | 16 | **none** | — |
| `0xb23cef66` (commodity trunk) | 0x5e27c22c | 4 + `slotid_carried_commodity` | none by default (mission use) [I] | — |
| `0x95bffb5e` (group `container`) | 0x7481f782 | 0 | — | — |

- The names of `_8` and `_16` are mine, from joaat brute force, and they match exactly. NotHGM names `_2/_4/_6/_10` and sources them to "save-garage", meaning they come from saved games [3P].
- **201 vehicles** have `slotid_trunk` but no default trunk item, so they have no storage: bikes, boats, aircraft, trucks, trailers, police/taxi specs and some supercars. **31** have no `slotid_trunk` at all.
- The full per-vehicle list is in [`data/vehicle_trunk_capacity.csv`](data/vehicle_trunk_capacity.csv).

What fits in a slot:
- **Which items fit:** each item's layout `fitsslots` lists `slotid_trunk_slot_1..16` [C]. For example, 669 items of category 0x6960dbe2 (critters/pelts), 66 consumables, containers and some melee weapons fit.
- **How many stack in one slot:** the item's own field `0xbb4d7354 = [{quantity, slotid}]`, where `0xd7e2d44a` is the default slot [C]. These are the (value, hash) pairs that `_ITEMDATABASE_GET_ITEM_MAX_COUNT_IN_SLOT` scans [3P openrage].

Ruled out:
- Model, class, bones and the trunk bone size do not set capacity. None of the 341 decoded `vehicleinfo` files, and none of the 375 `_common` files, reference any trunk item [C].
- `_common/inventorystorage` (`Veh_Storage_Standard_{2,4,6,8,16}`) only maps each slot to a **tarp/prop set**. That is how stored items look in the bed or boot, not how many fit [I]. Its slot hashes are still unnamed [U].
- `_common/trunks` (`0xfa899845 {trunkTags, priority}`, 47 uses) is visual too [I].

### 2. Can the number be edited, and how

| Route | What exactly | Scope | Platform |
|---|---|---|---|
| **A. Swap the trunk item on one car (runtime)** | Take the trunk item out of the car's `slotid_trunk` and put `vehicle_trunk_storage_16` (or `_8`/`_10`) in. Use the game's own inventory transaction, the same calls Kerosene uses to add items: `kNewTransaction 0x02EC2410`, `kFindSlots 0x008F8C70`, `kMakeChange 0x02EBA520`, `kAddChange 0x015A4F20`, `kCommit 0x00DAABA0`, plus `addItemTo(ped, item, parentGuid, slotType)` [3P Kerosene `src/wallet.cpp`]. Move the old trunk's children out first. | Per car instance. It persists because the save stores the trunk item [I from NotHGM "save-garage"]. | **VISE C++** or another DLL on VODKA (RVA calls). Natives alone can't do it, because there is no add-item-by-hash native for a vehicle or other non-ped inventory [C openrage: only `_INVENTORY_ADD_ITEM_BY_GUID`, `_ADD_INVENTORY_ITEM_TO_PED`]. |
| **B. Change a model's default (data)** | In `catalog_sp`, set the vehicle item's `0x093520c7` to another default-contents record, for example `0xe32d86db` (10 slots). Alternatively, append `slotid_trunk_slot_N` hasslots to a trunk layout (0x57bd8300 etc.). | New cars of that model, or every car using that trunk item. | **VISE VFS** (`mods/<mount>/…` override) [3P]. VODKA has no file-override layer [3P, see ../map]. Needs a **PSIN writer** and re-encryption or plain output [U, untested]. |
| **C. Patch the item DB in memory** | Look up the item def through `sub_140b1ed80(*g_14abb75a0, hash)`, the same lookup the max-count handler `0x143e8d940 → sub_141729700` uses [C decompile]. Then patch the vehicle item's default-contents field or the trunk item's category. | Global, from then on. | VISE `register_hook` / C++ only. Field offsets inside the runtime item def are **[U]**. |
| **D. Script natives only** | You can read everything: `_INVENTORY_GET_INVENTORY_ID_FROM_VEHICLE`, `INVENTORY_GET_CHILDREN_IN_SLOT_COUNT`, `_ITEMDATABASE_GET_ITEM_MAX_COUNT_IN_SLOT`, `_ITEMDATABASE_GET_HAS_SLOT_COUNT/INFO`. You can't change capacity: there is no setter for slots or cardinality [C]. | — | VODKA Luau, VISE Luau, vicehook. |

### 3. Tying the number to a mod kit option shared by every vehicle

How shared mods work [C]:
- Mod slots are **per vehicle**: `slotid_vmod_<veh>_base_<modtype>`.
- A shared mod is **one item category whose `fitsslots` lists every vehicle's slot of that mod type**. Examples:
  - category `0x5dfaf8f2` fits 185 engine slots (47 items, e.g. `vehiclemod_offroad_statmod_engine4`).
  - `0x0f3a0d64` fits 180 transmission slots (`vehiclemod_cmn_statmod_transmission3`).
  - `0x5ea2c7ee` fits 206 cargo slots.
- The mod's data is a `CVehicleModData` in a `_common` file, for example `_common/handlings`: `{name: cmn_statmod_transmission3, slot: transmission, itemId: vehiclemod_cmn_statmod_transmission3, features[], modShopAvailability: 0b11111101}`. A group record `0x63368d27 {slots[], mods[]}` lists it for the shop.
- Mod **features** are typed objects: handling hash `0xb8a87455`, attach, paint, propset and others. I counted every feature type used by `CVehicleModData` in `_common` and all `vehicleinfo` files, about 100 types. **None of them changes inventory or storage** [C]. So no mod can raise capacity through data alone.

**The trunk item is already the shared option.**
- `slotid_trunk` is the one slot that **all 357 storage-capable vehicles share** [C].
- The tiers `vehicle_trunk_storage_2/4/6/8/10/16` fit any of them, and `_8` and `_16` are unused.
- So a "Storage upgrade" mod option can simply mean "fit trunk item tier N into `slotid_trunk`" (route A). It works the same on every vehicle, with no per-vehicle data, and it is saved with the car.

If it should appear as a **real mod-shop entry**, see Plan 2 below. Data alone can't make a shop item change the trunk. It needs a script that watches the fitted mod:
- `_GET_MOD_ITEMS_ON_VEHICLE` 0xA94B764BC661FD57
- `_GET_MOD_ITEMS_IN_SLOT_ON_VEHICLE` 0xE51D7285C47A12D1
- `_GET_VEHICLE_MOD_ITEM_SLOT` 0xAC7E989CA0303B7A

Hook points the inventory code reads:
- `_ITEMDATABASE_GET_ITEM_MAX_COUNT_IN_SLOT` handler `0x143e8d940` → `sub_141729700` → `sub_140b1ed80` (item-def lookup) / `sub_141729740` (count pairs) [C decompile]. Hooking these changes stack sizes, not slot count.
- The slot count comes from the trunk item's layout, which is built into the inventory when the item is created [I]. Where that layout is read is **[U]**: I did not trace it.

## Implementation plans

### Plan 1 (recommended): "Storage upgrade" as a trunk-item swap
Works on **VISE C++ (also on VODKA, which loads VISE/ASI plugins)**.

1. The menu entry reads "Storage: 2 / 4 / 6 / 8 / 10 / 16" (VISE `register_ui` or a pause-menu entry).
2. Get the car with `GET_VEHICLE_PED_IS_IN`, then `inv = _INVENTORY_GET_INVENTORY_ID_FROM_VEHICLE(veh)` 0xE4281958371DFEEC, and check `_INVENTORY_CAN_VEHICLE_HAVE_INVENTORY` 0x3BA6786D32DAC86E.
3. Find the current trunk item: `_INVENTORY_FIND_GUID_AT_SLOT` / `INVENTORY_GET_CHILDREN_IN_SLOT_COUNT(inv, vehGuid, joaat("slotid_trunk"))` and `_INVENTORY_GET_CHILDREN_IN_SLOT_ITEM`.
4. List its children in `slotid_trunk_slot_1..N` and in `slotid_unowned_weapons_0`. Keep the GUIDs.
5. Remove the old trunk item with `INVENTORY_REMOVE_INVENTORY_ITEM_WITH_ITEMID` 0x0328E842CB0780BF or `_REMOVE_INVENTORY_ITEM_BY_GUID` (0x3785B81DE362C478, [U] name). Then add `vehicle_trunk_storage_<N>` under the vehicle in `slotid_trunk` using Kerosene's transaction recipe (`addItemTo`, parent = vehicle item GUID, slot type = `slotid_trunk`).
6. Move the kept children back with `_INVENTORY_TRANSFER_ITEM` 0x7145869C1D7EF209 or `_INVENTORY_MOVE_INVENTORY_ITEM` 0x6B17F62D4AAF7658.
7. Before doing this on a car with items in it, test the order on an empty trunk first. A wrong order could delete stored items.

Notes:
- **Owned cars**: these live in the player's inventory under `slotid_vehicle_storage` (0x54952067) [3P SDK]. Changing the trunk there persists in the save [I]. On an un-owned car the change is lost when it despawns.
- **VODKA Luau without VISE:** steps 2–4 and 6 are natives. Step 5 needs the RVA calls, so it is DLL-only.

### Plan 2: a real shared mod-shop item that drives Plan 1
Needs **VISE VFS + PSIN writer, untested**.

1. In `catalog_sp`, add items `vehiclemod_cmn_storage_1..3` to an existing shared category. The cargo category `0x5ea2c7ee` fits 206 vehicles, but a new category whose `fitsslots` lists each vehicle's `slotid_vmod_<veh>_base_cargo` slot is cleaner.
2. Add a `CVehicleModData` with `{slot: cargo, itemId: …, modShopAvailability}` to a `_common` file, plus a group `0x63368d27` record so the shop lists it.
3. Write a script tick. When `_GET_MOD_ITEMS_IN_SLOT_ON_VEHICLE(veh, cargo slot)` contains a `cmn_storage_N` item, run Plan 1 with tier N; when it is removed, restore the default.

Blocked parts:
- The PSIN and RBM writers don't exist yet.
- The `_common` mod files sit inside nested `packs.rpf`, so the VFS override is untested.
- Of the 156 vehicles that ship with a trunk item, 145 have a `slotid_vmod_<veh>_base_cargo` slot. The other 11 need another slot or a menu-only entry (Plan 1).

### Plan 3 (global, quick): make every N-slot trunk bigger
Works on **VISE hook / DLL**.

Patch the runtime item def of `vehicle_trunk_storage_2/4/6` so its category points at layout `0xddf4b2ff` (16 slots). The def is found with `sub_140b1ed80(*g_14abb75a0, hash)`; the field offset is [U] and needs live reading. This only affects trunks created after the patch [I].

## Natives

From openrage `natives-gta6-merged.json`, build 1.0.2.1.

| Native | Hash | RVA | Use |
|---|---|---|---|
| `_INVENTORY_GET_INVENTORY_ID_FROM_VEHICLE` | 0xE4281958371DFEEC | 0x03E8A330 | vehicle → inventory id (ECS +0x9c → comp `sub_1416a4650`) |
| `_INVENTORY_CAN_VEHICLE_HAVE_INVENTORY` | 0x3BA6786D32DAC86E | 0x03E89390 | |
| `INVENTORY_GET_CHILDREN_IN_SLOT_COUNT` | 0x60C53ABAFCC11B47 | 0x03E8A0D0 | items in `slotid_trunk_slot_N` |
| `_INVENTORY_GET_CHILDREN_IN_SLOT_ITEM` | 0x4DA0A53541FEDA8E | 0x03E8A130 | |
| `_INVENTORY_FIND_GUID_AT_SLOT` | 0x1CBF7518D855D957 | 0x03E89E30 | inventory+0x70+slot*8, slot < 13 |
| `_INVENTORY_TRANSFER_ITEM` | 0x7145869C1D7EF209 | 0x03E8B650 | move between inventories |
| `_INVENTORY_MOVE_INVENTORY_ITEM` | 0x6B17F62D4AAF7658 | 0x03E8AFA0 | |
| `_INVENTORY_ADD_ITEM_BY_GUID` | 0x89A26B655BE4EE2C | 0x03E89270 | existing guid only |
| `_ADD_INVENTORY_ITEM_TO_PED` | 0xCB938A84ADA7AA53 | 0x03E829C0 | ped only; Kerosene: give-item reaches weapons only [3P] |
| `INVENTORY_REMOVE_INVENTORY_ITEM_WITH_ITEMID` | 0x0328E842CB0780BF | 0x03E8A7C0 | |
| `_ITEMDATABASE_GET_ITEM_MAX_COUNT_IN_SLOT` | 0x1D895AB517F1AF41 | 0x03E8D940 | stack size per slot (`0xbb4d7354`) |
| `_ITEMDATABASE_GET_HAS_SLOT_COUNT` / `_INFO` | 0xA86288EFBB6EAF97 / 0x817C893075642F24 | | reads layout hasslots (cardinality) |
| `_ITEMDATABASE_GET_ITEM_COMPATIBLE_SLOTS` | 0x6F84BBD7653AC349 | | fitsslots |
| `_GET_MOD_ITEMS_ON_VEHICLE` | 0xA94B764BC661FD57 | | fitted mod items (comp 0x1E) |
| `_GET_MOD_ITEMS_IN_SLOT_ON_VEHICLE` | 0xE51D7285C47A12D1 | | |
| `_GET_MOD_ITEMS_FOR_SLOT` | 0x0E0FD900737C79F8 | | |
| `_GET_VEHICLE_MOD_ITEM_SLOT` | 0xAC7E989CA0303B7A | | item → slot hash |
| `_REMOVE_MOD_ITEM_FROM_VEHICLE` | 0xBAF45734DD937C4E | 0x04A8CF40 | |
| `SET_VEHICLE_MOD_KIT` | 0x3A33F4F946FA55EE | 0x04A93DF0 | has no effect after the car is created [3P Kerosene] |
| `_SET_CARGO_COMPARTMENT_OPEN` / `_LOCKED` | 0x962F0852091C2C77 / 0xD1CDEF5332C972AB | | boot open / lock |
| `_TASK_VEHICLE_SYNC_INTERACTION` | 0x485347F7F7732E64 | 0x044CA2C0 | storage interaction anim |

Game functions (RVA) [3P Kerosene, build-checked by signature]:
- mod add `0x03D1E560` (no kit check)
- slot list `0x03816DB0`
- slot parts `0x03817190`
- mod item catalog `0x0AB83EB8`
- item DB base `0x0AB83EC0`
- transaction calls: see route A above

## Files
- `data/vehicle_trunk_capacity.csv`: one row per vehicle item. Columns: model, `slotid_trunk`, default-contents record, trunk item, slot count.
- `scripts/rbm_dump.py`: decodes GTA VI 0DRP RBM resources and table-form PSIN to JSON. Ported from openrage `rbm/gta6.rs`, `schema.rs` and `pso/table/form.rs`.
- `scripts/build_capacity_table.py`: catalog_sp JSON → the CSV.
- `scripts/build_names.py`, `scripts/build_names64.py`: joaat and MurmurHash3-x64 name tables.
- `scripts/decomp_find.py`: prints q8j-dev decompile bodies by address.
- Extraction uses `docs/computers/scripts/rpf9tool.py` and `rpf_pick.py`.
- Extracted data is Rockstar IP, kept locally for private reference and not included here.

## Still open
- The live runtime offsets for route C, and the order of remove/add/transfer for route A. Both need an in-game test.
- A PSIN writer for route B / Plan 2.
- Where the inventory builds slots from a layout. Not traced.
- Names for the `inventorystorage` slot hashes 0xb0e98857, 0xcc4cd97a, 0xb92bb338, 0xab6217a5 and 0x9ca8fa33.
- 22 vehicle items with unnamed models.

## Search log
| Source | Query | Hits |
|---|---|---|
| packs.rpf `vehicle_metadata` | extracted | 1,973 entries; 375 `_common` + 341 vehicle folders decoded, 0 errors |
| `_common` + `vehicleinfo` JSON | `vehicle_trunk_storage`, its hashes, `Veh_Storage_*` (joaat/murmur) | 0 (inventorystorage names its own slots only) |
| `_common` + `vehicleinfo` | `CVehicleModData.features` types | ~100 types, 0 storage-related |
| catalog_sp (story000) | items fitting `slotid_trunk` | 8 trunk items; 357/388 vehicles have `slotid_trunk` |
| catalog_sp | default contents with `slotid_trunk` | 6 records → 156 vehicles |
| catalog_sp | paths (0x30ef6f16) through trunk items | 57 |
| catalog_sp | shared mod categories (engine/transmission/livery/cargo) | 1 each, fitting 175–320 vehicle slots |
| openrage natives | INVENTORY / ITEMDATABASE / vehicle-mod | 68 / 53 / ~30; no capacity setter |
| openrage UNKNOWN estimates | INVENTORY add/remove/set | 11 (low confidence) |
| q8j-dev decompile | handlers 0x143e8d940, 0x143e829c0, 0x143eb9110, 0x141729700 | read |
| NotHGM hash DB | `vehicle_trunk_storage` / `slotid_trunk` | 6 / 4 files (names `_2/_4/_6/_10`, "save-garage") |
| OnlyMoisties native DB | trunk / storage / mod natives | covered by openrage merge (same hashes) |
| VISE | inventory / itemdatabase / trunk / vehicle_mod | 124 / 43 / 8 / 58 files; no trunk capacity code (trunk hits are menu strings) |
| vicehook | same | 60 / 19 / 5 / 20; trunk = spawn/menu lists |
| Kerosene | same | 49 / 10 / 11 / 8; inventory transaction write path, `vmods::addPart`, research/vehicles NOTES |
| menyoo-dx12 | same | 36 / 1 / 27 / 7; trunk = door/boot open |
| FruitBasket / FruitBowl / vi-menu | same | 6 / 1 / 1 inventory hits; nothing about capacity |
| gta6-modding-sdk (schema/docs, data only) | inventory | `docs/inventory.md`: read-only API, `slotid_vehicle_storage`, can-store reasons |
| PortWatch `/api/lab/mods` (268 mods, cached copy) | trunk / storage / inventory / mod kit / tuning / vehicle mod | 3 / 10 / 8 / 0 / 9 / 1; no trunk-capacity or storage-upgrade mod |
| `Shared.bin`, `gamemodes_story000.bin` disassembly | max-count / inventory-id natives | 7 / 7+1 calls; capacity logic is not in scripts |

## Roof boxes (ski boxes) [C]

The roof box is a `roof_attachments` mod. Each vehicle has its own items, so no single item is shared. All boxes follow one naming pattern, `vehiclemod_<vehicle>_roof_att_histr_<NN>`:

| In-game name | Item suffix | Label hash | Vehicles |
|---|---|---|---|
| Roof Box | `_roof_att_histr_14` | 0x08cd4a38 | 16: akane astron banshee bogan buffalo elegy feroci fr36 futo greta intruder lowline penumbra schafter3 sultan tailgater2 |
| Modern Roof Box | `_roof_att_histr_16` | 0xd7f5eaba | 20: allander animus buffalo6 cavalcade3 cypher drafter dubsta granger3600lx jubilee jugular landstalker2 montagne neon paragon reblagts schafters sugoi vectre vstr xls |
| Sporty Roof Box | `_roof_att_histr_15` | 0x111f4dee | 4: baller2 emerus thrax toros |

- **Slot:** each box fits `slotid_vmod_<vehicle>_base_roof_attachments` (shop slot hash 0xff4fb4a6).
- **Related items that aren't boxes:**
  - "Roof Box Over Bed" fits the Riata Classic's `roof` slot. Its item key is only a hash, 0x276f4b6d.
  - "Retro Luggage" (0x4e78a543) and "Tourist Luggage" (0x47e4d3b5) sit in the generic slot 0xd7e2d44a.
- **Where the names come from:** each item's `localization` record in `catalog_sp` holds a label hash, which is looked up in the `idb_vehiclemod` text table.
- **Data:** `data/roof_boxes.csv` lists the boxes; `data/roof_attachments_named.csv` lists every named roof rack, bar and box.
- **Script:** `scripts/roof_attachment_names.py`.

**Detecting a fitted box in the mod:** call `_GET_MOD_ITEMS_IN_SLOT_ON_VEHICLE` (0xE51D7285C47A12D1) on the vehicle's roof_attachments slot. Compare the returned item hash with joaat("vehiclemod_<veh>_roof_att_histr_14/15/16"). You can build that set once from the table above. When a box is fitted, swap the trunk item to a larger tier (Plan 1). When it is removed, put the default back.
