# How GTA VI vehicle liveries and decals work

Read from the game data of Xbox Series build 1.0.2.1. Nothing here was tested by editing the game. The panel rule was checked against renders of 35 vehicles and against what is seen in game (Kelly County fire engine, Leonida Highway Patrol).

## The three layers

1. **Paint.** Colour comes from the vehicle's colour mods, not from the livery image. Kelly County's fire engine is red (`#BF0606`) paint. Highway Patrol is black paint.
2. **Wrap** (feature `0x44cc9d8c`). One full-body texture. Used by a minority of liveries.
3. **Stickers** (feature `0x86cdf3df`). Most emergency liveries are a stack of small stickers: badge, stripe, "POLICE", unit text, plain colour blocks. Each has a sticker record (texture, up to three tint colours, reflectivity) and a layout record (where it goes).

Unit numbers are a fourth, separate system. See the end.

## Where a sticker is allowed to show

Each layout record has an `Indices` list. **A sticker only draws on the panels in that list**, even if its image is bigger than the panel. A plain square of colour scaled over the whole car is how the game does "tan cab" or "tan roof".

| Livery | Layer | Panels | Result |
|---|---|---|---|
| Kelly County fire engine | tan, full size | 24, 28, 32, 36, 53, 54 | only the cab is tan, the rest stays red paint |
| Highway Patrol Buffalo | tan, full size | 6, 7, 52-55 | tan roof and boot lid on black paint |
| Leonard County Lowline | white, large | 24, 28 and 32, 36 | white doors on green paint |

The panel number is stored on every vertex of the car:

- body: second vertex colour (`COLOR1`), alpha channel, 0-255
- glass (shader `0xfa9cc069`): first vertex colour (`COLOR0`), red channel

### Panel numbers

Same meaning on the ten cars compared; the names come from the bones the panels hang on.

| Panel | Part | Panel | Part |
|---|---|---|---|
| 0, 1 | bonnet left, right | 63 | none: stickers do not normally target it |
| 6, 7 | boot lid / tailgate upper left, right | 67, 69 | roof edge left, right |
| 8, 9 | boot lid lower left, right | 71, 77 | rear wing left, right |
| 10, 11 | extra boot panels | 83, 87 | front wing left, right |
| 12-15 | front bumper | 91, 92 | mirror left, right |
| 18-23 | rear bumper | 93, 94 | windscreen left, right |
| 24, 25 | front left door upper, lower | 97, 98 | rear window left, right |
| 28, 29 | rear left door upper, lower | 101 | front left window |
| 32, 33 | front right door upper, lower | 103, 104 | rear left window, rear quarter window |
| 36, 37 | rear right door upper, lower | 105 | front right window |
| 44, 45 | grille left, right | 107, 108 | rear right window, rear quarter window |
| 50-57 | roof and pillars | 58, 60 | sill left, right |

Trucks, boats, bikes and aircraft reuse some numbers for other parts, so check the mesh for those.

## Window decals

They are ordinary stickers pointed at glass panels. There is no separate window system.

- Of 1,507 placed stickers on the emergency vehicles surveyed, 31 are on glass, across 21 liveries.
- None of the 31 mixes glass and body panels. "SHERIFF" across a tailgate and its window needs two stickers.
- They use panels 93/94 (windscreen), 97/98 (rear window) and 104/108 (rear quarter windows).
- All 31 have `glassAlpha` 1.0, so they are as solid as the texture's own transparency. 8 of the 31 are reflective.

To put your own text on a window, use a transparent texture, a layout that lists 97 and 98 (rear window), and the same UV set as an existing window sticker on that car.

## Two things that are easy to get wrong

- **Wraps do not cover glass here.** That is inferred: letting them on turns whole windows the paint colour.
- **Left and right can share the same spot on the sheet.** On the police Maverick and the Burrito's rear windows, both sides use the same UV area and only the panel number tells them apart. A single flat livery PNG cannot hold both, so those vehicles have an extra sheet.

## Placement and colour

- `UVSet` picks the map. 3 is the main decal map; 2 and 4 are alternatives used by some vehicles.
- `ScaleX/Y`, `TranslationX/Y` and `Rotation` place the image. Scale is inverse: 20 means one twentieth of the sheet.
- With `useTripleTint`, the texture is a mask: red, green and blue areas are filled with `colorRed`, `colorGreen` and `colorBlue` (stored ABGR).
- `retroRed/Green/Blue` make the matching areas reflective. One texture is enough: no second export is needed.

