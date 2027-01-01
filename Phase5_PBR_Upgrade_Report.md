# Phase 5 — PBR Materials, Architectural Realism & Lighting Report

**Date:** 1 January 2027  
**Texture Policy Disclosure:** All textures are **100% procedural `CanvasTexture` assets** generated locally at runtime. No external Poly Haven, ambientCG, or third-party HDRI/bitmap downloads were performed or bundled.

## Sector Material Upgrades Completed
- **Sector 01 (`src/sector01/sector01Materials.ts`):** Existing Phase 3 linear `roughnessMap` preserved; `27` `MeshStandardMaterial` definitions, `2` `roughnessMap` references, `3` `bumpMap` references.
- **Sector 02 (`src/sector02/sector02Materials.ts`):** Increased texture `anisotropy` from `4` to `8`; added linear `THREE.NoColorSpace` `concRoughMap` and `paverRoughMap` + `bumpMap` on `gmpWhitePlaster`, `gmpRedLouver`, `oldConcrete`, `messWall`, `courtyardStone`, `asphalt`, and `footpath` (setting `roughness: 1.0` wherever `roughnessMap` is attached). Total: `47` `MeshStandardMaterial` definitions, `5` `roughnessMap` refs, `6` `bumpMap` refs.
- **Sector 03 (`src/sector03/sector03Materials.ts`):** Increased texture `anisotropy` from `4` to `8`; added linear `THREE.NoColorSpace` `concRoughTex`, `trackRoughTex`, and `turfRoughTex` + `bumpMap` on `snccConcrete`, `snccRoofFold`, `oatConcrete`, `trackSynthetic`, and `turfNatural` (fixing missing `height` arg on the three roughness map calls caught by `tsc --noEmit`). Total: `45` `MeshStandardMaterial` definitions, `5` `roughnessMap` refs, `3` `bumpMap` refs.
- **Sector 04 & 05 (`src/IITH_Campus360/Sector_04_Faculty_Staff_Support/models/materials.ts`):** Added linear `concreteRoughTex` and `paverRoughTex` + `bumpMap` on `concreteExposed`, `paverStone`, and `paverWarm`; harmonized foliage (`foliageCanopy: 0x4f7539`, `shrubGreen: 0x456934`) to match S01–S03 natural Deccan olive-green tones. Total: `24` `MeshStandardMaterial` + `4` `MeshPhysicalMaterial` definitions, `3` `roughnessMap` refs, `2` `bumpMap` refs.
- **Shared Base Campus (`src/materials/campusMaterials.ts`):** `32` `MeshStandardMaterial` + `1` `MeshPhysicalMaterial` definitions.

## Daylight Balance & Tone Mapping
Adjusted `FullCampusScene.tsx` initial renderer & `day` preset softly for crisp exposed Deccan concrete and unclipped foliage:
- `renderer.toneMappingExposure`: `1.06` → `1.03`
- `sunLight.intensity`: `2.25` → `2.15`
- `hemiLight.intensity`: `0.95` → `1.0`
- Preserved single shadow caster (`PCFSoftShadowMap`, `2048×2048`) and `<= 3` lights total, plus `golden`, `night`, and `clay` presets.

## Visual Verification Note
See `Phase5_Visual_Verification/Phase5_Material_Typology_Map.png`. Live WebGL/Blender captures are `NOT VERIFIED` (no headless browser or Blender binary in container).
