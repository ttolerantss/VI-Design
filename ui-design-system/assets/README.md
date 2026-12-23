# Assets (not included)

The UI kit and the recreations load files from these folders. Nothing from the game is stored here.

| Folder | What the pages expect | A substitute |
|---|---|---|
| `fonts/` | the game's typefaces | any condensed sans; keep the sizes and tracking from [typography](../typography.md) |
| `textures/` | UI images | your own artwork at the sizes in the screen recipes |
| `icons/` | button glyphs, reticles, map symbols | your own SVGs |
| `sounds/` | UI sounds | your own, or silence |

A mod should use the game's own fonts, textures and sounds while the game runs, by name, instead of shipping copies. [Modding native UI](../modding-native-ui.md) explains how.

Without these files the pages still show the right layout, colours, spacing and motion. Text falls back to a system font, so its width will be off.
