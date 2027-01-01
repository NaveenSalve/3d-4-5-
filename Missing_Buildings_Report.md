# Missing Buildings & Infrastructure Report — Phase 3

## Summary
Cross-referencing `Full_Campus_Integration/Canonical_Building_Registry.json` (`61` canonical records, `59` rendered pre-Phase 3) against `src/data/campus_buildings.json` revealed **`19` unmatched records** (`9` real missing Academic Core building polygons, `1` physical Main Gatehouse infrastructure node, `2` unverified small structures, `3` duplicates already represented in S04, and `4` non-building OSM point/zone references).

## 1. Added in Phase 3 (`+10` Physical Structures → `59 → 69` Rendered)

### A. Nine Missing OSM-Verified Academic Core Buildings (`Sector 01`)
Mounted cleanly inside `s01Group` via `src/sector01/Phase2AcademicBlocks.tsx` using exact polygons from `src/data/campus_buildings.json` (`0` duplicates, `0` outward plinth bleed):

| ID | Building Name | Floors | Height (m) | Footprint Area (m²) | Vertices | Position (x, z) |
|---|---|---:|---:|---:|---:|---|
| `IITH-OSM-1270800308` | Dept. of Math, Physics & Liberal Arts | 5 | 20.5 | 9,158 | 7 | `(69.0, -112.8)` |
| `IITH-OSM-1213984496` | Dept. of CSE & EE | 6 (OSM)* | 24.3 | 10,083 | 4 | `(64.8, -379.2)` |
| `IITH-OSM-742438559` | Academic Block A | 7 | 28.1 | 3,848 | 5 | `(-43.3, -261.4)` |
| `IITH-OSM-742763190` | Academic Block B | 6 | 24.3 | 4,104 | 12 | `(-144.8, -319.6)` |
| `IITH-OSM-742763191` | Academic Block C | 7 | 28.1 | 2,478 | 4 | `(-37.9, -383.4)` |
| `IITH-OSM-742763192` | C Block Annex | 7 | 28.1 | 1,156 | 4 | `(-92.0, -379.5)` |
| `IITH-OSM-1021431280` | MSME Building | 4 | 16.7 | 1,536 | 10 | `(-24.1, -98.2)` |
| `IITH-OSM-1078115928` | BioMed Building | 5 | 20.5 | 3,978 | 7 | `(-125.5, -139.7)` |
| `IITH-OSM-1110938612` | Chemistry Department Building | 5 | 20.5 | 2,584 | 11 | `(-45.8, -175.0)` |

*\*Published CMD brief describes CSE/EE as G+4; OSM polygon height (6 levels / 24.3 m) is preserved until survey confirmation.*

### B. Physical Main Gatehouse & Security Complex (`IITH-NODE-GATE`)
Previously represented only as a road/node junction on NH-65. Now modeled at **`(-272.5, 0, 1296.0)`** via `src/IITH_Campus360/MainGateComplex.tsx`:
- Long-span steel/concrete overhead portal canopy (`57.0 × 11.2 m`, **`7.8 m` vertical clearance**).
- Central 360°-glazed security control cabin seated on the open `23 m` median island (`x ∈ [-284.0, -261.0]`).
- Flanking guard kiosks tucked beside the outer piers (`±25.0 m` local, `2.0 m` wide) — **completely clear of pedestrian footways** `OSM-WAY-1259746976` and `OSM-WAY-1259746977`.
- Automated red/white boom barriers across both inbound (`x=-289.7`) and outbound (`x=-255.3`) lanes.
- Canvas-textured `"IIT HYDERABAD"` Deccan granite monolith sign facing NH-65 (+Z South), boundary wing walls, and canopy downlights.
- Closed old gate remains strictly unconnected.

### C. Verified Campus Landscape Feature — IGH Stormwater Recharge Lake
Added directly north of `IITH-SUP-IGH-001` at world **`(-532.84, 0.08, 525.95)`** (`~88 × 44 m` basin + stone rip-rap berm, concrete overflow weir, reflective water plane, Deccan shoreline trees & boulders). Verified **`0` road overlaps** (`~40 m` east of `OSM-WAY-898470530`, `~87 m` west of CCE, `13 m` north of IGH).

## 2. Investigated & Intentionally NOT Added

| Item | Reason |
|---|---|
| **Third "New Dining Hall" building** | Official IITH text describes a 2-storey, 2,000-student dining hall, while **only two enclosed dining footprints exist in OSM**: Mess A (`IITH-OSM-742763407`) and Mess B (`IITH-OSM-1214028278`). Creating a speculative 3rd dining building without a verified footprint would invent geometry. |
| **`IITH-OSM-742764913` / `742764914`** | Unidentified small polygons (`Campus Structure 19 & 20`) near NESCAFÉ — status `UNVERIFIED`, left unmodeled. |
| **`IITH-OSM-742766565` / `1021431279` / `IITH-NODE-ISTHARA`** | Already represented in Sector 04 canonical Faculty Towers & Isthara Food Court — skipped to prevent duplicates. |
| **`IITH-NODE-HOSTEL-CIRCLE`, `TIHAN`, `STAFF-STOP`, `BVR`** | Non-building OSM point/zone references without missing enclosed footprints (TiHAN already sits outside S03 boundary). |
| **Duplicate CCE / Pool / Ramanuja** | Existing canonical models (`IITH-SUP-CCE-001`, `IITH-S03-POOL-01`, Ramanuja Hostel) preserved without duplication. |
