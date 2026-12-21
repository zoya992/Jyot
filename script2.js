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
  // the nameplate is the middle panel of the terrace's front railing (between the top rail, y 7.2, and the middle rail, y 6.45): it belongs to the house and does not float
  var c=document.createElement("canvas");c.width=768;c.height=160;
  var tex=new THREE.CanvasTexture(c);
  var gp=new THREE.Group();gp.position.set(0,6.825,1.72);gp.visible=false;scene.add(gp);
  var wood=new THREE.Mesh(new THREE.BoxGeometry(3.1,0.65,0.07),new THREE.MeshLambertMaterial({color:0x2e1d0e}));gp.add(wood);
  var gold=new THREE.MeshLambertMaterial({color:0xd8a93a,emissive:0x3a2a08});
  [[3.16,0.05,0,0.33],[3.16,0.05,0,-0.33],[0.05,0.65,1.57,0],[0.05,0.65,-1.57,0]].forEach(function(q){var m=new THREE.Mesh(new THREE.BoxGeometry(q[0],q[1],0.1),gold);m.position.set(q[2],q[3],0.01);gp.add(m);});
  var face=new THREE.Mesh(new THREE.PlaneGeometry(2.96,0.6),new THREE.MeshBasicMaterial({map:tex,transparent:true}));face.position.z=0.041;gp.add(face);
  [-1.62,1.62].forEach(function(px){   // a little light on top of the rail at each end of the panel, on at night
    var bulb=new THREE.Mesh(new THREE.SphereGeometry(0.07,8,6),new THREE.MeshBasicMaterial({color:0xffe2a0}));bulb.position.set(px,0.475,0.02);gp.add(bulb);
    var lg=new THREE.Sprite(new THREE.SpriteMaterial({map:radial("rgba(255,220,150,1)"),blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:0.8}));
    lg.scale.set(0.9,0.9,1);lg.position.set(px,7.3,1.78);scene.add(lg);lampG.push(lg);
  });
  HN.sp=gp;HN.c=c;HN.tex=tex;
})();
var HN_DEF="ZOYA HAVEN";   // shown on every house until somebody gives it a name
function hnCustom(){return (CL.on?HN.cloud:HN.demo)||"";}
function hnText(){return hnCustom()||HN_DEF;}
function hnShow(){
  var t=hnText();if(t===HN.shown)return;HN.shown=t;
  if(!HN.sp)return;
  HN.sp.visible=!!t;
  if(!t)return;
  var g=HN.c.getContext("2d"),s=100;
  g.clearRect(0,0,768,160);
  g.font="bold "+s+"px system-ui,sans-serif";
  while(g.measureText(t).width>720&&s>26){s-=4;g.font="bold "+s+"px system-ui,sans-serif";}
  g.textAlign="center";g.textBaseline="middle";
  g.shadowColor="rgba(0,0,0,0.75)";g.shadowBlur=10;g.lineWidth=8;g.strokeStyle="rgba(20,14,0,0.85)";
  g.strokeText(t,384,84);g.shadowBlur=0;g.fillStyle="#f3d27a";g.fillText(t,384,84);
  HN.tex.needsUpdate=true;
}
window.setHouseName=function(t){HN.cloud=String(t||"").slice(0,24);hnShow();hnUi();};   // cloud.js calls this when the family's house name arrives
function hnCan(){return !CL.on||CL.adm===CL.me;}
function hnUi(){
  var inp=el("hnIn"),b=el("hnBtn"),h=el("hnHint");if(!inp)return;
  var can=hnCan();
  inp.disabled=!can;b.disabled=!can;
  h.textContent=can?"Shown on the house. Empty means ZOYA HAVEN.":"Only the admin can change the house name.";
  if(document.activeElement!==inp)inp.value=hnCustom();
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
  phoneMsg(awMine(),4);   // my cartoon takes the phone out while I type
  if(CL.on){CL.send(i,txt);return;}
  (CM.msgs[i]=CM.msgs[i]||[]).push({me:1,t:txt,ts:Date.now()});cmSave();renderMsgs();SND.select();
  if(ub[i]!==0&&members[i].h<3){   // demo: the other person answers after a moment
    setTimeout(function(){
      (CM.msgs[i]||[]).forEach(function(x){if(x.me)x.seen=true;});SEENAT[i]=Date.now();
      (CM.msgs[i]=CM.msgs[i]||[]).push({me:0,t:TX(REPLIES[Math.floor(Math.random()*REPLIES.length)]),ts:Date.now()});cmSave();phoneMsg(i,4);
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
  rw.className="rwin"+((c.state==="on"&&!cSleep(c))?" lit talk":"")+(c.state==="on"?" on":"")+((c.state==="ringing"&&c.incoming)?" ring":"");
  avSet(c.i>=0?c.i:GUEST);
  el("cmName").textContent=cName(c);
  el("cmState").textContent=c.state==="ringing"?(c.incoming?"Incoming "+(c.video?"video":"voice")+" call":"Calling…"):(c.video?"Video call":"Voice call");
  el("cIn").hidden=!(c.state==="ringing"&&c.incoming);
  el("cOut").hidden=(c.state==="ringing"&&c.incoming);
  var hv=!!(c.video&&c.stream&&c.stream.getVideoTracks().length);
  el("lv").style.display=hv?"block":"none";
  el("cFlip").style.display=hv?"":"none";
  el("cMin").hidden=(c.state==="ringing"&&c.incoming);   // an incoming call must be answered or declined first
  try{miniTick();}catch(e){}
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
    try{miniTick();}catch(e){}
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
  if(c.i>=0){CM.calls.unshift({i:c.i,video:c.video,inc:c.incoming,res:c.t0?"ok":(res||"missed"),dur:dur,ts:Date.now()});
  CM.calls=CM.calls.slice(0,20);cmSave();}   // calls with contacts are not in the family log
  try{miniSet(false);if(document.pictureInPictureElement)document.exitPictureInPicture().catch(function(){});}catch(e){}
  CM.call=null;ovHide();renderLog();
  if(c.i>=0&&c.incoming&&!c.t0&&(res||"missed")==="missed"){var bm=BS();bm.ms[c.i]=(bm.ms[c.i]||0)+1;bsSave();}   // a missed call: a mark on their name
  badges();
  say(c.t0?"Call with "+cName(c)+" ended ("+fmtDur(dur)+").":"Call with "+cName(c)+": "+(res==="declined"?"declined.":"no answer."));
}
function tryCall(i,video){
  if(CM.call){say("You are already on a call.");return;}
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
// ---------- minimize a running call: a bar at the top, and a small video window for video calls ----------
var PipOK=false;try{PipOK=!!(document.pictureInPictureEnabled&&window.HTMLVideoElement&&HTMLVideoElement.prototype.requestPictureInPicture);}catch(e){}
function miniSet(on){
  CM.mini=!!on;
  var b=el("callBar"),f=el("callFloat");
  b.hidden=!on;
  if(!on){f.hidden=true;try{el("rv2").srcObject=null;}catch(e){}}
  try{document.documentElement.style.setProperty("--cbh",(on?b.offsetHeight+6:0)+"px");}catch(e){}
  if(on)miniTick();
}
function miniTick(){
  var c=CM.call;if(!c)return;
  var vv=el("rv"),rem=!!(vv.className==="big"&&vv.srcObject);
  el("cPip").hidden=!(PipOK&&c.video&&c.state==="on"&&rem);
  if(!CM.mini)return;
  el("cbName").textContent=cName(c);
  el("cbIc").textContent=c.video?"🎥":"📞";
  el("cbTime").textContent=c.state==="on"?fmtDur(Math.floor((Date.now()-c.t0)/1000)):"Calling…";
  el("cbWarn").hidden=!(c.micOffShown||!el("micWarn").hidden);   // the other person cannot hear: tap to fix
  var t=c.stream&&c.stream.getAudioTracks&&c.stream.getAudioTracks()[0];
  el("cbMute").textContent=(t&&!t.enabled)?"🔇":"🎤";
  var f=el("callFloat"),show=!!(c.video&&rem&&!document.pictureInPictureElement);
  f.hidden=!show;
  if(show){var r2=el("rv2");if(r2.srcObject!==vv.srcObject){r2.srcObject=vv.srcObject;var p=r2.play();if(p&&p.catch)p.catch(function(){});}}
}
function minimizeCall(){
  var c=CM.call;if(!c||(c.incoming&&c.state==="ringing"))return;
  ovHide();miniSet(true);
}
function restoreCall(){
  var c=CM.call;if(!c)return;
  miniSet(false);
  ["ctOv","setOv"].forEach(function(id){try{el(id).classList.remove("on");}catch(e){}});   // other full screens step aside
  ovShow("call");callUI(c);
}
el("cMin").onclick=minimizeCall;
el("cbOpen").onclick=restoreCall;
el("cbMute").onclick=function(){el("cMute").onclick();miniTick();};
el("cbEnd").onclick=function(){endCall("ok");};
el("cPip").onclick=function(){
  var v=el("rv");
  if(document.pictureInPictureElement){document.exitPictureInPicture().catch(function(){});return;}
  if(!v.requestPictureInPicture){say("Picture in picture is not available on this phone.");return;}
  v.requestPictureInPicture().then(function(){minimizeCall();}).catch(function(){say("Picture in picture is not available on this phone.");});
};
// when the person leaves Chrome during a video call, Chrome may open the picture in picture window by itself
try{if(navigator.mediaSession&&navigator.mediaSession.setActionHandler)navigator.mediaSession.setActionHandler("enterpictureinpicture",function(){
  var c=CM.call,v=el("rv");if(c&&c.video&&c.state==="on"&&v.requestPictureInPicture)v.requestPictureInPicture().catch(function(){});
});}catch(e){}
// drag the small video window; a tap on it opens the call again
(function(){
  var f=el("callFloat"),sx=0,sy=0,ox=0,oy=0,mv=false,dn=false;
  f.addEventListener("pointerdown",function(e){dn=true;mv=false;sx=e.clientX;sy=e.clientY;var r=f.getBoundingClientRect();ox=r.left;oy=r.top;try{f.setPointerCapture(e.pointerId);}catch(x){}});
  f.addEventListener("pointermove",function(e){
    if(!dn)return;var dx=e.clientX-sx,dy=e.clientY-sy;
    if(!mv&&Math.abs(dx)+Math.abs(dy)<8)return;mv=true;
    var W=window.innerWidth,H=window.innerHeight,w=f.offsetWidth,h=f.offsetHeight;
    f.style.left=Math.max(4,Math.min(W-w-4,ox+dx))+"px";f.style.top=Math.max(4,Math.min(H-h-4,oy+dy))+"px";f.style.right="auto";f.style.bottom="auto";
  });
  f.addEventListener("pointerup",function(){
    if(!dn)return;dn=false;
    if(!mv){restoreCall();return;}
    var r=f.getBoundingClientRect(),W=window.innerWidth;f.style.left=((r.left+r.width/2<W/2)?8:W-r.width-8)+"px";   // rest against the nearer side
  });
  f.addEventListener("pointercancel",function(){dn=false;});
})();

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
var GUEST={skin:0xdcb08a,hair:0x3a2a1f,shirt:0x5f7f9f,long:0};   // the face for a contact outside the family
function cName(c){return c.nm||members[c.i].n;}
function cSleep(c){return c.i>=0&&ub[c.i]===0;}
function avSet(i){
  var m=typeof i==="object"?i:members[i],h=hx(m.hair);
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
  var slp=cSleep(c),lev=0;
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
      if(c.cloud){var i=c.i,v=c.video,ct=c.ct;say("The microphone is on now. Calling again.");endCall("ok");setTimeout(function(){if(ct)CL.ctCall(ct,v);else callNow(i,v);},900);}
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

// ---------- the terrace: two benches and two planters, and cartoons who go up to sit, look at the view and talk (all on this phone only) ----------
var TER={S:[{x:-3.3,z:-1.13},{x:-2.7,z:-1.13},{x:2.7,z:-1.13},{x:3.3,z:-1.13}],occ:[-1,-1,-1,-1],tt:6,spk:-1,last:-1};
(function(){
  var y0=6.25,teal=0x2c5d63,wood=0x5a3a22;
  [-3.0,3.0].forEach(function(cx){   // a two-seat bench against the back railing, either side of the stair opening, facing the front
    B(1.3,0.08,0.6,wood,cx,y0+0.3,-1.25);B(1.2,0.05,0.5,teal,cx,y0+0.365,-1.25);
    B(1.3,0.5,0.08,wood,cx,y0+0.62,-1.53);B(1.2,0.3,0.06,teal,cx,y0+0.6,-1.48);
    [-0.65,0.65].forEach(function(dx){B(0.08,0.22,0.6,wood,cx+dx,y0+0.48,-1.25);});
    [[-0.58,-1.49],[-0.58,-1.01],[0.58,-1.49],[0.58,-1.01]].forEach(function(q){GB(0.06,0.26,0.06,cx+q[0],y0+0.13,q[1]);});
  });
  plant(-5.45,y0,-1.3);plant(5.45,y0,-1.3);
  var th=new THREE.Mesh(new THREE.BoxGeometry(11.8,1.0,3.44),new THREE.MeshBasicMaterial({visible:false}));   // tapping the terrace sends the chosen person up
  th.position.set(0,6.75,0);th.userData.ter=true;scene.add(th);terHit.push(th);
  chs.forEach(function(c){c.ter=0;c.tseat=-1;c.say=0;c.stx="";c.tt=0;c.hold=0;});
})();
var TER_SOLO=[["enjoying the breeze 🌤"],["looking at the moon 🌙"]];
var TER_TALK=[["What a lovely day 😊","Shall we have some tea? ☕","The view is so nice from here","Look at the birds 🐦","Did you eat? 🍽"],["Look at the stars ✨","The moon is so bright 🌙","The breeze is cool tonight","Shall we sit a bit longer?"]];
var TER_REPLY=["Yes, very nice! 😊","Haha, true 😄","Yes, let's 👍"];
function terFree(c){var q=c.tseat;if(q>=0&&TER.occ[q]===c.i)TER.occ[q]=-1;c.tseat=-1;}
function terDrop(c){terFree(c);c.ter=0;c.say=0;c.sit=-1;}   // back to normal life (asleep, out, or sent somewhere else)
function terCount(){var n=0;for(var j=0;j<4;j++)if(chs[j].ter)n++;return n;}
function terSeats(){var a=[];for(var q=0;q<4;q++)if(TER.occ[q]<0)a.push(q);return a;}
function terSpot(c){   // a place along the front railing to stand and look out
  var x,z,t=0,ok;
  do{x=rnd(-5.3,5.3);z=rnd(0.5,1.4);ok=true;
    for(var j=0;j<4;j++){var o=chs[j];if(o!==c&&o.ter&&Math.hypot(o.x-x,o.z-z)<0.8)ok=false;}
    t++;}while(!ok&&t<14);
  return {x:x,z:z};
}
function terGo(c,i){   // up the stairs: to a free bench seat, or to the railing
  terFree(c);c.act=-1;c.goal=-1;c.vis=false;c.sit=-1;
  var fs=terSeats(),x,z;
  if(fs.length&&Math.random()<0.7){var q=fs[Math.floor(Math.random()*fs.length)];c.tseat=q;TER.occ[q]=c.i;x=TER.S[q].x;z=TER.S[q].z;}
  else{var p=terSpot(c);x=p.x;z=p.z;}
  c.ter=1;c.tt=rnd(50,120);c.hold=rnd(4,8);c.say=0;
  planTo(c,-2,x,z);
  bubble(c,dayNow?"🌤":"🌙",2);
}
function terLeave(c,i){terFree(c);c.sit=-1;c.say=0;c.ter=3;var sp=spot(i);c.vis=false;planTo(c,i,sp.x,sp.z);}   // down, to my room
function terWant(c,i){
  if(Math.random()>0.1)return false;
  if(c.ter||c.gateWait!==undefined||members[i].empty||lvl(members[i].h)<=0.3)return false;
  if(tvPlaying(i)||phoneOnCall(i)||ringing(i))return false;
  return terCount()<4;
}
function terSay(c,t){c.stx=TX(t);c.say=4.5;}
function terTick(dt){   // a short line every few seconds: a chat between two or more, or a quiet remark when alone
  TER.tt-=dt;if(TER.tt>0)return;TER.tt=rnd(5,8);
  var up=[],j,c;
  for(j=0;j<4;j++){c=chs[j];if(c.ter===2&&!c.path.length)up.push(c);}
  var d=dayNow?0:1;
  if(up.length>=2){
    var free=up.filter(function(o){return !(o.say>0);});if(!free.length)return;
    var sp=free[Math.floor(Math.random()*free.length)];
    if(free.length>1&&sp.i===TER.last)sp=free[(free.indexOf(sp)+1)%free.length];
    var line=(TER.last>=0&&TER.last!==sp.i&&Math.random()<0.5)?TER_REPLY[Math.floor(Math.random()*TER_REPLY.length)]:TER_TALK[d][Math.floor(Math.random()*TER_TALK[d].length)];
    terSay(sp,line);TER.spk=sp.i;TER.last=sp.i;
  }else if(up.length===1){
    TER.tt=rnd(12,20);TER.spk=-1;TER.last=-1;
    if(Math.random()<0.7)terSay(up[0],TER_SOLO[d][0]);
  }
}
function terStep(c,i,dt){   // true while this cartoon belongs to the terrace: on the way up, up there, or on the way down
  var st=c.ter;
  if(st===3){if(!c.path.length){c.ter=0;c.next=rnd(3,8);return false;}return true;}
  if(st===1){if(!c.path.length){if(c.y>6.0){c.ter=2;c.hold=rnd(3,6);}else{terDrop(c);return false;}}return true;}
  if(!c.path.length&&c.y<6.0){terDrop(c);return false;}   // somebody else walked this cartoon down: it is no longer up here
  c.act=-1;c.goal=-1;c.tt-=dt;
  if(c.tt<=0||tvPlaying(i)||phoneOnCall(i)||ringing(i)||members[i].empty||lvl(members[i].h)<=0.3){terLeave(c,i);return true;}
  if(c.path.length)return true;
  var sp=(TER.spk>=0&&TER.spk!==i&&chs[TER.spk].ter===2&&chs[TER.spk].say>0)?chs[TER.spk]:null,want=0;   // look at whoever is talking, otherwise out at the view
  if(sp){var dx=sp.x-c.x,dz=sp.z-c.z;want=c.tseat>=0?Math.max(-0.9,Math.min(0.9,Math.atan2(dx,Math.abs(dz)+1.2))):Math.atan2(dx,dz);}
  c.yaw=angLerp(c.yaw,want,Math.min(1,dt*5));
  if(c.tseat>=0){c.sit=0;return true;}
  c.hold-=dt;
  if(c.hold<=0){
    var fs=terSeats();
    if(fs.length&&Math.random()<0.4){var q=fs[Math.floor(Math.random()*fs.length)];c.tseat=q;TER.occ[q]=c.i;planTo(c,-2,TER.S[q].x,TER.S[q].z);}
    else{var p=terSpot(c);planTo(c,-2,p.x,p.z);}
    c.hold=rnd(4,9);
  }
  return true;
}
// ---------- somebody sent THEIR OWN cartoon to a room or the terrace: the family sees it on every phone (the family cloud only; the place travels inside the encrypted status) ----------
var RV=[null,null,null,null],MYV=null;   // {r: 0-3 a room, 4 the terrace; u: until (ms); k: id}. RV is what the others sent, MYV what I sent
function rvNow(i){var d=CL.on?(i===CL.me?MYV:RV[i]):null;return (d&&d.u>Date.now())?d:null;}
function rvClear(c,i,keep){   // this cartoon is no longer "sent" (new orders, sleep, out); keep = another visit follows at once
  c.rv=0;
  if(CL.on&&i===CL.me&&MYV){MYV=null;if(!keep&&CL.visit)CL.visit(-1);}
}
function rvStep(c,i,dt){   // true while a visit sent from somebody's phone owns this cartoon
  var d=rvNow(i);
  if(!d){
    if(!c.rv)return false;
    var was=c.rv;c.rv=0;
    if(String(was).charAt(0)==="4")return false;   // the terrace: it comes down by itself when its time up there is over
    c.sit=-1;c.vis=false;var sp=spot(i);planTo(c,i,sp.x,sp.z);c.next=6;return true;   // the time is over: back to my own room
  }
  if(c.rv!==d.k){   // a new one (my own cartoon was marked when I sent it)
    c.rv=d.k;c.act=-1;c.goal=-1;c.sit=-1;c.vis=false;
    if(d.r===4){if(c.ter)terFree(c);terGo(c,i);c.tt=Math.max(5,(d.u-Date.now())/1000);return false;}
    if(members[d.r].empty)return false;
    if(c.ter)terDrop(c);
    var sp2=spot(d.r);planTo(c,d.r,sp2.x,sp2.z);c.hold=rnd(5,9);return true;
  }
  if(d.r===4)return false;
  if(c.path.length)return true;
  if(sitStep(c,i,dt))return true;   // when a TV plays there the visitor sits too
  c.hold-=dt;if(c.hold<=0){var s3=spot(d.r);planTo(c,d.r,s3.x,s3.z);c.hold=rnd(5,9);}   // looks around the room
  return true;
}
function terPose(c,T){   // the one who is talking waves a hand
  if(c.say>0&&!c.mv){c.P.aR.rotation.x=-1.0+Math.sin(T*6)*0.35;c.P.aR.rotation.z=-0.35;}
}
loadAway();resize();info();csUi();frame();
window.__s2=1;
