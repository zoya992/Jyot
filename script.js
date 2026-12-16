// if something stops the app from starting, say what on the splash screen instead of leaving the lamp there forever
window.__errs=[];
window.addEventListener("error",function(e){try{
  var t=e.target,what;
  if(t&&t!==window){   // a file that did not load: only our own files and our libraries matter (Google's api.js and the like are optional)
    if(t.tagName!=="SCRIPT")return;
    var u=String(t.src||"");
    if(!(u.indexOf(location.host)>=0||/cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|gstatic\.com\/firebasejs/.test(u)))return;
    if(/\/(script2|cloud)\.js/.test(u))return;   // index.html loads these two and retries; it reports them itself if they never arrive
    what="Could not load: "+u.split("/").pop();
  }else what=(e.message||"error")+" ("+String(e.filename||"").split("/").pop()+":"+(e.lineno||"")+")";
  window.__errs.push(what);
  var sp=document.getElementById("splash");if(!sp||sp.style.display==="none"||(sp.classList&&sp.classList.contains("out")))return;
  var m=document.getElementById("spErr");
  if(!m){m=document.createElement("pre");m.id="spErr";m.style.cssText="max-width:92vw;white-space:pre-wrap;word-break:break-word;font-size:12px;margin-top:14px;text-align:left";sp.appendChild(m);}
  m.style.color=window.jyotInk?jyotInk("err"):"#ffb4a8";
  m.textContent="Jyot could not start.\n"+window.__errs.slice(0,4).join("\n")+"\nUpload ALL the files again, then reload.";
}catch(x){}},true);
if(!window.TX){window.TX=function(x){return x;};window.TR=function(x){return x;};}
if(typeof LANG==='undefined'){window.LANG='en';}
if(!window.THREE){document.getElementById("wrap").innerHTML='<p style="padding:20px;color:#f3e9d2">The 3D library did not load. Check your internet, or put three.min.js in this folder.</p>';throw new Error("no three");}

var members=[
 {n:"Mom",h:0.3,skin:0xe8b48a,hair:0x1b1b1b,shirt:0xd9467a,pants:0x7a2a50,sc:.88,dress:1,long:1},
 {n:"Dad",h:1.2,skin:0xd9a07a,hair:0x222222,shirt:0x3b7dd8,pants:0x2c3350,sc:.98},
 {n:"Sister",h:2.4,skin:0xeab890,hair:0x3a2418,shirt:0x8e5bd6,pants:0x3a3f66,sc:.8,long:1},
 {n:"Brother",h:3.4,skin:0xdca682,hair:0x1b1b1b,shirt:0x2fa36b,pants:0x2c3350,sc:.7}
];
function loadNames(){try{var a=JSON.parse(localStorage.getItem("jyot_names3d")||"null");if(a)a.forEach(function(n,i){if(n&&members[i])members[i].n=String(n).slice(0,12);});}catch(e){}}
function saveNames(){try{localStorage.setItem("jyot_names3d",JSON.stringify(members.map(function(m){return m.n;})));}catch(e){}}
loadNames();
var picked=false,sel=0,ub=[.8,.8,.8,.8],ubs=[.8,.8,.8,.8],sleepAt=[0,0,0,0],force=[0,0,0,0],wk=["07:00","07:00","07:00","07:00"];
// ---------- status ("I am at work"): the cartoon goes outside, alerts are paused ----------
var away=[null,null,null,null],awPrev=false;
function isAway(i){var a=away[i];return !!(a&&a.u>Date.now());}
function awayClamp(){for(var i=0;i<4;i++)if(isAway(i)&&members[i].h>0.3)members[i].h=0.3;}   // while out, no "no phone use" alerts
function awMine(){return CL.on?CL.me:0;}
function awKind(t){return /bazaar|market|safar|travel|walk|tahal|gym|run|ghum|park|ride|mall/i.test(t)?"walk":"desk";}
function awSave(){try{var a=away[awMine()];localStorage.setItem("jyot_away",JSON.stringify(a&&a.u>Date.now()?a:null));}catch(e){}}
function loadAway(){
  for(var i=0;i<4;i++)away[i]=null;
  try{var a=JSON.parse(localStorage.getItem("jyot_away")||"null");if(a&&a.u>Date.now()&&typeof a.t==="string")away[awMine()]={t:a.t.slice(0,40),u:+a.u};}catch(e){}
}
function p2(n){return ("0"+n).slice(-2);}
function awUi(){
  if(!el("awForm"))return;
  var i=awMine(),on=isAway(i);
  el("awForm").hidden=on;el("awOn").hidden=!on;
  if(on){var d=new Date(away[i].u);el("awNow").textContent="You are out: “"+away[i].t+"”. Back by "+p2(d.getHours())+":"+p2(d.getMinutes())+". Alerts are paused until then.";}
}
function lvl(h){return Math.max(0.05,1-(h/3)*0.95)}
var NOEL=new Proxy({},{get:function(t,k){if(k in t)return t[k];if(k==="style")return {};if(k==="classList")return {add:function(){},remove:function(){},toggle:function(){},contains:function(){return false;}};return function(){return NOEL;};},set:function(t,k,v){t[k]=v;return true;}});
function el(id){return document.getElementById(id)||NOEL}   // a missing element (old index.html with a new script.js) must not stop the whole app
function rnd(a,b){return a+Math.random()*(b-a)}
function fmt(h){var m=Math.round(h*60);return m<60?m+" min":Math.floor(m/60)+" h "+(m%60)+" min"}
function fy(f){return f?0:3}
function deadline(i){   // in sleep mode: when the family alert starts (2 hours after the wake-up time)
  var p=wk[i].split(":"),d=new Date(sleepAt[i]);
  d.setHours(parseInt(p[0],10),parseInt(p[1],10),0,0);
  if(d.getTime()<=sleepAt[i])d.setDate(d.getDate()+1);
  return d.getTime()+2*3600*1000;
}
function expired(i){
  if(ub[i]!==0)return false;
  if(force[i])return true;
  return Date.now()>deadline(i);
}

// ---------- scene ----------
var cv=el("c"),wrap=el("wrap");
var renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
var scene=new THREE.Scene();
scene.background=new THREE.Color(0x0a1022);
var camera=new THREE.PerspectiveCamera(45,1,0.1,150);
var hemi=new THREE.HemisphereLight(0x5a6aa8,0x1a1f33,0.55);scene.add(hemi);
var mn=new THREE.DirectionalLight(0x9db4ff,0.25);mn.position.set(-6,10,12);scene.add(mn);

function M(c,r){return new THREE.MeshStandardMaterial({color:c,roughness:r==null?0.85:r})}
function B(w,h,d,c,x,y,z,p){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M(c));m.position.set(x,y,z);(p||scene).add(m);return m}
// luxury: gold material and gold boxes
var goldM=new THREE.MeshStandardMaterial({color:0xd9b04c,roughness:0.35,metalness:0.5,emissive:0x2b1f00});
function GB(w,h,d,x,y,z,p){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),goldM);m.position.set(x,y,z);(p||scene).add(m);return m}

var ground=new THREE.Mesh(new THREE.CircleGeometry(40,48),M(0x16261f,1));
ground.rotation.x=-Math.PI/2;ground.position.y=-0.31;scene.add(ground);
var st=[];for(var s=0;s<260;s++){var a=Math.random()*6.283,e=0.25+Math.random()*1.1;st.push(Math.cos(a)*Math.cos(e)*70,Math.sin(e)*70,-Math.abs(Math.sin(a))*Math.cos(e)*70-5);}
var sgm=new THREE.BufferGeometry();sgm.setAttribute("position",new THREE.Float32BufferAttribute(st,3));
var starsP=new THREE.Points(sgm,new THREE.PointsMaterial({color:0xffffff,size:0.35}));scene.add(starsP);
var moon=new THREE.Mesh(new THREE.SphereGeometry(2,20,20),new THREE.MeshBasicMaterial({color:0xf4efd8}));
moon.position.set(22,26,-45);scene.add(moon);
var halo=new THREE.Sprite(new THREE.SpriteMaterial({map:radial("rgba(255,255,255,1)"),color:0x9db4ff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0.5}));
halo.scale.set(16,16,1);halo.position.copy(moon.position);scene.add(halo);   // soft glow around the moon

// house structure: two rooms on each side and a hall with the stairs in the middle, so nobody has to walk through another person's room
var HW=1.75,HX=1.8,OX=6.375;   // HW: how far the rooms moved out; inner walls at x=+-HX, outer walls at x=+-OX
function SX(x){return x<0?x-HW:x+HW;}
B(13.2,0.3,4.2,0xe6e0d2,0,-0.15,0.4);                       // foundation
[-OX,OX].forEach(function(x){B(0.25,6.25,3.45,0xeee4cc,x,3.0,0);});   // outer walls
[[-4.1,0xe3cfc4,3],[4.1,0x6f8fa0,3],[-4.1,0xd9c8a3,0],[4.1,0x8fae9b,0]].forEach(function(r){B(4.8,3,0.2,r[1],r[0],r[2]+1.5,-1.7);});   // back walls of the rooms
[0,3].forEach(function(f){B(3.4,3,0.2,0xe8dfcc,0,f+1.5,-1.7);});   // back wall of the hall
var DR=[];   // the doors: [-1,1] = left or right of the hall, f = floor height
[-1,1].forEach(function(sd){[0,3].forEach(function(f){
  var x=sd*HX;   // wall between a room and the hall, with a doorway at z 0.3 to 1.5
  B(0.2,3,1.9,0xdcd3c3,x,f+1.5,-0.65);B(0.2,3,0.1,0xdcd3c3,x,f+1.5,1.55);B(0.2,0.9,1.2,0xdcd3c3,x,f+2.55,0.9);
  GB(0.26,0.05,1.3,x,f+2.12,0.9);                              // gold trim over the door
  var g=new THREE.Group();g.position.set(x,f,1.5);scene.add(g);   // the door leaf swings round a hinge at its front edge
  B(0.06,2.1,1.2,0x6b4a2b,0,1.05,-0.6,g);GB(0.14,0.1,0.1,0,1.05,-1.0,g);
  DR.push({g:g,s:sd,f:f,o:0});
});});
B(12.5,0.25,2.35,0x8a6f4c,0,2.875,0.425);                       // upper floor (front part, also the landing in the hall)
B(4.55,0.25,0.85,0x8a6f4c,-3.975,2.875,-1.175);B(4.55,0.25,0.85,0x8a6f4c,3.975,2.875,-1.175); // upper floor behind the rooms; the hall stays open for the stairs
B(13.2,0.25,3.6,0xcfc4ae,0,6.125,0);                          // roof slab
[-1,1].forEach(function(s){var r=new THREE.Mesh(new THREE.BoxGeometry(7.3,0.22,4.2),M(0x3b4252));r.rotation.z=-s*0.3;r.position.set(s*3.45,7.05,0);scene.add(r);});
for(var k=0;k<14;k++)B(0.243,(k+1)*0.214,0.8,0x9b8566,-1.7+(k+0.5)*0.243,(k+1)*0.107,-1.15); // stairs, in the hall
var rail=GB(2.8,0.06,0.06,-0.15,2.263,-0.7);rail.rotation.z=0.723;   // gold hand rail along the middle of the stairs (it stops before the bottom and the top, where people step on and off)
[0,3].forEach(function(f){B(12.4,0.07,0.07,0xc9a24a,0,f+0.03,1.6);});

// room furniture
var CX=[-2.35-HW,2.35+HW];
function bed(col,f){
  var s=col?1:-1,bx=s*(3.4+HW),y=fy(f);
  B(1.9,0.3,1.0,0x6a4a2a,bx,y+0.2,0.7);B(1.8,0.16,0.92,0xf1ece0,bx,y+0.43,0.7);
  B(0.4,0.12,0.7,0xffffff,bx+s*0.7,y+0.57,0.7);B(1.0,0.2,0.96,col?0x1f3b5c:0x7b1e3a,bx-s*0.3,y+0.55,0.7);
  B(0.12,0.95,1.0,0x3b2a4a,bx+s*1.0,y+0.7,0.7);GB(0.14,0.06,1.04,bx+s*1.0,y+1.2,0.7);   // velvet headboard with a gold top
}
function plant(x,y,z){B(0.3,0.3,0.3,0x8a5a3a,x,y+0.15,z);var l=new THREE.Mesh(new THREE.SphereGeometry(0.32,12,10),M(0x2e8b57));l.position.set(x,y+0.6,z);scene.add(l);}
for(var r=0;r<4;r++){bed(r&1,r>>1);}
plant(0,3,1.45);   // a plant on the upper hall landing

