# In-game findings

Lessons from building and testing mods in the running game, up to 23 December 2026. The other folders are mostly read from files; this page is about what happened when it was tried.

- **Seen** means it was observed in the game, a log or an export.
- **Built** means it was made and checked offline, but not yet seen working in the game.
- **Source** means it comes from another project's code or notes.

Build: Xbox Series 1.0.2.1 on VODKA, with VISE.

## Drawing UI

| Finding | Status |
|---|---|
| VISE's overlay can stay blank when VISE runs in its frame-generation safe mode. A click-through layered window over the game works instead. | Seen |
| That window cannot blur what is behind it, so full-screen menus need a solid backdrop. | Seen |
| DirectWrite re-reads the family names of the game's faces. "Gta Art Deco Bold" becomes family "Gta Art Deco" at weight 700, and "Rage Italic" becomes "Rage", italic. Ask for the names it reports, or everything falls back to another font. | Seen, then fixed offline |
| Scripts do not run while the game is paused. A pause-menu row has to raise a flag, close the menu, and act on the next tick. | Seen |
| The game's 30% fade on a selected row suits its light panels. On a dark plate, dark values could not be read, so 55% was used. | Built |
| Selected rows need dark controls on the light fill. A pink slider on white is hard to see. | Seen |
| Leave room for long values. Labels at most 60% of a row, values the rest with an ellipsis. | Built |
| Put a dark plate behind key hints that sit over the game picture. | Built |

Timings that match the game and are used in the menus: up and down repeat after 0.5 s and then every 150 ms, rows arrive 33 ms apart, and a list keeps two rows in view past the selected one. See [interaction logic](../ui-design-system/interaction-logic.md).

## Hiding the game's HUD

- No native tried so far hides everything. The minimap stayed in exported pictures with both HUD natives called. **Seen**
- On VODKA's Series S profile, the game presents the scene and the interface as two separate planes, and VODKA blends the second over the first. Skipping that blend removes the interface. **Seen**: 9,297 draws skipped and a clean export.
- The Series X profile has one plane, so this does not apply there. **Source**
- Matching fixed shader hashes failed: VODKA translates the shaders, so its updates can change them. Look for what the shader does, not its hash. **Seen**

## Input

- ViceHook's pad state only answers for plugins ViceHook runs itself. Under VISE it always said "no controller". Reading Windows' XInput directly fixes that, but does not cover PlayStation pads that VODKA reads natively. **Seen**, fix **Built**
- L3 + R3 is the special ability, so it is a poor choice for a shortcut. **Seen**
- A native prompt bound to `INPUT_CONTEXT_A` is the A button, which is also the handbrake. **Seen**
- A plugin that swallows mouse movement also freezes the system pointer, so it must draw its own. **Seen**
- A keyboard hook reports left or right Shift, Ctrl and Alt, not the general key. Check both. **Seen**
- To stop the phone, weapons and driving while a menu is open, switch those actions off every frame with `PAD::DISABLE_CONTROL_ACTION`. **Built**

## Cameras and pictures

- Set a held camera once, not every tick. Otherwise small movements never add up and it feels locked. **Seen**
- For a camera mounted on a car, multiply the rotations. Adding angles loses roll. **Seen**
- To copy a frame, use the swap chain's own queue. Another queue gave the same still picture for a whole export. **Seen**
- At time scale 0 the game does not animate people. Let the world run for a few frames after moving them. **Seen**
- Clothes and hair follow game time. If a scene jumps ahead between frames, cloth misbehaves. **Seen**
- Four spread-out motion-blur samples look like separate ghosts. Covering half the frame looks better. **Seen**, fix **Built**

## Photo Studio lights

- `_ACTIVATE_SCRIPT_LIGHTS` loads presets in the background. Adding a light in the same frame crashed the game. Wait for `_IS_CUSTOM_LIGHTS_ACTIVE` and a preset count above zero. Crash **Seen**, fix **Built**
- The limit is five lights. Details are in [Photo Studio lights](../camera-replay/photo-studio-lights.md).

## Vehicles

- There is no `SET_VEHICLE_MOD` or `SET_VEHICLE_COLOURS`. Paint, livery, wheels, tint, plate and parts are all "mod items", about 140 on one car. **Seen**
- `_GET_MOD_ITEMS_ON_VEHICLE` fills in a pointer to a game array. The first cell passed in must be 0; anything else crashes. **Seen**
- To copy a car's look: remove the parts the original lacks, load the wanted ones, then fit them. A white SUV with a livery and many parts came back correctly. **Seen**
- Do not remove the old parts until the new ones are on, or the car can end up with no body. Likely cause, not proven.
- Placing a car resets its wheels, so write the wheel angle afterwards. **Seen**
- Send `SET_VEHICLE_ENGINE_ON` only when the state is wrong. Sent every frame, the driver keeps starting the car. **Seen**
- `SET_ENTITY_COMPLETELY_DISABLE_COLLISION` works backwards from its name: FALSE turns collision off. **Seen**
- `CLEAR_AREA` leaves parked, frozen and visible vehicles behind. **Seen**

## People

- The game will not create a copy of a story character. Use the one already there. **Seen**
- New entities have to be found through the nearby lists, which only reach about 50 m. Create them close to the player, find them, then move them. **Seen**
- A person's clothes can be read before they have loaded. Read them again after a few seconds and keep the fullest result. **Built**
- `0xC4A66B60B1AB2291` copies only body, head and hair. `0xB50C7619AE6B8700` copies everything. **Built**
- `GET_ENTITY_COORDS` gives the vehicle's position for anyone inside it, even while they are climbing out. **Seen**
- `SET_ENTITY_VISIBLE(false)` on the player is recorded per running script, so another script's `true` does not undo it. **Seen**
- `SET_PED_INTO_VEHICLE` can be refused just after someone left another car. Check, then ask again. **Seen**

## Trunk storage

- A car's storage is a single trunk item. Sizes are 2, 4, 6, 8, 10 and 16 slots; no car has 8 or 16 by default. Read from the data, see [vehicle inventory](../vehicle-inventory/README.md).
- The mod read a real trunk correctly, including the two items inside. **Seen**
- Swapping an empty trunk for a larger one while a roof box is fitted is **Built**, not yet confirmed.
- Two of the seven arguments of the item transfer native are unknown. A wrong guess could delete items, so do not use it on a save you care about.

## Liveries

- Every game livery has a fixed number of sticker slots, and each slot keeps its image size. You can use fewer slots, not more. Read from the data.
- Many slots only mix three fixed colours. Read from the data.
- Some images and positions are shared between liveries or vehicles, so changing one changes the others. Read from the data.
- Reflective strength is stored per colour as a decimal, but every decal on the police Montagne uses only 0 or 1. Whether values in between work is unknown.
- Replacing a livery through a loader is **Built** and has not been seen in the game.

## Sound

- The game's audio can be recorded through Windows' process loopback. **Built**
- Muting the game's sound while a menu is open also mutes the game's own menu sounds. **Built**
- Windows remembers a mute after a crash, so leave a marker and undo it on the next start. **Built**
- No menu or title track was found by name in the audio archive. Many banks are unnamed, so it may still be there.

## Working habits that paid off

1. Check that the build in the plugins folder is the one you think it is. One whole test ran an old build.
2. Check the first bytes of any engine function before calling it, and turn that feature off after a fault.
3. Log what the game had before each write. It shows whether a value sticks.
4. Do not trust native names from community lists. At least one HUD switch and one burnout native had the wrong name attached.
