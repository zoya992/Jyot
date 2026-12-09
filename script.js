if(!window.THREE){document.getElementById("wrap").innerHTML='<p style="padding:20px;color:#f3e9d2">The 3D library did not load. Check your internet, or put three.min.js in this folder.</p>';throw new Error("no three");}

var members=[
 {n:"Mom",h:0.3,skin:0xe8b48a,hair:0x1b1b1b,shirt:0xd9467a,pants:0x7a2a50,sc:.88,dress:1,long:1},
 {n:"Dad",h:1.2,skin:0xd9a07a,hair:0x222222,shirt:0x3b7dd8,pants:0x2c3350,sc:.98},
 {n:"Sister",h:2.4,skin:0xeab890,hair:0x3a2418,shirt:0x8e5bd6,pants:0x3a3f66,sc:.8,long:1},
 {n:"Brother",h:3.4,skin:0xdca682,hair:0x1b1b1b,shirt:0x2fa36b,pants:0x2c3350,sc:.7}
];
var sel=0,ub=[.8,.8,.8,.8],ubs=[.8,.8,.8,.8],sleepAt=[0,0,0,0],force=[0,0,0,0],wk=["07:00","07:00","07:00","07:00"];
function lvl(h){return Math.max(0.05,1-(h/3)*0.95)}
function el(id){return document.getElementById(id)}
function rnd(a,b){return a+Math.random()*(b-a)}
function fmt(h){var m=Math.round(h*60);return m<60?m+" min":Math.floor(m/60)+" h "+(m%60)+" min"}
function fy(f){return f?0:3}
function expired(i){
  if(ub[i]!==0)return false;
  if(force[i])return true;
  var p=wk[i].split(":"),d=new Date(sleepAt[i]);
  d.setHours(parseInt(p[0],10),parseInt(p[1],10),0,0);
  if(d.getTime()<=sleepAt[i])d.setDate(d.getDate()+1);
  return Date.now()>d.getTime()+2*3600*1000;
}

// ---------- scene ----------
var cv=el("c"),wrap=el("wrap");
var renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
var scene=new THREE.Scene();
scene.background=new THREE.Color(0x0a1022);
var camera=new THREE.PerspectiveCamera(45,1,0.1,150);
scene.add(new THREE.HemisphereLight(0x5a6aa8,0x1a1f33,0.55));
var mn=new THREE.DirectionalLight(0x9db4ff,0.25);mn.position.set(-6,10,12);scene.add(mn);

function M(c,r){return new THREE.MeshStandardMaterial({color:c,roughness:r==null?0.85:r})}
function B(w,h,d,c,x,y,z,p){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));m.position.set(x,y,z);(p||scene).add(m);return m}

var ground=new THREE.Mesh(new THREE.CircleGeometry(40,48),M(0x16261f,1));
ground.rotation.x=-Math.PI/2;ground.position.y=-0.31;scene.add(ground);
var st=[];for(var s=0;s<260;s++){var a=Math.random()*6.283,e=0.25+Math.random()*1.1;st.push(Math.cos(a)*Math.cos(e)*70,Math.sin(e)*70,-Math.abs(Math.sin(a))*Math.cos(e)*70-5);}
var sgm=new THREE.BufferGeometry();sgm.setAttribute("position",new THREE.Float32BufferAttribute(st,3));
scene.add(new THREE.Points(sgm,new THREE.PointsMaterial({color:0xffffff,size:0.35})));
var moon=new THREE.Mesh(new THREE.SphereGeometry(2,20,20),new THREE.MeshBasicMaterial({color:0xf4efd8}));
moon.position.set(22,26,-45);scene.add(moon);

// house structure
B(9.6,0.3,4.2,0x6b6256,0,-0.15,0.4);                       // foundation
[-4.625,4.625].forEach(function(x){B(0.25,6.25,3.45,0xd9ccb2,x,3.0,0);});   // outer walls
[[-2.35,0xc9b3d6,3],[2.35,0x9ec3ca,3],[-2.35,0xe0c79a,0],[2.35,0xb4c89c,0]].forEach(function(r){B(4.7,3,0.2,r[1],r[0],r[2]+1.5,-1.7);});
[0,3].forEach(function(f){                                   // middle wall (with doorway)
  B(0.3,3,1.9,0xdcd3c3,0,f+1.5,-0.65);B(0.3,3,0.1,0xdcd3c3,0,f+1.5,1.55);B(0.3,0.9,1.2,0xdcd3c3,0,f+2.55,0.9);
});
B(9,0.25,2.35,0x8a6f4c,0,2.875,0.425);                       // upper floor (front)
B(4.85,0.25,0.85,0x8a6f4c,-2.075,2.875,-1.175);B(0.55,0.25,0.85,0x8a6f4c,4.225,2.875,-1.175); // opening for the stairs
B(9.6,0.25,3.6,0xcfc4ae,0,6.125,0);                          // roof slab
[-1,1].forEach(function(s){var r=new THREE.Mesh(new THREE.BoxGeometry(5.6,0.22,4.2),M(0x8f3f26));r.rotation.z=-s*0.42;r.position.set(s*2.45,7.1,0);scene.add(r);});
for(var k=0;k<14;k++)B(0.257,(k+1)*0.214,0.8,0x9b8566,0.35+(k+0.5)*0.257,(k+1)*0.107,-1.15); // stairs
[0,3].forEach(function(f){B(8.8,0.07,0.07,0x6b5030,0,f+0.03,1.6);});

// room furniture
var CX=[-2.35,2.35];
function bed(col,f){
  var s=col?1:-1,bx=s*3.4,y=fy(f);
  B(1.9,0.3,1.0,0x6a4a2a,bx,y+0.2,0.7);B(1.8,0.16,0.92,0xf1ece0,bx,y+0.43,0.7);
  B(0.4,0.12,0.7,0xffffff,bx+s*0.7,y+0.57,0.7);B(1.0,0.2,0.96,col?0x4f7fb0:0xb05a6a,bx-s*0.3,y+0.55,0.7);
}
function plant(x,y,z){B(0.3,0.3,0.3,0x8a5a3a,x,y+0.15,z);var l=new THREE.Mesh(new THREE.SphereGeometry(0.32,12,10),M(0x2e8b57));l.position.set(x,y+0.6,z);scene.add(l);}
for(var r=0;r<4;r++){bed(r&1,r>>1);}
plant(-0.5,3,-1.3);plant(1.1,3,1.3);
B(1.3,0.06,0.65,0x7a5a3a,-1.6,0.75,-1.2);B(0.06,0.75,0.06,0x5a4228,-2.2,0.37,-1.45);B(0.06,0.75,0.06,0x5a4228,-1.0,0.37,-1.45);
var lap=B(0.45,0.3,0.03,0x9ad1ff,-1.6,1.0,-1.35);lap.material=new THREE.MeshBasicMaterial({color:0x9ad1ff});
var rug=[0xc0584a,0x4a7fa6,0xb8963e,0x5a9a6a];
for(var q=0;q<4;q++){var rg=new THREE.Mesh(new THREE.CylinderGeometry(0.9,0.9,0.02,28),M(rug[q]));rg.position.set(CX[q&1]+(q&1?-0.9:0.9)*(q&1?1:1)*0.2,fy(q>>1)+0.011,0.2);rg.scale.set(1,1,0.8);scene.add(rg);}


