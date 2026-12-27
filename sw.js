/* WA-PWA · service worker generado por build-pwa.js. No editar a mano:
 * cualquier cambio de contenido cambia la versión y, con ella, el nombre de la caché. */
'use strict';
const WA = { scopeId: "the-odyssey", version: "bea3a36b579c", assets: [
  {
    "path": "icons/apple-touch-icon-180.png",
    "size": 30472,
    "sha256": "95126a5e547cba54d7b32b56db35d98fdada9834908d683eb63fed324a278d02"
  },
  {
    "path": "icons/icon-192.png",
    "size": 33725,
    "sha256": "c1b76c4a4ff7bbab4139c7aa9c9e63a0db7fa3d59b4b47f42d00e429c7fbdebb"
  },
  {
    "path": "icons/icon-512.png",
    "size": 163344,
    "sha256": "f5e933e8f9e876817cd43f2790f84424ada6e2d4aff8ec57101866b2fb34c8b4"
  },
  {
    "path": "icons/icon-maskable-512.png",
    "size": 163344,
    "sha256": "f5e933e8f9e876817cd43f2790f84424ada6e2d4aff8ec57101866b2fb34c8b4"
  },
  {
    "path": "index.html",
    "size": 766349,
    "sha256": "9b4d6bec814b456d02f896bbbb48d1cfbb1268fd43d062bdb166bf3c5c15620c"
  },
  {
    "path": "manifest.webmanifest",
    "size": 698,
    "sha256": "4c255d6b191dc1f8cebfc7944de2d511a6a033be2efbf36dd14fde56b4b6b4e9"
  },
  {
    "path": "scene0.png",
    "size": 2703435,
    "sha256": "d00f9218392919edee550f1d60c139b93fe9232beafc4d6268f7b537410a66ec"
  },
  {
    "path": "scene1.webp",
    "size": 659296,
    "sha256": "88da672a4e7cdaf3ee3b67aebe00704bce8d371e32edde3094e6d88480b88761"
  },
  {
    "path": "scene2.webp",
    "size": 384572,
    "sha256": "3e1f32e261f177ff77293d235ebdcac9f03c47d44c04fa589e178e69796e2226"
  },
  {
    "path": "scene3.webp",
    "size": 438746,
    "sha256": "0ec7272996e6a768498d600385e084b0ebda22341c36b565ba3ae7ce9c23f095"
  },
  {
    "path": "scene4.webp",
    "size": 515202,
    "sha256": "f34603551fc09cd983ad2601476c169ec2c86d62f61559b84861d8deb952c629"
  },
  {
    "path": "scene5.webp",
    "size": 335210,
    "sha256": "2878c1eaa4a04c0da77f10f503c8930f54ccee5144dff2a3765e7c45c940265a"
  },
  {
    "path": "scene6.webp",
    "size": 548230,
    "sha256": "352f1ac237d2e0d108f20c5bd7c8059c1cd9e4cf86cb2b78d9e40e6e237f6a10"
  }
] };
const PREFIX = 'wa-pwa:' + WA.scopeId + ':';
const CACHE = PREFIX + WA.version;
const MARKER = '__wa-complete__';
const scopeUrl = self.registration.scope;
const abs = (p) => new URL(p, scopeUrl).href;
const INDEX = abs('index.html');

async function sha256Hex(buf) {
  const d = await crypto.subtle.digest('SHA-256', buf);
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, '0')).join('');
}

// Instalación todo-o-nada: cada archivo se verifica (tamaño y SHA-256) y la caché
// solo se considera válida cuando existe la marca final.
async function assetResponse(file,cache){
 return fetch(new Request(abs(file.path),{cache,redirect:'error',credentials:'same-origin'}))
}
async function precache() {
  const cache = await caches.open(CACHE);
  try {
    await cache.delete(abs(MARKER));
    for (const a of WA.assets) {
      const res = await assetResponse(a,'reload');
      if (!res.ok) throw new Error('HTTP ' + res.status + ' en ' + a.path);
      const buf = await res.clone().arrayBuffer();
      if (buf.byteLength !== a.size) throw new Error('Tamaño distinto en ' + a.path);
      if ((await sha256Hex(buf)) !== a.sha256) throw new Error('Hash distinto en ' + a.path);
      const root = a.path === 'index.html' ? res.clone() : null;
      await cache.put(abs(a.path), res);
      if (root) await cache.put(scopeUrl, root);
    }
    await cache.put(abs(MARKER), new Response(WA.version));
  } catch (err) {
    await caches.delete(CACHE);
    throw err;
  }
}

