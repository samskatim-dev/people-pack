/* Stylized People Pack — Gulf character (extension)
   Adds "Gulf" to PeoplePack: white floor-length thobe, white sleeves, red-and-white checked
   shemagh with black agal, black beard, two dot eyes, brown shoes. Same 3D construction style
   as Stickman (smooth primitives, PBR-style solid-colour materials, named articulated parts,
   idle + walk animation). Loaded after people.js; wraps PeoplePack.create. */
(function(root){
'use strict';

function buildGulf(THREE){
  function ell(parent,mat,pos,scale,seg,name){
    const s=seg||32;
    const m=new THREE.Mesh(new THREE.SphereGeometry(1,s,Math.max(12,Math.round(s*0.75))),mat);
    m.position.set(pos[0],pos[1],pos[2]);m.scale.set(scale[0],scale[1],scale[2]);
    m.castShadow=true;m.receiveShadow=true;if(name)m.name=name;parent.add(m);return m;
  }
  function grp(parent,name,pos){
    const g=new THREE.Group();g.name=name;if(pos)g.position.set(pos[0],pos[1],pos[2]);parent.add(g);return g;
  }
  function std(color,rough,metal){
    return new THREE.MeshStandardMaterial({color:color,roughness:rough===undefined?.8:rough,metalness:metal||0});
  }
  function cyl(parent,mat,pos,rt,rb,h,opt,name){
    opt=opt||{};
    const g=new THREE.CylinderGeometry(rt,rb,h,opt.seg||28,1,!!opt.open);
    const m=new THREE.Mesh(g,mat);
    m.position.set(pos[0],pos[1],pos[2]);
    if(opt.rot)m.rotation.set(opt.rot[0],opt.rot[1],opt.rot[2]);
    if(opt.scale)m.scale.set(opt.scale[0],opt.scale[1],opt.scale[2]);
    m.castShadow=true;m.receiveShadow=true;if(name)m.name=name;parent.add(m);return m;
  }
  function torus(parent,mat,pos,r,tube,opt,name){
    opt=opt||{};
    const g=new THREE.TorusGeometry(r,tube,opt.rs||10,opt.ts||40,opt.arc||Math.PI*2);
    const m=new THREE.Mesh(g,mat);
    m.position.set(pos[0],pos[1],pos[2]);
    if(opt.rot)m.rotation.set(opt.rot[0],opt.rot[1],opt.rot[2]);
    if(opt.scale)m.scale.set(opt.scale[0],opt.scale[1],opt.scale[2]);
    m.castShadow=true;m.receiveShadow=true;if(name)m.name=name;parent.add(m);return m;
  }
  function capsule(parent,mat,pos,radius,length,opt,name){
    opt=opt||{};
    const g=new THREE.CapsuleGeometry(radius,length,opt.cs||8,opt.rs||18);
    const m=new THREE.Mesh(g,mat);
    m.position.set(pos[0],pos[1],pos[2]);
    if(opt.rot)m.rotation.set(opt.rot[0],opt.rot[1],opt.rot[2]);
    if(opt.scale)m.scale.set(opt.scale[0],opt.scale[1],opt.scale[2]);
    m.castShadow=true;m.receiveShadow=true;if(name)m.name=name;parent.add(m);return m;
  }
  function box(parent,mat,pos,size,rot,name){
    const m=new THREE.Mesh(new THREE.BoxGeometry(size[0],size[1],size[2]),mat);
    m.position.set(pos[0],pos[1],pos[2]);
    if(rot)m.rotation.set(rot[0],rot[1],rot[2]);
    m.castShadow=true;m.receiveShadow=true;if(name)m.name=name;parent.add(m);return m;
  }
  function blinkAt(eyes,time,period){
    const bp=time%period; let k=1;
    if(bp>period-.38&&bp<period-.20){ k=1-.9*Math.sin((bp-(period-.38))/.18*Math.PI); }
    eyes.forEach(function(e){ e.mesh.scale.y=Math.max(.09,k); });
  }
  function finish(cfg){
    const animated=cfg.animated||[];
    const blinks=cfg.blink||[];
    const restAnim=animated.map(function(o){ return {o:o,p:o.position.clone(),r:o.rotation.clone(),s:o.scale.clone()}; });
    const restBlink=blinks.map(function(b){ return {o:b.mesh,s:b.mesh.scale.clone()}; });
    let meshes=0, tris=0;
    cfg.root.traverse(function(o){
      if(o.isMesh){ meshes++; const g=o.geometry; if(g&&g.index) tris+=g.index.count/3; else if(g&&g.attributes&&g.attributes.position) tris+=g.attributes.position.count/3; }
    });
    let mode='idle';
    return {
      key:cfg.key, label:cfg.label, file:cfg.file||cfg.key, title:cfg.root.name, root:cfg.root,
      cam:cfg.cam, facts:cfg.facts, stats:{meshes:meshes,tris:Math.round(tris)},
      modes:cfg.modes||['idle'], billboard:!!cfg.billboard, mood:cfg.mood||null,
      setMode:function(m){ mode=(m==='walk'&&cfg.modes&&cfg.modes.indexOf('walk')>=0)?'walk':'idle'; },
      getMode:function(){ return mode; },
      applyPose:function(time){ cfg.pose(time,mode); },
      restPose:function(){ restAnim.forEach(function(x){x.o.position.copy(x.p);x.o.rotation.copy(x.r);x.o.scale.copy(x.s);}); restBlink.forEach(function(x){x.o.scale.copy(x.s);}); },
      snapshot:function(){
        return { a:restAnim.map(function(x){return {p:x.o.position.clone(),r:x.o.rotation.clone(),s:x.o.scale.clone()};}),
                 b:restBlink.map(function(x){return x.o.scale.clone();}) };
      },
      restore:function(s){
        restAnim.forEach(function(x,i){ x.o.position.copy(s.a[i].p); x.o.rotation.copy(s.a[i].r); x.o.scale.copy(s.a[i].s); });
        restBlink.forEach(function(x,i){ x.o.scale.copy(s.b[i]); });
      },
      animated:animated
    };
  }

    const cloth=std(0xf6f5ee,.78), clothShade=std(0xdedcd2,.8), clothLine=std(0xc9c8be,.82);
    const skin=std(0xe6b389,.6);
    const ink=std(0x14161b,.5), beardMat=std(0x1a1c21,.55);
    const red=std(0xcf2a2f,.62), checkWhite=std(0xfaf7f0,.66);
    const agal=std(0x15161a,.45);
    const shoe=std(0x8a5a36,.6), sole=std(0x3a2a1e,.82);

    const root=new THREE.Group(); root.name='Stylized_Gulf';
    const upper=grp(root,'UpperBody',[0,0,0]);

    // ---- thobe: long straight white robe ----
    const torso=grp(upper,'Torso',[0,0,0]);
    const thobe=grp(torso,'Thobe',[0,0,0]);
    cyl(thobe,cloth,[0,.98,0],.335,.33,1.60,{seg:48},'Thobe_Body');
    ell(thobe,cloth,[0,1.78,0],[.40,.15,.26],32,'Thobe_Shoulders');
    cyl(thobe,clothShade,[0,.195,0],.336,.336,.055,{seg:48},'Thobe_Hem');
    torus(thobe,clothShade,[0,1.79,0],.155,.034,{rot:[Math.PI/2,0,0]},'Collar');
    box(thobe,clothLine,[0,1.57,.332],[.022,.38,.02],[-.021,0,0],'Thobe_Placket');
    ell(upper,skin,[0,1.84,0],[.105,.11,.105],28,'Neck');

    // ---- head: tan sphere, two dot eyes, black beard, shemagh + agal ----
    const HEAD_Y=2.06;
    const head=grp(upper,'Head',[0,HEAD_Y,0]);
    ell(head,skin,[0,0,0],[.36,.36,.36],48,'Skull');
    const eyes=[];
    [-1,1].forEach(function(s){
      const tag=s<0?'L':'R';
      const eg=grp(head,'Eye_'+tag,[s*.115,-.02,.332]);
      ell(eg,ink,[0,0,0],[.042,.052,.022],20,'Pupil_'+tag);
      eyes.push({mesh:eg,sy:1});
    });
    const beard=grp(head,'Beard',[0,0,0]);
    ell(beard,beardMat,[0,-.165,.075],[.305,.225,.275],36,'Beard_Main');
    ell(beard,beardMat,[0,-.10,.315],[.135,.042,.035],20,'Mustache');
    ell(beard,skin,[0,-.245,.305],[.115,.075,.05],24,'Chin_Patch');

    const shemagh=grp(head,'Shemagh',[0,0,0]);
    const dome=new THREE.Mesh(new THREE.SphereGeometry(1,40,20,0,Math.PI*2,0,Math.PI/2),cloth);
    dome.position.set(0,.085,0);dome.scale.set(.388,.34,.395);dome.castShadow=true;dome.receiveShadow=true;dome.name='Shemagh_Top';shemagh.add(dome);
    ell(shemagh,cloth,[0,.075,0],[.402,.06,.408],36,'Shemagh_Rim');
    ell(shemagh,cloth,[0,-.10,-.13],[.365,.33,.27],32,'Shemagh_Back');
    torus(shemagh,agal,[0,.285,0],.278,.038,{rot:[Math.PI/2,0,0]},'Agal_Low');
    torus(shemagh,agal,[0,.365,0],.195,.034,{rot:[Math.PI/2,0,0]},'Agal_High');
    // red-and-white checked cloth hanging down both sides of the head
    [-1,1].forEach(function(s){
      const tag=s<0?'L':'R';
      const panel=grp(head,'Shemagh_Panel_'+tag,[s*.30,.06,.02]);
      panel.rotation.z=s*.20; panel.rotation.y=s*.62;
      const cols=4, rows=9, w=.09, h=.108, th=.028;
      for(let r=0;r<rows;r++){
        for(let c=0;c<cols;c++){
          const mat=((r+c)%2===0)?red:checkWhite;
          box(panel,mat,[(c-(cols-1)/2)*w, -r*h*.92-h/2, 0], [w*1.02,h*1.04,th], null, 'Check_'+tag+'_'+r+'_'+c);
        }
      }
    });

    // ---- white sleeves, wide cuffs, pale hands ----
    function buildArm(side){
      const s=side==='L'?-1:1;
      const arm=grp(upper,'Arm_'+side,[s*.42,1.58,0]);
      ell(upper,cloth,[s*.395,1.60,0],[.135,.14,.15],24,'Shoulder_'+side);
      capsule(arm,cloth,[0,-.16,0],.10,.20,{cs:8,rs:20},'UpperArm_'+side);
      const elbow=grp(arm,'Elbow_'+side,[0,-.34,0]);
      capsule(elbow,cloth,[0,-.14,0],.09,.19,{cs:8,rs:20},'Forearm_'+side);
      ell(elbow,cloth,[0,-.275,0],[.115,.04,.115],20,'Cuff_'+side);
      ell(elbow,skin,[0,-.335,0],[.085,.09,.085],22,'Hand_'+side);
      return {arm:arm,elbow:elbow};
    }
    const armL=buildArm('L'), armR=buildArm('R');

    // ---- legs hidden under the thobe, brown shoes peeking beneath the hem ----
    function buildLeg(side){
      const s=side==='L'?-1:1;
      const legG=grp(root,'Leg_'+side,[s*.16,.62,0]);
      capsule(legG,cloth,[0,-.13,0],.095,.16,{cs:6,rs:16},'Thigh_'+side);
      const knee=grp(legG,'Knee_'+side,[0,-.32,0]);
      capsule(knee,cloth,[0,-.06,0],.085,.05,{cs:6,rs:16},'Shin_'+side);
      ell(knee,shoe,[0,-.245,.15],[.095,.065,.185],24,'Shoe_'+side);
      ell(knee,sole,[0,-.287,.15],[.10,.022,.19],20,'Sole_'+side);
      return {leg:legG,knee:knee};
    }
    const legL=buildLeg('L'), legR=buildLeg('R');

    armL.arm.rotation.z=-.22; armL.elbow.rotation.z=.10;
    armR.arm.rotation.z=.22;  armR.elbow.rotation.z=-.10;

    function pose(time,mode){
      const walking = mode==='walk';
      const w = time*5.0;
      if(walking){
        const sw=Math.sin(w), cw=Math.cos(w);
        legL.leg.rotation.x=-sw*.50; legR.leg.rotation.x= sw*.50;
        legL.knee.rotation.x=Math.pow(Math.max(0,cw),1.2)*.80;
        legR.knee.rotation.x=Math.pow(Math.max(0,-cw),1.2)*.80;
        upper.position.y=Math.sin(w*2)*.028;
        upper.rotation.x=.03;
        upper.rotation.z=Math.sin(w)*.02;
        thobe.rotation.z=Math.sin(w)*.035;
        head.rotation.z=Math.sin(w)*.02 - sw*.03;
        head.rotation.y=0;
        armL.arm.rotation.x= sw*.42;
        armR.arm.rotation.x=-sw*.42;
        armL.elbow.rotation.z=.10+Math.max(0,sw)*.10;
        armR.elbow.rotation.z=-.10-Math.max(0,sw)*.10;
        blinkAt(eyes,time,3.5);
      }else{
        const br=Math.sin(time*1.6);
        legL.leg.rotation.x=0; legR.leg.rotation.x=0;
        legL.knee.rotation.x=0; legR.knee.rotation.x=0;
        upper.position.y=br*.014;
        upper.rotation.x=0;
        upper.rotation.z=Math.sin(time*.9)*.012;
        thobe.rotation.z=0;
        head.rotation.y=Math.sin(time*.8)*.06;
        head.rotation.z=Math.sin(time*1.7)*.02;
        armL.arm.rotation.x=br*.04;
        armR.arm.rotation.x=-br*.04;
        armL.arm.rotation.z=-.22+br*.02;
        armR.arm.rotation.z= .22-br*.02;
        blinkAt(eyes,time,3.5);
      }
    }



  return finish({
    key:'gulf', label:'Gulf', file:'gulf', root:root, pose:pose, blink:eyes,
    cam:{pos:[3.9,2.7,5.6],target:[0,1.32,0]},
    facts:'Gulf man · white floor-length thobe · white sleeves · red-and-white checked shemagh with black agal · black beard · two dot eyes · brown shoes',
    modes:['idle','walk'], billboard:false,
    animated:[upper,head,thobe,eyes[0].mesh,eyes[1].mesh,armL.arm,armL.elbow,armR.arm,armR.elbow,legL.leg,legL.knee,legR.leg,legR.knee]
  });
}

function install(){
  if(!root.PeoplePack||root.PeoplePack.__gulf) return;
  const origCreate=root.PeoplePack.create;
  root.PeoplePack.create=function(THREE){
    const pack=origCreate(THREE);
    if(pack.order.indexOf('gulf')>=0) return pack;
    const origBuild=pack.build, origMeta=pack.meta;
    pack.order=pack.order.concat(['gulf']);
    pack.build=function(key){ return key==='gulf'?buildGulf(THREE):origBuild(key); };
    pack.meta=function(){
      const list=origMeta(), g=buildGulf(THREE);
      list.push({key:'gulf',label:g.label,file:g.file,title:g.title,facts:g.facts,stats:g.stats,cam:g.cam,modes:g.modes});
      return list;
    };
    return pack;
  };
  root.PeoplePack.__gulf=true;
}

install();
root.GulfBuilder={build:buildGulf};
})(typeof window!=='undefined'?window:globalThis);
