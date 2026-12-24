# 3D People Pack — Stylized Series

Standalone offline single-file WebGL preview (three.js r157, inlined) with **procedural 3D characters** built in code — no external models, textures or network.

Same construction style as the Stylized Animal Pack: every character is assembled from smooth procedural parts — body, head, eyes, eyebrows, mouth, helmet/clothes, articulated arms and legs — with PBR-style solid-colour materials (color / roughness / metalness), no textures.

**Characters in the pack (6 planned + Stickman bonus + The Guy + Gulf, published one by one for approval):**

| # | Character | Status |
|---|---|---|
| 1 | Engineer — yellow hard hat, hi-vis orange vest with reflective strips, denim shirt, navy work pants, work boots, rolled blueprint, walkie-talkie | ✅ published |
| 1b | Stickman — 3D body in the engineer's gear (فخم ١ / Stickman 2.5D): big round white head with thick black outline, two dot eyes, yellow hard hat, hi-vis orange vest with reflective strips, denim shirt, navy work pants, work boots | ✅ published |
| 1c | Gulf — white floor-length thobe, white sleeves, red-and-white checked shemagh with black agal, black beard, two dot eyes, brown shoes | ✅ published |
| 2 | The Guy (LAHUA) — premium Roblox-style: layered black hair, full black beard, light-grey LAHUA hoodie with drawstrings & kangaroo pocket, dark jeans, black/white sneakers; dark studio lighting | ✅ published |
| 3 | Site worker — orange hard hat, reflective orange shirt, tool kit | planned |
| 4 | Taxi / bus driver — cap, blue shirt | planned |
| 5 | Kid — red T-shirt, backpack | planned |
| 6 | Grandma — white hair, shawl, cane | planned |
| 7 | Seagull (bird character, fits the wind/bridge film) or puppy — pick the better fit | planned |

## Page features

- Character selector, Orbit controls, **Pause animation**, **Walk / Stop walking** (legs swing, knees bend, arms counter-swing), **Reset view**, **Export GLB**, Share GLB, **Pack .zip**.
- Idle animation: breathing, head look, arm sway, blink.
- Export downloads the selected character as a valid glTF 2.0 binary (`<key>.glb`, rest pose, named articulated parts).
- Pre-exported models live in `people/*.glb`; `people/people-pack.zip` bundles them + `manifest.json` + `README.txt`.

## Files

| Path | What |
|---|---|
| `index.html` | Built standalone page (offline, single file, ~760 KB) |
| `people.js` | Procedural builders for the characters (shared with the Node exporter) |
| `gulf.js` | Gulf character builder (extends PeoplePack after people.js) |
| `app.js` | Scene, lights, pedestal, animation loop, UI, GLB export |
| `template.html` | HTML/CSS shell used by the build |
| `build.js` | Inlines three.js + OrbitControls + GLTFExporter + people.js + gulf.js + app.js into `index.html` |
| `deps.js` | three r157 + OrbitControls + GLTFExporter loader (`deps/`, git-ignored) |
| `export_node.js` | Exports `people/*.glb` + `manifest.json` from the same builders in Node |
| `zip_pack.py` | Packs the GLBs + manifest into `people/people-pack.zip` |
| `scripts/ci_build.js` | Runs the whole pipeline (deps → index.html → GLBs → zip) in CI |
| `smoke_node.js` | Headless smoke test (selector, walk toggle, GLB export) |
| `screenshots/` | 1920×1080 preview captures + cover |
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
