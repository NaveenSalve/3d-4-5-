# IITH Campus360 — Final Integrity Report

**Date:** 1 January 2027

## 1. Frozen Navigation Graph SHA-256 Verification
| File | SHA-256 (prefix 16) | Status |
|---|---|---|
| `src/IITH_Campus360/FullCampus/data/Full_Campus_Navigation_Graph.json` | `729a9e3fd61769a4` | UNCHANGED |
| `Full_Campus_Integration/Full_Campus_Navigation_Graph.json` | `b4a8e44ed9ba6109` | UNCHANGED |
| `src/data/campus_walk_graph.json` | `effa97d804a6b162` | UNCHANGED |
| `public/data/campus_walk_graph.json` | `0e6785bb24ee38d1` | UNCHANGED |
| `dist/data/campus_walk_graph.json` | `0e6785bb24ee38d1` | UNCHANGED |
| `src/IITH_Campus360/FullCampus/data/Canonical_Building_Registry.json` | `69227c724983e65b` | UNCHANGED |
| `Preferred_Campus_Corridor_Registry.json` | `bed525b6d6b24c1c` | SYNCED (identical to `src/.../data/`) |

## 2. Exhaustive Route Connectivity Check
- Graph totals: **`854` nodes**, **`996` edges** (`992` active, `4` `blocked: true`), **`63` destinations**.
- Ordered destination pairs (`63 × 62 = 3,906`): **`3,540 PASS` | `366 PARTIAL` | `0 FAIL`**.
- Partial destinations (missing entrance clearance): `IITH-S03-SNCC-GYM-1`, `IITH-S03-SNCC-GYM-2`, `IITH-S03-SNCC-GYM-3`.
- Tagged graph connectors: `Connector_KRC_LHC` (`37.16 m`), `Connector_Sarabhai_NBPL` (`9.13 m`), `Connector_LHC_AcadBlockFootpath` (`19.9 m`).
- Note: `3,906` reachable pairs confirm graph connectivity, **not** 3,906 field-surveyed walking routes.

## 3. Live `findFullCampusRoute()` Verification
| Route | Distance | Corridor | Connectors Used | Status |
|---|---:|---|---|---|
| Main Gate → Isthara | 916.2 m | `MAIN_CAMPUS_SPINE` | — | `VERIFIED_GRAPH` |
| Isthara → DoD | 768.4 m | `MAIN_CAMPUS_SPINE` | — | `VERIFIED_GRAPH` |
| DoD → Admin | 286.8 m | `MAIN_CAMPUS_SPINE` | — | `VERIFIED_GRAPH` |
| Admin → KRC | 122.4 m | `MAIN_CAMPUS_SPINE` | — | `VERIFIED_GRAPH` |
| KRC → RCC | 384.2 m | `MAIN_CAMPUS_SPINE` | — | `VERIFIED_GRAPH` |
| RCC → Hostel Circle | 407.9 m | `MAIN_CAMPUS_SPINE` | — | `VERIFIED_GRAPH` |
| Main Gate → Hostel Circle (chained) | 2,886.0 m | `MAIN_CAMPUS_SPINE` (5 waypoints) | — | `VERIFIED_GRAPH` |
| Isthara → Hospital | 509.0 m | `HOSPITAL_BRANCH` | — | `VERIFIED_GRAPH` |
| Isthara → CCE | 250.8 m | `CCE_TRP_BRANCH` | — | `VERIFIED_GRAPH` |
| CCE → TRP | 316.5 m | `CCE_TRP_BRANCH` | — | `VERIFIED_GRAPH` |
| KRC → LHC | 325.8 m | `DIRECT_KRC_LHC` | `Connector_KRC_LHC` | `VERIFIED_GRAPH` |
| DoD → LHC | 274.7 m | `DIRECT_DOD_LHC` | `Connector_LHC_AcadBlockFootpath` | `VERIFIED_GRAPH` |
| Hostel Circle → Mess B | 450.1 m | `NORTH_HOSTEL_SPORTS_CORRIDOR` | — | `UNVERIFIED_CORRIDOR` |
| Hostel Circle → SNCC (chained) | 3,079.1 m | `NORTH_HOSTEL_SPORTS_CORRIDOR` (2 waypoints) | `Connector_Sarabhai_NBPL` | `UNVERIFIED_CORRIDOR` |
| SNCC → OAT | 876.9 m | `NORTH_HOSTEL_SPORTS_CORRIDOR` | — | `UNVERIFIED_CORRIDOR` |
| Hostel Circle → Maitreyi | 52.6 m | `OLD_HOSTEL_DINING_LOOP` | — | `PARTIAL_ENTRANCE` |
| Maitreyi → Aryabhatta | 169.6 m | `OLD_HOSTEL_DINING_LOOP` | — | `PARTIAL_ENTRANCE` |
| Aryabhatta → Mess A | 902.0 m | `OLD_HOSTEL_DINING_LOOP` | — | `PARTIAL_ENTRANCE` |
| Mess A → NESCAFÉ | 693.6 m | `OLD_HOSTEL_DINING_LOOP` | — | `PARTIAL_ENTRANCE` |
| NESCAFÉ → Old Sports | 252.3 m | `OLD_HOSTEL_DINING_LOOP` | — | `PARTIAL_ENTRANCE` |
| `NO_SUCH_PLACE` → KRC | — | — | — | Rejected (`ok: false`) |

## 4. Entity & Asset Integrity
- Canonical registry duplicate IDs: **`0`** (`61` canonical registry entries; `IITH-SUP-CCE-001` unique; `59` `renderInFullCampus` + Phase 3 additions reconciled to `69` counted items + `1` lake = `70` tracked items).
- Site detailing clearance: **`0`** connector proximity warnings, **`0`** building-center `<16 m` warnings.
- Static `.glb`/`.gltf` files on disk: **`0`** (client-side `GLTFExporter` only).
- Build & TypeScript check: `vite build` & `tsc --noEmit` both passing.
