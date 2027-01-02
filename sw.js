const C="catatanku-v10",F=["./","index.html","parse.js","budget.js","kelola.js","utang.js","akhir.js","v7.js","tabung.js","manifest.json","icon-192.png","icon-512.png"];
self.oninstall=e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:"reload"})))).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("catatanku-")&&x!==C).map(x=>caches.delete(x)))));
self.onfetch=e=>e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
