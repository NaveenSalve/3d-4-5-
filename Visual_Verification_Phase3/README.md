# Visual Verification — Phase 3

> **Important Honesty Notice:** This container environment does **not** include Blender, Chromium, Playwright, or a headless WebGL renderer. Live interactive 3D screenshots of the running WebGL canvas therefore **could not be captured** (`LIVE_WEBGL_CAPTURE: NOT VERIFIED — no headless browser`).

Instead, the five PNG files in this folder are **pure-Python coordinate-accurate top-down plan diagrams** generated directly from the scene's canonical JSON footprints (`Canonical_Building_Registry.json`, `src/data/campus_buildings.json`, and `src/data/osm_campus_gis.json`) to verify placement, road clearances, and zero overlap.

## Diagram Index
| File | Region | What It Shows |
|---|---|---|
| `01_Full_Campus_Phase3_Plan.png` | Full Campus (`x ∈ [-860,860], z ∈ [-1420,1420]`) | All 5 integrated sectors, 9 newly added academic blocks (teal), upgraded RCC (gold), Main Gatehouse (amber), and IGH stormwater lake (cyan-blue). |
| `02_Academic_Core_9_Added_Blocks_Plan.png` | Sector 01 Academic Core | Exact OSM polygon fit of the 9 newly rendered academic buildings alongside existing S01 buildings and roads. |
| `03_Research_Centre_RCC_Plan.png` | `IITH-AC-005` (`57.94, -250.51`) | Preserved 10-vertex OSM polygon (`54.3 × 72.0 m`, `3,103.6 m²`) clear of neighboring blocks and roads. |
| `04_Main_Gatehouse_NH65_Plan.png` | Main Gate (`-272.5, 1296.0`) | Portal canopy straddling inbound (`OSM-WAY-305851979`) and outbound (`OSM-WAY-742766566`) carriageways with central median cabin and kiosks tucked beside outer piers clear of footways. |
| `05_IGH_Stormwater_Lake_Plan.png` | IGH & Lake (`-532.8, 526.0`) | Verified stormwater storage & groundwater recharge lake north of IGH (`0` road overlaps; `~40 m` east of `OSM-WAY-898470530`). |

## Color Legend
- **Teal polygons:** 9 Phase 3 OSM-verified Academic Core buildings added via `src/sector01/Phase2AcademicBlocks.tsx`.
- **Gold polygon:** Upgraded Research Centres Complex (`IITH-AC-005`).
- **Amber rectangle:** Main Gatehouse canopy (`IITH-NODE-GATE`).
- **Cyan-blue basin / grey berm:** IGH Stormwater Storage & Recharge Lake.
- **Terracotta rectangle:** International Guest House (`IITH-SUP-IGH-001`).
- **Blue-slate / muted rectangles:** Existing canonical S01–S05 buildings.
- **Light grey lines:** `osm_campus_gis.json` roads and paths.