// ---------- activity props ----------
B(1.5,0.9,0.6,0x8a7a66,-1.6,3.45,-1.3);                       // kitchen counter (Mom)
B(0.5,0.03,0.4,0x222222,-1.6,3.91,-1.3);
var pot=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.17,0.2,14),M(0x9aa0a8,.4));pot.position.set(-1.6,4.02,-1.3);scene.add(pot);
B(0.06,0.75,1.15,0x111111,0.2,4.35,-0.4);                      // TV on the wall (Dad)
var tvM=new THREE.MeshBasicMaterial({color:0x151a2a});
var tv=new THREE.Mesh(new THREE.BoxGeometry(0.02,0.62,1.0),tvM);tv.position.set(0.24,4.35,-0.4);scene.add(tv);
B(0.4,0.9,0.4,0x222733,0.55,0.45,-0.3);                        // speaker (Brother)
var spkM=new THREE.MeshBasicMaterial({color:0x444c66});
var spk=new THREE.Mesh(new THREE.CylinderGeometry(0.14,0.14,0.04,16),spkM);spk.rotation.z=Math.PI/2;spk.position.set(0.77,0.3,-0.3);scene.add(spk);
// what each room is used for: where to stand, which way to face
var ACT=[
 {x:-1.6,z:-0.7,yaw:Math.PI,em:"🍳",txt:"cooking dinner 🍳"},
 {x:1.4,z:-0.4,yaw:-Math.PI/2,em:"📺",txt:"watching TV 📺"},
 {x:-1.6,z:-0.55,yaw:Math.PI,em:"💻",txt:"studying on the laptop 💻"},
 {x:1.6,z:0.4,yaw:0,em:"🎵",txt:"dancing to music 🎵"}
];

// ---------- particles (steam, notes, hearts, sparks, zzz) ----------
var PT=[],ptex={};
function mkTex(draw){var c=document.createElement("canvas");c.width=c.height=64;draw(c.getContext("2d"));return new THREE.CanvasTexture(c);}
function radial(col){return mkTex(function(g){var r=g.createRadialGradient(32,32,2,32,32,30);r.addColorStop(0,col);r.addColorStop(1,"rgba(255,255,255,0)");g.fillStyle=r;g.fillRect(0,0,64,64);});}
function glyph(ch,col){return mkTex(function(g){g.font="44px sans-serif";g.textAlign="center";g.fillStyle=col;g.fillText(ch,32,46);});}
ptex.puff=radial("rgba(255,255,255,0.85)");ptex.spark=radial("rgba(255,215,120,1)");
ptex.note=glyph("♪","#ffe9a8");ptex.heart=glyph("❤","#ff5a7a");ptex.z=glyph("Z","#9db4ff");
for(var pi=0;pi<70;pi++){var ps=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false,opacity:0}));ps.visible=false;scene.add(ps);PT.push({sp:ps,l:0,m:1,s:1,gr:0,vx:0,vy:0,vz:0});}
function emit(type,x,y,z,vx,vy,vz,life,size,grow){
  for(var i=0;i<PT.length;i++){var p=PT[i];if(p.l>0)continue;
    p.l=p.m=life;p.s=size;p.gr=grow||0;p.vx=vx;p.vy=vy;p.vz=vz;
    p.sp.material.map=ptex[type];p.sp.material.blending=(type==="spark")?THREE.AdditiveBlending:THREE.NormalBlending;
    p.sp.material.needsUpdate=true;p.sp.position.set(x,y,z);p.sp.visible=true;return;}
}
function updP(dt){
  PT.forEach(function(p){
    if(p.l<=0)return;p.l-=dt;
    if(p.l<=0){p.sp.visible=false;return;}
    p.sp.position.x+=p.vx*dt;p.sp.position.y+=p.vy*dt;p.sp.position.z+=p.vz*dt;
    var k=p.l/p.m;p.sp.material.opacity=Math.min(1,k*1.6);
    var sz=p.s*(1+p.gr*(1-k));p.sp.scale.set(sz,sz,1);
  });
}
function burst(type,i){
  var c=chs[i],y=c.g.position.y+1.9*members[i].sc,n=(type==="heart")?7:12;
  for(var k=0;k<n;k++){var a=Math.random()*6.283;
    emit(type,c.g.position.x+Math.cos(a)*0.15,y,c.g.position.z+Math.sin(a)*0.15,Math.cos(a)*0.5,rnd(0.5,1.2),Math.sin(a)*0.3,type==="heart"?1.8:1.0,type==="heart"?0.35:0.25,0.3);}
}
function bulbSparks(r){
  var bx=CX[r&1],by=fy(r>>1)+2.5;
  for(var k=0;k<10;k++){var a=Math.random()*6.283;emit("spark",bx,by,0.1,Math.cos(a)*0.8,Math.sin(a)*0.8,0,0.8,0.25,0.2);}
}
var fl=[0,0,0,0],pal=[0,0,0,0],beatT=0;

// ---------- sound (made in the browser, no files, works offline) ----------
var AC=null,soundOn=true,userActed=false;
function ac(){
  if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}
  if(AC&&AC.state==="suspended"){try{AC.resume();}catch(e){}}
  return AC;
}
document.addEventListener("pointerdown",function(){userActed=true;ac();},true);
function tone(f,t,d,type,vol,slide){
  if(!soundOn||!userActed)return;var a=ac();if(!a)return;
  var o=a.createOscillator(),g=a.createGain(),t0=a.currentTime+t;
  o.type=type||"sine";o.frequency.setValueAtTime(f,t0);
  if(slide)o.frequency.exponentialRampToValueAtTime(slide,t0+d);
  g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(vol||0.12,t0+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t0+d);
  o.connect(g);g.connect(a.destination);o.start(t0);o.stop(t0+d+0.05);
}
var SND={
  click:function(on){tone(on?1200:700,0,0.05,"square",0.05);tone(on?1800:500,0.04,0.06,"square",0.04);},
  ok:function(){[523,659,784,1047].forEach(function(f,i){tone(f,i*0.1,0.35,"sine",0.12);});},
  love:function(){tone(660,0,0.15,"sine",0.12);tone(880,0.12,0.3,"sine",0.12);},
  alert:function(){tone(880,0,0.15,"triangle",0.14);tone(660,0.2,0.2,"triangle",0.14);tone(880,0.4,0.15,"triangle",0.14);},
  select:function(){tone(520,0,0.07,"sine",0.07);}
};
el("snd").onclick=function(){soundOn=!soundOn;el("snd").textContent=soundOn?"🔊 Sound: on":"🔇 Sound: off";userActed=true;ac();if(soundOn)SND.select();};

