// cloud.js: family cloud for Jyot 3D (Firebase). Loaded after script.js.
// Works only from a web address (http/https). Otherwise the demo mode stays on.
(function(){
var msgEl=el("cloudMsg"),body=el("cloudBody");
function note(t){msgEl.textContent=t;}
function mk(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
function clear(){body.innerHTML="";}

if(typeof firebase==="undefined"||typeof firebaseConfig==="undefined"){
  note(location.protocol==="file:"?"Cloud needs a web address (http/https). Demo mode is on.":"Firebase did not load. Check your internet. Demo mode is on.");
  return;
}
try{firebase.initializeApp(firebaseConfig);}catch(e){note("Firebase setup failed. Demo mode is on.");return;}
var auth=firebase.auth(),db=firebase.firestore();
var NAMES=members.map(function(m){return m.n;});
// For calls on all networks, add a TURN server here (STUN alone fails on some mobile networks).
var ICE={iceServers:[{urls:"stun:stun.l.google.com:19302"},{urls:"stun:stun1.l.google.com:19302"}]};

var uid=null,fam=null,lastAct=[0,0,0,0],msgs=[],firstMem=true,firstMsg=true;
var myLast=Date.now(),dirty=false,lastPush=0,snap="",lastUi=0,timers=false;

function famRef(){return db.collection("families").doc(fam.code);}
function mySnap(){var m=fam.me;return [ub[m],ubs[m],wk[m],sleepAt[m],force[m],members[m].n].join("|");}
// the next wake-up time after the light was switched off (ms), or 0 if unknown
function wakeTime(i){
  if(!sleepAt[i])return 0;
  var p=(wk[i]||"07:00").split(":"),d=new Date(sleepAt[i]);
  d.setHours(parseInt(p[0],10),parseInt(p[1],10),0,0);
  if(d.getTime()<=sleepAt[i])d.setDate(d.getDate()+1);
  return d.getTime();
}
function myDoc(slot){return {uid:uid,n:members[slot].n,ub:ub[slot],ubs:ubs[slot],wk:wk[slot],sleepAt:sleepAt[slot],force:force[slot],last:Date.now(),upd:Date.now()};}

// ---------- sign in ----------
auth.signInAnonymously().catch(function(e){
  note("Sign-in failed ("+(e.code||"error")+"). Turn on Anonymous sign-in in the Firebase console. Demo mode is on.");
});
auth.onAuthStateChanged(function(u){if(u&&!uid){uid=u.uid;start();}});

function start(){
  var s=null;try{s=JSON.parse(localStorage.getItem("jyot_fam")||"null");}catch(e){}
  if(!s){showJoin();return;}
  note("Connecting…");
  db.collection("families").doc(s.code).collection("members").doc(String(s.me)).get().then(function(d){
    if(d.exists&&d.data().uid===uid)enter(s.code,s.me);
    else{try{localStorage.removeItem("jyot_fam");}catch(e){}showJoin();}
  }).catch(function(e){note("Could not reach the cloud ("+(e.code||"error")+"). Demo mode is on.");});
}

// ---------- create / join ----------
function showJoin(){
  note("Create a family, or join one with a code.");clear();
  var r=mk("div","row"),b1=mk("button",null,"Create family"),b2=mk("button","alt","Join with code");
  b1.onclick=function(){pickRole(null,null);};
  b2.onclick=showCode;
  r.appendChild(b1);r.appendChild(b2);body.appendChild(r);
}
function showCode(){
  clear();note("Type the family code.");
  var inp=mk("input","cl-in");inp.placeholder="Family code";inp.maxLength=6;inp.setAttribute("aria-label","Family code");inp.setAttribute("autocapitalize","characters");
  body.appendChild(inp);
  var r=mk("div","row"),bk=mk("button","alt","Back"),go=mk("button",null,"Next");
  bk.onclick=showJoin;
  go.onclick=function(){
    var code=inp.value.trim().toUpperCase();if(code.length<4)return;
    note("Checking…");
    db.collection("families").doc(code).get().then(function(d){
      if(!d.exists){note("No family with that code.");return;}
      return db.collection("families").doc(code).collection("members").get().then(function(qs){
        var taken={};qs.forEach(function(m){taken[m.id]=1;});pickRole(code,taken);
      });
    }).catch(function(e){note("Could not check the code ("+(e.code||"error")+").");});
  };
  r.appendChild(bk);r.appendChild(go);body.appendChild(r);
}
function pickRole(code,taken){
  clear();note("Who are you in this family?");
  var g=mk("div","row");g.style.flexWrap="wrap";
  NAMES.forEach(function(n,i){
    var t=!!(taken&&taken[i]),b=mk("button",t?"alt":null,n+(t?" (taken)":""));
    b.style.minWidth="40%";b.disabled=t;
    b.onclick=function(){if(code)claim(code,i);else createFamily(i,0);};
    g.appendChild(b);
  });
  body.appendChild(g);
  var r=mk("div","row"),bk=mk("button","alt","Back");bk.onclick=showJoin;r.appendChild(bk);body.appendChild(r);
}
function genCode(){var a="ABCDEFGHJKLMNPQRSTUVWXYZ23456789",s="",i;for(i=0;i<6;i++)s+=a.charAt(Math.floor(Math.random()*a.length));return s;}
function createFamily(slot,tries){
  note("Creating…");var code=genCode();
  db.collection("families").doc(code).set({created:Date.now(),by:uid}).then(function(){claim(code,slot);}).catch(function(e){
    if(tries<4)createFamily(slot,tries+1);
    else note("Could not create the family ("+(e.code||"error")+"). Check that the Firestore rules are published.");
  });
}
function claim(code,slot){
  note("Joining…");
  db.collection("families").doc(code).collection("members").doc(String(slot)).set(myDoc(slot)).then(function(){
    try{localStorage.setItem("jyot_fam",JSON.stringify({code:code,me:slot}));}catch(e){}
    enter(code,slot);
  }).catch(function(){note("That place is already taken. Pick another.");showJoin();});
}

// ---------- connected ----------
function enter(code,slot){
  fam={code:code,me:slot};
  CL.on=true;CL.me=slot;CL.uidOf=[null,null,null,null];
  document.body.classList.add("cloud");
  el("wdemo").style.display="none";   // the demo button is not needed with the real clock
  var i;for(i=0;i<4;i++)members[i].empty=true;
  sel=slot;myLast=Date.now();lastAct[slot]=myLast;
  famRef().collection("members").onSnapshot(onMembers,function(e){note("Cloud error ("+(e.code||"error")+"). Check the Firestore rules.");});
  famRef().collection("msgs").where("uids","array-contains",uid).onSnapshot(onMsgs,function(){});
  famRef().collection("calls").where("uids","array-contains",uid).onSnapshot(onCalls,function(){});
  if(!timers){
    timers=true;setInterval(tick,1000);
    ["pointerdown","keydown","touchstart"].forEach(function(ev){
      document.addEventListener(ev,function(){if(!fam)return;myLast=Date.now();lastAct[fam.me]=myLast;members[fam.me].h=0;dirty=true;},true);
    });
  }
  renderFam();info();
}
function onMembers(qs){
  var seen=[0,0,0,0],me=fam.me,i;
  qs.forEach(function(d){
    i=parseInt(d.id,10);var x=d.data();if(!(i>=0&&i<4))return;
    seen[i]=1;CL.uidOf[i]=x.uid;members[i].empty=false;
    if(x.n&&(i!==me||firstMem))applyName(i,x.n);
    if(i!==me||firstMem){
      ub[i]=(typeof x.ub==="number")?x.ub:0.8;ubs[i]=x.ubs||0.8;wk[i]=x.wk||"07:00";sleepAt[i]=x.sleepAt||0;force[i]=x.force||0;
    }
    if(i!==me)lastAct[i]=x.last||0;
  });
  for(i=0;i<4;i++)if(!seen[i]){members[i].empty=true;CL.uidOf[i]=null;}
  if(firstMem){firstMem=false;snap=mySnap();push();}   // opening the app counts as use
  lastAct[me]=myLast;
  for(i=0;i<4;i++)if(!members[i].empty)members[i].h=Math.max(0,(Date.now()-lastAct[i])/3600000);
  if(members[sel]&&members[sel].empty)sel=me;
  updMem();info();
}
function push(){
  if(!fam)return;lastPush=Date.now();dirty=false;var i=fam.me;
  famRef().collection("members").doc(String(i)).update({n:members[i].n,ub:ub[i],ubs:ubs[i],wk:wk[i],sleepAt:sleepAt[i],force:force[i],last:myLast,upd:Date.now()}).catch(function(){});
}
function tick(){
  if(!fam)return;
  var me=fam.me,now=Date.now(),i;
  lastAct[me]=myLast;
  for(i=0;i<4;i++)if(!members[i].empty)members[i].h=Math.max(0,(now-lastAct[i])/3600000);
  // real morning: if you use the app after your wake-up time, the light comes back on by itself
  if(ub[me]===0&&!force[me]){
    var wt=wakeTime(me);
    if(wt&&now>=wt&&myLast>=wt){ub[me]=ubs[me]||0.8;say("Good morning! Your light is back on.");SND.ok();info();}
  }
  var s=mySnap();
  if(s!==snap){snap=s;push();}
  else if(dirty&&now-lastPush>90000)push();
  if(now-lastUi>5000){lastUi=now;updMem();if(sel!==me)info();}
}
CL.pushStatus=function(){if(!fam)return;myLast=Date.now();lastAct[fam.me]=myLast;members[fam.me].h=0;snap=mySnap();push();};

// ---------- family card ----------
function statusText(i){
  if(members[i].empty)return "not joined yet";
  if(ub[i]===0)return "sleeping 😴";
  var h=members[i].h;
  return h>=3?"⚠️ no phone use for 3 h":h<1?"active":"last active "+fmt(h)+" ago";
}
function updMem(){
  var ul=el("clMem");if(!ul)return;ul.innerHTML="";
  for(var i=0;i<4;i++)ul.appendChild(mk("li",null,members[i].n+(i===fam.me?" (you)":"")+": "+statusText(i)));
}
function renderFam(){
  clear();note("Connected ✅ You are "+members[fam.me].n+".");
  body.appendChild(mk("p",null,"Family code. Share it with your family:"));
  body.appendChild(mk("div","cl-code",fam.code));
  var ul=mk("ul","cl-mem");ul.id="clMem";body.appendChild(ul);
  var r=mk("div","row"),cp=mk("button","alt","Copy code"),lv=mk("button","alt","Leave family");
  cp.onclick=function(){
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(fam.code).then(function(){say("Code copied.");},function(){say("Code: "+fam.code);});}
    else say("Code: "+fam.code);
  };
  lv.onclick=function(){
    if(!confirm("Leave this family? Your place will be free for someone else."))return;
    famRef().collection("members").doc(String(fam.me)).delete().catch(function(){}).then(function(){
      try{localStorage.removeItem("jyot_fam");}catch(e){}location.reload();
    });
  };
  r.appendChild(cp);r.appendChild(lv);body.appendChild(r);
  updMem();
}

// ---------- messages ----------
function onMsgs(qs){
  msgs=[];qs.forEach(function(d){msgs.push(d.data());});
  msgs.sort(function(a,b){return a.ts-b.ts;});
  if(!firstMsg){
    qs.docChanges().forEach(function(ch){
      if(ch.type!=="added")return;
      var x=ch.doc.data();
      if(x.to===fam.me&&x.from!==fam.me){
        var open=(CM.chat===x.from&&!el("pChat").hidden&&el("ov").classList.contains("on"));
        if(!open){say("💬 "+members[x.from].n+": "+x.t);bubble(chs[x.from],"💬",2.5);}
        SND.love();
        NT.show("💬 "+members[x.from].n,x.t,"msg"+x.from);
        if(navigator.vibrate){try{navigator.vibrate(150);}catch(e){}}
      }
    });
  }
  firstMsg=false;
  if(CM.chat>=0&&!el("pChat").hidden)renderMsgs();
}
CL.thread=function(i){
  var me=fam?fam.me:-1;
  return msgs.filter(function(x){return (x.from===me&&x.to===i)||(x.from===i&&x.to===me);}).map(function(x){return {me:x.from===me,t:x.t,ts:x.ts};});
};
CL.send=function(i,txt){
  var to=CL.uidOf[i];
  if(!to){say(members[i].n+" has not joined yet.");return;}
  famRef().collection("msgs").add({from:fam.me,to:i,t:String(txt).slice(0,300),ts:Date.now(),uids:[uid,to],fromUid:uid}).catch(function(){say("The message could not be sent.");});
  SND.select();
};

// ---------- calls (WebRTC, signaling through Firestore) ----------
function resetRemote(){var rv=el("rv");rv.srcObject=null;rv.className="";rv.style.display="none";el("rwin").style.display="";}
function newCall(i,video,incoming,id){
  return {i:i,video:!!video,incoming:incoming,state:"ringing",stream:null,t0:0,tm:null,to:null,an:null,
    cloud:true,id:id,pc:null,pend:[],rd:false,ready:!!incoming,outq:[],unsubs:[],done:false,gotAns:false};
}
function makePc(c,s){
  var pc=new RTCPeerConnection(ICE);c.pc=pc;
  if(s)s.getTracks().forEach(function(t){pc.addTrack(t,s);});
  else{pc.addTransceiver("audio",{direction:"recvonly"});if(c.video)pc.addTransceiver("video",{direction:"recvonly"});}
  pc.ontrack=function(e){
    var rv=el("rv");
    if(e.streams&&e.streams[0]&&rv.srcObject!==e.streams[0])rv.srcObject=e.streams[0];
    if(e.track.kind==="audio"&&!c.ran&&e.streams&&e.streams[0]){   // measure the other person's voice, so the cartoon face can talk
      try{var a=ac(),src=a.createMediaStreamSource(e.streams[0]),an=a.createAnalyser();an.fftSize=256;src.connect(an);c.ran=an;c.rbuf=new Uint8Array(an.frequencyBinCount);}catch(x){}
    }
    if(e.track.kind==="video"){rv.className="big";rv.style.display="block";el("rwin").style.display="none";}
    var p=rv.play();if(p&&p.catch)p.catch(function(){});
  };
  pc.onicecandidate=function(e){
    if(!e.candidate)return;
    var j=JSON.stringify(e.candidate.toJSON());
    if(c.ready)sendCand(c,j);else c.outq.push(j);
  };
  pc.onconnectionstatechange=function(){
    if(pc.connectionState==="failed"&&CM.call===c&&!c.done){say("The connection failed. Try again.");c.done=true;endCall("ok");}
  };
  return pc;
}
function sendCand(c,j){
  famRef().collection("calls").doc(c.id).collection("cands").add({side:c.incoming?"callee":"caller",c:j,ts:Date.now()}).catch(function(){});
}
function listenCands(c,side){
  var u=famRef().collection("calls").doc(c.id).collection("cands").where("side","==",side).onSnapshot(function(qs){
    qs.docChanges().forEach(function(ch){
      if(ch.type!=="added")return;
      var cand=null;try{cand=JSON.parse(ch.doc.data().c);}catch(e){}
      if(cand)addCand(c,cand);
    });
  },function(){});
  c.unsubs.push(u);
}
function addCand(c,cand){if(c.rd&&c.pc)c.pc.addIceCandidate(cand).catch(function(){});else c.pend.push(cand);}
function flush(c){c.rd=true;c.pend.splice(0).forEach(function(x){if(c.pc)c.pc.addIceCandidate(x).catch(function(){});});}

CL.call=function(i,video){
  if(CM.call)return;
  var to=CL.uidOf[i];
  if(!to){say(members[i].n+" has not joined yet.");return;}
  var c=CM.call=newCall(i,video,false,null);
  ovShow("call");el("cmTime").textContent="";el("micb").style.width="0";resetRemote();callUI(c);
  getMedia(video,function(s){
    if(CM.call!==c){if(s)s.getTracks().forEach(function(t){t.stop();});return;}
    attachStream(c,s);ringStart();
    var pc=makePc(c,s),ref=famRef().collection("calls").doc();c.id=ref.id;
    pc.createOffer().then(function(o){return pc.setLocalDescription(o).then(function(){return o;});}).then(function(o){
      return ref.set({from:fam.me,to:i,uids:[uid,to],fromUid:uid,video:!!video,state:"ringing",offer:{type:o.type,sdp:o.sdp},ts:Date.now()});
    }).then(function(){
      if(CM.call!==c){ref.update({state:"cancelled"}).catch(function(){});return;}
      c.ready=true;c.outq.splice(0).forEach(function(j){sendCand(c,j);});
      listenCands(c,"callee");
      c.to=setTimeout(function(){if(CM.call===c&&c.state==="ringing")endCall("missed");},30000);
    }).catch(function(){if(CM.call===c){say("Could not start the call.");c.done=true;endCall("missed");}});
  });
};
function ringIn(id,x){
  if(CM.call){famRef().collection("calls").doc(id).update({state:"busy"}).catch(function(){});return;}
  var c=CM.call=newCall(x.from,x.video,true,id);
  c.offer=x.offer;
  ovShow("call");el("cmTime").textContent="";el("micb").style.width="0";resetRemote();callUI(c);ringStart();
  NT.show("📞 "+members[x.from].n+" is calling",x.video?"Video call":"Voice call","call",true);
  c.to=setTimeout(function(){if(CM.call===c&&c.state==="ringing")endCall("missed");},30000);
}
CL.accept=function(c){
  if(CM.call!==c)return;
  NT.close("call");
  ringStop();clearTimeout(c.to);
  getMedia(c.video,function(s){
    if(CM.call!==c){if(s)s.getTracks().forEach(function(t){t.stop();});return;}
    attachStream(c,s);
    var pc=makePc(c,s);
    pc.setRemoteDescription(c.offer).then(function(){flush(c);return pc.createAnswer();}).then(function(a){
      return pc.setLocalDescription(a).then(function(){return a;});
    }).then(function(a){
      return famRef().collection("calls").doc(c.id).update({answer:{type:a.type,sdp:a.sdp},state:"on"});
    }).then(function(){
      if(CM.call!==c)return;
      listenCands(c,"caller");connect(c);
    }).catch(function(){if(CM.call===c){say("Could not connect the call.");c.done=true;endCall("missed");}});
  });
};
CL.decline=function(c){endCall("declined");};
CL.endCall=function(c,res){
  clearTimeout(c.to);
  NT.close("call");
  if(c.incoming&&!c.t0&&res!=="declined"&&document.hidden)NT.show("📵 Missed call",members[c.i].n,"miss"+c.i);
  c.unsubs.forEach(function(u){try{u();}catch(e){}});c.unsubs=[];
  if(c.pc){try{c.pc.close();}catch(e){}c.pc=null;}
  resetRemote();
  if(c.id&&!c.done){
    c.done=true;
    var st=res==="declined"?"declined":(c.t0?"ended":(c.incoming?"missed":"cancelled"));
    var ref=famRef().collection("calls").doc(c.id);
    ref.update({state:st,ended:Date.now()}).catch(function(){});
    if(!c.incoming)setTimeout(function(){ref.delete().catch(function(){});},8000);
  }
};
function onCalls(qs){
  qs.docChanges().forEach(function(ch){
    var x=ch.doc.data(),id=ch.doc.id;
    if(ch.type==="added"){
      if(x.to===fam.me&&x.state==="ringing"&&Date.now()-x.ts<35000)ringIn(id,x);
      else if(x.from===fam.me&&Date.now()-x.ts>60000)ch.doc.ref.delete().catch(function(){});   // tidy up old calls
    }
    var c=CM.call;
    if(c&&c.cloud&&c.id===id&&ch.type!=="removed")onCallDoc(c,x);
  });
}
function onCallDoc(c,x){
  if(c.done)return;
  if(!c.incoming&&x.answer&&!c.gotAns&&c.pc){
    c.gotAns=true;
    c.pc.setRemoteDescription(x.answer).then(function(){
      flush(c);
      if(CM.call===c&&c.state==="ringing")connect(c);
    }).catch(function(){});
  }
  var st=x.state;
  if(st==="declined"){c.done=true;endCall("declined");}
  else if(st==="busy"||st==="missed"||st==="cancelled"){c.done=true;endCall("missed");}
  else if(st==="ended"){c.done=true;endCall("ok");}
}
})();
