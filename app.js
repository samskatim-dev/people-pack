/* 3D People Pack — Stylized Series (procedural, offline, standalone page) */
(function(){
'use strict';
const GROUND=.10;
const stage=document.querySelector('#stage'), statusEl=document.querySelector('#status'), factsEl=document.querySelector('#facts');
const btnAnimate=document.querySelector('#animate'), btnWalk=document.querySelector('#walk'), btnReset=document.querySelector('#reset'), btnExport=document.querySelector('#export'), btnShare=document.querySelector('#share');
const navEl=document.querySelector('#characters');
const titleEl=document.querySelector('#title');

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x111827);
scene.fog=new THREE.Fog(0x111827,12,26);
const camera=new THREE.PerspectiveCamera(35,1,.1,100);
const TARGET=new THREE.Vector3(0,1.32,0);
camera.position.set(4.1,2.75,5.85);
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});}
catch(e){statusEl.textContent='WebGL is not available in this browser';document.querySelector('#hint').style.display='none';return;}
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
if('outputColorSpace' in renderer) renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.15;
stage.appendChild(renderer.domElement);
const controls=new OrbitControls(camera,renderer.domElement);
controls.target.copy(TARGET);
controls.enableDamping=true;
controls.dampingFactor=.07;
controls.minDistance=2.8;
controls.maxDistance=14;
controls.maxPolarAngle=Math.PI*.49;
controls.update();
// lights
const hemi=new THREE.HemisphereLight(0xdceaff,0x66513c,1.9);scene.add(hemi);
const key=new THREE.DirectionalLight(0xffe4bf,3.2);key.position.set(4,7,5);key.castShadow=true;
key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-6;key.shadow.camera.right=6;key.shadow.camera.top=6;key.shadow.camera.bottom=-6;key.shadow.bias=-0.0005;scene.add(key);
const rim=new THREE.DirectionalLight(0x8db8ff,2.0);rim.position.set(-5,4,-4);scene.add(rim);
const fill=new THREE.PointLight(0xffc77d,30,14);fill.position.set(0,3,4);scene.add(fill);
// per-character lighting mood (defaults = the pack's standard bright studio)
const MOOD_BASE={bg:0x111827,hemi:1.9,keyColor:0xffe4bf,key:3.2,keyPos:[4,7,5],rimColor:0x8db8ff,rim:2.0,rimPos:[-5,4,-4],fillColor:0xffc77d,fill:30,exposure:1.15};
function applyMood(m){
  const c=m||MOOD_BASE;
  scene.background=new THREE.Color(c.bg);scene.fog=new THREE.Fog(c.bg,12,26);
  hemi.intensity=c.hemi;
  key.color.setHex(c.keyColor);key.intensity=c.key;key.position.set(c.keyPos[0],c.keyPos[1],c.keyPos[2]);
  rim.color.setHex(c.rimColor);rim.intensity=c.rim;rim.position.set(c.rimPos[0],c.rimPos[1],c.rimPos[2]);
  fill.color.setHex(c.fillColor);fill.intensity=c.fill;
  renderer.toneMappingExposure=c.exposure;
}
// floor & pedestal
const floorMat=new THREE.MeshStandardMaterial({color:0x202b3e,roughness:.85});
const floor=new THREE.Mesh(new THREE.CircleGeometry(10,80),floorMat);floor.rotation.x=-Math.PI/2;floor.position.y=-.12;floor.receiveShadow=true;scene.add(floor);
const grid=new THREE.GridHelper(20,40,0x41516b,0x29364b);grid.position.y=-.115;scene.add(grid);
const pedestal=new THREE.Mesh(new THREE.CylinderGeometry(1.55,1.7,.16,64),new THREE.MeshStandardMaterial({color:0x293a55,metalness:.25,roughness:.55}));
pedestal.position.y=.02;pedestal.castShadow=true;pedestal.receiveShadow=true;scene.add(pedestal);
const trimMat=new THREE.MeshStandardMaterial({color:0xf4c85a,metalness:.75,roughness:.25});
const trim=new THREE.Mesh(new THREE.TorusGeometry(1.59,.018,10,96),trimMat);trim.rotation.x=Math.PI/2;trim.position.y=.11;scene.add(trim);

// ---------------- PACK ----------------
const pack=PeoplePack.create(THREE);
const order=pack.order;
const cache={};
let currentKey=null, current=null, running=true, walkMode=false, t=0, exporting=false;
const clock=new THREE.Clock();
const navButtons={};

