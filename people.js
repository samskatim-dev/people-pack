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
      ell(knee,pantsDark,[0,-.335,0],[.148,.04,.155],20,'Pant_Cuffe_'+side);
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
        armL.arm.rotation.z=BASE.armLzMath.sin(w)*.02;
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
  // outline, two dot eyes, chunky capsule limbs — reading as a white circle with a thick black outline
  // Stickman in engineer gear: yellow hard hat, hi-vis orange vest with reflective strips, denim
  // shirt, navy work pants, work boots.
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
      ell(knee,pantsDark,[0,-.30,0],[.125,.04,.135],20,'Pant_Cuffe_'+side);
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

  // Order = characters shown in the pack. Engineer + Stickman; the remaining four
  // (worker, driver, kid, grandma, seagull) are added here as they are built and approved.
  const builders={engineer:buildEngineer,stickman:buildStickman};
  const order=['engineer','stickman'];

  return {
    order:order,
    build:function(key){ if(!builders[key]) throw new Error('Unknown character: '+key); return builders[key](); },
    meta:function(){ return order.map(function(k){ const a=builders[k](); return {key:k,label:a.label,file:a.file,title:a.title,facts:a.facts,stats:a.stats,cam:a.cam,modes:a.modes}; }); }
  };
}

root.PeoplePack={create:createPack};
})(typeof window!=='undefined'?window:globalThis);
