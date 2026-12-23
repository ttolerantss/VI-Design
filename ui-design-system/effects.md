# UI effects: blur, dim, glow, shadow, outline (pass 4)

Build: Xbox Series 1.0.2.1. All px values are fwui units on the 3840×2160 canvas unless marked @1080.
Labels: **[C]** read from game data (file/offset/value given), **[I]** inferred (method given), **[U]** unknown.
Machine-readable values: [data/effects.json](data/effects.json). Scripts: `scripts/filters_dump.py`, `scripts/apfx_stack.py`.

## 1. What this pass found

1. **The fwui style system has real Flash-style filters.** `rage__fwuiObjectStyleProperty` holds a `rage__fwuiFilterSet` (array of filters). The catalog defines four filter types: `rage__fwuiFilterBlur`, `rage__fwuiFilterGlow`, `rage__fwuiFilterBevel` and an unnamed drop-shadow filter `0xff39b134`. The styles catalog contains 57 filter sets: 2 Blur, 20 Glow and 35 DropShadow. No Bevel filters are used. All of them are decoded in §4–5. **[C]**
2. **`HUD_EFFECT_BACKGROUND_BLUR` is not a filter.** It is an image style property (`0xf2aa5c5c`) whose texture is the hash `0xdd31fa76` with **no texture dictionary**. Every `IMG_Blur` also carries `uiUVCoordScreenSpaceRemapBehavior`. So the plate samples a full-screen, already-blurred copy of the frame through screen-space UVs, like `backdrop-filter`. The blur radius is set by the renderer, not by UI data. **[C]** for the mechanism, **[I]** for the radius (§2).
3. **The pause-menu look is the animpostfx stack `HUD_PauseMenu` (0xF4089660).** It was decoded from the encrypted `data/effects/animpostfx/animpostfx_stacks` (652,280 bytes) and has 8 layers: two Gaussian blurs, a vignette tinted `#20202C`, film grain, a LUT, an overlay layer and two gamma layers. It also uses the timecycle modifier `HUD_PauseMenu` (exposure −1 EV, contrast 1.25). **[C]**

## 2. HUD plate background blur (`HUD_EFFECT_BACKGROUND_BLUR`, 218 uses)

