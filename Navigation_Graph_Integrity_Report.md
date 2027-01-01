# Navigation Graph Integrity Report

**Audited Graph:** `src/IITH_Campus360/FullCampus/data/Full_Campus_Navigation_Graph.json` *(synced to `Full_Campus_Integration/Full_Campus_Navigation_Graph.json`; propagated to `src/data/campus_walk_graph.json` and `public/data/campus_walk_graph.json`)*

| Metric | Result | Status |
|---|---:|---|
| Total nodes | `852` | **PASS** |
| Total edges (`active` / `blocked`) | `992` (`988` / `4`) | **PASS** |
| Connected components (active edges) | `[852]` (single component) | **PASS** |
| Orphan nodes (degree 0) | `0` | **PASS** |
| Dead-end nodes (degree 1) | `112` (building entrance spurs & cul-de-sacs) | **PASS** |
| Duplicate edges (`a↔b` or `b↔a`) | `0` | **PASS** |
| Max edge weight error `\|distanceM − Euclidean\|` | **`0.005 m`** (`0` edges `> 0.5 m`) | **PASS** |
| Active edge vs 58 true enclosed OSM building polygons | **`0` intersections** | **PASS** |
| Blocked-edge usages in `3,906` routes | **`0`** | **PASS** |
| NH-65 median / westbound crossings | **`0` / `0`** | **PASS** |
| Asymmetric route pairs (`d(A→B) ≠ d(B→A)`) | **`0`** | **PASS** |
| Non-entrance/non-connector edges `> 25 m` from any OSM centerline | `5` (open plaza/courtyard walkways: Sarabhai + KRC/LHC) | **PASS** |
| Total destinations (`verified` / `fallback`) | `63` (`60` / `3` SNCC Gym wings) | **PARTIAL** |
| Exhaustive `63 × 62 = 3,906` ordered pairs | **`3,540 PASS / 366 PARTIAL / 0 FAIL`** | **PASS** |
| Separate vehicle routing graph | **None** (pedestrian graph only) | **NOTE** |

## Blocked Edges (Preserved, Never Used)
1. `N-80 ↔ N-81` (`33.85 m`, `road_sidewalk`)
2. `N-160 ↔ N-161` (`27.06 m`, `road_sidewalk`)
3. `N-164 ↔ N-160` (`44.44 m`, `road_sidewalk`)
4. `N-614 ↔ N-608` (`49.84 m`, `paved_walkway`)
