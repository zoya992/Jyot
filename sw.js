// sw.js: notifications (messages and calls), and a saved copy of the app so it opens fast on a slow network (2G) and offline.
var CACHE="jyot-shell-5";
var FILES=["./","index.html","style.css","script.js","cloud.js","secure.js","i18n.js","firebase-config.js","turn-config.js","manifest.webmanifest","icon-192.png"];
var LIBS=[
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js",
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js",
  "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js",
  "https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js"
];
var HOSTS=["www.gstatic.com","cdnjs.cloudflare.com","cdn.jsdelivr.net"];
function noop(){}
function fetchLib(u,ms){   // a real (not opaque) copy; these hosts allow it. A stuck download gives up, so saving never hangs.
  var o={mode:"cors",credentials:"omit"};
  if(self.AbortController){var ac=new AbortController();o.signal=ac.signal;setTimeout(function(){ac.abort();},ms||60000);}
  return fetch(u,o);
}
self.addEventListener("install",function(e){   // save everything once, while the network is good
  e.waitUntil(caches.open(CACHE).then(function(c){
    var jobs=FILES.map(function(u){return fetch(u,{cache:"reload"}).then(function(r){if(r&&r.ok)return c.put(u,r);}).catch(noop);});   // "reload": never a stale copy from the browser's own cache
    LIBS.forEach(function(u){jobs.push(fetchLib(u,20000).then(function(r){if(r&&r.ok)return c.put(u,r);}).catch(noop));});
    return Promise.all(jobs);
  }).then(function(){return self.skipWaiting();}));
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));
});
var OPT={ignoreSearch:true,ignoreVary:true},slowUntil=0;
self.addEventListener("fetch",function(e){
  var r=e.request;
  if(r.method!=="GET")return;
  var u=new URL(r.url);
  if(u.origin!==self.location.origin){
    if(HOSTS.indexOf(u.hostname)<0)return;   // libraries: the saved copy first, they never change (the version is in the address)
    e.respondWith(caches.match(r.url,OPT).then(function(m){
      if(m)return m;
      return fetchLib(r.url).then(function(res){
        if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r.url,cp);}).catch(noop);}
        return res;
      }).catch(function(){return fetch(r);});
    }));
    return;
  }
  // the app's own files: the network if it answers within 2.5 seconds (so updates arrive), else the saved copy
  var net=fetch(r.mode==="navigate"?r.url:r,{cache:"no-cache"}).then(function(res){   // no-cache: ask the server every time, so an update is never held back by the browser cache
    if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp);}).catch(noop);}
    return res;
  });
  e.waitUntil(net.catch(noop));   // let the update finish in the background
  e.respondWith(caches.match(r,OPT).then(function(m){
    if(!m)return net;
    if(Date.now()<slowUntil)return m;   // the network was slow a moment ago: do not make every file wait again
    var won=false;net.then(function(){won=true;},noop);
    return Promise.race([net,new Promise(function(res){setTimeout(function(){if(!won)slowUntil=Date.now()+60000;res(m);},2500);})]).catch(function(){return m;});
  }).then(function(res){return res||Response.error();}));
});
self.addEventListener("notificationclick",function(e){
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(list){
    for(var i=0;i<list.length;i++){if("focus" in list[i])return list[i].focus();}
    if(self.clients.openWindow)return self.clients.openWindow("./");
  }));
});
