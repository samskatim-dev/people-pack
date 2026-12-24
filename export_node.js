#!/usr/bin/env node
// Exports people/*.glb + people/manifest.json from the same procedural builders the web page uses.
const fs = require('fs');
const path = require('path');
const deps = require('./deps');
const root = __dirname;
const outDir = path.join(root, 'people');

global.window = global;
global.self = global;
if (typeof global.FileReader === 'undefined') {
  global.FileReader = class {
    readAsArrayBuffer(blob) { blob.arrayBuffer().then(b => { this.result = b; this.onloadend && this.onloadend(); this.onload && this.onload({ target: this }); }); }
    readAsDataURL(blob) { blob.arrayBuffer().then(b => { this.result = 'data:' + blob.type + ';base64,' + Buffer.from(b).toString('base64'); this.onloadend && this.onloadend(); this.onload && this.onload({ target: this }); }); }
  };
}

function exportOne(inst) {
  return new Promise((resolve, reject) => {
    inst.setMode('idle');
    inst.restPose();
    inst.root.position.set(0, 0, 0);
    inst.root.updateMatrixWorld(true);
    const exp = new global.GLTFExporter();
    exp.parse(inst.root, (buf) => {
      try {
        const dv = new DataView(buf);
        const magic = String.fromCharCode(dv.getUint8(0), dv.getUint8(1), dv.getUint8(2), dv.getUint8(3));
        const ver = dv.getUint32(4, true);
        const total = dv.getUint32(8, true);
        if (magic !== 'glTF' || ver !== 2 || total !== buf.byteLength) throw new Error('bad GLB header');
        const jsonLen = dv.getUint32(12, true);
        const json = JSON.parse(Buffer.from(buf, 20, jsonLen).toString('utf8'));
        resolve({ buf: Buffer.from(buf), json, bytes: buf.byteLength });
      } catch (e) { reject(e); }
    }, (err) => reject(err || new Error('export failed')), { binary: true, onlyVisible: true });
  });
}

module.exports = async function exportAll() {
  await deps.ensureDeps();
  const T = require(deps.depPath('three'));
  global.THREE = T;
  // eslint-disable-next-line no-eval
  (0, eval)(deps.adaptGltf(deps.readDep('gltf')));
  require(path.join(root, 'people.js'));
  require(path.join(root, 'gulf.js'));
  const pack = global.PeoplePack.create(T);
  fs.mkdirSync(outDir, { recursive: true });
  const manifest = { name: 'Stylized People Pack', generator: 'procedural three.js builders (offline)', units: 'meters (characters stand on y=0, face +Z)', characters: [] };
  for (const key of pack.order) {
    const inst = pack.build(key);
    const box = new T.Box3().setFromObject(inst.root);
    const bb = { min: box.min.toArray().map(v => +v.toFixed(3)), max: box.max.toArray().map(v => +v.toFixed(3)) };
    const { buf, json, bytes } = await exportOne(inst);
    const file = inst.file + '.glb';
    fs.writeFileSync(path.join(outDir, file), buf);
    const nodeNames = (json.nodes || []).map(n => n.name).filter(Boolean);
    manifest.characters.push({
      key, label: inst.label, file, title: inst.title, bytes,
      meshes: (json.meshes || []).length, materials: (json.materials || []).length,
      nodes: (json.nodes || []).length, accessors: (json.accessors || []).length,
      parts: inst.stats.meshes, triangles: inst.stats.tris,
      modes: inst.modes,
      bbox: bb, camera: inst.cam, facts: inst.facts,
      nodeNames_sample: nodeNames.slice(0, 18)
    });
    console.log(key.padEnd(9), file.padEnd(14), String(Math.round(bytes / 1024)).padStart(4) + ' KB',
      'meshes', (json.meshes || []).length, 'mats', (json.materials || []).length, 'nodes', (json.nodes || []).length,
      'height', bb.max[1]);
  }
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  console.log('wrote people/manifest.json');
  return manifest;
};

if (require.main === module) {
  module.exports().catch(e => { console.error('EXPORT ERROR', e); process.exit(1); });
}