// ---------- activities ----------
function doAct(c,T,dt){
  var P=c.P,r=c.act;
  if(r===0){
    P.aR.rotation.x=-1.0+Math.sin(T*5)*0.2;P.aR.rotation.z=-0.15+Math.cos(T*5)*0.2;P.aL.rotation.x=-0.7;
    c.pt+=dt;if(c.pt>0.3){c.pt=0;emit("puff",-1.6+rnd(-0.06,0.06),4.15,-1.3,rnd(-0.05,0.05),0.5,0,1.4,0.25,1.2);}
  }else if(r===1){
    var lau=Math.sin(T*0.9)>0.82;
    if(lau){P.aL.rotation.x=-2.2;P.aR.rotation.x=-2.2;c.bd.position.y=Math.abs(Math.sin(T*14))*0.03;}
  }else if(r===2){
    P.aL.rotation.x=-1.15+Math.sin(T*14)*0.08;P.aR.rotation.x=-1.15+Math.sin(T*14+2)*0.08;
  }else{
    var b=Math.sin(T*6);
    c.bd.position.y=Math.abs(b)*0.06;c.bd.rotation.z=Math.sin(T*3)*0.08;
    P.aL.rotation.x=-2.4+b*0.5;P.aR.rotation.x=-2.4-b*0.5;P.lL.rotation.x=b*0.3;P.lR.rotation.x=-b*0.3;
    c.pt+=dt;if(c.pt>0.5){c.pt=0;emit("note",c.g.position.x+rnd(-0.3,0.3),c.g.position.y+1.9*members[c.i].sc,c.g.position.z+0.2,rnd(-0.3,0.3),0.7,0,1.6,0.3,0.2);}
  }
}

// bulbs and light
var bulbs=[],lights=[],glows=[],bmats=[],boxes=[],gtex;
(function(){var c=document.createElement("canvas");c.width=c.height=64;var g=c.getContext("2d"),gr=g.createRadialGradient(32,32,2,32,32,32);
 gr.addColorStop(0,"rgba(255,210,120,1)");gr.addColorStop(1,"rgba(255,170,60,0)");g.fillStyle=gr;g.fillRect(0,0,64,64);gtex=new THREE.CanvasTexture(c);})();
for(var i=0;i<4;i++){
  var bx=CX[i&1],by=fy(i>>1);
  B(0.02,0.5,0.02,0x777777,bx,by+2.75,0);
  var bm=new THREE.MeshBasicMaterial({color:0x444444});bmats.push(bm);
  var bl=new THREE.Mesh(new THREE.SphereGeometry(0.14,14,12),bm);bl.position.set(bx,by+2.5,0);bl.userData.bulb=i;scene.add(bl);bulbs.push(bl);
  var pl=new THREE.PointLight(0xffd27a,0,8,2);pl.position.set(bx,by+2.3,0.3);scene.add(pl);lights.push(pl);
  var gs=new THREE.Sprite(new THREE.SpriteMaterial({map:gtex,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0}));
  gs.scale.set(2.6,2.6,1);gs.position.set(bx,by+2.5,0.1);scene.add(gs);glows.push(gs);
  var hb=new THREE.Mesh(new THREE.BoxGeometry(4.3,3,3.2),new THREE.MeshBasicMaterial({visible:false}));
  hb.position.set(bx,by+1.5,0);hb.userData.room=i;scene.add(hb);boxes.push(hb);
}

// wall light switches: tap one to turn that room's light on or off
var sws=[],swHit=[];
for(var swi=0;swi<4;swi++){
  var sx0=(swi&1)?0.75:-0.75,sy0=fy(swi>>1)+1.4;
  B(0.4,0.62,0.04,0xf2eee4,sx0,sy0,-1.58);
  var rk=new THREE.Mesh(new THREE.BoxGeometry(0.17,0.36,0.06),M(0xd9d4c6,.5));rk.position.set(sx0,sy0,-1.55);scene.add(rk);
  var ledM=new THREE.MeshBasicMaterial({color:0xffc866});
  var led=new THREE.Mesh(new THREE.SphereGeometry(0.035,8,6),ledM);led.position.set(sx0,sy0+0.25,-1.55);scene.add(led);
  var hh=new THREE.Mesh(new THREE.BoxGeometry(0.9,1.1,0.4),new THREE.MeshBasicMaterial({visible:false}));hh.position.set(sx0,sy0,-1.45);hh.userData.sw=swi;scene.add(hh);
  sws.push({r:rk,led:ledM});swHit.push(hh);
}

// ---------- people ----------
function sprite(w,h,cw,ch){
  var c=document.createElement("canvas");c.width=cw;c.height=ch;
  var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false}));
  sp.scale.set(w,h,1);return {sp:sp,c:c,t:null};
}
function drawName(o,txt){var g=o.c.getContext("2d");g.clearRect(0,0,256,64);g.font="bold 34px system-ui,sans-serif";g.textAlign="center";g.fillStyle="#fff";g.shadowColor="#000";g.shadowBlur=6;g.fillText(txt,128,44);o.sp.material.map.needsUpdate=true;}
function drawBub(o,txt){if(o.t===txt)return;o.t=txt;var g=o.c.getContext("2d");g.clearRect(0,0,64,64);g.font="40px sans-serif";g.textAlign="center";g.fillText(txt,32,46);o.sp.material.map.needsUpdate=true;o.sp.visible=!!txt;}

function person(m){
  var g=new THREE.Group(),bd=new THREE.Group();g.add(bd);
  var skin=M(m.skin,.6),shirt=M(m.shirt,.8),pants=M(m.pants,.8),hair=M(m.hair,.9),P={};
  function cyl(rt,rb,h,mt,x,y,z,p){var o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,12),mt);o.position.set(x,y,z);(p||bd).add(o);return o;}
  [-1,1].forEach(function(s){
    var lg=new THREE.Group();lg.position.set(s*0.1,0.92,0);bd.add(lg);
    cyl(0.078,0.058,0.86,pants,0,-0.43,0,lg);
    var sh=new THREE.Mesh(new THREE.BoxGeometry(0.11,0.07,0.24),M(0x222222));sh.position.set(0,-0.89,0.05);lg.add(sh);
    P[s<0?"lL":"lR"]=lg;
    var ar=new THREE.Group();ar.position.set(s*0.25,1.5,0);bd.add(ar);
    cyl(0.052,0.046,0.3,shirt,0,-0.15,0,ar);cyl(0.042,0.036,0.3,skin,0,-0.45,0,ar);
    var hd=new THREE.Mesh(new THREE.SphereGeometry(0.045,10,8),skin);hd.position.y=-0.63;ar.add(hd);
    P[s<0?"aL":"aR"]=ar;
  });
  cyl(0.2,0.165,0.62,shirt,0,1.23,0);
  cyl(0.165,0.17,0.2,pants,0,0.94,0);
  if(m.dress)cyl(0.17,0.32,0.62,shirt,0,0.7,0);
  cyl(0.045,0.05,0.12,skin,0,1.58,0);
  var head=new THREE.Group();head.position.y=1.71;head.scale.set(0.93,1.08,1);bd.add(head);
  head.add(new THREE.Mesh(new THREE.SphereGeometry(0.13,24,18),skin));
  var hc=new THREE.Mesh(new THREE.SphereGeometry(0.139,22,14,0,6.283,0,1.9),hair);hc.rotation.x=-0.28;head.add(hc);
  if(m.long){var lh=new THREE.Mesh(new THREE.CylinderGeometry(0.125,0.1,0.42,14),hair);lh.position.set(0,-0.15,-0.06);head.add(lh);}
  var face=[];
  [-1,1].forEach(function(s){
    var e=new THREE.Mesh(new THREE.SphereGeometry(0.02,8,8),M(0x1a1010,.3));e.position.set(s*0.045,0.015,0.118);head.add(e);face.push(e);
    var b=new THREE.Mesh(new THREE.BoxGeometry(0.05,0.009,0.01),hair);b.position.set(s*0.045,0.058,0.122);head.add(b);face.push(b);
  });
  var no=new THREE.Mesh(new THREE.SphereGeometry(0.02,8,8),M(new THREE.Color(m.skin).multiplyScalar(0.93).getHex(),.6));no.position.set(0,-0.012,0.13);head.add(no);face.push(no);
  var mo=new THREE.Mesh(new THREE.BoxGeometry(0.055,0.009,0.01),M(0xa14a4a));mo.position.set(0,-0.055,0.122);head.add(mo);face.push(mo);
  var patch=new THREE.Mesh(new THREE.SphereGeometry(0.143,24,20,Math.PI/2-0.8,1.6,0.55,1.7),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8}));
  patch.visible=false;head.add(patch);
  P.patch=patch;P.face=face;
  g.scale.setScalar(m.sc);
  return {g:g,bd:bd,P:P};
}

