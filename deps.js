// Shared dependency loader: three r157 (UMD) + OrbitControls + GLTFExporter (r150 modules, adapted to global THREE).
// Looks in ./deps first (seeded locally), otherwise downloads the same CDN files pet3d used.
const fs = require('fs');
const path = require('path');
const root = __dirname;
const depsDir = path.join(root, 'deps');
const FILES = {
  three: { name: 'three.min.js', url: 'https://cdn.jsdelivr.net/npm/three@0.157.0/build/three.min.js' },
  orbit: { name: 'OrbitControls.js', url: 'https://cdn.jsdelivr.net/npm/three@0.150.1/examples/jsm/controls/OrbitControls.js' },
  gltf: { name: 'GLTFExporter.js', url: 'https://cdn.jsdelivr.net/npm/three@0.150.1/examples/jsm/exporters/GLTFExporter.js' }
};

async function ensureDeps() {
  fs.mkdirSync(depsDir, { recursive: true });
  for (const key of Object.keys(FILES)) {
    const f = FILES[key], file = path.join(depsDir, f.name);
    if (fs.existsSync(file) && fs.statSync(file).size > 1000) continue;
    const res = await fetch(f.url, { redirect: 'follow' });
    if (!res.ok) throw new Error('fetch ' + f.url + ' -> HTTP ' + res.status);
    const text = await res.text();
    if (!text || text.length < 1000) throw new Error('empty download ' + f.url);
    fs.writeFileSync(file, text);
    console.log('fetched ' + f.name + ' (' + Math.round(text.length / 1024) + ' KB)');
  }
}

function depPath(key) { return path.join(depsDir, FILES[key].name); }
function readDep(key) { return fs.readFileSync(depPath(key), 'utf8'); }

function adaptModule(src, names, exportsLine) {
  let out = src.replace(/^import\s*\{[\s\S]*?\}\s*from\s*'three';/m, 'const {' + names.join(',') + '}=THREE;');
  out = out.replace(/export\s*\{[^}]*\};/, exportsLine);
  return '(function(){\n' + out + '\n})();';
}
function adaptOrbit(src) {
  return adaptModule(src, ['EventDispatcher', 'MOUSE', 'Quaternion', 'Spherical', 'TOUCH', 'Vector2', 'Vector3'],
    'window.OrbitControls=OrbitControls;window.MapControls=MapControls;');
}
function adaptGltf(src) {
  return adaptModule(src, ['BufferAttribute', 'ClampToEdgeWrapping', 'Color', 'DoubleSide', 'InterpolateDiscrete', 'InterpolateLinear', 'LinearEncoding', 'LinearFilter', 'LinearMipmapLinearFilter', 'LinearMipmapNearestFilter', 'MathUtils', 'Matrix4', 'MirroredRepeatWrapping', 'NearestFilter', 'NearestMipmapLinearFilter', 'NearestMipmapNearestFilter', 'PropertyBinding', 'RGBAFormat', 'RepeatWrapping', 'Scene', 'Source', 'sRGBEncoding', 'Vector3'],
    'window.GLTFExporter=GLTFExporter;');
}

module.exports = { ensureDeps, depPath, readDep, adaptOrbit, adaptGltf, depsDir };
