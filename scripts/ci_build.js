#!/usr/bin/env node
// CI pipeline: seed deps, build index.html, export people/*.glb, pack zip.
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
  run(process.execPath, ['build.js']);
  run(process.execPath, ['export_node.js']);
  run('python3', ['zip_pack.py']);
})().catch(e => { console.error(e); process.exit(1); });
