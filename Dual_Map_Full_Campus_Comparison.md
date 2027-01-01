# IITH Campus360 — Dual Map Full Campus Comparison & Final Acceptance Report

**Audit Mode:** Strictly read-only diagnostic verification. Zero GLB geometry, buildings, roads, pathways, navigation graphs, CRS, or materials were modified.

---

## 1. Source Availability Disclosure (Strict Honesty)

| Source | Expected Asset | Availability | Status |
|---|---|---|---|
| **Source A** | `IITH_Campus360_v2_Road_Surface_Extraction.png` | **NOT PRESENT** in workspace (`find .` returned only `Route_Geometry_Overlay.png`). | **NOT VERIFIED** |
| **Source B** | User-provided 2D campus reference map | **NOT ATTACHED / NOT PRESENT** in workspace. No unrelated map was substituted and no visual comparison against it was fabricated. | **NOT VERIFIED** |
| **Source C** | `IITH_Campus360_Updated_v2.glb` + live scene/graph data | **No static `.glb` file on disk** (exported client-side in `FullCampusScene.tsx`). Full geometry audited directly from the authoritative source files that build it (`osm_campus_gis.json`, `campus_buildings.json`, `campus_locations.json`, `campusEnvironment.ts`, `pathwaysBuilder.ts`, `Full_Campus_Navigation_Graph.json`, `Canonical_Building_Registry.json`). | **PASS (source data) / NOT VERIFIED (rendered GLB in Blender)** |

---

## 2. Map Orientation & Alignment Check

- **Origin:** `17.5922973° N, 78.1237173° E` (`OSM way/305851274` campus boundary centroid).
- **Convention:** `X = +East`, `Y = +Up`, `Z = +South = -North`. Top-down geographic plot uses **`Easting = X`, `Northing = -Z`**.
- **Independent Verification (`IITH_Campus360_v2_Georeference_Check.csv`):** All `64` source lat/lon locations in `campus_locations.json` match WGS84 ENU (`Z = -North`) with **`0.077 m` mean error / `0.183 m` max error**.
- **Orientation vs Source A / Source B:** Source B compass/scale could not be read because Source B is not present in the workspace. No arbitrary rotation, scaling, or shift was applied.

---

## 3. Final Acceptance Report Matrix

| Category | Result | Key Evidence |
|---|---|---|
| Map orientation and alignment | **PARTIAL** | Model CRS verified `0.077 m` mean / `0.183 m` max error across 64 control points (**PASS**), but Source B user map not present to cross-check compass/scale. |
| Main Gate and NH65 | **PASS** *(data)* / **PARTIAL** *(ground truth)* | Divided EB/WB carriageways, median barriers, Kandi U-turn (`71.7 m` opening), Main Gate flares, `MAIN-GATE` registered & separated from NH-65 median, closed old gate unconnected. Exact Kandi gap width is an approximation; Source B not available. |
| Internal vehicle roads | **PASS** *(data)* | All `114` OSM vehicle ways have **`0` building overlaps**; clipped cleanly inside `±2480 m` terrain-snapped. *(No separate vehicle routing graph exists.)* |
| Pedestrian pathways | **PARTIAL** | `81` OSM ped/cycle/path ways + `5` named connectors inventoried. **`1` OSM pedestrian way (`OSM-WAY-1261897182`) overlaps `MSME Building`**, and `2` visual-only connectors overlap building polygons (`Connector_DoD_LHC`, `Connector_ResCtr_SouthSpine`). |
| Academic Core connections | **PASS** *(KRC–LHC fixed)* / **PARTIAL** *(DoD–LHC)* | `Connector_KRC_LHC` (`37.16 m`) is now in ALL 4 graphs (`KRC→LHC = 325.77 m`, `0` hits). `LHC→DoD` still takes `686.5 m` (`3.87×`). |
| Hostel connections | **PARTIAL** | `DEST-HOSTEL-CIRCLE` fixed to `(176.2, -493.2)` (`N-66`, `RCC→HC = 407.93 m`). `Sarabhai→Bhaskara` still takes `1,233.3 m` (`3.91×`). |
| Sports connections | **PARTIAL** | All destinations connected, but **`SNCC→OAT` is `876.9 m` for `153.0 m` straight-line (`5.73×`)** and `Hostel Circle→SNCC` is `1,823.3 m` (`2.85×`). |
| Hospital and research connections | **PASS** *(data)* | `Hospital→CCE`, `Hospital→Workshop`, `RCC→Hostel Circle` clean (`0` blocked, `0` building hits). |
| Sector-boundary connections | **PASS** | Single connected component `[852]` across all 5 sectors (`S01–S05`). |
| Building entrance accuracy | **PARTIAL** | `60 / 63` verified entrances (`3` SNCC Gym wings remain `FALLBACK`). `MAIN-GATE` and `HOSTEL-CIRCLE` verified. |
| Navigation graph integrity | **PASS** | `852` nodes, `992` edges (`988` active, `4` blocked), `0` orphans, `0` duplicates, `0` building hits, `≤ 0.005 m` weight error, `0` asymmetric pairs. |
| Cross-sector route accuracy | **PASS** *(connectivity)* / **PARTIAL** *(detour review)* | `3,540 PASS / 366 PARTIAL / 0 FAIL` across `3,906` pairs; 4 high-ratio routes flagged for ground-truth review (`Route_Mismatch_Issues.md`). |
| Actual GLB geometry verification | **NOT VERIFIED** | No static `.glb` file on disk and no Blender installation in this container. Source builder checked programmatically; visual inspection of exported `.glb` in Blender remains pending. |