var chs=[];
for(var n=0;n<4;n++){
  var pp=person(members[n]),nm=sprite(1.5,0.375,256,64),bb=sprite(0.55,0.55,64,64);
  pp.g.add(nm.sp);pp.g.add(bb.sp);
  nm.sp.position.y=2.05;bb.sp.position.y=2.5;
  drawName(nm,members[n].n);drawBub(bb,"");
  pp.g.userData.c=n;scene.add(pp.g);
  var col=n&1,asl=members[n].h>=3;
  chs.push({i:n,g:pp.g,bd:pp.bd,P:pp.P,nm:nm,bb:bb,
    x:asl?(col?1.8:-1.8):rnd(col?1:-3,col?3:-1),y:fy(n>>1),z:asl?0.7:rnd(-0.3,1.1),
    path:[],next:rnd(1,4),act:-1,goal:-1,actT:0,pt:0,sa:-2,lie:asl,f:asl?1:0,yaw:0,ph:0,bt:0,btxt:"",mv:false});
}

// ---------- optional real human 3D models ----------
// Add a model for a person in any of these ways:
//  1) "Load 3D model" button: pick a .glb, or Mixamo .fbx files (character + animations). Saved in this browser.
//  2) a file in the models folder: models/mom.glb, dad.glb, sister.glb, brother.glb
//  3) do nothing: the built-in cartoon person stays.
var MODEL_FILES=["models/mom.glb","models/dad.glb","models/sister.glb","models/brother.glb"];
var MODEL_H=1.9; // height of the built-in person, so a loaded model matches it
function findClip(clips,keys){
  for(var k=0;k<keys.length;k++)for(var j=0;j<clips.length;j++)if(clips[j].name.toLowerCase().indexOf(keys[k])>=0)return clips[j];
  return null;
}
function removeModelFrom(c){
  if(!c.model)return;
  c.model.mx.stopAllAction();c.bd.remove(c.model.obj);
  if(c.cart)c.cart.forEach(function(o){o.visible=true;});
  c.model=null;
}
function applyModel(i,scn,clips){
  var c=chs[i];removeModelFrom(c);
  if(!c.cart)c.cart=c.bd.children.slice();
  scn.traverse(function(o){if(o.isMesh)o.frustumCulled=false;});
  var box=new THREE.Box3().setFromObject(scn),sz=new THREE.Vector3();
  box.getSize(sz);
  scn.scale.setScalar(MODEL_H/Math.max(0.01,sz.y));
  var b2=new THREE.Box3().setFromObject(scn);
  scn.position.set(-(b2.min.x+b2.max.x)/2,-b2.min.y,-(b2.min.z+b2.max.z)/2);
  c.cart.forEach(function(o){o.visible=false;});   // hide the cartoon body
  c.bd.add(scn);
  var mx=new THREE.AnimationMixer(scn),A={},act={};
  A.idle=findClip(clips,["idle","stand"]);A.walk=findClip(clips,["walk"]);A.dance=findClip(clips,["danc"]);
  A.type=findClip(clips,["typ","work","sit"]);A.cook=findClip(clips,["cook","stir","interact","pick"]);A.lie=findClip(clips,["sleep","lie","lay"]);
  for(var n in A)act[n]=A[n]?mx.clipAction(A[n]):null;
  if(!act.idle&&clips[0])act.idle=mx.clipAction(clips[0]);
  c.model={obj:scn,mx:mx,act:act,cur:null};
}
function loadModel(i){   // from the models folder
  if(!THREE.GLTFLoader)return;
  new THREE.GLTFLoader().load(MODEL_FILES[i],function(g){applyModel(i,g.scene,g.animations||[]);},undefined,function(){});
}
function addScript(u,ok,bad){var s=document.createElement("script");s.src=u;s.onload=ok;s.onerror=bad;document.head.appendChild(s);}
function needFBX(cb){   // loaded only when an FBX file is picked
  if(THREE.FBXLoader){cb(true);return;}
  addScript("https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/libs/fflate.min.js",function(){
    addScript("https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/FBXLoader.js",function(){cb(!!THREE.FBXLoader);},function(){cb(false);});
  },function(){cb(false);});
}
function parseFiles(files,done){   // files: [{name, buf}]
  var g=-1;
  for(var k=0;k<files.length;k++)if(/\.(glb|gltf)$/i.test(files[k].name)){g=k;break;}
  if(g>=0){
    if(!THREE.GLTFLoader){done(null,"GLB support is not loaded. Check your internet, or put GLTFLoader.js in this folder.");return;}
    new THREE.GLTFLoader().parse(files[g].buf,"",function(r){done({scene:r.scene,clips:r.animations||[]});},function(){done(null,"Could not read that GLB file.");});
    return;
  }
  needFBX(function(ok){
    if(!ok){done(null,"FBX support could not be loaded. Check your internet, or use a GLB file.");return;}
    var ordered=files.slice().sort(function(a,b){return b.buf.byteLength-a.buf.byteLength;});   // biggest file = the character
    var ld=new THREE.FBXLoader(),base=null,clips=[];
    try{
      ordered.forEach(function(f,n){
        var fbx=ld.parse(f.buf,"");
        (fbx.animations||[]).forEach(function(cl){cl.name=f.name.replace(/\.[^.]+$/,"");clips.push(cl);});
        if(n===0)base=fbx;
      });
    }catch(e){done(null,"Could not read the FBX file.");return;}
    done({scene:base,clips:clips});
  });
}
function installFor(i,files,save){
  parseFiles(files,function(r,err){
    if(err){say(err);return;}
    applyModel(i,r.scene,r.clips);
    if(save)dbPut(i,{files:files});
    var names=r.clips.map(function(c){return c.name;}),m=chs[i].model;
    say(members[i].n+": model loaded with "+r.clips.length+" animation(s)"+(names.length?" ("+names.slice(0,6).join(", ")+")":"")+(m&&!m.act.walk?". No “walk” animation found, so the model will glide.":"."));
  });
}
// the model files are kept in this browser (IndexedDB), so they are still there next time
function idb(cb){var rq=indexedDB.open("jyot-models",1);rq.onupgradeneeded=function(){rq.result.createObjectStore("m");};rq.onsuccess=function(){cb(rq.result);};rq.onerror=function(){cb(null);};}
function dbPut(i,v){idb(function(db){if(!db)return;try{db.transaction("m","readwrite").objectStore("m").put(v,i);}catch(e){}});}
function dbDel(i){idb(function(db){if(!db)return;try{db.transaction("m","readwrite").objectStore("m").delete(i);}catch(e){}});}
function dbGet(i,cb){idb(function(db){if(!db){cb(null);return;}try{var r=db.transaction("m").objectStore("m").get(i);r.onsuccess=function(){cb(r.result||null);};r.onerror=function(){cb(null);};}catch(e){cb(null);}});}
function startModels(){for(var i=0;i<4;i++)(function(k){dbGet(k,function(v){if(v&&v.files)installFor(k,v.files,false);else loadModel(k);});})(i);}

