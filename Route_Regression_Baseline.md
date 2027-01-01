# Frozen Route Regression Baseline (Pre-Phase 4–6)

Frozen on `2027-01-01` prior to Phase 4 environment and Phase 5 PBR upgrades.

- **Graph file:** `src/IITH_Campus360/FullCampus/data/Full_Campus_Navigation_Graph.json` (`sha256: 729a9e3fd61769a4`)
- **Nodes:** `854` | **Total edges:** `996` | **Active edges:** `992` | **Blocked guard edges:** `4` | **Destinations:** `63`
- **Exhaustive ordered pairs (`63 × 62`):** **`3,906`**
  - **`PASS`:** **`3,540`** (graph-reachable, perimeter access snapped, 0 enclosed OSM collisions)
  - **`PARTIAL`:** **`366`** (3 SNCC Gym wings with `clearanceVerified: false`)
  - **`FAIL`:** **`0`**
- **Explicitly `UNVERIFIED` on-site items:** `SNCC → OAT`, `Hostel Circle → SNCC` (`N-753` spur), `KRC ↔ LHC` external vs model connector conflict (field check pending), and all building door thresholds (currently exterior perimeter points).
- **Rule:** Phases 4, 5, and 6 **must not** modify `Full_Campus_Navigation_Graph.json` or `campus_walk_graph.json`.
