**Placement.** `STACK_ToastFeed` is right-aligned in the top-right grid of `MV_HUD`. With the `SAFEFRAME_HUD` inset (0.95 × 0.90, so 96 px / 108 px at 2160p), the toast's right edge is at x 3744 and its top at y ≈ 536 [C safeframe / I solved].

**Look.**
- Background: `HUD_TOAST_BACKGROUND`, a #20202C gradient (70% → 100%) with a 3-px stroke at 30%.
- Title: `HUD_TOAST_TEXT_TITLE` (64 px condensed bold, tracking .6, truncated with "…").
- Body: 52 px regular.
- Icon panel: 184 px.

**Recreation.** ../recreations/hud-toast-help.html.
