# IITH Campus360 — Three Minimal Navigation Fixes Report

**Backup location:** `backups/pre_nav_three_fixes_20270101/`
**Preservation:** Zero buildings, roads, sector GLBs, coordinate reference systems, or vehicle networks were modified. Only navigation graph JSONs and `FullCampusOverlay.tsx` (adding `MAIN-GATE` to Global Search) were updated.

---

## 1. Files Modified

1. `src/IITH_Campus360/FullCampus/data/Full_Campus_Navigation_Graph.json` (`844→852` nodes, `983→992` edges, `62→63` destinations)
2. `Full_Campus_Integration/Full_Campus_Navigation_Graph.json` (synced identically: `852` nodes, `992` edges, `63` destinations)
3. `src/data/campus_walk_graph.json` (`845→853` nodes, `984→993` edges, single component `[853]`)
4. `public/data/campus_walk_graph.json` (`845→853` nodes, `984→993` edges, single component `[853]`)
5. `src/IITH_Campus360/FullCampus/FullCampusOverlay.tsx` (added `MAIN-GATE` landmark entry to `FullCampusSearchModal` without duplicating any entity or altering `Canonical_Building_Registry.json`'s `61` canonical / `59` rendered buildings)

---

## 2. Summary of the Three Minimal Fixes

### Fix 1 — `Connector_KRC_LHC` (37.16 m) + KRC–LHC Plaza Promenade
- Added 7 verified, polygon-free plaza nodes (`PLZ-KRC-S`, `PLZ-KRC-SW`, `PLZ-KRC-W`, `PLZ-LHC-E`, `PLZ-LHC-SE`, `PLZ-LHC-S`, `PLZ-LHC-SW`) and 8 bidirectional `paved_walkway` edges with exact Euclidean metric weights:
  - `DEST-IITH-AC-002` ↔ `PLZ-KRC-S (110.0, 38.0)` (`8.09 m`) *(in `campus_walk_graph.json`: `N-123` ↔ `PLZ-KRC-S`, `29.40 m`)*
  - `PLZ-KRC-S` ↔ `PLZ-KRC-SW (46.0, 38.0)` (`64.00 m`)
  - `PLZ-KRC-SW` ↔ `PLZ-KRC-W (46.0, 2.0)` (`36.00 m`)
  - **`PLZ-KRC-W (46.0, 2.0)` ↔ `PLZ-LHC-E (12.0, -13.0)` (`37.16 m`, `connectorName: "Connector_KRC_LHC"`)**
  - `PLZ-LHC-E` ↔ `PLZ-LHC-SE (12.0, 14.5)` (`27.50 m`)
  - `PLZ-LHC-SE` ↔ `PLZ-LHC-S (-45.0, 14.5)` (`57.00 m`)
  - `PLZ-LHC-S` ↔ `PLZ-LHC-SW (-115.0, 14.5)` (`70.00 m`)
  - `PLZ-LHC-SW` ↔ `N-804 (-130.2, 1.9)` (`19.74 m`)
- **Result (`KRC_LHC_PostFix_Test.csv`):**
  - `KRC → LHC`: **`1,423.58 m` (32 edges) → `325.77 m` (9 edges)** (**`-1,097.81 m`, `77.1%` shorter!**), symmetric (`325.77 m`), explicitly traverses `Connector_KRC_LHC`.
  - Matches external OSM `routed-foot` entrance-to-entrance (`332.0 m`) within **`6.2 m`**.
  - **`0` building-polygon collisions**, **`0` duplicate edges**.

### Fix 2 — Reposition `DEST-HOSTEL-CIRCLE` to True Roundabout Perimeter
- Moved `DEST-HOSTEL-CIRCLE` from misplaced `(74.6, -568.4)` (`129.3 m` off!) to the walkable WNW perimeter curb **`(176.2, -493.2)`** (`17.596753° N, 78.125378° E`, `6.92 m` from roundabout center `(182.17, -496.70)` — **not** blindly at the centre).
- Removed old `DEST-HOSTEL-CIRCLE ↔ N-464` (`29.2 m`) spur and snapped cleanly to **`N-66 (174.0, -491.7)`** (`2.66 m`, `entrance_walkway`). Roundabout geometry untouched.
- **Result (`Hostel_Circle_PostFix_Test.csv`):**
  - `Research Centre → Hostel Circle`: **`672.67 m` → `407.93 m`** (**`-264.74 m`**)
  - `Maitreyi Hostel → Hostel Circle`: **`317.37 m` → `52.63 m`** (**`-264.74 m`**)
  - `Library KRC → Hostel Circle`: **`831.26 m` → `566.52 m`** (**`-264.74 m`**)
  - `Sarabhai Hostel → Hostel Circle`: **`1,368.12 m` → `1,075.53 m`** (**`-292.59 m`**)
  - `Swimming Pool → Hostel Circle`: **`2,122.22 m` → `1,829.63 m`** (**`-292.59 m`**)
  - `IITH Hospital → Hostel Circle`: **`1,818.11 m` → `1,553.37 m`** (**`-264.74 m`**)
  - `Convention Centre → Hostel Circle`: **`1,653.00 m` → `1,388.26 m`** (**`-264.74 m`**)

### Fix 3 — Register `MAIN-GATE` (`IITH-NODE-GATE`)
- Added node `DEST-MAIN-GATE (-305.21, 1224.93)` and `entrance_walkway` edge to **`N-177 (-302.7, 1218.0)`** (`7.37 m`), strictly north of NH-65 and its median. Closed old gate remains inaccessible.
- Registered `MAIN-GATE` in `nav.destinations` (`62 → 63` destinations) and wired into `FullCampusSearchModal` (no duplicate entities).
- **Result (`Main_Gate_Route_Test.csv`):** Routable symmetrically to all 5 sectors (`S01`: `1,457.5–1,871.4 m`, `S02`: `2,053.7–2,524.5 m`, `S03`: `3,272.2–3,278.6 m`, `S04`: `588.1–916.2 m`, `S05`: `1,125.8–1,981.9 m`).

### Additional Check — `Connector_Admin_KRC` (9.43 m)
- **Not added.** Admin Block's canonical navigation entrance `DEST-IITH-AC-001` sits on the **east** perimeter `(116.79, 94.52)` snapped to `N-122`, not on the north portal at `(93, 44)`. `Admin → KRC` remains a valid, unobstructed **`122.41 m` (3 edges)** walk via `N-122 → N-123`. Adding a floating `9.4 m` stub without verified north-doorway metadata would create an unnecessary artificial shortcut.

---

## 3. Exhaustive Regression Results (`Full_Route_Regression_After_Fixes.csv`)

| Metric | Baseline (Before) | After 3 Fixes | Status |
|---|---:|---:|---|
| Nodes | `844` | **`852`** | **PASS** |
| Edges (Active / Blocked) | `983` (`979` / `4`) | **`992` (`988` / `4`)** | **PASS** |
| Duplicate edges | `0` | **`0`** | **PASS** |
| Connected components | `[844]` | **`[852]`** (single) | **PASS** |
| Building-polygon collisions (58 true OSM polygons) | `0` | **`0`** | **PASS** |
| NH-65 median / westbound crossings | `0` / `0` | **`0` / `0`** | **PASS** |
| Blocked-edge usages | `0` | **`0`** | **PASS** |
| Asymmetric pairs | `0` | **`0`** | **PASS** |
| Original `62 × 61 = 3,782` baseline | `3,422 PASS / 360 PARTIAL / 0 FAIL` | **`3,422 PASS / 360 PARTIAL / 0 FAIL`** | **PASS** |
| Full `63 × 62 = 3,906` total pairs (incl. `MAIN-GATE`) | — | **`3,540 PASS / 366 PARTIAL / 0 FAIL`** | **PASS** |

*The `366` PARTIAL results are solely the 3 transparent SNCC Gym wing fallback entrances (`IITH-S03-SNCC-GYM-1/2/3`: `60 × 2 × 3 = 360` baseline + `6` new `MAIN-GATE` pairs).*