## Unit numbers

Mod slot `0x0de015ea`, set file `sign_emg_numbers`: 3 sets of 50 options. The game draws text from a font sheet onto small separate panel meshes (`*_sign_mesh_police_*`). Colour comes from `sign_colour_overrides`. Boats use `sign_boat_numbers` and aircraft use `sign_flight_numbers`.

## Ghost liveries

There is no "ghost" switch in the data. A ghost is a normal wrap whose graphics are close to the paint colour. Two records have to match:

| Livery | Paint (recipe or preset) | Graphics (wrap record) |
|---|---|---|
| Buffalo 11, ghost | `#474747` | `#6A6A6A` |
| Buffalo 16, red ghost | `#5A5A5A` | `#442128` |
| Buffalo 15, light ghost | `#515459` | `#BEBEBE` |
| Montagne 22, white ghost | `#D7D7D7` (inferred) | `#EBEBEB` |

The blue ghost (Buffalo 18) is grey in the files, not blue. Recipe `0x2cb0a101` pairs its liveries with paint recipes by position, and 18 gets `0xaa9cdeea`: metallic, body colour `#6A6A6A`, flake colour `#6A6A6A`, preview colour `#6A6A6A`. The only blue is the design, `#153951`. The red ghost (16) works the same way with `#5A5A5A` and `#442128`. No other vehicle file refers to either livery.

The 13 white ghosts have no recipe or preset, so the game files never name their paint. White is inferred: the graphics are white, the Montagne, Lowline and newer Buffalo police cars start from white, and Stanier 12 has a black boot panel that would vanish on a black car.

## Which game records make a livery

`liveries_game_data.csv` has one row per livery: its records, its paint and whether that paint is from the game or inferred. `liveries_game_data.json` holds the full decoded records. Of 209 liveries, 155 have paint named by the game and 54 are inferred.

```
CVehicleSpecData (montagne_police_spec)
  usableMods -> CVehicleModData, slot "livery"
                  features -> wrap    0x44cc9d8c: data -> CVehicleLiveryData (in vehicleinfostr)
                                        control1Texture + liveryMaterials
                           -> sticker 0x86cdf3df: sticker record + layout record
CVehicleRecipeData (spawning)
  slot "livery" -> options: livery mod + probability
  dependentRecipes -> matching paint, wheels, unit numbers
CVehiclePresetData
  defaultMods -> one complete fixed car
```

The wrap texture is not a picture. Red is opacity (128 = solid), the upper half of blue picks one of the colour slots, and green blends towards two further colours. `enableControl` switches slots on. The colours come from `liveryMaterials`, so one texture can serve many liveries: Buffalo 6 to 19 all use the same one.

## Adding a livery

Worked out from the records above. **Not tried in the game yet.**

1. **Replace**: swap the texture of an existing livery. Fewest records change.
2. **Recolour**: change the `liveryMaterials` colours or the sticker tints. No new texture needed.
3. **Add**:
   - new texture, in a wrap or sticker record of your own
   - a new `CVehicleModData` in slot `livery` with that feature
   - its name in the `usableMods` of the vehicle's spec
   - to make it spawn, an option with a probability in a recipe, with a `dependentRecipes` entry that names the paint. Without that the car keeps whatever paint it had, which breaks a ghost livery.

The PNG sheets in `vehicles/*/liveries/` are baked for viewing. They match the car's sheet layout, but a wrap needs the opacity/slot format above, and a sticker needs its own texture. A converter from a painted PNG to those formats still has to be written.

Open questions: how VODKA or VISE loads changed vehicle data, whether a new livery mod needs registering anywhere else, and whether there is a limit on the number of liveries.

## Limits

- 7 sticker textures used by the airboat, riot van, Bison 900, fire engine and Maverick liveries are not in this copy of the game.
- `Location`, `SizeCategory` and `AspectRatio` in the layout are not explained. Ignoring them gave correct-looking results.
- Livery colours are the game's own values. Gloss, clear coat and lighting in the Blender files are approximate, so contrast can differ a little from the game.
- The scripts read decoded data from a temporary work folder, so they show the method but will not run elsewhere as they are.