---

## 4. Direct Answers to All 10 Final Questions

1. **Are all major roads in the supplied reference maps represented in the GLB?** — **Cannot confirm against Source A/B** (neither image is present in workspace). Against live OpenStreetMap data (`195` ways) + official IITH travel guidance PDF, all major campus vehicle roads and NH-65 frontage are represented (`0` missing major OSM roads).
2. **Are all important pedestrian routes correctly represented?** — **PARTIAL.** `KRC→LHC` (`325.8 m`) and `RCC→Hostel Circle` (`407.9 m`) are now accurate, but `SNCC→OAT` (`876.9 m`, `5.73×`), `LHC→DoD` (`686.5 m`, `3.87×`), `Sarabhai→Bhaskara` (`1,233.3 m`, `3.91×`), and `Hostel Circle→SNCC` (`1,823.3 m`, `2.85×`) warrant ground-truth verification.
3. **Are the roads connected to the correct buildings and entrances?** — **Mostly YES** (`60/63` verified entrances; `MAIN-GATE` & `HOSTEL-CIRCLE` corrected). `3` SNCC Gym wings use fallback access points; `Connector_Admin_KRC` (`9.4 m`) is visual-only because Admin's nav entrance faces east (`N-122`).
4. **Are there roads that appear visually connected but are disconnected in the navigation graph?** — **YES:** `Connector_Admin_KRC` (`9.43 m`), `Connector_DoD_LHC` (`83.72 m`, overlaps LHC), and `Connector_ResCtr_SouthSpine` (`180 m`, overlaps Math/Phys/LA) exist visually in Sector 01 but are absent from the navigation graph.
5. **Are there navigation edges that exist but have no matching physical walkable path?** — **No improper shortcuts**, only `5` intentionally added plaza/courtyard segments (`Sarabhai` east courtyard + `KRC/LHC` granite plaza) that sit `26.9–50.4 m` from OSM road centerlines across open paved plaza.
6. **Are any roads duplicated, misplaced or floating?** — **NO floating roads** (`0/424` exceed terrain bounds; western NH-65 clipped to `±2480 m` and terrain-snapped `Y=0.22..18.39 m`), **`0` duplicate graph edges**. Three overlaps flagged: `OSM-WAY-1261897182 × MSME Building`, `Connector_DoD_LHC × LHC`, and `Connector_ResCtr_SouthSpine × Math/Phys/LA`.
7. **Are vehicle roads and pedestrian paths correctly separated?** — **YES.** `Full_Campus_Navigation_Graph.json` is strictly pedestrian (`0` NH-65 median/WB crossings); NH-65 carriageways, median, and Kandi U-turn exist solely as vehicle geometry. *(No separate vehicle routing engine exists.)*
8. **Does the Main Gate network match the official campus access arrangement?** — **YES (topology).** Matches official IITH PDF: Main Gate on NH-65, closed old gate unconnected, westbound from Hyderabad passes gate → Kandi Junction U-turn → eastbound left turn into Main Gate.
9. **Which routes are confirmed correct?** — `KRC→LHC` (`325.8 m`), `Admin→KRC` (`122.4 m`), `RCC→Hostel Circle` (`407.9 m`), `Main Gate→Isthara` (`916.2 m`), `Main Gate→CCE` (`745.6 m`), `Main Gate→IGH`, `Main Gate→Hospital` (`1,125.8 m`), `Main Gate→TRP`, `KRC→RCC`, `Hostel Circle→New/Old Hostels`, `Hospital→CCE`, `Hospital→Workshop`, `FT-1→CCE`, `TRP→Isthara`.
10. **Which routes are incorrect or unverified?** — High-ratio routes needing ground truth: **`#22 SNCC→OAT` (`876.9 m`, `5.73×`)**, **`#13 Sarabhai→Bhaskara` (`1,233.3 m`, `3.91×`)**, **`#8 LHC→DoD` (`686.5 m`, `3.87×`)**, and **`#15 Hostel Circle→SNCC` (`1,823.3 m`, `2.85×`)**. All visual comparisons vs Source A & Source B remain **`NOT VERIFIED`** until those files are provided.