function planTo(c,r,tx,tz){
  var tf=r>>1,tc=r&1,cf=c.y>1.5?0:1,cc=c.x<0?0:1,p=[];
  function door(f){p.push({x:0,y:fy(f),z:0.9});}
  if(cf===tf){if(cc!==tc)door(cf);}
  else if(cf===1){if(cc===0)door(1);p.push({x:0.35,y:0.12,z:-1.15});p.push({x:3.95,y:3.02,z:-1.15});if(tc===0)door(0);}
  else{if(cc===0)door(0);p.push({x:3.95,y:3.02,z:-1.15});p.push({x:0.35,y:0.12,z:-1.15});if(tc===0)door(1);}
  p.push({x:tx,y:fy(tf),z:tz});c.path=p;
}
function spot(r){
  var z,x;
  if(r&1){z=rnd(-0.4,1.1);x=z<0.15?rnd(0.8,4.0):rnd(0.8,2.3);}
  else{z=rnd(-1.0,1.1);x=z<0.15?rnd(-4.0,-0.8):rnd(-2.3,-0.8);}
  return {x:x,z:z};
}
function pickRoom(){var ok=[];for(var r=0;r<4;r++)if(lvl(members[r].h)>0.3&&ub[r]>0&&!members[r].empty)ok.push(r);return ok.length?ok[Math.floor(Math.random()*ok.length)]:0;}
function bubble(c,t,s){c.btxt=t;c.bt=s;}
function onStairs(c){return c.y>0.2&&c.y<2.9&&Math.abs(c.z+1.15)<0.3;}
function angLerp(a,b,t){var d=((b-a+Math.PI*3)%(Math.PI*2))-Math.PI;return a+d*t;}

// ---------- camera ----------
var az=0.3,elv=0.13,zoom=1,target=new THREE.Vector3(0,3.2,0);
function place(){
  var asp=cv.clientWidth/Math.max(1,cv.clientHeight);
  var r0=Math.max(12.5,14.5/asp)*zoom;
  camera.position.set(target.x+r0*Math.cos(elv)*Math.sin(az),target.y+r0*Math.sin(elv),target.z+r0*Math.cos(elv)*Math.cos(az));
  camera.lookAt(target);
}
function resize(){
  var w=wrap.clientWidth,h=wrap.clientHeight;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();place();
}
window.addEventListener("resize",resize);

var ptrs={},moved=0,t0=0,pinch=0;
cv.addEventListener("pointerdown",function(e){cv.setPointerCapture(e.pointerId);ptrs[e.pointerId]={x:e.clientX,y:e.clientY};moved=0;t0=Date.now();});
cv.addEventListener("pointermove",function(e){
  var p=ptrs[e.pointerId];if(!p)return;
  var ids=Object.keys(ptrs);
  if(ids.length===2){
    p.x=e.clientX;p.y=e.clientY;
    var a=ptrs[ids[0]],b=ptrs[ids[1]],d=Math.hypot(a.x-b.x,a.y-b.y);
    if(pinch){zoom=Math.min(1.5,Math.max(0.5,zoom*pinch/d));place();}
    pinch=d;moved=99;return;
  }
  var dx=e.clientX-p.x,dy=e.clientY-p.y;
  moved+=Math.abs(dx)+Math.abs(dy);p.x=e.clientX;p.y=e.clientY;
  az=Math.min(1.1,Math.max(-1.1,az-dx*0.006));
  elv=Math.min(0.6,Math.max(0.02,elv+dy*0.004));place();
});
cv.addEventListener("pointerup",function(e){
  var tap=moved<8&&Date.now()-t0<500&&Object.keys(ptrs).length===1;
  delete ptrs[e.pointerId];pinch=0;
  if(tap)onTap(e.clientX,e.clientY);
});
cv.addEventListener("pointercancel",function(e){delete ptrs[e.pointerId];pinch=0;});
cv.addEventListener("wheel",function(e){e.preventDefault();zoom=Math.min(1.5,Math.max(0.5,zoom*(1+e.deltaY*0.001)));place();},{passive:false});

var ray=new THREE.Raycaster(),mv=new THREE.Vector2();
function owner(o){while(o){if(o.userData&&o.userData.c!==undefined)return o.userData.c;o=o.parent;}return -1;}
function onTap(x,y){
  var rc=cv.getBoundingClientRect();
  mv.set((x-rc.left)/rc.width*2-1,-((y-rc.top)/rc.height)*2+1);
  ray.camera=camera;ray.setFromCamera(mv,camera);
  var targets=chs.map(function(c){return c.g;}).concat(bulbs,boxes,swHit);
  var hits=ray.intersectObjects(targets,true),room=-1,i;
  for(i=0;i<hits.length;i++){
    var o=hits[i].object,ci=owner(o);
    if(o.userData.bulb!==undefined){toggleBulb(o.userData.bulb);return;}
    if(o.userData.sw!==undefined){toggleBulb(o.userData.sw);return;}
    if(ci>=0){sel=ci;SND.select();el("hrs").value=Math.min(4,members[sel].h);info();return;}
    if(o.userData.room!==undefined&&room<0)room=o.userData.room;
  }
  if(room>=0){
    var c=chs[sel];
    if(members[sel].h>=3||ub[sel]===0){say(members[sel].n+" is asleep. Wake them up or press “I am OK” first.");return;}
    if(onStairs(c))return;
    var sp=spot(room);c.act=-1;c.goal=-1;SND.select();planTo(c,room,sp.x,sp.z);c.next=12;bubble(c,"👟",1.5);
  }
}
function toggleBulb(r){
  if(CL.on&&r!==CL.me){say("You can only switch your own light.");return;}
  sel=r;fl[r]=0.4;
  if(ub[r]>0){ubs[r]=ub[r];ub[r]=0;sleepAt[r]=Date.now();force[r]=0;}else{ub[r]=ubs[r]||0.8;force[r]=0;}
  el("hrs").value=Math.min(4,members[sel].h);info();
  say(ub[r]>0?members[r].n+" turned the light on. Sleep mode is off.":members[r].n+" is sleeping 😴 Family will see this. Alerts are paused until 2 hours after "+wk[r]+".");
  SND.click(ub[r]>0);if(ub[r]>0)bulbSparks(r);
}

