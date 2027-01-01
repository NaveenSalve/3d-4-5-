# Student Route Report Reconciliation (`IITH_Student_Campus_Route_Report_c5e42b37.pdf`)

- **Frozen navigation graph:** `Full_Campus_Navigation_Graph.json` (`sha256: 729a9e3fd61769a4`, `854` nodes, `996` edges, `992` active, `4` blocked, `63` destinations).
- **Zero silent graph edits:** Historical PDF distances are **never** hardcoded into Smart Route; distances are always recalculated live via `fullCampusNavigation.ts`.

## 1. Corridor Reconciliation Summary
1. **Main Campus Student Corridor** (`MAIN-GATE → Isthara → DoD → Admin → KRC → Research Centre → Hostel Circle`): Wired in `Preferred_Campus_Corridor_Registry.json` and chained live in `findFullCampusRoute()`. Sum of graph legs = **`2,885.9 m`** (vs. PDF historical estimate `3,990 m`; unchained direct shortest = `2,053.7 m`).
2. **Hospital Branch** (`Isthara → Hospital`): **`509.0 m`** live graph vs `540 m` PDF estimate (`VERIFIED_GRAPH`).
3. **Convention Centre & TRP Branch** (`Isthara → CCE → TRP`): **`250.8 m + 316.5 m = 567.3 m`** live graph vs `177 + 219 = 396 m` PDF estimate. Preserves canonical `IITH-SUP-CCE-001` (zero duplicates).
4. **Five Named Academic Connectors:**
   - `Connector_KRC_LHC`: **Mesh + active graph edge (`37.16 m`)** → `KRC ↔ LHC` = **`325.8 m`**. Historical `1.88 km` external detour superseded.
   - `Connector_DoD_LHC`: Mesh realigned in Phase 2 (`0.00 m` overlap, `2.56 m` min clr); active graph traverses `Connector_LHC_AcadBlockFootpath` (`19.9 m`, total `DoD ↔ LHC` = **`274.7 m`**).
   - `Connector_Admin_KRC`: Mesh present; graph uses plaza road nodes `N-122 → N-123` (`122.4 m`).
   - `Connector_ResCtr_RoadToRCC`: Mesh present; RCC east arrival snaps to `N-461`.
   - `Connector_ResCtr_SouthSpine`: Mesh realigned in Phase 2 along Acad Block Footpath (`0.00 m` overlap, `5.02 m` min clr).
5. **Old Hostel / Dining / Sports Loop** (`Hostel Circle → Maitreyi → Aryabhatta → Mess A → NESCAFÉ → Old Sports`): Wired as `PARTIAL_ENTRANCE` because `Wet Canteen` is a Sector 02 prop without a standalone canonical destination node in the graph.
6. **Northern Hostel & Sports Corridor** (`Hostel Circle → Mess B → Raman → SNCC → OAT`): Explicitly marked **`UNVERIFIED_CORRIDOR`** due to the unresolved `N-753` dead-end spur gap from Phase 2. Historical PDF sequence does **not** override the `UNVERIFIED` status.

## 2. Additional PDF Destinations Status
All 15 additional facilities named on PDF p. 7 (`IGH`, `FT-1/2/3`, `ST-1/2`, `School`, `PG Labs`, `Badminton Shed`, `Central Workshop`, `Core Labs`, `MSH-A/B`, `SNCC Gyms`, `Swimming Pool`, `Cultural Building`, `OAT`) exist in `Full_Campus_Navigation_Graph.json`. `SNCC Gym 1/2/3` remain `clearanceVerified: false` (`NEAREST_ROAD_ACCESS_POINT` fallback), and all other coordinates remain perimeter/model access points — **not surveyed door thresholds**.
