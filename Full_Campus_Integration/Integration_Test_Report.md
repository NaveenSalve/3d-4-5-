# Integration Test Report — IITH Campus360 Full Campus

Generated: `2027-01-01`

| Test ID | Check | Result | Notes |
|---|---|---|---|
| INT-01 | Pre-integration backup preserved (`backups/pre_integration_20270101/`) | PASS | Original `App.tsx`, `Campus360Scene.tsx`, `CampusSearch.tsx` backed up; original sector asset dirs untouched |
| INT-02 | Canonical registry uniqueness (0 duplicate IDs) | PASS | `61` total canonical entities, `59` rendered in `FULL CAMPUS`, `0` duplicate IDs |
| INT-03 | Scope enforcement — S03 excludes TRP & TiHAN in `FULL CAMPUS` | PASS | Only `buildSportsZone` mounted inside `Sector_03_Sports_Recreation` |
| INT-04 | Single ownership — TRP (`S04`), Swimming Pool (`S03`), Admin/KRC/RCC (`S01`) | PASS | `IITH-SUP-SPS-001` & `IITH-RES-ADD-02` suppressed from duplicate draw |
| INT-05 | Unified `FULL CAMPUS` 8-view navigation switcher | PASS | `S01 | S02 | S03 | S04 | S05 | S04+05 | FULL CAMPUS | OSM Map` |
| INT-06 | Unified terrain / no duplicate sector ground sheets | PASS | `stripOversizedGroundPlanes` keeps lawns/trees while eliminating Z-fighting |
| INT-07 | Global search across all 5 sectors (focus in `FULL CAMPUS`) | PASS | `FullCampusSearchModal` queries all 61 entities + sector filters; `CampusSearch` routes S01–S03 picks to `FULL CAMPUS` focus |
| INT-08 | Runtime GLB export hook (`IITH_Campus360_FullCampus.glb`) | PASS (code-verified) | Uses `GLTFExporter` with binary output and hit-proxy hiding; user download in browser |
| INT-09 | TypeScript compile & ESLint checks | PASS | `compile_applet` succeeded and `tsc --noEmit` returned zero errors |
| INT-10 | Live headless WebGL browser screenshot capture | NOT VERIFIED | No headless browser/Playwright WebGL runner available in this environment |
| INT-11 | CSV matrix canonical ID parity (`IITH-HR-MSH-002`) | PASS | All 61 IDs match `Canonical_Building_Registry.json` exactly |
