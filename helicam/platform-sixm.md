# Platform 2: SixM

## Which "SixM"? There are three projects
| Project | What it is | Client scripting? | Use for DW-Helicam |
|---|---|---|---|
| **PlaySixM / sixm.win** ("SixM Online", launcher `PlaySixM/launcher` c676fd1, docs at sixm.win `llms-full.txt`) | The official GTA VI multiplayer service. Server resources run in **Lua 5.4 inside the server** (`msix` API). Players get HTML "interface" pages streamed from the server. | **No.** The docs say "Client-side scripts are not available yet: resources run on the server" and list "Client-side scripts: Lua on the player's game: **Not yet**". | **Target named by the user**, but a helicam is **blocked** today (below) |
| **traidy2222/FasterMP** ("previously SixM", b0287a5) | A separate MP mod: `sixm.dll` + `sixm_host.dll` loaded by larp/VODKA. FiveM-compatible resources: `fxmanifest`, sandboxed **Luau** client scripts, NUI via WebView2, state bags, `RegisterKeyMapping`. | **Yes**, with a curated API and no raw natives | **Most of the port works**, with platform limits |
| **CodingRule/SixM** | Listed on PortWatch; GitHub returns 404 | n/a | Not usable |

The user's "SixM.win" = PlaySixM. FasterMP is documented here too, because it is the only SixM-lineage client that can run a FiveM-style helicam now. Don't mix their docs: the manifests and APIs differ completely.

## A. sixm.win (PlaySixM): what is possible
**Resource format** [3P sixm.win docs]:
- `resource.toml`:
  - `[resource]`: id, version, scripts, config, permissions
  - `[dependencies]` with version ranges
  - `[limits]`
  - `[client] ui = ["ui/helicam"]`: up to 4 page folders, sent to every player and SHA-256 verified
- **Server Lua 5.4 `msix` API:**
  - `log`
  - `on` / `off` / `emit`
  - `timer.after` / `every` / `cancel`
  - `commands.register`
  - `exports.define`, `resources.call`
  - `config`, `files.read`, `store.*`, `has_permission`
  - `world.player_pose({session})` → {x,y,z,heading}, `world.visible_players`
  - `ui.register_method` / `ui.emit` / `ui.call`
- **Interface pages:**
  - `manifest.json` with `sixm.kind` = `panel` (takes mouse and keyboard), `fullscreen` or **`hud`** (always on screen, no input), plus width/height and **`hotkey` F2–F12** (F8/F9 reserved)
  - `api.json` lists the methods the page calls
  - **CSP `script-src 'self'`, no network**, no inline scripts, transparent background
  - SDK at `/_msix/msix-ui.js`: `msix.request`, `msix.on`, `msix.ui.close`
- FiveM mapping (from their table): `SendNUIMessage` → `msix.ui.emit`, `RegisterKeyMapping` → none (page hotkeys only), `CreateThread` → `msix.timer.every`.
- **Optional client mod allowed:** SixM Online "supports the optional **Kerosene 0.11.0-alpha**… Changes made through Kerosene can stay local to your game" [3P sixm.win docs].

**What is blocked:** everything that runs in the game.
- the scripted camera
- the gimbal input
- the spotlight light
- vision modes
- ray-cast lock-on
- street lookup at the aim point
- the autopilot

None of these can be driven by a server-side Lua resource or by a sandboxed HTML page with no game API.

**What is possible today (degraded "observer" mode):**
- A `hud`-kind page showing the **overlay chrome**: compass, the telemetry block fed by the server from `world.player_pose` (heli position, heading, speed estimate), and the lat/lon and street name computed **server-side** with `data/street_names.json` plus a nearest-node table.
- No camera view and no aim-point data.
- This is a weak product. **Not recommended**, except as a teaser.

**The workable sixm.win route: a hybrid client mod.** A client-side companion (a Kerosene plugin, since Kerosene is the client mod SixM Online sanctions, or VISE/ViceHook where the server allows it) implements the full SP helicam, as in platform-singleplayer.md.
- Sync needs a channel. sixm.win pages can't open network connections, and the client mod has no `msix` client API.
- So: **spotlight/aim sync between players is [?]** until SixM ships client scripting or a client-mod bridge.
- Watch the "Client-side scripts: Not yet" row of their roadmap.

## B. FasterMP (formerly SixM): what ports
FasterMP runs FiveM resources "as they are, as long as they only use what FasterMP has" [3P docs/modding/fivem.md]. Mapped against DW-Helicam:

