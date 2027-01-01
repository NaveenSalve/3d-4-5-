# Architectural Improvement Report — Phase 3

## 1. Research Centres Complex (`IITH-AC-005`) Upgrade
- **File:** `src/sector01/ResearchCentre.tsx`
- **Preserved Geometry & Coordinates:** Exact 10-vertex OSM polygon (`way/1110938613`, `~54.3 × 72.0 m`, `3,103.6 m²`), world position `(57.94, 0, -250.51)`, and JICA-verified floor-to-floor heights `4.0 + 4.0 + 4.5 + 4.5 + 4.5 = 21.5 m` above plinth (`22.0 m` total top).
- **Upgrades Applied (replacing `blockoutNeutral` shell):**
  - Raised Deccan dry-stone granite plinth with `plazaGranite` cap flush to the exact footprint (tightened apron from `-1.8 m` bleed to `-0.6 m` to keep perimeter clearance tidy).
  - Ground & 1F **Mega Lab podium**: fair-faced `concreteLight` spandrels, dark slab drip edges, recessed mullioned `glassCurtain`, and heavy perimeter structural piers (`InstancedMesh`, `~5.2 m` module).
  - 2F–4F **Wet & Dry Labs**: crisp `concreteWhite` spandrels, horizontal dark anodized transoms, recessed curtain glazing, and rhythmic vertical brise-soleil shading fins (`InstancedMesh`, `~2.6 m` module).
  - Crown roof fascia, recessed dark roof membrane, parapet coping, and restrained JICA-documented rooftop **MEP louver core** with twin stainless lab exhaust ducts.
  - Upgraded east **Road to RCC (`way/1215695221`)** arrival canopy (`concreteWhite`, timber soffit, dark metal edge trim, steel columns, and granite approach steps).
- **Explicit Omission:** Speculative rooftop solar PV remains **omitted**.

## 2. Nine Newly Added Academic Core Buildings (`Sector 01`)
- **File:** `src/sector01/Phase2AcademicBlocks.tsx`
- All 9 buildings were upgraded directly from raw unrendered OSM polygons into cohesive institutional architecture matching IITH's CMD/ARCOP design language:
  - Granite podium strictly flush with each exact OSM polygon (zero outward bleed).
  - Per-floor `dryStone` ground band / `concreteLight` upper slab bands alternating with recessed `glassCurtain`.
  - Instanced vertical concrete/terracotta brise-soleil shading fins oriented by outward edge normals.
  - Recessed inner roof deck, parapet, anodized coping, modest centered MEP/stair core (no speculative PV), and ground-floor entry canopy on the longest facade.

## 3. Physical Main Gatehouse & Security Complex (`IITH-NODE-GATE`)
- **File:** `src/IITH_Campus360/MainGateComplex.tsx`
- Long-span cantilever canopy with timber soffit, amber fascia trim, soffit downlights, and dual-sided `"IIT HYDERABAD"` canvas signage.
- Central 360°-glazed cabin on landscaped median island, flanking guard kiosks tucked beside outer piers (clear of pedestrian walkways), bollard lane separators, automated red/white boom barriers, Deccan granite NH-65 monolith sign, and stone wing walls.

## 4. IGH Stormwater Storage & Recharge Lake
- **File:** `src/IITH_Campus360/Sector_04_Faculty_Staff_Support/models/InternationalGuestHouse.tsx`
- Organic `~88 × 44 m` retention basin with beveled stone rip-rap embankment berm, dark lakebed liner, reflective `poolWater` surface, east concrete overflow weir, Deccan boulders, and shoreline canopy trees.

## 5. Preserved High-Quality Existing Models (Unmodified)
- **KRC (`IITH-AC-002`)**, **LHC (`IITH-AC-003`)**, **Admin Block (`IITH-AC-001`)**, **DoD (`IITH-AC-004`)**
- **Convention Centre (`IITH-SUP-CCE-001`)** (14 pavilions, sky alleys, auditorium ribs)
- **Hostels (S02)**, **Sports & Aquatics (S03)**, **Faculty/Staff Towers, TRP, TIP, School, Isthara (S04)**, **Hospital/MSH/Core Labs/Workshop (S05)**
- **All Phase 2 realigned pathways** (`Connector_DoD_LHC`, `Connector_ResCtr_SouthSpine`) and all **4 navigation graph files** remain 100% unchanged.