// every room: a window (moonlight comes in), an AC, a chair and a telephone
var winGlass=[],beams=[],phoneM=[],acLed=[];
var beamTex=(function(){var c=document.createElement("canvas");c.width=16;c.height=64;var g=c.getContext("2d"),gr=g.createLinearGradient(0,0,0,64);gr.addColorStop(0,"rgba(255,255,255,0)");gr.addColorStop(1,"rgba(255,255,255,1)");g.fillStyle=gr;g.fillRect(0,0,16,64);return new THREE.CanvasTexture(c);})();
function chair(x,y,z,col){
  var g=new THREE.Group();g.position.set(x,y,z);scene.add(g);
  B(0.4,0.05,0.4,col,0,0.45,0,g);
  B(0.4,0.45,0.05,col,0,0.7,-0.18,g);
  [[-0.17,-0.17],[0.17,-0.17],[-0.17,0.17],[0.17,0.17]].forEach(function(l){B(0.04,0.43,0.04,0x4a3820,l[0],0.215,l[1],g);});
}
for(var wr=0;wr<4;wr++){
  var wc=wr&1,wf=fy(wr>>1),ws=wc?1:-1,wx=ws*(3.3+HW),tx=ws*(4.0+HW);
  // window on the back wall
  B(1.12,1.12,0.05,0xe9e2d0,wx,wf+1.75,-1.59);
  var gm=new THREE.MeshBasicMaterial({color:0x22305e});winGlass.push(gm);
  var gpl=new THREE.Mesh(new THREE.PlaneGeometry(0.96,0.96),gm);gpl.position.set(wx,wf+1.75,-1.56);scene.add(gpl);
  B(0.04,0.96,0.02,0xe9e2d0,wx,wf+1.75,-1.55);B(0.96,0.04,0.02,0xe9e2d0,wx,wf+1.75,-1.55);
  // light beam falling from the window to the floor
  var bm2=new THREE.MeshBasicMaterial({map:beamTex,color:0x9db4ff,transparent:true,opacity:0.3,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  var bpl=new THREE.Mesh(new THREE.PlaneGeometry(0.95,2.4),bm2);bpl.rotation.x=2.214;bpl.position.set(wx,wf+1.03,-0.6);scene.add(bpl);beams.push(bm2);
  // air conditioner
  B(1.0,0.28,0.2,0xf4f4f0,CX[wc],wf+2.55,-1.5);B(0.9,0.04,0.12,0xd0d4da,CX[wc],wf+2.45,-1.45);
  var acm=new THREE.MeshBasicMaterial({color:0x44ff88});
  var acd=new THREE.Mesh(new THREE.SphereGeometry(0.02,6,6),acm);acd.position.set(CX[wc]+0.4,wf+2.57,-1.39);scene.add(acd);acLed.push(acm);
  // chair under the window, side table with a telephone
  chair(wx,wf,-1.15,0x9b7b52);
  B(0.5,0.4,0.5,0x7a5a3a,tx,wf+0.2,-1.2);
  B(0.24,0.07,0.17,0x1a1a1a,tx,wf+0.435,-1.2);
  var hm=new THREE.MeshBasicMaterial({color:0x1a1a1a});phoneM.push(hm);
  var hsm=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.045,0.06),hm);hsm.position.set(tx,wf+0.5,-1.2);scene.add(hsm);
}
B(1.3,0.06,0.65,0x7a5a3a,-1.6-HW,0.75,-1.2);B(0.06,0.75,0.06,0x5a4228,-2.2-HW,0.37,-1.45);B(0.06,0.75,0.06,0x5a4228,-1.0-HW,0.37,-1.45);
var lap=B(0.45,0.3,0.03,0x9ad1ff,-1.6-HW,1.0,-1.35);lap.material=new THREE.MeshBasicMaterial({color:0x9ad1ff});
var rug=[0x7b1e3a,0x1f3b5c,0x5b3a6b,0x1f5b4b];
for(var q=0;q<4;q++){var rg=new THREE.Mesh(new THREE.CylinderGeometry(0.9,0.9,0.02,28),M(rug[q]));rg.position.set(CX[q&1]+(q&1?-0.9:0.9)*(q&1?1:1)*0.2,fy(q>>1)+0.011,0.2);rg.scale.set(1,1,0.8);scene.add(rg);}


// ---------- luxury details ----------
// marble floors
var tileCv=(function(){
  var c=document.createElement("canvas");c.width=c.height=128;var g=c.getContext("2d");
  g.fillStyle="#efe8d8";g.fillRect(0,0,128,128);g.fillStyle="#d7cdb8";g.fillRect(0,0,64,64);g.fillRect(64,64,64,64);
  g.strokeStyle="rgba(120,110,95,.18)";g.lineWidth=1;
  for(var k=0;k<7;k++){g.beginPath();g.moveTo(Math.random()*128,0);g.bezierCurveTo(Math.random()*128,40,Math.random()*128,80,Math.random()*128,128);g.stroke();}
  g.strokeStyle="#c9a24a";g.lineWidth=2;g.strokeRect(1,1,126,126);
  return c;
})();
function floorTile(w,d,x,y,z,rx,rz){
  var t=new THREE.CanvasTexture(tileCv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,rz);
  var m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({map:t,roughness:0.3,metalness:0.1}));
  m.rotation.x=-Math.PI/2;m.position.set(x,y,z);scene.add(m);return m;
}
floorTile(12.5,3.2,0,0.004,0,8.33,2.13);
floorTile(13.1,0.9,0,0.004,2.05,8.73,0.6);
floorTile(12.5,2.35,0,3.004,0.425,8.33,1.57);
floorTile(4.55,0.85,-3.975,3.004,-1.175,3.03,0.57);
floorTile(4.55,0.85,3.975,3.004,-1.175,3.03,0.57);
// gold edge on the upper floor and a gold roof ridge
GB(12.5,0.1,0.04,0,2.875,1.62);
GB(0.3,0.14,4.3,0,8.2,0);
// gold ring around every rug
for(var q2=0;q2<4;q2++){var gr2=new THREE.Mesh(new THREE.CylinderGeometry(0.98,0.98,0.012,28),goldM);gr2.position.set(CX[q2&1]+(q2&1?-0.18:0.18),fy(q2>>1)+0.008,0.2);gr2.scale.set(1,1,0.8);scene.add(gr2);}
// every room: wall panelling, gold rail and skirting, curtains, a painting, a chandelier ring
var curtC=[0x7b1e3a,0x1f3b5c,0x5b3a6b,0x1f5b4b];
var artC=[["#1f3b5c","#c9a24a","#f4e6b8"],["#7b1e3a","#e8c48a","#fff3d6"],["#1f5b4b","#d9c58a","#f4efd8"],["#5b3a6b","#e0b0a0","#fff0e0"]];
function artTex(a,b,c){
  var cv2=document.createElement("canvas");cv2.width=96;cv2.height=72;var g=cv2.getContext("2d"),gr=g.createLinearGradient(0,0,96,72);
  gr.addColorStop(0,a);gr.addColorStop(1,b);g.fillStyle=gr;g.fillRect(0,0,96,72);
  g.fillStyle=c;g.beginPath();g.arc(62,28,16,0,6.283);g.fill();g.fillStyle="rgba(255,255,255,.25)";g.fillRect(0,50,96,6);
  return new THREE.CanvasTexture(cv2);
}
for(var lx=0;lx<4;lx++){
  var lc=lx&1,lf=fy(lx>>1),ls=lc?1:-1,lwx=ls*(3.3+HW),cxx=CX[lc];
  B(4.3,0.85,0.03,0xf3eee2,cxx,lf+0.55,-1.585);
  GB(4.3,0.05,0.05,cxx,lf+1.0,-1.575);
  GB(4.3,0.12,0.06,cxx,lf+0.06,-1.57);
  [-1,1].forEach(function(k){B(0.22,1.35,0.1,curtC[lx],lwx+k*0.68,lf+1.62,-1.5);});
  GB(1.8,0.04,0.04,lwx,lf+2.33,-1.5);
  GB(0.98,0.74,0.04,ls*(1.6+HW),lf+1.75,-1.58);
  var pm=new THREE.Mesh(new THREE.PlaneGeometry(0.86,0.62),new THREE.MeshBasicMaterial({map:artTex(artC[lx][0],artC[lx][1],artC[lx][2])}));
  pm.position.set(ls*(1.6+HW),lf+1.75,-1.555);scene.add(pm);
  var chr=new THREE.Mesh(new THREE.TorusGeometry(0.3,0.022,8,24),goldM);chr.rotation.x=Math.PI/2;chr.position.set(cxx,lf+2.62,0);scene.add(chr);
  for(var cd=0;cd<6;cd++){var ca=cd/6*6.283,cs=new THREE.Mesh(new THREE.SphereGeometry(0.035,6,6),new THREE.MeshBasicMaterial({color:0xffe9b0}));cs.position.set(cxx+Math.cos(ca)*0.3,lf+2.66,Math.sin(ca)*0.3);scene.add(cs);}
}
// garden: stone path, trimmed trees, lamp posts
B(2.4,0.04,5.5,0xd3cab6,0,-0.29,5.2);
[[-8.6,1.0],[8.6,1.0],[-7.8,4.4],[7.8,4.4]].forEach(function(t){
  B(0.2,0.8,0.2,0x5a3a22,t[0],0.1,t[1]);
  var f1=new THREE.Mesh(new THREE.SphereGeometry(0.95,14,12),M(0x2e7d4f));f1.position.set(t[0],1.35,t[1]);scene.add(f1);
  var f2=new THREE.Mesh(new THREE.SphereGeometry(0.6,12,10),M(0x3a9560));f2.position.set(t[0],2.2,t[1]);scene.add(f2);
});
var lampG=[];
[[-1.6,3.6],[1.6,3.6],[-1.6,6.4],[1.6,6.4]].forEach(function(p){
  GB(0.06,1.3,0.06,p[0],0.34,p[1]);
  var lb=new THREE.Mesh(new THREE.SphereGeometry(0.13,10,8),new THREE.MeshBasicMaterial({color:0xffe2a0}));lb.position.set(p[0],1.05,p[1]);scene.add(lb);
  var lg=new THREE.Sprite(new THREE.SpriteMaterial({map:radial("rgba(255,220,150,1)"),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0.8}));
  lg.scale.set(1.5,1.5,1);lg.position.set(p[0],1.05,p[1]);scene.add(lg);lampG.push(lg);
});

