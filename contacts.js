// contacts.js: people outside the family. Messages only, end-to-end encrypted. Loaded after cloud.js.
// A contact pair is named FID_SLOT_FID_SLOT_CODE: side "a" is the person who made the code, side "b" the one who typed it.
// The two sides share a key made from their own keys (the family keys of their places), so the server only keeps unreadable text.
(function(){
if(!window.CL||!CL.X)return;
var MAXC=5;                       // most contacts one person can have (made codes that are still waiting count too)
var ready=false,started=false,idx={p:[],inv:[]},pairs={},watch={},cur=null,pend=[];
function T(s){return window.TX?TX(s):s;}
function X(){return CL.X();}
function me(){var x=X();return {f:x.fam.id,s:String(x.fam.me)};}
function iref(){var x=X();return x.db.collection("cidx").doc(x.fam.id+"_"+x.fam.me);}
function saveIdx(){return iref().set({p:idx.p,inv:idx.inv});}
function pref(pid){return X().db.collection("cpairs").doc(pid);}
function cnt(){return idx.p.length+idx.inv.length;}
function nick(pid){return lget("jyot_ct_nm_"+pid,"");}
function lget(k,d){try{var v=localStorage.getItem(k);return v===null?d:JSON.parse(v);}catch(e){return d;}}
function lset(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function ldel(k){try{localStorage.removeItem(k);}catch(e){}}
function aadM(pid,from,ts){return "c/"+pid+"/"+from+"/"+ts;}
// the safety number is made from BOTH keys in a fixed order, so the two phones show the same digits
function jfp(a,b){var s=[a.x+"."+a.y,b.x+"."+b.y].sort();return SEC.fingerprint({x:s[0],y:s[1]});}
function ovOn(){return el("ctOv").classList.contains("on");}
function chatOpen(pid){return cur===pid&&ovOn()&&!el("ctChat").hidden;}

// a link like ?contact=CODE brings the code here; it is used after the family is open
try{
  var qp=new URLSearchParams(location.search).get("contact");
  if(qp){
    if(history.replaceState)history.replaceState(null,"",location.pathname);
    var cc=String(qp).toUpperCase().replace(/[^A-Z0-9]/g,"");
    if(cc.length===8)lset("jyot_ct_pre",{c:cc,t:Date.now()});
  }
}catch(e){}

// ---------- start (the family is open) ----------
function start(){
  if(started)return;started=true;
  iref().get().then(function(d){
    var x=d.exists?d.data():{};
    idx={p:(x.p||[]).slice(0,10),inv:(x.inv||[]).slice(0,10)};
    ready=true;
    idx.p.forEach(listenPair);
    idx.inv.forEach(watchInvite);
    resume();
    badge();
    var pre=lget("jyot_ct_pre",null);ldel("jyot_ct_pre");
    if(pre&&pre.c&&Date.now()-pre.t<30*60000)setTimeout(function(){askJoin(pre.c);},1200);
  }).catch(function(){ready=false;started=false;});
}
function stop(){
  Object.keys(pairs).forEach(function(k){pairs[k].u.forEach(function(u){try{u();}catch(e){}});});
  Object.keys(watch).forEach(function(k){try{watch[k]();}catch(e){}});
  pairs={};watch={};idx={p:[],inv:[]};started=false;ready=false;cur=null;
}
CL.ctStop=stop;
CL.afterEnter=start;

// ---------- one contact ----------
function sideOf(pid){var p=pid.split("_"),m=me();return (p[0]===m.f&&p[1]===m.s)?"a":"b";}
function listenPair(pid){
  if(pairs[pid])return;
  var side=sideOf(pid);
  var P={pid:pid,side:side,other:side==="a"?"b":"a",msgs:[],seen:0,key:null,pub:null,fp:"",theirs:"",nm:nick(pid)||T("Contact"),byMe:false,toMe:false,dead:false,
    lr:+lget("jyot_ct_lr_"+pid,0)||0,sentSeen:0,u:[],first:true,started:false};
  pairs[pid]=P;
  P.u.push(pref(pid).onSnapshot(function(d){
    if(!d.exists){pairGone(pid);return;}
    var x=d.data();P.dead=false;
    P.byMe=!!(side==="a"?x.ba:x.bb);P.toMe=!!(side==="a"?x.bb:x.ba);
    var pub=side==="a"?x.pb:x.pa,box=side==="a"?x.nb:x.na;
    if(P.key&&P.pub&&P.pub.x===pub.x&&P.pub.y===pub.y){render();return;}
    P.pub=pub;P.key=null;
    Promise.all([SEC.importPub(pub),jfp(X().V.pub,pub)]).then(function(r){
      P.fp=r[1];return SEC.pairKey(X().V.priv,r[0],"jyot/v1/ct/"+pid);
    }).then(function(k){
      P.key=k;return SEC.open(k,box,"n/"+pid+"/"+P.other).catch(function(){return null;});
    }).then(function(o){
      P.theirs=(o&&o.n)?String(o.n).slice(0,24):"";
      P.nm=nick(pid)||P.theirs||T("Contact");
      listenMsgs(P);render();
    }).catch(function(){P.dead=true;render();});
  },function(){P.dead=true;render();}));
}
function pairGone(pid){
  var P=pairs[pid];if(!P)return;
  var n=P.nm;dropLocal(pid);saveIdx().catch(function(){});
  say(n+" "+T("is not your contact any more."));
  if(cur===pid){cur=null;showList();}
  render();badge();
}
function dropLocal(pid){
  var P=pairs[pid];if(P)P.u.forEach(function(u){try{u();}catch(e){}});
  delete pairs[pid];idx.p=idx.p.filter(function(p){return p!==pid;});
  ldel("jyot_ct_nm_"+pid);ldel("jyot_ct_lr_"+pid);
}
// ---------- calls with a contact (the call code is in cloud.js; the set-up is sealed with the pair key) ----------
function ctOf(P){return {pid:P.pid,side:P.side,name:P.nm,key:P.key,cref:pref(P.pid).collection("calls")};}
function killCall(ref){return delQ(ref.collection("cands")).then(function(){return ref.delete();}).catch(function(){});}
function listenCalls(P){
  P.u.push(pref(P.pid).collection("calls").onSnapshot(function(qs){
    qs.docChanges().forEach(function(ch){
      if(ch.type==="removed")return;
      var x=ch.doc.data(),id=ch.doc.id,c=window.CM&&CM.call;
      if(c&&c.ct&&c.ct.pid===P.pid&&c.id===id){CL.onCallDoc(c,x);return;}
      if(ch.type!=="added")return;
      if(x.from===P.side){if(Date.now()-x.ts>60000)killCall(ch.doc.ref);return;}   // my own old call: tidy up
      if(x.state==="ringing"&&Date.now()-x.ts<35000&&!P.byMe&&!P.dead&&P.key)CL.ctRing(ctOf(P),id,x);
    });
  },function(){}));
}
function dial(video){
  var P=pairs[cur];if(!P)return;
  if(P.dead||!P.key){say(T("This contact is not available."));return;}
  if(P.byMe){say(T("You blocked this contact."));return;}
  if(window.CM&&CM.call){say(T("You are already on a call."));return;}
  closeCt();CL.ctCall(ctOf(P),video);
}
function listenMsgs(P){
  if(P.started)return;P.started=true;
  var F=pref(P.pid);
  listenCalls(P);
  P.u.push(F.collection("seen").doc(P.other).onSnapshot(function(d){
    if(!d.exists)return;
    SEC.open(P.key,d.data(),"s/"+P.pid+"/"+P.other).then(function(o){
      if(o&&typeof o.ts==="number"&&o.ts>P.seen){P.seen=o.ts;if(cur===P.pid)drawChat();}
    }).catch(function(){});
  },function(){}));
  P.u.push(F.collection("msgs").onSnapshot(function(qs){
    var docs=[],added=[];qs.forEach(function(d){docs.push({id:d.id,x:d.data()});});
    if(!P.first)qs.docChanges().forEach(function(ch){if(ch.type==="added")added.push(ch.doc.id);});
    P.first=false;
    Promise.all(docs.map(function(d){
      var mine=d.x.from===P.side;
      return SEC.open(P.key,d.x,aadM(P.pid,d.x.from,d.x.ts)).then(function(o){return {id:d.id,me:mine,t:String((o&&o.t)||""),ts:d.x.ts};})
        .catch(function(){return {id:d.id,me:mine,t:"🔒 This message cannot be opened.",ts:d.x.ts};});
    })).then(function(list){
      list.sort(function(a,b){return a.ts-b.ts;});P.msgs=list;
      added.forEach(function(id){var m=list.filter(function(e){return e.id===id;})[0];if(m)notifyNew(P,m);});
      if(chatOpen(P.pid)){drawChat();markRead(P);}
      render();badge();
    }).catch(function(){});
  },function(){}));
}
function notifyNew(P,m){
  if(m.me||P.byMe)return;
  var open=chatOpen(P.pid);
  if(!open)say("💬 "+P.nm+": "+m.t);
  try{SND.love();}catch(e){}
  if(!open){try{VO.say(sayName(P.nm)+" का मैसेज: "+m.t.slice(0,140),"Message from "+sayName(P.nm)+": "+m.t.slice(0,140));}catch(e){}}
  try{NT.show(P.nm,"💬 "+m.t,"ct"+P.pid);}catch(e){}
  if(navigator.vibrate){try{navigator.vibrate(150);}catch(e){}}
}
function unread(P){return P.byMe?0:P.msgs.filter(function(m){return !m.me&&m.ts>P.lr;}).length;}
function badge(){
  var n=0;Object.keys(pairs).forEach(function(k){n+=unread(pairs[k]);});
  var b=el("ctBtn");if(b)b.textContent="👥"+(n?" "+n:"");
}
function markRead(P){
  var last=0;P.msgs.forEach(function(m){if(!m.me&&m.ts>last)last=m.ts;});
  if(last>P.lr){P.lr=last;lset("jyot_ct_lr_"+P.pid,last);badge();}
  var rr=true;try{rr=rrOn();}catch(e){}
  if(rr&&last>P.sentSeen&&P.key){
    P.sentSeen=last;
    SEC.seal(P.key,{ts:last},"s/"+P.pid+"/"+P.side).then(function(b){return pref(P.pid).collection("seen").doc(P.side).set({iv:b.iv,ct:b.ct});}).catch(function(){P.sentSeen=0;});
  }
}

// ---------- the screens ----------
function ids(){
  return Object.keys(pairs).sort(function(a,b){
    var x=pairs[a].msgs,y=pairs[b].msgs,tx=x.length?x[x.length-1].ts:0,ty=y.length?y[y.length-1].ts:0;return ty-tx;
  });
}
function showList(){el("ctList").hidden=false;el("ctChat").hidden=true;render();}
function render(){
  if(!ovOn()||el("ctList").hidden)return;
  var box=el("ctRows");box.innerHTML="";
  var a=ids();
  el("ctSub").textContent=a.length+" / "+MAXC;
  el("ctHint").textContent=a.length?"":T("No contacts yet. Tap ➕ to add a person outside the family.");
  a.forEach(function(pid){
    var P=pairs[pid],u=unread(P),last=P.msgs.length?P.msgs[P.msgs.length-1]:null;
    var r=document.createElement("button");r.className="ctrow alt";
    var av=document.createElement("span");av.className="ctav";av.textContent=(P.nm||"?").trim().charAt(0).toUpperCase()||"?";r.appendChild(av);
    var mid=document.createElement("span");mid.className="ctmid";
    var nm=document.createElement("b");nm.textContent=P.nm;mid.appendChild(nm);
    var sm=document.createElement("small");sm.textContent=P.dead?T("Not available."):(P.byMe?T("Blocked"):(last?(last.me?"✓ ":"")+last.t:""));mid.appendChild(sm);r.appendChild(mid);
    if(u){var bd=document.createElement("span");bd.className="ctn";bd.textContent=String(u);r.appendChild(bd);}
    r.onclick=function(){openChat(pid);};
    box.appendChild(r);
  });
}
function openChat(pid){
  var P=pairs[pid];if(!P)return;
  cur=pid;el("ctList").hidden=true;el("ctChat").hidden=false;
  el("ctName").textContent=P.nm;
  el("ctNSub").textContent=P.dead?T("Not available."):(P.byMe?T("You blocked this contact."):"");
  drawChat();markRead(P);
}
function drawChat(){
  var P=pairs[cur];if(!P)return;
  el("ctName").textContent=P.nm;
  el("ctNSub").textContent=P.dead?T("Not available."):(P.byMe?T("You blocked this contact."):"");
  var box=el("ctMsgs");box.innerHTML="";
  if(!P.msgs.length){var e=document.createElement("div");e.className="bub th";e.textContent=T("Say hello 👋");box.appendChild(e);}
  P.msgs.forEach(function(m){
    var d=document.createElement("div");d.className="bub "+(m.me?"me":"th");d.textContent=m.t;
    var s=document.createElement("small");s.textContent=hhmm(m.ts)+(m.me?" "+(P.seen>=m.ts?"✓✓":"✓"):"");d.appendChild(s);box.appendChild(d);
  });
  box.scrollTop=box.scrollHeight;
}
function sendTxt(){
  var P=pairs[cur],inp=el("ctIn"),t=inp.value.trim();
  if(!P||!t)return;
  if(P.dead||!P.key){say(T("This contact is not available."));return;}
  inp.value="";
  if(window.phoneMsg)phoneMsg(awMine(),4);
  var ts=Date.now(),days=X().retDays(),x=X();
  SEC.seal(P.key,{t:t.slice(0,300)},aadM(P.pid,P.side,ts)).then(function(b){
    var d={from:P.side,ts:ts,iv:b.iv,ct:b.ct};
    if(days>0)d.exp=x.TS.fromMillis(ts+days*86400000);
    return pref(P.pid).collection("msgs").add(d);
  }).catch(function(){say(T("The message could not be sent."));});
  try{SND.select();}catch(e){}
}
function openCt(){
  if(!CL.on){say(T("Contacts need your family cloud. Create or join a family first."));return;}
  if(!started)start();
  if(!ready){say(T("Contacts are not ready. Check the internet, and that the new firestore.rules are published."));if(!started)return;}
  el("ctOv").classList.add("on");cur=null;showList();
}
function closeCt(){el("ctOv").classList.remove("on");cur=null;}

// ---------- add a contact: make a code ----------
function fmt(c){return c.slice(0,4)+"-"+c.slice(4);}
function makeCode(){
  if(!ready){say(T("Contacts are not ready. Check the internet, and that the new firestore.rules are published."));return;}
  if(cnt()>=MAXC){say(T("You can have up to 5 contacts."));return;}
  var x=X(),code=SEC.newInvite();
  x.db.collection("cinv").doc(code).set({fa:x.fam.id,sa:String(x.fam.me),pub:{x:x.V.pub.x,y:x.V.pub.y},expAt:x.TS.fromMillis(Date.now()+30*60000)})
    .then(function(){idx.inv.push(code);return saveIdx();})
    .then(function(){watchInvite(code);showCode(code);})
    .catch(function(){say(T("Could not make a code."));});
}
function link(code){return location.origin+location.pathname+"?contact="+code;}
function showCode(code){
  var x=X(),big=x.mk("div","ctcode",fmt(code));
  var text=T("Jyot: add me as a contact. Open this in Chrome:")+" "+link(code);
  x.modal(T("Your contact code"),[T("Give this code or link to the person. It works once, for 30 minutes. You must accept their request."),big,x.mk("p",null,link(code))],
    [[T("Share"),function(){
      if(navigator.share){try{navigator.share({title:"Jyot",text:T("Jyot: add me as a contact. Open this in Chrome:"),url:link(code)}).catch(function(){});return;}catch(e){}}
      x.copyText(text);
    }],[T("Copy code"),function(){x.copyText(fmt(code));}],[T("Close"),null,true]]);
}
function watchInvite(code){
  if(watch[code])return;
  var x=X(),handled=false;
  watch[code]=x.db.collection("cinv").doc(code).onSnapshot(function(d){
    if(!d.exists){dropInvite(code);return;}
    var v=d.data();
    if(v.expAt&&v.expAt.toMillis()<Date.now()){x.db.collection("cinv").doc(code).delete().catch(function(){});dropInvite(code);return;}
    if(v.req&&!handled){handled=true;handleRequest(code,v.req);}
  },function(){dropInvite(code);});
}
function dropInvite(code){
  if(watch[code]){try{watch[code]();}catch(e){}delete watch[code];}
  if(idx.inv.indexOf(code)>=0){idx.inv=idx.inv.filter(function(c){return c!==code;});saveIdx().catch(function(){});}
}
function handleRequest(code,req){
  var m=me(),x=X(),pid=m.f+"_"+m.s+"_"+req.f+"_"+req.s+"_"+code,K,fp;
  var again=Object.keys(pairs).some(function(k){var a=k.split("_"),b=pid.split("_");return a[0]+a[1]+a[2]+a[3]===b[0]+b[1]+b[2]+b[3]||(a[0]+a[1]===b[2]+b[3]&&a[2]+a[3]===b[0]+b[1]);});
  if(again){say(T("That person is already your contact."));declineReq(code);return;}
  SEC.importPub(req.pub).then(function(pk){return Promise.all([SEC.pairKey(x.V.priv,pk,"jyot/v1/ct/"+pid),jfp(x.V.pub,req.pub)]);}).then(function(r){
    K=r[0];fp=r[1];return SEC.open(K,req.nm,"n/"+pid+"/b");
  }).then(function(o){
    var name=String((o&&o.n)||"").slice(0,24)||T("Contact");
    x.modal(T("New contact request"),[x.mk("p",null,name),T("wants to be your contact. They can send you messages, nothing else. They will not see your family."),T("Safety code (compare it with them):"),x.mk("p",null,fp)],
      [[T("Accept"),function(){acceptReq(code,pid,req,K);}],[T("Decline"),function(){declineReq(code);},true]]);
  }).catch(function(){declineReq(code);});
}
function declineReq(code){X().db.collection("cinv").doc(code).delete().catch(function(){});dropInvite(code);}
function acceptReq(code,pid,req,K){
  var x=X();
  SEC.seal(K,{n:String(members[x.fam.me].n).slice(0,24)},"n/"+pid+"/a").then(function(na){
    return pref(pid).set({pa:{x:x.V.pub.x,y:x.V.pub.y},pb:{x:req.pub.x,y:req.pub.y},na:na,nb:req.nm,ba:false,bb:false,ts:Date.now()});
  }).then(function(){
    idx.p.push(pid);
    return x.db.collection("cinv").doc(code).delete().catch(function(){});
  }).then(function(){dropInvite(code);return saveIdx();}).then(function(){listenPair(pid);say("✅ "+T("Contact added."));badge();render();})
  .catch(function(){say(T("Could not add the contact."));});
}

// ---------- add a contact: I have a code ----------
function askCode(pre){
  var x=X(),i=x.inp(T("Code, for example ABCD-EFGH"),12);if(pre)i.value=pre;
  x.modal(T("Add with a code"),[T("Type the code the person gave you."),i],
    [[T("Next"),function(){askJoin(i.value);}],[T("Cancel"),null,true]]);
}
function askJoin(raw){
  var code=String(raw||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
  if(code.length!==8){say(T("That code is not right."));return;}
  if(!ready){say(T("Contacts are not ready. Check the internet, and that the new firestore.rules are published."));return;}
  if(cnt()>=MAXC){say(T("You can have up to 5 contacts."));return;}
  var x=X(),m=me();
  x.db.collection("cinv").doc(code).get().then(function(d){
    if(!d.exists||(d.data().expAt&&d.data().expAt.toMillis()<Date.now())||d.data().req){say(T("This code is wrong, used or expired."));return;}
    var inv=d.data();
    if(inv.fa===m.f&&inv.sa===m.s){say(T("That is your own code."));return;}
    var pid=inv.fa+"_"+inv.sa+"_"+m.f+"_"+m.s+"_"+code;
    var again=Object.keys(pairs).some(function(k){var a=k.split("_");return (a[0]===inv.fa&&a[1]===inv.sa&&a[2]===m.f&&a[3]===m.s)||(a[2]===inv.fa&&a[3]===inv.sa&&a[0]===m.f&&a[1]===m.s);});
    if(again){say(T("That person is already your contact."));return;}
    return Promise.all([SEC.importPub(inv.pub),jfp(x.V.pub,inv.pub)]).then(function(r){
      return SEC.pairKey(x.V.priv,r[0],"jyot/v1/ct/"+pid).then(function(K){
        x.modal(T("Connect with this person?"),[T("Safety code (compare it with them):"),x.mk("p",null,r[1]),T("They must accept before you are connected.")],
          [[T("Connect"),function(){sendReq(code,pid,K);}],[T("Cancel"),null,true]]);
      });
    });
  }).catch(function(){say(T("Could not check the code."));});
}
function sendReq(code,pid,K){
  var x=X();
  SEC.seal(K,{n:String(members[x.fam.me].n).slice(0,24)},"n/"+pid+"/b").then(function(nm){
    return x.db.collection("cinv").doc(code).update({req:{f:x.fam.id,s:String(x.fam.me),pub:{x:x.V.pub.x,y:x.V.pub.y},nm:nm}});
  }).then(function(){
    pend=pend.filter(function(p){return p.pid!==pid;});pend.push({pid:pid,code:code,t:Date.now()});lset("jyot_ct_pend",pend);
    say(T("Request sent. Waiting for them to accept."));waitAccept(pid,code);
  }).catch(function(){say(T("Could not send the request. The code may be used or expired."));});
}
function waitAccept(pid,code){
  var x=X(),un=null,done=false;
  function end(ok){
    if(done)return;done=true;if(un){try{un();}catch(e){}}
    pend=pend.filter(function(p){return p.pid!==pid;});lset("jyot_ct_pend",pend);
    if(!ok){say(T("The contact request was not accepted."));return;}
    if(idx.p.indexOf(pid)<0)idx.p.push(pid);
    saveIdx().then(function(){listenPair(pid);say("✅ "+T("Contact added."));badge();render();}).catch(function(){});
  }
  un=x.db.collection("cinv").doc(code).onSnapshot(function(d){
    if(d.exists)return;                      // still waiting
    pref(pid).get().then(function(p){end(p.exists);}).catch(function(){end(false);});
  },function(){end(false);});
}
function resume(){
  pend=lget("jyot_ct_pend",[]);if(!Array.isArray(pend))pend=[];
  pend=pend.filter(function(p){return p&&p.pid&&p.code&&Date.now()-p.t<35*60000;});lset("jyot_ct_pend",pend);
  pend.forEach(function(p){if(idx.p.indexOf(p.pid)<0)waitAccept(p.pid,p.code);});
}

// ---------- one contact: rename, block, remove ----------
function info(){
  var P=pairs[cur];if(!P)return;
  var x=X();
  x.modal(P.nm,[T("Safety code (compare it with them):"),x.mk("p",null,P.fp||"…"),P.byMe?T("You blocked this contact. They cannot send you messages."):T("You can message this contact.")],
    [[T("Rename"),function(){rename(P);}],[P.byMe?T("Unblock"):T("Block"),function(){block(P,!P.byMe);}],[T("Remove contact"),function(){removeAsk(P);},true],[T("Close"),null,true]]);
}
function rename(P){
  var x=X(),i=x.inp(T("Name"),24);i.value=P.nm;
  x.modal(T("Rename"),[T("Only you see this name."),i],[[T("Save"),function(){
    var n=i.value.replace(/\s+/g," ").trim().slice(0,24);
    if(n)lset("jyot_ct_nm_"+P.pid,n);else ldel("jyot_ct_nm_"+P.pid);
    P.nm=n||P.theirs||T("Contact");drawChat();render();
  }],[T("Cancel"),null,true]]);
}
function block(P,on){
  var d={};d[P.side==="a"?"ba":"bb"]=!!on;
  pref(P.pid).update(d).then(function(){say(on?T("Blocked."):T("Unblocked."));}).catch(function(){say(T("Could not change this."));});
}
function removeAsk(P){
  var x=X();
  x.modal(T("Remove this contact?"),[T("The chat is deleted for both of you. It cannot be undone.")],
    [[T("Remove contact"),function(){removePair(P.pid,true);}],[T("Cancel"),null,true]]);
}
function delQ(q){
  return q.get().then(function(qs){
    var b=X().db.batch(),n=0;qs.forEach(function(d){b.delete(d.ref);n++;});
    return n?b.commit():null;
  });
}
function delCalls(F){
  return F.collection("calls").get().then(function(qs){
    var p=Promise.resolve();qs.forEach(function(d){p=p.then(function(){return killCall(d.ref);});});return p;
  });
}
function removePair(pid,say1){
  var F=pref(pid);
  return delCalls(F).then(function(){return delQ(F.collection("msgs"));}).then(function(){return delQ(F.collection("seen"));}).then(function(){return F.delete();}).then(function(){
    if(pairs[pid]){dropLocal(pid);}
    saveIdx().catch(function(){});
    if(cur===pid){cur=null;showList();}
    render();badge();if(say1)say(T("Contact removed."));
  }).catch(function(){if(say1)say(T("Could not remove the contact."));});
}
CL.beforeDelete=function(){   // leaving the family: take every contact chat and code off the server first
  if(!started||!CL.on)return Promise.resolve();
  var p=Promise.resolve(),x=X();
  Object.keys(pairs).forEach(function(pid){p=p.then(function(){return removePair(pid,false);}).catch(function(){});});
  idx.inv.slice().forEach(function(c){p=p.then(function(){return x.db.collection("cinv").doc(c).delete().catch(function(){});});});
  return p.then(function(){return iref().delete().catch(function(){});});
};

// ---------- wiring ----------
function menu(){
  var x=X();
  x.modal(T("Add a contact"),[T("A contact can send you messages. They do not see your family or your house.")],
    [[T("Make a code"),makeCode],[T("I have a code"),function(){askCode("");}],[T("Close"),null,true]]);
}
el("ctBtn").onclick=openCt;
el("ctBack").onclick=closeCt;
el("ctAdd").onclick=menu;
el("ctCBack").onclick=function(){cur=null;showList();};
el("ctInfo").onclick=info;
el("ctSend").onclick=sendTxt;
el("ctCall").onclick=function(){dial(false);};
el("ctVid").onclick=function(){dial(true);};
el("ctIn").addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();sendTxt();}});
if(CL.on)start();
})();
