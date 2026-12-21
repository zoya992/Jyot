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
var VK=["walk","bike","cycle","car"],VEM={walk:"🚶",bike:"🏍",cycle:"🚲",car:"🚗"},VNM={walk:"On foot",bike:"Motorbike",cycle:"Cycle",car:"Car"};
function isAway(i){var a=away[i];return !!(a&&a.u>Date.now());}
function awayClamp(){for(var i=0;i<4;i++)if(isAway(i)&&members[i].h>0.3)members[i].h=0.3;}   // while out, no "no phone use" alerts
function awMine(){return CL.on?CL.me:0;}
function awKind(t){return /bazaar|market|safar|travel|walk|tahal|gym|run|ghum|park|ride|mall/i.test(t)?"walk":"desk";}
function awSave(){try{var a=away[awMine()];localStorage.setItem("jyot_away",JSON.stringify(a&&a.u>Date.now()?a:null));}catch(e){}}
function loadAway(){
  for(var i=0;i<4;i++)away[i]=null;
  try{var a=JSON.parse(localStorage.getItem("jyot_away")||"null");if(a&&a.u>Date.now()&&typeof a.t==="string")away[awMine()]={t:a.t.slice(0,40),u:+a.u,v:vOK(a.v)?a.v:""};}catch(e){}
}
function p2(n){return ("0"+n).slice(-2);}
function awUi(){
  if(!el("awForm"))return;
  var i=awMine(),on=isAway(i);
  el("awForm").hidden=on;el("awOn").hidden=!on;
  if(on){var d=new Date(away[i].u);el("awNow").textContent="You are out: “"+away[i].t+"”. Back by "+p2(d.getHours())+":"+p2(d.getMinutes())+". Alerts are paused until then.";}
  try{vehUi();}catch(e){}
}
var VSEL="walk";try{var vs0=localStorage.getItem("jyot_veh");if(VK.indexOf(vs0)>=0)VSEL=vs0;}catch(e){}
function vehUi(){   // the four "how will you go" buttons; a vehicle somebody else has out is greyed
  var b=el("awVeh");if(!b||!b.children)return;
  var me=awMine(),note="";
  [].forEach.call(b.children,function(x){
    var v=x.getAttribute("data-v"),by=vOK(v)?vBy(v,me):-1;
    x.className=(v===VSEL&&by<0)?"":"alt";x.disabled=by>=0;
    if(by>=0)note+=(note?"  ":"")+VEM[v]+" "+TX(VNM[v])+" "+TX("is out with")+" "+members[by].n+".";
  });
  var h=el("awVh");if(h){h.textContent=note;h.hidden=!note;}
}
function lvl(h){return Math.max(0.05,1-(h/3)*0.95)}
var NOEL=new Proxy({},{get:function(t,k){if(k in t)return t[k];if(k==="style")return {};if(k==="classList")return {add:function(){},remove:function(){},toggle:function(){},contains:function(){return false;}};return function(){return NOEL;};},set:function(t,k,v){t[k]=v;return true;}});
function el(id){return document.getElementById(id)||NOEL}   // a missing element (old index.html with a new script.js) must not stop the whole app
function rnd(a,b){return a+Math.random()*(b-a)}
function fmt(h){var m=Math.round(h*60);return m<60?m+" min":Math.floor(m/60)+" h "+(m%60)+" min"}
function fy(f){return f===2?6.25:(f?0:3)}   // 0 = upper floor (y 3), 1 = ground (y 0), 2 = the terrace (y 6.25)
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
var HW=1.15,HX=1.2,OX=5.775;   // HW: how far the rooms moved out; inner walls at x=+-HX, outer walls at x=+-OX
function SX(x){return x<0?x-HW:x+HW;}
B(12.0,0.3,4.2,0xe6e0d2,0,-0.15,0.4);                       // foundation
[-OX,OX].forEach(function(x){B(0.25,6.25,3.45,0xeee4cc,x,3.0,0);});   // outer walls
[[-3.5,0xe3cfc4,3],[3.5,0x6f8fa0,3],[-3.5,0xd9c8a3,0],[3.5,0x8fae9b,0]].forEach(function(r){B(4.8,3,0.2,r[1],r[0],r[2]+1.5,-1.7);});   // back walls of the rooms
[0,3].forEach(function(f){B(2.2,3,0.2,0xe8dfcc,0,f+1.5,-1.7);});   // back wall of the hall
var DR=[];   // the doors: [-1,1] = left or right of the hall, f = floor height
[-1,1].forEach(function(sd){[0,3].forEach(function(f){
  var x=sd*HX;   // wall between a room and the hall, with a doorway at z 0.3 to 1.5
  B(0.2,3,1.9,0xdcd3c3,x,f+1.5,-0.65);B(0.2,3,0.1,0xdcd3c3,x,f+1.5,1.55);B(0.2,0.9,1.2,0xdcd3c3,x,f+2.55,0.9);
  GB(0.26,0.05,1.3,x,f+2.12,0.9);                              // gold trim over the door
  var g=new THREE.Group();g.position.set(x,f,1.5);scene.add(g);   // the door leaf swings round a hinge at its front edge
  B(0.06,2.1,1.2,0x6b4a2b,0,1.05,-0.6,g);GB(0.14,0.1,0.1,0,1.05,-1.0,g);
  DR.push({g:g,s:sd,f:f,o:0});
});});
// upper floor: the whole width, with one opening for the spiral stairs (x -0.9..0.9, z -1.6..0.05)
B(11.3,0.25,1.55,0x8a6f4c,0,2.875,0.825);B(4.75,0.25,1.65,0x8a6f4c,-3.275,2.875,-0.775);B(4.75,0.25,1.65,0x8a6f4c,3.275,2.875,-0.775);
// the roof is a flat terrace: a slab (top at y 6.25) with the same opening as the upper floor, for the spiral stairs that go on up
B(12.0,0.25,1.75,0xcfc4ae,0,6.125,0.925);B(5.1,0.25,1.85,0xcfc4ae,-3.45,6.125,-0.875);B(5.1,0.25,1.85,0xcfc4ae,3.45,6.125,-0.875);B(1.8,0.25,0.2,0xcfc4ae,0,6.125,-1.7);
// a gold railing all round the terrace
GB(11.8,0.06,0.06,0,7.2,1.72);GB(11.8,0.06,0.06,0,7.2,-1.72);GB(11.8,0.04,0.04,0,6.45,1.72);GB(11.8,0.04,0.04,0,6.45,-1.72);
[-1,1].forEach(function(sd){GB(0.06,0.06,3.44,sd*5.9,7.2,0);GB(0.04,0.04,3.44,sd*5.9,6.45,0);});
for(var tb=-5.9;tb<=5.91;tb+=0.4)if(tb<-1.6||tb>1.6)B(0.03,0.9,0.03,0xb8923a,tb,6.7,1.72);   // the middle 3.2 m of the front railing is the house-name panel
for(var tb2=-5.9;tb2<=5.91;tb2+=0.6)B(0.03,0.9,0.03,0xb8923a,tb2,6.7,-1.72);
[-1,1].forEach(function(sd){for(var tz=-1.5;tz<=1.51;tz+=0.43)B(0.03,0.9,0.03,0xb8923a,sd*5.9,6.7,tz);});
// a round (spiral) staircase at the back of the hall: 16 steps once round a gold pole; you step on at the front and step off at the front again
var SP={cx:0,cz:-0.775,R:0.78,N:16,t0:100*Math.PI/180,dt:22.5*Math.PI/180};
function spY(k){return (k+1)*3/SP.N;}
function spAt(k,r){var a=SP.t0+k*SP.dt;return {x:SP.cx+r*Math.cos(a),z:SP.cz+r*Math.sin(a)};}
(function(){
  var pole=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.1,3.0,14),M(0xb8923a,.4));pole.position.set(SP.cx,1.5,SP.cz);scene.add(pole);
  var prev=null;
  for(var k=0;k<SP.N;k++){
    var a=SP.t0+k*SP.dt,top=spY(k),m=spAt(k,0.45),o=spAt(k,0.76);
    var st=B(0.68,0.06,0.3,0x9b8566,m.x,top-0.03,m.z);st.rotation.y=-a;
    var ed=GB(0.04,0.07,0.3,o.x,top-0.03,o.z);ed.rotation.y=-a;   // a gold edge on the outer end of every tread
    if(k>=1){   // thin gold bars and a hand rail along the outer side (the first step is left open to step on)
      B(0.03,0.86,0.03,0xb8923a,o.x,top+0.43,o.z);
      if(prev){
        var dx=o.x-prev.x,dy=0.1875,dz=o.z-prev.z,L=Math.sqrt(dx*dx+dy*dy+dz*dz);
        var sg=GB(0.05,0.05,L,(o.x+prev.x)/2,(top-0.1875/2)+0.88,(o.z+prev.z)/2);
        if(sg.lookAt)sg.lookAt(o.x,top+0.88,o.z);
      }
    }
    prev=o;
  }
  // the second flight: the same turn again, on up to the terrace (nobody walks it yet; it is there to look at)
  var pole2=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.1,3.25,14),M(0xb8923a,.4));pole2.position.set(SP.cx,4.625,SP.cz);scene.add(pole2);
  var prev2=null,rise2=3.25/SP.N;
  for(var k2=SP.N;k2<2*SP.N;k2++){
    var a2=SP.t0+k2*SP.dt,top2=3.0+(k2-SP.N+1)*rise2,m2=spAt(k2,0.45),o2=spAt(k2,0.76);
    var st2=B(0.68,0.06,0.3,0x9b8566,m2.x,top2-0.03,m2.z);st2.rotation.y=-a2;
    var ed2=GB(0.04,0.07,0.3,o2.x,top2-0.03,o2.z);ed2.rotation.y=-a2;
    if(k2>=SP.N+1){
      B(0.03,0.86,0.03,0xb8923a,o2.x,top2+0.43,o2.z);
      if(prev2){
        var dx2=o2.x-prev2.x,dz2=o2.z-prev2.z,L2=Math.sqrt(dx2*dx2+rise2*rise2+dz2*dz2);
        var sg2=GB(0.05,0.05,L2,(o2.x+prev2.x)/2,(top2-rise2/2)+0.88,(o2.z+prev2.z)/2);
        if(sg2.lookAt)sg2.lookAt(o2.x,top2+0.88,o2.z);
      }
    }
    prev2=o2;
  }
  // the openings in the upper floor (top y 3.0) and in the terrace (top y 6.25) have a gold railing on their sides (the front stays open where you step off)
  [3.0,6.25].forEach(function(fl){
    [-1,1].forEach(function(sd){
      for(var z=-1.5;z<=-0.1;z+=0.2)B(0.03,0.85,0.03,0xb8923a,sd*0.9,fl+0.43,z);
      GB(0.06,0.06,1.5,sd*0.9,fl+0.88,-0.8);
      for(var x=0.55;x<=0.85;x+=0.15)B(0.03,0.85,0.03,0xb8923a,sd*x,fl+0.43,0.05);
      GB(0.4,0.06,0.06,sd*0.7,fl+0.88,0.05);
    });
  });
  // behind the terrace opening too
  GB(1.8,0.06,0.06,0,7.13,-1.6);for(var bx2=-0.8;bx2<=0.81;bx2+=0.2)B(0.03,0.85,0.03,0xb8923a,bx2,6.68,-1.6);
})();
[0,3].forEach(function(f){B(11.2,0.07,0.07,0xc9a24a,0,f+0.03,1.6);});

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
// a two-seat sofa in every room, beside the bed and facing the TV (the TV is on the wall next to the hall)
function sofa(r){
  var s=(r&1)?1:-1,y=fy(r>>1),c1=[0x7a3b5c,0x2c5d63,0x4a5a8a,0x3a6b4a][r],c2=[0x94506f,0x3a7a82,0x5d70a6,0x4b8a5e][r];
  var sc0=s*(HW+4.11),cz=-0.9;   // the sofa stands against the outer wall, beside the bed, in the strip between the bed and the back wall, 1.3 m long, facing the TV
  B(0.78,0.26,1.3,c1,sc0,y+0.13,cz);
  B(0.6,0.12,0.53,c2,s*(HW+4.04),y+0.32,cz-0.27);B(0.6,0.12,0.53,c2,s*(HW+4.04),y+0.32,cz+0.27);
  B(0.16,0.52,1.3,c1,s*(HW+4.42),y+0.52,cz);
  B(0.78,0.3,0.12,c1,sc0,y+0.41,cz-0.59);B(0.78,0.3,0.12,c1,sc0,y+0.41,cz+0.59);
  [[-0.3,-0.59],[-0.3,0.59],[0.3,-0.59],[0.3,0.59]].forEach(function(q){GB(0.06,0.06,0.06,sc0+q[0],y+0.03,cz+q[1]);});
}
for(var r=0;r<4;r++)sofa(r);
plant(-0.95,0,-1.45);plant(0.95,0,-1.45);   // two plants in the back corners of the hall, beside the stairs