function buildButton(key,label){
  const b=document.createElement('button');
  b.type='button';b.textContent=label;b.dataset.key=key;b.setAttribute('aria-pressed','false');
  b.addEventListener('click',function(){ selectCharacter(key); });
  navEl.appendChild(b);navButtons[key]=b;
}
const metaList=pack.meta();
const labelOf={}; metaList.forEach(function(m){labelOf[m.key]=m.label;});
order.forEach(function(k){ buildButton(k,labelOf[k]||k); });

function getInstance(key){
  if(!cache[key]){
    const inst=pack.build(key);
    inst.root.position.set(0,GROUND,0);
    cache[key]=inst;
  }
  return cache[key];
}
function setWalk(on){
  walkMode=!!on;
  if(current) current.setMode(walkMode?'walk':'idle');
  btnWalk.textContent=walkMode?'Stop walking':'Walk';
  btnWalk.setAttribute('aria-pressed',String(walkMode));
  try{ if(history.replaceState) history.replaceState(null,'',(location.pathname||'')+(walkMode?'?walk#':'#')+currentKey); }catch(e){}
}
function selectCharacter(key){
  if(order.indexOf(key)<0) return;
  if(current) scene.remove(current.root);
  current=getInstance(key); currentKey=key;
  current.root.position.set(0,GROUND,0);
  current.root.quaternion.identity();
  scene.add(current.root);
  applyMood(current.mood||null);
  camera.position.set(current.cam.pos[0],current.cam.pos[1],current.cam.pos[2]);
  controls.target.set(current.cam.target[0],current.cam.target[1],current.cam.target[2]);
  controls.update();
  t=0; walkMode=false;
  current.setMode('idle');
  btnWalk.textContent='Walk'; btnWalk.setAttribute('aria-pressed','false');
  btnWalk.style.display=(current.modes&&current.modes.indexOf('walk')>=0)?'inline-block':'none';
  current.restPose();
  current.applyPose(0);
  order.forEach(function(k){
    const b=navButtons[k]; if(!b)return;
    const on=k===key; b.classList.toggle('active',on); b.setAttribute('aria-pressed',String(on));
  });
  titleEl.textContent='3D PEOPLE PACK · '+current.label.toUpperCase();
  factsEl.textContent=current.facts+' · '+current.stats.meshes+' parts';
  setStatus(current.label+' · '+current.stats.meshes+' parts · '+current.stats.tris.toLocaleString('en-US')+' tris · GLB ready');
  if(!running){running=true;btnAnimate.textContent='Pause animation';btnAnimate.setAttribute('aria-pressed','false');}
  try{ if(history.replaceState) history.replaceState(null,'','#'+key); }catch(e){}
  window.__current=key;
}

// ---------------- ANIMATION LOOP ----------------
function applyLoop(){
  requestAnimationFrame(applyLoop);
  const dt=Math.min(clock.getDelta(),.05);
  if(running) t+=dt;
  if(current && !exporting){ current.applyPose(t); if(current.billboard) current.root.quaternion.copy(camera.quaternion); }
  controls.update();
  renderer.render(scene,camera);
}

// ---------------- UI ----------------
function setStatus(txt){statusEl.textContent=txt;}
btnAnimate.addEventListener('click',function(){
  running=!running;
  btnAnimate.textContent=running?'Pause animation':'Play animation';
  btnAnimate.setAttribute('aria-pressed',String(!running));
});
btnWalk.addEventListener('click',function(){ setWalk(!walkMode); t=0; });
btnReset.addEventListener('click',function(){
  if(!current)return;
  camera.position.set(current.cam.pos[0],current.cam.pos[1],current.cam.pos[2]);
  controls.target.set(current.cam.target[0],current.cam.target[1],current.cam.target[2]);
  controls.update();
  t=0; setWalk(false); current.restPose(); current.applyPose(0);
  if(!running){running=true;btnAnimate.textContent='Pause animation';btnAnimate.setAttribute('aria-pressed','false');}
});
window.addEventListener('keydown',function(e){
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  const i=order.indexOf(currentKey); if(i<0)return;
  const n=(i+(e.key==='ArrowRight'?1:order.length-1))%order.length;
  selectCharacter(order[n]);
});

