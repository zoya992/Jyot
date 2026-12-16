// sw.js: notifications (message and call alerts). It does not touch any download: a saved copy of the app once got stuck on a phone,
// so the app is always loaded straight from the server. Any copies saved by older versions are removed here.
self.addEventListener("install",function(){self.skipWaiting();});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k);}));}).catch(function(){}).then(function(){return self.clients.claim();}));
});
self.addEventListener("notificationclick",function(e){
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(function(list){
    for(var i=0;i<list.length;i++){if("focus" in list[i])return list[i].focus();}
    if(self.clients.openWindow)return self.clients.openWindow("./");
  }));
});
