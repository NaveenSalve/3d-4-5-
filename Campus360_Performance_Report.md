# IITH Campus360 — Performance & Optimization Report

**Date:** 1 January 2027

## Rendering Architecture Optimizations
- **Instancing for Phase 4 Site Furniture:** The `12` plaza benches use `2` `InstancedMesh` draw calls (seats + legs) and the `12` waste bins use `1` `InstancedMesh` draw call (`3` draw calls total for `24` site units instead of `36+` individual meshes).
- **Single Shadow Caster:** Only the primary `sunLight` `DirectionalLight` casts shadows (`2048×2048` `PCFSoftShadowMap`, `±1280 m` frustum); `hemiLight` and `rimLight` cast no shadows.
- **Procedural Texture Reuse:** Shared `CanvasTexture` assets (`256×256` roughness/bump maps, `512×512` wayfinding sign faces) avoid multi-megabyte external bitmap downloads and bundle bloat.
- **Software WebGL Safeguards:** `FullCampusScene.tsx` automatically disables antialiasing, shadow maps, and damping and caps pixel ratio to `1` when SwiftShader/llvmpipe/softpipe is detected.
- **GPU Disposal:** Route preview tubes, chevrons, and markers are cleanly disposed via `disposeObjectTree()` on every route change.
- **Anisotropy:** S02/S03 material libraries configure `anisotropy: 8` (automatically clamped by Three.js to GPU max anisotropy on hardware/software GL).

## Static Asset Footprint
- Static `.glb`/`.gltf` files in repo/build: **`0`**. Full-campus `IITH_Campus360_Updated_v2.glb` export runs on demand client-side via `GLTFExporter` (stripping invisible hit proxies before serializing).
- Live FPS / GPU frame-time profiling: `NOT VERIFIED` in this headless container (no WebGL GPU browser runtime available).
