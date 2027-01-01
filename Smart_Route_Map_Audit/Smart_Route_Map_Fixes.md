# Smart Route Map Fixes Applied

**Backup Checkpoints:**
- Pre-integration snapshot: `backups/pre_integration_20270101/`
- Pre-route-audit snapshot: `backups/pre_route_audit_20270101/` (`src/App.tsx`, `src/IITH_Campus360/FullCampus/`)

All original sector models, GLBs, and standalone sector graphs (`src/sector01/`, `src/sector02/`, `src/sector03/`, `src/IITH_Campus360/Sector_04_Faculty_Staff_Support/`, `src/IITH_Campus360/Sector_05_Hospital_Research/`, `src/data/campus_walk_graph.json`) were left untouched.

---

## 1. Rebuilt `Full_Campus_Navigation_Graph.json`
Updated both `Full_Campus_Integration/Full_Campus_Navigation_Graph.json` and `src/IITH_Campus360/FullCampus/data/Full_Campus_Navigation_Graph.json`:
- **Fixed centroid-inside-building destinations (CRITICAL):** Moved `58/62` destinations off building centroids to exterior perimeter points (`+3.2 m` outside footprints facing the nearest collision-free walkable road node). Flagged the remaining `4` (`IITH-RES-NEW-05`, `IITH-S03-SNCC-GYM-1`, `IITH-S03-SNCC-GYM-2`, `IITH-S03-SNCC-GYM-3`) explicitly as `NEAREST_ROAD_ACCESS_POINT` (`clearanceVerified: false`).
- **Blocked `4` colliding road shortcuts (alternates exist, connectivity stayed `[843]`):**
  - `N-80 ↔ N-81` (`33.85 m`, hit `IITH-RES-OLD-01`)
  - `N-160 ↔ N-161` (`27.06 m`, hit `IITH-RES-OLD-06`)
  - `N-164 ↔ N-160` (`44.44 m`, hit `IITH-RES-OLD-06`)
  - `N-614 ↔ N-608` (`49.84 m`, hit `IITH-OSM-742763192`)
- **Preserved real public roads & bridge connectivity:** Kept `N-610 ↔ N-611` (`75.9 m`, `IITH-OSM-742438559`) and did not delete real OSM roads (`Main Road IITH`, `TRP–TIP` corridor) where inferred S04/S05 footprints overlap.

## 2. Upgraded Navigation Engine (`src/IITH_Campus360/FullCampus/fullCampusNavigation.ts`)
- Explicitly skips `edge.blocked === true` or `edge.accessible === false` when building the adjacency graph and uses exact `edge.distanceM`.
- Exposes live `FULL_CAMPUS_GRAPH_STATS` (removing stale hardcoded `907 nodes, 1,046 edges` copy).
- Added typed error codes (`INVALID_ORIGIN`, `INVALID_DESTINATION`, `SAME_LOCATION`, `NO_CONNECTED_PATH`) with clear user messages.
- Generates real **compass turn-by-turn instructions** (`Head north/northeast/...`, `Turn left/right/slight left/slight right`, `Make a sharp turn`, `Arrive at exterior entrance / nearest road access point`), `turnsCount`, `connectorM`, and `entranceClearance` flags.
- Labels walking time explicitly as an estimate (`4.8 km/h = 80 m/min`).

## 3. Upgraded 3D Route Visualization (`src/IITH_Campus360/FullCampus/FullCampusScene.tsx`)
- Replaced single plain amber tube with:
  - Outer dark casing tube (`#0e151e`, radius `3.1`, `y = 1.85`)
  - Inner high-contrast amber core tube (`#f59e0b`, radius `1.85`, `y = 2.3`)
  - Directional chevron cones (`ConeGeometry`, spaced ~`110 m` apart) oriented Start → Destination along the curve tangent
  - Elevated **Start** (`#16a34a` green) and **Destination Entrance** (`#dc2626` crimson) ring + pole + sphere + white horizontal halo beacons
- Replaced midpoint+scalar camera jump with full **`THREE.Box3` route bounding framing** covering every waypoint.
- Added recursive `disposeObjectTree` cleanup to prevent WebGL geometry/material leaks when changing or clearing routes.

## 4. Upgraded Route UI & Cross-View Persistence (`FullCampusOverlay.tsx` + `src/App.tsx`)
- Controlled `fcFromId` / `fcToId` state hoisted in `src/App.tsx`.
- Added **Start Here** and **Route Here** buttons inside the `FULL CAMPUS` Building Inspector Drawer, plus a **Route** quick-button inside Global Search results.
- Added **Origin/Destination Swap** button, **turn count**, **separately labeled Est. Walk Time (`@ 4.8 km/h`)**, **Entrance Verification status badge**, and **expandable turn-by-turn directions list** in `FullCampusRouteModal`.
- Added live `FULL_CAMPUS_GRAPH_STATS` and explicit **GPS Limitation notice** in `FullCampusRegistryModal`.
- Added a compact **persistent Active Route Banner** across all 7 non-`FULL CAMPUS` views (`S01`, `S02`, `S03`, `S04`, `S05`, `S04+05`, `OSM Map`) with **`Full Map`** and **`Clear`** actions so switching views never hides or corrupts an active route.

## 5. Verification Results (Post-Fix)
- Node.js graph validation: `843` nodes, `982` edges (`978` active, `4` blocked), `1` connected component `[843]`, `0` isolated nodes, `0` duplicate edges, `0` self-loops.
- Node.js route suite: `15/15` valid routes found (`0` true enclosed OSM building crossings, `0` blocked edges used); `14/15` `PASS`, `1/15` `PARTIAL` (`SNCC Gym 2` road-access fallback); `3/3` negative edge-case rejections `PASS`.
- TypeScript lint + production build: verified via `compile_applet` and `lint_applet`.
- Live screenshots: `NOT VERIFIED` (no headless browser available).