// every room: a window (moonlight comes in), an AC and a telephone (on the bedside table)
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
floorTile(11.3,3.2,0,0.004,0,7.53,2.13);
floorTile(11.9,0.9,0,0.004,2.05,7.93,0.6);
floorTile(11.3,1.55,0,3.004,0.825,7.53,1.03);
floorTile(4.75,1.65,-3.275,3.004,-0.775,3.17,1.1);
floorTile(4.75,1.65,3.275,3.004,-0.775,3.17,1.1);
// gold edge on the upper floor
GB(11.3,0.1,0.04,0,2.875,1.62);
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
[[-9.4,1.2],[9.4,1.2],[-8.8,5.0],[8.8,5.0]].forEach(function(t){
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
  B(0.06,0.75,1.15,0x111111,s*(0.2+HW),f+1.35,-0.9);
  var m=new THREE.MeshBasicMaterial({color:0x151a2a});
  var mesh=new THREE.Mesh(new THREE.BoxGeometry(0.02,0.62,1.0),m);mesh.position.set(s*(0.24+HW),f+1.35,-0.9);mesh.userData.tv=r;scene.add(mesh);tvHit.push(mesh);
  TVS[r]={m:m,mesh:mesh,vid:null,tex:null,url:null,on:false};
});
var tvM=TVS[1].m;   // Dad's TV also glows while he is "watching TV"
// what each room is used for: where to stand, which way to face
var ACT=[
 {x:-1.6-HW,z:-0.7,yaw:Math.PI,em:"🍳",txt:"cooking dinner 🍳"},
 {x:HW+4.0,z:-0.63,yaw:-Math.PI/2,em:"📺",txt:"watching TV 📺"},
 {x:-1.6-HW,z:-0.55,yaw:Math.PI,em:"💻",txt:"studying on the laptop 💻"},
 {x:1.6+HW,z:0.4,yaw:0,em:"📖",txt:"reading a book 📖"}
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
var PHM=[0,0,0,0];   // seconds left that this cartoon holds a phone for a message
function phoneMsg(i,sec){if(i>=0&&i<4)PHM[i]=sec||4;}
function phoneOnCall(i){   // only the two people of a call hold a phone, and only on their own phones
  var c=CM.call;if(!c||(c.state!=="on"&&!(c.state==="ringing"&&!c.incoming)))return false;
  return i===awMine()||i===c.i;
}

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
    // Brother reads quietly: both hands hold a book in front of his chest, no music and no beat
    P.aL.rotation.x=-0.75;P.aR.rotation.x=-0.75;P.aL.rotation.z=0.18;P.aR.rotation.z=-0.18;
    P.fL.rotation.x=-1.15+Math.sin(T*0.7)*0.02;P.fR.rotation.x=-1.15;
  }
}