// ---------- UI ----------
function info(){
  var m=members[sel],t;
  el("who").textContent=m.n;el("hv").textContent=m.h.toFixed(1);
  var bv=Math.round((ub[sel]>0?ub[sel]:ubs[sel])*100);el("bri").value=bv;el("bv").textContent=ub[sel]>0?bv:"off";
  if(m.h<1)t="Active right now. Moving around the house.";
  else if(m.h<2)t="Last active "+fmt(m.h)+" ago. Moving slower.";
  else if(m.h<3)t="A reminder was sent to "+m.n+". Getting sleepy.";
  else t=m.n+" has not used the phone for 3 hours. ⚠️ An alert was sent to the family.";
  el("wk").value=wk[sel];
  if(ub[sel]===0)t=expired(sel)?m.n+" passed the wake-up time ("+wk[sel]+") and has not used the phone for 2 hours. ⚠️ An alert was sent to the family.":m.n+" is sleeping 😴 The light is off, and the family will see this. Alerts are paused until 2 hours after "+wk[sel]+".";
  var c0=chs[sel];if(c0&&c0.act>=0&&ub[sel]>0&&m.h<3)t+=" Right now: "+ACT[c0.act].txt+".";
  el("info").textContent=t;
  if(CL.on){var own=(sel===CL.me);["bri","wk","wdemo","ok"].forEach(function(id){var e=el(id);if(e)e.disabled=!own;});}
  var cc=el("cCall"),alertNow=ub[sel]>0&&m.h>=3;
  if(cc){cc.classList.toggle("red",alertNow);cc.textContent=alertNow?"📞 Call now":"📞 Call";}
}
function say(s){el("toast").textContent=s;var t=el("setToast");if(t)t.textContent=s;}
el("hrs").oninput=function(e){members[sel].h=parseFloat(e.target.value);info();};
el("ok").onclick=function(){if(CL.pushStatus)setTimeout(CL.pushStatus,50);
  members[sel].h=0;el("hrs").value=0;if(ub[sel]===0)ub[sel]=ubs[sel]||0.8;force[sel]=0;info();
  bubble(chs[sel],"🪔",2.2);SND.ok();burst("spark",sel);say("The light is back on. Family can see: "+members[sel].n+" is OK.");
};
el("miss").onclick=function(){if(CL.on&&sel!==CL.me&&CL.send)CL.send(sel,"Thinking of you ❤️");bubble(chs[sel],"❤️",2.2);SND.love();burst("heart",sel);say("❤️ Sent to "+members[sel].n+": Thinking of you.");};
el("wk").onchange=function(e){wk[sel]=e.target.value||"07:00";info();};
el("wdemo").onclick=function(){
  if(ub[sel]!==0){say("Switch the room light off first to start sleep mode.");return;}
  force[sel]=1;info();say("Demo: wake-up time has passed and the phone was not used. An alert was sent to the family.");
};
el("bri").oninput=function(e){var v=parseInt(e.target.value,10)/100;ub[sel]=v;ubs[sel]=v;el("bv").textContent=Math.round(v*100);};

el("mload").onclick=function(){el("mfile").click();};
el("mfile").onchange=function(e){
  var picked=Array.prototype.slice.call(e.target.files||[]),i=sel,out=[],n=0;
  e.target.value="";
  if(!picked.length)return;
  say("Reading "+picked.length+" file(s) for "+members[i].n+"...");
  picked.forEach(function(f){
    var rd=new FileReader();
    rd.onload=function(){out.push({name:f.name,buf:rd.result});if(++n===picked.length)installFor(i,out,true);};
    rd.onerror=function(){say("Could not read "+f.name+".");};
    rd.readAsArrayBuffer(f);
  });
};
el("mrm").onclick=function(){removeModelFrom(chs[sel]);dbDel(sel);say(members[sel].n+": model removed, using the built-in person.");};

