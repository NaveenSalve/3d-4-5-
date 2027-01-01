# Recommended Road & Navigation Corrections (Audit Only — Not Applied Yet)

No modifications were made during this audit. Below are the exact, prioritized recommendations awaiting approval and/or ground-truth verification:

1. **Supply Missing Visual References (`ISS-08` — HIGH):**
   - Attach **Source A (`IITH_Campus360_v2_Road_Surface_Extraction.png`)** and **Source B (user 2D campus reference map)** so true compass/topology comparison can be finalized.
   - Open the exported **`IITH_Campus360_Updated_v2.glb`** in Blender 4.x+ to complete visual GLB sign-off.
2. **Verify `SNCC → OAT` Plaza Connection (`ISS-01` — HIGH):**
   - Confirm whether a direct walkable path exists south/east of SNCC toward Open Amphitheatre (`DEST-IITH-OSM-1242150846`). If confirmed, add the polygon-free walkway segment (would cut `876.9 m` down to `~180–220 m`).
3. **Realign `Connector_DoD_LHC` (`ISS-02` — HIGH):**
   - Offset the visual ribbon outside the southern edge of the LHC polygon and add a clean bidirectional pedestrian link connecting `PLZ-LHC-S`/`PLZ-LHC-SE` to `DoD` (`DEST-IITH-AC-004`). Expected drop for `LHC → DoD`: `686.5 m → ~240–300 m`.
4. **Reroute `Connector_ResCtr_SouthSpine` (`ISS-03` — MEDIUM):**
   - Move the Sector 01 visual ribbon outside the `Dept. of Math, Physics & Liberal Arts` building polygon (currently purely visual, NOT in nav graph).
5. **Ground-Truth Check on North-Campus Corridors (`ISS-05`, `ISS-06` — MEDIUM):**
   - Verify on satellite/campus survey whether walkable paths/gates exist directly between `Sarabhai` and `Bhaskara` (`1,233.3 m` / `3.91×`) and between `Hostel Circle` and `SNCC` (`1,823.3 m` / `2.85×`). Do **not** add shortcuts until physical walkability is confirmed.
6. **Optional Standalone Sector Cleanup (Low Priority):**
   - Check `OSM-WAY-1261897182 × MSME Building` (`ISS-04`) to confirm whether it is a covered arcade or slight OSM digitization offset.
   - Check exact survey width of `Kandi Junction` median gap (`ISS-07`) and exact doorway coords of `SNCC Gym Wings 1/2/3` (`ISS-09`).
   - Add a separate vehicle routing graph **only** if driving turn-by-turn directions are needed in a future phase.
