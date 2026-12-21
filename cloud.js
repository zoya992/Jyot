// cloud.js: private family cloud for Jyot 3D. Loaded after script.js and secure.js.
// Status, messages and call set-up are end-to-end encrypted on the phones (see secure.js).
// The server only ever stores unreadable data, plus who may open what.
(function(){
var msgEl=el("cloudMsg"),body=el("cloudBody"),secBody=el("secBody");
function note(t){msgEl.textContent=t;}
function mk(tag,cls,txt){var e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
function clear(){body.innerHTML="";}
function row(){return mk("div","row");}
function btn(label,alt,fn){var b=mk("button",alt?"alt":null,label);b.onclick=fn;return b;}
function inp(ph,max){var e=mk("input","cl-in");e.placeholder=ph;e.maxLength=max||40;e.setAttribute("aria-label",ph);e.setAttribute("autocomplete","off");e.setAttribute("autocapitalize","characters");return e;}
function lget(k,d){try{var v=localStorage.getItem(k);return v===null?d:JSON.parse(v);}catch(e){return d;}}
function lset(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
var ROLES=["Mom","Dad","Sister","Brother"];

if(typeof firebase==="undefined"||typeof firebaseConfig==="undefined"){
  note(location.protocol==="file:"?"Cloud needs a web address (https). Demo mode is on.":"Firebase did not load. Check your internet. Demo mode is on.");
  return;
}
if(!window.SEC||!SEC.ok){note("This browser cannot do secure encryption (it needs https and a recent browser). Cloud is off. Demo mode is on.");return;}
try{firebase.initializeApp(firebaseConfig);}catch(e){note("Firebase setup failed. Demo mode is on.");return;}
var auth=firebase.auth(),db=firebase.firestore(),TS=firebase.firestore.Timestamp,FV=firebase.firestore.FieldValue;
// For calls on all networks, add a TURN server here (STUN alone fails on some mobile networks).
var ICE={iceServers:[{urls:"stun:stun.l.google.com:19302"},{urls:"stun:stun1.l.google.com:19302"}].concat(window.JYOT_TURN||[])};   // turn-config.js adds the TURN server

var uid=null,fam=null,V=null,FKkey=null;
var sentSeen=[0,0,0,0],peers=[null,null,null,null],pkc={},lastAct=[0,0,0,0],threads=[[],[],[],[]],listening=[0,0,0,0],asked={};
var admin=-1,fkIv=null,lastQs=null,lostShown=false,firstMem=true,myLast=Date.now(),dirty=false,lastPush=0,myAt=null,snap="",lastUi=0,timers=false,shareSig="",unsubs=[],forceShares=false;
function famRef(){return db.collection("families").doc(fam.id);}
function pairId(a,b){return Math.min(a,b)+"_"+Math.max(a,b);}
function retDays(){return lget("jyot_ret",30);}

// ---------- pop-up window (one at a time) ----------
var mq=[],mopen=false;
function modal(title,nodes,buttons){mq.push([title,nodes,buttons]);pump();}
function pump(){
  if(mopen||!mq.length)return;
  var m=mq.shift(),ov=el("apOv"),box=el("apBox");
  mopen=true;box.innerHTML="";box.appendChild(mk("h2",null,m[0]));
  m[1].forEach(function(n){box.appendChild(typeof n==="string"?mk("p",null,n):n);});
  var r=row();
  m[2].forEach(function(b){r.appendChild(btn(b[0],b[2],function(){closeModal();if(b[1])b[1]();}));});
  box.appendChild(r);ov.classList.add("on");
}
function closeModal(){el("apOv").classList.remove("on");mopen=false;setTimeout(pump,50);}

// ---------- keys of the other people ----------
function pkey(j,purpose){   // AES key shared between me and person j for one purpose
  var ck=purpose+"|"+j;if(pkc[ck])return Promise.resolve(pkc[ck]);
  var p=peers[j];if(!p)return Promise.reject(new Error("nokey"));
  return SEC.pairKey(V.priv,p.key,"jyot/v1/"+purpose+"/"+pairId(fam.me,j)).then(function(k){pkc[ck]=k;return k;});
}
function refreshPeer(i,pub){
  if(!pub)return Promise.resolve();
  var p=peers[i];
  if(p&&p.fp&&p.pub.x===pub.x&&p.pub.y===pub.y)return Promise.resolve();
  return Promise.all([SEC.importPub(pub),SEC.fingerprint(pub)]).then(function(r){
    var seen=lget("jyot_seen_"+fam.id,{}),old=p?p.fp:seen[i];
    peers[i]={pub:pub,key:r[0],fp:r[1]};
    Object.keys(pkc).forEach(function(k){if(k.split("|")[1]===String(i))delete pkc[k];});
    if(old&&old!==r[1]&&i!==fam.me){
      say("⚠️ "+members[i].n+"'s security code changed. Check it with them (Settings > Security).");
      var v=lget("jyot_ver_"+fam.id,{});delete v[i];lset("jyot_ver_"+fam.id,v);
    }
    seen[i]=r[1];lset("jyot_seen_"+fam.id,seen);
  });
}

// ---------- sign in, then start ----------
function netErr(e){return /unavailable|deadline|network|cancelled|aborted/.test((e&&e.code)||"")||/offline|network/i.test((e&&e.message)||"");}   // a slow or broken network, not a real refusal
function signIn(n){
  auth.signInAnonymously().catch(function(e){
    if(netErr(e)){note("Slow network. Trying again…");setTimeout(function(){if(!uid)signIn(n+1);},Math.min(4000*(n+1),20000));return;}
    note("Sign-in failed ("+(e.code||"error")+"). Turn on Anonymous sign-in in the Firebase console. Demo mode is on.");
  });
}
signIn(0);
auth.onAuthStateChanged(function(u){if(u&&!uid){uid=u.uid;start();}});

function start(){
  var s=lget("jyot_fam",null);
  if(s&&(typeof s.id!=="string"||!/^[A-Z0-9]{12}$/.test(s.id)||typeof s.me!=="number")){   // left over from the old version of the app
    try{localStorage.removeItem("jyot_fam");}catch(e){}s=null;
  }
  if(!s){
    var jc=null;try{jc=new URLSearchParams(location.search).get("join");if(jc&&history.replaceState)history.replaceState(null,"",location.pathname);}catch(e){}
    if(jc&&SEC.cleanCode(jc).length===8)showJoin(jc);else showWelcome();
    return;
  }
  note("Connecting…");
  var tries=0;
  (function go(){
    SEC.vaultGet(s.id).then(function(v){
      return db.collection("families").doc(s.id).collection("uidx").doc(uid).get().then(function(d){
        if(v&&v.fk&&d.exists&&parseInt(d.data().slot,10)===s.me){V=v;fam={id:s.id,me:s.me};enter();}
        else showRecover({fid:s.id,slot:s.me,haveKey:!!(v&&v.priv),why:v&&v.priv?"This phone is not signed in to your place any more.":"This phone has lost its secret keys."});
      });
    }).catch(function(e){
      if(V)return;
      // a slow network (2G) is not a reason to lose the family: keep trying, never show "Create family" for it
      if(netErr(e)){tries++;note("Slow network. Trying again…");setTimeout(go,Math.min(3000*tries,15000));return;}
      note("Could not reach the cloud ("+(e.code||"error")+"). Demo mode is on.");showWelcome();
    });
  })();
  setTimeout(function(){if(!V&&(msgEl.textContent==="Connecting…"||msgEl.textContent===window.TR("Connecting…")))note("Slow network. Still connecting…");},15000);
}

// ---------- first screen ----------
function showWelcome(){
  clear();note("Private family cloud. Everything is encrypted on your phone.");
  var r=row();r.appendChild(btn("Create family",false,showCreate));r.appendChild(btn("Join with invite code",true,showJoin));body.appendChild(r);
  var r2=row();r2.appendChild(btn("I lost my phone: recover my place",true,function(){showRecover({});}));body.appendChild(r2);
}
function pickSlot(title,taken,cb,back){
  clear();note(title);
  var g=row();g.style.flexWrap="wrap";
  ROLES.forEach(function(n,i){var b=btn(n,false,function(){cb(i);});b.style.minWidth="40%";if(taken&&taken[i]){b.disabled=true;b.className="alt";}g.appendChild(b);});
  body.appendChild(g);var r=row();r.appendChild(btn("Back",true,back||showWelcome));body.appendChild(r);
}

// ---------- create a family ----------
function showCreate(){pickSlot("Who are you in this family?",null,createFamily);}
function createFamily(slot){
  note("Making your secret keys…");
  var fid=SEC.newFid(),secret=SEC.newSecret(),a1=SEC.rnd(15),fk=SEC.newFK(),kp,fkBox,bk;
  SEC.genKeys().then(function(k){kp=k;return SEC.importPriv(k.privJwk);}).then(function(priv){
    V={fid:fid,slot:slot,priv:priv,pub:kp.pub,fk:fk,secret:secret,a1:a1};fam={id:fid,me:slot};
    return SEC.importPub(kp.pub);
  }).then(function(pubKey){
    peers[slot]={pub:kp.pub,key:pubKey,fp:""};
    return SEC.pairKey(V.priv,pubKey,"jyot/v1/k/"+pairId(slot,slot));
  }).then(function(k){return SEC.seal(k,{k:SEC.b64(fk)},"fk/"+fid+"/"+slot+"/"+slot);
  }).then(function(box){fkBox=box;fkBox.from=slot;return SEC.backup(secret,kp.privJwk,"bk/"+fid+"/"+slot);
  }).then(function(b){bk=b;return SEC.vaultPut(fid,V);
  }).then(function(){
    var ref=db.collection("families").doc(fid);
    return ref.set({by:uid,created:FV.serverTimestamp(),v:2,admin:String(slot)}).then(function(){
      var b=db.batch();
      b.set(ref.collection("members").doc(String(slot)),{uid:uid,pk:kp.pub,fk:fkBox,bk:bk,upd:Date.now()});
      b.set(ref.collection("uidx").doc(uid),{slot:String(slot)});
      return b.commit();
    });
  }).then(function(){
    lset("jyot_fam",{id:fid,me:slot});
    showRecoveryCode(function(){enter();});
  }).catch(function(e){note("Could not create the family ("+(e.code||e.message||"error")+"). Check that the Firestore rules are published.");showWelcome();});
}
function showRecoveryCode(next){
  clear();note("Save your recovery code. It is the only way to get your old messages back on a new phone.");
  body.appendChild(mk("p",null,"Family ID"));body.appendChild(mk("div","cl-code",SEC.fmtFid(V.fid)));
  body.appendChild(mk("p",null,"Recovery code"));body.appendChild(mk("div","cl-code",SEC.fmtSecret(V.secret)));
  body.appendChild(mk("p",null,"Write both on paper, or take a screenshot and keep it safe. Never send the code to anyone you do not trust. Jyot cannot show it again to anyone but you, here in Settings."));
  var r=row(),txt=SEC.fmtFid(V.fid)+"  "+SEC.fmtSecret(V.secret);
  r.appendChild(btn("Copy",true,function(){copyText(txt);}));
  if(navigator.share)r.appendChild(btn("Send to myself",true,function(){navigator.share({text:"Jyot recovery. Keep this private: "+txt}).catch(function(){});}));
  body.appendChild(r);
  var raw=SEC.cleanCode(SEC.fmtSecret(V.secret));
  body.appendChild(mk("p",null,"To be sure you saved it, type the 3rd and the 9th letter of the recovery code:"));
  var chk=inp("2 letters",2);body.appendChild(chk);
  var r2=row();r2.appendChild(btn("I saved it",false,function(){
    var v=SEC.cleanCode(chk.value);
    if(v!==raw.charAt(2)+raw.charAt(8)){say("Not matching. Look at the code again.");return;}
    next();
  }));body.appendChild(r2);
}
function copyText(t){
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){say("Copied.");},function(){say("Could not copy.");});}
  else say("Could not copy.");
}

// ---------- join with an invite ----------
function showJoin(pre){
  clear();note("Type the invite code you were given.");
  var i=inp("Invite code",9);if(typeof pre==="string")i.value=pre;body.appendChild(i);
  var r=row();r.appendChild(btn("Back",true,function(){showWelcome();}));r.appendChild(btn("Next",false,function(){doJoin(i.value);}));body.appendChild(r);
}
function doJoin(codeStr){
  var code=SEC.cleanCode(codeStr);
  if(code.length!==8){note("The invite code has 8 letters and numbers.");return;}
  note("Checking…");
  db.collection("invites").doc(code).get().then(function(d){
    if(!d.exists){note("That invite code is wrong or has expired.");return;}
    var iv=d.data();
    if(iv.used||iv.expAt.toMillis()<Date.now()){note("That invite code was already used or has expired.");return;}
    var fid=iv.fid,slot=parseInt(iv.slot,10),kp;
    return SEC.genKeys().then(function(k){kp=k;return SEC.importPriv(k.privJwk);}).then(function(priv){
      V={fid:fid,slot:slot,priv:priv,pub:kp.pub,fk:null,secret:null,a1:null};fam={id:fid,me:slot};
      return SEC.vaultPut(fid,V);
    }).then(function(){
      return db.collection("families").doc(fid).collection("joins").doc(uid).set({slot:String(slot),pk:kp.pub,inv:code,ts:Date.now(),exp:TS.fromMillis(Date.now()+30*60000)});
    }).then(function(){return SEC.fingerprint(kp.pub);}).then(function(fp){waitJoin(fp,kp);});
  }).catch(function(e){note("Could not join ("+(e.code||"error")+").");});
}
function waitJoin(fp,kp){
  clear();note("Waiting for a family member to approve you…");
  body.appendChild(mk("p",null,"Your security code:"));body.appendChild(mk("div","cl-code",fp));
  body.appendChild(mk("p",null,"Call the person who invited you and read this code to them. They approve only if it matches."));
  var F=db.collection("families").doc(V.fid),done=false,un=null;
  un=F.collection("uidx").doc(uid).onSnapshot(function(d){if(d.exists&&!done){done=true;un();finishJoin(kp);}},function(){});
  var r=row();r.appendChild(btn("Cancel",true,function(){done=true;if(un)un();F.collection("joins").doc(uid).delete().catch(function(){});SEC.vaultDel(V.fid);V=null;fam=null;showWelcome();}));body.appendChild(r);
}
function unwrapFK(box,fid,slot,priv,mine){   // open the family key that someone wrapped for this place
  var f=box.from;
  var pubP=(f===slot&&mine&&mine.pk)?Promise.resolve(mine.pk):db.collection("families").doc(fid).collection("members").doc(String(f)).get().then(function(d){return d.data().pk;});
  return pubP.then(function(pk){return SEC.importPub(pk);}).then(function(pub){return SEC.pairKey(priv,pub,"jyot/v1/k/"+pairId(f,slot));})
    .then(function(k){return SEC.open(k,box,"fk/"+fid+"/"+f+"/"+slot);}).then(function(o){return SEC.unb64(o.k);});
}
function finishJoin(kp){
  note("Approved. Setting up your keys…");
  var F=db.collection("families").doc(V.fid),mref=F.collection("members").doc(String(V.slot));
  mref.get().then(function(d){return unwrapFK(d.data().fk,V.fid,V.slot,V.priv,d.data());}).then(function(raw){
    V.fk=raw;V.secret=SEC.newSecret();V.a1=SEC.rnd(15);
    return SEC.backup(V.secret,kp.privJwk,"bk/"+V.fid+"/"+V.slot);
  }).then(function(bk){return mref.update({bk:bk});}).then(function(){return SEC.vaultPut(V.fid,V);}).then(function(){
    lset("jyot_fam",{id:V.fid,me:V.slot});
    showRecoveryCode(function(){enter();});
  }).catch(function(e){note("Could not finish joining ("+(e.code||e.message||"error")+").");});
}

// ---------- approving people who join (members only) ----------
function onJoins(qs){qs.docChanges().forEach(function(ch){if(ch.type==="added")askJoin(ch.doc.id,ch.doc.data());else if(ch.type==="removed")delete asked["j"+ch.doc.id];});}
function askJoin(ju,x){
  if(asked["j"+ju]||ju===uid)return;asked["j"+ju]=1;
  if(x.exp&&x.exp.toMillis&&x.exp.toMillis()<Date.now())return;
  var slot=parseInt(x.slot,10);
  SEC.fingerprint(x.pk).then(function(fp){
    modal("🔐 "+ROLES[slot]+" wants to join",["Someone used your invite code to join as "+ROLES[slot]+".","Their security code: "+fp,"Call them and check that this is the same code that is on their screen. Approve only if it matches."],
      [["Approve",function(){approveJoin(ju,x);}],["Reject",function(){famRef().collection("joins").doc(ju).delete().catch(function(){});},true]]);
  });
}
function approveJoin(ju,x){
  var slot=parseInt(x.slot,10),F=famRef();
  SEC.importPub(x.pk).then(function(jk){return SEC.pairKey(V.priv,jk,"jyot/v1/k/"+pairId(fam.me,slot));})
    .then(function(k){return SEC.seal(k,{k:SEC.b64(V.fk)},"fk/"+fam.id+"/"+fam.me+"/"+slot);}).then(function(box){
      box.from=fam.me;var b=db.batch();
      b.set(F.collection("members").doc(String(slot)),{uid:ju,pk:x.pk,fk:box,upd:Date.now()});
      b.set(F.collection("uidx").doc(ju),{slot:String(slot)});
      b.update(db.collection("invites").doc(x.inv),{used:true});
      b.delete(F.collection("joins").doc(ju));
      return b.commit();
    }).then(function(){say(ROLES[slot]+" joined the family.");}).catch(function(e){say("Could not approve ("+(e.code||"error")+"). That place may already be taken.");});
}

// ---------- manage the family (admin only) ----------
function manageFlow(){
  if(admin!==fam.me){say("Only the family admin can do this.");return;}
  var nodes=["You are the admin. You can remove a person, or hand the admin job to someone else."],any=false;
  for(var j=0;j<4;j++)(function(j){
    if(j===fam.me||members[j].empty)return;any=true;
    var g=row();g.style.flexWrap="wrap";
    g.appendChild(btn("Make "+members[j].n+" admin",true,function(){closeModal();makeAdmin(j);}));
    var rm=btn("Remove "+members[j].n,true,function(){closeModal();removeMember(j);});rm.style.color="#ff8a94";g.appendChild(rm);
    nodes.push(g);
  })(j);
  if(!any)nodes.push("There is nobody else in the family yet.");
  modal("Manage family",nodes,[["Close",null,true]]);
}
function makeAdmin(j){
  if(!confirm("Make "+members[j].n+" the admin? You will not be the admin any more."))return;
  famRef().update({admin:String(j)}).then(function(){say(members[j].n+" is the admin now.");}).catch(function(e){say("Could not do that ("+(e.code||"error")+").");});
}
function delThread(F,pid){   // a chat is its messages and the "seen" marker
  return delQuery(F.collection("threads").doc(pid).collection("msgs")).then(function(){return delQuery(F.collection("threads").doc(pid).collection("seen"));});
}
function removeMember(j){
  if(!confirm("Remove "+members[j].n+" from the family? Their place becomes free, their chats are deleted and they cannot read anything new."))return;
  var F=famRef(),u=CL.uidOf[j],others=[0,1,2,3].filter(function(x){return x!==j;}),nm=members[j].n;
  say("Removing "+nm+"…");
  var b=db.batch();b.delete(F.collection("members").doc(String(j)));if(u)b.delete(F.collection("uidx").doc(u));
  b.commit().then(function(){
    var p=Promise.resolve();
    others.forEach(function(x){p=p.then(function(){return delThread(F,pairId(j,x));});});
    return p.then(function(){
      var r=[];others.forEach(function(x){r.push(F.collection("shares").doc(j+"_"+x));r.push(F.collection("shares").doc(x+"_"+j));});
      if(u){r.push(F.collection("joins").doc(u));}
      return delRefs(r);
    }).then(function(){
      if(!u)return;
      return F.collection("recover").doc(u).delete().then(function(){return delQuery(F.collection("recover").doc(u).collection("rel"));});
    });
  }).then(function(){return rotateFK(j);}).then(function(){say(nm+" was removed. The family key was changed.");}).catch(function(e){say("Could not finish removing ("+(e.code||e.message||"error")+"). Try again.");});
}

// ---------- invite someone ----------
function inviteFlow(){
  var free={};for(var i=0;i<4;i++)if(!members[i].empty)free[i]=1;
  if(Object.keys(free).length>=4){say("The family is full.");return;}
  var g=row();g.style.flexWrap="wrap";
  ROLES.forEach(function(n,i){
    var b=btn(n,false,function(){closeModal();makeInvite(i);});b.style.minWidth="40%";
    if(free[i]){b.disabled=true;b.className="alt";}g.appendChild(b);
  });
  modal("Invite someone",["Who are you inviting?",g],[["Cancel",null,true]]);
}
function makeInvite(slot){
  var code=SEC.newInvite();
  db.collection("invites").doc(code).set({fid:fam.id,slot:String(slot),by:uid,used:false,expAt:TS.fromMillis(Date.now()+30*60000)}).then(function(){
    modal("Invite for "+ROLES[slot],["Give this code to them. It works once and expires in 30 minutes.",mk("div","cl-code",SEC.fmtInvite(code)),"They type it in Jyot > Settings > Join. You will then be asked to approve them."],
      [["Copy",function(){copyText(SEC.fmtInvite(code));}],["Share",function(){shareInvite(code,slot);}],["Done",null,true]]);
  }).catch(function(e){say("Could not make an invite ("+(e.code||"error")+").");});
}

function shareInvite(code,slot){
  var link=location.origin+location.pathname+"?join="+code,t="Join our family on Jyot as "+ROLES[slot]+". Open this link: "+link+"  (or type the code "+SEC.fmtInvite(code)+"). It works once and expires in 30 minutes.";
  if(navigator.share)navigator.share({text:t}).catch(function(){});else copyText(t);
}

// ---------- recover a place on a new phone ----------
function showRecover(pre){
  clear();note(pre.why?pre.why+" Your family has to approve it is really you.":"Recover your place on this phone. Your family has to approve it is really you.");
  var fid=inp("Family ID",15);if(pre.fid)fid.value=SEC.fmtFid(pre.fid);body.appendChild(fid);
  var slot=pre.slot!==undefined?pre.slot:-1,chosen=mk("p",null,slot>=0?"You are: "+ROLES[slot]:"Pick who you are:");body.appendChild(chosen);
  var g=row();g.style.flexWrap="wrap";
  ROLES.forEach(function(n,i){var b=btn(n,slot!==i,function(){slot=i;chosen.textContent="You are: "+ROLES[i];Array.prototype.forEach.call(g.children,function(c,k){c.className=(k===i)?"":"alt";});});b.style.minWidth="40%";g.appendChild(b);});
  body.appendChild(g);
  var code=null,fresh=false,fb=null;
  if(!pre.haveKey){
    code=inp("Recovery code (or leave empty to use your family)",30);body.appendChild(code);
    fb=btn("I lost everything: start fresh (old messages are lost)",true,function(){fresh=!fresh;fb.className=fresh?"":"alt";fb.textContent=(fresh?"✔ ":"")+"I lost everything: start fresh (old messages are lost)";});
    var r0=row();r0.appendChild(fb);body.appendChild(r0);
  }
  var r=row();r.appendChild(btn("Back",true,showWelcome));
  r.appendChild(btn("Send request",false,function(){
    var f=SEC.cleanCode(fid.value);
    if(f.length!==12){note("The family ID has 12 letters and numbers.");return;}
    if(slot<0){note("Pick who you are.");return;}
    startRecover(f,slot,code?code.value:"",fresh);
  }));
  body.appendChild(r);
}
function startRecover(fid,slot,codeStr,fresh){
  var R={fid:fid,slot:slot,fresh:fresh,secret:null,done:false};
  if(codeStr&&!fresh){R.secret=SEC.parseSecret(codeStr);if(!R.secret){note("That recovery code is not valid.");return;}}
  note("Sending your request…");
  SEC.vaultGet(fid).then(function(v){
    R.existing=(v&&v.priv&&v.slot===slot&&v.fk&&!fresh)?v:null;
    return R.existing?{privJwk:null,pub:R.existing.pub}:SEC.genKeys();
  }).then(function(k){
    R.pub=k.pub;R.privJwk=k.privJwk;
    return R.existing?R.existing.priv:SEC.importPriv(k.privJwk);
  }).then(function(priv){
    R.priv=priv;
    return db.collection("families").doc(fid).collection("recover").doc(uid).set({slot:String(slot),tpk:R.pub,fresh:!!fresh,ts:Date.now(),exp:TS.fromMillis(Date.now()+30*60000)});
  }).then(function(){return SEC.fingerprint(R.pub);}).then(function(fp){waitRecover(R,fp);})
  .catch(function(e){note("Could not send the request ("+(e.code||e.message||"error")+"). Check the family ID.");});
}
function waitRecover(R,fp){
  clear();note("Waiting for your family to approve…");
  body.appendChild(mk("p",null,"Your new security code:"));body.appendChild(mk("div","cl-code",fp));
  body.appendChild(mk("p",null,"Call a family member, read this code to them, and ask them to open Jyot and approve. They approve only if it matches."));
  var F=db.collection("families").doc(R.fid),un=null;
  un=F.collection("uidx").doc(uid).onSnapshot(function(d){
    if(d.exists&&parseInt(d.data().slot,10)===R.slot&&!R.done){R.done=true;un();finishRecover(R);}
  },function(){});
  var r=row();r.appendChild(btn("Cancel",true,function(){R.done=true;if(un)un();F.collection("recover").doc(uid).delete().catch(function(){});showWelcome();}));body.appendChild(r);
}
function recoverSecret(R){   // the recovery code, or two pieces released by family members
  if(R.secret)return Promise.resolve(R.secret);
  note("Approved. Waiting for 2 family members to release their pieces…");
  var F=db.collection("families").doc(R.fid);
  return new Promise(function(res,rej){
    var un=F.collection("recover").doc(uid).collection("rel").onSnapshot(function(qs){
      var docs=[];qs.forEach(function(d){docs.push({h:d.id,x:d.data()});});
      note("Approved. Pieces received: "+docs.length+" of 2.");
      if(docs.length<2)return;
      un();
      Promise.all(docs.slice(0,2).map(function(d){
        return F.collection("members").doc(d.h).get().then(function(m){return SEC.importPub(m.data().pk);})
          .then(function(pub){return SEC.pairKey(R.priv,pub,"jyot/v1/r/"+uid+"/"+d.h);})
          .then(function(k){return SEC.open(k,d.x,"rel/"+R.fid+"/"+R.slot+"/"+d.h);});
      })).then(function(sh){
        var s=SEC.shareJoin(sh[0].x,SEC.unb64(sh[0].y),sh[1].x,SEC.unb64(sh[1].y));
        if(!s)rej(new Error("bad pieces"));else res(s);
      }).catch(rej);
    },function(e){rej(e);});
  });
}
function finishRecover(R){
  note("Approved. Unlocking your keys…");
  var F=db.collection("families").doc(R.fid),mref=F.collection("members").doc(String(R.slot)),mine=null;
  fam={id:R.fid,me:R.slot};
  mref.get().then(function(d){
    mine=d.data();
    if(R.existing){   // this phone still has the key, only the sign-in changed
      if(mine.pk.x!==R.existing.pub.x)throw new Error("the keys do not match");
      V=R.existing;return;   // same secret and same pieces as before: nothing to redo
    }
    forceShares=true;   // new keys or a restored key: write fresh recovery pieces for everyone
    if(R.fresh){      // new keys, old messages are lost
      V={fid:R.fid,slot:R.slot,priv:R.priv,pub:R.pub,fk:null,secret:null,a1:null};
      return unwrapFK(mine.fk,R.fid,R.slot,R.priv,mine).then(function(raw){
        V.fk=raw;V.secret=SEC.newSecret();V.a1=SEC.rnd(15);
        return SEC.backup(V.secret,R.privJwk,"bk/"+R.fid+"/"+R.slot);
      }).then(function(bk){return mref.update({bk:bk});}).then(function(){R.showCode=true;});
    }
    if(!mine.bk)throw new Error("there is no backup to restore");
    return recoverSecret(R).then(function(secret){
      return SEC.restore(secret,mine.bk,"bk/"+R.fid+"/"+R.slot).then(function(jwk){
        return SEC.importPriv(jwk).then(function(priv){
          return unwrapFK(mine.fk,R.fid,R.slot,priv,mine).then(function(raw){
            V={fid:R.fid,slot:R.slot,priv:priv,pub:mine.pk,fk:raw,secret:secret,a1:SEC.rnd(15)};
          });
        });
      });
    });
  }).then(function(){return SEC.vaultPut(R.fid,V);}).then(function(){
    lset("jyot_fam",{id:R.fid,me:R.slot});
    F.collection("recover").doc(uid).collection("rel").get().then(function(qs){var r=[];qs.forEach(function(d){r.push(d.ref);});return delRefs(r);}).catch(function(){}).then(function(){return F.collection("recover").doc(uid).delete();}).catch(function(){});
    if(R.showCode)showRecoveryCode(function(){enter();});else enter();
  }).catch(function(e){note("Recovery failed ("+(e.code||e.message||"error")+"). The recovery code may be wrong.");fam=null;V=null;setTimeout(function(){showRecover({fid:R.fid,slot:R.slot});},2500);});
}

// ---------- approving a new phone (members only) ----------
function onRecovers(qs){qs.docChanges().forEach(function(ch){if(ch.type==="added")askRecover(ch.doc.id,ch.doc.data());else if(ch.type==="removed")delete asked["r"+ch.doc.id];});}
function askRecover(ru,x){
  if(asked["r"+ru]||ru===uid)return;asked["r"+ru]=1;
  if(x.exp&&x.exp.toMillis&&x.exp.toMillis()<Date.now())return;
  var slot=parseInt(x.slot,10);
  SEC.fingerprint(x.tpk).then(function(fp){
    if(slot===fam.me){
      modal("⚠️ Someone wants to take YOUR place",["A new phone asked to take your place ("+members[slot].n+"). If this is not you, press Reject. If you lost your old phone and this is your new one, you cannot approve it from here: ask another family member."],
        [["Reject",function(){famRef().collection("recover").doc(ru).delete().catch(function(){});},true],["Close",null,true]]);
      return;
    }
    modal("🔐 "+members[slot].n+" is on a new phone",[
      members[slot].n+" asks to take their place back"+(x.fresh?", with new keys. Their old messages will be lost.":"."),
      "Their new security code: "+fp,
      "Call "+members[slot].n+" and check that this is the same code that is on their screen. If it is not them, or you did not expect this, press Reject."],
      [["Approve",function(){approveRecover(ru,x);}],["Reject",function(){famRef().collection("recover").doc(ru).delete().catch(function(){});},true]]);
  });
}
function approveRecover(ru,x){
  var slot=parseInt(x.slot,10),F=famRef(),upd={uid:ru,upd:Date.now()},relDoc=null,work;
  if(x.fresh){
    work=SEC.importPub(x.tpk).then(function(tk){return SEC.pairKey(V.priv,tk,"jyot/v1/k/"+pairId(fam.me,slot));})
      .then(function(k){return SEC.seal(k,{k:SEC.b64(V.fk)},"fk/"+fam.id+"/"+fam.me+"/"+slot);}).then(function(box){box.from=fam.me;upd.pk=x.tpk;upd.fk=box;upd.bk=FV.delete();});
  }else{   // release my piece of the recovery key, sealed for the new phone only
    work=F.collection("shares").doc(slot+"_"+fam.me).get().then(function(d){
      if(!d.exists||!peers[slot])return;
      return pkey(slot,"m").then(function(k){return SEC.open(k,d.data(),"share/"+fam.id+"/"+slot+"/"+fam.me);}).then(function(sh){
        return SEC.importPub(x.tpk).then(function(tk){return SEC.pairKey(V.priv,tk,"jyot/v1/r/"+ru+"/"+fam.me);})
          .then(function(k2){return SEC.seal(k2,sh,"rel/"+fam.id+"/"+slot+"/"+fam.me);}).then(function(box){relDoc=box;});
      });
    }).catch(function(){});
  }
  var oldUid=null;
  work.then(function(){return F.collection("members").doc(String(slot)).get();}).then(function(md){
    oldUid=md.data().uid;var b=db.batch();
    b.update(F.collection("members").doc(String(slot)),upd);
    if(md.data().uid!==ru)b.set(F.collection("uidx").doc(ru),{slot:String(slot)});
    if(relDoc)b.set(F.collection("recover").doc(ru).collection("rel").doc(String(fam.me)),relDoc);
    return b.commit();
  }).then(function(){if(oldUid&&oldUid!==ru)return F.collection("uidx").doc(oldUid).delete().catch(function(){});
  }).then(function(){say("Approved.");}).catch(function(e){say("Could not approve ("+(e.code||"error")+").");});
}

// ---------- connected ----------
function enter(){
  CL.on=true;CL.me=fam.me;CL.uidOf=[null,null,null,null];
  document.body.classList.add("cloud");el("wdemo").style.display="none";
  var i;for(i=0;i<4;i++)members[i].empty=true;
  sel=fam.me;myLast=Date.now();lastAct[fam.me]=myLast;loadAway();
  SEC.persist();
  SEC.fkKey(V.fk).then(function(k){
    FKkey=k;
    unsubs.push(famRef().collection("members").onSnapshot(onMembers,lost));
    unsubs.push(famRef().onSnapshot(function(d){
      if(!d.exists)return;var a=parseInt(d.data().admin,10);
      if(a!==admin){admin=a;CL.adm=a;if(fam){renderFam();updMem();}}
      var hn=d.data().hn;
      if(hn&&hn.iv&&hn.ct&&FKkey){SEC.open(FKkey,hn,"hn/"+fam.id).then(function(o){CL.house=String((o&&o.n)||"").slice(0,24);if(window.setHouseName)setHouseName(CL.house);}).catch(function(){});}
      else if(!hn&&CL.house){CL.house="";if(window.setHouseName)setHouseName("");}
    },function(){}));
    unsubs.push(famRef().collection("calls").where("uids","array-contains",uid).onSnapshot(onCalls,function(){}));
    unsubs.push(famRef().collection("bells").where("uids","array-contains",uid).onSnapshot(onBells,function(){}));
    unsubs.push(famRef().collection("joins").onSnapshot(onJoins,function(){}));
    unsubs.push(famRef().collection("recover").onSnapshot(onRecovers,function(){}));
  });
  if(!timers){
    timers=true;setInterval(tick,1000);
    ["pointerdown","keydown","touchstart"].forEach(function(ev){
      document.addEventListener(ev,function(){if(!fam||warnOn(fam.me))return;myLast=Date.now();lastAct[fam.me]=myLast;members[fam.me].h=0;dirty=true;},true);
    });
  }
  renderFam();renderSec();info();
  if(CL.afterEnter)try{CL.afterEnter();}catch(e){}
}

// ---------- status (encrypted with the family key) ----------
function myStatus(){var i=fam.me;return {n:members[i].n,ub:ub[i],ubs:ubs[i],wk:wk[i],sleepAt:sleepAt[i],force:force[i],last:myLast,aw:isAway(i)?{t:away[i].t,u:away[i].u,v:vOK(away[i].v)?away[i].v:""}:null,at:myAt};}
function mySnap(){var m=fam.me;return [ub[m],ubs[m],wk[m],sleepAt[m],force[m],members[m].n,isAway(m)?away[m].t+away[m].u+(away[m].v||""):"",myAt?myAt.r+":"+myAt.u:""].join("|");}
function push(){
  if(!fam||!FKkey)return;lastPush=Date.now();dirty=false;
  SEC.seal(FKkey,myStatus(),"st/"+fam.id+"/"+fam.me).then(function(b){
    return famRef().collection("members").doc(String(fam.me)).update({st:b,upd:Date.now()});
  }).catch(function(){});
}
function readMember(i,x){
  return refreshPeer(i,x.pk).then(function(){
    if(x.st&&FKkey)return SEC.open(FKkey,x.st,"st/"+fam.id+"/"+i).then(function(s){return {i:i,x:x,st:s};}).catch(function(){return {i:i,x:x,st:null};});
    return {i:i,x:x,st:null};
  }).catch(function(){return {i:i,x:x,st:null};});
}
function lost(e){
  if(!e||e.code!=="permission-denied"){note("Cloud error ("+((e&&e.code)||"error")+"). Check your internet and the Firestore rules.");return;}
  if(lostShown)return;lostShown=true;
  unsubs.forEach(function(u){try{u();}catch(x){}});unsubs=[];
  clear();note("This phone is not part of the family any more. You may have been removed, or your place moved to a new phone. If you just changed the rules, tap Try again.");
  var r=row();r.appendChild(btn("Try again",true,function(){location.reload();}));
  r.appendChild(btn("Remove the family from this phone",false,function(){if(confirm("Remove the family and its secret keys from this phone?"))wipeLocal().then(function(){location.reload();});}));
  body.appendChild(r);
}
function onMembers(qs){
  lastQs=qs;var docs=[];qs.forEach(function(d){docs.push({i:parseInt(d.id,10),x:d.data()});});
  Promise.all(docs.map(function(d){return readMember(d.i,d.x);})).then(function(rs){checkFK(rs);applyMembers(rs);});
}
// ---------- the family key: when someone is removed the admin makes a new one ----------
function checkFK(rs){   // did the admin give me a new family key?
  var m=null;rs.forEach(function(r){if(r.i===fam.me)m=r.x;});
  if(!m||!m.fk||m.fk.iv===fkIv)return;
  var iv=m.fk.iv;fkIv=iv;
  unwrapFK(m.fk,fam.id,fam.me,V.priv,m).then(function(raw){
    if(SEC.b64(raw)===SEC.b64(V.fk))return;
    V.fk=raw;
    return SEC.fkKey(raw).then(function(k){FKkey=k;return SEC.vaultPut(fam.id,V);}).then(function(){if(lastQs)onMembers(lastQs);push();});
  }).catch(function(){fkIv=null;});
}
function wrapFor(j,raw){
  var pr=j===fam.me?SEC.importPub(V.pub).then(function(pub){return SEC.pairKey(V.priv,pub,"jyot/v1/k/"+pairId(j,j));}):pkey(j,"k");
  return pr.then(function(k){return SEC.seal(k,{k:SEC.b64(raw)},"fk/"+fam.id+"/"+fam.me+"/"+j);}).then(function(b){b.from=fam.me;return b;});
}
function rotateFK(skip){
  var nf=SEC.newFK(),ps=[];
  for(var j=0;j<4;j++)(function(j){
    if(members[j].empty||j===skip)return;
    ps.push(wrapFor(j,nf).then(function(box){return famRef().collection("members").doc(String(j)).update({fk:box,upd:Date.now()});}));
  })(j);
  return Promise.all(ps).then(function(){V.fk=nf;return SEC.fkKey(nf);}).then(function(k){FKkey=k;return SEC.vaultPut(fam.id,V);}).then(function(){push();
    if(CL.house&&admin===fam.me)return sealHouse(CL.house).then(function(b){return famRef().update({hn:{iv:b.iv,ct:b.ct}});}).catch(function(){});   // the new key must also lock the house name
  });
}
function applyMembers(rs){
  var seen=[0,0,0,0],me=fam.me,i,wasFirst=firstMem;
  rs.forEach(function(r){
    i=r.i;if(!(i>=0&&i<4))return;
    var x=r.x,s=r.st;seen[i]=1;CL.uidOf[i]=x.uid;members[i].empty=false;
    if(s){
      if(s.n)applyName(i,s.n);
      if(i!==me||firstMem){ub[i]=(typeof s.ub==="number")?s.ub:0.8;ubs[i]=s.ubs||0.8;wk[i]=s.wk||"07:00";sleepAt[i]=s.sleepAt||0;force[i]=s.force||0;}
      if(i!==me)lastAct[i]=s.last||0;
      else if(firstMem&&typeof s.ub==="number"&&s.ub>0&&s.last&&Date.now()-s.last>=(3*3600000-300000)&&!isAway(me))myLast=s.last;   // the warning is still running: only I am OK stops it
      if(i!==me){var at=s.at,nw=Date.now();RV[i]=(at&&typeof at.r==="number"&&at.r>=0&&at.r<=4&&(at.r|0)!==i&&+at.u>nw&&+at.u<nw+130000)?{r:at.r|0,u:+at.u,k:(at.r|0)+":"+(+at.u)}:null;}   // where somebody sent their cartoon (a room or the terrace), for a minute
      var aa=s.aw;if(i!==me||(firstMem&&!isAway(me)))away[i]=(aa&&typeof aa.t==="string"&&+aa.u>Date.now())?{t:aa.t.slice(0,40),u:+aa.u,v:vOK(aa.v)?aa.v:""}:null;
    }else if(i!==me&&!lastAct[i])lastAct[i]=x.upd||Date.now();
  });
  for(i=0;i<4;i++)if(!seen[i]){away[i]=null;RV[i]=null;members[i].empty=true;CL.uidOf[i]=null;peers[i]=null;listening[i]=0;}
  if(!wasFirst&&!seen[me]){note("You are not in this family any more. Use Recover to get your place back.");return;}
  if(firstMem){firstMem=false;snap=mySnap();push();}   // opening the app counts as use
  lastAct[me]=myLast;
  for(i=0;i<4;i++)if(!members[i].empty)members[i].h=Math.max(0,(Date.now()-lastAct[i])/3600000);
  awayClamp();
  if(members[sel]&&members[sel].empty)sel=me;
  for(i=0;i<4;i++)if(i!==me&&!members[i].empty&&peers[i]&&!listening[i]){listening[i]=1;listenThread(i);}
  var sig=[0,1,2,3].filter(function(k){return !members[k].empty;}).join(",");
  if(sig!==shareSig){shareSig=sig;ensureShares(forceShares);forceShares=false;}
  updMem();updSafety();info();
}
function tick(){
  if(!fam)return;
  var me=fam.me,now=Date.now(),i;
  lastAct[me]=myLast;
  for(i=0;i<4;i++)if(!members[i].empty)members[i].h=Math.max(0,(now-lastAct[i])/3600000);
  awayClamp();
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
function wakeTime(i){
  if(!sleepAt[i])return 0;
  var p=(wk[i]||"07:00").split(":"),d=new Date(sleepAt[i]);
  d.setHours(parseInt(p[0],10),parseInt(p[1],10),0,0);
  if(d.getTime()<=sleepAt[i])d.setDate(d.getDate()+1);
  return d.getTime();
}
CL.visit=function(r,sec){   // my cartoon is in somebody's room (0-3) or on the terrace (4): the family sees it for a while; r < 0 ends it
  if(!fam)return;
  myAt=(r>=0&&r<=4)?{r:r,u:Date.now()+sec*1000}:null;
  MYV=myAt?{r:r,u:myAt.u,k:r+":"+myAt.u}:null;
  var c=chs[fam.me];if(c&&MYV)c.rv=MYV.k;
  snap=mySnap();push();
};
CL.pushStatus=function(){if(!fam)return;myLast=Date.now();lastAct[fam.me]=myLast;members[fam.me].h=0;snap=mySnap();push();};

// ---------- recovery pieces: my recovery code split in parts, one sealed part for each other member ----------
function ensureShares(force){
  if(!V||!V.secret||!V.a1||!fam)return;
  for(var j=0;j<4;j++)(function(j){
    if(j===fam.me||members[j].empty||!peers[j])return;
    var ref=famRef().collection("shares").doc(fam.me+"_"+j);
    function write(){
      var y=SEC.shareMake(V.secret,V.a1,j+1);
      return pkey(j,"m").then(function(k){return SEC.seal(k,{x:j+1,y:SEC.b64(y)},"share/"+fam.id+"/"+fam.me+"/"+j);}).then(function(b){
        return ref.set({owner:fam.me,holder:j,iv:b.iv,ct:b.ct,ts:Date.now()});
      });
    }
    (force?write():ref.get().then(function(d){if(!d.exists)return write();})).catch(function(){});
  })(j);
}

// ---------- family card ----------
function statusText(i){
  if(members[i].empty)return "not joined yet";
  if(isAway(i))return "out: "+(vOK(away[i].v)?VEM[away[i].v]+" ":"")+away[i].t;
  if(ub[i]===0)return "sleeping 😴";
  var h=members[i].h;
  return h>=3?"⚠️ no phone use for 3 h":h<1?"active":"last active "+fmt(h)+" ago";
}
function updMem(){
  if(window.menuUi)menuUi();
  var ul=el("clMem");if(!ul||!fam)return;ul.innerHTML="";
  for(var i=0;i<4;i++){
    var li=mk("li",null,"");
    if(i===admin)li.appendChild(mk("span",null,"👑 "));
    li.appendChild(mk("span",null,members[i].n));
    var bq=(window.badgeStr&&i!==fam.me)?badgeStr(i):"";if(bq)li.appendChild(mk("span",null," "+bq));
    if(i===fam.me)li.appendChild(mk("span",null," (you)"));
    li.appendChild(mk("span",null,": "));
    li.appendChild(mk("span",null,statusText(i)));
    ul.appendChild(li);
  }
}
function renderFam(){
  clear();note("Safe ✓ You are "+members[fam.me].n+". Everything is end-to-end encrypted.");
  var ul=mk("ul","cl-mem");ul.id="clMem";body.appendChild(ul);
  var r=row();r.appendChild(btn("➕ Invite someone",false,inviteFlow));
  if(admin===fam.me)r.appendChild(btn("👑 Manage family",true,manageFlow));
  body.appendChild(r);
  updMem();
}

// ---------- security card ----------
function renderSec(){
  secBody.innerHTML="";
  secBody.appendChild(mk("p",null,"Your messages, status and call set-up are locked on your phone. The server (and anyone who breaks into it) sees only unreadable data."));
  secBody.appendChild(mk("p",null,"Family ID: "+SEC.fmtFid(fam.id)));
  var r1=row();r1.appendChild(btn("Copy family ID",true,function(){copyText(SEC.fmtFid(fam.id));}));secBody.appendChild(r1);
  secBody.appendChild(mk("p",null,"Safety codes. Compare each code with the person (by call or in person). If a code changes later, be careful."));
  var sl=mk("div");sl.id="safeList";secBody.appendChild(sl);
  secBody.appendChild(mk("p",null,"Recovery"));
  var r2=row();r2.appendChild(btn("Show recovery code",true,function(){
    if(!confirm("Show your recovery code on screen? Make sure nobody is looking."))return;
    modal("Recovery code",["Family ID",mk("div","cl-code",SEC.fmtFid(V.fid)),"Recovery code",mk("div","cl-code",SEC.fmtSecret(V.secret))],[["Close",null,true]]);
  }));
  r2.appendChild(btn("Make a new code",true,newRecoveryCode));secBody.appendChild(r2);
  secBody.appendChild(mk("p",null,"Delete my messages automatically after:"));
  var s=mk("select","cl-in");[["7","7 days"],["30","30 days"],["90","90 days"],["0","Never (only when I delete)"]].forEach(function(o){var op=mk("option",null,o[1]);op.value=o[0];if(String(retDays())===o[0])op.selected=true;s.appendChild(op);});
  s.onchange=function(){lset("jyot_ret",parseInt(s.value,10));say("Saved.");};
  s.setAttribute("aria-label","Auto delete");secBody.appendChild(s);
  secBody.appendChild(mk("p",null,"Delete everything"));
  var r3=row();var del=btn("Leave the family and delete my data",true,deleteAccount);del.style.borderColor="#d64550";del.style.color="#ff8a94";r3.appendChild(del);secBody.appendChild(r3);
  updSafety();
}
function updSafety(){
  var box=el("safeList");if(!box||!fam)return;box.innerHTML="";
  var ver=lget("jyot_ver_"+fam.id,{});
  for(var i=0;i<4;i++)(function(i){
    if(members[i].empty||!peers[i])return;
    var d=mk("div","safe");d.appendChild(mk("b",null,members[i].n+(i===fam.me?" (you)":"")));d.appendChild(mk("div","fp",peers[i].fp||"…"));
    if(i!==fam.me){
      var ok=ver[i]===peers[i].fp;
      d.appendChild(btn(ok?"✅ Verified":"Mark as verified",ok,function(){var v=lget("jyot_ver_"+fam.id,{});v[i]=peers[i].fp;lset("jyot_ver_"+fam.id,v);updSafety();}));
    }
    box.appendChild(d);
  })(i);
}
function newRecoveryCode(){
  if(!confirm("Make a new recovery code? The old code will stop working."))return;
  var ref=famRef().collection("members").doc(String(fam.me)),s2=SEC.newSecret(),a2=SEC.rnd(15);
  ref.get().then(function(d){return SEC.restore(V.secret,d.data().bk,"bk/"+fam.id+"/"+fam.me);}).then(function(jwk){
    return SEC.backup(s2,jwk,"bk/"+fam.id+"/"+fam.me);
  }).then(function(bk){return ref.update({bk:bk});}).then(function(){
    V.secret=s2;V.a1=a2;return SEC.vaultPut(fam.id,V);
  }).then(function(){
    ensureShares(true);
    modal("New recovery code",["Write it down. The old one no longer works.",mk("div","cl-code",SEC.fmtSecret(V.secret))],[["Copy",function(){copyText(SEC.fmtSecret(V.secret));}],["I saved it",null,true]]);
  }).catch(function(e){say("Could not make a new code ("+(e.code||"error")+").");});
}

// ---------- delete everything ----------
function delRefs(refs){
  var p=Promise.resolve();
  for(var i=0;i<refs.length;i+=400)(function(part){p=p.then(function(){var b=db.batch();part.forEach(function(r){b.delete(r);});return b.commit();});})(refs.slice(i,i+400));
  return p;
}
function delQuery(q){return q.get().then(function(qs){var r=[];qs.forEach(function(d){r.push(d.ref);});return delRefs(r);});}
function deleteAccount(){
  var i=mk("input","cl-in");i.placeholder="Type DELETE";i.setAttribute("aria-label","Type DELETE");
  modal("Leave the family?",["This removes your place, all your chats (for both people), your calls, your recovery pieces and your sign-in from the server, and your keys from this phone. It cannot be undone.",i],
    [["Delete everything",function(){if(i.value.trim()!=="DELETE"){say("Not deleted. You must type DELETE.");return;}doDelete();}],["Cancel",null,true]]);
}
function doDelete(){
  var F=famRef(),me=fam.me,others=[0,1,2,3].filter(function(j){return j!==me;}),last=others.every(function(j){return members[j].empty;});
  say("Deleting… please wait.");note("Deleting your data…");
  var p=Promise.resolve(),nextAdmin=others.filter(function(j){return !members[j].empty;})[0];
  if(admin===me&&nextAdmin!==undefined)p=p.then(function(){return F.update({admin:String(nextAdmin)});});
  others.forEach(function(j){p=p.then(function(){return delThread(F,pairId(me,j));});});
  p=p.then(function(){var r=[];others.forEach(function(j){r.push(F.collection("shares").doc(me+"_"+j));r.push(F.collection("shares").doc(j+"_"+me));});return delRefs(r);});
  p=p.then(function(){return F.collection("calls").where("uids","array-contains",uid).get();}).then(function(qs){
    var q=Promise.resolve(),calls=[];qs.forEach(function(d){calls.push(d.ref);});
    calls.forEach(function(c){q=q.then(function(){return delQuery(c.collection("cands"));});});
    return q.then(function(){return delRefs(calls);});
  });
  p=p.then(function(){return F.collection("bells").where("uids","array-contains",uid).get();}).then(function(qs){var b=[];qs.forEach(function(d){b.push(d.ref);});return delRefs(b);});
  p=p.then(function(){return CL.beforeDelete?CL.beforeDelete().catch(function(){}):null;});   // contacts: their chats go too
  p=p.then(function(){return delQuery(F.collection("recover").doc(uid).collection("rel"));});
  p=p.then(function(){return delRefs([F.collection("recover").doc(uid),F.collection("joins").doc(uid)]);});
  p=p.then(function(){return delRefs([F.collection("members").doc(String(me)),F.collection("uidx").doc(uid)]);});
  if(last)p=p.then(function(){return F.delete().catch(function(){});});
  p=p.then(function(){return auth.currentUser?auth.currentUser.delete().catch(function(){return auth.signOut().catch(function(){});}):null;});   // server data is already gone; never leave the person stuck here
  p=p.then(function(){return wipeLocal();}).then(function(){location.reload();}).catch(function(e){
    note("Delete did not finish ("+(e.code||e.message||"error")+"). Nothing on this phone was removed. Try again.");
  });
}
function wipeLocal(){
  try{if(CL.ctStop)CL.ctStop();}catch(e){}
  unsubs.forEach(function(u){try{u();}catch(e){}});unsubs=[];
  try{var ks=[];for(var k=0;k<localStorage.length;k++)ks.push(localStorage.key(k));ks.forEach(function(x){if(x.indexOf("jyot")===0)localStorage.removeItem(x);});}catch(e){}
  var p=[SEC.vaultWipe()];
  try{if(navigator.serviceWorker&&navigator.serviceWorker.getRegistrations)p.push(navigator.serviceWorker.getRegistrations().then(function(rs){rs.forEach(function(r){r.unregister();});}));}catch(e){}
  return Promise.all(p);
}
CL.clearThread=function(i){
  if(!fam)return;
  delThread(famRef(),pairId(fam.me,i)).then(function(){SEENTS[i]=0;sentSeen[i]=0;say("Chat deleted for both of you.");}).catch(function(){say("Could not delete the chat.");});
};

// ---------- messages (one encrypted thread per pair) ----------
function aadMsg(pid,from,ts){return "m/"+fam.id+"/"+pid+"/"+from+"/"+ts;}
function aadSeen(pid,slot){return "s/"+fam.id+"/"+pid+"/"+slot;}
CL.markSeen=function(j){   // tell the other person (encrypted) up to which message I have read
  if(!fam||!peers[j]||!rrOn())return;
  var a=threads[j]||[],mx=0;a.forEach(function(x){if(!x.me&&x.ts>mx)mx=x.ts;});
  if(!mx||mx<=sentSeen[j])return;
  sentSeen[j]=mx;
  var pid=pairId(fam.me,j);
  pkey(j,"m").then(function(k){return SEC.seal(k,{ts:mx},aadSeen(pid,String(fam.me)));}).then(function(b){
    return famRef().collection("threads").doc(pid).collection("seen").doc(String(fam.me)).set({iv:b.iv,ct:b.ct});
  }).catch(function(){sentSeen[j]=0;});
};
CL.updMem=function(){updMem();};
CL.house="";
function sealHouse(name){return SEC.seal(FKkey,{n:name},"hn/"+fam.id);}
CL.setHouse=function(name,cb){   // only the admin may do this (the rules say so too); the name is encrypted with the family key
  name=String(name||"").slice(0,24);
  if(!fam||admin!==fam.me||!FKkey){cb(false);return;}
  sealHouse(name).then(function(b){return famRef().update({hn:{iv:b.iv,ct:b.ct}});})
    .then(function(){CL.house=name;if(window.setHouseName)setHouseName(name);cb(true);}).catch(function(){cb(false);});
};
// Connection check: tells the user which step is slow or blocked (internet, login, family data). line(label, detail, state) draws a row.
CL.netCheck=function(line,done){
  function T(mk,ms){return new Promise(function(res){
    var t0=Date.now(),fin=false;
    var timer=setTimeout(function(){if(!fin){fin=true;res({ok:false,ms:Date.now()-t0,e:"timeout"});}},ms);
    var p;try{p=mk();}catch(e){p=Promise.reject(e);}
    Promise.resolve(p).then(function(){if(fin)return;fin=true;clearTimeout(timer);res({ok:true,ms:Date.now()-t0});},
      function(e){if(fin)return;fin=true;clearTimeout(timer);res({ok:false,ms:Date.now()-t0,e:(e&&(e.code||e.name))||"error"});});
  });}
  function sec(r){return (r.ms/1000).toFixed(1)+" s"+(r.ok?"":" ("+r.e+")");}
  var c=navigator.connection||{};
  line("Network type:",(c.effectiveType||"?")+(navigator.onLine===false?" (offline)":""),"");
  var r1,r2,r3=null;
  T(function(){return fetch("https://firestore.googleapis.com/",{mode:"no-cors",cache:"no-store"});},20000).then(function(r){
    r1=r;line(r.ok?"Internet: reaches Google":"Internet: cannot reach Google",sec(r),r.ok?"ok":"bad");
    return T(function(){if(!auth.currentUser)return Promise.reject({code:"no-user"});return auth.currentUser.getIdToken(true);},25000);
  }).then(function(r){
    r2=r;line(r.ok?"Login: ok":(r.e==="no-user"?"Login: not signed in yet":"Login: slow or failed"),sec(r),r.ok?"ok":"bad");
    if(!fam){line("Family data: skipped (no family yet)","","");return null;}
    return T(function(){return famRef().collection("members").doc(String(fam.me)).get({source:"server"});},30000).then(function(r){
      r3=r;line(r.ok?"Family data: loads":"Family data: slow or failed",sec(r),r.ok?"ok":"bad");});
  }).then(function(){
    var total=(r1?r1.ms:0)+(r2?r2.ms:0)+(r3?r3.ms:0),v;
    if(!r1||!r1.ok)v="Your phone cannot reach Google. The network (signal or data) is the problem, not the app.";
    else if(!r2||!r2.ok)v="Internet works but login is failing or very slow. Try again with better signal.";
    else if(r3&&!r3.ok)v="Google is reachable but the family data is slow or blocked. Try again; if it keeps failing, tell the developer.";
    else if(total>8000)v="Everything works, but it is slow. Messages may arrive late.";
    else v=r3?"Everything works ✓":"Everything works. You have not created or joined a family yet.";
    line(v,"",r1&&r1.ok&&r2&&r2.ok&&(!r3||r3.ok)&&total<=8000?"ok":"bad",true);
    done();
  }).catch(function(){line("The check could not finish.","","bad",true);done();});
};
function listenSeen(j){
  var pid=pairId(fam.me,j),first=true;
  unsubs.push(famRef().collection("threads").doc(pid).collection("seen").doc(String(j)).onSnapshot(function(d){
    var f=first;first=false;
    if(!d.exists)return;
    var x=d.data();
    pkey(j,"m").then(function(k){return SEC.open(k,x,aadSeen(pid,String(j)));}).then(function(o){
      if(o&&typeof o.ts==="number"&&o.ts>SEENTS[j]){SEENTS[j]=o.ts;if(!f)SEENAT[j]=Date.now();if(CM.chat===j&&!el("pChat").hidden)renderMsgs();}
    }).catch(function(){});
  },function(){}));
}
function listenThread(j){
  listenSeen(j);
  var pid=pairId(fam.me,j),first=true;
  unsubs.push(famRef().collection("threads").doc(pid).collection("msgs").onSnapshot(function(qs){
    var docs=[],added=[];qs.forEach(function(d){docs.push({id:d.id,x:d.data()});});
    if(!first)qs.docChanges().forEach(function(ch){if(ch.type==="added")added.push(ch.doc.id);});
    first=false;
    pkey(j,"m").then(function(k){
      return Promise.all(docs.map(function(d){
        var mine=d.x.from===String(fam.me);
        return SEC.open(k,d.x,aadMsg(pid,d.x.from,d.x.ts)).then(function(o){return {id:d.id,me:mine,t:o.t,q:o.q?1:0,ts:d.x.ts};})
          .catch(function(){return {id:d.id,me:mine,t:"🔒 This message cannot be opened.",ts:d.x.ts};});
      }));
    }).then(function(list){
      list.sort(function(a,b){return a.ts-b.ts;});threads[j]=list;
      added.forEach(function(id){
        var m=list.filter(function(e){return e.id===id;})[0];
        if(!m||m.me)return;
        if(m.q){if(window.nightIn)nightIn(j);else say("🌙 "+members[j].n);return;}   // a silent good night: no sound, no vibration, no notification
        phoneMsg(j,4);   // the sender's cartoon holds a phone for a moment (only on this phone)
        var open=(CM.chat===j&&!el("pChat").hidden&&el("ov").classList.contains("on"));
        if(!open){say("💬 "+members[j].n+": "+m.t);bubble(chs[j],"💬",2.5);}
        SND.love();
        if(!open)VO.say(sayName(members[j].n)+" का मैसेज: "+m.t.slice(0,140),"Message from "+sayName(members[j].n)+": "+m.t.slice(0,140));
        NT.show(members[j].n,"💬 "+m.t,"msg"+j);
        if(navigator.vibrate){try{navigator.vibrate(150);}catch(e){}}
      });
      if(CM.chat===j&&!el("pChat").hidden)renderMsgs();
    }).catch(function(){});
  },function(){}));
}
CL.thread=function(i){return threads[i]||[];};
CL.send=function(i,txt,quiet){   // quiet = the silent "Good night" of the night companion
  if(!peers[i]){say(members[i].n+" has not joined yet.");return;}
  var ts=Date.now(),pid=pairId(fam.me,i),days=retDays();
  pkey(i,"m").then(function(k){return SEC.seal(k,quiet?{t:String(txt).slice(0,300),q:1}:{t:String(txt).slice(0,300)},aadMsg(pid,String(fam.me),ts));}).then(function(b){
    var d={from:String(fam.me),ts:ts,iv:b.iv,ct:b.ct};
    if(days>0)d.exp=TS.fromMillis(ts+days*86400000);
    return famRef().collection("threads").doc(pid).collection("msgs").add(d);
  }).catch(function(){say("The message could not be sent.");});
  if(!quiet)SND.select();
};

// ---------- calls (WebRTC; the set-up data is encrypted so the server cannot read or change it) ----------
function CR(c){return c.ct?c.ct.cref:famRef().collection("calls");}   // where this call lives: the family's calls, or a contact pair's calls
function cn(c){return c.nm||members[c.i].n;}
function resetRemote(){var rv=el("rv");rv.srcObject=null;rv.className="";rv.style.display="none";el("rwin").style.display="";}
function newCall(i,video,incoming,id){
  return {i:i,video:!!video,incoming:incoming,state:"ringing",stream:null,t0:0,tm:null,to:null,an:null,
    cloud:true,id:id,pc:null,pend:[],rd:false,ready:!!incoming,outq:[],unsubs:[],done:false,gotAns:false,key:null,ran:null,rbuf:null};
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
    var j=e.candidate.toJSON();
    if(c.ready)sendCand(c,j);else c.outq.push(j);
  };
  pc.onconnectionstatechange=function(){
    if(CM.call===c&&!c.done){
      var st=pc.connectionState;
      if(st==="new"||st==="connecting")netNote("Connecting…");
      else if(st==="disconnected")netNote("Weak network…");
      else if(st==="connected"){
        netNote("");
        setTimeout(function(){   // the other phone sends no voice at all: its microphone is probably off
          if(CM.call!==c||c.done||c.state!=="on"||c.micOffShown)return;
          var rs=el("rv").srcObject,tr=rs&&rs.getAudioTracks&&rs.getAudioTracks()[0];
          if(!tr||tr.muted){c.micOffShown=true;netNote(cn(c)+"'s microphone seems off.");}
        },5000);
      }
    }
    if(pc.connectionState==="failed"&&CM.call===c&&!c.done){say("The connection failed. Try again.");c.done=true;endCall("ok");}
  };
  return pc;
}
// ---------- keeps a call usable on a weak network: light voice, smaller video, then voice only ----------
function lowSdp(sdp){   // ask for a light, mono voice that survives lost packets
  try{
    var m=/a=rtpmap:(\d+) opus\/48000\/2/.exec(sdp);if(!m)return sdp;
    var pt=m[1],mine=["minptime=20","useinbandfec=1","usedtx=1","stereo=0","sprop-stereo=0","maxaveragebitrate="+(lowData()?16000:24000),"maxplaybackrate=16000"];
    var re=new RegExp("a=fmtp:"+pt+" ([^\\r\\n]*)");
    if(re.test(sdp)){
      sdp=sdp.replace(re,function(all,p){
        var keep=p.split(";").filter(function(x){return !/^(minptime|useinbandfec|usedtx|stereo|sprop-stereo|maxaveragebitrate|maxplaybackrate)=/.test(x.trim());});
        return "a=fmtp:"+pt+" "+keep.concat(mine).join(";");
      });
    }else sdp=sdp.replace(m[0],m[0]+"\r\na=fmtp:"+pt+" "+mine.join(";"));
    return sdp;
  }catch(e){return sdp;}
}
function sndr(pc,kind){var r=pc&&pc.getSenders?pc.getSenders():[];for(var k=0;k<r.length;k++)if(r[k].track&&r[k].track.kind===kind)return r[k];return null;}
function setEnc(s,o){
  if(!s||!s.getParameters)return;
  try{
    var p=s.getParameters();if(!p.encodings||!p.encodings.length)p.encodings=[{}];
    for(var k in o)p.encodings[0][k]=o[k];
    var r=s.setParameters(p);if(r&&r.catch)r.catch(function(){});
  }catch(e){}
}
function qosApply(c,lvl){
  var low=lowData(),v=sndr(c.pc,"video");
  if(lvl===0)setEnc(v,{active:true,maxBitrate:low?40000:350000,scaleResolutionDownBy:1,maxFramerate:low?8:20});
  else if(lvl===1)setEnc(v,{active:true,maxBitrate:50000,scaleResolutionDownBy:2,maxFramerate:8});
  else setEnc(v,{active:false});
}
function qosLevel(loss,rtt,avail){   // 0 good, 1 weak, 2 very weak
  var l=0;
  if(loss>0.08||(rtt!==null&&rtt>0.8)||(avail!==null&&avail<150000))l=1;
  if(loss>0.2||(rtt!==null&&rtt>1.5)||(avail!==null&&avail<60000))l=2;
  return l;
}
function qosNote(c,lvl,was){
  if(c.micOffShown)return;
  if(lvl===0){if(was>0&&c.video){netNote("Network is better. Video is back.");setTimeout(function(){if(CM.call===c&&c.q&&c.q.lvl===0&&!c.micOffShown)netNote("");},4000);}else if(was>0)netNote("");return;}
  if(!c.video)netNote("Weak network…");
  else netNote(lvl===1?"Weak network. Video is smaller to keep the voice clear.":"Very weak network. Voice only.");
}
function qosStart(c){
  if(!c.pc)return;
  c.q={lvl:0,bad:0,good:0,fd:null,stale:0,vOff:false};
  setEnc(sndr(c.pc,"audio"),{maxBitrate:lowData()?16000:24000});
  if(c.video)qosApply(c,0);
  c.qt=setInterval(function(){qosTick(c);},3000);
}
function qosTick(c){
  if(!c.pc||c.done||CM.call!==c){clearInterval(c.qt);return;}
  if(Date.now()-c.t0<6000)return;   // the first seconds are not a fair measure
  c.pc.getStats().then(function(rep){
    var rtt=null,avail=null,loss=0,fd=null;
    rep.forEach(function(r){
      if(r.type==="candidate-pair"&&r.state==="succeeded"&&(r.nominated||r.selected)){
        if(typeof r.currentRoundTripTime==="number")rtt=r.currentRoundTripTime;
        if(typeof r.availableOutgoingBitrate==="number")avail=r.availableOutgoingBitrate;
      }else if(r.type==="remote-inbound-rtp"){
        if(typeof r.fractionLost==="number")loss=Math.max(loss,r.fractionLost);
        if(rtt===null&&typeof r.roundTripTime==="number")rtt=r.roundTripTime;
      }else if(r.type==="inbound-rtp"&&r.kind==="video"&&typeof r.framesDecoded==="number")fd=r.framesDecoded;
    });
    var q=c.q,lvl=qosLevel(loss,rtt,avail);
    if(lvl>q.lvl){q.good=0;q.bad++;if(q.bad>=2){var was=q.lvl;q.lvl=lvl;q.bad=0;if(c.video)qosApply(c,lvl);qosNote(c,lvl,was);}}
    else if(lvl<q.lvl){q.bad=0;q.good++;if(q.good>=3){var w2=q.lvl;q.lvl=q.lvl-1;q.good=0;if(c.video)qosApply(c,q.lvl);qosNote(c,q.lvl,w2);}}
    else{q.bad=0;q.good=0;}
    if(c.video&&fd!==null){   // the other video stopped: show the cartoon, and bring the video back when it moves again
      var rv=el("rv");
      if(fd===q.fd){q.stale++;if(q.stale>=2&&!q.vOff){q.vOff=true;rv.style.display="none";el("rwin").style.display="";}}
      else{q.stale=0;if(q.vOff){q.vOff=false;rv.style.display="block";el("rwin").style.display="none";}}
      q.fd=fd;
    }
  }).catch(function(){});
}
function sendCand(c,j){
  SEC.seal(c.key,j,"call/"+c.id+"/cand").then(function(b){
    return CR(c).doc(c.id).collection("cands").add({side:c.incoming?"callee":"caller",iv:b.iv,ct:b.ct,ts:Date.now()});
  }).catch(function(){});
}
function listenCands(c,side){
  var u=CR(c).doc(c.id).collection("cands").where("side","==",side).onSnapshot(function(qs){
    qs.docChanges().forEach(function(ch){
      if(ch.type!=="added")return;
      var d=ch.doc.data();
      SEC.open(c.key,d,"call/"+c.id+"/cand").then(function(cand){addCand(c,cand);}).catch(function(){});
    });
  },function(){});
  c.unsubs.push(u);
}
function addCand(c,cand){if(c.rd&&c.pc)c.pc.addIceCandidate(cand).catch(function(){});else c.pend.push(cand);}
function flush(c){c.rd=true;c.pend.splice(0).forEach(function(x){if(c.pc)c.pc.addIceCandidate(x).catch(function(){});});}

CL.call=function(i,video){
  if(CM.call)return;
  var to=CL.uidOf[i];
  if(!to||!peers[i]){say(members[i].n+" has not joined yet.");return;}
  dial(newCall(i,video,false,null),function(){return pkey(i,"m");},{from:String(fam.me),to:String(i),uids:[uid,to],fromUid:uid});
};
// a call to a contact (outside the family): the pair's own key seals the set-up, the call lives under the pair
CL.ctCall=function(ct,video){
  if(CM.call)return;
  var c=newCall(-1,video,false,null);c.ct=ct;c.nm=ct.name;
  dial(c,function(){return Promise.resolve(ct.key);},{from:ct.side});
};
function dial(c,keyP,extra){
  CM.call=c;var video=c.video;if(typeof tvOffAll==="function")tvOffAll();   // no TV during a call
  ovShow("call");el("cmTime").textContent="";el("micb").style.width="0";resetRemote();callUI(c);
  getMedia(video,function(s){
    if(CM.call!==c){if(s)s.getTracks().forEach(function(t){t.stop();});return;}
    attachStream(c,s);ringStart();
    var ref=CR(c).doc();c.id=ref.id;
    keyP().then(function(k){
      c.key=k;var pc=makePc(c,s);
      return pc.createOffer().then(function(o0){var o={type:o0.type,sdp:lowSdp(o0.sdp)};return pc.setLocalDescription(o).then(function(){return o;});})
        .then(function(o){return SEC.seal(k,{type:o.type,sdp:o.sdp},"call/"+c.id+"/offer");});
    }).then(function(box){
      var d={video:!!video,state:"ringing",offer:box,ts:Date.now(),exp:TS.fromMillis(Date.now()+600000)};
      for(var k in extra)d[k]=extra[k];
      return ref.set(d);
    }).then(function(){
      if(CM.call!==c){ref.update({state:"cancelled"}).catch(function(){});return;}
      c.ready=true;c.outq.splice(0).forEach(function(j){sendCand(c,j);});
      listenCands(c,"callee");
      c.to=setTimeout(function(){if(CM.call===c&&c.state==="ringing")endCall("missed");},30000);
    }).catch(function(){if(CM.call===c){say("Could not start the call.");c.done=true;endCall("missed");}});
  });
}
function ringIn(id,x,ct){
  if(CM.call){(ct?ct.cref:famRef().collection("calls")).doc(id).update({state:"busy"}).catch(function(){});return;}
  var c=CM.call=newCall(ct?-1:parseInt(x.from,10),x.video,true,id);if(ct){c.ct=ct;c.nm=ct.name;}
  if(typeof tvOffAll==="function")tvOffAll();
  c.offer=x.offer;
  ovShow("call");el("cmTime").textContent="";el("micb").style.width="0";resetRemote();callUI(c);ringStart();
  NT.show(cn(c),x.video?"📞 Incoming video call":"📞 Incoming voice call","call",true);
  c.to=setTimeout(function(){if(CM.call===c&&c.state==="ringing")endCall("missed");},30000);
}
CL.accept=function(c){
  if(CM.call!==c)return;
  NT.close("call");
  ringStop();clearTimeout(c.to);
  getMedia(c.video,function(s){
    if(CM.call!==c){if(s)s.getTracks().forEach(function(t){t.stop();});return;}
    attachStream(c,s);
    (c.ct?Promise.resolve(c.ct.key):pkey(c.i,"m")).then(function(k){
      c.key=k;var pc=makePc(c,s);
      return SEC.open(k,c.offer,"call/"+c.id+"/offer").then(function(o){return pc.setRemoteDescription(o);})
        .then(function(){flush(c);return pc.createAnswer();}).then(function(a0){var a={type:a0.type,sdp:lowSdp(a0.sdp)};return pc.setLocalDescription(a).then(function(){return a;});})
        .then(function(a){return SEC.seal(k,{type:a.type,sdp:a.sdp},"call/"+c.id+"/answer");});
    }).then(function(box){
      return CR(c).doc(c.id).update({answer:box,state:"on"});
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
  if(c.incoming&&!c.t0&&res!=="declined")VO.say(sayName(cn(c))+" की कॉल छूट गई।","Missed call from "+sayName(cn(c))+".");
  if(c.incoming&&!c.t0&&res!=="declined"&&document.hidden)NT.show(cn(c),c.video?"📵 Missed video call":"📵 Missed voice call","miss"+(c.ct?c.ct.pid:c.i));
  c.unsubs.forEach(function(u){try{u();}catch(e){}});c.unsubs=[];
  if(c.pc){try{c.pc.close();}catch(e){}c.pc=null;}
  resetRemote();
  if(c.id&&!c.done){
    c.done=true;
    var st=res==="declined"?"declined":(c.t0?"ended":(c.incoming?"missed":"cancelled"));
    var ref=CR(c).doc(c.id);
    ref.update({state:st,ended:Date.now()}).catch(function(){});
    if(!c.incoming)setTimeout(function(){delQuery(ref.collection("cands")).then(function(){return ref.delete();}).catch(function(){});},8000);
  }
};
// ---- door bell: a visitor rings, the owner lets them in or not (the owner's phone answers by their setting)
var bellSeen={};
CL.bell=function(r,cb){
  var to=CL.uidOf[r],done=false,unsub=null,tm=null,ref=null;
  function fin(ok){if(done)return;done=true;if(unsub)unsub();clearTimeout(tm);if(ref)ref.delete().catch(function(){});cb(ok);}
  if(!to){cb(true);return;}
  ref=famRef().collection("bells").doc();
  ref.set({from:String(fam.me),to:String(r),uids:[uid,to],fromUid:uid,state:"ringing",ts:Date.now()}).then(function(){
    if(done){ref.delete().catch(function(){});return;}
    unsub=ref.onSnapshot(function(d){var x=d.data();if(!x)return;if(x.state==="allow")fin(true);else if(x.state==="deny")fin(false);},function(){fin(false);});
    tm=setTimeout(function(){fin(false);},25000);
  }).catch(function(){fin(false);});
};
function onBells(qs){
  qs.docChanges().forEach(function(ch){
    var x=ch.doc.data(),id=ch.doc.id;
    if(ch.type==="removed"){if(window.bellCancel)bellCancel(id);return;}
    if(!x)return;
    if(ch.type!=="added")return;
    if(x.fromUid===uid){if(Date.now()-x.ts>60000)ch.doc.ref.delete().catch(function(){});return;}
    if(x.to!==String(fam.me)||x.state!=="ringing"||Date.now()-x.ts>30000||bellSeen[id])return;
    bellSeen[id]=1;
    var ref=ch.doc.ref,pol=window.bellPolicy?bellPolicy():"ask",who=members[+x.from]?members[+x.from].n:"Someone";
    var ans=function(ok){ref.update({state:ok?"allow":"deny"}).catch(function(){});};
    if(pol==="family")ans(true);else if(pol==="none")ans(false);
    else if(window.bellPrompt)bellPrompt(who,ans,id);else ans(false);
  });
}
function onCalls(qs){
  qs.docChanges().forEach(function(ch){
    var x=ch.doc.data(),id=ch.doc.id;
    if(ch.type==="added"){
      if(x.to===String(fam.me)&&x.state==="ringing"&&Date.now()-x.ts<35000)ringIn(id,x);
      else if(x.fromUid===uid&&Date.now()-x.ts>60000)delQuery(ch.doc.ref.collection("cands")).then(function(){return ch.doc.ref.delete();}).catch(function(){});   // tidy up old calls
    }
    var c=CM.call;
    if(c&&c.cloud&&c.id===id&&ch.type!=="removed")onCallDoc(c,x);
  });
}
function onCallDoc(c,x){
  if(c.done)return;
  if(!c.incoming&&x.answer&&!c.gotAns&&c.pc&&c.key){
    c.gotAns=true;
    SEC.open(c.key,x.answer,"call/"+c.id+"/answer").then(function(a){return c.pc.setRemoteDescription(a);}).then(function(){
      flush(c);
      if(CM.call===c&&c.state==="ringing")connect(c);
    }).catch(function(){});
  }
  var st=x.state;
  if(st==="declined"){c.done=true;endCall("declined");}
  else if(st==="busy"||st==="missed"||st==="cancelled"){c.done=true;endCall("missed");}
  else if(st==="ended"){c.done=true;endCall("ok");}
}
CL.ctRing=function(ct,id,x){ringIn(id,x,ct);};
CL.onCallDoc=function(c,x){onCallDoc(c,x);};
CL.X=function(){return {db:db,uid:uid,fam:fam,V:V,TS:TS,FV:FV,modal:modal,mk:mk,btn:btn,inp:inp,row:row,copyText:copyText,retDays:retDays,lget:lget,lset:lset,note:note,famRef:famRef};};
})();
