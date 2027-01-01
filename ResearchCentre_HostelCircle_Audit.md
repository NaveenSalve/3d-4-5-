# Research Centre → Hostel Circle Forensic Audit

**Journey:** `Research Centre / Research Complex` → `Hostel Circle`
**Canonical Origin ID:** `IITH-AC-005` (`IITH-OSM-1110938613`, center `(57.94, -250.51)`)
**True OSM Hostel Circle:** `IITH-NODE-HOSTEL-CIRCLE`, **`(182.17, -496.70)`** (`17.596785° N, 78.125434° E`)
**Misplaced Graph Destination:** `HOSTEL-CIRCLE` / `DEST-HOSTEL-CIRCLE`, **`(74.60, -568.40)`** (`17.597433° N, 78.124420° E`)

---

## 1. Summary Verdict — **CONFIRMED DESTINATION MISPLACEMENT DEFECT**

The `672.67 m` internal route contains **`+267.40 m` to `+285.51 m` of spurious extra walking** because **`DEST-HOSTEL-CIRCLE` in `Full_Campus_Navigation_Graph.json` is misplaced `129.28 m` west-northwest of the real OSM Hostel Circle** (near the western hostel lawn instead of the actual roundabout!).

Even more telling: the current route **physically walks right through the real Hostel Circle roundabout** at step 10 (`N-67 (182.1, -475.5)` — `21.2 m` north of center) and step 11 (`N-368 (189.7, -480.9)`), **then keeps walking west for 285 m past Hostel Circle** just to reach the wrongly placed `DEST-HOSTEL-CIRCLE` node!

---

## 2. Exact Internal Route Trace (`672.67 m`, `20` Edges, `0` Blocked, `0` Polygon Hits)

### Leg A — Valid walk from Research Centre to True OSM Hostel Circle (`387.16 m` to `N-67`, `405.27 m` to `N-66`)
1. `DEST-IITH-AC-005 (83.4, -239.5)` → `N-461 (100.1, -235.9)` (`17.11 m`, `entrance_walkway`)
2. `N-461` → `N-460 (100.5, -206.3)` (`29.60 m`)
3. `N-460` → `N-130 (166.6, -206.2)` (`66.10 m`)
4. `N-130` → `N-131 (166.0, -236.1)` (`29.91 m`)
5. `N-131` → `N-132 (165.0, -308.7)` (`72.61 m`)
6. `N-132` → `N-133 (164.9, -323.9)` (`15.20 m`)
7. `N-133` → `N-134 (164.7, -336.6)` (`12.70 m`)
8. `N-134` → `N-135 (163.8, -405.6)` (`69.01 m`)
9. `N-135` → `N-68 (167.8, -456.9)` (`51.46 m`)
10. `N-68` → `N-67 (182.1, -475.5)` (`23.46 m`) — **arrives at true OSM Hostel Circle!** *(Optional step 11 to `N-66 (174.0, -491.7)` = `+18.11 m`, total **`405.27 m`** — `1.47×` straight-line `275.76 m`, completely normal road/sidewalk walk!)*

### Leg B — Spurious extra walk caused by misplaced `DEST-HOSTEL-CIRCLE` (`+285.51 m` past `N-67`)
11. `N-67` → `N-368 (189.7, -480.9)` (`9.32 m`)
12. `N-368` → `N-367 (194.5, -505.9)` (`25.46 m`)
13. `N-367` → `N-93 (197.9, -523.2)` (`17.63 m`)
14. `N-93` → `N-75 (184.5, -523.0)` (`13.40 m`)
15. `N-75` → `N-76 (172.7, -533.2)` (`15.60 m`)
16. `N-76` → `N-77 (172.8, -560.4)` (`27.20 m`)
17. `N-77` → `N-78 (172.9, -573.3)` (`12.90 m`)
18. `N-78` → `N-79 (172.9, -586.2)` (`12.90 m`)
19. `N-79` → `N-464 (51.0, -585.6)` (`121.90 m`)
20. `N-464` → `DEST-HOSTEL-CIRCLE (74.6, -568.4)` (`29.20 m`, `entrance_walkway`)

- **Overlay visualization:** See right panel of `Route_Geometry_Overlay.png` (green = valid leg, red = spurious extra loop, dashed pink = `129.3 m` offset).

---

## 3. External Router Comparison (Real Live Queries)

| Router | Profile | Distance | Snap Origin / Dest | Behavior |
|---|---|---:|---:|---|
| `router.project-osrm.org` | Public demo (routes **car** profile!) | **`10,018.8 m`** (`9.38 m/s` driving speed!) | `230.1 m` / `10.4 m` | Snaps Research Centre **`230.1 m` outside the academic core**, then drives **`10.02 km`** around public highways to reach Hostel Circle. |
| `routing.openstreetmap.de/routed-foot` | True OSM **foot** (`1.25 m/s`) | **`101.1 m`** | `230.1 m` / `213.4 m` | Artificial shortcut — both endpoints snapped `213–230 m` toward each other! (Impossible: straight-line distance is `275.76 m`.) |

---

## 4. Smallest Proposed Fix (Not Applied Yet)

Do **NOT** modify Hostel Circle geometry or OSM roads. In `Full_Campus_Navigation_Graph.json`:
1. Reposition `DEST-HOSTEL-CIRCLE` from `(74.6, -568.4)` to the true OSM Hostel Circle hub **`(182.17, -496.70)`** (`17.596785° N, 78.125434° E`).
2. Snap its single `entrance_walkway` edge to **`N-66 (174.0, -491.7)`** (`9.58 m`) or **`N-595 (171.5, -499.1)`** (`10.94 m`) instead of `N-464 (51.0, -585.6)`.
3. Result: Research Centre → Hostel Circle drops immediately from **`672.67 m`** to **`~415 m`** (realistic sidewalk route around the academic/hostel spine).
