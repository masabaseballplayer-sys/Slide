// 更新するときは、下の V と index.html の app-version を同じ番号に上げる
// FIXED は一度入れたら使い回すので、中身を変えるときはファイル名も変える
const V='slides-10';
const FIXED=['pdf.min.js','pdf.worker.min.js','fonts.json','pdf-lib.min.js','icon2-180.png','icon2-192.png','icon2-512.png'];
const get=async f=>{const r=await fetch(f+'?v='+V,{cache:'no-store'});if(!r.ok)throw Error(f+' '+r.status);return r};
async function install(){
 const page=await get('index.html');
 if(!(await page.clone().text()).includes('content="'+V+'"'))throw Error('まだ古いページが配信されている');   // 次の確認でやり直す
 const c=await caches.open(V);
 await Promise.all([c.put('./',page.clone()),c.put('index.html',page.clone()),get('manifest.webmanifest').then(r=>c.put('manifest.webmanifest',r)),
  ...FIXED.map(async f=>c.put(f,await caches.match(f)||await get(f)))]);
 await self.skipWaiting();
}
self.addEventListener('install',e=>e.waitUntil(install()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('slides-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(V).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
