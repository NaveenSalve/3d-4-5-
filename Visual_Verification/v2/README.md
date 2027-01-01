# Visual Verification — v2 (`Visual_Verification/v2/`)

**Status:** **`NOT VERIFIED`** (no screenshots captured in this environment)

## Why no screenshots are present
- **Blender:** Not installed (`command -v blender` returned missing).
- **Headless browsers / automation:** `chromium`, `chromium-browser`, `google-chrome`, `firefox`, `playwright`, `puppeteer`, and `xvfb-run` are all absent from this container.
- **Static GLB:** No `.glb` file exists on disk; `IITH_Campus360_Updated_v2.glb` is generated client-side via the app's **Export GLB** button.

No synthetic renders, CAD plots, or mock images were placed in this folder as substitutes.

## Required local captures to place here
1. `01_main_gate_nh65_app.png` — App preset `Main Gate / NH65`
2. `02_kandi_uturn_app.png` — App preset `Kandi U-Turn`
3. `03_full_campus_overview_app.png` — App preset `Overview`
4. `04_blender_v2_glb_top_view.png` — Exact exported `IITH_Campus360_Updated_v2.glb` opened in Blender (top orthographic)
5. `05_blender_v2_glb_nh65_kandi.png` — Blender close-up of NH-65 median, Kandi U-turn apron, and Main Gate entry/exit flares
6. `06_blender_v2_glb_foliage_closeup.png` — Blender close-up confirming natural varied green foliage and zero white spheres
