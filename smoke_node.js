// Headless smoke test of the built single-file app logic (stubs DOM + WebGL renderer).
const fs = require('fs');
const path = require('path');
const root = __dirname;
const deps = require(path.join(root, 'deps.js'));

function El(tag){ return {
  tagName:tag, style:{}, dataset:{}, textContent:'', className:'', children:[],
  classList:{ _s:new Set(), add(c){this._s.add(c);}, remove(c){this._s.delete(c);}, toggle(c,on){on?this._s.add(c):this._s.delete(c);}, contains(c){return this._s.has(c);} },
  setAttribute(){}, addEventListener(){}, appendChild(c){this.children.push(c);}, click(){this._clicked=true;},
  remove(){}, getBoundingClientRect(){return {left:0,top:0,width:1400,height:800};}
};}
global.window = global;
global.self = global;
global.navigator = { userAgent:'node', canShare:()=>false };
global.location = { hash:'', search:'', pathname:'/' };
global.history = { replaceState(){} };
const els = {};
['#stage','#status','#facts','#animate','#walk','#reset','#export','#share','#characters','#title','#hint'].forEach(function(sel){ els[sel]=El('div'); });
els['#stage'].clientWidth=1400; els['#stage'].clientHeight=800;
global.document = {
  querySelector:function(sel){ return els[sel]||El('div'); },
  createElement:function(tag){ return El(tag); },
  body:{ appendChild(){} }
};
window.addEventListener=function(){};
let rafCb=null;
global.requestAnimationFrame=function(cb){ rafCb=cb; return 1; };
global.URL={ createObjectURL:()=> 'blob:test', revokeObjectURL(){} };
global.FileReader = class {
  readAsArrayBuffer(blob){ blob.arrayBuffer().then(b=>{ this.result=b; this.onloadend&&this.onloadend(); this.onload&&this.onload({target:this}); }); }
  readAsDataURL(blob){ blob.arrayBuffer().then(b=>{ this.result='data:'+blob.type+';base64,'+Buffer.from(b).toString('base64'); this.onloadend&&this.onloadend(); this.onload&&this.onload({target:this}); }); }
};
global.THREE = require(deps.depPath('three'));
THREE.WebGLRenderer = class {
  constructor(){ this.domElement={ style:{}, addEventListener(){}, removeEventListener(){}, setPointerCapture(){}, releasePointerCapture(){}, ownerDocument:{addEventListener(){},removeEventListener(){}}, getBoundingClientRect(){return {left:0,top:0,width:1400,height:800,right:1400,bottom:800};}, clientWidth:1400, clientHeight:800 }; this.shadowMap={}; }
  setPixelRatio(){} setSize(){} render(){ this.frames=(this.frames||0)+1; }
};
(0, eval)(deps.adaptOrbit(deps.readDep('orbit')));
(0, eval)(deps.adaptGltf(deps.readDep('gltf')));
new Function(fs.readFileSync(path.join(root,'people.js'),'utf8'))();
new Function(fs.readFileSync(path.join(root,'gulf.js'),'utf8'))();
new Function(fs.readFileSync(path.join(root,'app.js'),'utf8'))();

(async function(){
  for(let i=0;i<3;i++){ const cb=rafCb; rafCb=null; if(cb) cb(performance.now()+i*16); }
  console.log('ready:', window.__pack.ready, 'keys:', window.__pack.keys.join(','));
  for(const k of window.__pack.keys){
    window.__pack.select(k);
    const st=window.__pack.state();
    console.log(k.padEnd(9), 'current:', st.current, 'meshes:', st.meshes, 'tris:', st.tris, 'mode:', st.mode);
    window.__pack.setWalk(true);
    for(let i=0;i<3;i++){ const cb=rafCb; rafCb=null; if(cb) cb(performance.now()+i*16); }
    console.log('  walk state:', JSON.stringify(window.__pack.state()));
    window.__pack.setWalk(false);
    const r=await window.__pack.exportCurrent();
    console.log('  export:', r.ok? (r.file+' '+Math.round(r.size/1024)+'KB') : ('FAIL '+r.error));
    if(!r.ok) process.exit(1);
  }
  console.log('frames rendered ok; nav buttons:', els['#characters'].children.length);
  console.log('SMOKE OK');
})().catch(e=>{ console.error('SMOKE FAIL', e); process.exit(1); });
