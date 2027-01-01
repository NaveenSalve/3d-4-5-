# Phase 2 — Full Routing Regression Report

## Graph Integrity Summary (`Full_Campus_Navigation_Graph.json`)

| Metric | Before Phase 2 | After Phase 2 | Status |
|---|---:|---:|---|
| Nodes | 852 | **854** | PASS |
| Total Edges | 992 | **996** | PASS |
| Active Edges | 988 | **992** | PASS |
| Blocked Edges (intentional building-collision guards) | 4 | **4** | PASS |
| Destinations Registered | 63 | **63** | PASS |
| Connected Components | `[852]` | **`[854]`** | PASS (0 orphans) |
| Duplicate Edges | 0 | **0** | PASS |
| Asymmetric Pairs (`A→B ≠ B→A`) | 0 | **0** | PASS |
| True Enclosed OSM Building Collisions (active edges) | 0 | **0** | PASS |
| Visual `Connector_DoD_LHC` Polygon Hits | 1 (`7.90 m` in LHC) | **0 (`2.56 m` min clr)** | FIXED |
| Visual `Connector_ResCtr_SouthSpine` Polygon Hits | 1 (`144.30 m` in MPLA) | **0 (`5.02 m` min clr)** | FIXED |
| Visual `OSM-WAY-1261897182 × MSME` Interior Hits | 0 (boundary vertex touch) | **0 (unchanged)** | NO DEFECT |

`campus_walk_graph.json` (`src/` and `public/`): **`856` nodes, `998` edges, `0` duplicates, single connected component `[856]`**.

*(Note: 22 active edge overlaps reported against raw `campus_buildings.json` entries correspond exclusively to open circular zone/landmark markers `IITH-NODE-*` such as Hostel Circle, Main Gate, and BVR zone — **0** intersections occur with any of the 58 true enclosed OSM buildings `IITH-OSM-*`.)*

---

## Exhaustive Ordered-Pair Test (`63 × 62 = 3,906` pairs)

- **Total ordered pairs tested:** **`3,906`**
- **`PASS`:** **`3,540`**
- **`PARTIAL`:** **`366`** *(exact 3 SNCC Gym wing fallback destinations preserved: `IITH-S03-SNCC-GYM-1`, `IITH-S03-SNCC-GYM-2`, `IITH-S03-SNCC-GYM-3`)*
- **`FAIL`:** **`0`**
- **Pairs improved (shorter valid path):** **`538`**
- **Pairs worsened (longer path):** **`0`**
- **Largest single-pair improvement:** **`Raman Hostel (IITH-RES-NEW-01) → Sarabhai Hostel (IITH-RES-NEW-05)`**: `1,639.33 m → 195.53 m` (**saved `1,443.80 m` / `88.1%`**)

---

## Priority & Regression Route Verification

| Route | Straight (m) | Before (m / ratio) | After (m / ratio) | Saved (m) | Result |
|---|---:|---:|---:|---:|---|
| `Sarabhai → Bhaskara` | 315.07 | 1,233.32 (3.91×) | **459.60 (1.46×)** | **773.72** | IMPROVED |
| `LHC → DoD` | 177.23 | 686.50 (3.87×) | **274.69 (1.55×)** | **411.81** | IMPROVED |
| `KRC → DoD` | — | 360.73 | **294.42** | **66.31** | IMPROVED |
| `KRC → LHC` | 241.51 | 325.77 (1.35×) | **325.77 (1.35×)** | 0.00 | PRESERVED |
| `Research Centre → Hostel Circle` | 270.14 | 407.93 (1.51×) | **407.93 (1.51×)** | 0.00 | PRESERVED |
| `Main Gate → Isthara Circle` | 849.74 | 916.22 (1.08×) | **916.22 (1.08×)** | 0.00 | PRESERVED |
| `Admin → KRC` | 63.94 | 122.41 (1.91×) | **122.41 (1.91×)** | 0.00 | PRESERVED |
| `SNCC → OAT` | 152.98 | 876.87 (5.73×) | **876.87 (5.73×)** | 0.00 | UNVERIFIED (unchanged) |
| `Hostel Circle → SNCC` | 639.38 | 1,823.28 (2.85×) | **1,823.28 (2.85×)** | 0.00 | UNVERIFIED (unchanged) |
| `Admin → Sarabhai` | — | 1,661.23 | **1,097.25** | **563.98** | IMPROVED |
| `KRC → Sarabhai` | — | 1,556.15 | **1,025.20** | **530.95** | IMPROVED |
| `Raman → Sarabhai` | — | 1,639.33 | **195.53** | **1,443.80** | IMPROVED |

## Intentionally Blocked Guard Edges (Preserved)
1. `N-80 ↔ N-81` (`33.85 m`) — intersects `IITH-OSM-742764799` (*Aryabhatta Hostel*)
2. `N-160 ↔ N-161` (`27.06 m`) — intersects `IITH-OSM-742764805` (*HOSTEL BLOCK F*)
3. `N-164 ↔ N-160` (`44.44 m`) — intersects `IITH-OSM-742764805` (*HOSTEL BLOCK F*)
4. `N-614 ↔ N-608` (`49.84 m`) — intersects `IITH-OSM-742763192` (*C Block Annex*)
