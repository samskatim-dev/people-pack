# 3D People Pack — Stylized Series

Standalone offline single-file WebGL preview (three.js r157, inlined) with **procedural 3D characters** built in code — no external models, textures or network.

Same construction style as the Stylized Animal Pack: every character is assembled from smooth procedural parts — body, head, eyes, eyebrows, mouth, helmet/clothes, articulated arms and legs — with PBR-style solid-colour materials (color / roughness / metalness), no textures.

**Characters in the pack (6 planned + Stickman bonus, published one by one for approval):**

| # | Character | Status |
|---|---|---|
| 1 | Engineer — yellow hard hat, hi-vis orange vest with reflective strips, denim shirt, navy work pants, work boots, rolled blueprint, walkie-talkie | ✅ published |
| 1b | Stickman — 2D stick figure in the 3D scene (فخم ١ / Stickman 2.5D): round head with thick ink outline, dot eyes + brows + smile, line body, articulated line arms and legs, billboarded to the camera | ✅ published |
| 2 | Site worker — orange hard hat, reflective orange shirt, tool kit | planned |
| 3 | Taxi / bus driver — cap, blue shirt | planned |
| 4 | Kid — red T-shirt, backpack | planned |
| 5 | Grandma — white hair, shawl, cane | planned |
| 6 | Seagull (bird character, fits the wind/bridge film) or puppy — pick the better fit | planned |

## Page features

- Character selector, Orbit controls, **Pause animation**, **Walk / Stop walking** (legs swing, knees bend, arms counter-swing), **Reset view**, **Export GLB**, Share GLB, **Pack .zip**.
- Idle animation: breathing, head look, arm sway, blink. Stickman is a flat 2D cut-out billboarded to the camera (always faces the viewer while orbiting).
- Export downloads the selected character as a valid glTF 2.0 binary (`<key>.glb`, rest pose, named articulated parts).
- Pre-exported models live in `people/*.glb`; `people/people-pack.zip` bundles them + `manifest.json` + `README.txt`.

## Files

| Path | What |
|---|---|
| `index.html` | Built standalone page (offline, single file, ~764 KB) |
| `people.js` | Procedural builders for the characters (shared with the Node exporter) |
| `app.js` | Scene, lights, pedestal, animation loop, UI, billboard, GLB export |
| `template.html` | HTML/CSS shell used by the build |
| `build.js` | Inlines three.js + OrbitControls + GLTFExporter + people.js + app.js into `index.html` |
| `deps.js` | three r157 + OrbitControls + GLTFExporter loader (`deps/`, git-ignored) |
| `export_node.js` | Exports `people/*.glb` + `manifest.json` from the same builders in Node |
| `zip_pack.py` | Packs the GLBs + manifest into `people/people-pack.zip` |
| `scripts/ci_build.js` | Runs the whole pipeline (deps → index.html → GLBs → zip) in CI |
| `smoke_node.js` | Headless smoke test (selector, walk toggle, GLB export) |
| `people/*.glb` | Exported glTF 2.0 binaries |
| `people/people-pack.zip` | Pack download |

## Publish

GitHub Pages serves `index.html` from the `main` branch root:
https://samskatim-dev.github.io/people-pack/

## Build

```bash
node scripts/ci_build.js   # fetch deps, build index.html, export people/*.glb, pack zip
node smoke_node.js         # optional headless smoke test
```
