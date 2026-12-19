// Night companion: a calm sleep screen, a soft looping sound (breathing, heartbeat or a quiet room) and a silent "Good night" for the family.
(function(){
  "use strict";
  var KEY="jyot_night",SNDS=["breath","beat","quiet"],STOPS=[30,60,0];
  var st={snd:"breath",vol:0.3,stop:60,wl:false};
  try{var o=JSON.parse(localStorage.getItem(KEY)||"{}");
    if(SNDS.indexOf(o.snd)>=0)st.snd=o.snd;
    if(typeof o.vol==="number")st.vol=Math.max(0,Math.min(1,o.vol));
    if(STOPS.indexOf(o.stop)>=0)st.stop=o.stop;
    st.wl=!!o.wl;}catch(e){}
  function save(){try{localStorage.setItem(KEY,JSON.stringify(st));}catch(e){}}
  function $(id){return document.getElementById(id);}
  function T(s){return window.TX?TX(s):s;}

  // ---- the sounds: made here as small looping WAV files, so they also play with the screen off like music does ----
  var RATE=16000,urls={};
  function wavBlob(a){
    var n=a.length,b=new ArrayBuffer(44+n*2),v=new DataView(b);
    function s(p,t){for(var i=0;i<t.length;i++)v.setUint8(p+i,t.charCodeAt(i));}
    s(0,"RIFF");v.setUint32(4,36+n*2,true);s(8,"WAVE");s(12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
    v.setUint32(24,RATE,true);v.setUint32(28,RATE*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);s(36,"data");v.setUint32(40,n*2,true);
    for(var i=0;i<n;i++){var x=Math.max(-1,Math.min(1,a[i]));v.setInt16(44+i*2,Math.round(x*32767),true);}
    return new Blob([b],{type:"audio/wav"});
  }
  function genBreath(){   // 4 slow breaths of 5 seconds: 2 s in, 3 s out, soft airy noise
    var cyc=5*RATE,n=cyc*4,a=new Float32Array(n),y=0,y2=0,pk=0,i;
    for(i=0;i<n;i++){
      var t=(i%cyc)/RATE,e=t<2?Math.pow(Math.sin(Math.PI/2*t/2),2):Math.pow(Math.cos(Math.PI/2*(t-2)/3),2);
      var k=t<2?0.16:0.1;   // a little brighter on the way in
      var w=Math.random()*2-1;y+=k*(w-y);y2+=0.2*(y-y2);
      a[i]=y2*e;pk=Math.max(pk,Math.abs(a[i]));
    }
    for(i=0;i<n;i++)a[i]=a[i]/(pk||1)*0.8;
    return a;
  }
  function genBeat(){   // "lub-dub" once a second, 8 seconds
    var n=8*RATE,a=new Float32Array(n),i;
    function thump(t0,f,amp){var s0=Math.round(t0*RATE),len=Math.round(0.3*RATE);
      for(var j=0;j<len&&s0+j<n;j++){var t=j/RATE;a[s0+j]+=Math.sin(2*Math.PI*f*t)*Math.exp(-t/0.07)*(1-Math.exp(-t/0.006))*amp;}}
    for(i=0;i<8;i++){thump(i,58,0.9);thump(i+0.3,48,0.6);}
    return a;
  }
  function genQuiet(){   // a very soft, deep room tone, 10 seconds
    var n=10*RATE,a=new Float32Array(n),y=0,pk=0,i;
    for(i=0;i<n;i++){y=(y+0.03*(Math.random()*2-1))/1.02;a[i]=y;pk=Math.max(pk,Math.abs(y));}
    var f=Math.round(0.08*RATE);
    for(i=0;i<n;i++){var g=i<f?i/f:(n-i<f?(n-i)/f:1);a[i]=a[i]/(pk||1)*0.5*g;}
    return a;
  }
  function urlFor(k){
    if(urls[k])return urls[k];
    var a=k==="beat"?genBeat():k==="quiet"?genQuiet():genBreath();
    urls[k]=URL.createObjectURL(wavBlob(a));return urls[k];
  }

  var au=null,stopT=null,sndOn=true,on=false,wake=null,clockT=null,pollT=null,msgT=null,prevT=null,last={};
  function stopSound(){
    if(stopT){clearTimeout(stopT);stopT=null;}
    if(au){try{au.pause();au.removeAttribute("src");au.load();}catch(e){}au=null;}
  }
  function startSound(){
    stopSound();if(!sndOn)return;
    try{
      au=new Audio();au.loop=true;au.src=urlFor(st.snd);au.volume=st.vol;
      var pr=au.play();if(pr&&pr.catch)pr.catch(function(){sndOn=false;syncSnd();say(T("The sound could not start. Tap the speaker button."));});
      if("mediaSession" in navigator&&window.MediaMetadata){
        navigator.mediaSession.metadata=new MediaMetadata({title:T("Night companion"),artist:"Jyot"});
        navigator.mediaSession.setActionHandler("pause",function(){sndOn=false;stopSound();syncSnd();});
      }
    }catch(e){}
    if(on&&st.stop>0)stopT=setTimeout(function(){sndOn=false;stopSound();syncSnd();},st.stop*60000);
  }
  function syncSnd(){var b=$("slSnd");if(b)b.textContent=sndOn?"🔊":"🔈";}

  // ---- screen wake lock (optional) ----
  function lockScreen(){
    if(!st.wl||!navigator.wakeLock)return;
    try{navigator.wakeLock.request("screen").then(function(l){wake=l;if(l.addEventListener)l.addEventListener("release",function(){wake=null;});}).catch(function(){});}catch(e){}
  }
  function unlockScreen(){try{if(wake)wake.release();}catch(e){}wake=null;}
  document.addEventListener("visibilitychange",function(){if(on&&!document.hidden&&!wake)lockScreen();});

  // ---- the setup sheet ----
  function paint(){
    [].forEach.call($("nSnd").children,function(b){b.className=(b.getAttribute("data-s")===st.snd)?"":"alt";});
    [].forEach.call($("nStop").children,function(b){b.className=(+b.getAttribute("data-m")===st.stop)?"":"alt";});
    $("nWl").className=st.wl?"":"alt";$("nWl").textContent=(st.wl?"✓ ":"")+T("Keep the screen on");
    $("nVol").value=String(Math.round(st.vol*100));
  }
  function openSetup(){paint();$("nightBox").hidden=false;}
  function closeSetup(){$("nightBox").hidden=true;if(!on)stopSound();}
  function preview(){
    if(on)return;
    var keep=sndOn;sndOn=true;startSound();sndOn=keep;
    if(prevT)clearTimeout(prevT);prevT=setTimeout(function(){if(!on)stopSound();},4000);
  }

  // ---- the sleep screen ----
  function me(){return window.awMine?awMine():0;}
  function names(){
    var box=$("slNames");box.textContent="";
    for(var j=0;j<4;j++){
      if(j===me()||members[j].empty)continue;
      var b=document.createElement("button");b.className="slbtn";b.setAttribute("data-j",String(j));
      b.textContent=members[j].n+" "+(ub[j]===0?"😴":"💡");
      b.onclick=(function(jj){return function(){goodnight(jj);};})(j);
      box.appendChild(b);
    }
  }
  function clock(){
    var c=$("slClock");if(!c)return;
    try{c.textContent=new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});}catch(e){}
  }
  function flash(t){
    var m=$("slMsg");if(!m)return;m.textContent=t;m.className="slmsg on";
    if(msgT)clearTimeout(msgT);msgT=setTimeout(function(){m.className="slmsg";},7000);
    var orb=$("slOrb");if(orb){orb.classList.remove("pulse");void orb.offsetWidth;orb.classList.add("pulse");}
  }
  function start(){
    closeSetup();on=true;sndOn=st.vol>0;
    names();clock();$("sleepScr").hidden=false;
    $("slMsg").className="slmsg";$("slMsg").textContent="";
    syncSnd();startSound();lockScreen();
    clockT=setInterval(function(){clock();names();},20000);
    pollT=setInterval(function(){if(window.CM&&CM.call)exit();},1000);   // a call ends the sleep screen
  }
  function exit(){
    on=false;$("sleepScr").hidden=true;stopSound();unlockScreen();
    if(clockT){clearInterval(clockT);clockT=null;}if(pollT){clearInterval(pollT);pollT=null;}
  }
  function goodnight(j){
    var now=Date.now();
    if(now-(last[j]||0)<8000){flash(T("Already said good night."));return;}
    last[j]=now;
    var label="🌙 "+T("Good night")+", "+members[j].n;
    if(window.CL&&CL.on){CL.send(j,T("Good night")+" 🌙",true);flash(label);}
    else flash(label+" · "+T("Demo: nobody receives it."));
  }
  // somebody else said good night (called from the cloud part): no sound, no vibration
  window.nightIn=function(j){
    var t="🌙 "+members[j].n+": "+T("Good night");
    if(on)flash(t);else say(t);
    try{bubble(chs[j],"🌙",4);}catch(e){}
  };

  function init(){
    var nb=$("nightBtn");if(!nb||!$("nightBox")||!$("sleepScr"))return;
    nb.onclick=function(){if($("nightBox").hidden)openSetup();else closeSetup();};
    $("nClose").onclick=closeSetup;
    $("nGo").onclick=start;
    [].forEach.call($("nSnd").children,function(b){b.onclick=function(){st.snd=b.getAttribute("data-s");save();paint();preview();};});
    [].forEach.call($("nStop").children,function(b){b.onclick=function(){st.stop=+b.getAttribute("data-m");save();paint();};});
    $("nWl").onclick=function(){st.wl=!st.wl;save();paint();};
    $("nVol").oninput=function(){st.vol=(+this.value)/100;save();if(au)au.volume=st.vol;};
    $("nVol").onchange=function(){preview();};
    $("slWake").onclick=exit;
    $("slSnd").onclick=function(){sndOn=!sndOn;if(sndOn)startSound();else stopSound();syncSnd();};
    document.addEventListener("pointerdown",function(e){
      var b=$("nightBox");if(!b||b.hidden)return;
      if(b.contains(e.target)||e.target===nb)return;
      closeSetup();
    },true);
  }
  init();
})();