self.addEventListener('install', (e) => {
  // Sin skipWaiting aquí: la versión nueva espera hasta que el usuario la aplique
  // o hasta que se cierren todas las pestañas/ventanas de la app.
  e.waitUntil(precache());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    if (!(await cache.match(abs(MARKER)))) {
      try { await precache(); } catch (_) { return; } // incompleta: se conservan las anteriores
    }
    for (const n of await caches.keys()) {
      if (n.startsWith(PREFIX) && n !== CACHE) await caches.delete(n);
    }
    await self.clients.claim();
  })());
});

async function validAsset(res,asset){
 if(!res||!res.ok)return false;
 try{
  const bytes=await res.clone().arrayBuffer();
  return bytes.byteLength===asset.size && (await sha256Hex(bytes))===asset.sha256;
 }catch(_){return false;}
}
async function inspectFiles(repair){
 const cache=await caches.open(CACHE);
 let missing=0,restored=0;
 for(const file of WA.assets){
  const path=abs(file.path);
  const targets=file.path==='index.html'?[path,scopeUrl]:[path];
  let good=null;
  const bad=[];
  for(const url of targets){
   const stored=await cache.match(url);
   if(await validAsset(stored,file))good=stored;
   else bad.push(url);
  }
  if(!bad.length)continue;
  if(repair){
   try{
    if(!good){
     const fresh=await assetResponse(file,'no-store');
     if(await validAsset(fresh,file))good=fresh;
    }
    if(good)for(const url of bad){
     await cache.put(url,good.clone());
     if(await validAsset(await cache.match(url),file))restored++;
    }
   }catch(_){}
  }
  missing+=bad.length;
 }
 missing-=restored;
 const stamp=await cache.match(abs(MARKER));
 if(!stamp||await stamp.text()!==WA.version){
  if(repair&&!missing){await cache.put(abs(MARKER),new Response(WA.version));restored++;}
  else missing++;
 }
 return {type:'WA_CHECKED',version:WA.version,missing,restored};
}

self.addEventListener('message', (e) => {
  const d = e.data || {};
  if(d.type==='WA_SOURCE' && e.ports[0]){e.ports[0].postMessage('f808bab8ce089a8178180184aae25bce5c34b10d705ca49d96e209b3900cf65a');return;}
  if(d.type==='WA_CHECK' && e.ports && e.ports[0]){
    const port=e.ports[0];
    e.waitUntil(inspectFiles(d.repair===true).then(r=>port.postMessage(r)).catch(()=>port.postMessage({type:'WA_ERROR'})));
    return;
  }
  if (d.type === 'SKIP_WAITING') self.skipWaiting();
  else if (d.type === 'GET_VERSION' && e.source) {
    e.source.postMessage({ type: 'WA_VERSION', version: WA.version, cache: CACHE });
  }
});

async function lookup(key) {
  let r = await caches.match(key, { cacheName: CACHE, ignoreSearch: true });
  if(!r && key===INDEX)r=await caches.match(scopeUrl,{cacheName:CACHE,ignoreSearch:true});
  if (r) return r;
  for (const n of await caches.keys()) {
    if (n.startsWith(PREFIX) && n !== CACHE) {
      r = await (await caches.open(n)).match(key, { ignoreSearch: true });
      if (r) return r;
    }
  }
  return null;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(scopeUrl)) return;
  // Solo la raíz del scope (con o sin index.html) se sirve como documento de la app. Otras rutas bajo el
  // mismo scope (p. ej. otra app en una subcarpeta hija) pasan a la red y no se secuestran.
  const isDoc = req.mode === 'navigate' && (url.pathname === new URL(scopeUrl).pathname || url.pathname === new URL(scopeUrl).pathname + 'index.html');
  if (!isDoc && !WA.assets.some(a=>abs(a.path)===url.href)) return;
  e.respondWith((async () => {
    if (isDoc) {
      try { return await fetch(req); } catch (_) { /* offline fallback */ }
    }
    const hit = await lookup(isDoc ? INDEX : url.href);
    return hit || fetch(req);
  })());
});
