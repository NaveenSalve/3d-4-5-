# IITH Campus360 — Internal vs External Route Accuracy Findings

**Investigation Scope:** 5 priority journeys tested independently on (A) the app's internal pedestrian graph (`Full_Campus_Navigation_Graph.json`) and (B) **two live external OpenStreetMap routing services** (`router.project-osrm.org` and `routing.openstreetmap.de/routed-foot`). No datasets were mixed, no buildings/sectors/CRS were altered, and no graph edits were applied during this diagnostic audit.

---

## 1. Master Route Comparison Table (Actual Calculated Values)

| Journey | Straight-Line (Centers / Ent.) | Internal Graph (m) | External OSRM Demo (`car`!)* | External FOSSGIS `routed-foot` | Diff (Internal − FOSSGIS) |
|---|---:|---:|---:|---:|---:|
| **1. Library KRC → LHC** | `161.7 m` / `241.5 m` | **`1,423.6 m`** *(32 edges)* | `9,056.9 m` *(snap 317/358 m)* | `290.5 m` *(snap 50/76 m)* | `+1,133.1 m` |
| **2. Research Centre → Hostel Circle** | `275.8 m` / `329.0 m` | **`672.7 m`** *(20 edges; `405.3 m` to true HC)* | `10,018.8 m` *(snap 230/10 m)* | `101.1 m` *(snap 230/213 m)* | `+571.6 m` |
| **3. Admin Block → Library KRC** | `78.1 m` / `63.9 m` | **`122.4 m`** *(3 edges)* | `4,415.9 m` *(snap 249/317 m)* | `482.3 m` *(snap 335/317 m)* | `-359.9 m` |
| **4. Isthara Circle → Convention Centre** | `153.4 m` / `143.0 m` | **`250.8 m`** *(12 edges)* | `0.0 m` *(same snap!)* | `0.0 m` *(same snap!)* | `+250.8 m` |
| **5. Main Gate → Isthara Circle** | `871.8 m` / `842.8 m` | **`908.9 m`** *(via `N-177`; unreg. dest)* | `982.3 m` *(snap 152/233 m)* | `884.7 m` *(snap 286/301 m)* | `+24.2 m` |

*\*Note: `router.project-osrm.org/route/v1/foot/` aliases to a **car** routing profile (`9.38–10.29 m/s` speeds = `34–37 km/h`!), excluding private campus footways and producing 4.4–10.0 km highway loops. Even true OSM `routed-foot` (`1.25 m/s`) over-snaps endpoints by `50–335 m`, collapsing Isthara → CCE to `0.0 m` and Research Centre → Hostel Circle to an impossible `101.1 m`.*

Full machine-readable metrics: `Internal_External_Route_Comparison.csv`.
Top-down overlay diagram: `Route_Geometry_Overlay.png`.

---

## 2. Final Root-Cause Verdict (All 5 Categories Evaluated)

The discrepancy is **NOT a single cause** — it is a **combination of categories (1), (2), and (3)**:

1. **Internal pedestrian graph — YES (Confirmed Defect on Journey 1 & Minor Omission on Journeys 3 & 5):**
   - `Connector_KRC_LHC` (`{46, 2} → {12, -13}`, `37.16 m`, `0` building collisions) is rendered visually in `src/sector01/environment/pathwaysBuilder.ts:101` but **missing from ALL four navigation graph JSON files**. That causes a **`1,423.6 m` (5.89×)** loop for KRC → LHC.
   - `Connector_Admin_KRC` (`{93, 44} → {88, 36}`, `9.43 m`, `0` building collisions) is similarly unmodelled (current Admin → KRC route uses east road `122.4 m`, reasonable though slightly longer than the plaza link).
   - `Main Gate` (`IITH-NODE-GATE`) is **not registered** in `nav.destinations` (diagnostic route from nearest node `N-177` is `908.9 m`, accurate!).
2. **External routing service — YES (Confirmed Major Cause of 4.4–10.0 km Detours & `0.0 m` Collapses):**
   - Public `project-osrm.org` ignores `/foot/` and routes **car roads only** outside the academic core (`snap = 152–358 m`), explaining `9.06 km` (KRC → LHC), `10.02 km` (Research Centre → Hostel Circle), and `4.42 km` (Admin → KRC).
   - True OSM `routing.openstreetmap.de/routed-foot` lacks custom campus plaza connectors and snaps points `50–335 m` away, yielding impossible values (`0.0 m` for Isthara → CCE, `101.1 m` for a `275.8 m` straight-line trip!).
   - **Never rely on public external routers for intra-campus IITH walking routes.**
3. **Incorrect destination/entrance snapping — YES (Confirmed Major Defect on Journey 2 & Minor Offsets on 1 & 4):**
   - `DEST-HOSTEL-CIRCLE (74.6, -568.4)` is **`129.28 m` off** from true OSM Hostel Circle **`(182.17, -496.70)`**, adding **`+267.4 m` to `+285.5 m`** of pointless walking past the roundabout (`672.7 m` vs `405.3 m`).
   - `IITH-SUP-IST-001` (Isthara entrance) sits `56.8 m` east of building center `(-353.6, 354.43)` (minor, snaps to `Main Road IITH`).
   - KRC (`DEST-IITH-AC-002`) and LHC (`DEST-IITH-AC-003`) are snapped to opposite exterior edges instead of their facing plaza doors.
4. **Geographic coordinate mismatch — NO.**
   - All `64` lat/lon locations match `X = +East, Y = +Up, Z = -North` to `0.077 m` mean / `0.183 m` max error (confirmed in `IITH_Campus360_v2_Georeference_Check.csv`).
5. **Legitimate route detour — PARTIAL (Journeys 3, 4, and 5):**
   - `Admin → KRC` (`122.4 m`), `Isthara → CCE` (`250.8 m`), and `Main Gate → Isthara` (`908.9 m` from `N-177`) are legitimate, building-free campus walks (`0` blocked edges, `0` polygon collisions).

---

## 3. Recommended Minimal Fixes (Pending Approval — Not Yet Applied)

1. **Add `Connector_KRC_LHC` (`37.16 m`)** plus polygon-free perimeter spurs linking `N-123` (KRC east) ↔ `PLZ-KRC-W (46, 2)` ↔ `PLZ-LHC-E (12, -13)` ↔ `N-804` (LHC west). *(See `KRC_LHC_Connector_Audit.md`.)*
2. **Reposition `DEST-HOSTEL-CIRCLE`** from `(74.6, -568.4)` to true OSM Hostel Circle **`(182.17, -496.70)`** and snap to `N-66` (`9.6 m`) or `N-595` (`10.9 m`). *(See `ResearchCentre_HostelCircle_Audit.md`.)*
3. **Register `MAIN-GATE` (`IITH-NODE-GATE`)** in `nav.destinations`, snapped to `N-177` (`7.4 m`).
4. **Keep external routers strictly out of intra-campus pedestrian routing** — use the corrected internal navigation graph as the sole authoritative pedestrian router.