| Property | Value | Label | Source |
|---|---|---|---|
| Style property | `0xf2aa5c5c` {TextureDictionary 0, Texture `0xdd31fa76`, TiledTextureId 0, Dither 0} | C | `data/ui/styles_catalog.psin` @0x3e1d0–0x3e1f0 |
| Texture name | `0xdd31fa76`. Not resolved: no hit in hashdb.tsv, names.tsv, NotHGM (17 files), the decompile src, or the exe strings | U | search log |
| Sampling | `UIImage IMG_Blur`, Stretch FILL, behaviour `uiUVCoordScreenSpaceRemapBehavior` (0x20f512f3, size 112; two VEC4V UV-rect members 0x655df3cd and 0x42c3ae99, shared with `rage__fwuiImageParameters`) | C | layouts/**, SDK psoschema |
| Other effect ids in the same slot | 0x2ec7b7a4 (MENU_BACKGROUND_SETTINGS_ART), 0x9aca01e6, 0x03ea3ed4. All three are ordinary textures in dictionary `0x97af5e91d0cf2a75` | C | styles_catalog.psin @0x3e1b8, 0x3e618, 0x3e640 |
| Tint | none on the image. The plate above it supplies the tint: `COLOR_BACKGROUND_DARK #20202C` as a vertical gradient from 70% to 100%, or a flat fill | C | layouts, README rule 4 |
| Blur radius | **σ ≈ 24 px @2160 (12 px @1080)** | I | see below |
| Saturation / brightness | no term on the HUD blur. Assume 1.0 | I | |

**How the radius was inferred.** No UI file, PSO struct or exe string gives a pixel radius. The renderer's blur library is in `shaders/v2/fxdb/sga_xbsx_final.fxdb` (271 MB, SGD5, extracted read-only). Its technique list is Directional, Radial, GaussianAberrativePrePass, GaussianPyramidAnalysis/Synthesis (with Fast, Mask, Vignette and Tonemapping variants), GaussianSeparableHorizontal/Vertical(+RGBA, DepthAware), Circular, Sharpen, DownsampleCopy/UpsampleCopy and BlurredEdges. The only data-driven blur in the game that drives UI, `HUD_PauseMenu`, uses `GaussianMode 3` with `EnableHalfRes`. A half-res Gaussian pyramid of 4 levels gives an effective σ of about 16–32 px on a 2160p frame. 24 px is the midpoint, and it matches the value pass 3 used in `recreate.py` (`blur(24px)`). **Calibrate this against one in-game capture**, for example the stat meter plate on a high-contrast background. The PercyStar SGD5 viewer can show member defaults for the `BlurFilters` effect. That is the next place to look.

## 3. Pause-menu background (`HUD_PauseMenu` animpostfx stack)

The stack is at `animpostfx_stacks.psin` (decrypted with `rpf9_member.py`) record @0x5afe0, struct `0x338845e4`, Name `HUD_PauseMenu`, Priority 20. The game plays it from the pause handler (`VISE docs/re-deep`: "started in UI/Pause handler 0x02356A70"). Layer order follows `EffectCollections` (struct `0x5c9019bf`). Timelines are in `Effects[]`. Every layer eases with `EASE_SINE_INOUT` (enum 0x4eeed54e value 4) on the way in and out. **[C]**

| Layer (collection offset, struct) | Values | In / Out | Label |
|---|---|---|---|
| Blur #0 (+128, 0xf116224b) | Stage `STAGE_LATE`(2), BlurType 0, **GaussianMode 3**, **MaxBlurSize 1.0**, **EnableHalfRes true**, BlurStartDepth 5, FullBlurDepth 10, QuickCenterLook centre (0.5, 0.5), vignetting off, chromatic aberration on: Term 25, SplitColor 0xff0000ff, MaskType 0, MaskMultiplier 1 | 50 ms / 500 ms | C |
| Blur #1 (+128) | Stage 1, the same blur settings, chromatic aberration Term 200, SplitColor 0xffdc00ff, MaskType 5 | 10 000 ms / 500 ms | C |
| Vignette (+80, 0x2c8e9914) | Enabled, stage 1, Center (0.5, 0.5), InnerRadius 0, **OuterRadius 1.25**, GradientCurve EASE_LINEAR_IN, AxisScales (1, 1), **Opacity 1.0**, **TintColor 0xFF2C2020 (ABGR) = #20202C**, AnimateOpacity true | 50 ms / – | C |
| Grain (+96, 0x70c84607) | Seed 90 (random seed on), Amount 1.0, Size 50, EvolutionSpeed 0.5, NoiseContrastFactor 0.5, NumSamples 1, Opacity 1 | 10 000 ms / – | C |
| LUT (+16, 0xbbd2343e) | LUTName and LUTDarkName `0x7dcce352` (name not resolved), LUTLayerID 1, SingleColorScale 1 | 10 000 ms / – | C (name U) |
| Overlay layer (+32, 0x6f677ed1) | Stage LATE, BlendMode 0, MaxStrength 0.2, UVScale 1.0. Its purpose is unknown | 50 / 500 ms | C (purpose U) |
| Brightness/contrast/gamma ×2 (+176, 0x87aabf18) | Brightness 0, Contrast 0, **Gamma −0.5** | 50 / 500 ms | C |
| Timecycle modifier `HUD_PauseMenu` (TC_mods_APFX.xml, groupApplyTag animpostfx) | **postfx_exposure −1.0**, contrast_amount 1.25, contrast_pivot 0.5, local_exposure_hl_contrast 0.75, sh_contrast 1.0. `HUD_PauseMenu_Dark` is identical | – | C |
| Related modifiers | `HUD_Clarity` (bloom 0), `HUD_Desat` (desaturation 0.5). Neither is a stack. `Jason_Lucia_Pause_Menu` (CS_Bespoke) is a cutscene grade | – | C |

**Menu dim.** No pause layout has a full-screen dim rectangle. The left blade is `BACKGROUND_PAUSE_MENU`, a gradient at −79° from `#20202C` 100% to 80%. The darkening comes from post-FX. −1 EV halves linear light, and 0.5^(1/2.2) = 0.73, which equals a **black overlay at about 27%** in sRGB. On top of that come contrast 1.25, a `#20202C` vignette and the gamma −0.5 layers. **menu_dim_alpha = 0.27 [I].** VISE's ui_kit uses black at 50% as its fallback when it cannot play the stack, which is a cruder stand-in.

**Pause blur radius [I]:** σ ≈ 40 px @2160 (20 px @1080). This is the full-strength (MaxBlurSize 1.0) half-res pyramid. It is stronger than the HUD plate blur because the whole frame is meant to read as out of focus. Calibrate against a capture.

## 4. Glows (rage__fwuiFilterGlow, styles_catalog.psin block 0xb12abe4e @0x7e300, 20 records × 40 bytes)

Glow fields (named via the SDK schema and NotHGM): GlowColor (colour name hash), Strength, Alpha, HorizontalBlur, VerticalBlur, Passes, InnerGlow, Knockout. **[C]**

| Style | Colour | Alpha | blurX/Y | Strength | Passes | Inner/Knockout | Offsets |
|---|---|---|---|---|---|---|---|
| HUD_OBJECTIVE_TEXT_GLOW (12 sets, every variant) | COLOR_TEXT_LIGHT_EMPHASIS_XHIGH #F9F9F9 | 0.5 | 10 / 10 | 3 | 1 | no/no | 0x7e300–0x7e4b8 |
| MISSION_NAME_FEED_TITLE_GLOW (4) | COLOR_MISSION_NAME_GLOW #FF3D6D (palettes 1–3: #E1B70E, #CEA80D, #DC2D58) | 1.0 | 30 / 30 | 3 | 1 | no/no | 0x7e4e0–0x7e558 |
| CREDITS_THEME_NAME/TITLE_NARROW_GLOW | COLOR_TEXT_CREDITS_GLOW #FF5693 | 1.0 | 6 / 6 | 2 | 1 | no/no | 0x7e580, 0x7e5d0 |
| CREDITS_THEME_NAME/TITLE_WIDE_GLOW | #FF5693 | 0.5 | 80 / 80 | 3 | 1 | no/no | 0x7e5a8, 0x7e5f8 |

Animation: the objective glow fades out over 1.5 s, the area name over 1.3 s, and the credits narrow/wide glow wrappers over 0.5/1 s (motion-specs.md). Scaleform side: `rockstar.display.Glow` creates `new GlowFilter()` with Flash defaults (#FF0000, alpha 1, blur 6, strength 2), then its setters apply colour from ColorStore, alpha, blur (sets blurX and blurY together), strength and quality. `updateGlowFilter` sets `BitmapFilterQuality.LOW`. **[C bytecode / I for the defaults]**

## 5. Drop shadows, blur filters and outlines

**DropShadow filter `0xff39b134`** (struct 0x061fbe16: ShadowColor, Strength, Alpha, HorizontalBlur, VerticalBlur, Distance, Passes, Angle, HideObject, 0x3d9b15f1, Knockout). Block @0x7ba80, 35 records × 48 bytes. **[C]**

| Styles | Colour | Alpha | blur | Distance | Angle | Strength/Passes |
|---|---|---|---|---|---|---|
| PHONE_NOTIFICATION_HEADER_APP (4), 0xcb65c5d6, 0xad758581 | COLOR_EFFECT_DROP_SHADOW #111111 | 0.75 | 2 | 4 | 45° | 1 / 1 |
| SOCIAL_MEDIA_LIVESTREAM_FEED_USERNAME_TEXT (4) | COLOR_PURE_BLACK #000000 | 70.0 raw (clamps to 1 [I]) | 4 | 4 | 84° | 1 / 1 |
| SOCIAL_MEDIA_LIVESTREAM_FEED_COMMENT_TEXT (16) | #000000 | 70.0 raw | 4 | 4 | 90° | 1 / 1 |
| ARCADE_GAME_CARD_NAME / CATEGORY / DESCRIPTION (3 each) | COLOR_BLACK #111111 | 1.0 | 4 | 4 | 45° | 1 / 1 |

**Blur filter** (`rage__fwuiFilterBlur`: HorizontalBlur, VerticalBlur, Passes), @0x7e2d0 and @0x7e2e8: CREDITS_THEME_TITLE_DROP_SHADOW and CREDITS_THEME_NAME_DROP_SHADOW use blur 2/2 with **3 passes**. The style draws a blurred copy of the text as a soft shadow. **[C]**

**Rectangle shadow:** SETTINGS_APP_CARD_DROP_SHADOW is a `#111111` fill at 20%, radius 16, with margins −1/−1/−1/−2. It is a plain rectangle, not a filter. **[C]**

**Text outlines** (fwui text style `outline`, a histogram over 605 outlined styles): **[C]**

| Thickness | Colour | Alpha | Uses | Example |
|---|---|---|---|---|
| 12 | COLOR_EFFECT_OUTLINE #111111 | 100 | 126 | HUD objective, OVERLAY_MENU_TEXT |
| 10 | COLOR_STROKE_DARK #20202C | 50 | 40 | phone notification body |
| 6 | #20202C | 100 | 35 | scoreboard |
| 12 | #20202C | 100 | 34 | character-switch count, overlay stats |
| 8 | #111111 | 100 | 26 | OVERLAY_MENU_TEXT_HEADER |
| 4 | #20202C | 100 | 8 | HUD_MODULAR_COUNTDOWN(_DROP_SHADOW: fill #20202C 70%) |
| 10, offset 2 | #111111 | 100 | 6 | TRAY_DESCRIPTION_TEXT |
| 14 / 14 off 2 / 12 off 2 / 9 / 3 | various | 100 | ≤6 | prices, wheel description, score timers, reticle score |
| 3, offset 2 | #20202C | 100 | – | HUD_OVERLAY_STROKE (a box stroke) |

## 6. CSS equivalent

Scale: 1080p px = 2160 value ÷ 2.

```css
/* HUD plate: blur + tinted plate (draw the plate's gradient over the blur) */
.plate      { position: relative; }
.plate::before { content:""; position:absolute; inset:0; backdrop-filter: blur(12px); /* σ 24 @2160 [I] */ }
.plate::after  { content:""; position:absolute; inset:0;
  background: linear-gradient(180deg, rgba(32,32,44,.70), rgba(32,32,44,1)); }