// ---------- loop ----------
var rl=[0,0,0,0],clock=new THREE.Clock(),amber=new THREE.Color(0xffd27a),night=new THREE.Color(0x5a78ff);
function frame(){
  var dt=Math.min(0.05,clock.getDelta()),T=clock.elapsedTime;
  for(var i=0;i<4;i++){
    var c=chs[i],m=members[i],h=m.h,col=i&1,slp=(h>=3||ub[i]===0);
    var ax=col?1.8:-1.8,az0=0.7;
    if(slp){
      c.act=-1;c.goal=-1;
      if(!c.lie){
        var at=Math.abs(c.x-ax)<0.15&&Math.abs(c.z-az0)<0.15&&Math.abs(c.y-fy(i>>1))<0.1;
        if(!c.path.length&&!at)planTo(c,i,ax,az0);else if(!c.path.length&&at)c.lie=true;
      }
    }else{
      if(c.lie){c.lie=false;c.next=1;}
      if(c.f<0.05&&!c.path.length&&c.act<0){
        c.next-=dt;
        if(c.next<=0){
          var rr=Math.random()<0.65?pickRoom():(c.x<0?0:1)+(c.y>1.5?0:2);
          if(Math.random()<0.7&&lvl(members[rr].h)>0.3&&ub[rr]>0){planTo(c,rr,ACT[rr].x,ACT[rr].z);c.goal=rr;}
          else{var sp=spot(rr);planTo(c,rr,sp.x,sp.z);c.goal=-1;}
          c.next=rnd(3,8);
        }
      }
    }
    c.f+=((c.lie?1:0)-c.f)*Math.min(1,dt*2.2);if(Math.abs((c.lie?1:0)-c.f)<0.01)c.f=c.lie?1:0;
    c.mv=false;
    if(c.path.length&&c.f<0.05){
      var w=c.path[0],dx=w.x-c.x,dy=w.y-c.y,dz=w.z-c.z,d=Math.hypot(dx,dy,dz),stp=(h<1?2.3:h<2?1.7:1.2)*dt;
      if(d<=stp){c.x=w.x;c.y=w.y;c.z=w.z;c.path.shift();}
      else{c.x+=dx/d*stp;c.y+=dy/d*stp;c.z+=dz/d*stp;}
      if(Math.abs(dx)+Math.abs(dz)>0.01)c.yaw=angLerp(c.yaw,Math.atan2(dx,dz),Math.min(1,dt*8));
      c.mv=true;
    }
    if(c.goal>=0&&!c.path.length&&c.act<0&&!slp){c.act=c.goal;c.goal=-1;c.actT=rnd(8,13);}
    if(c.act>=0){c.actT-=dt;if(c.actT<=0){c.act=-1;c.next=rnd(1,3);}else if(!c.mv)c.yaw=angLerp(c.yaw,ACT[c.act].yaw,Math.min(1,dt*6));}
    var sx=col?2.6:-2.6,sy=fy(i>>1)+0.64,f=c.f;
    c.g.position.set(c.x+(sx-c.x)*f,c.y+(sy-c.y)*f,c.z+(0.7-c.z)*f);
    c.g.rotation.y=angLerp(c.yaw,col?-Math.PI/2:Math.PI/2,f);
    c.bd.rotation.x=-Math.PI/2*f;
    var P=c.P;
    if(c.mv){
      c.ph+=dt*(h<1?9:h<2?7:5);var sw=Math.sin(c.ph)*0.65;
      P.lL.rotation.x=sw;P.lR.rotation.x=-sw;P.aL.rotation.x=-sw*0.8;P.aR.rotation.x=sw*0.8;
      c.bd.position.y=Math.abs(Math.sin(c.ph))*0.03;
    }else{
      var br=Math.sin(T*1.6+i)*0.04;
      P.lL.rotation.x*=0.8;P.lR.rotation.x*=0.8;P.aL.rotation.x=P.aL.rotation.x*0.8+br;P.aR.rotation.x=P.aR.rotation.x*0.8+br;
      c.bd.position.y=0;c.bd.rotation.z*=0.8;
      if(c.act>=0&&c.f<0.05)doAct(c,T,dt);
    }
    if(c.model){
      var ma=c.model.act,wa=c.f>0.5?(ma.lie||ma.idle):c.mv?ma.walk:c.act===3?ma.dance:c.act===2?(ma.type||ma.idle):c.act===0?(ma.cook||ma.idle):ma.idle;
      if(!wa)wa=ma.idle;
      if(wa&&wa!==c.model.cur){wa.reset().fadeIn(0.25).play();if(c.model.cur)c.model.cur.fadeOut(0.25);c.model.cur=wa;}
      if(c.model.cur&&c.model.cur===ma.walk)c.model.cur.timeScale=(h<1?1.3:h<2?1.0:0.75);
      c.model.mx.update(dt);
    }
    var bt="";
    if(c.bt>0){bt=c.btxt;c.bt-=dt;}
    else if(c.lie)bt=(ub[i]===0&&!expired(i))?"😴":"⚠️";
    else if(c.act>=0)bt=ACT[c.act].em;
    else if(h>=2&&ub[i]>0)bt="😪";
    drawBub(c.bb,bt);
    var al=(h>=3&&ub[i]>0)||(ub[i]===0&&expired(i));if(al&&!pal[i])SND.alert();pal[i]=al;
    if(i===sel&&c.sa!==c.act){c.sa=c.act;info();}
    if(c.lie&&ub[i]===0&&!expired(i)){c.pt+=dt;if(c.pt>1.3){c.pt=0;emit("z",(col?1:-1)*(2.6+1.4*m.sc),fy(i>>1)+1.0,0.7,0.1,0.4,0,2.0,0.3,0.6);}}
    c.nm.sp.material.opacity=(i===sel)?1:0.75;
    // roshni
    rl[i]+=(lvl(h)*ub[i]-rl[i])*Math.min(1,dt*2.5);
    var L=rl[i],sleepMode=ub[i]===0;
    if(fl[i]>0){fl[i]-=dt;L*=(Math.floor(fl[i]*28)%2)?0.25:1;}
    c.g.visible=!members[i].empty;
    lights[i].color.copy(sleepMode?night:amber);
    lights[i].intensity=sleepMode?0.5:L*2.6;
    glows[i].material.opacity=Math.min(1,L*0.9);
    bmats[i].color.setRGB(0.25+0.75*L,0.25+0.7*L,0.2+0.5*L);
    if(members[i].empty){lights[i].intensity=0;glows[i].material.opacity=0;}
  }
  for(var qs=0;qs<4;qs++){
    sws[qs].r.rotation.x+=((ub[qs]>0?-0.32:0.32)-sws[qs].r.rotation.x)*Math.min(1,dt*18);
    sws[qs].led.color.setHex(ub[qs]>0?0xffc866:0x5a7aff);
  }
  var any=function(r){return chs.some(function(c){return c.act===r&&!c.mv;});};
  if(any(1))tvM.color.setHSL((T*0.3)%1,0.6,0.35);else tvM.color.setHex(0x151a2a);
  if(any(2))lap.material.color.setHex(Math.sin(T*9)>0?0x9ad1ff:0x7fbfee);else lap.material.color.setHex(0x2a3550);
  if(any(3)){spkM.color.setHex(Math.sin(T*6)>0?0x8a96c4:0x444c66);beatT-=dt;if(beatT<=0){beatT=0.5;tone(110,0,0.14,"sine",0.06,60);}}else spkM.color.setHex(0x444c66);
  updP(dt);
  renderer.render(scene,camera);
  requestAnimationFrame(frame);
}
// ---------- messages and calls (demo mode: no server yet) ----------
var CL={on:false,me:-1,uidOf:[],roomOf:{}};   // filled in by cloud.js when Firebase is connected
var CM={msgs:{},calls:[],call:null,chat:-1,pend:null},spkOn=true;
try{CM.msgs=JSON.parse(localStorage.getItem("jyot_msgs3d")||"{}")||{};CM.calls=JSON.parse(localStorage.getItem("jyot_calls3d")||"[]")||[];}catch(e){}
function cmSave(){try{localStorage.setItem("jyot_msgs3d",JSON.stringify(CM.msgs));localStorage.setItem("jyot_calls3d",JSON.stringify(CM.calls));}catch(e){}}
var QUICK=["Thinking of you ❤️","Call me when you are free","Are you OK?","Have you eaten?","Good night 🌙"];
var REPLIES=["Love you too ❤️","Yes, all good! 😊","I will call you soon","Okay 👍","Just finished eating"];
function hhmm(ts){var d=new Date(ts);return d.getHours()+":"+("0"+d.getMinutes()).slice(-2);}
function fmtDur(s){return ("0"+Math.floor(s/60)).slice(-2)+":"+("0"+(s%60)).slice(-2);}
function ovShow(p){el("ov").classList.add("on");el("pChat").hidden=(p!=="chat");el("pCall").hidden=(p!=="call");el("ask").hidden=true;}
function ovHide(){el("ov").classList.remove("on");el("pChat").hidden=true;el("pCall").hidden=true;el("ask").hidden=true;}

// messages
function chStatus(){
  var i=CM.chat,m=members[i];
  el("chSub").textContent=ub[i]===0?"Sleeping 😴 They will see this later":m.h>=3?"⚠️ No phone use for 3 hours":m.h<1?"Active now":"Last active "+fmt(m.h)+" ago";
}
function renderMsgs(){
  var box=el("msgs"),a=CL.on?CL.thread(CM.chat):(CM.msgs[CM.chat]||[]);
  box.innerHTML="";
  if(!a.length){var e=document.createElement("div");e.className="bub th";e.textContent="Say hello to "+members[CM.chat].n+" 👋";box.appendChild(e);}
  a.forEach(function(x){
    var d=document.createElement("div");d.className="bub "+(x.me?"me":"th");d.textContent=x.t;
    var t=document.createElement("small");t.textContent=hhmm(x.ts);d.appendChild(t);box.appendChild(d);
  });
  box.scrollTop=box.scrollHeight;
}
function openChat(i){CM.chat=i;el("chName").textContent=members[i].n;chStatus();renderMsgs();ovShow("chat");}
function sendMsg(txt){
  txt=(txt||"").trim();var i=CM.chat;
  if(!txt||i<0)return;
  if(CL.on){CL.send(i,txt);return;}
  (CM.msgs[i]=CM.msgs[i]||[]).push({me:1,t:txt,ts:Date.now()});cmSave();renderMsgs();SND.select();
  if(ub[i]!==0&&members[i].h<3){   // demo: the other person answers after a moment
    setTimeout(function(){
      (CM.msgs[i]=CM.msgs[i]||[]).push({me:0,t:REPLIES[Math.floor(Math.random()*REPLIES.length)],ts:Date.now()});cmSave();
      if(CM.chat===i)renderMsgs();SND.love();
    },rnd(1200,2600));
  }
}
QUICK.forEach(function(q){var b=document.createElement("button");b.className="chip";b.textContent=q;b.onclick=function(){sendMsg(q);};el("chips").appendChild(b);});

