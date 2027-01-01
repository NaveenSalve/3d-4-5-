# Navigation Test Report — Full Campus Unified A* Graph

Generated: `2027-01-01`

## Graph Summary
- **Source Backbone:** Real connected OpenStreetMap pedestrian/road network (845 base OSM nodes)
- **Total Nodes:** `907` (base OSM + snapped canonical building entrance & landmark nodes)
- **Total Edges:** `1,046`
- **Registered Destinations:** `62` (all canonical buildings + `HOSTEL-CIRCLE`, `FOOTBALL-GROUND`, `OLD-SPORTS`)
- **Algorithm:** Client-side A* with Euclidean meter heuristic (`80 m/min` walking speed) and explicit error responses (zero silent fallbacks)

## Cross-Sector Test Cases

| # | Origin | Destination | Distance | Walk Time | Hops | Status |
|---|---|---|---|---|---|---|
| 1 | Admin Block (`S01`) | Raman Hostel (`S02`) | `1,227.9 m` | `15.3 min` | `30` | PASS |
| 2 | KRC (`S01`) | Hospital (`S05`) | `1,140.5 m` | `14.3 min` | `29` | PASS |
| 3 | Hostel Circle (`S02`) | SNCC (`S03`) | `2,013.1 m` | `25.2 min` | `40` | PASS |
| 4 | Faculty Tower 1 (`S04`) | Convention Centre / CCE (`S04`) | `546.0 m` | `6.8 min` | `22` | PASS |
| 5 | Hospital (`S05`) | Central Workshop (`S05`) | `1,642.5 m` | `20.5 min` | `36` | PASS |
| 6 | Aryabhatta Hostel (`S02`) | LHC (`S01`) | `1,194.3 m` | `14.9 min` | `33` | PASS |
| 7 | KRC (`S01`) | Football Ground (`S03`) | `1,950.5 m` | `24.4 min` | `43` | PASS |
| 8 | IGH (`S04`) | Core Labs (`S05`) | `1,249.0 m` | `15.6 min` | `32` | PASS |
| 9 | Admin Block (`S01`) | Mess A (`S02`) | `1,437.5 m` | `18.0 min` | `30` | PASS |
| 10 | Any | `NONEXISTENT-BLDG` | — | — | — | PASS (Explicit Error: `INVALID_DESTINATION: NONEXISTENT-BLDG`) |

**Note:** `FullCampusNavigation.ts` also rejects same-origin/destination queries explicitly (`Origin and destination are the same building.`) and disconnected graph queries explicitly (`No connected pedestrian path found...`).
