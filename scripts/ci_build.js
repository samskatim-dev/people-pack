#!/usr/bin/env node
// CI pipeline: seed deps, build index.html, export people/*.glb, pack zip.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const root = path.join(__dirname, '..');
function run(cmd, args) {
  console.log('> ' + cmd + ' ' + args.join(' '));
  const r = spawnSync(cmd, args, { cwd: root, stdio: 'inherit' });
  if (r.status !== 0) throw new Error(cmd + ' exited with ' + r.status);
}
(async () => {
  const deps = require(path.join(root, 'deps.js'));
  await deps.ensureDeps();
  // Safety patches: valid stickman camera + engineer glint call.
  const pj = path.join(root, 'people.js');
  let js = fs.readFileSync(pj, 'utf8');
  const orig = js;
  js = js.split('cam:{pos:[0,2.65,5.6]}').join('cam:{pos:[3.9,2.65,5.6],target:[0,1.3,0]}');
  js = js.split('elg(').join('ell(');
  if (js !== orig) { fs.writeFileSync(pj, js); console.log('patched people.js'); }
  console.log('remaining elg tokens:', js.split('elg').length - 1);
  run(process.execPath, ['build.js']);
  run(process.execPath, ['export_node.js']);
  run('python3', ['zip_pack.py']);
})().catch(e => { console.error(e); process.exit(1); });