// ---------- activity props ----------
B(1.5,0.9,0.6,0x8a7a66,-1.6-HW,3.45,-1.3);                       // kitchen counter (Mom)
B(0.5,0.03,0.4,0x222222,-1.6-HW,3.91,-1.3);
var pot=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.17,0.2,14),M(0x9aa0a8,.4));pot.position.set(-1.6-HW,4.02,-1.3);scene.add(pot);
// a TV on the inner wall of every room; the person can play a video of their own on it
var TVS=[],tvHit=[];
[0,1,2,3].forEach(function(r){
  var s=(r&1)?1:-1,f=fy(r>>1);
  B(0.06,0.75,1.15,0x111111,s*(0.2+HW),f+1.35,-0.4);
  var m=new THREE.MeshBasicMaterial({color:0x151a2a});
  var mesh=new THREE.Mesh(new THREE.BoxGeometry(0.02,0.62,1.0),m);mesh.position.set(s*(0.24+HW),f+1.35,-0.4);mesh.userData.tv=r;scene.add(mesh);tvHit.push(mesh);
  TVS[r]={m:m,mesh:mesh,vid:null,tex:null,url:null,on:false};
});
var tvM=TVS[1].m;   // Dad's TV also glows while he is "watching TV"
// what each room is used for: where to stand, which way to face
var ACT=[
 {x:-1.6-HW,z:-0.7,yaw:Math.PI,em:"🍳",txt:"cooking dinner 🍳"},
 {x:1.4+HW,z:-0.4,yaw:-Math.PI/2,em:"📺",txt:"watching TV 📺"},
 {x:-1.6-HW,z:-0.55,yaw:Math.PI,em:"💻",txt:"studying on the laptop 💻"},
 {x:1.6+HW,z:0.4,yaw:0,em:"🎵",txt:"dancing to music 🎵"}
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
function master(a){   // everything goes through a compressor, so loud sounds stay clean
  if(!a._m){var c=a.createDynamicsCompressor();c.threshold.value=-18;c.knee.value=24;c.ratio.value=6;c.attack.value=0.003;c.release.value=0.2;c.connect(a.destination);a._m=c;}
  return a._m;
}
function tone(f,t,d,type,vol,slide){
  if(!soundOn||!userActed)return;var a=ac();if(!a)return;
  var o=a.createOscillator(),g=a.createGain(),t0=a.currentTime+t;
  o.type=type||"sine";o.frequency.setValueAtTime(f,t0);
  if(slide)o.frequency.exponentialRampToValueAtTime(slide,t0+d);
  g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(vol||0.12,t0+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t0+d);
  o.connect(g);g.connect(master(a));o.start(t0);o.stop(t0+d+0.05);
}
var SND={
  click:function(on){tone(on?1200:700,0,0.05,"square",0.05);tone(on?1800:500,0.04,0.06,"square",0.04);},
  ok:function(){[523,659,784,1047].forEach(function(f,i){tone(f,i*0.1,0.35,"sine",0.12);});},
  love:function(){tone(660,0,0.15,"sine",0.12);tone(880,0.12,0.3,"sine",0.12);},
  alert:function(){tone(880,0,0.15,"triangle",0.14);tone(660,0.2,0.2,"triangle",0.14);tone(880,0.4,0.15,"triangle",0.14);},
  select:function(){tone(520,0,0.07,"sine",0.07);},
  bell:function(){tone(1568,0,0.55,"sine",0.15);tone(1175,0.3,0.7,"sine",0.15);}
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
  var sx0=(swi&1)?0.75+HW:-0.75-HW,sy0=fy(swi>>1)+1.4;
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
function drawName(o,txt,bd){o.bd=bd||"";txt=TX(txt)+(bd?" "+bd:"");var g=o.c.getContext("2d");g.clearRect(0,0,256,64);g.font="bold 34px system-ui,sans-serif";g.textAlign="center";g.fillStyle="#fff";g.shadowColor="#000";g.shadowBlur=6;g.fillText(txt,128,44);o.sp.material.map.needsUpdate=true;}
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

function drawStatus(o,txt){
  if(o.t===txt)return;o.t=txt;
  if(!txt){o.sp.visible=false;return;}
  var g=o.c.getContext("2d"),fs=30;g.clearRect(0,0,512,64);
  do{g.font="bold "+fs+"px system-ui,sans-serif";fs-=2;}while(g.measureText(txt).width>470&&fs>14);
  var w=Math.min(500,g.measureText(txt).width+26);
  g.fillStyle="rgba(20,28,60,0.78)";g.beginPath();g.roundRect?g.roundRect(256-w/2,8,w,48,22):g.rect(256-w/2,8,w,48);g.fill();
  g.textAlign="center";g.fillStyle="#ffe9b0";g.fillText(txt,256,44);
  o.sp.material.map.needsUpdate=true;o.sp.visible=true;
}
// where each person stands when they are outside, and a little desk to work at
function awaySpot(i){return {x:(i&1)?3.3:-3.3,z:(i>>1)?5.6:3.5,yaw:(i&1)?-Math.PI/2:Math.PI/2};}
var deskG=[];
for(var di=0;di<4;di++)(function(i){
  var g=new THREE.Group(),sg=(i&1)?-1:1,s=awaySpot(i);
  B(0.5,0.05,0.95,0x7a5a3a,0,0.62,0,g);
  [[-0.2,-0.4],[0.2,-0.4],[-0.2,0.4],[0.2,0.4]].forEach(function(l){B(0.05,0.6,0.05,0x5a3a22,l[0],0.3,l[1],g);});
  B(0.3,0.02,0.4,0x2a3550,-sg*0.02,0.66,0,g);
  B(0.02,0.28,0.38,0x9ad1ff,sg*0.12,0.82,0,g);
  g.position.set(s.x+sg*0.62,-0.27,s.z);g.visible=false;scene.add(g);deskG.push(g);
})(di);
var chs=[];
for(var n=0;n<4;n++){
  var pp=person(members[n]),nm=sprite(1.5,0.375,256,64),bb=sprite(0.55,0.55,64,64),sl=sprite(2.6,0.325,512,64);
  pp.g.add(nm.sp);pp.g.add(bb.sp);pp.g.add(sl.sp);sl.sp.position.y=2.52;sl.sp.visible=false;
  nm.sp.position.y=2.05;bb.sp.position.y=2.5;
  drawName(nm,members[n].n);drawBub(bb,"");
  pp.g.userData.c=n;scene.add(pp.g);
  var col=n&1,asl=members[n].h>=3;
  chs.push({i:n,g:pp.g,bd:pp.bd,P:pp.P,nm:nm,bb:bb,sl:sl,out:false,leaving:false,returning:false,kind:"desk",wt:0,
    x:asl?(col?1.8+HW:-1.8-HW):rnd(col?1+HW:-3-HW,col?3+HW:-1-HW),y:fy(n>>1),z:asl?0.7:rnd(-0.3,1.1),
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
function fixMat(m){   // metal materials turn black here (the house has nothing to reflect), so make them matt
  if(!m)return;
  if(m.metalness!==undefined){m.metalness=Math.min(m.metalness,0.05);m.metalnessMap=null;}
  if(m.roughness!==undefined){m.roughness=Math.max(m.roughness,0.7);m.roughnessMap=null;}
  if(m.emissive&&m.emissiveIntensity!==undefined&&m.map&&m.emissive.getHex()===0){m.emissive.copy(m.color);m.emissiveMap=m.map;m.emissiveIntensity=0.18;}   // a little self-light, so the texture never goes pitch black
  m.needsUpdate=true;
}
function applyModel(i,scn,clips){
  var c=chs[i];removeModelFrom(c);
  if(!c.cart)c.cart=c.bd.children.slice();
  scn.traverse(function(o){if(o.isMesh){o.frustumCulled=false;(Array.isArray(o.material)?o.material:[o.material]).forEach(fixMat);}});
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

// where somebody is: in a room (0..3), in the hall, or outside. Every trip goes room -> door -> hall (-> stairs) -> door -> room.
// r = the target room 0..3, or -1 for "the hall, ground floor".
function planTo(c,r,tx,tz){
  c.gateWait=undefined;   // a new plan cancels any wait at a door
  var gate=c.vis&&r>=0&&chs.indexOf(c)!==r;c.vis=false;   // only a visit the person asked for rings the bell
  var p=[],tf=r<0?1:r>>1,tc=r<0?-1:(r&1);   // floors are as everywhere: 0 = upper (y 3), 1 = ground (y 0)
  var outside=c.z>1.75||c.y<-0.1,inHall=!outside&&Math.abs(c.x)<HX-0.05;
  var cf=outside?1:(c.y>1.5?0:1),cc=(outside||inHall)?-1:(c.x<0?0:1),side=0;
  if(cc>=0&&cf===tf&&cc===tc){p.push({x:tx,y:fy(tf),z:tz});c.path=p;return;}   // same room
  if(cc>=0){   // out of my room through its door
    var s0=cc?1:-1;side=s0;
    p.push({x:s0*(HX+0.9),y:fy(cf),z:0.9,dr:1},{x:s0*HX,y:fy(cf),z:0.9,dr:1},{x:s0*(HX-0.6),y:fy(cf),z:0.9,dr:1});
  }
  if(cf!==tf){   // the stairs: bottom on the left, top on the right
    if(cf===1){p.push({x:-1.5,y:0,z:0.9},{x:-1.55,y:0,z:-0.72},{x:-1.55,y:0.15,z:-1.15},{x:1.55,y:2.98,z:-1.15},{x:1.4,y:3,z:-0.3},{x:1.2,y:3,z:0.9});side=1;}
    else{p.push({x:1.2,y:3,z:0.5},{x:1.4,y:3,z:-0.3},{x:1.55,y:2.98,z:-1.15},{x:-1.55,y:0.15,z:-1.15},{x:-1.55,y:0,z:-0.72},{x:-1.2,y:0,z:0.9});side=-1;}
  }
  if(tc>=0){   // across the hall and in through the target room's door
    var ts=tc?1:-1;
    if(side!==ts)p.push({x:ts*(HX-0.6),y:fy(tf),z:0.9});
    if(gate)p.push({x:ts*(HX-0.6),y:fy(tf),z:0.9,gate:r});
    p.push({x:ts*HX,y:fy(tf),z:0.9,dr:1},{x:ts*(HX+0.9),y:fy(tf),z:0.9,dr:1});
  }
  p.push({x:tx,y:fy(tf),z:tz});c.path=p;
}
function spot(r){
  var z,x;
  if(r&1){z=rnd(-0.4,1.1);x=z<0.15?rnd(0.8+HW,4.0+HW):rnd(0.8+HW,2.3+HW);}
  else{z=rnd(-1.0,1.1);x=z<0.15?rnd(-4.0-HW,-0.8-HW):rnd(-2.3-HW,-0.8-HW);}
  return {x:x,z:z};
}
function pickRoom(){var ok=[];for(var r=0;r<4;r++)if(lvl(members[r].h)>0.3&&ub[r]>0&&!members[r].empty&&!isAway(r))ok.push(r);return ok.length?ok[Math.floor(Math.random()*ok.length)]:0;}
function bubble(c,t,s){c.btxt=t;c.bt=s;}
// ---------- TV: the person plays a video of their own (stays on this phone) ----------
var tvCur=-1;
function tvStop(r){
  var t=TVS[r];
  if(t.vid){try{t.vid.pause();t.vid.removeAttribute("src");t.vid.load();}catch(e){}}
  if(t.url){try{URL.revokeObjectURL(t.url);}catch(e){}}
  if(t.tex){try{t.tex.dispose();}catch(e){}}
  t.m.map=null;t.m.needsUpdate=true;t.m.color.setHex(0x151a2a);t.vid=null;t.tex=null;t.url=null;t.on=false;
}
function tvOffAll(){TVS.forEach(function(t,r){if(t.vid)tvStop(r);});el("tvBox").hidden=true;}
function tvPlay(r,file){
  var t=TVS[r];tvStop(r);
  var v=document.createElement("video");v.setAttribute("playsinline","");v.playsInline=true;v.loop=true;v.preload="auto";
  t.url=URL.createObjectURL(file);v.src=t.url;t.vid=v;
  t.tex=new THREE.VideoTexture(v);t.tex.minFilter=THREE.LinearFilter;t.tex.magFilter=THREE.LinearFilter;
  t.m.map=t.tex;t.m.color.setHex(0xffffff);t.m.needsUpdate=true;t.on=true;
  var bad=function(){if(TVS[r].vid!==v)return;say("The video could not be played. Try another file.");tvStop(r);tvUi();};
  v.onerror=bad;
  var p=v.play();if(p&&p.catch)p.catch(bad);
}
function tvUi(){
  if(tvCur<0)return;
  var t=TVS[tvCur],call=!!CM.call;
  el("tvWho").textContent=members[tvCur].n;
  el("tvPlay").hidden=!t.vid;el("tvOff").hidden=!t.vid;
  el("tvPlay").textContent=(t.vid&&t.vid.paused)?"▶ Play":"⏸ Pause";
  el("tvHint").textContent=call?"TV is off while you are on a call.":t.vid?"Playing on your TV. It plays only on your phone.":"Choose a video from your phone to watch it here. It plays only on your phone.";
}
function tvOpen(r){
  if(CL.on&&r!==CL.me){say("You can only use your own TV.");return;}
  tvCur=r;tvUi();el("tvBox").hidden=false;
}
el("tvPick").onclick=function(){if(CM.call){tvUi();return;}el("tvFile").click();};
el("tvFile").onchange=function(){
  var f=this.files&&this.files[0];this.value="";
  if(!f||tvCur<0)return;
  if(CM.call){tvUi();return;}
  if(!/^video\//.test(f.type)&&!/\.(mp4|webm|mkv|mov|3gp|m4v)$/i.test(f.name)){say("Please choose a video file.");return;}
  tvPlay(tvCur,f);tvUi();
};
el("tvPlay").onclick=function(){var t=TVS[tvCur];if(!t||!t.vid)return;if(t.vid.paused){var p=t.vid.play();if(p&&p.catch)p.catch(function(){});}else t.vid.pause();setTimeout(tvUi,50);};
el("tvOff").onclick=function(){if(tvCur>=0)tvStop(tvCur);tvUi();};
el("tvClose").onclick=function(){el("tvBox").hidden=true;};

// ---------- door bell ----------
function bellPolicy(){try{var v=localStorage.getItem("jyot_bell");return v==="family"||v==="none"?v:"ask";}catch(e){return "ask";}}
window.bellPolicy=bellPolicy;
function canWander(i,rr){return rr===i||(bellPolicy()==="family"&&(!CL.on||rr===CL.me));}   // wandering cartoons never ring a bell
var bellQ=[],bellCur=null,bellTm=null;
window.bellPrompt=function(who,cb,key){bellQ.push({w:who,cb:cb,k:key});bellNext();};
window.bellCancel=function(key){
  bellQ=bellQ.filter(function(j){return j.k!==key;});
  if(bellCur&&bellCur.k===key){var j=bellCur;bellCur=null;clearTimeout(bellTm);el("bellBox").hidden=true;bellNext();}
};
function bellNext(){
  if(bellCur||!bellQ.length)return;
  var j=bellCur=bellQ.shift();
  el("bellWho").textContent=j.w;el("bellBox").hidden=false;SND.bell();
  if(window.navigator&&navigator.vibrate)try{navigator.vibrate([200,100,200]);}catch(e){}
  var end=function(ok){if(bellCur!==j)return;bellCur=null;clearTimeout(bellTm);el("bellBox").hidden=true;try{j.cb(ok);}catch(e){}bellNext();};
  el("bellYes").onclick=function(){end(true);};
  el("bellNo").onclick=function(){end(false);};
  bellTm=setTimeout(function(){end(false);},25000);
}
function gateAsk(c,r){   // the cartoon stands at a room door and rings
  var v=chs.indexOf(c),tok=c.gateTok=(c.gateTok||0)+1;
  c.gateWait=r;SND.bell();bubble(c,"🔔",4);
  var fin=function(ok){
    if(c.gateTok!==tok||c.gateWait!==r)return;
    c.gateWait=undefined;
    if(ok){bubble(c,"👋",1.5);return;}
    bubble(c,"🚫",2);var sp=spot(v);planTo(c,v,sp.x,sp.z);c.next=6;   // turn away, go back to my own room
  };
  var pol=bellPolicy();
  if(CL.on){
    if(members[r].empty||!CL.uidOf[r]){fin(true);return;}   // nobody lives there
    if(v===CL.me&&CL.bell){CL.bell(r,fin);return;}
    fin(pol==="family"&&r===CL.me);return;
  }
  if(pol==="family"){fin(true);return;}
  if(pol==="none"){fin(false);return;}
  window.bellPrompt(members[v].n,fin);   // demo: the owner is on this same phone
}
function onStairs(c){return c.y>0.2&&c.y<2.9&&Math.abs(c.z+1.15)<0.3;}
function angLerp(a,b,t){var d=((b-a+Math.PI*3)%(Math.PI*2))-Math.PI;return a+d*t;}

// ---------- camera ----------
var az=0.3,elv=0.13,zoom=1,target=new THREE.Vector3(0,3.2,0);
function place(){
  var asp=cv.clientWidth/Math.max(1,cv.clientHeight);
  var r0=Math.max(12.5,19.5/asp)*zoom;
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
  var targets=chs.map(function(c){return c.g;}).concat(bulbs,boxes,swHit,tvHit);
  var hits=ray.intersectObjects(targets,true),room=-1,i;
  for(i=0;i<hits.length;i++){
    var o=hits[i].object,ci=owner(o);
    if(o.userData.tv!==undefined){tvOpen(o.userData.tv);return;}
    if(o.userData.bulb!==undefined){toggleBulb(o.userData.bulb);return;}
    if(o.userData.sw!==undefined){toggleBulb(o.userData.sw);return;}
    if(ci>=0){sel=ci;picked=true;SND.select();el("hrs").value=Math.min(4,members[sel].h);info();return;}
    if(o.userData.room!==undefined&&room<0)room=o.userData.room;
  }
  if(room>=0){
    var c=chs[sel];
    if(members[sel].h>=3||ub[sel]===0){say(members[sel].n+" is asleep. Wake them up or press “I am OK” first.");return;}
    if(onStairs(c))return;
    var sp=spot(room);c.act=-1;c.goal=-1;SND.select();c.vis=true;planTo(c,room,sp.x,sp.z);c.next=12;bubble(c,"👟",1.5);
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
function pickBar(){
  var box=el("pick");if(!box)return;
  if(!box.children.length){
    for(var i=0;i<4;i++)(function(i){
      var b=document.createElement("button");b.className="alt";b.setAttribute("role","tab");b.id="pk"+i;
      b.onclick=function(){if(CL.on&&members[i].empty)return;sel=i;picked=true;SND.select();el("hrs").value=Math.min(4,members[sel].h);info();};
      box.appendChild(b);
    })(i);
  }
  for(var j=0;j<4;j++){
    var e=el("pk"+j);if(!e)continue;
    var off=CL.on&&members[j].empty;
    var bs=badgeStr(j),sg=members[j].n+"|"+off+"|"+bs;
    if(e._s!==sg){
      e._s=sg;e.textContent="";
      var s1=document.createElement("span");s1.textContent=members[j].n+(off?" ·":"");e.appendChild(s1);
      if(bs){var s2=document.createElement("span");s2.className="bdg";s2.textContent=" "+bs;e.appendChild(s2);}
    }
    e.classList.toggle("ring",ringing(j));
    e.disabled=!!off;e.classList.toggle("on",j===sel);e.setAttribute("aria-selected",j===sel?"true":"false");
  }
}
function info(){
  pickBar();
  var own=CL.on?(sel===CL.me):(sel===0);   // in the demo, Mom is "me"
  if(el("act"))el("act").hidden=own;                 // call, video, message, thinking of you: only for other people
  if(el("own"))el("own").hidden=!own;                // I am OK, room light, wake-up time: only for me
  if(el("actHint"))el("actHint").hidden=!own;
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
  if(!own&&ub[sel]>0&&m.h<3)t+=" Their light is on.";
  if(isAway(sel)){var ad=new Date(away[sel].u);t=m.n+" is out: “"+away[sel].t+"” until "+p2(ad.getHours())+":"+p2(ad.getMinutes())+". Alerts are paused until then.";}
  awUi();
  el("info").textContent=t;
  var cc=el("cCall"),alertNow=ub[sel]>0&&m.h>=3;
  if(cc){cc.classList.toggle("red",alertNow);cc.textContent=alertNow?"📞 Call now":"📞 Call";}
}
function say(s){el("toast").textContent=s;var t=el("setToast");if(t)t.textContent=s;}
function applyName(i,nm){   // also used by cloud.js for the other family members
  nm=String(nm||"").trim().slice(0,12);
  if(!nm||members[i].n===nm)return;
  members[i].n=nm;drawName(chs[i].nm,nm,badgeStr(i));
  if(i===sel)info();
  if(CM.chat===i)el("chName").textContent=nm;
}
el("hrs").oninput=function(e){members[sel].h=parseFloat(e.target.value);info();};
function iAmOk(i){
  if(CL.pushStatus)setTimeout(CL.pushStatus,50);
  members[i].h=0;if(i===sel)el("hrs").value=0;if(ub[i]===0)ub[i]=ubs[i]||0.8;force[i]=0;info();
  bubble(chs[i],"🪔",2.2);SND.ok();burst("spark",i);say("The light is back on. Family can see: "+members[i].n+" is OK.");
  NT.close("warn");VO.stop();alertLoop();
}
el("ok").onclick=function(){iAmOk(sel);};
el("miss").onclick=function(){if(CL.on&&sel!==CL.me&&CL.send)CL.send(sel,"Thinking of you ❤️");bubble(chs[sel],"❤️",2.2);SND.love();burst("heart",sel);say("❤️ Sent to "+members[sel].n+": Thinking of you.");};
el("awSet").onclick=function(){
  var i=awMine(),t=el("awTxt").value.trim().slice(0,40);
  if(!t){say("Write what you are doing, for example: I am at work.");return;}
  var hrs=parseFloat(el("awHrs").value)||1;
  away[i]={t:t,u:Date.now()+hrs*3600000};awSave();el("awTxt").value="";
  if(CL.pushStatus)setTimeout(CL.pushStatus,50);
  SND.ok();info();say("You are out: “"+t+"”. Alerts are paused for "+hrs+" h.");
};
el("awBack").onclick=function(){
  var i=awMine();away[i]=null;awSave();
  if(CL.pushStatus)setTimeout(CL.pushStatus,50);
  SND.ok();info();say("🏠 Welcome back!");
};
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
function awayStep(c,i,aw,dt){
  c.act=-1;c.goal=-1;c.lie=false;
  var s=awaySpot(i);
  if(aw){
    c.returning=false;c.kind=awKind(away[i].t);
    if(!c.out&&!c.leaving&&c.f<0.05&&!c.path.length){   // walk down to the ground floor, out through the front, to my spot
      c.leaving=true;
      planTo(c,-1,0,1.3);
      c.path.push({x:0,y:0,z:2.45},{x:0,y:-0.27,z:2.6},{x:s.x,y:-0.27,z:s.z});
    }
    if(c.leaving&&!c.path.length){c.leaving=false;c.out=true;c.wt=0;}
    if(c.out&&c.kind==="walk"&&!c.path.length&&c.f<0.05){   // taking a walk around the spot
      c.wt-=dt;if(c.wt<=0){c.wt=rnd(2,5);c.path.push({x:s.x+rnd(-1.2,1.2),y:-0.27,z:s.z+rnd(-0.9,0.9)});}
    }
  }else{   // time is up, or "I am back": walk home
    if(!c.returning&&(c.out||c.leaving)){
      c.returning=true;c.out=false;c.leaving=false;
      var sp=spot(i);planTo(c,i,sp.x,sp.z);
      c.path.unshift({x:0,y:-0.27,z:2.6},{x:0,y:0,z:2.4},{x:0,y:0,z:1.4});   // up the front step and in
    }
    if(c.returning&&!c.path.length&&c.f<0.05){c.returning=false;c.next=rnd(1,3);}
  }
}
function frame(){
  var dt=Math.min(0.05,clock.getDelta()),T=clock.elapsedTime;
  if(CM.call&&TVS.some(function(t){return t.vid;}))tvOffAll();   // a call switches every TV off
  for(var i=0;i<4;i++){
    var c=chs[i],m=members[i],col=i&1;
    if(isAway(i)&&m.h>0.3)m.h=0.3;
    var h=m.h,slp=(h>=3||ub[i]===0),aw=isAway(i),busy=aw||c.out||c.leaving||c.returning;
    var ax=col?1.8+HW:-1.8-HW,az0=0.7;
    if(i===awMine()&&aw!==awPrev){awPrev=aw;awUi();info();}   // my time ran out, or I just went out
    if(busy)awayStep(c,i,aw,dt);
    else if(slp){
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
          if(!canWander(i,rr))rr=i;
          if(Math.random()<0.7&&lvl(members[rr].h)>0.3&&ub[rr]>0){planTo(c,rr,ACT[rr].x,ACT[rr].z);c.goal=rr;}
          else{var sp=spot(rr);planTo(c,rr,sp.x,sp.z);c.goal=-1;}
          c.next=rnd(3,8);
        }
      }
    }
    c.f+=((c.lie?1:0)-c.f)*Math.min(1,dt*2.2);if(Math.abs((c.lie?1:0)-c.f)<0.01)c.f=c.lie?1:0;
    c.mv=false;
    if(c.path.length&&c.f<0.05&&c.gateWait===undefined){
      var w=c.path[0],dx=w.x-c.x,dy=w.y-c.y,dz=w.z-c.z,d=Math.hypot(dx,dy,dz),stp=(h<1?2.3:h<2?1.7:1.2)*dt;
      if(d<=stp){c.x=w.x;c.y=w.y;c.z=w.z;c.path.shift();if(w.gate!==undefined)gateAsk(c,w.gate);}
      else{c.x+=dx/d*stp;c.y+=dy/d*stp;c.z+=dz/d*stp;}
      if(Math.abs(dx)+Math.abs(dz)>0.01)c.yaw=angLerp(c.yaw,Math.atan2(dx,dz),Math.min(1,dt*8));
      c.mv=true;
    }
    if(c.goal>=0&&!c.path.length&&c.act<0&&!slp){c.act=c.goal;c.goal=-1;c.actT=rnd(8,13);}
    if(c.act>=0){c.actT-=dt;if(c.actT<=0){c.act=-1;c.next=rnd(1,3);}else if(!c.mv)c.yaw=angLerp(c.yaw,ACT[c.act].yaw,Math.min(1,dt*6));}
    var sx=col?2.6+HW:-2.6-HW,sy=fy(i>>1)+0.64,f=c.f;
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
    if(c.out&&aw&&!c.mv&&c.kind==="desk"){   // typing at the little desk outside
      c.yaw=angLerp(c.yaw,awaySpot(i).yaw,Math.min(1,dt*6));
      P.aL.rotation.x=-1.15+Math.sin(T*14)*0.08;P.aR.rotation.x=-1.15+Math.sin(T*14+2)*0.08;
    }
    deskG[i].visible=c.out&&aw&&c.kind==="desk"&&!members[i].empty;
    drawStatus(c.sl,aw&&!members[i].empty?away[i].t:"");
    c.bb.sp.position.y=aw?2.95:2.5;
    var bt="";
    if(c.bt>0){bt=c.btxt;c.bt-=dt;}
    else if(aw)bt=(c.kind==="walk")?"🚶":"💼";
    else if(c.lie)bt=(ub[i]===0&&!expired(i))?"😴":"⚠️";
    else if(c.act>=0)bt=ACT[c.act].em;
    else if(h>=2&&ub[i]>0)bt="😪";
    drawBub(c.bb,bt);
    var al=(h>=3&&ub[i]>0)||(ub[i]===0&&expired(i));if(al&&!pal[i])SND.alert();pal[i]=al;
    if(i===sel&&c.sa!==c.act){c.sa=c.act;info();}
    if(c.lie&&ub[i]===0&&!expired(i)){c.pt+=dt;if(c.pt>1.3){c.pt=0;emit("z",(col?1:-1)*(2.6+HW+1.4*m.sc),fy(i>>1)+1.0,0.7,0.1,0.4,0,2.0,0.3,0.6);}}
    c.nm.sp.material.opacity=(i===sel)?1:0.75;
    // roshni
    rl[i]+=(lvl(h)*ub[i]*(aw?0.2:1)-rl[i])*Math.min(1,dt*2.5);
    var L=rl[i],sleepMode=ub[i]===0;
    if(fl[i]>0){fl[i]-=dt;L*=(Math.floor(fl[i]*28)%2)?0.25:1;}
    c.g.visible=!members[i].empty;
    lights[i].color.copy(sleepMode?night:amber);
    lights[i].intensity=(sleepMode?0.5:L*2.6)*(dayNow?0.5:1);
    glows[i].material.opacity=Math.min(1,L*0.9)*(dayNow?0.2:1);
    bmats[i].color.setRGB(0.25+0.75*L,0.25+0.7*L,0.2+0.5*L);
    if(members[i].empty){lights[i].intensity=0;glows[i].material.opacity=0;}
  }
  for(var qs=0;qs<4;qs++){
    sws[qs].r.rotation.x+=((ub[qs]>0?-0.32:0.32)-sws[qs].r.rotation.x)*Math.min(1,dt*18);
    sws[qs].led.color.setHex(ub[qs]>0?0xffc866:0x5a7aff);
  }
  DR.forEach(function(d){
    // a door opens only for someone really going through it (a waypoint of their route is the doorway), or standing in it; passing by in the hall does not open it
    var near=chs.some(function(c){
      if(c.out||c.lie||!c.g.visible||c.gateWait!==undefined)return false;
      if(Math.abs(c.y-d.f)>1.3)return false;
      var dx=Math.abs(c.x-d.s*HX),dz=Math.abs(c.z-0.9);
      if(dx<0.55&&dz<0.8&&Math.abs(c.y-d.f)<0.6)return true;   // standing in the doorway
      var w0=c.path[0],w1=c.path[1];
      var go=(w0&&w0.dr&&w0.x*d.s>0)||(w1&&w1.dr&&w1.x*d.s>0&&!w0.gate);   // heading for this door
      return !!go&&dx<2.4&&dz<1.3;
    });
    d.o+=((near?1:0)-d.o)*Math.min(1,dt*6);
    d.g.rotation.y=-d.s*d.o*1.45;   // swings into the room, so the hall and the stairs stay clear
  });
  var ringI=(CM.call&&CM.call.state==="ringing")?CM.call.i:-1;   // the telephone blinks while it rings
  for(var pq=0;pq<4;pq++){phoneM[pq].color.setHex(pq===ringI&&Math.sin(T*16)>0?0xff3344:0x1a1a1a);acLed[pq].color.setHex(ub[pq]>0?0x44ff88:0x1d3a2a);}
  avTick(T);
  var any=function(r){return chs.some(function(c){return c.act===r&&!c.mv;});};
  if(!TVS[1].on){if(any(1))tvM.color.setHSL((T*0.3)%1,0.6,0.35);else tvM.color.setHex(0x151a2a);}
  if(any(2))lap.material.color.setHex(Math.sin(T*9)>0?0x9ad1ff:0x7fbfee);else lap.material.color.setHex(0x2a3550);
  if(any(3)){beatT-=dt;if(beatT<=0){beatT=0.5;tone(110,0,0.14,"sine",0.06,60);}}
  updP(dt);
  renderer.render(scene,camera);
  requestAnimationFrame(frame);
}
// script2.js: the second half of the app (messages, calls, settings, alerts, first start). script.js must load before it.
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
    var t=document.createElement("small");t.textContent=hhmm(x.ts)+(x.me?" "+(seenMsg(CM.chat,x)?"✓✓":"✓"):"");d.appendChild(t);box.appendChild(d);
  });
  box.scrollTop=box.scrollHeight;
  if(!el("pChat").hidden&&el("ov").classList.contains("on"))markRead(CM.chat);   // reading it now
}
function openChat(i){CM.chat=i;el("chName").textContent=members[i].n;chStatus();renderMsgs();ovShow("chat");markRead(i);}

// ---------- marks on a name: unread messages, a call, a missed call, sent and seen ----------
var BSX=null,SEENTS=[0,0,0,0],SEENAT=[0,0,0,0],badgeSig="";
function BS(){   // the state is kept on this phone; the demo and the cloud family each have their own
  if(!BSX){
    try{BSX=JSON.parse(localStorage.getItem("jyot_badges")||"null");}catch(e){BSX=null;}
    if(!BSX||typeof BSX!=="object")BSX={};
    ["c","d"].forEach(function(k){
      if(!BSX[k]||typeof BSX[k]!=="object")BSX[k]={};
      if(!Array.isArray(BSX[k].lr))BSX[k].lr=[0,0,0,0];
      if(!Array.isArray(BSX[k].ms))BSX[k].ms=[0,0,0,0];
      if(!BSX[k].t0)BSX[k].t0=Date.now();   // messages from before this do not count as unread
    });
  }
  return BSX[CL.on?"c":"d"];
}
function bsSave(){try{localStorage.setItem("jyot_badges",JSON.stringify(BSX));}catch(e){}}
function thr(i){return CL.on?CL.thread(i):(CM.msgs[i]||[]);}
function unreadN(i){var b=BS(),lr=Math.max(b.lr[i]||0,b.t0),n=0;thr(i).forEach(function(x){if(!x.me&&x.ts>lr)n++;});return n;}
function seenMsg(i,x){return CL.on?x.ts<=SEENTS[i]:!!x.seen;}
function ringing(i){var c=CM.call;return !!(c&&c.i===i&&c.state==="ringing"&&c.incoming);}
function badgeStr(i){
  var p=[],c=CM.call,b=BS();
  if(c&&c.i===i)p.push(c.state==="ringing"&&!c.incoming?"📞…":"📞");
  else{
    var n=unreadN(i),m=b.ms[i]||0;
    if(n)p.push("💬"+(n>9?"9+":n));
    if(m)p.push("📵"+(m>9?"9+":m));
    if(!n&&!m){
      var a=thr(i),l=a.length?a[a.length-1]:null;
      if(l&&l.me){if(!seenMsg(i,l))p.push("✓");else if(Date.now()-SEENAT[i]<30000)p.push("✓✓");}
    }
  }
  return p.join(" ");
}
function markRead(i){
  if(i<0||i>3)return;
  var b=BS(),mx=b.lr[i]||0;
  thr(i).forEach(function(x){if(!x.me&&x.ts>mx)mx=x.ts;});
  if(mx!==(b.lr[i]||0)||b.ms[i]){b.lr[i]=mx;b.ms[i]=0;bsSave();}
  if(CL.on&&CL.markSeen)CL.markSeen(i);
  badges();
}
function badges(){
  for(var i=0;i<4;i++){
    var b=badgeStr(i);
    try{if(chs[i]&&chs[i].nm&&chs[i].nm.bd!==b)drawName(chs[i].nm,members[i].n,b);}catch(e){}
  }
  pickBar();
  if(window.CL&&CL.updMem)try{CL.updMem();}catch(e){}
}
function badgeTick(){hnShow();var s=[0,1,2,3].map(badgeStr).join("|");if(s!==badgeSig){badgeSig=s;badges();}}
// ---------- house name, shown above the house ----------
var HN={demo:"",cloud:"",shown:null,sp:null,c:null,tex:null};
try{HN.demo=(localStorage.getItem("jyot_house")||"").slice(0,24);}catch(e){}
(function(){
  // a nameplate board fixed in the front gable of the roof: it belongs to the house and does not float
  var c=document.createElement("canvas");c.width=512;c.height=128;
  var tex=new THREE.CanvasTexture(c);
  var gp=new THREE.Group();gp.position.set(0,6.95,2.12);gp.visible=false;scene.add(gp);
  var wood=new THREE.Mesh(new THREE.BoxGeometry(3.3,0.9,0.1),new THREE.MeshLambertMaterial({color:0x2e1d0e}));gp.add(wood);
  var gold=new THREE.MeshLambertMaterial({color:0xd8a93a,emissive:0x3a2a08});
  [[3.4,0.07,0,0.47],[3.4,0.07,0,-0.47],[0.07,0.9,1.665,0],[0.07,0.9,-1.665,0]].forEach(function(q){var m=new THREE.Mesh(new THREE.BoxGeometry(q[0],q[1],0.14),gold);m.position.set(q[2],q[3],0.02);gp.add(m);});
  var face=new THREE.Mesh(new THREE.PlaneGeometry(3.1,0.775),new THREE.MeshBasicMaterial({map:tex,transparent:true}));face.position.z=0.056;gp.add(face);
  HN.sp=gp;HN.c=c;HN.tex=tex;
})();
function hnText(){return (CL.on?HN.cloud:HN.demo)||"";}
function hnShow(){
  var t=hnText();if(t===HN.shown)return;HN.shown=t;
  if(!HN.sp)return;
  HN.sp.visible=!!t;
  if(!t)return;
  var g=HN.c.getContext("2d"),s=64;
  g.clearRect(0,0,512,128);
  g.font="bold "+s+"px system-ui,sans-serif";
  while(g.measureText(t).width>480&&s>22){s-=4;g.font="bold "+s+"px system-ui,sans-serif";}
  g.textAlign="center";g.textBaseline="middle";
  g.shadowColor="rgba(0,0,0,0.75)";g.shadowBlur=10;g.lineWidth=6;g.strokeStyle="rgba(20,14,0,0.85)";
  g.strokeText(t,256,66);g.shadowBlur=0;g.fillStyle="#f3d27a";g.fillText(t,256,66);
  HN.tex.needsUpdate=true;
}
window.setHouseName=function(t){HN.cloud=String(t||"").slice(0,24);hnShow();hnUi();};   // cloud.js calls this when the family's house name arrives
function hnCan(){return !CL.on||CL.adm===CL.me;}
function hnUi(){
  var inp=el("hnIn"),b=el("hnBtn"),h=el("hnHint");if(!inp)return;
  var can=hnCan();
  inp.disabled=!can;b.disabled=!can;
  h.textContent=can?"Shown above the house.":"Only the admin can change the house name.";
  if(document.activeElement!==inp)inp.value=hnText();
}
el("hnBtn").onclick=function(){
  var t=el("hnIn").value.replace(/\s+/g," ").trim().slice(0,24);
  if(!hnCan()){say("Only the admin can change the house name.");return;}
  if(!CL.on){HN.demo=t;try{localStorage.setItem("jyot_house",t);}catch(e){}hnShow();hnUi();say(t?"House name saved.":"House name removed.");return;}
  if(!CL.setHouse){say("Could not save the house name.");return;}
  CL.setHouse(t,function(ok){say(ok?(t?"House name saved.":"House name removed."):"Could not save the house name.");});
};
hnShow();hnUi();
function rrOn(){try{return localStorage.getItem("jyot_rr")!=="0";}catch(e){return true;}}
function rrUi(){var b=el("rrBtn");if(b)b.textContent=rrOn()?"✓✓ Read receipts: on":"✓✓ Read receipts: off";}
el("rrBtn").onclick=function(){try{localStorage.setItem("jyot_rr",rrOn()?"0":"1");}catch(e){}rrUi();};
rrUi();
function sendMsg(txt){
  txt=(txt||"").trim();var i=CM.chat;
  if(!txt||i<0)return;
  if(CL.on){CL.send(i,txt);return;}
  (CM.msgs[i]=CM.msgs[i]||[]).push({me:1,t:txt,ts:Date.now()});cmSave();renderMsgs();SND.select();
  if(ub[i]!==0&&members[i].h<3){   // demo: the other person answers after a moment
    setTimeout(function(){
      (CM.msgs[i]||[]).forEach(function(x){if(x.me)x.seen=true;});SEENAT[i]=Date.now();
      (CM.msgs[i]=CM.msgs[i]||[]).push({me:0,t:TX(REPLIES[Math.floor(Math.random()*REPLIES.length)]),ts:Date.now()});cmSave();
      if(CM.chat===i)renderMsgs();SND.love();
    },rnd(1200,2600));
  }
}
QUICK.forEach(function(q){var b=document.createElement("button");b.className="chip";b.textContent=q;b.onclick=function(){sendMsg(TX(q));};el("chips").appendChild(b);});

// calls
var ringIv=null;
function bell(f,t,d,v){tone(f,t,d,"sine",v);tone(f*2,t,d*0.6,"sine",v*0.35);tone(f*3,t,d*0.3,"triangle",v*0.12);}
// Incoming voice call: a warm, rising tune. Incoming video call: a brighter, faster tune.
// Both are loud and repeat until the call is answered. The caller hears a softer "ringing" sound.
var TUNE={
  voice:{gap:2500,v:0.7,notes:[[659,0,.2],[784,.18,.2],[880,.36,.2],[784,.54,.2],[659,.72,.2],[784,.9,.2],[1047,1.08,.7],[880,1.5,.25],[1047,1.68,.8]],bass:[[262,0,.6],[196,.9,.6],[262,1.5,.9]]},
  video:{gap:2300,v:0.7,notes:[[784,0,.14],[988,.14,.14],[1175,.28,.14],[988,.42,.14],[1175,.56,.14],[1319,.7,.14],[1568,.84,.5],[1319,1.2,.14],[1568,1.34,.14],[1976,1.48,.7]],bass:[[196,0,.5],[247,.7,.5],[196,1.34,.8]]}
};
function ringStart(){
  ringStop();
  var c=CM.call,inc=!!(c&&c.incoming),vid=!!(c&&c.video),tn=vid?TUNE.video:TUNE.voice;
  function r(){
    if(inc){
      tn.notes.forEach(function(n){bell(n[0],n[1],n[2],tn.v);});
      tn.bass.forEach(function(n){tone(n[0],n[1],n[2],"sine",tn.v*0.6);});
      if(navigator.vibrate){try{navigator.vibrate([400,150,400,150,700]);}catch(e){}}
    }else{
      bell(523,0,0.55,0.28);bell(659,0.3,0.7,0.28);
    }
  }
  r();ringIv=setInterval(r,inc?tn.gap:2800);
}
function ringStop(){if(ringIv){clearInterval(ringIv);ringIv=null;}}
function callUI(c){
  var rw=el("rwin");
  rw.className="rwin"+((c.state==="on"&&ub[c.i]!==0)?" lit talk":"")+(c.state==="on"?" on":"")+((c.state==="ringing"&&c.incoming)?" ring":"");
  avSet(c.i);
  el("cmName").textContent=members[c.i].n;
  el("cmState").textContent=c.state==="ringing"?(c.incoming?"Incoming "+(c.video?"video":"voice")+" call":"Calling…"):(c.video?"Video call":"Voice call");
  el("cIn").hidden=!(c.state==="ringing"&&c.incoming);
  el("cOut").hidden=(c.state==="ringing"&&c.incoming);
  var hv=!!(c.video&&c.stream&&c.stream.getVideoTracks().length);
  el("lv").style.display=hv?"block":"none";
  el("cFlip").style.display=hv?"":"none";
}
function lowPref(){try{return localStorage.getItem("jyot_lowdata")==="1";}catch(e){return false;}}
function lowData(){   // the person turned it on, or the phone says the network is 2G
  var c=navigator.connection||navigator.mozConnection||navigator.webkitConnection;
  return lowPref()||!!(c&&/(^|-)2g$/.test(c.effectiveType||""));
}
var camFace="user";   // "user" = front camera, "environment" = back camera
function mediaConstraints(video){
  var a={echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1};
  if(!video)return {audio:a,video:false};
  var low=lowData();   // small video, so a weak network can carry it
  return {audio:a,video:{facingMode:camFace,width:{ideal:low?160:480},height:{ideal:low?120:360},frameRate:{ideal:low?8:20,max:low?10:24}}};
}
function getMedia(video,cb){
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){cb(null);return;}
  navigator.mediaDevices.getUserMedia(mediaConstraints(video)).then(cb).catch(function(){
    // the camera may be refused, but the microphone can still work
    navigator.mediaDevices.getUserMedia({audio:true,video:false}).then(cb).catch(function(){cb(null);});
  });
}
function netNote(t){var n=el("cmNet");if(n)n.textContent=t||"";}
function fillHelp(ol){
  ol.textContent="";
  var L=[];
  if(PERM.inApp())L.push("This link is open inside another app. Tap ⋮ and choose Open in Chrome.");
  L.push("Tap the 🔒 icon next to the web address.","Tap Permissions, then turn on Microphone.","Reload the page and try again.","Still blocked? Open the phone Settings > Apps > Chrome > Permissions > Microphone > Allow.");
  L.forEach(function(t){var li=document.createElement("li");li.textContent=t;ol.appendChild(li);});
}
function micWarn(c,s){
  var hasA=!!(s&&s.getAudioTracks().length),w=el("micWarn");
  el("micRow").style.display=hasA?"":"none";el("mhint").style.display=hasA?"":"none";
  w.hidden=hasA;
  if(hasA){el("cHelp").hidden=true;return;}
  el("mwWhy").textContent=PERM.inApp()?"This link is open inside another app. Open it in Chrome.":"The microphone is not allowed for this site.";
}
function attachStream(c,s){
  c.stream=s;
  if(s&&c.video)el("lv").srcObject=s;
  if(s&&s.getAudioTracks().length){
    try{var a=ac(),src=a.createMediaStreamSource(s),an=a.createAnalyser();an.fftSize=256;src.connect(an);c.an=an;c.buf=new Uint8Array(an.frequencyBinCount);}catch(e){}
  }
  micWarn(c,s);
  if(s&&c.video&&!s.getVideoTracks().length)say("The camera was not allowed, so only voice works.");
  callUI(c);
}
function connect(c){
  ringStop();c.state="on";c.t0=Date.now();callUI(c);SND.ok();
  if(c.cloud&&window.qosStart)qosStart(c);
  c.tm=setInterval(function(){
    el("cmTime").textContent=fmtDur(Math.floor((Date.now()-c.t0)/1000));
    if(c.micOffShown&&remLevel(c)>0.12){c.micOffShown=false;netNote("");}
    if(c.an){c.an.getByteTimeDomainData(c.buf);var mx=0;for(var k=0;k<c.buf.length;k++)mx=Math.max(mx,Math.abs(c.buf[k]-128));el("micb").style.width=Math.min(100,mx*1.6)+"%";}
  },200);
}
function startCall(i,video,incoming){
  if(CM.call)return;
  tvOffAll();   // no TV during a call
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
  camFace="user";
  var c=CM.call;if(!c)return;
  if(c.cloud&&CL.endCall)CL.endCall(c,res);
  ringStop();clearTimeout(c.to);clearInterval(c.tm);
  if(c.stream)c.stream.getTracks().forEach(function(t){t.stop();});
  el("lv").srcObject=null;el("micWarn").hidden=true;netNote("");el("micRow").style.display="";el("mhint").style.display="";
  var dur=c.t0?Math.floor((Date.now()-c.t0)/1000):0;
  CM.calls.unshift({i:c.i,video:c.video,inc:c.incoming,res:c.t0?"ok":(res||"missed"),dur:dur,ts:Date.now()});
  CM.calls=CM.calls.slice(0,20);cmSave();CM.call=null;ovHide();renderLog();
  if(c.incoming&&!c.t0&&(res||"missed")==="missed"){var bm=BS();bm.ms[c.i]=(bm.ms[c.i]||0)+1;bsSave();}   // a missed call: a mark on their name
  badges();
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
function callNow(i,video){var bc=BS();if(bc.ms[i]){bc.ms[i]=0;bsSave();}if(CL.on)CL.call(i,video);else startCall(i,video,false);}
function renderLog(){
  var ul=el("clog");ul.innerHTML="";
  if(!CM.calls.length){var e=document.createElement("li");e.textContent="No calls yet.";ul.appendChild(e);return;}
  CM.calls.slice(0,6).forEach(function(x,idx){
    var li=document.createElement("li"),a=document.createElement("span"),b=document.createElement("span");
    a.textContent=(x.inc?"↙ ":"↗ ")+(x.video?"🎥 ":"📞 ")+members[x.i].n+(x.res==="ok"?" "+fmtDur(x.dur):x.res==="declined"?" declined":" no answer");
    b.className="rt";var wh=document.createElement("span");wh.className="when";wh.textContent=hhmm(x.ts);
    var dl=document.createElement("button");dl.className="alt xdel";dl.textContent="✕";dl.setAttribute("aria-label","Delete this call");
    dl.onclick=function(){CM.calls.splice(idx,1);cmSave();renderLog();};
    b.appendChild(wh);b.appendChild(dl);li.appendChild(a);li.appendChild(b);ul.appendChild(li);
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
el("cFlip").onclick=function(){   // switch between the front and the back camera, without ending the call
  var c=CM.call,old=c&&c.stream&&c.stream.getVideoTracks()[0],b=this;
  if(!old||!navigator.mediaDevices)return;
  var was=camFace,want=(was==="user")?"environment":"user",wasOn=old.enabled;
  b.disabled=true;
  function vc(face,exact){var v=mediaConstraints(true).video;v.facingMode=exact?{exact:face}:face;return {audio:false,video:v};}
  function swap(nt){
    nt.enabled=wasOn;
    try{c.stream.removeTrack(old);}catch(e){}
    c.stream.addTrack(nt);
    el("lv").srcObject=c.stream;
    var snd=c.pc&&c.pc.getSenders?c.pc.getSenders().filter(function(x){return x.track&&x.track.kind==="video";})[0]:null;
    if(snd&&snd.replaceTrack)snd.replaceTrack(nt).catch(function(){});
    old=nt;
  }
  old.stop();   // some phones cannot open two cameras at once
  navigator.mediaDevices.getUserMedia(vc(want,true)).then(function(s){
    camFace=want;swap(s.getVideoTracks()[0]);b.disabled=false;
  }).catch(function(){
    // no other camera (or it is busy): go back to the one that worked
    navigator.mediaDevices.getUserMedia(vc(was,false)).then(function(s){
      swap(s.getVideoTracks()[0]);say("This phone has no other camera.");
    }).catch(function(){say("Could not switch the camera.");}).then(function(){b.disabled=false;});
  });
};
// ---------- where the call sound goes: speaker, headset (Bluetooth or earphones) or earpiece ----------
// The browser decides what it lets a web page choose. Where it offers the outputs, the buttons work and a headset is picked on its own.
var OUT={dev:[],sel:"auto",sup:false,on:false};
function outKind(d){
  var l=String(d.label||"").toLowerCase();
  if(/bluetooth|headset|headphone|earphone|earbud|buds|airpod|hands.?free|wired|usb|a2dp/.test(l))return "bt";
  if(/earpiece|receiver|handset/.test(l))return "ear";
  if(/speaker/.test(l))return "spk";
  return d.deviceId==="default"?"def":"";
}
function outFind(k){for(var i=0;i<OUT.dev.length;i++)if(OUT.dev[i].k===k)return OUT.dev[i];return null;}
function outUi(){[["cSpk","spk"],["cBt","bt"],["cEar","ear"]].forEach(function(p){el(p[0]).className=(OUT.sel===p[1])?"":"alt";});}
function outSet(k,quiet){
  if(!OUT.sup){if(!quiet)say("This phone’s browser cannot choose the sound output. Earphones and Bluetooth switch on by themselves. Use the volume keys.");return;}
  var d=outFind(k);if(!d&&k==="spk")d=outFind("def");
  if(!d){if(!quiet)say(k==="bt"?"No Bluetooth or earphones found.":k==="ear"?"This phone does not offer the earpiece to the browser.":"No speaker found.");return;}
  el("rv").setSinkId(d.id).then(function(){OUT.sel=k;spkOn=(k==="spk");outUi();}).catch(function(){if(!quiet)say("Could not switch the sound.");});
}
function outAuto(){   // an earphone or Bluetooth device that joins takes over; when it leaves the speaker comes back
  var bt=outFind("bt");
  if(bt&&OUT.sel!=="bt")outSet("bt",true);
  else if(!bt&&OUT.sel==="bt")outSet("spk",true);
}
function outScan(cb){
  var rv=el("rv");OUT.sup=!!(rv&&typeof rv.setSinkId==="function");
  if(!OUT.sup||!navigator.mediaDevices||!navigator.mediaDevices.enumerateDevices){OUT.dev=[];outUi();return;}
  navigator.mediaDevices.enumerateDevices().then(function(ds){
    OUT.dev=ds.filter(function(d){return d.kind==="audiooutput";}).map(function(d){return {id:d.deviceId,k:outKind(d)};});
    outUi();if(cb)cb();
  }).catch(function(){});
}
el("cSpk").onclick=function(){outSet("spk");};
el("cBt").onclick=function(){outSet("bt");};
el("cEar").onclick=function(){outSet("ear");};
try{if(navigator.mediaDevices&&navigator.mediaDevices.addEventListener)navigator.mediaDevices.addEventListener("devicechange",function(){if(CM.call)outScan(outAuto);});}catch(e){}
setInterval(function(){   // a call began or ended, by whatever way
  var on=!!CM.call;
  if(on&&!OUT.on){OUT.on=true;OUT.sel="auto";outUi();outScan(outAuto);}
  else if(!on&&OUT.on){OUT.on=false;OUT.sel="auto";spkOn=true;outUi();try{var rv=el("rv");if(OUT.sup&&rv.setSinkId)rv.setSinkId("").catch(function(){});}catch(e){}}
},700);
el("askGo").onclick=function(){var p=CM.pend;CM.pend=null;el("ask").hidden=true;if(p)callNow(p.i,p.video);else ovHide();};
el("askMsg").onclick=function(){var p=CM.pend;CM.pend=null;if(p)openChat(p.i);else ovHide();};
el("askNo").onclick=function(){CM.pend=null;ovHide();};
renderLog();
startModels();


// settings screen
el("setBtn").onclick=function(){setShow("");menuUi();csUi();el("mWho").textContent=members[sel].n;el("nWho").textContent=members[sel].n;el("nmIn").value=members[sel].n;markTheme();updNt();el("setOv").classList.add("on");};
var SETK=["lang","name","family","sec","notif","calls","look","about"],setPage="";
function setShow(p){
  setPage=p||"";
  el("setMenu").hidden=!!setPage;
  SETK.forEach(function(k){el("sp_"+k).hidden=(k!==setPage);});
  el("setTitle").textContent=setPage?el("mr_"+setPage).getAttribute("data-t"):"Settings";
  el("setBody").scrollTop=0;
  el("setToast").textContent="";
}
SETK.forEach(function(k){el("mr_"+k).onclick=function(){setShow(k);};});
function menuUi(){   // the short status text and red dots on the settings menu
  try{hnUi();}catch(e){}
  try{
    function v(id,t){var e=el("mv_"+id);if(e)e.textContent=t;}
    function dot(id,on){var e=el("md_"+id);if(e)e.hidden=!on;}
    v("lang",(window.LANGS&&LANGS[LANG])?LANGS[LANG].name:"English");
    v("name",members[awMine()].n);
    var n=0;for(var i=0;i<4;i++)if(!members[i].empty)n++;
    v("family",CL.on?n+" of 4 joined":"Not joined");dot("family",!CL.on);
    v("sec",lkData()?"App lock: on":"App lock: off");
    var np=NT.perm();v("notif",np==="granted"?"On":"Off");dot("notif",np==="default"||np==="denied");
    v("look",themeMode==="day"?"Day":themeMode==="night"?"Night":"Auto");
    v("about","Version 1.0");
    if(typeof PERM!=="undefined"&&PERM.mic)PERM.mic(function(st){
      v("calls",st==="granted"?"Mic ✓":st==="denied"?"Mic blocked":"Mic: not asked");dot("calls",st==="denied"||st==="prompt");
    });
  }catch(e){}
}
window.menuUi=menuUi;
el("setBack").onclick=function(){if(setPage){setShow("");menuUi();}else el("setOv").classList.remove("on");};

// change a name
el("nmSave").onclick=function(){
  if(CL.on&&sel!==CL.me){say("You can only change your own name.");return;}
  var v=el("nmIn").value.trim();
  if(!v){say("Type a name first.");return;}
  applyName(sel,v);if(!CL.on)saveNames();
  el("nWho").textContent=members[sel].n;el("mWho").textContent=members[sel].n;
  say("Name saved: "+members[sel].n+".");
};

// day / night / auto
var dayNow=false;
var themeMode="auto";try{themeMode=localStorage.getItem("jyot_theme")||"auto";}catch(e){}
function isDay(){if(themeMode==="day")return true;if(themeMode==="night")return false;var h=new Date().getHours();return h>=6&&h<18;}
function markTheme(){[["thAuto","auto"],["thDay","day"],["thNight","night"]].forEach(function(p){el(p[0]).className=(themeMode===p[1])?"":"alt";});if(window.menuUi)menuUi();}
function applyTheme(){
  var d=isDay();
  document.body.classList.toggle("day",d);
  scene.background.setHex(d?0x8fcdf2:0x0a1022);
  ground.material.color.setHex(d?0x3f7d4a:0x16261f);
  hemi.color.setHex(d?0xcfe8ff:0x5a6aa8);hemi.groundColor.setHex(d?0x6a7a58:0x1a1f33);hemi.intensity=d?0.7:0.55;dayNow=d;
  mn.color.setHex(d?0xfff1cc:0x9db4ff);mn.intensity=d?0.4:0.45;
  starsP.visible=!d;
  moon.material.color.setHex(d?0xffe07a:0xf4efd8);
  halo.material.color.setHex(d?0xffd45a:0x9db4ff);halo.material.opacity=d?0.55:0.5;
  for(var w=0;w<4;w++){winGlass[w].color.setHex(d?0xbfe6ff:0x22305e);beams[w].color.setHex(d?0xffe9a8:0x9db4ff);beams[w].opacity=d?0.1:0.32;}
  lampG.forEach(function(s){s.visible=!d;});
}
function setTheme(m){themeMode=m;try{localStorage.setItem("jyot_theme",m);}catch(e){}markTheme();applyTheme();}
function bellUi(){
  var p=bellPolicy();[["bpAsk","ask"],["bpFam","family"],["bpNo","none"]].forEach(function(q){el(q[0]).className=(p===q[1])?"":"alt";});
}
[["bpAsk","ask"],["bpFam","family"],["bpNo","none"]].forEach(function(q){el(q[0]).onclick=function(){try{localStorage.setItem("jyot_bell",q[1]);}catch(e){}bellUi();};});
bellUi();
el("thAuto").onclick=function(){setTheme("auto");};
el("thDay").onclick=function(){setTheme("day");};
el("thNight").onclick=function(){setTheme("night");};
setInterval(function(){if(themeMode==="auto")applyTheme();},60000);
applyTheme();

// cartoon face in the call screen: it talks while the other person talks
function hx(n){return "#"+("000000"+n.toString(16)).slice(-6);}
function avSet(i){
  var m=members[i],h=hx(m.hair);
  el("avHead").setAttribute("fill",hx(m.skin));el("avNeck").setAttribute("fill",hx(m.skin));
  ["avHair","avHairB","avB1","avB2"].forEach(function(id){el(id).setAttribute("fill",h);});
  el("avShirt").setAttribute("fill",hx(m.shirt));
  el("avHairB").style.display=m.long?"":"none";
}
function remLevel(c){
  if(!c.ran)return 0;
  c.ran.getByteTimeDomainData(c.rbuf);var mx=0;
  for(var k=0;k<c.rbuf.length;k++)mx=Math.max(mx,Math.abs(c.rbuf[k]-128));
  return Math.min(1,mx/60);
}
var avLev=0;
function avTick(T){
  var c=CM.call;if(!c||el("pCall").hidden)return;
  var slp=ub[c.i]===0,lev=0;
  if(c.state==="on"&&!slp)lev=c.cloud?remLevel(c):Math.max(0,Math.sin(T*9)*Math.sin(T*2.3)*0.9+0.15);
  avLev+=(lev-avLev)*0.45;
  var mo=el("avMouth");mo.setAttribute("ry",(2.5+avLev*13).toFixed(1));mo.setAttribute("rx",(15-avLev*4).toFixed(1));
  var ey=(slp||(T%3.6)<0.12)?1.2:8;
  el("avE1").setAttribute("ry",ey);el("avE2").setAttribute("ry",ey);
  el("avZ").style.display=slp?"":"none";
  el("rwin").firstElementChild.style.transform="translateY("+(-avLev*4).toFixed(1)+"px)";
}

// notifications for new messages and calls (shown when the app is in the background)
var NT={reg:null,
  ok:function(){return ("Notification" in window)&&("serviceWorker" in navigator)&&location.protocol!=="file:";},
  perm:function(){return NT.ok()?Notification.permission:"unsupported";},
  init:function(){
    if(!NT.ok())return;
    navigator.serviceWorker.register("sw.js").then(function(){return navigator.serviceWorker.ready;}).then(function(r){NT.reg=r;}).catch(function(){});
  },
  ask:function(cb){
    if(!NT.ok()){cb();return;}
    try{var p=Notification.requestPermission(function(){cb();});if(p&&p.then)p.then(function(){cb();});}catch(e){cb();}
  },
  show:function(title,body,tag,urgent,force){
    if(NT.perm()!=="granted"||!NT.reg)return;
    if(!force&&!document.hidden)return;   // when the app is open, the alert inside the app is enough
    title=TX(title);body=TR(body);
    try{NT.reg.showNotification(title,{body:body,tag:tag,renotify:true,vibrate:urgent?[300,150,300,150,300]:[150],requireInteraction:!!urgent});}catch(e){}
  },
  close:function(tag){
    if(!NT.reg)return;
    try{NT.reg.getNotifications({tag:tag}).then(function(l){l.forEach(function(n){n.close();});});}catch(e){}
  }
};
function updNt(){if(window.menuUi)setTimeout(menuUi,0);
  var p=NT.perm(),m=el("ntMsg"),b=el("ntBtn");
  if(p==="unsupported"){m.textContent="Notifications work only on an https site, in a browser that supports them.";b.disabled=true;b.textContent="Not available";}
  else if(p==="granted"){m.textContent="On. You get a notification for new messages and calls when the app is in the background. Keep the app open in your browser.";b.disabled=false;b.textContent="🔔 Send a test";}
  else if(p==="denied"){m.textContent="Blocked. Allow notifications for this site in your browser settings.";b.disabled=true;b.textContent="Blocked";}
  else{m.textContent="Get a notification when a message or a call comes in.";b.disabled=false;b.textContent="🔔 Turn on notifications";}
}
el("ntBtn").onclick=function(){
  if(NT.perm()==="granted"){say("A test notification will come in 3 seconds.");setTimeout(function(){NT.show("🪔 Jyot","Notifications are working.","test",false,true);},3000);return;}
  NT.ask(updNt);
};
NT.init();

// delete a whole chat
el("chDel").onclick=function(){
  var i=CM.chat;if(i<0)return;
  if(!confirm("Delete this whole chat for both of you?"))return;
  if(CL.on&&CL.clearThread)CL.clearThread(i);else{CM.msgs[i]=[];cmSave();renderMsgs();}
};

// app lock (PIN). It stops someone who picks up your unlocked phone. It does not replace the phone's own lock.
var LK={tries:0,until:0,hiddenAt:0};
function lkData(){try{return JSON.parse(localStorage.getItem("jyot_pin")||"null");}catch(e){return null;}}
function lkInfo(){if(window.menuUi)menuUi();var d=lkData();el("lkInfo").textContent=d?"App lock is on. Jyot locks after 1 minute away.":"App lock is off.";el("lkOff").disabled=!d;el("lkLock").disabled=!d;}
function lkShow(){el("lockOv").classList.add("on");el("lkIn").value="";el("lkMsg").textContent="Enter your PIN.";setTimeout(function(){try{el("lkIn").focus();}catch(e){}},50);}
function lkTry(){
  var d=lkData();if(!d){el("lockOv").classList.remove("on");return;}
  var now=Date.now();
  if(now<LK.until){el("lkMsg").textContent="Too many tries. Wait "+Math.ceil((LK.until-now)/1000)+" s.";return;}
  SEC.pinHash(el("lkIn").value,d.salt).then(function(h){
    if(h===d.h){LK.tries=0;el("lockOv").classList.remove("on");el("lkIn").value="";}
    else{LK.tries++;if(LK.tries>=3)LK.until=Date.now()+Math.min(300,Math.pow(2,LK.tries))*1000;el("lkMsg").textContent="Wrong PIN.";el("lkIn").value="";}
  });
}
if(window.SEC&&SEC.ok){
  el("lkGo").onclick=lkTry;
  el("lkIn").onkeydown=function(e){if(e.key==="Enter")lkTry();};
  el("lkSet").onclick=function(){
    var pin=el("lkNew").value.trim();
    if(!/^\d{4,8}$/.test(pin)){say("The PIN must be 4 to 8 digits.");return;}
    var salt=SEC.b64(SEC.rnd(16));
    SEC.pinHash(pin,salt).then(function(h){try{localStorage.setItem("jyot_pin",JSON.stringify({salt:salt,h:h}));}catch(e){}el("lkNew").value="";lkInfo();say("App lock is on.");});
  };
  el("lkOff").onclick=function(){if(!confirm("Turn off the app lock?"))return;try{localStorage.removeItem("jyot_pin");}catch(e){}lkInfo();say("App lock is off.");};
  el("lkLock").onclick=function(){el("setOv").classList.remove("on");lkShow();};
  document.addEventListener("visibilitychange",function(){
    if(document.hidden){LK.hiddenAt=Date.now();}
    else if(lkData()&&LK.hiddenAt&&Date.now()-LK.hiddenAt>60000){lkShow();}
  });
  lkInfo();
  if(lkData())lkShow();
}else{el("lkInfo").textContent="App lock needs https and a recent browser.";el("lkSet").disabled=true;}

// delete recent calls
el("clrCalls").onclick=function(){if(!CM.calls.length)return;if(confirm("Delete all recent calls?")){CM.calls=[];cmSave();renderLog();}};

// ---------- voice: alerts, missed calls and messages are spoken aloud ----------
var VO={on:true,quiet:true,
  load:function(){try{var v=JSON.parse(localStorage.getItem("jyot_voice")||"null");if(v){VO.on=v.on!==false;VO.quiet=v.quiet!==false;}}catch(e){}},
  save:function(){try{localStorage.setItem("jyot_voice",JSON.stringify({on:VO.on,quiet:VO.quiet}));}catch(e){}},
  quietNow:function(){var h=new Date().getHours();return h>=22||h<7;},
  ok:function(){return ("speechSynthesis" in window)&&(typeof SpeechSynthesisUtterance!=="undefined");},
  say:function(hi,en,force){
    if(!VO.ok())return;
    if(!force&&(!VO.on||(VO.quiet&&VO.quietNow())))return;
    try{
      var hiV=(LANG==="hi");var u=new SpeechSynthesisUtterance(hiV?hi:en);
      u.lang=hiV?"hi-IN":"en-IN";u.volume=1;u.rate=0.95;
      if(speechSynthesis.pending)speechSynthesis.cancel();   // never build up a long queue
      speechSynthesis.speak(u);
    }catch(e){}
  },
  stop:function(){if(VO.ok()){try{speechSynthesis.cancel();}catch(e){}}}
};
VO.load();
function vcUi(){
  el("vcBtn").textContent=VO.on?"🗣️ Voice: on":"🔇 Voice: off";
  el("vcQ").textContent="🌙 Quiet 10 PM to 7 AM: "+(VO.quiet?"on":"off");
}
el("vcBtn").onclick=function(){VO.on=!VO.on;VO.save();vcUi();if(!VO.on)VO.stop();};
el("vcQ").onclick=function(){VO.quiet=!VO.quiet;VO.save();vcUi();};
el("vcTest").onclick=function(){
  if(!VO.ok()){say("This browser cannot speak aloud.");return;}
  userActed=true;VO.say("यह आवाज़ का टेस्ट है। पापा ने तीन घंटे से फोन इस्तेमाल नहीं किया।","This is a voice test. Dad has not used the phone for 3 hours.",true);
};
vcUi();
// ---------- install on the home screen (PWA) ----------
var instEv=null;
function standalone(){return !!((window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true);}
function instUi(){
  var row=el("instRow"),h=el("instHint");if(!row||!h)return;
  var ios=/iphone|ipad|ipod/i.test(navigator.userAgent),sa=standalone();
  row.hidden=!(instEv&&!sa);
  h.hidden=sa||!!instEv;
  if(!h.hidden)h.textContent=ios?"On iPhone: tap Share, then Add to Home Screen.":"To install: tap ⋮ in Chrome, then Install app or Add to Home screen.";
}
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();instEv=e;instUi();});
window.addEventListener("appinstalled",function(){instEv=null;instUi();});
el("instBtn").onclick=function(){if(!instEv)return;try{instEv.prompt();instEv.userChoice.then(function(){instEv=null;instUi();}).catch(function(){});}catch(e){}};
instUi();
// share the app: only the address of the app, never an invite code (the family invite stays a separate thing)
el("shareBtn").onclick=function(){
  var url=location.origin+location.pathname;
  var text=TX("Jyot: a small 3D home where the family keeps in touch and sees that everyone is fine. Open it in Chrome:");
  var copy=function(){
    var done=function(){say(TX("Link copied. Paste it in a message."));};
    try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text+" "+url).then(done,function(){say(TX("Could not share. Copy the address from the browser."));});return;}}catch(e){}
    say(TX("Could not share. Copy the address from the browser."));
  };
  if(navigator.share){try{navigator.share({title:"Jyot",text:text,url:url}).catch(function(e){if(!e||e.name!=="AbortError")copy();});}catch(e){copy();}}
  else copy();
};
if("serviceWorker" in navigator&&location.protocol==="https:")try{navigator.serviceWorker.register("sw.js").catch(function(){});}catch(e){}
function turnTest(cb){   // asks the TURN server for a relay address: proves the username and password work
  var T=window.JYOT_TURN||[];
  if(!T.length||!window.RTCPeerConnection){cb("none");return;}
  var pc,done=false,code=0,tm;
  function fin(r){if(done)return;done=true;clearTimeout(tm);try{pc.close();}catch(e){}cb(r);}
  try{pc=new RTCPeerConnection({iceServers:T,iceTransportPolicy:"relay"});}catch(e){cb("fail");return;}
  pc.onicecandidate=function(e){
    if(e.candidate&&/ typ relay/.test(e.candidate.candidate))fin("ok");
    else if(!e.candidate)fin(code===401?"auth":"fail");
  };
  pc.onicecandidateerror=function(e){if(e&&e.errorCode)code=e.errorCode;};
  tm=setTimeout(function(){fin(code===401?"auth":"fail");},15000);
  try{pc.createDataChannel("t");}catch(e){}
  pc.createOffer().then(function(o){return pc.setLocalDescription(o);}).catch(function(){fin("fail");});
}
el("ttBtn").onclick=function(){
  var st=el("ttState");st.textContent="Testing… (up to 15 seconds)";
  turnTest(function(r){st.textContent={ok:"Call connection works ✓ (the TURN server answered).",auth:"The TURN server did not accept the username or password. Check turn-config.js.",fail:"No answer from the TURN server. Check the internet and try again.",none:"No TURN server is set up."}[r];});
};
el("ncBtn").onclick=function(){
  var out=el("ncOut"),b=el("ncBtn");out.textContent="";
  function line(label,extra,st,last){
    var d=document.createElement("div");d.className="ncl"+(st?" "+st:"")+(last?" last":"");
    d.appendChild(document.createTextNode(label));
    if(extra){var s=document.createElement("span");s.textContent=" "+extra;d.appendChild(s);}
    out.appendChild(d);
  }
  if(!CL.netCheck){line("Cloud is not available right now. Reload the app.","","bad",true);return;}
  line("Checking… this can take up to a minute on a slow network.","","");
  b.disabled=true;
  CL.netCheck(line,function(){b.disabled=false;});
};
function ldUi(){var b=el("ldBtn");if(b)b.textContent=lowPref()?"📉 Low data mode: on":"📉 Low data mode: off";}
el("ldBtn").onclick=function(){try{localStorage.setItem("jyot_lowdata",lowPref()?"0":"1");}catch(e){}ldUi();};
ldUi();
function sayName(n){return TX(String(n||"").slice(0,12));}
var VT={   // what is spoken (Hindi in Devanagari, so the voice reads it well) and what is written in notifications
  warn:function(left){
    var m=Math.max(1,Math.ceil(left));
    return left>0
      ?{hi:"आपका फोन तीन घंटे से इस्तेमाल नहीं हुआ। "+m+" मिनट में परिवार को अलर्ट जाएगा। ऐप खोलकर आई एम ओके दबाइए।",en:"Your phone has not been used for 3 hours. The family gets an alert in "+m+" minutes. Open the app and press I am OK.",tx:"⏰ "+m+" min left. The family gets an alert. Open the app and press I am OK."}
      :{hi:"परिवार को अलर्ट चला गया है। ऐप खोलकर आई एम ओके दबाइए।",en:"The family has been alerted. Open the app and press I am OK.",tx:"⚠️ The family was alerted. Open the app and press I am OK."};
  },
  alert:function(i){
    var n=sayName(members[i].n),sl=ub[i]===0;
    return sl?{hi:n+" ने उठने के समय के बाद ऐप नहीं खोला। एक बार कॉल कर लो।",en:n+" has not opened the app since waking-up time. Please call once.",tx:"⚠️ No app use since wake-up time"}
             :{hi:n+" ने तीन घंटे से फोन इस्तेमाल नहीं किया। एक बार कॉल कर लो।",en:n+" has not used the phone for 3 hours. Please call once.",tx:"⚠️ No phone use for 3 hours"};
  }
};
// ---------- alerts for others, and the warning for me before my own alert goes out ----------
var WN={on:false,next:0,left:null},AL=[0,1,2,3].map(function(){return {on:false,mute:false,next:0};}),barSig="";
function warnLeft(i){   // minutes until my family alert starts (null: not relevant right now)
  if(i<0||members[i].empty||isAway(i))return null;
  if(ub[i]>0)return (3-members[i].h)*60;
  if(force[i])return 0;
  if(!sleepAt[i])return null;
  return (deadline(i)-Date.now())/60000;
}
function warnOn(i){var l=warnLeft(i);return l!==null&&l<=5;}
function alertNow(i){return !members[i].empty&&((members[i].h>=3&&ub[i]>0)||(ub[i]===0&&expired(i)));}
function alertLoop(){
  if(!CL.on){   // the demo (no family yet): no alert bar, voice or notification. The house still shows the ⚠️.
    if(WN.on){WN.on=false;NT.close("warn");VO.stop();}
    for(var d=0;d<4;d++)if(AL[d].on){AL[d].on=false;AL[d].mute=false;NT.close("alert"+d);}
    renderBar();return;
  }
  var now=Date.now(),me=awMine(),left=warnLeft(me),on=left!==null&&left<=5;
  WN.left=left;
  if(on&&!WN.on){WN.on=true;WN.next=0;}
  if(!on&&WN.on){WN.on=false;NT.close("warn");VO.stop();}
  if(WN.on&&now>=WN.next){
    WN.next=now+(left>0?60000:120000);
    var w=VT.warn(left);
    NT.show("🪔 Jyot",w.tx,"warn",true);
    if(!document.hidden)SND.alert();
    VO.say(w.hi,w.en);
  }
  for(var i=0;i<4;i++){
    if(i===me)continue;
    var a=AL[i],al=alertNow(i);
    if(al&&!a.on){a.on=true;a.mute=false;a.next=0;}
    if(!al&&a.on){a.on=false;a.mute=false;NT.close("alert"+i);}
    if(a.on&&!a.mute&&now>=a.next){
      a.next=now+300000;   // again every 5 minutes, until that person is OK or you press Mute
      var t=VT.alert(i);
      NT.show(members[i].n,t.tx,"alert"+i,true);
      VO.say(t.hi,t.en);
    }
  }
  renderBar();
}
function renderBar(){
  var bar=el("warnBar");if(!bar)return;
  var me=awMine(),rows=[],sig="";
  if(WN.on){var m=Math.max(0,Math.ceil(WN.left));sig+="w"+(WN.left>0?m:"x");rows.push({t:WN.left>0?"⏰ "+m+" min left, then the family gets an alert.":"⚠️ The family was alerted. Press I am OK.",b:"🪔 I am OK",f:function(){iAmOk(me);}});}
  for(var i=0;i<4;i++)if(i!==me&&AL[i].on&&!AL[i].mute){sig+="a"+i;(function(i){rows.push({t:"⚠️ "+members[i].n+": "+VT.alert(i).tx.replace("⚠️ ",""),b:"Mute",f:function(){AL[i].mute=true;VO.stop();renderBar();}});})(i);}
  if(sig===barSig)return;barSig=sig;
  bar.textContent="";
  rows.forEach(function(r){
    var d=document.createElement("div");d.className="wl";
    var s=document.createElement("span");s.className="wt";s.textContent=r.t;d.appendChild(s);
    var b=document.createElement("button");b.textContent=r.b;b.onclick=r.f;d.appendChild(b);
    bar.appendChild(d);
  });
  bar.hidden=!rows.length;
  try{document.documentElement.style.setProperty("--wbh",(rows.length?bar.offsetHeight:0)+"px");}catch(e){}   // keep the alert bar from covering the top of a full screen
}
setInterval(function(){alertLoop();badgeTick();},1000);

// ---------- permissions: setup screen, help steps, mic test ----------
var PERM={
  inApp:function(){var u=navigator.userAgent||"";return /FBAN|FBAV|Instagram|WhatsApp|Snapchat|MicroMessenger|; wv\)/i.test(u);},
  mic:function(cb){   // granted, denied, prompt or unknown
    try{if(navigator.permissions&&navigator.permissions.query){navigator.permissions.query({name:"microphone"}).then(function(r){cb(r.state);}).catch(function(){cb("unknown");});return;}}catch(e){}
    cb("unknown");
  },
  askMic:function(cb){
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){cb("unsupported");return;}
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){s.getTracks().forEach(function(t){t.stop();});cb("granted");}).catch(function(e){cb(e&&e.name==="NotFoundError"?"nomic":"denied");});
  }
};
function csUi(){
  PERM.mic(function(st){
    var t=st==="granted"?"Microphone: allowed ✓":st==="denied"?"Microphone: blocked ✗ (see the steps below)":st==="prompt"?"Microphone: not asked yet. Tap Allow microphone.":"Microphone: tap Test microphone to check.";
    el("csState").textContent=t;
    if(st==="denied"){fillHelp(el("csHelp"));el("csHelp").hidden=false;}else el("csHelp").hidden=true;
  });
}
el("csAllow").onclick=function(){userActed=true;PERM.askMic(function(r){
  csUi();
  if(r==="granted")say("Microphone is on.");
  else if(r==="nomic")say("No microphone was found on this phone.");
  else{say("The microphone is blocked. Follow the steps below.");fillHelp(el("csHelp"));el("csHelp").hidden=false;}
});};
el("csTest").onclick=function(){
  userActed=true;var b=this;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||typeof MediaRecorder==="undefined"){say("This browser cannot record a test.");return;}
  b.disabled=true;
  navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){
    csUi();
    var chunks=[],mr=new MediaRecorder(s),iv=null;
    try{var a=ac(),src=a.createMediaStreamSource(s),an=a.createAnalyser();an.fftSize=256;src.connect(an);var buf=new Uint8Array(an.frequencyBinCount);
      iv=setInterval(function(){an.getByteTimeDomainData(buf);var mx=0;for(var k=0;k<buf.length;k++)mx=Math.max(mx,Math.abs(buf[k]-128));el("csBar").style.width=Math.min(100,mx*1.6)+"%";},100);}catch(e){}
    say("Speak now… (3 seconds)");
    mr.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data);};
    mr.onstop=function(){
      clearInterval(iv);el("csBar").style.width="0";s.getTracks().forEach(function(t){t.stop();});b.disabled=false;
      var au=new Audio(URL.createObjectURL(new Blob(chunks,{type:mr.mimeType||"audio/webm"})));au.volume=1;
      say("Playing back…");au.onended=function(){say("If you heard yourself, the microphone and speaker work.");};
      var p=au.play();if(p&&p.catch)p.catch(function(){say("Could not play the test.");});
    };
    mr.start();setTimeout(function(){try{mr.stop();}catch(e){}},3000);
  }).catch(function(){b.disabled=false;csUi();say("The microphone is blocked. Follow the steps below.");fillHelp(el("csHelp"));el("csHelp").hidden=false;});
};
el("csSpk").onclick=function(){
  userActed=true;
  if(!soundOn){say("Sound is off. Turn it on in Settings first.");return;}
  SND.alert();say("Did you hear the beep? If not, turn up the media volume.");
};
el("mwFix").onclick=function(){var h=el("cHelp");fillHelp(h);h.hidden=!h.hidden;};
el("mwTry").onclick=function(){
  var c=CM.call;if(!c)return;userActed=true;
  PERM.askMic(function(r){
    if(CM.call!==c)return;
    if(r==="granted"){
      if(c.cloud){var i=c.i,v=c.video;say("The microphone is on now. Calling again.");endCall("ok");setTimeout(function(){callNow(i,v);},900);}
      else getMedia(c.video,function(s){if(CM.call===c)attachStream(c,s);});
    }else{fillHelp(el("cHelp"));el("cHelp").hidden=false;}
  });
};
document.addEventListener("visibilitychange",function(){if(!document.hidden)csUi();});

