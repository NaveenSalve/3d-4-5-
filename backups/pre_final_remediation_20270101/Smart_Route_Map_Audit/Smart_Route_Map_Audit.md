# IIT Hyderabad Campus360 — Smart Route Map Readiness Audit

**Audit Date:** 2027-01-01  
**Primary App Entry:** `FULL CAMPUS` (8 views total: `S01 | S02 | S03 | S04 | S05 | S04+05 | FULL CAMPUS | OSM Map`)  
**Common Coordinate System:** Local ENU tangent plane, origin `17.5922973° N, 78.1237173° E` (OSM `way/305851274`, 565.7 acres, `+X` East, `−Z` North).

---

## Executive Verdict

**Can a student select a starting point and destination anywhere across S01–S05, receive a geographically correct walking route, and follow it visually without the route going through buildings or disconnected paths?**

**Answer: `PARTIAL` (YES for routing & connectivity across all 5 sectors in `FULL CAMPUS`, with 4 unverified entrance fallbacks, 3 remaining OSM-polygon corridor overlaps, no live device GPS, and unverified live WebGL screenshots due to headless browser absence).**

Specifically:
- **What works now:** All `62` registered campus destinations across `S01–S05` connect in **1 single connected component** (`843` nodes, `978` active edges, `4` colliding shortcuts blocked, `0` isolated nodes, `0` duplicate edges, `0` self-loops). All **15/15** tested cross-sector and intra-sector journeys returned valid routes with **0 crossings** through true enclosed OSM building polygons (`IITH-OSM-*`). All **3/3** invalid/same-location test cases return explicit typed errors.
- **What still needs caution / follow-up:**
  1. **4 destinations** (`IITH-RES-NEW-05` Sarabhai Hostel, `IITH-S03-SNCC-GYM-1/2/3`) could not resolve a direct straight collision-free perimeter-to-road shot and use a **`NEAREST_ROAD_ACCESS_POINT`** fallback (`clearanceVerified: false`).
  2. **3 active OSM edges** still intersect true enclosed OSM building polygons in the global graph (`N-610 ↔ N-611` at Academic Block A `IITH-OSM-742438559`, and `N-688 ↔ N-689` / `N-689 ↔ N-438` at Ramanuja Hostel `IITH-OSM-1021365358`). `N-610 ↔ N-611` is kept as a bridge-required corridor (removing it disconnects part of Academic Core); all 3 should be field-checked against physical breezeways/setbacks.
  3. **Inferred S04/S05 building placements** (`Isthara`, `School`, `Badminton Shed`, `Core Labs`) overlap real OSM public roads (`Main Road IITH`, `TRP–TIP` corridor) in the visual scene; real OSM roads were **intentionally preserved**.
  4. **Live device GPS tracking is NOT implemented.** Users must manually choose Origin and Destination (via dropdowns, Search quick-Route button, or Inspector `Start Here` / `Route Here`).
  5. **Automated visual screenshot verification is `NOT VERIFIED`** because no headless browser (`chromium`, `google-chrome`, or `playwright`) is installed in this environment.

---

## Readiness Status Summary

| Category | Status | Evidence |
| --- | --- | --- |
| **3D Model Readiness** | `PASS` | `59` rendered / `61` canonical entities across `S01–S05` with duplicate suppression (`IITH-RES-ADD-02`, `IITH-SUP-SPS-001`, S03 TRP/TiHAN excluded in Full Campus). |
| **Geographic Alignment** | `PARTIAL` | S01–S03 share native OSM ENU frame; S04/S05 are registered per-building to OSM ENU, but 4 inferred footprints still touch public OSM roads. |
| **Pedestrian Graph Connectivity** | `PARTIAL` | Single connected component (`[843]` nodes, `978` active edges, `4` blocked colliding shortcuts, `0` orphans). `3` active edges still touch true OSM polygons (`IITH-OSM-742438559`, `IITH-OSM-1021365358`); standalone S04 has no route graph. |
| **Entrance Accuracy** | `PARTIAL` | `58/62` destinations moved off centroids to verified exterior perimeter points (`+3.2 m` outside polygon facing nearest collision-free road node); `4/62` use `NEAREST_ROAD_ACCESS_POINT` fallback. |
| **Cross-Sector Routing** | `PASS` | `10/10` cross-sector + `5/5` intra-sector journeys routed cleanly (`0` true enclosed OSM building crossings, `0` blocked edges used, `< 5 ms` A* latency); `1/10` flagged `PARTIAL` solely for destination entrance fallback (`SNCC Gym 2`). |
| **Search Accuracy** | `PASS` | Global search covers all `61` canonical entities by name, shortName, ID, category, sector, and OSM Way ID, with direct `Route` quick-button for routable destinations. |
| **Route Visualization** | `NOT VERIFIED` | Upgraded in code (dark casing tube, amber core, directional chevrons, elevated green Start & crimson Destination halo beacons, `Box3` route framing), compiles cleanly, but live WebGL pixels could not be captured without a headless browser. |
| **Application Reliability** | `PASS` | TypeScript (`tsc --noEmit`) and production build (`vite build`) pass cleanly; typed error states for invalid/same-location routes; active route persists across all 8 views via banner with `Full Map` and `Clear`. |
| **Live GPS Navigation** | `FAIL` | **Not implemented** (no `navigator.geolocation` tracking or simulated GPS). Origin/Destination selection is manual. |

---

## Companion Deliverables

- `Smart_Route_Map_Audit/Navigation_Connectivity_Report.csv` — topology of unified and standalone graphs.
- `Smart_Route_Map_Audit/Building_Entrance_Verification.csv` — entrance coordinates, connector distance, method, and verification flag for all `62` destinations.
- `Smart_Route_Map_Audit/Cross_Sector_Route_Test_Report.csv` — measured A* results for all `10` cross-sector, `5` intra-sector, and `3` negative edge-case tests.
- `Smart_Route_Map_Audit/View_And_Rendering_Audit.md` — per-view code audit across all 8 views (`S01`, `S02`, `S03`, `S04`, `S05`, `S04+05`, `FULL CAMPUS`, `OSM Map`).
- `Smart_Route_Map_Audit/Smart_Route_Map_Fixes.md` — exact pre-fix vs post-fix changes and backup checkpoints.
- `Visual_Verification/README.md` — explicit `NOT VERIFIED` notice explaining browser unavailability.
