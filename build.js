#!/usr/bin/env node
// Builds the single standalone offline index.html for "3D People Pack — Stylized Series".
// Inlines three r157 (UMD min) + OrbitControls + GLTFExporter + people.js + gulf.js + app.js.
const fs = require('fs');
const path = require('path');
const deps = require('./deps');
const root = __dirname;

(async () => {
  await deps.ensureDeps();
  const three = deps.readDep('three');
  const orbit = deps.adaptOrbit(deps.readDep('orbit'));
  const gltf = deps.adaptGltf(deps.readDep('gltf'));
  const people = fs.readFileSync(path.join(root, 'people.js'), 'utf8');
  const gulf = fs.readFileSync(path.join(root, 'gulf.js'), 'utf8');
  const app = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  const template = fs.readFileSync(path.join(root, 'template.html'), 'utf8');
  const parts = { '/*__THREE__*/': three, '/*__ORBIT__*/': orbit, '/*__GLTF__*/': gltf, '/*__ANIMALS__*/': people, '/*__GULF__*/': gulf, '/*__APP__*/': app };
  let html = template;
  for (const key of Object.keys(parts)) {
    html = html.replace(key, () => parts[key].replace(/<\/script>/gi, '<\\/script>'));
  }
  const outFile = path.join(root, 'index.html');
  fs.writeFileSync(outFile, html);
  console.log('built ' + outFile + ' (' + Math.round(html.length / 1024) + ' KB)');
})().catch(e => { console.error(e); process.exit(1); });
