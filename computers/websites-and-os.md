# Websites, the "internet" and the computer OS

Tags: **[C]** game data/exe, **[3P]** third party, **[I]** inferred, **[?]** unknown.

## Answer

| Question | Answer |
|---|---|
| Is there an in-game web browser? | **No** [C]. No fwui flow, screen or movie is a browser. The 609 UI resource paths include none, and neither do the 1,115 text tables (only one label says "Browser Tabs", GLOBAL 1915932C, with no UI behind it). No script program is named browser, internet or web (746 program names in openrage `names-programs.tsv`), and no native has a web, website, URL or internet name. |
| How many websites are there? | **0 browsable.** The text has 6 in-fiction domains plus real rockstargames.com links (`data/websites.csv`). In-fiction web brands appear by name only (Lifeinvader, Bleeter, EyeStream, Booty Bang, Bet Junkie, WAiNK, Eyefind) [C]. |
| How many "pages"? | **4 laptop screens** (Desktop, Gallery, Notepad, ExCon + login) under one launcher flow, plus 1 gallery item prefab. Add **~9 ATM screens** and the phone's ~20 apps (`data/pages.csv`) [C]. |
| Browser engine / desktop shell? | None. The "desktop" is the fwui (rage UI framework) screen `SCRN_AppDesktop` inside `MV_Laptop`, rendered by the same RBF0/fwui runtime as the HUD, pause menu and phone [C]. |
| Shared with the phone OS? | **Same framework, different shell** [C]. Both are fwui flows with a `*_launcher` (laptop_launcher / phone_launcher), `app_*` screens, a `MV_*` movie view with `uiRenderTargetModelBehavior`, and data providers derived from `Ui*ApplicationBase`. The laptop has its own LAPTOP_APP_* styles and PLANNING_* icons. It reuses the gallery concept (`app_gallery_main`, also a phone app). |
| Where is the "internet" then? | On the **phone**: `app_social_media` (Snapmatic, 17,449 strings in the SNAPMATIC table), `app_news` (GLOBAL "By <author>~n~~n~…" articles), dating, crypto, payment and property apps. Plus **read overlays** of emails and documents that use the fictional domains. |

## Domain sweep (text tables) [C]

- **Source:** `mapwork\all_en.tsv` (323,915 strings, 1,115 tables, English), extracted by the earlier map research.
- **Pattern:** `(https?://)?(www.)?<name>.(com|net|org|info|gov|io|biz|tv|co|edu)`.

| Domain | Hits | Context |
|---|---|---|
| poozle.info | 16 | email addresses in email read overlays ("From: Ilya Grobnevich (grobby1964@poozle.info)") |
| sandsoftime.info | 12 | corporate emails (Sands of Time) |
| portleonida.info | 4 | port-authority emails |
| eyefind.info | 1 | business contact |
| www.briansmarina.net | 1 | Snapmatic business post |
| savagementalitymindset.com | 1 | Snapmatic post |
| rockstargames.com | 5 | real: privacy/support system text |

`auth.co` and `dunmire.co` matched but are not domains ("Auth.Code", "@olivia.dunmire.cole43").

Other counts:

| Word | Count |
|---|---|
| website | 19 |
| browser | 3 |
| internet | 52 |
| email | 20 |
| password | 16 |
| login | 1 |
| desktop | 1 |
| computer | 30 |
| laptop | 14 |

Laptop-UI-looking GLOBAL labels:

| Text | Label(s) |
|---|---|
| "Desktop" | 7A7D9BEF |
| "Email" | 18014E5F / 817BBA54 / F908D57B |
| "My Email" | 00A99AD8, 1F321EFC, 2E367725, 92001717, C725526F |
| "Browser Tabs" | 1915932C |
| "Login Screen" | EEF6B87F |
| "Computer" | B6F927E2 |
| "My Computer" | 8D172ED2 |
| "PASSWORD INCORRECT~n~~n~PASSWORD:" | 43109F8F |

These read like **inspect-point titles** for discoverables (the read overlay's header) rather than OS chrome [I]. No layout references them [C].

## The laptop OS in detail [C]

The source is the `common.rpf` fwui RBF0 blocks, decoded with `rbf2xml.py` / `rbf_outline.py`.

- `laptop_launcher` flow (0011eb2000):
  - states: default → `app_desktop`; exits `to_gallery`, `to_excon` and `exit`
  - loads `laptop_host`, `laptop_notepad`, `gallery_image_grid_item`, the PLANNING_* tiled textures and the `app_excon` flow
- `MV_Laptop` (0011eb23c0): view box 3840x2160, with `PAN_DesktopSceneHost` holding `GRD_ApplicationHost`. Render-target model behaviour, cleared every frame. The id is bound to `UiLaptopApplicationBase._renderTargetId`.
- `SCRN_AppDesktop` (0011eae000):
  - blue background, RawText "DESKTOP"
  - taskbar icons PLANNING_NETWORK / AUDIO / WIFI / CHAT
  - InputContextType `LAPTOP_UI`; Back → `exit_ui_app`
- `SCRN_AppGallery` (0011eb0000): header text `LAPTOP_APP_HEADER_TITLE_TEXT`, central image `UiLaptopGallery._centralImageTtdbId` and a list of grid items. This is where heist-planning photos are shown.
- `SCRN_LaptopNotepad` (0011eb26a0): one text block bound to `uiLaptopDataProvider.notepadContent`, default "HELLO WORLD".
- `SCRN_LaptopExCon` (0011eaf000):
  - slideshow `UiLaptopExCon._primaryImageTiledTextureId` with swipe animations
  - `GRD_Login` with three `UITypingText` lines (password typing effect) bound to `_loginText`

ExCon is an in-fiction brand: phone app `app_excon?` and the `prop_am_excon_outdoor_movie_screen_01a` prop [I].

Previews: `previews/laptop_and_atm.html` (schematic).

## Reachable vs unused

- **Reachable** [C/I]:
  - the ATM UI
  - the phone apps
  - arcade cabinets
  - laptop Gallery and ExCon screens during heist and story missions (the PLANNING_* textures tie them to heist planning)
- **Probably unused / placeholder** [I]:
  - Notepad: only default text, and no script binds `notepadContent` in a way I could check, since the scripts are not lifted
  - the Desktop's "DESKTOP" label
  - the "Browser Tabs", "My Email" and "Login Screen" labels, which have no UI
- **Cut / absent:** a browser, web pages, email client UI and a desktop file system [C absence across all sources; see README Search log].
