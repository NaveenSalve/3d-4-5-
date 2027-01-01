# IIT Hyderabad Campus360 — Sector 05
## Hospital & Research Facilities (Civil Maintenance Tender Zone 2)

Independent digital twin reconstruction of IIT Hyderabad's Zone 2 unique assets, integrated cleanly alongside Sector 04 in true North-Up ENU coordinates (`+X = East`, `-Z = North`, `+Y = Up`, `1 unit = 1 m`).

### Cross-Sector Ownership & Protection
- **Sectors 01–04 preserved unmodified** (Sector 04 folder was not edited).
- **Admin Building**, **KRC**, and **RCC** are cross-referenced as Sector 01 canonical IDs in `data/sector_05_cross_sector_assets.json` (zero duplicates).
- **Old Sports Facilities** & **Badminton Shed near Old Hostels** are cross-referenced as Sector 03 canonical IDs (zero duplicates).

### New Assets Reconstructed in Sector 05
1. **IIT Hyderabad Hospital (`IITH-HR-HOSP-001`)** — G+1 24×7 campus hospital with Emergency/Casualty portico, unobstructed BLS/ICU ambulance drive, Apollo Pharmacy, OPD, Diagnostics, and Physiotherapy POIs.
2. **Married Student Housing (`IITH-HR-MSH-001`, `IITH-HR-MSH-002`)** — Distinct apartment blocks for married research scholars (inaugurated 6 April 2022 per 39th BoG Minutes).
3. **Core Labs (`IITH-HR-CORELAB-001`)** — Shared EE/MAE/ChE research lab building with internal lab POIs.
4. **Central Workshop (`IITH-HR-CWS-001`)** — ~10,000 sq.ft. industrial portal-frame shed with CNC/machine/carpentry/welding/FRP/electrical POIs.
5. **Shed Lab 02A (`IITH-HR-SHED-02A`)** — Impact Mechanics Lab beside Central Workshop.
6. **Shed Lab 02B (`IITH-HR-SHED-02B`)** — Workshop shed with documented `15 m × 4.3 m` extension bay.
7. **Zone 2 Substation & Utility Block (`IITH-HR-UTIL-001`)** — Restricted electrical substation yard.

### Navigation & Exports
- Client-side **A\* pedestrian navigation** with explicit blocking of ambulance-only lanes and the high-voltage substation yard.
- Real binary GLB exports for `IITH_Sector_05_Final.glb`, `IITH_Sector_04_Final.glb`, `IITH_Campus360_S04_S05.glb`, and individual buildings.
