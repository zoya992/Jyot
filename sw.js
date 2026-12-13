// sw.js: lets Jyot show notifications (messages and calls), opens the app when one is tapped,
// and keeps a copy of the app files so it can open again when the network is off.
var CACHE="jyot-shell-1";
self.addEventListener("install",function(){self.skipWaiting();});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));
});
self.addEventListener("fetch",function(e){   // the network first, so updates always arrive; the copy is only for when it fails
  var r=e.request;
  if(r.method!=="GET")return;
  var u=new URL(r.url);
  if(u.origin!==self.location.origin)return;
  e.respondWith(fetch(r).then(function(res){
    if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp);}).catch(function(){});}
    return res;
  }).catch(function(){
    return caches.match(r).then(function(m){return m||caches.match("./");}).then(function(m){return m||Response.error();});
  }));
});
self.addEventListener("notificationclick",function(e){
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(list){
    for(var i=0;i<list.length;i++){if("focus" in list[i])return list[i].focus();}
    if(self.clients.openWindow)return self.clients.openWindow("./");
  }));
});
