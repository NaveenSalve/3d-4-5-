# Geometry & Alignment Issues Log

Generated: `2027-01-01`

## 1. Resolved During Full Campus Integration

### Coordinate Frame Discrepancy (S04 & S05 vs OSM ENU)
- **Root Cause:** Standalone S04 and S05 used a schematic origin (`17.5949° N, 78.1230° E`), offset by `299.2 m` from the OSM `way/305851274` centroid (`17.5922973° N, 78.1237173° E`), plus independent local layout spacing.
- **Measured Pre-Registration Errors:**
  - `FT-3`: `1,182.0 m`
  - `FT-1`: `1,163.5 m`
  - `FT-2`: `1,154.2 m`
  - `ST-2`: `1,126.2 m`
  - `ST-1`: `1,122.3 m`
  - `IGH`: `1,118.6 m`
  - `CCE`: `951.5 m`
  - `Hospital`: `919.4 m`
  - `MSH-A`: `903.3 m`
  - `TRP`: `728.3 m`
  - `TIP`: `538.2 m`
  - `Central Workshop`: `292.0 m`
- **Resolution:** Applied per-building OSM anchor registration inside `FullCampusScene.tsx` using `Campus_Coordinate_Transforms.json` without overwriting original S04/S05 files.

### Overlapping Ground Planes (Z-Fighting Prevention)
- **Root Cause:** `S01` (`1400×1400 m` at `y = -0.02`), `S02` (`1600×1600 m` at `y = 0`), and `S03` (`3400×3400 m` at `y = -0.02`) each spawned a standalone Deccan plateau sheet.
- **Resolution:** `stripOversizedGroundPlanes(group, 700)` removes giant flat ground planes when assembling `FULL CAMPUS`, preserving courtyard lawns, planters, pathways, and trees over the single unified OSM Deccan plateau terrain.

### Duplicate & Out-of-Scope Assets
- `S03` standalone view includes `TRP` and `TiHAN` (`buildResearchZone`). **Resolved in `FULL CAMPUS`:** only `buildSportsZone` is mounted; `TRP` is owned solely by `S04` (`IITH-SUP-TRP-001`).
- `S04` `IITH-SUP-SPS-001` (Swimming Pool Shed) duplicates `S03:IITH-S03-POOL-01`. **Resolved in `FULL CAMPUS`:** marked `CROSS_REF_ONLY`, excluded from duplicate draw.
- `S02` `IITH-RES-ADD-02` (Ramanuja East footprint) flagged as potential duplicate of `IITH-RES-NEW-02`. **Resolved in `FULL CAMPUS`:** excluded from duplicate draw pending confirmation.

### Tree-to-Building Clearance
- **Resolution:** Passed canonical bounding pads derived from all 59 rendered entities into `buildCampusEnvironment` so instanced OSM campus trees never spawn inside building footprints across S01–S05.

## 2. Open / Unverified Items (Do Not Fabricate Fixes)
- **S04 Badminton Shed (`IITH-SUP-BDS-001`):** `UNVERIFIED` position pending separation check vs S03 Old Sports.
- **S04/S05 Inferred Placements (8 buildings):** `Isthara`, `School`, `PG Labs`, `MSH-B`, `Core Labs`, `Shed 02A`, `Shed 02B`, `Utility` await exact OSM footprints.
- **Original S04/S05 Standalone Views:** Still retain their legacy schematic origin by preservation rule; only `FULL CAMPUS` renders them registered to OSM ENU.
- **S01/S02/S03 Visual Style Variance:** Standalone architectural material palettes (fair-faced concrete, GMP red louver hostels, SNCC sheds) intentionally remain faithful to each sector's original author assets.
