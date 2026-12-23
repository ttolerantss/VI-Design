# Phone OS

Views MV_Phone and MV_Phone_Camera. Movie `general/phone/Main.gfx` (data.rpf `0xB8AD000`). UI app hash cellphone 0xC44A10D7, camera app 0x85F484DE [3P].

## 1. Structure [C ids]
- **phone/root** (13 prefabs) and **app_homescreen** (7): SCRN_HomeScreen; 144×144 tiles; APP_TILE_FOCUSED (4-px STATE_HOVER_OS_DEFAULT ring); NOTIFICATION_BADGE_DEFAULT.
- **Apps (prefab counts):** payment 36, text_messenger 22, social_media 13, contacts 10, fitness 9, gallery 8, settings 8, vehicle_management 8, taxi 6, camera 3, crypto 3, property_management 3, news 2, weather 2, sandbox 1.
  - Screens include SCRN_App_Calls and the splash screens (Dating, Payment(+Blocked), Property_Management, Vehicle_Management, Crypto).
- **Soundsets** follow the in-fiction app names: WHATUP (messenger), SNAPMATIC (camera), PESTER (social), RYDEME (taxi), SCOOTERBROS, DACITYCOIN (crypto), FITNESS, NEWS, WEATHER, PROPERTY, GALLERY, CONTACTS, SETTINGS, CAMERA.
- **Notification center (`notification_center/*`, 27):** notification_bar, notification_message (incoming/outgoing/condensed/expanded/typing/typing_indicator/caption/hint), content cards (contact, default, image, image_large, snippet, social_media, textonly, voice_note), response, input_prompt, text_confirmation.
- AS3: rockstar.display.HighlightPhone, MessageBubble, Waveform. Prefabs tiled_highlight_phone / tiled_hover_highlight_phone.

## 2. Look [C styles]
The phone is a **light** UI, unlike the HUD and menus.
| Element | Recipe |
|---|---|
| App background | PHONE_APP_BACKGROUND_GRADIENT_DEFAULT: vertical PHONE_OS_GRAY_LIGHT → GRAY_XXLIGHT |
| Card | PHONE_CARD_BACKGROUND: BACKGROUND_LIGHT, radius 32 |
| Title | PHONE_DEFAULT_TITLE_TEXT $font14 68/84, tracking 0.5, TEXT_DARK_EMPHASIS_XHIGH |
| Paragraph | PHONE_DEFAULT_PARAGRAPH_TEXT $font15 68/84, TEXT_DARK_EMPHASIS_HIGH; message body uses TEXT_DARK_EMPHASIS_LOW |
| Notification (lock/home) | PHONE_NOTIFICATION_BACKGROUND: BACKGROUND_DARK 40%, 3-px STROKE_DARK 20%, radius 40. Focused: WHITE 70%, radius 40. Adornment ring 4-px STATE_FOCUS, radius 48 |
| Response chip (focused) | BACKGROUND_LIGHT 90% + 3-px STROKE_DARK 20% |
| Clock | PHONE_CLOCK_SMALL $font15, XHIGH, 10-px STROKE_DARK outline at 50% |
| App name label | $font15 TEXT_LIGHT_HIGH on PHONE_APP_NAME_BACKGROUND_RADIUS (radius 48/64) |
| Scrollbar | PHONE_APP_SCROLLBAR_NUB: BACKGROUND_DARK 20%, radius 6 |
| Divider | PHONE_APP_DIVIDER: OS_GRAY_MID 100% |
| Per-app accent | THEME_APP_PAYMENT_ACCENT_PRIMARY, APP_CONTACTS_PRIMARY, APP_TEXT_MESSENGER_ACCENT_PRIMARY (+ MESSAGE_BUBBLE_OUTGOING), APP_FITNESS_RED/AMBER/GREEN, APP_TAXI_*, APP_CRYPTO_GRADIENT, APP_DATING_GREEN … |