// ---------------- GLB EXPORT ----------------
let shareFile=null;
function downloadBlob(blob,filename){
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;a.download=filename;a.rel='noopener';a.style.display='none';
  document.body.appendChild(a);a.click();
  setTimeout(function(){a.remove();URL.revokeObjectURL(url);},4000);
}
function exportCurrent(doDownload){
  return new Promise(function(resolve){
    if(!current){resolve({ok:false,error:'No character selected'});return;}
    if(typeof GLTFExporter!=='function'){setStatus('Exporter unavailable');resolve({ok:false,error:'no exporter'});return;}
    const inst=current;
    if(doDownload){setStatus('Exporting '+inst.label+' GLB…');btnExport.disabled=true;}
    const wasRunning=running, wasExporting=exporting, wasMode=inst.getMode();
    running=false;exporting=true;
    const snap=inst.snapshot();
    inst.setMode('idle');
    inst.restPose();
    if(inst.billboard) inst.root.quaternion.identity();
    inst.root.position.set(0,0,0);
    inst.root.updateMatrixWorld(true);
    const done=function(){
      exporting=wasExporting;running=wasRunning;btnExport.disabled=false;
      inst.root.position.set(0,GROUND,0);
      inst.setMode(wasMode);
      inst.restore(snap);
    };
    try{
      const exporter=new GLTFExporter();
      exporter.parse(inst.root,function(result){
        try{
          done();
          const dv=new DataView(result);
          const magic=String.fromCharCode(dv.getUint8(0),dv.getUint8(1),dv.getUint8(2),dv.getUint8(3));
          const version=dv.getUint32(4,true);
          const total=dv.getUint32(8,true);
          if(magic!=='glTF'||version!==2||total!==result.byteLength){setStatus('GLB check failed');resolve({ok:false,error:'bad header'});return;}
          const blob=new Blob([result],{type:'model/gltf-binary'});
          const filename=inst.file+'.glb';
          window.__lastGlb={key:inst.key,file:filename,size:blob.size,bytes:result.byteLength,magic:magic,version:version};
          if(doDownload){
            downloadBlob(blob,filename);
            try{
              shareFile=new File([blob],filename,{type:'model/gltf-binary'});
              if(navigator.canShare&&navigator.canShare({files:[shareFile]})){btnShare.style.display='inline-block';}
            }catch(e){shareFile=null;}
            setStatus(inst.label+' exported · '+Math.round(blob.size/1024)+' KB · valid glTF 2.0');
          }
          resolve({ok:true,key:inst.key,file:filename,size:blob.size});
        }catch(err){done();setStatus('Export failed: '+err.message);resolve({ok:false,error:err.message});}
      },function(err){
        done();
        setStatus('Export failed — '+(err&&err.message?err.message:'unknown error'));
        resolve({ok:false,error:err&&err.message?err.message:'unknown'});
      },{binary:true,onlyVisible:true});
    }catch(err){done();setStatus('Export failed — '+err.message);resolve({ok:false,error:err.message});}
  });
}
btnExport.addEventListener('click',function(){ exportCurrent(true); });
btnShare.addEventListener('click',function(){
  if(!shareFile||!navigator.share)return;
  navigator.share({files:[shareFile],title:'Stylized People Pack',text:'3D character (GLB)'}).catch(function(){});
});

// ---------------- RESIZE / BOOT ----------------
function resize(){
  const w=stage.clientWidth||window.innerWidth, h=stage.clientHeight||window.innerHeight;
  camera.aspect=w/h;camera.updateProjectionMatrix();
  renderer.setSize(w,h,false);
  renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';
}
window.addEventListener('resize',resize);
if('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
resize();

// expose for automated checks
window.__pack={ready:false,keys:order.slice(),select:selectCharacter,setWalk:setWalk,
  exportCurrent:function(){return exportCurrent(false);},
  state:function(){return {current:currentKey,running:running,walk:walkMode,mode:current?current.getMode():null,billboard:!!(current&&current.billboard),glb:window.__lastGlb||null,meshes:current?current.stats.meshes:0,tris:current?current.stats.tris:0};}};

let startKey=location.hash.replace('#','').replace(/^.*#/,'');
if(order.indexOf(startKey)<0) startKey=order[0];
selectCharacter(startKey);
if(/[?&]walk/.test(location.search||'')) setWalk(true);
current.applyPose(0);
applyLoop();
window.__pack.ready=true;
})();