| DW-Helicam piece | FasterMP | Status |
|---|---|---|
| `fxmanifest.lua`, `client_scripts`, `ui_page`, `files` | supported; `@other/file.lua` is not loaded, and the `ui_page` must be local | ✅ |
| Lua 5.4 client code | Luau. A grep found no 5.4-only syntax in the client (`//`, `<const>`, `goto`: 0). The FiveM `vector3()` constructor is used 31 times (in client/ and config). FasterMP's prelude defines `vector3()` (prelude.luau l.201), so it works unchanged [3P] | ⚠️ minor |
| `CreateThread` / `Wait` / events / exports | supported | ✅ |
| `RegisterKeyMapping` (+/− commands) | supported for keyboard | ✅ |
| `SendNUIMessage` + `html/` overlay | WebView2 NUI; `SetNuiFocus` | ✅ **the HTML/JS/CSS overlay ports unchanged** |
| `Entity(heli).state.flirSpotlight` | state bags for **shared cars** (`Entity(veh).state`) | ✅ when the heli is a shared car (spawned via `spawn_car`) |
| Mouse look `GetDisabledControlNormal(0,1/2)` | the prelude makes `GetControlNormal` 1.0/0.0 from key presses; **mouse controls are never pressed** | ❌ → keyboard/arrow look, or a companion native mod |
| Scroll zoom (controls 16/17) | mouse wheel not exposed (`input.pressed` covers keys; wheel only "during text entry") | ❌ → PGUP/PGDN or presets |
| `CreateCam` + `SetCamRot/Coord/Fov` | **no raw camera**: `camera.set(at, look, fov 5..130, ms)` (still camera, ≤ 500 m to the look point), `camera.get`, `camera.clear` | ⚠️ emulate the gimbal by calling `camera.set(camPos, camPos + dir·400, fov, 0)` every frame [?]. **FOV floor 5°** (no NFOV 2.7° / UNFOV 0.5°). |
| `DrawSpotLight` | `light.set(id, {x,y,z,colour,range ≤ 50, intensity ≤ 20})` or `{car, offset}` (DRAW_LIGHT_WITH_RANGE kept every frame) | ⚠️ ground pool only, no cone. Each client draws the light of each heli from the state bag. |
| `SetNightvision` / `SetSeethrough` | **absent**; `screen.effect` takes 12 allow-listed hashes (not NV/thermal); `screen.filter` takes 4 names | ❌ → ask upstream to allow-list `0x26B87DAC` ThermalVision and `EquipmentNightVision`, or use a native mod |
| `StartExpensiveSynchronousShapeTestLosProbe` / `GetShapeTestResult` | `GetShapeTestResult` shim present (`game.GetShapeTestResult`); the probe start is referenced in 1 file [3P prelude grep] | ⚠️ verify; fallback is a ground-plane intersect using `GetEntityCoords` and the ground-Z of the street table |
| `GetGamePool` | prelude `GetGamePool("CVehicle"/"CPed")` within 424 m | ✅ |
| `GetStreetNameAtCoord` + `FromHashKey` | `map.location(x,y,z)` → `{street, cross}` text ("not checked in game yet") | ✅ (fallback table) |
| `World3dToScreen2d` | prelude maps to 1920×1080 screen coords [3P prelude l.3996] | ✅ |
| `HideHudComponentThisFrame`, `DisplayRadar` | none; `hud.visible()` read only | ⚠️ the HUD auto-hides; accept it |
| `GetVehicleNumberPlateText` | "a car's plate is empty" | ❌ → "—" |
| `TaskHeliMission` / `TaskHeliLand` / `SetEntityVelocity` on the heli | not in the prelude (0 hits); `SetEntityCoords` only for your own player | ❌ **autopilot blocked** in resources |
| `GetEntityCoords/Heading/Velocity/Speed`, `GetPedInVehicleSeat`, `GetVehiclePedIsIn`, `IsPedInAnyVehicle`, `GetEntityModel` | supported | ✅ |
| `GetVehicleClass` | referenced (3 files), semantics unknown | ⚠️ use a 64-bit model allow-list |

**FasterMP verdict:** EO-mode helicam with overlay, street labels, a synced ground spotlight and keyboard gimbal is **feasible as a resource**. Thermal/NV, mouse look, narrow FOV and autopilot need either:
1. a **companion native mod** (`mods/sixm-mods/helicam_native.dll`, larp-mod-api: `m.call(hash, Args)`, `key_pressed`, raw natives, loaded by FasterMP under any runner). The resource↔native-mod channel is **not documented** [?]; candidates are larp control-file commands or a shared file in `data_dir`. Or:
2. upstream FasterMP API additions: `screen.effect` allow-list entries, a moving `camera.set`, mouse deltas.

## C. Sync design (FasterMP; future sixm.win client scripts)
The V design carries over:
- The publisher (the operator in the heli) writes `Entity(heli).state.flirSpotlight = {on, x,y,z (aim), radius, brightness}` at ≤ 10 Hz.
- Every client runs `AddStateBagChangeHandler('flirSpotlight', …)` and keeps a `light.set("heli:"..netId, …)`.

Send the **aim point**, not the direction, so receivers need no ray-cast. Throttle to changes larger than 0.5 m.