GFX palette [C]: #61469B, #BB3693, #7653AB, #6612D1, #0D0525 (purples and magentas), #D4FFDE, #D2A6F3, #FFC924, #F4911E; gradients #A588B6→#D5D1D9 and #50BBDE→#A3E5F3.

## 3. Camera, photo mode, gallery [C ids]
- MV_Phone_Camera; phone/app_camera (3 prefabs); PHONE_APP_CAMERA_SOUNDSET / SNAPMATIC.
- MV_PhotoMode_Root; PHOTO_MODE_MENU_SOUNDSET; uiInputMessagePhotoMode; `photo_mode/photo_mode_unsaved_list_item`; pause index tile `index_photomode` (PM_INDX_PHOTOMODE).
- Framing-grid styles: PHOTO_MODE_GRID_ASPECT_RATIO_{16_9, 185_1, 1_1, 235_1, 2_1, 4_3, 4_5, 9_16}, full-frame 3840×2160 layouts.
- Natives [3P]: `_TAKE_SCREENSHOT_ASYNC 0xEC0416C84F509BFF`, `BEGIN_TAKE_HIGH_QUALITY_PHOTO 0x5FE4CB1E5EA4003F`, `_CREATE_PHOTO_MODE_CAMERA 0x44231ADF1D912AB4`.

## 4. Prior art for custom phone apps [3P]
- FruitBasket and phone-kit build RBF0 phone screens.
- iFruit-Store detours RBF0 LOAD at 0x09DF920 and renders into a phone render target (512×1024, format 29).
- app-dock renders into a 690×1206 target, format 28.
See modding-native-ui.md.

## 5. Pass 2 [C colours / 3P usage]
**Resolved colours:**
- OS: PHONE_OS_GRAY_LIGHT #F2F2F7, OS_GRAY_MID #C3C3CA (dividers), PHONE_OS_BLUE #2A7EFC, PHONE_OS_RED #E42A20, PHONE_OS_GRAY_DARK #404040.
- Surfaces: cards #F9F9F9; nav bar #F9F9F9; default phone background #C4C4C4.
- Focus and accent: STATE_HOVER_OS_DEFAULT #F9F9F9 (the focus ring is white); THEME_ACCENT_PRIMARY_PHONE_DEFAULT #111111.
- Text: titles #111111, paragraphs #20202C.
- Per-app accents are listed in tokens.md §2. The outgoing message bubble is #CFE2FF on #2572E6.

**Working mod routes:**
- **vicehook `phoneAppAdd`:** data binding plus the `cellphone` UI-event channel. "Tested in game".
- **VISE grid app and wallpaper:** the wallpaper is live; the grid write is not run.
- **app-dock:** a 690×1206 render target in format 28.
- **bbc-mods:** hijacks the `to_app_weather` tile with `UiCustomRadio` bindings.
- **Phone layout paths** (vicehook/FruitBasket):

| Layout | Hash |
|---|---|
| `phone/phone_launcher.zmt` | 9645f8a2a96c09f2 |
| `phone/app_homescreen/screens/homescreen_main.zmt` | f1a2138fa194fa06 |
| `phone/app_sandbox/screens/app_sandbox_main.zmt` | a7e0bb0b4392d007 |

- **Icons:** APP_ICON_DEFAULT name64 0x7F76BAFA77B67264.
- **Gotcha:** FruitBasket notes that COLOR_GRAY_XXDARK "is see-through in game".

## 6. Pass 3: blueprints and recreation
- The phone canvas is **864×1536** (`phone_host` → `PAN_PhoneContent`) [C]. Recipes: [screens/phone-home.md](screens/phone-home.md), [screens/phone-apps.md](screens/phone-apps.md) (contacts, settings, weather, messenger).
- The app grid is a WrapPanel: 672 px wide, 32-px spacing, 4 tiles of 144 px per row [C]. Recreation: [recreations/phone-home.html](recreations/phone-home.html).
- App icons, the wallpaper (`phone_home_background_01`) and app art are decoded in `assets/textures/tiled/` [C]. 8 tiled ids are missing from every texture store.
