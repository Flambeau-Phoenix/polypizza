---
name: polypizza-3d-assets
description: Search, inspect, and download free low-poly and PSX 3D models from Poly Pizza (API v1.1) into a game project with automatic CC-BY attribution tracking. Use when the user asks for low-poly 3D props, animals, vehicles, weapons, nature, characters, or retro PSX models for Three.js, WebGPU, or Blender.
---

# Poly Pizza 3D Asset Workflow

Use the `polypizza` OhMyGame plugin tools to find and download verified `.glb` (or `.fbx` when hosted) models from Poly Pizza and PSX Pizza.

## Tool Sequence

1. **Search or browse**:
   - `polypizza_search`: search by `query`, `category` (`food`, `clutter`, `weapons`, `transport`, `furniture`, `objects`, `nature`, `animals`, `buildings`, `characters`, `scenes`, `other`), `license` (`all`, `cc0`, `cc-by`), `animated` (`true`/`false`), `minTris`/`maxTris`, `limit` (1–32), `page` (0+), and `site` (`poly` default, or `psx` for PSX Pizza retro low-poly assets).
   - `polypizza_get_list`: load all models from a curated Poly Pizza list ID.
   - `polypizza_get_user_models`: browse uploads by a creator username (supports `site: "psx"`).
2. **Inspect details when needed**:
   - `polypizza_get_model`: retrieve full metadata (`triCount`, `licence`, `attribution`, `orbit`, `description`, `site`, `downloadUrl`, `thumbnailUrl`).
3. **Download into the project**:
   - `polypizza_download`: downloads a binary-validated `.glb` (or `.fbx` when requested and hosted) to `assets/models/polypizza/<slug>-<id>.glb` (or a validated project-relative `directory`/`filename`).
   - Reuses the local model-ID cache (`.polypizza-cache.json`) to avoid duplicate downloads unless `force: true`.
   - Pass `downloadThumbnail: true` when an asset browser or card grid needs a local JPEG/WebP preview alongside the model.
   - Automatically updates `CREDITS.md` for CC-BY models using Poly Pizza's attribution text and links; CC0 1.0 models skip mandatory credit lines.

## Practical Guidelines

- Prefer `license: "cc0"` when the game has no credits screen, or keep `CREDITS.md` visible in-game when using `CC-BY` assets.
- Use `maxTris` (e.g. `1500` for props, `3500` for hero meshes) to keep browser frame budgets tight.
- Toggle `site: "psx"` for crunchy, low-resolution-textured PS1/retro horror or arcade worlds.
- If a tool reports a missing or rejected API key, instruct the user to create a free key at `https://poly.pizza/settings/api` and add it in **Settings → Plugins → Poly Pizza** (or run `omg plugin config polypizza apiKey <KEY>`).
