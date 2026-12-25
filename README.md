# VI-Design

<p align="center">
  <img src="https://img.shields.io/badge/GTA%20VI-1.0.2.1-7a45c4?style=flat-square&amp;labelColor=1b1829" alt="GTA VI 1.0.2.1">
  <a href="#start-here"><img src="https://img.shields.io/badge/type-research%20notes-ff8ab5?style=flat-square&amp;labelColor=1b1829" alt="Research notes"></a>
  <a href="NOTICE.md"><img src="https://img.shields.io/badge/game%20files-none-5fae6e?style=flat-square&amp;labelColor=1b1829" alt="No game files included"></a>
  <a href="https://github.com/ttolerantss/VI-Design/commits/main"><img src="https://img.shields.io/github/last-commit/ttolerantss/VI-Design?style=flat-square&amp;label=updated&amp;color=2a7fff&amp;labelColor=1b1829" alt="Last updated"></a>
</p>

Research notes on how Grand Theft Auto VI's interface looks, moves, sounds and behaves, plus the game systems a mod has to work with. The aim is new UI that fits the game instead of sitting on top of it.

Everything describes the **Xbox Series build 1.0.2.1**, run on PC through larpcity/VODKA, with VISE as the second host. Addresses, hashes and values can change with any game update.

**There are no game files here:** no fonts, textures, icons, sounds, models, layout files or scripts. See [NOTICE.md](NOTICE.md).

## Start here

| I want to… | Read |
|---|---|
| Understand the UI in ten lines | [UI overview](ui-design-system/README.md#ten-line-summary) |
| Match colours, type and spacing | [tokens](ui-design-system/tokens.md), [typography](ui-design-system/typography.md), [layout](ui-design-system/layout.md) |
| Rebuild a screen 1:1 | [screen recipes](ui-design-system/screens/README.md#recipes) |
| Match movement and feel | [motion specs](ui-design-system/motion-specs.md), [interaction logic](ui-design-system/interaction-logic.md), [effects](ui-design-system/effects.md) |
| Build a menu quickly | [UI kit](ui-design-system/kit/README.md) (HTML, CSS, JS) |
| Put UI into the running game | [modding native UI](ui-design-system/modding-native-ui.md) |
| Avoid mistakes already made | [in-game findings](in-game-findings/README.md) |

## UI design

| Topic | Page |
|---|---|
| How the UI is built (fwui layouts drawn by Scaleform) | [tech-stack](ui-design-system/tech-stack.md), [scaleform-behaviour](ui-design-system/scaleform-behaviour.md) |
| Reusable parts | [components](ui-design-system/components.md) |
| HUD, phone, pause menu, everything else | [hud](ui-design-system/hud.md), [phone](ui-design-system/phone.md), [pause-menu](ui-design-system/pause-menu.md), [other-surfaces](ui-design-system/other-surfaces.md) |
| Icons and button glyphs | [iconography](ui-design-system/iconography.md) |
| Sound names and when they play | [sounds](ui-design-system/sounds.md), [motion-and-sound](ui-design-system/motion-and-sound.md) |
| 573 UI natives | [natives-ui](ui-design-system/natives-ui.md) |
| HTML recreations of nine screens | [recreations](ui-design-system/recreations/README.md) |
| What other mods have proven | [prior-art](ui-design-system/prior-art.md) |

## Game mechanics

| Topic | What it covers |
|---|---|
| [Cameras and photo mode](camera-replay/README.md) | phone camera, DSLR, first person, cinematic camera, Photo Studio and its lights, and why there is no built-in replay editor |
| [Computers and screens](computers/README.md) | which props have live screens, how the player uses them, drawing on them |
| [Police helicopter](helicam/README.md) | spotlight, thermal and night vision, camera, single player and online limits |
| [Map and streets](map/README.md) | map model, coordinates, labels, street lookup, plan for an address map |
| [Population and spawning](population-spawning/README.md) | how traffic, police and peds are chosen, and how to add a variation |
| [Vehicle liveries](vehicle-liveries/README.md) | paint, wraps, stickers, panel numbers, unit numbers, ghost liveries |
| [License plates](license-plates/README.md) | designs, text, who gets what, custom plates |
| [Trunk storage and mod parts](vehicle-inventory/README.md) | what sets storage size, roof boxes |
| [Trainer plan](trainer/README.md) | comparison of existing menus and a design for a new one |

## How sure is it?

Most pages label their claims. The exact wording varies a little by page, and each page explains its own.

| Label | Meaning |
|---|---|
| **[C]** | Confirmed: read directly from the game's data or code |
| **[I]** | Inferred: fits the evidence, not proven |
| **[3P]** | From another project, not re-checked |
| **[?]** or **[U]** | Unknown |

"Confirmed" means the value is in the files. It does not mean it was tried in the running game. What has been tried is in [in-game findings](in-game-findings/README.md), and where that page disagrees with an older note, it wins.

## Biggest open questions

- **Blur strength** behind HUD plates and the pause menu is an estimate. One 4K screenshot of each would settle it.
- **Where the phone sits on screen** is an estimate.
- **Names:** 480 of 1,010 colours, 196 of 269 previously unnamed styles and 350 UI sounds still have no name. The colour values are all known.
- **Text wrapping and lists filled at runtime** still need checking against screenshots. The [screenshot list](ui-design-system/assets/reference/README.md) says exactly which ones.

## Reading the notes

- Sizes are in the game's 3840 × 2160 units unless a page says otherwise.
- Some pages mention `scripts/`, `layouts/`, `assets/` or data files that are not in this repo. Those are extraction tools, or material taken from the game, and were left out on purpose.
- Sources and licences are in [CREDITS.md](CREDITS.md).