/* Pause world (apply to the game-frame layer) */
.world.paused { filter: blur(20px) brightness(.73) contrast(1.25); /* σ 40 @2160 [I]; -1 EV; contrast 1.25 [C] */
  transition: filter .5s cubic-bezier(.37,0,.63,1); /* EASE_SINE_INOUT; 50 ms in, 500 ms out */ }
.world.paused::after { content:""; position:absolute; inset:0; pointer-events:none;
  background: radial-gradient(ellipse at 50% 50%, rgba(32,32,44,0) 0%, rgba(32,32,44,1) 125%); } /* vignette inner 0 → outer 1.25 */
/* Fallback when post-FX is unavailable: background: rgba(0,0,0,.27) */

/* Text outline: 12 px @2160 is 6 px outside the glyph at 1080 → stroke 12 px painted under the fill */
.t-outline-12 { paint-order: stroke fill; -webkit-text-stroke: 12px #111; }
.t-outline-12-alt { text-shadow: 0 0 0 #111, /* or 8-direction */ 6px 0 #111, -6px 0 #111, 0 6px #111, 0 -6px #111,
                    4px 4px #111, -4px 4px #111, 4px -4px #111, -4px -4px #111; }

/* Drop shadows (distance 4 @2160 = 2 @1080, Flash angle clockwise from +x) */
.ds-phone   { filter: drop-shadow(1.41px 1.41px 0.5px rgba(17,17,17,.75)); }   /* blur 2 → σ .25 @1080 */
.ds-arcade  { filter: drop-shadow(1.41px 1.41px 1.1px #111); }                 /* blur 4 → σ .56 @1080 */
.ds-live-user { filter: drop-shadow(.21px 1.99px 1.1px #000); }  /* 84° */
.ds-live-comment { filter: drop-shadow(0 2px 1.1px #000); }      /* 90° */

/* Glows (strength n ≈ n stacked layers, clamp) */
.glow-objective { filter: drop-shadow(0 0 2.9px rgba(249,249,249,.5)) drop-shadow(0 0 2.9px rgba(249,249,249,.5)) drop-shadow(0 0 2.9px rgba(249,249,249,.5)); }
.glow-mission   { filter: drop-shadow(0 0 8.7px #FF3D6D) drop-shadow(0 0 8.7px #FF3D6D) drop-shadow(0 0 8.7px #FF3D6D); }
.glow-credits-narrow { filter: drop-shadow(0 0 1.7px #FF5693) drop-shadow(0 0 1.7px #FF5693); }
.glow-credits-wide   { filter: drop-shadow(0 0 23px rgba(255,86,147,.5)) drop-shadow(0 0 23px rgba(255,86,147,.5)) drop-shadow(0 0 23px rgba(255,86,147,.5)); }
```

**Mapping Flash/fwui filters to CSS.** A Flash or Scaleform blur is a box blur of width `blurX` repeated `quality`/`Passes` times. The Scaleform shaders are `SF_Box1Blur` and `SF_Box2Blur` in the `scaleform_shaders_blurs` effect. n box passes of width w give a Gaussian with **σ = √(n·(w²−1)/12)**. CSS `filter: blur(x)` takes σ directly. `drop-shadow`/`text-shadow`/`box-shadow` take a *blur radius* of **2σ**. Halve everything for 1080p. Worked values @1080, as a CSS shadow radius: blur 2→0.5, 4→1.1, 6→1.7, 10→2.9, 30→8.7, 80→23.1. Blur 2 with 3 passes gives σ 0.43, so `blur(.43px)`. `strength` multiplies the shadow's alpha before clamping. Approximate it with ⌈strength⌉ stacked identical shadows, or with an SVG `feComponentTransfer` slope = strength. `knockout` corresponds to SVG `feComposite operator="out"`, and `inner` to an inset shadow. A DropShadow's `distance`/`angle` become `dx = d·cos a`, `dy = d·sin a`, with y pointing down.

## 7. WebGL equivalent

Use a dual-filter (Kawase-style) pyramid. It matches the game's GaussianPyramidAnalysis/Synthesis at half resolution and is cheap. With 4 down + 4 up passes starting at half res, offset 1.0 gives σ ≈ 24 px at 2160p. Use 5 levels or offset 1.5 for the pause blur (σ ≈ 40). Then apply the plate tint, or for the pause menu the exposure, contrast and vignette.

```glsl
// downsample (render to half-size target each step)
uniform sampler2D src; uniform vec2 halfpixel; uniform float offset; varying vec2 uv;
void main(){
  vec4 s = texture2D(src, uv) * 4.0;
  s += texture2D(src, uv - halfpixel*offset);  s += texture2D(src, uv + halfpixel*offset);
  s += texture2D(src, uv + vec2(halfpixel.x,-halfpixel.y)*offset);
  s += texture2D(src, uv - vec2(halfpixel.x,-halfpixel.y)*offset);
  gl_FragColor = s / 8.0;
}
// upsample (render to double-size target each step)
void main(){
  vec2 h = halfpixel*offset; vec4 s = vec4(0.0);
  s += texture2D(src, uv + vec2(-h.x*2.0, 0.0));     s += texture2D(src, uv + vec2(-h.x, h.y))*2.0;
  s += texture2D(src, uv + vec2(0.0, h.y*2.0));      s += texture2D(src, uv + vec2(h.x, h.y))*2.0;
  s += texture2D(src, uv + vec2(h.x*2.0, 0.0));      s += texture2D(src, uv + vec2(h.x, -h.y))*2.0;
  s += texture2D(src, uv + vec2(0.0, -h.y*2.0));     s += texture2D(src, uv + vec2(-h.x, -h.y))*2.0;
  gl_FragColor = s / 12.0;
}
// pause composite (linear-light input): exposure -1 EV, contrast 1.25 @ .5, vignette #20202C 0→1.25
uniform float t; // 0..1 SINE_INOUT ramp
void main(){
  vec3 c = texture2D(blurred, uv).rgb * mix(1.0, 0.5, t);
  c = (c - 0.5) * mix(1.0, 1.25, t) + 0.5;
  float v = clamp(length(uv - 0.5) / 1.25, 0.0, 1.0);           // InnerRadius 0, OuterRadius 1.25, linear
  c = mix(c, vec3(32.,32.,44.)/255., v * t);
  gl_FragColor = vec4(c, 1.0);
}
```

For the HUD plates, sample the blurred full-screen target with screen-space UVs, as `uiUVCoordScreenSpaceRemapBehavior` does: `uv = gl_FragCoord.xy / resolution`. Draw the plate's gradient on top.

## 8. Open items
- Texture hash `0xdd31fa76` (the HUD blur render target) and LUT `0x7dcce352` are unresolved.
- Enum names: BlurType 0 (0x2082504e), GaussianMode 3 (0x3ce31ce5), PostFXStage 1 (0x61f24b6b; 0 = STAGE_EARLY, 2 = STAGE_LATE, −1 = STAGE_NONE, 4 = STAGE_COUNT, all brute-forced), and the purpose of collection +32 (0x6f677ed1).
- The pixel radii of both blurs are code or shader constants. Get them from an in-game capture, or from the SGD5 member defaults of the blur effect (PercyStar viewer).
- SplitColor/Term on the chromatic-aberration sub-struct: the units are not known.

## 9. Search log

| Query / action | Where | Hits |
|---|---|---|
| bytes of 0xdd31fa76 / 0x9aca01e6 / 0x03ea3ed4 / 0x2ec7b7a4 (LE+BE) | uipass3 ext data/ui (1,364 entries) | 1 each, all in styles_catalog.psin |
| `dd31fa76` | hashdb.tsv, names.tsv, names_small.tsv, NotHGM community+gpl | 0 |
| `0xdd31fa76` / `-583927178` / `3710024310` | q8j-dev decompile src | 0 |
| styles with `effect` | fwui_styles.json | 42 (1 blur; others are textures or 0) |
| keys matching filter/effect/blur/glow/shadow/screenspace | SDK psoschema (22,341 defs) | 35 defs. Key ones: fwuiFilter{,Blur,Glow,Bevel,Set}, uiUVCoordScreenSpaceRemapBehavior |
| fwuiFilter subclasses | SDK psoschema | 6 (Bevel, Blur, Glow, 0xff39b134, 0x03196192 = 5×VEC4, probably a colour matrix, 0x7533da3f no members) |
| member hashes 0x9c2c9861 / 0x1ecb9f8d / 0xbef65d54 / 0x3c59e413 | NotHGM | HorizontalBlur, VerticalBlur, GlowColor, InnerGlow |
| filter blocks in styles_catalog | psin block table | Blur 2, Glow 20, DropShadow 35, Bevel 0, FilterSet 57 |
| `blur` / `kawase` / `gauss` / `glow` / `dropshadow` | exe_strings.tsv (353,677) | blur 10. Includes scaleform_shaders_blurs, BlurFilters, BlurredEdges, flash.filters.* |
| shaders.rpf list | rpf9tool | 3 entries (fxdb init 3 MB, fxdb 271 MB, pipeline cache) |
| strings matching blur/gauss/pyramid | sga_xbsx_final.fxdb | 390 candidate tokens, 78 non-wrapped names (GaussianPyramid*, SF_Box1/2Blur*, BoxBlurFullScreen*) |
| timecycle names matching pause/menu/hud/blur/frontend | tc_modifier_names.txt | 7 HUD/pause (HUD_PauseMenu, _Dark, HUD_Clarity, _Dark, HUD_Desat, Jason_Lucia_Pause_Menu, shop_menu_*) |
| HUD_PauseMenu joaat 0xF4089660 | animpostfx_stacks.psin (decrypted, 652,280 B) | 1 stack record @0x5afe0 |
| GlowFilter / BlurFilter / DropShadowFilter | data/abc (60 dumps) | 1 file (hud Main, 13 refs): Glow wrapper only, no Blur/DropShadow |
| SCREENBLUR / BLUR / POSTFX / ANIMPOSTFX / TIMECYCLE | openrage, OnlyMoisties, NotHGM natives | openrage 31 `blurred`, 6 _PLAY_POSTFX, …; NotHGM natives 29 postfx/timecycle names; OnlyMoisties 0 |
| backdrop / GlowFilter / BlurFilter / DropShadow / ScreenBlur / animpostfx / HUD_PauseMenu / gaussian / blur | mod sources in dl/* (excl. SDK, decompile, hash DBs) | 60 / 0 / 0 / 1 / 0 / 71 / 9 / 10 / 168 files. Relevant: VISE ui_kit plays HUD_PauseMenu (fallback dim black 0.5), vicehook D2D Gaussian (σ = strength/3) |
| blur / glow / shadow / postfx / timecycle / backdrop | PortWatch `/api/lab/mods` (307 mods) | 8 / 19 / 5 / 0 / 0 / 3 matches. Nothing on native values. Neon Weapon Wheel notes that the native wheel has "blur boxes" |
| UI/shader repos | awesome-gta6-reverse-engineering (first 100k chars) | 10 shader/timecycle tools (PercyStar SGD5 browser cloned to dl_effects; docs only) |
| morluto/rea | GitHub | generic RE agent; nothing on GTA VI UI |
