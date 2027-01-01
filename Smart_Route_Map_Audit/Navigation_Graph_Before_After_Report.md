# Navigation Graph — Before vs After Remediation Report

**Target File:** `src/IITH_Campus360/FullCampus/data/Full_Campus_Navigation_Graph.json` (mirrored to `Full_Campus_Integration/Full_Campus_Navigation_Graph.json`).

---

## Full Graph Integrity Metrics

| Metric | Original (Pre-Audit) | After First Rebuild | Final (Post-Remediation) | Status |
| --- | ---: | ---: | ---: | --- |
| Total Nodes | `907` | `843` | **`844`** *(+1 `CY-SARABHAI-EAST`)* | `PASS` |
| Total Edges | `1,046` | `982` | **`983`** *(+2 courtyard segs, −1 old direct)* | `PASS` |
| Active Routable Edges | `1,046` | `978` | **`979`** | `PASS` |
| Blocked Colliding Edges | `0` | `4` | **`4`** (`N-80↔N-81`, `N-160↔N-161`, `N-164↔N-160`, `N-614↔N-608`) | `PASS` |
| Connected Components | `1` (`[907]`) | `1` (`[843]`) | **`1` (`[844]`)** | `PASS` |
| Orphan / Isolated Nodes | `0` | `0` | **`0`** | `PASS` |
| Duplicate Edges | `0` | `0` | **`0`** | `PASS` |
| Self-Loops | `0` | `0` | **`0`** | `PASS` |
| Invalid Coordinates (`NaN`/inf) | `0` | `0` | **`0`** | `PASS` |
| Invalid Edge Weights (`< 0`/`NaN`) | `0` | `0` | **`0`** | `PASS` |
| Centroid-Inside-Building Destinations | `61 / 62` | `0 / 62` | **`0 / 62`** | `PASS` |
| Active Edges Hitting True OSM Buildings (`58` polys) | `124` (`118` centroid connectors + `6` road shortcuts) | `3` (`N-610↔N-611`, `N-688↔N-689`, `N-689↔N-438`) | **`0`** | **`PASS`** |
| Blocked Edges Hitting True OSM Buildings | `0` | `4` | **`4`** *(excluded from A\*)* | `PASS` |
| Verified Exterior/Courtyard Entrances | `1 / 62` *(landmark only)* | `58 / 62` | **`59 / 62`** *(Sarabhai resolved)* | `PARTIAL` |
| Fallback Road Access Entrances | `0` *(hidden inside centroids)* | `4 / 62` | **`3 / 62`** *(SNCC Gym 1/2/3 honestly labeled)* | `PARTIAL` |
| Exhaustive Ordered Pairs Tested (`N × (N-1)`) | `0` *(15 sample)* | `15` sample + `3` neg | **`3,782`** (`3,422 PASS`, `360 PARTIAL`, `0 FAIL`) | `PASS` |
| Asymmetric Reverse Pairs | N/A | N/A | **`0`** *(exact Euclidean symmetry)* | `PASS` |

---

## Standalone Sector Graphs (Preserved Untouched)

| Graph | Nodes | Edges | Components | Notes |
| --- | ---: | ---: | ---: | --- |
| `src/data/campus_walk_graph.json` | `845` | `984` | `1` | Pre-fix standalone OSM baseline (preserved untouched). |
| `src/sector02/data/sector_02_walk_graph.json` | `182` | `573` | `1` | Standalone S02 local frame (preserved untouched). |
| `src/sector03/data/sector_03_walk_graph.json` | `33` | `35` | `1` | Standalone S03 local frame (preserved untouched). |
| Standalone `S04` | `0` | `0` | `0` | No standalone S04 graph; S04 routes solely via `FULL CAMPUS`. |
| `Sector_05/navigation.ts` | inline TS | inline TS | `1` | Separate S05 local frame (preserved untouched). |

---

## Algorithm Verification (`src/IITH_Campus360/FullCampus/fullCampusNavigation.ts`)

Verified across 4 bidirectional reference journeys and all `3,782` ordered pairs:
- **Consistent metric units & non-negative weights:** Every `edge.distanceM` recomputed from Euclidean ENU meters (`min > 0`).
- **Blocked edges excluded:** `if (e.blocked || e.accessible === false) continue;` prevents any routing over the 4 blocked shortcuts.
- **Exact path reconstruction & edge sums:** Verified `distF === distR === sum(edge.distanceM)` for:
  - `IITH-AC-001 ↔ IITH-RES-NEW-05` (`1,661.23 m`, `28` hops, `8` turns, `southeast → west` / `east → northwest`)
  - `IITH-AC-002 ↔ IITH-HR-HOSP-001` (`1,061.63 m`, `27` hops, `13` turns, `east → east` / `west → west`)
  - `IITH-RES-FT1-001 ↔ IITH-SUP-CCE-001` (`495.45 m`, `20` hops, `8` turns, `northeast → north` / `south → southwest`)
  - `IITH-S03-POOL-01 ↔ IITH-RES-FT2-001` (`3,096.76 m`, `74` hops, `28` turns, `south → southwest` / `northeast → north`)
- **Explicit errors (no silent fallback):** Unknown IDs, unrendered duplicates (`IITH-RES-ADD-02`), cross-reference-only assets (`IITH-SUP-SPS-001`), and same-location requests return `INVALID_ORIGIN`, `INVALID_DESTINATION`, or `SAME_LOCATION`.
- **Stale hardcoded counts removed:** `FullCampusOverlay.tsx` reads live `FULL_CAMPUS_GRAPH_STATS`.
