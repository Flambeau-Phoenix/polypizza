# Poly Pizza Plugin for OhMyGame

Search, preview, download, and track free low-poly and PSX-style 3D models from **Poly Pizza API v1.1** (`https://api.poly.pizza/v1.1`) directly inside OhMyGame projects.

## Features

- **API v1.1 only** — uses `https://api.poly.pizza/v1.1` (never deprecated `v1`) with `x-auth-token` authentication on both `api.poly.pizza` and `static.poly.pizza`.
- **Poly Pizza + PSX Pizza** — switch between standard low-poly models (`site="poly"`) and retro PSX models (`site="psx"`) with the same API key.
- **5 agent & CLI tools** — `polypizza_search`, `polypizza_get_model`, `polypizza_get_list`, `polypizza_get_user_models`, and `polypizza_download`.
- **Verified binary downloads & ID caching** — validates `.glb` (glTF 2.0) and `.fbx` headers (rejecting HTML/XML error pages or empty bodies), prevents path traversal outside the project root, and caches by model ID in `.polypizza-cache.json`.
- **Automatic attribution** — updates `CREDITS.md` idempotently with Poly Pizza's attribution text and links for CC-BY models while skipping mandatory credit lines for CC0 1.0.
- **Visual project panel & Settings UI** — browse thumbnails, filter by category/license/animation/triangle count, drag models into chat, and test/configure preferences under **Settings → Plugins → Poly Pizza**.

---

## Setup: Configuring Your API Key

1. Create a free API key at [https://poly.pizza/settings/api](https://poly.pizza/settings/api).
2. Add it to OhMyGame using **either**:
   - **UI**: Open **Settings → Plugins → Poly Pizza** and paste your key into **Poly Pizza API Key** (stored encrypted in your system keychain; never logged or written to project files).
   - **CLI**:
     ```bash
     omg plugin config polypizza apiKey <YOUR_API_KEY>
     ```
   - **Standalone scripts / live smoke test**:
     ```bash
     # PowerShell
     $env:POLY_PIZZA_API_KEY = "your-api-key"

     # bash / zsh
     export POLY_PIZZA_API_KEY="your-api-key"
     ```

The same API key works for both **Poly Pizza** (`poly.pizza`) and **PSX Pizza** (`psx.poly.pizza`).

---

## Exposed Tools

### 1. `polypizza_search`
Search models by keyword and/or filters (`category`, `license`: `all | cc0 | cc-by`, `animated`: boolean, `minTris`, `maxTris`, `site`: `poly | psx`, `limit`: `1–32`, `page`: `0+`).

```bash
omg polypizza search "pine tree" --license cc0 --max-tris 1000
omg polypizza search "vending machine" --site psx --limit 12
```

### 2. `polypizza_get_model`
Fetch full metadata (`id`, `title`, `triCount`, `category`, `tags`, `licence`, `animated`, `thumbnailUrl`, `downloadUrl`, `attribution`, `creator`, `site`, `orbit`, `description`) for any Poly Pizza or PSX Pizza model ID.

```bash
omg polypizza get-model y4wdQpg767
```

### 3. `polypizza_get_list`
Fetch all models in a curated Poly Pizza list by ID.

```bash
omg polypizza get-list ILAPXeUYiS
```

### 4. `polypizza_get_user_models`
Browse models uploaded by a creator (supports `--site psx`).

```bash
omg polypizza get-user-models Quaternius --limit 24
omg polypizza get-user-models dook --site psx
```

### 5. `polypizza_download`
Download a verified `.glb` (or `.fbx` when requested and hosted, falling back cleanly to `.glb` unless `--strict-format` is passed) into your project (default `assets/models/polypizza/<slug>-<id>.glb`).

```bash
omg polypizza download y4wdQpg767 --download-thumbnail --save-metadata
omg polypizza download zV3WXbyjMf --directory assets/props --filename katana.glb
```

---

## Importing Downloaded `.glb` Models

### Three.js / WebGPU (`GLTFLoader`)

```js
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const loader = new GLTFLoader();
const gltf = await loader.loadAsync("./assets/models/polypizza/shiba-inu-y4wdQpg767.glb");

const model = gltf.scene;
model.traverse((obj) => {
  if (obj.isMesh) {
    obj.castShadow = true;
    obj.receiveShadow = true;
  }
});
scene.add(model);

// If the model is animated (e.g. gltf.animations.length > 0):
if (gltf.animations.length > 0) {
  const mixer = new THREE.AnimationMixer(model);
  mixer.clipAction(gltf.animations[0]).play();
  // Call mixer.update(deltaSeconds) in your render loop.
}
```

> **WebGPU tip:** `THREE.WebGPURenderer` uses the exact same `GLTFLoader` and PBR `MeshStandardMaterial` pipeline—just ensure your scene has an environment/PMREM or directional + hemisphere lighting so low-poly facets read crisply.

### Blender (Props or Kitbashing Starting Point)

- **GUI**: **File → Import → glTF 2.0 (.glb/.gltf)** and select `assets/models/polypizza/<slug>-<id>.glb`.
- **Headless / Python script**:
  ```python
  import bpy

  bpy.ops.import_scene.gltf(filepath="assets/models/polypizza/shiba-inu-y4wdQpg767.glb")
  # Kitbash, adjust scale/origin, merge materials, then re-export:
  # bpy.ops.export_scene.gltf(filepath="assets/models/hero.glb", export_format="GLB")
  ```

---

## Smoke Tests

Run the mocked smoke test suite (no API key required):

```bash
node plugin/test/smoke.test.mjs
```

When `POLY_PIZZA_API_KEY` is set in your environment, the script also runs an optional live API v1.1 verification check (read-only search + model lookup):

```bash
POLY_PIZZA_API_KEY=your-key node plugin/test/smoke.test.mjs
```
