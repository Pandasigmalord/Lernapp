import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const files = readdirSync("dist", { recursive: true, withFileTypes: true })
  .filter((x) => x.isFile() && x.name !== "sw.js")
  .map((x) => x.parentPath + "/" + x.name)
  .sort();
const hash = createHash("sha256");
for (const f of files) hash.update(f).update(readFileSync(f));
const urls = files.map((f) => f.replace(/^dist\//, "./"));
writeFileSync(
  "dist/sw.js",
  `
const prefix='lernapp:'+self.registration.scope
const cacheName=prefix+'${hash.digest("hex").slice(0, 16)}'
const paths=${JSON.stringify(urls)}.map(path=>new URL(path,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(c=>c.addAll(paths.map(x=>new Request(x,{cache:'reload'}))))))
// A new worker waits until old tabs have closed. Their chunks stay available.
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const r=e.request
 if(r.method!=='GET'||r.headers.has('authorization'))return
 const url=new URL(r.url);url.hash='';if(url.search)return;const target=url.href===self.registration.scope?new URL('index.html',url).href:url.href
 if(!paths.includes(target))return
 e.respondWith(caches.open(cacheName).then(async c=>await c.match(target)||fetch(r)))
})
`,
);