// ---------- language change, splash, first-run introduction ----------
function afterLang(){
  if(window.menuUi)menuUi();
  try{for(var i=0;i<4;i++){if(chs[i]&&chs[i].nm)drawName(chs[i].nm,members[i].n,badgeStr(i));}}catch(e){}
  try{info();renderLog();pickBar();vcUi();updNt();ldUi();}catch(e){}
  barSig="";try{renderBar();}catch(e){}
  if(window.CL&&CL.relang)try{CL.relang();}catch(e){}
}
window.afterLang=afterLang;
var INTRO_KEY="jyot_intro",introAt=0;
var SETUP_KEY="jyot_setup";
function introSet(k){
  introAt=k;
  for(var i=0;i<5;i++){var pg=el("intP"+i);if(pg)pg.hidden=(i!==k);}
  var d=el("intDots");if(d&&d.children)for(var j=0;j<4;j++){if(d.children[j])d.children[j].className=(j===k?"on":"");}
  var setup=(k===4);
  el("intBtns1").hidden=setup;el("intBtns2").hidden=!setup;el("intDots").style.visibility=setup?"hidden":"";
  if(setup){
    el("sRes").textContent="";el("sHelp").hidden=true;
    el("intAllow").textContent="Allow";el("intAllow").disabled=false;el("intLater").hidden=false;
    if(PERM.inApp()){var p=document.createElement("p");p.textContent="This link is open inside another app. Open it in Chrome for calls to work.";el("sRes").appendChild(p);}
  }
}
function introShow(k){introSet(k||0);el("intro").classList.add("on");}
function introEnd(){
  el("intro").classList.remove("on");
  try{localStorage.setItem(INTRO_KEY,"1");localStorage.setItem(SETUP_KEY,"1");}catch(e){}
  csUi();
}
el("intNext").onclick=function(){introSet(Math.min(4,introAt+1));};
el("intSkip").onclick=function(){introSet(4);};
el("intLater").onclick=introEnd;
el("intAllow").onclick=function(){
  userActed=true;var b=this;b.disabled=true;
  var once=false;
  function afterNt(){
    if(once)return;once=true;
    PERM.askMic(function(r){
      var box=el("sRes");box.textContent="";
      var l1=document.createElement("p"),l2=document.createElement("p");
      l1.textContent=r==="granted"?"🎤 Microphone: allowed ✓":r==="nomic"?"🎤 Microphone: not found on this phone":"🎤 Microphone: not allowed ✗";
      l2.textContent=(NT.perm()==="granted")?"🔔 Notifications: on ✓":"🔔 Notifications: not allowed";
      box.appendChild(l1);box.appendChild(l2);
      if(r!=="granted"){fillHelp(el("sHelp"));el("sHelp").hidden=false;}
      b.disabled=false;b.textContent="Done";b.onclick=introEnd;el("intLater").hidden=true;
    });
  }
  NT.ask(afterNt);   // the notification question first (it needs a tap), then the microphone
};
el("aboutIntro").onclick=function(){introShow(0);};
(function(){
  var seen=false;try{seen=localStorage.getItem(INTRO_KEY)==="1";}catch(e){}
  var sp=el("splash");
  setTimeout(function(){
    if(sp&&sp.classList){sp.classList.add("out");}
    setTimeout(function(){if(sp&&sp.style)sp.style.display="none";},600);
    if(!seen){introShow(0);return;}
    var done=false;try{done=localStorage.getItem(SETUP_KEY)==="1";}catch(e){}
    if(!done)PERM.mic(function(st){
      if(st==="granted"){try{localStorage.setItem(SETUP_KEY,"1");}catch(e){}return;}
      introShow(4);
      if(st==="denied"){fillHelp(el("sHelp"));el("sHelp").hidden=false;}
    });
  },2000);
})();

loadAway();resize();info();csUi();frame();
window.__s2=1;
