# Lighting & Environment Report

- **Color Pipeline:** `THREE.SRGBColorSpace` output, `THREE.ACESFilmicToneMapping`, `RoomEnvironment` PMREM IBL (`blur = 0.04`).
- **Light Rig (3 lights max, 1 shadow caster):**
  - `HemisphereLight`: sky `0xdbeeff`, ground `0x736b58`, intensity `1.0` (tuned up from `0.95` for natural shadow fill on north facades).
  - `DirectionalLight` (sun): color `0xfff3dc`, intensity `2.15` (tuned down from `2.25` to curb concrete highlight clipping), `2048×2048` `PCFSoftShadowMap`, frustum `±1280 m`, `bias = -0.0006`, `normalBias = 0.05`.
  - `DirectionalLight` (rim): color `0xa4c8eb`, intensity `0.5`, non-shadow-casting.
- **Presets Preserved:**
  - `day`: exposure `1.03`, background `0xc9dbe8`, `FogExp2(0xd4e2ee, 0.00024)`
  - `golden`: exposure `1.08`, background `0xe6bb93`, warm interior window/lamp emissives
  - `night`: exposure `1.02`, background `0x0c1422`, emissive campus lighting active
  - `clay`: exposure `1.02`, background `0xe6e8ec`, neutral clay override with `osmEnv`, pathways, and `siteDetailing` excluded for readability
- **Software WebGL Safeguard:** Automatic GPU detection disables antialiasing, shadow maps, and damping and caps pixel ratio to `1` on SwiftShader/llvmpipe/softpipe renderers.
