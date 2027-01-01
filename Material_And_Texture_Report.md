# Material and Texture Report — Phase 3

## 1. Procedural PBR Upgrades Applied (`src/sector01/sector01Materials.ts`)
All textures remain **100% procedural `CanvasTexture`** (zero external URL fetches, zero 404 risk, fast startup).

| Material | Property Changed | Before | After | Color Space / Rationale |
|---|---|---|---|---|
| All `makeCanvasTexture` outputs | `anisotropy` | `4` | `8` | Sharper board-form joints, stone courses, and pavers at oblique campus camera angles. |
| `concreteLight` | `roughnessMap` + `roughness` + `bumpScale` | Scalar `roughness: 0.86`, `bumpScale: 0.04` | Procedural linear `concRough` (`200–240` matte board courses / tie seams), `roughness: 1.0`, `bumpScale: 0.055` | `THREE.NoColorSpace` linear roughness map avoids flat plastic highlights on large fair-faced concrete facades (RCC & 9 new academic blocks). |
| `dryStone` | `roughnessMap` + `roughness` + `bumpScale` | Scalar `roughness: 0.92`, `bumpScale: 0.14` | Procedural linear `stoneRough` (dressed faces `198–234` vs deep recessed joints `246`), `roughness: 1.0`, `bumpScale: 0.16` | `THREE.NoColorSpace` linear map gives realistic Deccan granite/ashlar contrast on KRC, RCC plinth, Main Gate wing walls, and academic podiums. |

## 2. Newly Created Procedural Texture
- **`MainGate_SignPanel` (`src/IITH_Campus360/MainGateComplex.tsx`):** `1024 × 256` sRGB `CanvasTexture` depicting deep charcoal granite backing, saffron-gold top/bottom trim rules, bold `"IIT HYDERABAD"` English wordmark, and Hindi institutional subtitle (`"भारतीय प्रौद्योगिकी संस्थान हैदराबाद • MAIN GATE"`).

## 3. Existing Sector Materials Preserved
- **Sector 02 / 03 / 04 / 05** material libraries remain untouched to preserve visual consistency across the integrated campus.
- **`IGH_Lake_WaterSurface`** reuses Sector 04's existing `MeshPhysicalMaterial` `poolWater` (`clearcoat: 1.0`, `roughness: 0.12`).
- **`ResearchCentre.tsx`** no longer uses flat `blockoutNeutral` / `windowNeutral` on primary facades, upgrading cleanly to `concreteLight`, `concreteWhite`, `dryStone`, `plazaGranite`, `glassCurtain`, `darkMetal`, `brushedSteel`, and `woodDeck`.