// calls
var ringIv=null;
function ringStart(){
  ringStop();
  function r(){tone(440,0,0.35,"sine",0.1);tone(480,0,0.35,"sine",0.1);if(navigator.vibrate){try{navigator.vibrate(300);}catch(e){}}}
  r();ringIv=setInterval(r,2000);
}
function ringStop(){if(ringIv){clearInterval(ringIv);ringIv=null;}}
function callUI(c){
  var rw=el("rwin");
  rw.className="rwin"+((c.state==="on"&&ub[c.i]!==0)?" lit talk":"");
  el("cmName").textContent=members[c.i].n;
  el("cmState").textContent=c.state==="ringing"?(c.incoming?"Incoming "+(c.video?"video":"voice")+" call":"Calling…"):(c.video?"Video call":"Voice call");
  el("cIn").hidden=!(c.state==="ringing"&&c.incoming);
  el("cOut").hidden=(c.state==="ringing"&&c.incoming);
  el("lv").style.display=(c.video&&c.stream&&c.stream.getVideoTracks().length)?"block":"none";
}
function getMedia(video,cb){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){cb(null);return;}
  navigator.mediaDevices.getUserMedia({audio:true,video:video?{facingMode:"user"}:false}).then(cb).catch(function(){cb(null);});
}
function attachStream(c,s){
  c.stream=s;
  if(s&&c.video)el("lv").srcObject=s;
  if(s&&s.getAudioTracks().length){
    try{var a=ac(),src=a.createMediaStreamSource(s),an=a.createAnalyser();an.fftSize=256;src.connect(an);c.an=an;c.buf=new Uint8Array(an.frequencyBinCount);}catch(e){}
  }
  if(!s)say("Camera or microphone was not allowed, so you will not be heard.");
  callUI(c);
}
function connect(c){
  ringStop();c.state="on";c.t0=Date.now();callUI(c);SND.ok();
  c.tm=setInterval(function(){
    el("cmTime").textContent=fmtDur(Math.floor((Date.now()-c.t0)/1000));
    if(c.an){c.an.getByteTimeDomainData(c.buf);var mx=0;for(var k=0;k<c.buf.length;k++)mx=Math.max(mx,Math.abs(c.buf[k]-128));el("micb").style.width=Math.min(100,mx*1.6)+"%";}
  },200);
}
function startCall(i,video,incoming){
  if(CM.call)return;
  var c=CM.call={i:i,video:video,incoming:!!incoming,state:"ringing",stream:null,t0:0,tm:null,to:null,an:null};
  ovShow("call");el("cmTime").textContent="";el("micb").style.width="0";callUI(c);
  if(incoming){ringStart();return;}
  getMedia(video,function(s){
    if(CM.call!==c){if(s)s.getTracks().forEach(function(t){t.stop();});return;}
    attachStream(c,s);ringStart();
    var noAns=(ub[i]===0||members[i].h>=3);   // demo: nobody answers if they are asleep or inactive
    c.to=setTimeout(function(){
      if(CM.call!==c)return;
      if(noAns){el("cmState").textContent="No answer";ringStop();c.to=setTimeout(function(){endCall("missed");},2200);}
      else connect(c);
    },noAns?5000:2800);
  });
}
function endCall(res){
  var c=CM.call;if(!c)return;
  if(c.cloud&&CL.endCall)CL.endCall(c,res);
  ringStop();clearTimeout(c.to);clearInterval(c.tm);
  if(c.stream)c.stream.getTracks().forEach(function(t){t.stop();});
  el("lv").srcObject=null;
  var dur=c.t0?Math.floor((Date.now()-c.t0)/1000):0;
  CM.calls.unshift({i:c.i,video:c.video,inc:c.incoming,res:c.t0?"ok":(res||"missed"),dur:dur,ts:Date.now()});
  CM.calls=CM.calls.slice(0,20);cmSave();CM.call=null;ovHide();renderLog();
  say(c.t0?"Call with "+members[c.i].n+" ended ("+fmtDur(dur)+").":"Call with "+members[c.i].n+": "+(res==="declined"?"declined.":"no answer."));
}
function tryCall(i,video){
  if(CM.call)return;
  if(ub[i]===0){
    el("askT").textContent=members[i].n+" is sleeping 😴";el("askP").textContent="Their light is off. Do you still want to call?";
    CM.pend={i:i,video:video};el("ov").classList.add("on");el("pChat").hidden=true;el("pCall").hidden=true;el("ask").hidden=false;return;
  }
  callNow(i,video);
}
function callNow(i,video){if(CL.on)CL.call(i,video);else startCall(i,video,false);}
function renderLog(){
  var ul=el("clog");ul.innerHTML="";
  if(!CM.calls.length){var e=document.createElement("li");e.textContent="No calls yet.";ul.appendChild(e);return;}
  CM.calls.slice(0,6).forEach(function(x){
    var li=document.createElement("li"),a=document.createElement("span"),b=document.createElement("span");
    a.textContent=(x.inc?"↙ ":"↗ ")+(x.video?"🎥 ":"📞 ")+members[x.i].n+(x.res==="ok"?" "+fmtDur(x.dur):x.res==="declined"?" declined":" no answer");
    b.className="when";b.textContent=hhmm(x.ts);li.appendChild(a);li.appendChild(b);ul.appendChild(li);
  });
}
el("cCall").onclick=function(){tryCall(sel,false);};
el("cVid").onclick=function(){tryCall(sel,true);};
el("cMsg").onclick=function(){openChat(sel);};
el("chBack").onclick=function(){CM.chat=-1;ovHide();};
el("chCall").onclick=function(){var i=CM.chat;ovHide();tryCall(i,false);};
el("chVid").onclick=function(){var i=CM.chat;ovHide();tryCall(i,true);};
el("msgSend").onclick=function(){sendMsg(el("msgIn").value);el("msgIn").value="";};
el("msgIn").onkeydown=function(e){if(e.key==="Enter"){sendMsg(this.value);this.value="";}};
el("cSim").onclick=function(){
  var c=[];for(var r=0;r<4;r++)if(r!==sel&&ub[r]>0&&members[r].h<3)c.push(r);
  startCall(c.length?c[Math.floor(Math.random()*c.length)]:0,Math.random()<0.5,true);
};
el("cAcc").onclick=function(){var c=CM.call;if(!c)return;if(c.cloud){CL.accept(c);return;}ringStop();getMedia(c.video,function(s){if(CM.call!==c){if(s)s.getTracks().forEach(function(t){t.stop();});return;}attachStream(c,s);connect(c);});};
el("cDecl").onclick=function(){var c=CM.call;if(c&&c.cloud){CL.decline(c);return;}endCall("declined");};
el("cEnd").onclick=function(){endCall("ok");};
el("cMute").onclick=function(){var c=CM.call,t=c&&c.stream&&c.stream.getAudioTracks()[0];if(!t)return;t.enabled=!t.enabled;this.textContent=t.enabled?"🎤 Mute":"🔇 Unmute";};
el("cCam").onclick=function(){var c=CM.call,t=c&&c.stream&&c.stream.getVideoTracks()[0];if(!t){say("This is a voice call, so the camera is off.");return;}t.enabled=!t.enabled;el("lv").style.opacity=t.enabled?1:0.15;this.textContent=t.enabled?"📷 Camera":"🚫 Camera off";};
el("cSpk").onclick=function(){spkOn=!spkOn;this.textContent=spkOn?"🔊 Speaker":"🔈 Earpiece";};
el("askGo").onclick=function(){var p=CM.pend;CM.pend=null;el("ask").hidden=true;if(p)callNow(p.i,p.video);else ovHide();};
el("askMsg").onclick=function(){var p=CM.pend;CM.pend=null;if(p)openChat(p.i);else ovHide();};
el("askNo").onclick=function(){CM.pend=null;ovHide();};
renderLog();
startModels();


// settings screen
el("setBtn").onclick=function(){el("mWho").textContent=members[sel].n;el("setOv").classList.add("on");};
el("setBack").onclick=function(){el("setOv").classList.remove("on");};

resize();info();frame();
