/* Stylized People Pack — procedural characters (three.js, offline, no assets)
   Same construction style as the Stylized Animal Pack: smooth primitives, PBR-style solid-colour
   materials (no textures), named articulated parts, idle + walk animation. */
(function(root){
'use strict';

function createPack(THREE){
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
  function rod(parent,mat,a,b,r,opt,name){
    opt=opt||{};
    const A=new THREE.Vector3(a[0],a[1],a[2]), B=new THREE.Vector3(b[0],b[1],b[2]);
    const dir=new THREE.Vector3().subVectors(B,A);
    const len=dir.length();
    let g;
    if(opt.caps===false){ g=new THREE.CylinderGeometry(r,r,len,opt.seg||10,1,false); }
    else { g=new THREE.CapsuleGeometry(r,Math.max(0.0001,len-2*r),opt.cs||5,opt.seg||12); }
    const m=new THREE.Mesh(g,mat);
    m.position.copy(A).addScaledVector(dir,.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.clone().normalize());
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
      modes:cfg.modes||['idle'],
      billboard:!!cfg.billboard,
      mood:cfg.mood||null,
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

  // ============================================================ ENGINEER
  // Yellow hard hat · hi-vis orange vest with reflective strips · denim shirt · navy work pants
  // · brown work boots · rolled blue blueprint in the left hand · walkie-talkie on the vest.
  function buildEngineer(){
    const skin=std(0xf2c29d,.58), skinShade=std(0xe5ab84,.6), blush=std(0xf0b698,.68),
          hair=std(0x3a2a1d,.55), eyeWhite=std(0xffffff,.22), iris=std(0x4a2d16,.16),
          pupil=std(0x140d08,.1), glint=std(0xffffff,.06),
          mouthMat=std(0x7a392c,.5), lipMat=std(0xd99d78,.6),
          helmetY=std(0xf7c31e,.34,.06), helmetDark=std(0xdfa60d,.42,.06), helmetHi=std(0xffd44a,.3,.08),
          vest=std(0xff7d1e,.52), vestSeam=std(0xe26a11,.58),
          strip=std(0xeef2f7,.28,.35),
          shirt=std(0x4f83b8,.72), shirtDark=std(0x3f6da0,.74),
          pants=std(0x2f4a73,.76), pantsDark=std(0x28405f,.76),
          belt=std(0x2b221a,.5), buckle=std(0xdcb54e,.25,.8),
          boot=std(0x6d4a30,.55), bootToe=std(0x88613f,.5), sole=std(0x2a241f,.82), lace=std(0xe9e2cf,.62),
          blue=std(0x2f6fd0,.62), paper=std(0xeef4fb,.62), band=std(0xffffff,.5),
          radio=std(0x2e343e,.45,.2), radioDark=std(0x1c222a,.4,.15), radioBtn=std(0xff8a2a,.45);

    const root=new THREE.Group(); root.name='Stylized_Engineer';
    const upper=grp(root,'UpperBody',[0,0,0]);

    // ---- torso ----
    const torso=grp(upper,'Torso',[0,0,0]);
    ell(torso,pants,[0,.96,0],[.325,.18,.245],32,'Hips');
    ell(torso,shirt,[0,1.33,0],[.385,.35,.255],48,'Shirt_Body');
    ell(torso,shirt,[0,1.53,0],[.40,.13,.235],32,'Shirt_Shoulders');
    ell(torso,shirt,[0,1.545,.145],[.115,.10,.10],24,'Shirt_V_Neck');
    torus(torso,shirtDark,[0,1.565,.01],.155,.042,{rot:[Math.PI/2,0,0],scale:[1,1,1]},'Shirt_Collar');
    // hi-vis vest
    ell(torso,vest,[0,1.30,0],[.425,.30,.29],48,'Safety_Vest');
    ell(torso,vestSeam,[0,1.075,.185],[.16,.085,.085],20,'Vest_Hem_Front');
    // reflective tape: two wrap bands + vertical strips front/back
    torus(torso,strip,[0,1.20,0],.34,.03,{rot:[Math.PI/2,0,0],scale:[1.19,.82,1]},'Reflective_Band_Low');
    torus(torso,strip,[0,1.40,0],.34,.03,{rot:[Math.PI/2,0,0],scale:[1.15,.79,1]},'Reflective_Band_High');
    [-1,1].forEach(function(s){
      const tag=s<0?'L':'R';
      ell(torso,strip,[s*.175,1.30,.205],[.05,.205,.075],24,'Reflective_Strip_Front_'+tag);
      ell(torso,strip,[s*.175,1.30,-.205],[.05,.205,.075],24,'Reflective_Strip_Back_'+tag);
      ell(torso,strip,[s*.34,1.455,0],[.04,.05,.11],20,'Reflective_Strip_Shoulder_'+tag);
    });
    // belt + buckle
    torus(torso,belt,[0,1.025,0],.30,.034,{rot:[Math.PI/2,0,0],scale:[1.03,.78,1]},'Belt');
    ell(torso,buckle,[0,1.025,.247],[.058,.046,.022],20,'Belt_Buckle');
    // walkie-talkie on the vest
    const radioG=grp(torso,'Walkie_Talkie',[.285,1.43,.19]);
    ell(radioG,radio,[0,0,0],[.046,.088,.038],20,'Radio_Body');
    cyl(radioG,radioDark,[.016,.125,.004],.01,.012,.13,{seg:10},'Radio_Antenna');
    ell(radioG,radioBtn,[-.005,.045,.038],[.02,.02,.012],14,'Radio_Button');
    ell(upper,skin,[0,1.70,0],[.12,.13,.125],28,'Neck');

    // ---- head ----
    const head=grp(upper,'Head',[0,1.985,.015]);
    ell(head,skin,[0,0,0],[.415,.425,.395],48,'Skull');
    ell(head,skin,[0,-.15,.085],[.315,.245,.29],40,'Jaw');
    [-1,1].forEach(function(s){
      const tag=s<0?'L':'R';
      ell(head,skin,[s*.42,-.035,-.015],[.078,.12,.068],24,'Ear_'+tag);
      ell(head,skinShade,[s*.445,-.032,.012],[.038,.068,.028],16,'Ear_Inner_'+tag);
      ell(head,blush,[s*.255,-.075,.288],[.075,.05,.03],20,'Cheek_'+tag);
    });
    ell(head,hair,[0,-.02,-.115],[.43,.27,.365],40,'Hair_Back');
    ell(head,skinShade,[0,-.055,.40],[.058,.062,.068],24,'Nose');
    // eyes (groups so a blink squashes the whole eye)
    const eyes=[];
    [-1,1].forEach(function(s){
      const tag=s<0?'L':'R';
      const eg=grp(head,'Eye_'+tag,[s*.16,.025,.335]);
      ell(eg,eyeWhite,[0,0,0],[.098,.112,.065],28,'Sclera_'+tag);
      ell(eg,iris,[0,-.005,.045],[.064,.08,.036],22,'Iris_'+tag);
      ell(eg,pupil,[0,-.005,.068],[.035,.045,.02],16,'Pupil_'+tag);
      ell(eg,glint,[.022,.035,.083],[.018,.022,.012],12,'Glint_'+tag);
      eyes.push({mesh:eg,sy:1});
      // eyebrow
      const brow=ell(head,hair,[s*.165,.175,.352],[.10,.03,.04],20,'Brow_'+tag);
      brow.rotation.set(0,s*.30,s*.10);
    });
    // simple smile (partial torus) + lower lip
    const mouth=torus(head,mouthMat,[0,-.175,.372],.105,.02,{rot:[0,0,-Math.PI*.889],scale:[1,.9,.55],rs:8,ts:28,arc:Math.PI*.78},'Mouth_Smile');
    ell(head,lipMat,[0,-.282,.335],[.075,.018,.032],16,'Lower_Lip');

    // ---- hard hat ----
    const helmet=grp(head,'Helmet',[0,.195,0]);
    const dome=new THREE.Mesh(new THREE.SphereGeometry(1,40,20,0,Math.PI*2,0,Math.PI/2),helmetY);
    dome.position.set(0,.075,0);dome.scale.set(.455,.36,.475);dome.castShadow=true;dome.receiveShadow=true;dome.name='Helmet_Dome';helmet.add(dome);
    cyl(helmet,helmetY,[0,.075,.015],1,1,.055,{seg:48,scale:[.50,1,.53]},'Helmet_Brim');
    ell(helmet,helmetY,[0,.06,.47],[.255,.033,.135],28,'Helmet_Visor');
    capsule(helmet,helmetHi,[0,.43,0],.05,.30,{rot:[Math.PI/2,0,0],rs:16},'Helmet_Ridge');
    cyl(helmet,paper,[0,.25,.425],.06,.06,.016,{rot:[Math.PI/2,0,0],seg:24},'Helmet_Badge');
    cyl(helmet,blue,[0,.25,.437],.028,.028,.014,{rot:[Math.PI/2,0,0],seg:18},'Helmet_Badge_Dot');

    // ---- arms ----
    function buildArm(side){
      const s=side==='L'?-1:1;
      const arm=grp(upper,'Arm_'+side,[s*.475,1.50,0]);
      ell(upper,shirt,[s*.395,1.50,0],[.15,.145,.16],24,'Shoulder_'+side);
      ell(arm,shirt,[0,-.165,0],[.115,.215,.128],28,'UpperArm_'+side);
      ell(arm,shirtDark,[0,-.345,0],[.12,.05,.133],20,'Sleeve_Cuff_'+side);
      const elbow=grp(arm,'Elbow_'+side,[0,-.37,0]);
      ell(elbow,skin,[0,-.145,0],[.088,.185,.095],24,'Forearm_'+side);
      const hand=grp(elbow,'Hand_'+side,[0,-.305,0]);
      ell(hand,skin,[0,-.045,.005],[.102,.095,.112],24,'Palm_'+side);
      ell(hand,skin,[0,-.125,.012],[.094,.062,.102],20,'Fingers_'+side);
      const thumb=ell(hand,skin,[0,-.03,.092],[.038,.065,.042],16,'Thumb_'+side);
      thumb.rotation.x=.35;
      return {arm:arm,elbow:elbow,hand:hand};
    }
    const armL=buildArm('L'), armR=buildArm('R');

    // rolled blueprint held in the left hand
    const bp=grp(armL.hand,'Blueprint',[0,-.075,.012]);
    bp.rotation.set(0,.64,0);
    cyl(bp,blue,[0,0,0],.062,.062,.68,{rot:[0,0,Math.PI/2],seg:24},'Blueprint_Roll');
    cyl(bp,paper,[0,0,0],.026,.026,.71,{rot:[0,0,Math.PI/2],seg:18},'Blueprint_Core');
    cyl(bp,paper,[-.336,0,0],.065,.065,.014,{rot:[0,0,Math.PI/2],seg:24},'Blueprint_End_L');
    cyl(bp,paper,[.336,0,0],.065,.065,.014,{rot:[0,0,Math.PI/2],seg:24},'Blueprint_End_R');
    torus(bp,band,[0,0,0],.064,.015,{rot:[0,Math.PI/2,0],rs:8,ts:28},'Blueprint_Band');

    // ---- legs ----
    function buildLeg(side){
      const s=side==='L'?-1:1;
      const legG=grp(root,'Leg_'+side,[s*.215,1.00,0]);
      ell(legG,pants,[0,-.21,0],[.155,.275,.17],32,'Thigh_'+side);
      if(side==='R'){
        ell(legG,pantsDark,[s*.125,-.235,.01],[.04,.10,.085],18,'Cargo_Pocket_'+side);
      }
      const knee=grp(legG,'Knee_'+side,[0,-.42,0]);
      ell(knee,pants,[0,-.19,0],[.138,.19,.148],28,'Shin_'+side);
      ell(knee,pantsDark,[0,-.335,0],[.148,.04,.155],20,'Pant_Cuff_'+side);
      ell(knee,boot,[0,-.345,.005],[.155,.12,.175],28,'Boot_Shaft_'+side);
      ell(knee,boot,[0,-.455,.09],[.16,.105,.26],28,'Boot_'+side);
      ell(knee,bootToe,[0,-.475,.275],[.15,.085,.12],22,'Boot_Toe_'+side);
      ell(knee,sole,[0,-.545,.10],[.17,.035,.285],24,'Boot_Sole_'+side);
      ell(knee,lace,[0,-.365,.155],[.105,.017,.024],14,'Lace_1_'+side);
      ell(knee,lace,[0,-.383,.205],[.10,.017,.024],14,'Lace_2_'+side);
      return {leg:legG,knee:knee};
    }
    const legL=buildLeg('L'), legR=buildLeg('R');

    // ---- base (rest) pose ----
    armL.arm.rotation.set(-.36,0,.10); armL.elbow.rotation.x=-1.28;
    armR.arm.rotation.set(.03,0,-.12); armR.elbow.rotation.x=-.18;

    const BASE={
      armLx:-.36, armLz:.10, elbLx:-1.28,
      armRx:.03,  armRz:-.12, elbRx:-.18
    };

    function pose(time,mode){
      const walking = mode==='walk';
      const w = time*5.0;
      if(walking){
        const sw=Math.sin(w), cw=Math.cos(w);
        legL.leg.rotation.x=-sw*.52; legL.leg.rotation.z=0;
        legR.leg.rotation.x= sw*.52; legR.leg.rotation.z=0;
        legL.knee.rotation.x=Math.pow(Math.max(0,cw),1.2)*.85;
        legR.knee.rotation.x=Math.pow(Math.max(0,-cw),1.2)*.85;
        upper.position.y=Math.sin(w*2)*.022;
        upper.rotation.x=.035;
        upper.rotation.y=-sw*.05;
        upper.rotation.z=Math.sin(w)*.015;
        head.rotation.y=Math.sin(w*.5)*.05 - sw*.03;
        head.rotation.x=-.015+Math.sin(w*2)*.015;
        head.rotation.z=Math.sin(w)*.012;
        armL.arm.rotation.x=BASE.armLx+sw*.13;
        armL.arm.rotation.z=BASE.armLz+Math.sin(w)*.02;
        armL.elbow.rotation.x=BASE.elbLx-Math.max(0,-sw)*.08;
        armR.arm.rotation.x=BASE.armRx-sw*.36;
        armR.arm.rotation.z=BASE.armRz;
        armR.elbow.rotation.x=BASE.elbRx-Math.max(0,sw)*.38;
        blinkAt(eyes,time,4.1);
      }else{
        const br=Math.sin(time*1.5);
        legL.leg.rotation.x=0; legR.leg.rotation.x=0;
        legL.knee.rotation.x=0; legR.knee.rotation.x=0;
        upper.position.y=br*.012;
        upper.rotation.x=Math.sin(time*1.2)*.006;
        upper.rotation.y=Math.sin(time*.55)*.02;
        upper.rotation.z=Math.sin(time*.9)*.012;
        head.rotation.y=Math.sin(time*1.05)*.10;
        head.rotation.x=Math.sin(time*1.4)*.022;
        head.rotation.z=Math.sin(time*1.8)*.018;
        armL.arm.rotation.x=BASE.armLx+Math.sin(time*1.5+.4)*.016;
        armL.arm.rotation.z=BASE.armLz;
        armL.elbow.rotation.x=BASE.elbLx+Math.sin(time*1.5+.4)*.012;
        armR.arm.rotation.x=BASE.armRx+br*.03;
        armR.arm.rotation.z=BASE.armRz+Math.sin(time*1.5+.9)*.01;
        armR.elbow.rotation.x=BASE.elbRx+Math.sin(time*1.5+.6)*.025;
        blinkAt(eyes,time,4.1);
      }
    }

    return finish({
      key:'engineer', label:'Engineer', file:'engineer', root:root, pose:pose, blink:eyes,
      cam:{pos:[4.1,2.75,5.85],target:[0,1.32,0]},
      facts:'Site engineer · yellow hard hat · hi-vis orange vest with reflective strips · denim shirt · navy work pants · work boots · rolled blueprint · walkie-talkie',
      modes:['idle','walk'],
      animated:[upper,head,eyes[0].mesh,eyes[1].mesh,armL.arm,armL.elbow,armR.arm,armR.elbow,legL.leg,legL.knee,legR.leg,legR.knee]
    });
  }


  // ============================================================ STICKMAN (3D body, engineer gear)
  // "فخم ١" / Stickman 2.5D: a real 3D body with width — big round white head with a thick black
  // outline, two dot eyes, chunky capsule limbs — wearing the engineer's outfit: yellow hard hat,
  // hi-vis orange vest with reflective strips, denim shirt, navy work pants, work boots.
  function buildStickman(){
    const faceMat=std(0xfbf7ee,.55);
    const ink=std(0x17191e,.55);
    const skin=std(0xf2c29d,.58),
          helmetY=std(0xf7c31e,.34,.06), helmetHi=std(0xffd44a,.3,.08),
          vest=std(0xff7d1e,.52), vestSeam=std(0xe26a11,.58),
          strip=std(0xeef2f7,.28,.35),
          shirt=std(0x4f83b8,.72), shirtDark=std(0x3f6da0,.74),
          pants=std(0x2f4a73,.76), pantsDark=std(0x28405f,.76),
          boot=std(0x6d4a30,.55), bootToe=std(0x88613f,.5), sole=std(0x2a241f,.82);

    const root=new THREE.Group(); root.name='Stylized_Stickman';
    const upper=grp(root,'UpperBody',[0,0,0]);

    // ---- torso: chunky 3D body in denim shirt + hi-vis vest ----
    const torso=grp(upper,'Torso',[0,0,0]);
    ell(torso,pants,[0,.98,0],[.30,.17,.22],32,'Hips');
    ell(torso,shirt,[0,1.30,0],[.36,.31,.24],48,'Shirt_Body');
    ell(torso,shirt,[0,1.49,0],[.38,.13,.22],32,'Shirt_Shoulders');
    ell(torso,vest,[0,1.28,0],[.395,.27,.265],48,'Safety_Vest');
    ell(torso,vestSeam,[0,1.08,.17],[.15,.08,.08],20,'Vest_Hem_Front');
    torus(torso,strip,[0,1.19,0],.315,.028,{rot:[Math.PI/2,0,0],scale:[1.19,.82,1]},'Reflective_Band_Low');
    torus(torso,strip,[0,1.37,0],.315,.028,{rot:[Math.PI/2,0,0],scale:[1.15,.79,1]},'Reflective_Band_High');
    [-1,1].forEach(function(s){
      const tag=s<0?'L':'R';
      ell(torso,strip,[s*.16,1.28,.19],[.05,.19,.07],24,'Reflective_Strip_Front_'+tag);
      ell(torso,strip,[s*.16,1.28,-.19],[.05,.19,.07],24,'Reflective_Strip_Back_'+tag);
      ell(torso,strip,[s*.315,1.40,0],[.04,.05,.10],20,'Reflective_Strip_Shoulder_'+tag);
    });
    ell(upper,skin,[0,1.66,0],[.11,.12,.115],28,'Neck');

    // ---- head: big round white sphere, thick black outline, two dot eyes, yellow hard hat ----
    const HEAD_Y=2.01, HEAD_R=.38;
    const head=grp(upper,'Head',[0,HEAD_Y,0]);
    // 2.5D head: black ball with a white face plate pushed forward — reads as a white circle with a thick black outline
    ell(head,ink,[0,0,0],[HEAD_R,HEAD_R,HEAD_R],48,'Head_Outline');
    ell(head,faceMat,[0,0,.10],[.315,.315,.315],48,'Skull');
    ell(head,ink,[0,-.10,.40],[.042,.05,.032],20,'Nose');
    const eyes=[];
    [-1,1].forEach(function(s){
      const tag=s<0?'L':'R';
      const eg=grp(head,'Eye_'+tag,[s*.115,.03,.385]);
      ell(eg,ink,[0,0,0],[.052,.06,.026],22,'Pupil_'+tag);
      eyes.push({mesh:eg,sy:1});
    });
    // yellow hard hat
    const helmet=grp(head,'Helmet',[0,.21,0]);
    const dome=new THREE.Mesh(new THREE.SphereGeometry(1,40,20,0,Math.PI*2,0,Math.PI/2),helmetY);
    dome.position.set(0,.06,0);dome.scale.set(.42,.33,.43);dome.castShadow=true;dome.receiveShadow=true;dome.name='Helmet_Dome';helmet.add(dome);
    cyl(helmet,helmetY,[0,.06,.012],1,1,.05,{seg:48,scale:[.46,1,.48]},'Helmet_Brim');
    ell(helmet,helmetY,[0,.05,.425],[.235,.03,.12],28,'Helmet_Visor');
    capsule(helmet,helmetHi,[0,.39,0],.045,.28,{rot:[Math.PI/2,0,0],rs:16},'Helmet_Ridge');

    // ---- chunky 3D arms (denim sleeves, skin hands) ----
    function buildArm(side){
      const s=side==='L'?-1:1;
      const arm=grp(upper,'Arm_'+side,[s*.43,1.46,0]);
      ell(upper,shirt,[s*.36,1.46,0],[.14,.135,.15],24,'Shoulder_'+side);
      capsule(arm,shirt,[0,-.14,0],.085,.17,{cs:8,rs:20},'UpperArm_'+side);
      const elbow=grp(arm,'Elbow_'+side,[0,-.30,0]);
      capsule(elbow,shirt,[0,-.11,0],.075,.15,{cs:8,rs:20},'Forearm_'+side);
      ell(elbow,skin,[0,-.245,0],[.09,.095,.095],22,'Hand_'+side);
      return {arm:arm,elbow:elbow};
    }
    const armL=buildArm('L'), armR=buildArm('R');

    // ---- chunky 3D legs (navy work pants, brown work boots) ----
    function buildLeg(side){
      const s=side==='L'?-1:1;
      const legG=grp(root,'Leg_'+side,[s*.18,1.00,0]);
      capsule(legG,pants,[0,-.21,0],.115,.30,{cs:8,rs:20},'Thigh_'+side);
      const knee=grp(legG,'Knee_'+side,[0,-.42,0]);
      capsule(knee,pants,[0,-.19,0],.10,.28,{cs:8,rs:20},'Shin_'+side);
      ell(knee,pantsDark,[0,-.30,0],[.125,.04,.135],20,'Pant_Cuff_'+side);
      ell(knee,boot,[0,-.32,.005],[.118,.11,.135],24,'Boot_Shaft_'+side);
      ell(knee,boot,[0,-.43,.075],[.125,.09,.205],24,'Boot_'+side);
      ell(knee,bootToe,[0,-.45,.225],[.115,.075,.105],20,'Boot_Toe_'+side);
      ell(knee,sole,[0,-.52,.09],[.135,.03,.235],20,'Boot_Sole_'+side);
      return {leg:legG,knee:knee};
    }
    const legL=buildLeg('L'), legR=buildLeg('R');

    // base (rest) pose: arms hang slightly out
    armL.arm.rotation.z=-.30; armL.elbow.rotation.z=.14;
    armR.arm.rotation.z=.30;  armR.elbow.rotation.z=-.14;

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
        head.rotation.z=Math.sin(w)*.02 - sw*.03;
        armL.arm.rotation.x= sw*.42;
        armR.arm.rotation.x=-sw*.42;
        armL.elbow.rotation.z=.14+Math.max(0,sw)*.10;
        armR.elbow.rotation.z=-.14-Math.max(0,sw)*.10;
        blinkAt(eyes,time,3.5);
      }else{
        const br=Math.sin(time*1.6);
        legL.leg.rotation.x=0; legR.leg.rotation.x=0;
        legL.knee.rotation.x=0; legR.knee.rotation.x=0;
        upper.position.y=br*.014;
        upper.rotation.z=Math.sin(time*.9)*.012;
        head.rotation.y=Math.sin(time*.8)*.06;
        head.rotation.z=Math.sin(time*1.7)*.02;
        armL.arm.rotation.x=br*.04;
        armR.arm.rotation.x=-br*.04;
        armL.arm.rotation.z=-.30+br*.02;
        armR.arm.rotation.z= .30-br*.02;
        blinkAt(eyes,time,3.5);
      }
    }

    return finish({
      key:'stickman', label:'Stickman', file:'stickman', root:root, pose:pose, blink:eyes,
      cam:{pos:[3.9,2.65,5.6],target:[0,1.3,0]},
      facts:'Stickman in engineer gear · big round white head with black outline · two dot eyes · yellow hard hat · hi-vis orange vest with reflective strips · denim shirt · navy work pants · work boots',
      modes:['idle','walk'], billboard:false,
      animated:[upper,head,eyes[0].mesh,eyes[1].mesh,armL.arm,armL.elbow,armR.arm,armR.elbow,legL.leg,legL.knee,legR.leg,legR.knee]
    });
  }


  // ============================================================ THE GUY (premium Roblox-style)
  // Young man: black layered hair, full black beard, light-grey LAHUA hoodie (drawstrings, kangaroo
  // pocket, ribbed hem & cuffs), dark jeans with pockets & stitching, black/white sneakers.
  // Cartoon proportions: big head, chunky torso, simplified hands.
  function buildGuy(){
    const skin=std(0xe9b48d,.55), skinShade=std(0xd89d75,.6), skinDark=std(0xc2885f,.62), blushM=std(0xdfa887,.62),
          hair=std(0x191411,.52), hairMid=std(0x231b16,.5), hairHi=std(0x46382c,.46),
          beard=std(0x1a1512,.62), beardHi=std(0x2c221c,.6),
          browM=std(0x15100d,.6),
          eyeWhite=std(0xf8f6f2,.22), iris=std(0x3a2314,.16), pupil=std(0x0c0805,.1), glint=std(0xffffff,.05),
          lip=std(0xc57e69,.55), mouthM=std(0x5a3228,.55),
          hoodie=std(0xc6cad1,.88), hoodieShade=std(0xa9aeb7,.9), hoodieHi=std(0xdadde2,.86), hoodieSeam=std(0x979da7,.9),
          navy=std(0x1b2947,.8),
          denim=std(0x1c2433,.86), denimHi=std(0x27324a,.84), denimDark=std(0x131a26,.88), stitch=std(0x3c4a66,.8),
          shoe=std(0x17191d,.48,.05), shoeHi=std(0x24272d,.46,.05), white=std(0xf0f0ec,.42), sole=std(0xe6e6e2,.6), lace=std(0xf5f5f2,.55);

    const root=new THREE.Group(); root.name='Stylized_TheGuy';
    const upper=grp(root,'UpperBody',[0,0,0]);

    // ---- torso: jeans hips + hoodie ----
    const torso=grp(upper,'Torso',[0,0,0]);
    ell(torso,denim,[0,.94,0],[.34,.20,.25],40,'Jeans_Hips');
    // jeans pocket seams + fly on the hips
    rod(torso,stitch,[0,.985,.248],[0,.865,.26],.006,{caps:false,seg:8},'Jeans_Fly_Seam');
    [-1,1].forEach(function(s){
      const tag=s<0?'L':'R';
      rod(torso,stitch,[s*.255,.955,.178],[s*.165,.865,.242],.006,{caps:false,seg:8},'Jeans_Pocket_Seam_'+tag);
      rod(torso,stitch,[s*.325,.92,.02],[s*.33,.80,.02],.006,{caps:false,seg:8},'Jeans_Side_Seam_'+tag);
    });
    ell(torso,hoodie,[0,1.30,0],[.47,.34,.30],48,'Hoodie_Body');
    ell(torso,hoodie,[0,1.48,0],[.485,.17,.29],40,'Hoodie_Shoulders');
    ell(torso,hoodie,[0,1.14,0],[.435,.20,.29],40,'Hoodie_Belly');
    // ribbed hem
    torus(torso,hoodieShade,[0,1.045,0],.31,.048,{rot:[Math.PI/2,0,0],scale:[1.36,.85,1.05],rs:10,ts:56},'Hoodie_Hem_Rib');
    // kangaroo pocket + seams
    ell(torso,hoodieHi,[0,1.10,.255],[.30,.13,.085],36,'Hoodie_Pocket');
    [-1,1].forEach(function(s){
      const tag=s<0?'L':'R';
      rod(torso,hoodieSeam,[s*.25,1.19,.29],[s*.19,1.05,.335],.011,{caps:false,seg:8},'Hoodie_Pocket_Seam_'+tag);
    });
    // hood: thick rolled collar + hood resting behind the neck
    ell(torso,hoodieShade,[0,1.56,-.20],[.30,.14,.115],36,'Hood_Back');
    torus(torso,hoodieShade,[0,1.60,-.015],.20,.07,{rot:[Math.PI/2,0,0],scale:[1.12,.95,1.22],rs:12,ts:48},'Hood_Collar');
    [-1,1].forEach(function(s){
      const tag=s<0?'L':'R';
      ell(torso,hoodie,[s*.125,1.585,.20],[.105,.08,.085],24,'Hood_Front_Fold_'+tag);
      ell(torso,hoodieHi,[s*.05,1.62,.19],[.05,.05,.05],16,'Hood_Front_Edge_'+tag);
    });
    // drawstrings with knotted tips
    [-1,1].forEach(function(s){
      const tag=s<0?'L':'R';
      rod(torso,hoodieHi,[s*.072,1.575,.235],[s*.105,1.30,.305],.013,{seg:10},'Drawstring_'+tag);
      ell(torso,hoodieShade,[s*.106,1.278,.308],[.02,.03,.02],12,'Drawstring_Tip_'+tag);
    });

    // ---- chest print: LAHUA in arched block letters + navy pill bar ----
    const print=grp(torso,'Chest_Print',[0,0,0]);
    function chestZ(x,y){
      const u=Math.max(0,1-Math.pow(x/.47,2)-Math.pow((y-1.32)/.34,2));
      return .30*Math.sqrt(Math.max(.06,u));
    }
    const PW=.11, PH=.168, PR=.021, PRAD=1.0, PRINT_BASE=1.295;
    const PL=['L','A','H','U','A'];
    const totalW=PL.length*PW+(PL.length-1)*.028;
    const span=2*Math.asin(totalW/(2*PRAD));
    const yArc=PRINT_BASE-PRAD;
    const STROKES={
      L:[[[0,PH],[0,.015]],[[0,.015],[PW*.88,.015]]],
      A:[[[0,0],[PW*.5,PH]],[[PW*.5,PH],[PW,0]],[[PW*.24,PH*.36],[PW*.76,PH*.36]]],
      H:[[[0,0],[0,PH]],[[PW,0],[PW,PH]],[[0,PH*.5],[PW,PH*.5]]],
      U:[[[0,PH],[0,PH*.24]],[[PW,PH],[PW,PH*.24]],[[0,PH*.24],[PW*.27,0]],[[PW*.27,0],[PW*.73,0]],[[PW*.73,0],[PW,PH*.24]]]
    };
    PL.forEach(function(ch,i){
      const th=-span/2+(i+.5)*span/PL.length;
      const c=Math.cos(th), s=Math.sin(th);
      function P3(u,v){
        const lx=u-PW/2, ly=v;
        const px=PRAD*s+lx*c+ly*s;
        const py=yArc+PRAD*c-lx*s+ly*c;
        return [px,py,chestZ(px,py)+.006];
      }
      (STROKES[ch]||[]).forEach(function(st,k){
        rod(print,navy,P3(st[0][0],st[0][1]),P3(st[1][0],st[1][1]),PR,{seg:10,cs:5},'Print_'+ch+'_'+(i+1)+'_'+k);
      });
    });
    ell(print,navy,[0,1.202,.305],[.086,.036,.022],22,'Print_Bar');

    ell(upper,skin,[0,1.70,0],[.135,.14,.135],28,'Neck');

    // ---- head ----
    const head=grp(upper,'Head',[0,1.995,.015]);
    head.scale.setScalar(1.05);
    ell(head,skin,[0,0,0],[.40,.41,.385],48,'Skull');
    ell(head,skin,[0,-.13,.07],[.325,.25,.30],40,'Jaw');
    [-1,1].forEach(function(s){
      const tag=s<0?'L':'R';
      ell(head,skin,[s*.405,-.025,-.01],[.078,.105,.068],24,'Ear_'+tag);
      ell(head,skinShade,[s*.433,-.02,.016],[.038,.066,.028],16,'Ear_Inner_'+tag);
      ell(head,blushM,[s*.235,-.095,.302],[.055,.034,.022],16,'Cheek_'+tag);
    });
    // nose
    ell(head,skin,[0,-.03,.375],[.046,.064,.058],24,'Nose_Bridge');
    ell(head,skin,[0,-.078,.408],[.043,.036,.04],20,'Nose_Tip');
    ell(head,skinShade,[0,-.096,.414],[.024,.014,.016],12,'Nostril_Shade');

    // eyes (groups so a blink squashes the whole eye)
    const eyes=[];
    [-1,1].forEach(function(s){
      const tag=s<0?'L':'R';
      const eg=grp(head,'Eye_'+tag,[s*.155,.035,.328]);
      ell(eg,eyeWhite,[0,0,0],[.092,.096,.062],28,'Sclera_'+tag);
      ell(eg,iris,[0,-.008,.04],[.06,.072,.036],24,'Iris_'+tag);
      ell(eg,pupil,[0,-.008,.062],[.034,.042,.022],18,'Pupil_'+tag);
      ell(eg,glint,[.021,.022,.078],[.017,.019,.012],12,'Glint_'+tag);
      ell(eg,glint,[-.015,-.028,.076],[.008,.009,.008],10,'Glint_Small_'+tag);
      eyes.push({mesh:eg,sy:1});
      // thick dark eyebrows
      const brow=ell(head,browM,[s*.165,.2,.332],[.112,.036,.052],22,'Brow_'+tag);
      brow.rotation.set(0,s*.16,s*.13);
    });
    // friendly closed-mouth smile
    torus(head,mouthM,[0,-.15,.372],.088,.015,{rot:[0,0,-Math.PI*.889],scale:[1,.85,.55],rs:8,ts:28,arc:Math.PI*.78},'Mouth_Smile');
    ell(head,lip,[0,-.202,.362],[.058,.015,.026],16,'Lower_Lip');

    // full black beard (short boxed shape hugging the jaw)
    const beardG=grp(head,'Beard',[0,0,0]);
    ell(beardG,beard,[0,-.318,.18],[.166,.112,.158],32,'Beard_Chin');
    ell(beardG,beard,[0,-.285,.02],[.275,.11,.20],32,'Beard_Jaw_Wrap');
    [-1,1].forEach(function(s){
      const tag=s<0?'L':'R';
      ell(beardG,beard,[s*.232,-.215,.085],[.085,.125,.155],28,'Beard_Jaw_Side_'+tag);
      ell(beardG,beard,[s*.29,-.16,.115],[.05,.09,.13],24,'Beard_Cheek_'+tag);
      ell(beardG,hair,[s*.365,.03,.06],[.04,.095,.075],24,'Sideburn_'+tag);
      const mst=ell(beardG,beard,[s*.066,-.09,.36],[.072,.026,.04],20,'Mustache_'+tag);
      mst.rotation.z=-s*.18;
    });
    ell(beardG,beard,[0,-.255,.352],[.062,.045,.03],18,'Beard_Under_Lip');
    ell(beardG,beardHi,[-.07,-.345,.30],[.04,.05,.03],14,'Beard_Tuft_L');
    ell(beardG,beardHi,[.07,-.345,.30],[.04,.05,.03],14,'Beard_Tuft_R');

    // layered black hair with a swept quiff and lighter highlight strands
    const hairG=grp(head,'Hair',[0,0,0]);
    ell(hairG,hair,[0,.29,-.06],[.405,.17,.375],44,'Hair_Cap');
    ell(hairG,hair,[0,.05,-.17],[.365,.30,.235],36,'Hair_Back');
    ell(hairG,hair,[0,-.15,-.14],[.28,.12,.16],28,'Hair_Nape');
    [-1,1].forEach(function(s){
      const tag=s<0?'L':'R';
      ell(hairG,hair,[s*.368,.23,-.08],[.055,.115,.19],26,'Hair_Side_'+tag);
    });
    ell(hairG,hair,[0,.43,-.02],[.33,.12,.30],36,'Hair_Crown');
    const lk0=ell(hairG,hair,[-.02,.48,.08],[.30,.12,.20],30,'Hair_Quiff_Base');
    const lk1=ell(hairG,hair,[.14,.48,.23],[.15,.08,.10],26,'Hair_Lock_R'); lk1.rotation.z=.08;
    const lk2=ell(hairG,hair,[-.08,.50,.25],[.18,.085,.10],26,'Hair_Lock_C'); lk2.rotation.z=.35;
    const lk3=ell(hairG,hair,[-.27,.44,.24],[.12,.07,.09],24,'Hair_Lock_Tip'); lk3.rotation.z=.85;
    const lk4=ell(hairG,hair,[.03,.56,.04],[.20,.06,.14],26,'Hair_Crest'); lk4.rotation.z=.20;
    const lk5=ell(hairG,hair,[-.17,.37,.295],[.10,.05,.06],22,'Hair_Fringe_L'); lk5.rotation.z=.72;
    const h1=ell(hairG,hairHi,[.0,.53,.16],[.13,.024,.05],18,'Hair_Highlight_1'); h1.rotation.z=.24;
    const h2=ell(hairG,hairHi,[-.16,.49,.22],[.09,.022,.04],16,'Hair_Highlight_2'); h2.rotation.z=.5;
    const h3=ell(hairG,hairHi,[.17,.48,.19],[.08,.022,.04],16,'Hair_Highlight_3'); h3.rotation.z=.05;

    // ---- arms (hoodie sleeves, ribbed cuffs, simplified skin hands) ----
    function buildArm(side){
      const s=side==='L'?-1:1;
      const arm=grp(upper,'Arm_'+side,[s*.47,1.46,0]);
      ell(upper,hoodie,[s*.43,1.45,0],[.125,.15,.15],26,'Shoulder_'+side);
      ell(arm,hoodie,[0,-.155,0],[.13,.20,.145],28,'UpperArm_'+side);
      const elbow=grp(arm,'Elbow_'+side,[0,-.325,0]);
      ell(elbow,hoodie,[0,-.105,0],[.115,.17,.13],26,'Forearm_'+side);
      torus(elbow,hoodieShade,[0,-.275,0],.088,.032,{rot:[Math.PI/2,0,0],rs:10,ts:32},'Sleeve_Cuff_'+side);
      const hand=grp(elbow,'Hand_'+side,[0,-.315,0]);
      ell(hand,skin,[0,-.045,.005],[.11,.10,.12],26,'Palm_'+side);
      ell(hand,skin,[0,-.135,.02],[.104,.072,.125],24,'Fingers_'+side);
      const th=ell(hand,skin,[-s*.095,-.03,.065],[.042,.072,.05],18,'Thumb_'+side);
      th.rotation.z=s*.35;
      return {arm:arm,elbow:elbow,hand:hand};
    }
    const armL=buildArm('L'), armR=buildArm('R');

    // ---- legs (dark jeans with seams, black/white sneakers) ----
    function buildLeg(side){
      const s=side==='L'?-1:1;
      const legG=grp(root,'Leg_'+side,[s*.205,.87,0]);
      ell(legG,denim,[0,-.185,0],[.172,.235,.188],34,'Thigh_'+side);
      rod(legG,stitch,[s*.165,-.02,.015],[s*.148,-.33,.015],.006,{caps:false,seg:8},'Jeans_Thigh_Seam_'+side);
      const knee=grp(legG,'Knee_'+side,[0,-.37,0]);
      ell(knee,denim,[0,-.155,0],[.152,.175,.162],30,'Shin_'+side);
      ell(knee,denimDark,[0,-.285,0],[.16,.042,.17],22,'Jeans_Cuff_'+side);
      rod(knee,stitch,[s*.148,-.04,.02],[s*.143,-.26,.02],.006,{caps:false,seg:8},'Jeans_Shin_Seam_'+side);
      const shoeG=grp(knee,'Shoe_'+side,[0,-.325,0]);
      ell(shoeG,shoe,[0,-.052,.06],[.16,.105,.245],30,'Sneaker_Upper_'+side);
      ell(shoeG,white,[0,-.075,.235],[.15,.088,.115],26,'Sneaker_Toe_Cap_'+side);
      ell(shoeG,sole,[0,-.124,.078],[.178,.052,.285],30,'Sneaker_Sole_'+side);
      ell(shoeG,white,[0,-.038,-.15],[.092,.064,.032],18,'Sneaker_Heel_Tab_'+side);
      ell(shoeG,shoe,[0,.008,.12],[.078,.052,.108],20,'Sneaker_Tongue_'+side);
      rod(shoeG,lace,[-.08,.026,.105],[.08,.026,.105],.012,{caps:false,seg:8},'Sneaker_Lace_1_'+side);
      rod(shoeG,lace,[-.08,.002,.15],[.08,.002,.15],.012,{caps:false,seg:8},'Sneaker_Lace_2_'+side);
      rod(shoeG,lace,[-.078,-.024,.195],[.078,-.024,.195],.012,{caps:false,seg:8},'Sneaker_Lace_3_'+side);
      return {leg:legG,knee:knee,shoe:shoeG};
    }
    const legL=buildLeg('L'), legR=buildLeg('R');

    // ---- base (rest) pose: relaxed stance, arms slightly out ----
    armL.arm.rotation.set(-.04,0,-.20); armL.elbow.rotation.x=-.22;
    armR.arm.rotation.set(-.04,0,.20);  armR.elbow.rotation.x=-.22;

    function pose(time,mode){
      const walking=mode==='walk';
      const w=time*4.8;
      if(walking){
        const sw=Math.sin(w), cw=Math.cos(w);
        legL.leg.rotation.x=-sw*.50; legR.leg.rotation.x=sw*.50;
        legL.knee.rotation.x=Math.pow(Math.max(0,cw),1.2)*.82;
        legR.knee.rotation.x=Math.pow(Math.max(0,-cw),1.2)*.82;
        upper.position.y=Math.sin(w*2)*.024;
        upper.rotation.x=.035;
        upper.rotation.y=-sw*.05;
        upper.rotation.z=Math.sin(w)*.015;
        head.rotation.y=Math.sin(w*.5)*.05-sw*.03;
        head.rotation.x=-.015+Math.sin(w*2)*.015;
        head.rotation.z=Math.sin(w)*.012;
        armL.arm.rotation.x=-.04+sw*.40;
        armL.arm.rotation.z=-.20+Math.sin(w)*.02;
        armL.elbow.rotation.x=-.22-Math.max(0,-sw)*.22;
        armR.arm.rotation.x=-.04-sw*.40;
        armR.arm.rotation.z=.20-Math.sin(w)*.02;
        armR.elbow.rotation.x=-.22-Math.max(0,sw)*.22;
        blinkAt(eyes,time,5.1);
      }else{
        const br=Math.sin(time*1.5);
        legL.leg.rotation.x=0; legR.leg.rotation.x=0;
        legL.knee.rotation.x=0; legR.knee.rotation.x=0;
        upper.position.y=br*.012;
        upper.rotation.x=Math.sin(time*1.2)*.006;
        upper.rotation.y=Math.sin(time*.55)*.02;
        upper.rotation.z=Math.sin(time*.9)*.01;
        head.rotation.y=Math.sin(time*1.0)*.09;
        head.rotation.x=Math.sin(time*1.35)*.02;
        head.rotation.z=Math.sin(time*1.7)*.015;
        armL.arm.rotation.x=-.04+br*.03;
        armL.arm.rotation.z=-.20+Math.sin(time*1.5+.6)*.012;
        armL.elbow.rotation.x=-.22+Math.sin(time*1.5+.4)*.02;
        armR.arm.rotation.x=-.04+br*.03;
        armR.arm.rotation.z=.20-Math.sin(time*1.5+.6)*.012;
        armR.elbow.rotation.x=-.22+Math.sin(time*1.5+.8)*.02;
        blinkAt(eyes,time,5.1);
      }
    }

    return finish({
      key:'guy', label:'The Guy', file:'the-guy', root:root, pose:pose, blink:eyes,
      cam:{pos:[3.9,2.75,5.75],target:[0,1.32,0]},
      facts:'LAHUA hoodie guy · layered black hair · full black beard · light-grey LAHUA hoodie with drawstrings & kangaroo pocket · dark jeans · black/white sneakers',
      modes:['idle','walk'],
      mood:{bg:0x0b0e15, hemi:1.15, keyColor:0xffe2c2, key:3.9, keyPos:[3.6,6.6,5.2], rimColor:0x7fb0ff, rim:2.7, rimPos:[-4.6,4.4,-3.6], fillColor:0xffb56a, fill:24, exposure:1.08},
      animated:[upper,head,eyes[0].mesh,eyes[1].mesh,armL.arm,armL.elbow,armR.arm,armR.elbow,legL.leg,legL.knee,legR.leg,legR.knee]
    });
  }

  // Order = characters shown in the pack. Engineer + Stickman; the remaining four
  // (worker, driver, kid, grandma, seagull) are added here as they are built and approved.
  const builders={engineer:buildEngineer,stickman:buildStickman,guy:buildGuy};
  const order=['engineer','stickman','guy'];

  return {
    order:order,
    build:function(key){ if(!builders[key]) throw new Error('Unknown character: '+key); return builders[key](); },
    meta:function(){ return order.map(function(k){ const a=builders[k](); return {key:k,label:a.label,file:a.file,title:a.title,facts:a.facts,stats:a.stats,cam:a.cam,modes:a.modes}; }); }
  };
}

root.PeoplePack={create:createPack};
})(typeof window!=='undefined'?window:globalThis);
