# Coordinate systems

Game build: Xbox Series GDK install at `<game folder>` (`game_scarlett_master.exe`), title version 1.0.2.1.
Every data file in `data\` and every mesh in `model\` uses **one space: game world metres.**

**Legend.** **[C]** means confirmed from game files: the archive path / entry / struct id is given. **[I]** means inferred. **[3P]** means taken from a third-party project.

## 1. World space (the one everything uses)

| Axis | Meaning | Evidence |
|---|---|---|
| +X | east | [C] map labels (e.g. "Atlantic Ocean" at x=+3160) sit east of "Gulf of Leonida" |
| +Y | north | [C] "Leonida Keys" / "Leonida Straits" have the lowest y; "Lake Leonida" and the counties are to the north |
| +Z | up, metres above sea level | [C] ocean labels have z≈0.31; heights of mountain labels match the terrain |
| Units | metres | [C] road-link lengths and speeds (m/s) agree with node spacing |

These sources all use the same world XY with no transform:
- the road graph
- gameshape polygons
- map label points
- InteriorNames positions
- map-building boxes
- the pause-map meshes

Extents of the data:
- **Road nodes:** x −10010…4856, y −8646…10433.
- **Map tile grid:** x −14336…7168, y −11264…13312. See §2.

## 2. Pause-map model (3D map) ↔ world

**Model → world is the identity.** [C]

The minimap/pause-map tiles are drawables in `levels.rpf → levels/americas/map/minimap/minimap_<tile>_3d01_<layer>`. Their quantized vertex positions decode straight to world metres. Tile `n02w05` decodes to x −5120…−4096, y 1024…2048. `scripts/verify_alignment.py` measured how well the road graph sits on the `routes` mesh:

```
route triangles 705259
all sampled nodes  : n=8764 median=0.00 m  p90=52.55 m  <=0m 81.3%  <=20m 86.5%
named-street nodes : n=2496 median=0.00 m  p90=0.00 m  <=0m 99.6%  <=5m 99.8%  <=20m 99.9%
```

- **Named streets lie on the drawn roads.** 99.6% of named-street nodes fall inside a route triangle.
- **The unnamed tail is mostly off the road mesh.** These are nodes for off-road, parking, ferry, water and interior paths, plus alleys. The map does not draw those as `routes_*` (`aplus`/`ab`/`cd`) [I].

### Tile naming and the tile grid [C]

The tile grid comes from `data.rpf → data/ui/loose/map/data/map_data` (PSIN):
- Struct `0x01eda845`: `rows 24, cols 21`, tile size `1024 × 1024`.
- Struct `0x44c580df`: `WIDTH 21504, HEIGHT 24576`, origin field `0x0f8e1b6b = [-14336, 13312, …]`.

```
x_min(col) = -14336 + 1024*col          (col 0..20)
y_max(row) =  13312 - 1024*row          (row 0..23)   (row 0 = north edge)
```

Tile names count 1024 m steps from the origin:
- `nNN`: y ∈ [(NN−1)·1024, NN·1024]
- `sNN`: y ∈ [−NN·1024, −(NN−1)·1024]
- `wNN`: x ∈ [−NN·1024, −(NN−1)·1024]
- `eNN`: x ∈ [(NN−1)·1024, NN·1024]

The `n`/`w` cases are confirmed on decoded tiles. The `s`/`e` cases are [I] by symmetry.

### glTF export axes

glTF is Y-up, so `drawable.write_glb` writes each game vertex `(x, y, z)` as glTF `(x, z, −y)`. To read a GLB back into game space, use `(gx, −gz, gy)` (see `verify_alignment.py`). One glTF unit is 1 metre.

## 3. World ↔ pause-map screen (live, in game) [3P + C, RVAs verified for this exe]

The pause map is a **3D scene drawn with a perspective camera**, not a flat 2D texture. A mod has two options:
- **(a)** Let the game place things, using blips or markers that take world coordinates (recommended; see `address-map-mod-plan.md`).
- **(b)** Project points itself with the camera's matrix.

Leonida-Map-Tracker (LMT, dimouch-design, MIT, derived from LeonidaInteractiveMap) does (b):

- **Map manager:** `exe RVA 0x074FC260`.
- **Viewport context:** at `+0x1A4E0`, a `grcViewport` for the viewport keyed by `joaat("pausemap") = 0x0D90A8D1`. The hash is [C], recomputed here.
- **Composite matrix:** the full composite world→clip matrix `M`. A world point `(x, y, z=zPlane)` projects as:
  ```
  cx = M00 x + M10 y + M20 z + M30
  cy = M01 x + M11 y + M21 z + M31
  cw = M03 x + M13 y + M23 z + M33
  nx = (cx / cw) / vpW ;  ny = (cy / cw) / vpH        (0..1 of the map viewport)
  ```
- **Snapshot fields:** camera centre/zoom/heading, the map target (`+0x430`) and the cursor are read from the same snapshot.
- **Build dependency (re-checked in the deep pass) [C]:** "PC build 1794606036" is the PE COFF `TimeDateStamp` (0x6AF783D4) of the **same image** we studied: the Xbox GDK `game_scarlett_master.exe` has that timestamp, ImageBase 0x140000000 and SizeOfImage 0xB06D000 (read-only PE header probe, `work/mapdeep\agent_mods\pe_probe.py`). LMT's 8-byte gate at RVA `0x022DA8C0` (`56 48 83 EC 30 48 89 CE`) matches the exe we studied. So LMT's RVAs apply to build 1.0.2.1 as-is; a game patch will move them (LMT has no sigscan).

### 3a. Full live-camera layout (LMT + q8j decompile) [3P, cross-checked C]

| What | Where | Source |
|---|---|---|
| map manager `g_minimapMgr` | RVA `0x074FC260` (getter `sub_14178A960`); waypoint mgr `0x074FC268` | [C] decompile + LMT |
| map open / centre / pan target | mgr `+0x40D` u8 / `+0x420,+0x424` / `+0x430` | [C] |
| angle lock / zoom flags / zoom distance | `+0x450` u16 / `+0x452` / `+0x45C` f32 | [C] (UNLOCK_MINIMAP_ANGLE, SET_RADAR_ZOOM_TO_DISTANCE) |
| pause-map coords + radius / pausemap disabled | `+0x470` vec4, `+0x480` f32 / `+0x486` | [C] (_SET_PAUSEMAP_COORDS_WITH_RADIUS) |
| current zone hash / radar config / zoom | `+0x490` / `+0x498` / `+0x4A0` | [C] |
| waypoint blip id | `+0x4BC` | [C] |
| map instance holders | `+0x148` ptr[] / `+0x158` count; holder 0x1D910 B, vtable `0x14630EBF8`, fwuiMapInstance at `+0x10` | [C] |
| view (`grcViewport`) | holder `+0x1A4E0`; view type hash at view `+0x930` = `0x0D90A8D1` pausemap / `0xB8F9BAF0` radar (registered in `sub_145841B30`) | [C] |
| LMT camera node | event hub `*(base+0x07F00518)`, channel `0x23`, `cam = node-0x2B0` | [3P] LMT |
| camera fields | `+0x238` heading, `+0x300` centre, `+0x308` zPlane, `+0x314` zoom, `+0x3CC` interior flag | [3P] LMT |
| viewport ctx `*(cam+0x1C0)` | `+0x19A44` w/h, `+0x19A58` cursor, `+0x1A4E0` grcViewport, `+0x1ABF4` valid | [3P] LMT, offset `+0x1A4E0` matches [C] |
| projection | `M = M200 · (M80 · M40 · M00)` of the grcViewport | [3P] |
| **minimap** | viewport manager `*(base+0x07BC7E60)` `+0x148/+0x158/+0x228`, holder vtable check `base+0x0630EBF8`, `+0x19A30` view id, `+0x19A90` zScale; radar render target 994×624 | [3P] LMT `minimap_cam.cpp`, globals [C] |
| radar zoom scale / big-map toggle | `g_radar_zoom_scale` RVA `0x06D31440`, `set_bigmap_mode` `0x044EE250` | [3P] menyoo-dx12 |
| GPS manager | `0x07BC7E88` | [3P] gta6-gps-hud |

Full address list with decompile evidence: `data\exe_map_addresses.tsv`.

## 4. World ↔ community web maps (MapGenie / Gamersky) [3P]

Use this only to cross-check third-party marker lists. LMT's `coords.h` gives an affine fit from 99 landmarks (median residual under 9 m). It maps world (wx, wy) to normalised [0, 1] coordinates inside **Web Mercator zoom 8 tile (127, 127)**:

```
tx = 3.0496009474e-05 * wx + 0.61589673
ty = -3.0489054678e-05 * wy + 0.52436612
global pixel (256 px tiles, z=8):  px = (127 + tx) * 256 ,  py = (127 + ty) * 256
```

So 1 web-map pixel at z=8 is about 0.128 m (1 / (3.0496e-5 × 256)). At z=k, scale by 2^(k−8).

## 5. Map UI zoom scalar [C, meaning I]

In `map_data`, label zoom classes (struct `map 0x100`) carry two floats, `0xe24cbe33` (min) and `0xddef1565` (max):
- the state name: 0.01–0.04
- county names: 0.01–0.045
- neighbourhood/landmark names: 0.15–0.30

Smaller values show labels when zoomed out, which suggests the scalar is proportional to zoom-in [I]. The full table is in `data/map_label_zoom_classes.csv`. The live zoom value is presumably the `camZoom` that LMT reads; how the two relate has not been measured. **Street labels on a native-looking map should start at or above the 0.15–0.30 band.**

## Worked examples

**A. A tile's position.** `minimap_n02w05_3d01_routes_std`:
- `w05` gives x ∈ [−5120, −4096].
- `n02` gives y ∈ [1024, 2048].
- The tile grid gives col = (−5120 + 14336) / 1024 = 9 and row = (13312 − 2048) / 1024 = 11.
- Decoded vertex bounds match. [C]

**B. A street from a coordinate (what `GET_STREET_NAME_AT_COORD` returns).** Road node region 2430, node 39 is at (496.25, 101.66, 1.63) and has street hash `0xab32e576`.
1. `joaat("CustomEntity19_3401") = 0xab32e576`. That key is an item of `<RoadNames>` in `common.rpf data/levels/americas/LocationNameLookups.meta`.
2. That item's text label is `STREET_ADMIRALCAUSEWAY_NAME`, and `joaat(label) = 0xC2095F2F`.
3. In the GLOBAL text table, `C2095F2F` = **"Admiral Cswy"**. [C, every hop recomputed]

**C. A native label, three ways.** `REGION_LEONIDA_NAME` ("Leonida") from `map_data` 0xd4b18146 is at world (−3157.84, 1850.69, 100):
- **Tile:** w04 / n02.
- **LMT web tile coordinates:** tx = 0.519595, ty = 0.467941, which is z8 pixel (32645.0, 32631.8).
- **Live pause map:** project with §3 (z = zPlane).

**D. Placing your own label.** To place a label for the street in B, use the label anchor from `data/streets.csv`:
- `label_x 1539.59, label_y 222.49` (in world coordinates)
- angle 85.2° (counter-clockwise from +X, clamped to −90…90 so text is never upside down)

Pass the world point to a blip or marker (§3a). The game projects it.
