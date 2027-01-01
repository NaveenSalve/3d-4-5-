# IITH Campus360 v2 — Final Georeference & Visual Acceptance Audit

**Audit Mode:** Verification only. No visual or geometry changes were made.
**Related Deliverables:**
- `IITH_Campus360_v2_Georeference_Check.csv` (15 distributed control points)
- `IITH_Campus360_v2_Export_Integrity.md`
- `Visual_Verification/v2/README.md`

---

## 1. Georeference Sign & Coordinate Audit — **PASS**

### Independent check of `17.596188° N, 78.125242° E` vs origin `17.5922973° N, 78.1237173° E`

| Coordinate Convention | East / X (m) | North / Z (m) | Explanation |
|---|---:|---:|---|
| **Standard Geographic ENU (`+East, +North, +Up`)** — WGS84 `(M, N)` | **`+161.84`** | **`+430.61` (North)** | Increasing latitude (`+0.0038907°`) is **positive North**. |
| **Application Three.js / glTF Right-Handed Y-Up (`+X=East, +Y=Up, +Z=South=-North`)** — WGS84 | **`+161.84`** | **`-430.61` (`Z`)** | Intentional right-handed Y-up mapping: `Z = -North`. |
| **Manifest Reported (`110,680 / 111,320` tangent approx)** | **`+161.79`** | **`-430.62` (`Z`)** | Matches WGS84 to **`0.050 m` X / `0.014 m` Z** (`0.052 m` total). |

**Conclusion:** The negative `Z` value (`-430.62`) is **NOT a sign error**. It is the intentional, standard Three.js / glTF 2.0 right-handed Y-up axis conversion (`X = +East, Y = +Up, Z = -North`).

### Full campus-wide verification (ALL 64 locations in `src/data/campus_locations.json`)
- With **`Z = -North`** (current model): mean error **`0.077 m`**, max error **`0.183 m`**.
- If erroneously flipped to **`Z = +North`**: mean error explodes to **`1,083.4 m`** (Main Gate flips to the north end, SNCC flips to the south end).
- `15` distributed control points (North `SNCC`, South `Main Gate`, West `IGH`, East `Campus Structure 20`, Center `KRC`, `Academic Block A`, `Hostel Circle`, `Sarabhai`, `TiHAN`, `CCE`, `Hospital`, `Faculty Tower`, `Girls Hostel I`, `Supplied Ref`, `Origin`) are recorded in `IITH_Campus360_v2_Georeference_Check.csv` — **ALL 15 PASS**.

---

## 2. Check-by-Check Acceptance Matrix

| # | Check Item | Status | Evidence / Notes |
|---|---|---|---|
| 1 | Georeference sign & axis convention (`ENU` vs `X/Z`) | **PASS** | Verified mathematically across all `64` lat/lon locations (`0.077 m` mean, `0.183 m` max error); `Z = -North` is intentional Three.js/glTF right-handed Y-up. |
| 2 | Control point accuracy (`15` distributed points) | **PASS** | Recorded in `IITH_Campus360_v2_Georeference_Check.csv`; all errors `≤ 0.183 m`. |
| 3 | Actual `IITH_Campus360_Updated_v2.glb` opened & inspected in Blender | **NOT VERIFIED** | `blender` is not installed in this container, and no pre-exported `.glb` file exists on disk (generated client-side by the app's Export GLB button). |
| 4 | Headless GLTFExporter binary structure & material check | **PARTIAL** | Real Three.js `GLTFExporter` succeeded on env + S03 landscaping (`536` nodes, `528` meshes, `34` materials, `EXT_mesh_gpu_instancing` on `17` nodes). Texture maps were stripped in-memory only for Node serialization; full textured export not visually checked. |
| 5 | Tree foliage materials (env + S03 — `FullCampusScene`) | **PASS** (data) / **NOT VERIFIED** (rendered) | `14` distinct linear-green `baseColorFactor` materials exported; `0` white foliage materials; `0` foliage `instanceColor` attributes; `1,240` OSM canopy spheres (`620` trees) + `87` S03 canopy spheres preserved. |
| 6 | Tree foliage in standalone S04 / S05 views | **PARTIAL** | `Sector04Landscaping.tsx:98` and `Sector05Environment.tsx:154` still call `setColorAt()`, though neither is mounted in `FullCampusScene.tsx` / `IITH_Campus360_Updated_v2.glb`. Base `foliageCanopy` is `0x5d8247` (green, not white), so standalone exports would be uniform green, not white. |
| 7 | NH-65 divided carriageways, median, Main Gate & Kandi U-turn geometry | **PASS** (data) / **NOT VERIFIED** (rendered) | `0` EB↔WB crossings; `71.7 m` Kandi Junction median opening (`x ∈ [-662, -592]`); `11.58 m` east-end spacing joining `OSM-WAY-1239017018/17`; `0` building overlaps; `MainGate_Entry/Exit_Apron` connect to eastbound NH-65. |
| 8 | Floating western road clipped & terrain-snapped | **PASS** (data) / **NOT VERIFIED** (rendered) | `0 / 424` road-layer meshes exceed `±2490 m` clip or `±2700 m` terrain bounds. `OSM-WAY-1549539597/1549539599` end cleanly at `X ≈ -2481 m`, terrain-snapped `Y = 0.22..18.39 m`. |
| 9 | Unrelated building/landscape materials unchanged | **PASS** | Only `campusMaterials.ts` (`treeFoliage`), `Sector03Landscaping.tsx`, `campusEnvironment.ts`, and `FullCampusScene.tsx` were edited; S01/S02/S04/S05 building geometry and Convention Centre (`IITH-SUP-CCE-001`) untouched. |
| 10 | Camera presets (`Main Gate / NH65`, `Kandi U-Turn`, `Overview`) | **PARTIAL** | Presets exist and point at verified targets (`main_gate_nh65`, `kandi_uturn`, `overview`); actual rendered frames are **NOT VERIFIED**. |
| 11 | Blender / browser screenshots captured in `Visual_Verification/v2/` | **NOT VERIFIED** | Neither Blender nor any headless browser (`chromium`/`chrome`/`firefox`/`playwright`/`puppeteer`/`xvfb-run`) is installed. No screenshots fabricated. |
| 12 | Road & route separation (closed old gate, median separation) | **PASS** | Closed old gate unconnected; `0` pedestrian edges cross NH-65 median (East or West); `0` cross westbound carriageway. |
| 13 | Pedestrian navigation graph regression (`3,782` ordered pairs) | **PASS** | `844` nodes, `979` active edges, `4` blocked, single component `[844]`; **`3,422 PASS / 360 PARTIAL / 0 FAIL`**. |

---

## 3. Manual Acceptance Steps Required (To Close `NOT VERIFIED` Items)

Because Blender and headless browsers are unavailable in this runtime environment, perform these three quick checks on your local workstation before final sign-off:
1. Open the running app, click **Main Gate / NH65**, **Kandi U-Turn**, and **Overview** presets, and confirm road textures, arrows, median bullnose caps, and green foliage render cleanly.
2. Click **Export GLB** to download **`IITH_Campus360_Updated_v2.glb`**.
3. Import that exact `.glb` into **Blender 4.x+** (so `EXT_mesh_gpu_instancing` resolves natively) and inspect from perspective and top views to verify tree shade variation, zero white spheres, east/west NH-65 merges, and terrain seating.
