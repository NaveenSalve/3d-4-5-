# Smart Route Policy — IITH Campus360

1. **Single Source of Truth:** All pedestrian routing uses the frozen internal campus graph (`src/IITH_Campus360/FullCampus/data/Full_Campus_Navigation_Graph.json`). External vehicle/public-road routing APIs are never used as proof of campus pedestrian access.
2. **Preferred Corridor Priority:** Journeys whose origin and destination both appear in a corridor defined in `Preferred_Campus_Corridor_Registry.json` chain A* across the corridor's intermediate landmarks so the displayed student path preserves the documented sequence by default (e.g., `Main Gate → Isthara → DoD → Admin → KRC → RCC → Hostel Circle`).
3. **Shortest Valid Internal Fallback:** Origin-destination pairs not matched by a named corridor use A* over active, unblocked internal pedestrian edges only (`4` collision-guard edges remain strictly blocked).
4. **Live Distances Only:** All distances (`m`) and walking times (`Est. min @ 4.8 km/h = 80 m/min`) are recalculated from actual graph edge lengths — historical PDF distances are never hardcoded.
5. **Honest Status Labeling:**
   - `VERIFIED_GRAPH`: Reachable along graph-verified perimeter access (still an estimate, not a ground survey).
   - `PARTIAL_ENTRANCE`: Uses `NEAREST_ROAD_ACCESS_POINT` fallback (`clearanceVerified: false`) or omits an unregistered intermediate prop (e.g., `Wet Canteen`).
   - `UNVERIFIED_CORRIDOR`: Touches the unresolved `N-753` dead-end spur near `SNCC / OAT` — UI displays an explicit amber warning.
6. **Connector Preference:** `KRC ↔ LHC` traverses the direct `37.16 m` `Connector_KRC_LHC` edge (`325.8 m` total), never the historical `1.88 km` detour.
7. **Clear Disclaimers:** Every route displays corridor name, intermediate landmarks, traversed connectors, turn-by-turn directions, and an explicit note that distances/times are estimates, not official IITH walking instructions.
