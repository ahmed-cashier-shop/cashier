const C='cashier-v47',F=['./','index.html','staff.html','manifest.webmanifest','staff.webmanifest','icon-192.png','icon-512.png','update.html'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>/^cashier-v\d+$/.test(k)&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const x=r.clone();caches.open(C).then(c=>c.put(e.request,x));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
/* إشعار الأصناف الناقصة */
function lowIdbGet(){return new Promise(function(res){try{var r=indexedDB.open("cashier_media",1);
 r.onsuccess=function(){var db=r.result;try{var t=db.transaction("blob","readonly");var q=t.objectStore("blob").get("lowSummary");
  q.onsuccess=function(){res(q.result||null)};q.onerror=function(){res(null)}}catch(e){res(null)}};r.onerror=function(){res(null)}}catch(e){res(null)}})}
function lowNotify(){return lowIdbGet().then(function(d){
 if(!d||!d.total)return;
 var body=d.names||("عدد "+d.total+" صنف");
 return self.registration.showNotification("⚠️ أصناف محتاجة تنزيل كمية ("+d.total+")",{body:body,tag:"cashier-low",icon:"icon-192.png",badge:"icon-192.png",data:{low:1}})})}
self.addEventListener('periodicsync',function(e){if(e.tag==='cashier-low')e.waitUntil(lowNotify())});
self.addEventListener('notificationclick',function(e){e.notification.close();
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){
  for(var i=0;i<cs.length;i++){var c=cs[i];if(c.url.indexOf('/cashier')>-1){try{c.postMessage({low:1})}catch(x){}return c.focus()}}
  return self.clients.openWindow('./index.html?low=1')}))});

self.addEventListener('message',function(e){if(e.data&&e.data.type==='skip_waiting'){try{self.skipWaiting()}catch(x){}}});
