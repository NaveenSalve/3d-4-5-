# IIT Hyderabad Campus360 — Sector 04
## Faculty, Staff & Support Facilities (Civil Maintenance Tender Zone 1)

This module delivers an independent, interactive Three.js architectural digital twin of IIT Hyderabad's **Sector 04 — Faculty, Staff & Support Facilities**, mapped in true North-Up WGS84 ENU coordinates (`+X = East`, `-Z = North`, `+Y = Up`, `1 unit = 1 m`).

### Existing Sector Protection
- Starter workspace did **not** include pre-existing Sector 01, Sector 02, or Sector 03 asset folders; no external sectors were created, modified, or overwritten.
- **Badminton Shed** (`IITH-SUP-BDS-001`) and **Swimming Pool Shed** (`IITH-SUP-SPS-001`) are cross-linked via canonical IDs (`IITH-SPT-BAD-001`, `IITH-SPT-SWP-001`) to avoid duplicating Sector 03 sports venues.
- Sector 06 was **not** created.

### Compass Correction
On the official IIT Hyderabad PDF campus map (`How-to-reach-IIT-Hyderabad.pdf#page=3`), **North points to the RIGHT**. All Sector 04 geometry and GeoJSON files are rotated `-90°` into standard North-Up orientation:
- **International Guest House** (`IITH-SUP-IGH-001`) → North of Faculty Towers
- **Faculty Towers** (`FT-1`, `FT-2`, `FT-3`) → North of Staff Towers (`ST-1`, `ST-2`)
- **Convention Centre / CCE** (`IITH-SUP-CCE-001`) → East of Faculty Towers
- **Technology Research Park (TRP)** (`IITH-SUP-TRP-001`) → East of Isthara Circle
- **Isthara Food Court** (`IITH-SUP-IST-001`) → Immediately East of TRP
- **Technology Innovation Park (TIP)** (`IITH-SUP-TIP-001`) → Separate incubation hub south of TRP across a dividing access road

### Interactive Features
- Click/hover selection with layer-1 proxy raycasting
- Searchable building & POI directory (`iTIC`, `Block E CCE Office`, `Auditorium 1`, `TRP 27 dry / 20 wet labs`, `OCS`, `FT-1/2/3`, `ST-1/2`, etc.)
- Lighting presets (`Day`, `Sunset`, `Clay`)
- Layer toggles (`Labels`, `Roads`, `Trees`, `Compass`)
- Real binary GLB export via `GLTFExporter` for both the full sector (`IITH_Sector_04_Final.glb`) and any individual building