// bulbs and light
var bulbs=[],lights=[],glows=[],bmats=[],boxes=[],terHit=[],gtex;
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

// glass in front of every room; a thin curtain that closes when the light is off; a small warm night bulb by the bed
var NBL=[],CURT=[],curV=[0,0,0,0],nbV=[0,0,0,0],SD={o:0,l:null,r:null};
(function(){
  var glassM=new THREE.MeshStandardMaterial({color:0xcfe6ff,roughness:0.1,metalness:0.1,transparent:true,opacity:0.12,depthWrite:false});
  // upper hall: a gold railing with thin bars along the front edge of the floor
  GB(2.2,0.07,0.1,0,3.97,1.52);GB(2.2,0.05,0.07,0,3.1,1.52);
  for(var rb=0;rb<11;rb++)B(0.03,0.85,0.03,0xb8923a,-1.1+rb*0.22,3.55,1.52);
  [-1.1,0,1.1].forEach(function(px){GB(0.08,0.98,0.08,px,3.49,1.52);});
  // ground floor: two sliding glass doors that open when somebody comes to go out or come in
  GB(2.3,0.07,0.1,0,2.78,1.72);GB(2.3,0.04,0.1,0,0.02,1.72);[-1.12,1.12].forEach(function(px){GB(0.08,2.8,0.1,px,1.4,1.72);});
  [[-1,"l"],[1,"r"]].forEach(function(q){
    var g=new THREE.Group();g.position.set(q[0]*0.55,0,1.79);scene.add(g);
    var p=new THREE.Mesh(new THREE.BoxGeometry(1.04,2.7,0.03),glassM);p.position.y=1.38;g.add(p);
    GB(0.05,2.72,0.06,q[0]*-0.5,1.38,0,g);GB(0.05,2.72,0.06,q[0]*0.5,1.38,0,g);GB(1.04,0.05,0.06,0,2.72,0,g);GB(1.04,0.05,0.06,0,0.05,0,g);
    GB(0.03,0.4,0.05,q[0]*-0.4,1.2,0.05,g);   // a little handle
    SD[q[1]]=g;
  });
  var cols=[0xe0a9bd,0x9db9de,0xcdb6e8,0xa6d8b6];
  for(var r=0;r<4;r++)(function(r){
    var s=(r&1)?1:-1,y=fy(r>>1),a=s*(HX+0.12),b=s*(OX-0.12),w=Math.abs(b-a),cx=(a+b)/2;
    var gl=new THREE.Mesh(new THREE.BoxGeometry(w,2.95,0.03),glassM);gl.position.set(cx,y+1.475,1.72);scene.add(gl);   // not in the tap targets, so taps pass through
    GB(w+0.1,0.06,0.08,cx,y+2.95,1.72);GB(w+0.1,0.06,0.08,cx,y+0.03,1.72);
    [a,b,cx].forEach(function(xx){GB(0.06,2.95,0.07,xx,y+1.475,1.72);});
    var pm=new THREE.MeshStandardMaterial({color:cols[r],roughness:0.95,transparent:true,opacity:0.5,side:THREE.DoubleSide,depthWrite:false});
    GB(w+0.1,0.04,0.04,cx,y+2.86,1.64);   // the curtain rod
    var pair=[];
    [[a,s],[b,-s]].forEach(function(q){   // one half hangs from each side and slides towards the middle
      var g=new THREE.Group();g.position.set(q[0],y+1.45,1.64);scene.add(g);
      var p=new THREE.Mesh(new THREE.BoxGeometry(w/2,2.8,0.03),pm);p.position.x=q[1]*w/4;g.add(p);
      g.scale.x=0.1;pair.push(g);
    });
    CURT.push(pair);
    var lx=s*(OX-0.675),lz=1.44;   // the bulb stands on the bedside table on the glass side of the bed, 0.8 m from the outside of the wall, so its glow stays inside the house
    B(0.5,0.4,0.32,0x5a3a22,s*(OX-0.525),y+0.2,lz);   // little bedside table (clear of the curtain at z 1.64)
    B(0.24,0.07,0.17,0x1a1a1a,s*(OX-0.425),y+0.435,lz);   // the telephone, on the same table
    var hm=new THREE.MeshBasicMaterial({color:0x1a1a1a});phoneM.push(hm);
    var hsm=new THREE.Mesh(new THREE.BoxGeometry(0.3,0.045,0.06),hm);hsm.position.set(s*(OX-0.425),y+0.5,lz);scene.add(hsm);
    var nbm=new THREE.MeshBasicMaterial({color:0x3a2a1a});
    var nb=new THREE.Mesh(new THREE.SphereGeometry(0.1,12,10),nbm);nb.position.set(lx,y+0.52,lz);scene.add(nb);
    var ng=new THREE.Sprite(new THREE.SpriteMaterial({map:gtex,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0}));
    ng.scale.set(1.2,1.2,1);ng.position.set(lx,y+0.55,lz+0.05);scene.add(ng);
    NBL.push({m:nbm,g:ng});
  })(r);
})();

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
    cyl(0.078,0.068,0.43,pants,0,-0.215,0,lg);
    var kn=new THREE.Group();kn.position.set(0,-0.43,0);lg.add(kn);   // the leg bends at the knee when somebody sits
    cyl(0.068,0.058,0.43,pants,0,-0.215,0,kn);
    var sh=new THREE.Mesh(new THREE.BoxGeometry(0.11,0.07,0.24),M(0x222222));sh.position.set(0,-0.46,0.05);kn.add(sh);
    P[s<0?"lL":"lR"]=lg;P[s<0?"kL":"kR"]=kn;
    var ar=new THREE.Group();ar.position.set(s*0.25,1.5,0);bd.add(ar);
    cyl(0.052,0.046,0.3,shirt,0,-0.15,0,ar);
    var fa=new THREE.Group();fa.position.set(0,-0.3,0);ar.add(fa);   // the forearm bends at the elbow (phone calls, reading)
    cyl(0.042,0.036,0.3,skin,0,-0.15,0,fa);
    var hd=new THREE.Mesh(new THREE.SphereGeometry(0.045,10,8),skin);hd.position.y=-0.33;fa.add(hd);
    P[s<0?"aL":"aR"]=ar;P[s<0?"fL":"fR"]=fa;
    if(s>0){   // a small phone in the right hand, hidden until a call or a message
      var ph=new THREE.Group();ph.position.set(0,-0.4,0);ph.visible=false;fa.add(ph);
      ph.add(new THREE.Mesh(new THREE.BoxGeometry(0.014,0.13,0.07),M(0x16181f,.4)));
      var sc=new THREE.Mesh(new THREE.BoxGeometry(0.003,0.115,0.058),new THREE.MeshBasicMaterial({color:0x7ad1ff}));sc.position.x=-0.0085;ph.add(sc);
      P.ph=ph;
    }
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
  var bk=new THREE.Group();bk.position.set(0,1.2,0.27);bk.rotation.x=-1.0;bk.visible=false;bd.add(bk);   // the book Brother reads
  bk.add(new THREE.Mesh(new THREE.BoxGeometry(0.27,0.035,0.2),M(0x8a3b2f,.8)));
  var pg=new THREE.Mesh(new THREE.BoxGeometry(0.25,0.012,0.185),M(0xf1e6c8,.9));pg.position.y=0.02;bk.add(pg);
  P.bk=bk;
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
// ---------- vehicles in the garden: a car, a motorbike and a cycle, shared by the family ----------
function vOK(v){return v==="bike"||v==="cycle"||v==="car";}
function vBy(v,except){for(var j=0;j<4;j++)if(j!==except&&isAway(j)&&away[j].v===v)return j;return -1;}   // who has it out right now
var VH={};
(function(){
  function bx(g,w,h,d,c,x,y,z,basic){var m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),basic?new THREE.MeshBasicMaterial({color:c}):M(c));m.position.set(x,y,z);g.add(m);return m;}
  function wheel(g,r,wd,x,y,z){var w=new THREE.Group();w.position.set(x,y,z);
    var t=new THREE.Mesh(new THREE.CylinderGeometry(r,r,wd,14),M(0x15161a));t.rotation.x=Math.PI/2;w.add(t);
    bx(w,r*1.5,0.05,wd+0.02,0x9aa0a8,0,0,0);g.add(w);return w;}
  function make(k,home,col,sp){
    var g=new THREE.Group(),wh=[],lt=[];
    if(k==="car"){
      bx(g,2.0,0.4,0.9,col,0,0.42,0);bx(g,1.0,0.36,0.74,0xe8eef5,-0.1,0.8,0);bx(g,0.9,0.2,0.76,0x7fb8e6,-0.1,0.82,0);
      [[0.62,0.46],[0.62,-0.46],[-0.62,0.46],[-0.62,-0.46]].forEach(function(q){wh.push(wheel(g,0.25,0.18,q[0],0.25,q[1]));});
      [0.28,-0.28].forEach(function(z){lt.push(bx(g,0.05,0.12,0.2,0xfff3b0,1.0,0.5,z,true));bx(g,0.05,0.1,0.2,0xd02020,-1.0,0.5,z,true);});
    }else if(k==="bike"){
      bx(g,1.0,0.12,0.14,0x222630,0,0.5,0);bx(g,0.4,0.22,0.24,col,0.15,0.68,0);bx(g,0.5,0.08,0.22,0x111111,-0.3,0.66,0);bx(g,0.3,0.25,0.2,0x6b7078,0,0.38,0);
      bx(g,0.06,0.6,0.06,0x9aa0a8,0.6,0.45,0);bx(g,0.08,0.08,0.5,0x9aa0a8,0.55,0.8,0);
      lt.push(bx(g,0.08,0.14,0.14,0xfff3b0,0.68,0.72,0,true));bx(g,0.06,0.08,0.14,0xd02020,-0.58,0.62,0,true);
      wh.push(wheel(g,0.3,0.1,0.6,0.3,0),wheel(g,0.3,0.1,-0.6,0.3,0));
    }else{
      bx(g,0.9,0.05,0.05,col,0,0.55,0);bx(g,0.05,0.3,0.05,0x9aa0a8,-0.3,0.6,0);bx(g,0.2,0.05,0.12,0x111111,-0.3,0.76,0);
      bx(g,0.05,0.5,0.05,0x9aa0a8,0.5,0.55,0);bx(g,0.05,0.05,0.4,0x9aa0a8,0.5,0.8,0);
      lt.push(bx(g,0.06,0.08,0.08,0xfff3b0,0.55,0.78,0,true));
      wh.push(wheel(g,0.32,0.05,0.55,0.32,0),wheel(g,0.32,0.05,-0.55,0.32,0));
    }
    var glow=[];
    lt.forEach(function(l){var s=new THREE.Sprite(new THREE.SpriteMaterial({map:radial("rgba(255,235,170,1)"),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0}));
      s.scale.set(1.1,1.1,1);s.position.set(l.position.x+0.25,l.position.y,l.position.z);g.add(s);glow.push(s);});
    scene.add(g);
    var v={k:k,g:g,wh:wh,glow:glow,home:home,x:home.x,z:home.z,yaw:home.yaw,mode:"parked",t:0,tx:0,tz:0,sp:sp};
    VH[k]=v;
  }
  // bx, bz: where the person stands to get on or off (between the vehicle and the house)
  make("car",{x:-4.3,z:3.9,yaw:-Math.PI/2,bx:-4.3,bz:3.3},0xc23a3a,4.5);
  make("bike",{x:3.0,z:4.1,yaw:Math.PI/2,bx:3.0,bz:3.5},0x2f6fd0,4.0);   // the motorcycle and the cycle stand side by side, a little apart (their paths out never cross, and both stay clear of the tree at x 8.8)
  make("cycle",{x:5.0,z:3.3,yaw:Math.PI/2,bx:5.0,bz:2.75},0x2fa36b,2.2);
})();
function vehStep(dt){
  var nightGlow=(typeof dayNow!=="undefined"&&dayNow)?0:0.75;
  for(var k in VH){var v=VH[k];
    var used=chs.some(function(c){return c.ride===k;});
    if(!used&&v.mode!=="parked"){v.mode="parked";v.x=v.home.x;v.z=v.home.z;v.yaw=v.home.yaw;}   // nobody rides it (they left the family, say): back in its place
    var mv=0;
    if(v.mode==="go"||v.mode==="come"){
      var dx=v.tx-v.x,dz=v.tz-v.z,d=Math.hypot(dx,dz);v.t+=dt;
      var sp=v.sp*(v.mode==="go"?Math.min(1,0.25+v.t*0.6):Math.max(0.3,Math.min(1,d/2.5)))*dt;
      if(d<=sp){v.x=v.tx;v.z=v.tz;mv=d;if(v.mode==="come"){v.mode="parked";v.yaw=v.home.yaw;}else v.mode="gone";}
      else{v.x+=dx/d*sp;v.z+=dz/d*sp;v.yaw=Math.atan2(dx,dz);mv=sp;}
    }
    v.wh.forEach(function(w){w.rotation.z-=mv/0.28;});
    v.g.position.set(v.x,-0.27,v.z);v.g.rotation.y=v.yaw-Math.PI/2;
    v.g.visible=v.mode!=="gone";
    v.glow.forEach(function(s){s.material.opacity=nightGlow*(v.mode==="parked"?0:1);});   // lights glow only while it moves at night
  }
}
var chs=[];
for(var n=0;n<4;n++){
  var pp=person(members[n]),nm=sprite(1.5,0.375,256,64),bb=sprite(0.55,0.55,64,64),sl=sprite(2.6,0.325,512,64);
  pp.g.add(nm.sp);pp.g.add(bb.sp);pp.g.add(sl.sp);sl.sp.position.y=2.52;sl.sp.visible=false;
  nm.sp.position.y=2.05;bb.sp.position.y=2.5;
  drawName(nm,members[n].n);drawBub(bb,"");
  pp.g.userData.c=n;scene.add(pp.g);
  var col=n&1,asl=members[n].h>=3;
  chs.push({i:n,g:pp.g,bd:pp.bd,P:pp.P,nm:nm,bb:bb,sl:sl,out:false,leaving:false,returning:false,kind:"desk",wt:0,
    x:asl?(col?1.8+HW:-1.8-HW):spot(n).x,y:fy(n>>1),z:asl?0.7:spot(n).z,
    path:[],next:rnd(1,4),act:-1,goal:-1,sit:-1,actT:0,pt:0,sa:-2,lie:asl,f:asl?1:0,yaw:0,ph:0,bt:0,btxt:"",mv:false});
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
  var p=[],tf=r===-2?2:(r<0?1:r>>1),tc=r<0?-1:(r&1);   // floors are as everywhere: 0 = upper (y 3), 1 = ground (y 0), 2 = the terrace (r === -2)
  var outside=c.z>1.75||c.y<-0.1,inHall=!outside&&Math.abs(c.x)<HX-0.05;
  var cf=outside?1:(c.y>3.05?2:(c.y>1.5?0:1)),cc=(outside||inHall||cf===2)?-1:(c.x<0?0:1),side=0;
  if(cc>=0&&cf===tf&&cc===tc){sofaDetour(p,fy(tf),c.x,c.z,tx,tz);p.push({x:tx,y:fy(tf),z:tz});c.path=p;return;}   // same room
  if(cf===2&&tf===2){   // along the terrace: round the benches, never over the stair opening
    if(c.z<0.4)p.push({x:c.x,y:6.25,z:0.5});
    if(tz<0.4)p.push({x:tx,y:6.25,z:0.5});
    p.push({x:tx,y:6.25,z:tz});c.path=p;return;
  }
  if(cc>=0){   // out of my room through its door
    var s0=cc?1:-1;side=s0;
    sofaDetour(p,fy(cf),c.x,c.z,s0*(HX+0.9),0.9);
    p.push({x:s0*(HX+0.9),y:fy(cf),z:0.9,dr:1},{x:s0*HX,y:fy(cf),z:0.9,dr:1},{x:s0*(HX-0.6),y:fy(cf),z:0.9,dr:1});
  }
  if(cf!==tf){   // the round stairs: you step on and off at the front, and walk once round the pole
    var sw=[];for(var q=0;q<SP.N;q++){var sq=spAt(q,0.5);sw.push({x:sq.x,y:spY(q),z:sq.z});}
    if(cf===2||tf===2){   // the second flight goes on up to the terrace (k = 16..31, y 3.2..6.25)
      var s2=[];for(var q3=0;q3<SP.N;q3++){var sq3=spAt(SP.N+q3,0.5);s2.push({x:sq3.x,y:3.0+(q3+1)*3.25/SP.N,z:sq3.z});}
      if(cf===2){   // down from the terrace, or from part-way down the upper flight
        var q4=SP.N-1;
        if(c.y>6.0){if(c.z<0.4)p.push({x:c.x,y:6.25,z:0.5});p.push({x:0.15,y:6.25,z:0.9},{x:0.15,y:6.25,z:0.45});}
        else{q4=0;for(var q5=0;q5<SP.N;q5++)if(s2[q5].y<=c.y+0.01)q4=q5;}
        for(var q6=q4;q6>=0;q6--)p.push(s2[q6]);
        if(tf===1){for(var q7=SP.N-1;q7>=0;q7--)p.push(sw[q7]);p.push({x:-0.1,y:0,z:0.1},{x:-0.1,y:0,z:0.9});}
        else p.push(sw[SP.N-1],{x:0.15,y:3,z:0.45},{x:0.15,y:3,z:0.9});
      }else{   // up to the terrace
        if(cf===1){p.push({x:-0.1,y:0,z:0.9},{x:-0.1,y:0,z:0.1});sw.forEach(function(w){p.push(w);});}
        else p.push({x:0.15,y:3,z:0.9},{x:0.15,y:3,z:0.45},sw[SP.N-1]);
        s2.forEach(function(w){p.push(w);});
        p.push({x:0.15,y:6.25,z:0.45},{x:0.15,y:6.25,z:0.9});
        if(tz<0.4)p.push({x:tx,y:6.25,z:0.5});
      }
    }
    else if(cf===1){p.push({x:-0.1,y:0,z:0.9},{x:-0.1,y:0,z:0.1});sw.forEach(function(w){p.push(w);});p.push({x:0.15,y:3,z:0.45},{x:0.15,y:3,z:0.9});}
    else{p.push({x:0.15,y:3,z:0.9},{x:0.15,y:3,z:0.45});for(var q2=SP.N-1;q2>=0;q2--)p.push(sw[q2]);p.push({x:-0.1,y:0,z:0.1},{x:-0.1,y:0,z:0.9});}
    side=0;
  }
  if(tc>=0){   // across the hall and in through the target room's door
    var ts=tc?1:-1;
    if(side!==ts)p.push({x:ts*(HX-0.6),y:fy(tf),z:0.9});
    if(gate)p.push({x:ts*(HX-0.6),y:fy(tf),z:0.9,gate:r});
    p.push({x:ts*HX,y:fy(tf),z:0.9,dr:1},{x:ts*(HX+0.9),y:fy(tf),z:0.9,dr:1});
  }
  if(tc>=0){var lw=p.length?p[p.length-1]:{x:c.x,z:c.z};sofaDetour(p,fy(tf),lw.x,lw.z,tx,tz);}
  p.push({x:tx,y:fy(tf),z:tz});c.path=p;
}
function inSofa(x,z,m){m=m||0.3;return Math.abs(x)>HW+3.72-m&&Math.abs(x)<HW+4.5+m&&z>-1.55-m&&z<-0.25+m;}   // the sofa (and a margin round it)
function spot(r){
  var z,x,t=0;
  do{
    if(r&1){z=rnd(-0.4,1.1);x=z<0.15?rnd(0.8+HW,3.45+HW):rnd(0.8+HW,2.3+HW);}
    else{z=rnd(-1.0,1.1);x=z<0.15?rnd(-3.45-HW,-0.8-HW):rnd(-2.3-HW,-0.8-HW);}
    t++;
  }while(inSofa(x,z)&&t<40);
  if(inSofa(x,z)){x=(r&1)?HW+1.05:-HW-1.05;z=-0.9;}
  return {x:x,z:z};
}
// somebody who sits to watch: the owner of the room takes the left seat (the one nearer the TV), a visitor the other
function roomIdx(c){if(c.hid||c.z>1.62||c.y<-0.1||c.y>3.1||Math.abs(c.x)<HX+0.05)return -1;return (c.y>1.5?0:2)+(c.x>0?1:0);}
function seatXZ(rr,k){var s=(rr&1)?1:-1;return {x:s*(HW+4.0),z:k?-1.17:-0.63,yaw:s>0?-Math.PI/2:Math.PI/2};}
function actXZ(c,rr){return (rr===1&&c!==chs[1])?seatXZ(1,1):ACT[rr];}   // Dad's "watching TV" is on the sofa; a visitor sits next to him
function tvPlaying(rr){var t=TVS[rr];return !!(t&&t.vid&&!t.vid.paused);}
function sitWant(c,i){
  var rr=roomIdx(c);if(rr<0||c.path.length||c.f>0.05||c.out||c.leaving||c.returning)return -1;
  if(!(tvPlaying(rr)||(rr===1&&c.act===1)))return -1;
  var k=(i===rr)?0:1;
  if(k===1)for(var j=0;j<4;j++)if(j!==i&&chs[j].sit===1&&roomIdx(chs[j])===rr)return -1;
  return k;
}
function sitStep(c,i,dt){   // returns true while this cartoon is sitting or on the way to the sofa
  var k=sitWant(c,i);
  if(k<0){c.sit=-1;return false;}
  var rr=roomIdx(c),p=seatXZ(rr,k);
  if(Math.abs(c.x-p.x)<0.1&&Math.abs(c.z-p.z)<0.1){
    c.sit=k;c.next=rnd(3,8);c.yaw=angLerp(c.yaw,p.yaw,Math.min(1,dt*6));
    if(!(rr===1&&c.act===1)){c.act=-1;c.goal=-1;}
    return true;
  }
  c.sit=-1;c.act=(rr===1&&c.act===1)?1:-1;c.goal=-1;c.vis=false;planTo(c,rr,p.x,p.z);return true;
}
// walking round the sofa instead of through it
function sofaDetour(p,yy,x0,z0,x1,z1){
  var s=x1>0?1:-1,hit=false,hb=false,tgt=inSofa(x1,z1,0.3);
  for(var t=0;t<=1.0001;t+=0.04){var x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;
    if(x*s>0&&Math.abs(x)>HW+2.15&&Math.abs(x)<HW+4.65&&z>-0.1&&z<1.5)hb=true;   // would clip the bed (and a margin round it)
    if(!tgt&&x*s>0&&inSofa(x,z,0.22))hit=true;}
  if(hb&&(z0<0.1||z1<0.1)){p.push({x:s*(HW+2.05),y:yy,z:-0.45});return;}   // between the bed and the sofa: first out to the TV side, in the free strip behind the bed
  if(hit)p.push({x:s*(HW+2.0),y:yy,z:-0.05});   // out into the middle of the room, on the hall side of the sofa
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
// tapping anywhere outside the TV panel closes it (a click on a TV in the house opens it again right after)
document.addEventListener("pointerdown",function(e){
  var b=el("tvBox");if(!b||b.hidden)return;
  if(b.contains(e.target))return;
  b.hidden=true;
},true);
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
    if(ok){bubble(c,"👋",1.5);if(CL.on&&v===CL.me&&CL.visit&&!members[r].empty)CL.visit(r,60);return;}   // let in: the family now sees my cartoon in that room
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
function onStairs(c){return c.y>0.1&&c.y<6.2&&c.z<0.1&&Math.hypot(c.x-SP.cx,c.z-SP.cz)<0.95;}
function angLerp(a,b,t){var d=((b-a+Math.PI*3)%(Math.PI*2))-Math.PI;return a+d*t;}

// ---------- camera ----------
var az=0.3,elv=0.13,zoom=1,target=new THREE.Vector3(0,3.2,0);
function place(){
  var asp=cv.clientWidth/Math.max(1,cv.clientHeight);
  var r0=Math.max(11.5,17.9/asp)*zoom;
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
  var targets=chs.map(function(c){return c.g;}).concat(bulbs,boxes,swHit,tvHit,terHit);
  var hits=ray.intersectObjects(targets,true),room=-1,terTap=false,i;
  for(i=0;i<hits.length;i++){
    var o=hits[i].object,ci=owner(o);
    if(o.userData.tv!==undefined){tvOpen(o.userData.tv);return;}
    if(o.userData.bulb!==undefined){toggleBulb(o.userData.bulb);return;}
    if(o.userData.sw!==undefined){toggleBulb(o.userData.sw);return;}
    if(ci>=0){sel=ci;picked=true;SND.select();el("hrs").value=Math.min(4,members[sel].h);info();return;}
    if(o.userData.ter&&room<0)terTap=true;
    if(o.userData.room!==undefined&&room<0&&!terTap)room=o.userData.room;
  }
  if(terTap&&room<0){   // a tap on the terrace sends the chosen person up there
    var ct=chs[sel];
    if(members[sel].h>=3||ub[sel]===0){say(members[sel].n+" is asleep. Wake them up or press “I am OK” first.");return;}
    if(onStairs(ct)||isAway(sel)||ct.out||ct.leaving||ct.returning)return;
    rvClear(ct,sel,true);SND.select();terGo(ct,sel);
    if(CL.on&&sel===CL.me&&CL.visit){ct.tt=60;CL.visit(4,60);}   // the family sees it up there too
    return;
  }
  if(room>=0){
    var c=chs[sel];
    if(members[sel].h>=3||ub[sel]===0){say(members[sel].n+" is asleep. Wake them up or press “I am OK” first.");return;}
    if(onStairs(c))return;
    if(c.ter)terDrop(c);
    rvClear(c,sel);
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
if(el("awVeh"))[].forEach.call(el("awVeh").children,function(x){x.onclick=function(){
  VSEL=x.getAttribute("data-v");try{localStorage.setItem("jyot_veh",VSEL);}catch(e){}vehUi();};});
el("awSet").onclick=function(){
  var i=awMine(),t=el("awTxt").value.trim().slice(0,40);
  if(!t){say("Write what you are doing, for example: I am at work.");return;}
  var hrs=parseFloat(el("awHrs").value)||1;
  var vv=vOK(VSEL)?VSEL:"";
  if(vv&&vBy(vv,i)>=0){say(VEM[vv]+" "+TX(VNM[vv])+" "+TX("is out with")+" "+members[vBy(vv,i)].n+". "+TX("Choose another."));vehUi();return;}
  away[i]={t:t,u:Date.now()+hrs*3600000,v:vv};awSave();el("awTxt").value="";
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
var rl=[0,0,0,0],clock=new THREE.Clock(),amber=new THREE.Color(0xffd27a),night=new THREE.Color(0x5a78ff),nlamp=new THREE.Color(0xff9a4a);
function awayStep(c,i,aw,dt){
  c.act=-1;c.goal=-1;c.lie=false;
  var s=awaySpot(i);
  if(c.ride){var vr=VH[c.ride];   // riding: the person goes where the vehicle goes
    c.x=vr.x;c.z=vr.z;c.y=-0.27+(c.ride==="car"?0:(c.ride==="bike"?0.2:0.25));c.yaw=vr.yaw;
    c.hid=(c.ride==="car")||vr.mode==="gone";
  }
  if(aw){
    c.returning=false;c.kind=(c.ride||c.vk)?"ride":awKind(away[i].t);
    if(!c.out&&!c.leaving&&c.f<0.05&&!c.path.length){   // walk down to the ground floor, out through the front, to my spot (or to my vehicle)
      c.leaving=true;
      c.vk=(vOK(away[i].v)&&VH[away[i].v].mode==="parked")?away[i].v:"";
      planTo(c,-1,0,1.3);
      if(c.vk){var h0=VH[c.vk].home;c.kind="ride";c.path.push({x:0,y:0,z:2.45},{x:0,y:-0.27,z:2.6},{x:h0.bx,y:-0.27,z:h0.bz});}
      else c.path.push({x:0,y:0,z:2.45},{x:0,y:-0.27,z:2.6},{x:s.x,y:-0.27,z:s.z});
    }
    if(c.leaving&&!c.path.length){
      if(c.vk&&!c.ride){   // get on and ride away
        var vv=VH[c.vk];
        if(vv.mode==="parked"){c.ride=c.vk;vv.mode="go";vv.t=0;vv.tx=vv.home.x<0?-19:19;vv.tz=vv.home.z;}
        else{c.vk="";c.kind=awKind(away[i].t);c.path.push({x:s.x,y:-0.27,z:s.z});}   // someone took it first: go on foot
      }else if(c.ride){if(VH[c.ride].mode==="gone"){c.leaving=false;c.out=true;c.wt=0;}}
      else{c.leaving=false;c.out=true;c.wt=0;}
    }
    if(c.out&&c.kind==="walk"&&!c.path.length&&c.f<0.05){   // taking a walk around the spot
      c.wt-=dt;if(c.wt<=0){c.wt=rnd(2,5);c.path.push({x:s.x+rnd(-1.2,1.2),y:-0.27,z:s.z+rnd(-0.9,0.9)});}
    }
  }else{   // time is up, or "I am back": walk home
    if(!c.returning&&(c.out||c.leaving)){
      c.returning=true;c.out=false;c.leaving=false;
      if(c.ride){   // the vehicle comes back from the edge of the screen
        var v2=VH[c.ride];if(v2.mode==="gone"){v2.x=v2.home.x<0?-19:19;v2.z=v2.home.z;}
        v2.mode="come";v2.tx=v2.home.x;v2.tz=v2.home.z;v2.t=0;
      }else{
        var sp=spot(i);planTo(c,i,sp.x,sp.z);
        c.path.unshift({x:0,y:-0.27,z:2.6},{x:0,y:0,z:2.4},{x:0,y:0,z:1.4});   // up the front step and in
      }
    }
    if(c.returning&&c.ride&&VH[c.ride].mode==="parked"){   // parked: get off, walk up the path and in
      var h1=VH[c.ride].home;c.ride=null;c.vk="";c.hid=false;c.x=h1.bx;c.z=h1.bz;c.y=-0.27;
      var sp2=spot(i);planTo(c,i,sp2.x,sp2.z);
      c.path.unshift({x:0,y:-0.27,z:2.6},{x:0,y:0,z:2.4},{x:0,y:0,z:1.4});
    }
    if(c.returning&&!c.ride&&!c.path.length&&c.f<0.05){c.returning=false;c.next=rnd(1,3);}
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
    if(busy){c.sit=-1;if(c.ter)terDrop(c);if(c.rv)rvClear(c,i);awayStep(c,i,aw,dt);}
    else if(slp){
      c.act=-1;c.goal=-1;c.sit=-1;if(c.ter)terDrop(c);if(c.rv)rvClear(c,i);
      if(!c.lie){
        var at=Math.abs(c.x-ax)<0.15&&Math.abs(c.z-az0)<0.15&&Math.abs(c.y-fy(i>>1))<0.1;
        if(!c.path.length&&!at)planTo(c,i,ax,az0);else if(!c.path.length&&at)c.lie=true;
      }
    }else{
      if(c.lie){c.lie=false;c.next=1;}
      var sitting=rvStep(c,i,dt)||(c.ter?terStep(c,i,dt):sitStep(c,i,dt));
      if(!sitting&&c.f<0.05&&!c.path.length&&c.act<0){
        c.next-=dt;
        if(c.next<=0&&terWant(c,i)){terGo(c,i);c.next=rnd(3,8);}
        else if(c.next<=0){
          var rr=Math.random()<0.65?pickRoom():(c.x<0?0:1)+(c.y>1.5?0:2);
          if(!canWander(i,rr))rr=i;
          if(Math.random()<0.7&&lvl(members[rr].h)>0.3&&ub[rr]>0){var ax2=actXZ(c,rr);planTo(c,rr,ax2.x,ax2.z);c.goal=rr;}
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
      P.lL.rotation.x=sw;P.lR.rotation.x=-sw;P.aL.rotation.x=-sw*0.8;P.aR.rotation.x=sw*0.8;P.fL.rotation.x*=0.8;P.fR.rotation.x*=0.8;P.aL.rotation.z*=0.8;P.aR.rotation.z*=0.8;
      c.bd.position.y=Math.abs(Math.sin(c.ph))*0.03;
    }else{
      var br=Math.sin(T*1.6+i)*0.04;
      P.lL.rotation.x*=0.8;P.lR.rotation.x*=0.8;P.aL.rotation.x=P.aL.rotation.x*0.8+br;P.aR.rotation.x=P.aR.rotation.x*0.8+br;
      P.fL.rotation.x*=0.8;P.fR.rotation.x*=0.8;if(c.act!==0&&c.act!==3){P.aL.rotation.z*=0.8;P.aR.rotation.z*=0.8;}
      c.bd.position.y=0;c.bd.rotation.z*=0.8;
      if(c.act>=0&&c.f<0.05)doAct(c,T,dt);
    }
    // sitting on the sofa: hips down, thighs forward, knees bent, hands in the lap
    c.sk=(c.sk||0)+(((c.sit>=0&&!c.lie)?1:0)-(c.sk||0))*Math.min(1,dt*5);
    if(c.sk>0.01){
      var kk=c.sk;
      P.lL.rotation.x+=(-1.5-P.lL.rotation.x)*kk;P.lR.rotation.x+=(-1.5-P.lR.rotation.x)*kk;
      P.kL.rotation.x=1.5*kk;P.kR.rotation.x=1.5*kk;
      P.aL.rotation.x+=(-0.5-P.aL.rotation.x)*kk;P.aR.rotation.x+=(-0.5-P.aR.rotation.x)*kk;
      c.bd.position.y+=kk*(0.45/m.sc-0.92);
    }else{P.kL.rotation.x=0;P.kR.rotation.x=0;}
    // a phone in the right hand: at the ear during a call, in front of the chest while a message is typed or read
    var pst=(c.f>0.5)?0:phoneOnCall(i)?2:(PHM[i]>0?1:0);
    if(PHM[i]>0)PHM[i]-=dt;
    c.pk=(c.pk||0)+((pst?1:0)-(c.pk||0))*Math.min(1,dt*6);
    if(pst)c.pst=pst;
    if(c.pk>0.02){
      var k=c.pk,call=c.pst===2,tx=call?-1.3:0.05,tz=call?-0.2:-0.5,tf=call?-2.6:-1.55;
      P.aR.rotation.x+=(tx-P.aR.rotation.x)*k;P.aR.rotation.z+=(tz-P.aR.rotation.z)*k;P.fR.rotation.x+=(tf-P.fR.rotation.x)*k;
      if(call&&pst)c.bd.position.y=Math.abs(Math.sin(T*9))*0.01;
    }
    if(c.ter===2)terPose(c,T);
    P.ph.visible=c.pk>0.15&&!c.model;
    P.bk.visible=c.act===3&&!c.mv&&c.f<0.05&&c.pk<0.3&&!c.model;
    if(c.model){
      var ma=c.model.act,wa=c.f>0.5?(ma.lie||ma.idle):c.mv?ma.walk:c.act===2?(ma.type||ma.idle):c.act===0?(ma.cook||ma.idle):ma.idle;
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
    if(c.say>0)c.say-=dt;
    drawStatus(c.sl,aw&&!members[i].empty?away[i].t:(c.say>0?c.stx:""));
    c.bb.sp.position.y=(aw||c.say>0)?2.95:2.5;
    var bt="";
    if(c.bt>0){bt=c.btxt;c.bt-=dt;}
    else if(aw)bt=(c.kind==="ride")?(VEM[c.ride||c.vk||away[i].v]||"🚗"):(c.kind==="walk")?"🚶":"💼";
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
    var nvT=(sleepMode&&!members[i].empty)?1:0,k2=Math.min(1,dt*(nvT?0.9:1.5));   // curtain closes slowly, the night bulb comes up
    curV[i]+=(nvT-curV[i])*k2;nbV[i]+=(nvT-nbV[i])*Math.min(1,dt*2.5);
    CURT[i][0].scale.x=CURT[i][1].scale.x=0.1+0.9*curV[i];
    NBL[i].m.color.setRGB(0.23+0.77*nbV[i],0.16+0.5*nbV[i],0.1+0.2*nbV[i]);NBL[i].g.material.opacity=0.9*nbV[i];
    if(fl[i]>0){fl[i]-=dt;L*=(Math.floor(fl[i]*28)%2)?0.25:1;}
    c.g.visible=!members[i].empty&&!c.hid;
    lights[i].color.copy(sleepMode?nlamp:amber);
    lights[i].intensity=(sleepMode?0.32:L*2.6)*(dayNow?0.5:1);
    glows[i].material.opacity=Math.min(1,L*0.9)*(dayNow?0.2:1);
    bmats[i].color.setRGB(0.25+0.75*L,0.25+0.7*L,0.2+0.5*L);
    if(members[i].empty){lights[i].intensity=0;glows[i].material.opacity=0;}
  }
  for(var qs=0;qs<4;qs++){
    sws[qs].r.rotation.x+=((ub[qs]>0?-0.32:0.32)-sws[qs].r.rotation.x)*Math.min(1,dt*18);
    sws[qs].led.color.setHex(ub[qs]>0?0xffc866:0x5a7aff);
  }
  vehStep(dt);terTick(dt);
  var sdT=chs.some(function(c){return !c.hid&&c.g.visible&&!c.lie&&Math.abs(c.x)<1.2&&c.z>1.2&&c.z<3.4&&c.y<0.6;})?1:0;   // somebody is at the front door
  SD.o+=(sdT-SD.o)*Math.min(1,dt*4);
  SD.l.position.x=-0.55-SD.o*1.0;SD.r.position.x=0.55+SD.o*1.0;
  DR.forEach(function(d){
    // a door opens only for someone really going through it (a waypoint of their route is the doorway), or standing in it; passing by in the hall does not open it
    var near=chs.some(function(c){
      if(c.out||c.lie||!c.g.visible||c.gateWait!==undefined)return false;
      if(Math.abs(c.y-d.f)>1.3)return false;
      var dx=Math.abs(c.x-d.s*HX),dz=Math.abs(c.z-0.9);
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
  updP(dt);
  renderer.render(scene,camera);
  requestAnimationFrame(frame);
}
