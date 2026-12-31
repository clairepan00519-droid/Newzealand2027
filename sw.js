/* 紐西蘭南島行程：App Shell、圖片與已瀏覽內容離線快取 */
const CACHE_VERSION='nzautumn-trip-nz29';
const SHELL_CACHE=`nzautumn-shell-${CACHE_VERSION}`;
const RUNTIME_CACHE=`nzautumn-runtime-${CACHE_VERSION}`;
/* 圖片快取獨立於版本：更新網站不會清掉已下載的圖片，也不必重新下載 */
const IMAGE_CACHE='nzautumn-images-persist';
const LOCAL_MEDIA_CACHE='nzautumn-local-media';
const SHELL=["./", "./index.html", "./app.js", "./icons.js", "./pages.js", "./plan.js", "./board.js", "./photos.js", "./images/photo/akl-domestic.webp", "./images/photo/botanic.webp", "./images/photo/punting.webp", "./images/photo/cardboard.webp", "./images/photo/regent.webp", "./images/photo/hilltop.webp", "./images/photo/akaroa.webp", "./images/photo/lighthouse.webp", "./images/photo/ashburton.webp", "./images/photo/fairlie.webp", "./images/photo/burkes.webp", "./images/photo/mcgregor.webp", "./images/photo/kellands.webp", "./images/photo/poaka.webp", "./images/photo/aviemore.webp", "./images/photo/ohau.webp", "./images/photo/wairepo.webp", "./images/photo/clay.webp", "./images/photo/lindis.webp", "./images/photo/clyde.webp", "./images/photo/ophir.webp", "./images/photo/ophir-street.webp", "./images/photo/shaky.webp", "./images/photo/dunstan.webp", "./images/photo/cromwell.webp", "./images/photo/bannockburn.webp", "./images/photo/kawarau.webp", "./images/photo/gibbston.webp", "./images/photo/millbrook.webp", "./images/photo/hayes.webp", "./images/photo/chinese.webp", "./images/photo/buckingham.webp", "./images/photo/arrowtown.webp", "./images/photo/cavell.webp", "./images/photo/parade.webp", "./images/photo/zqn.webp", "./images/photo/akl-intl.webp", "./images/photo/carpark.webp", "./sw.js", "./daymap.js", "./routes.js", "./basemap.js", "./leaflet.js", "./leaflet.css", "./storage.js", "./story.js", "./style.css", "./book.css", "./splash.css", "./splash.js", "./manifest.webmanifest", "./config.js", "./fonts/ChenYuluoyan-core.woff2", "./fonts/ChenYuluoyan-Thin-sub.woff2", "./images/apple-touch-icon.png", "./images/favicon.png", "./images/icon-192.png", "./images/icon-512.png", "./images/gw/afternoon-tea.webp", "./images/gw/autumn-leaves.webp", "./images/gw/bed.webp", "./images/gw/berry-branch.webp", "./images/gw/breakfast.webp", "./images/gw/coffee.webp", "./images/gw/cooking.webp", "./images/gw/cover.webp", "./images/gw/day01-s.webp", "./images/gw/day01.webp", "./images/gw/day02-s.webp", "./images/gw/day02.webp", "./images/gw/day04-s.webp", "./images/gw/day04.webp", "./images/gw/day05-s.webp", "./images/gw/day05.webp", "./images/gw/day06-s.webp", "./images/gw/day06.webp", "./images/gw/day07-s.webp", "./images/gw/day07.webp", "./images/gw/day08-s.webp", "./images/gw/day08.webp", "./images/gw/day10-s.webp", "./images/gw/day10.webp", "./images/gw/day11-s.webp", "./images/gw/day11.webp", "./images/gw/day12-s.webp", "./images/gw/day12.webp", "./images/gw/day13-s.webp", "./images/gw/day13.webp", "./images/gw/day14-s.webp", "./images/gw/day14.webp", "./images/gw/day15-s.webp", "./images/gw/day15.webp", "./images/gw/day16-s.webp", "./images/gw/day16.webp", "./images/gw/day17-s.webp", "./images/gw/day17.webp", "./images/gw/drive.webp", "./images/gw/fireplace.webp", "./images/gw/golden-leaves.webp", "./images/gw/grocery.webp", "./images/gw/harbour-apartment.webp", "./images/gw/history.webp", "./images/gw/holding-leaf.webp", "./images/gw/icon-guide.webp", "./images/gw/icon-itinerary.webp", "./images/gw/icon-route.webp", "./images/gw/knitting.webp", "./images/gw/lake.webp", "./images/gw/letter.webp", "./images/gw/logo.webp", "./images/gw/market.webp", "./images/gw/millbrook-manor.webp", "./images/gw/mood-content.webp", "./images/gw/mood-disappointed.webp", "./images/gw/mood-excited.webp", "./images/gw/mood-happy.webp", "./images/gw/mood-relaxed.webp", "./images/gw/mood-surprised.webp", "./images/gw/mood-tired.webp", "./images/gw/mood-touched.webp", "./images/gw/mountain.webp", "./images/gw/nibbling-apple.webp", "./images/gw/peek-leaf-pile.webp", "./images/gw/peek-poplar.webp", "./images/gw/peek.webp", "./images/gw/photography.webp", "./images/gw/picking-leaf.webp", "./images/gw/picnic.webp", "./images/gw/pouring-tea.webp", "./images/gw/leaf.webp", "./images/gw/sheep-photographer.webp", "./images/gw/sleeping.webp", "./images/gw/splash-car.webp", "./images/gw/splash-leaf.webp", "./images/gw/spot-akaroa-tea.webp", "./images/gw/spot-cromwell.webp", "./images/gw/spot-road.webp", "./images/gw/spot-stbathans.webp", "./images/gw/stone-cottage.webp", "./images/gw/suitcase.webp", "./images/gw/walk.webp", "./images/gw/wooden-cottage.webp", "./images/gw/wx-cloudy.webp", "./images/gw/wx-drizzle.webp", "./images/gw/wx-fog.webp", "./images/gw/wx-frost.webp", "./images/gw/wx-heavy-rain.webp", "./images/gw/wx-partly-cloudy.webp", "./images/gw/wx-rainbow.webp", "./images/gw/wx-snow.webp", "./images/gw/wx-sunny.webp", "./images/gw/wx-sunset.webp", "./images/gw/wx-windy.webp"];

self.addEventListener('install',event=>{
  self.skipWaiting();
  event.waitUntil(caches.open(SHELL_CACHE).then(async cache=>{
    await Promise.all(SHELL.map(async path=>{
      try{const res=await fetch(path,{cache:'reload'});if(res.ok)await cache.put(path,res);}catch(e){}
    }));
  }));
});

self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys()
    .then(keys=>Promise.all(keys.filter(k=>k.startsWith('nzautumn-')&&k!==SHELL_CACHE&&k!==RUNTIME_CACHE&&k!==IMAGE_CACHE&&k!==LOCAL_MEDIA_CACHE).map(k=>caches.delete(k))))
    .then(async()=>{
      await self.clients.claim();
      /* 不強制重新載入（會打斷正在輸入的家人），改通知頁面由使用者決定 */
      const windows=await self.clients.matchAll({type:'window'});
      windows.forEach(client=>client.postMessage({type:'SW_ACTIVATED',version:CACHE_VERSION}));
    }));
});

function isWeather(url){return url.hostname.includes('api.open-meteo.com')||url.hostname.includes('api.rainviewer.com');}
function isStaticLib(url){return url.hostname.includes('fonts.googleapis.com')||url.hostname.includes('fonts.gstatic.com')||url.hostname.includes('cdnjs.cloudflare.com');}
function imageFallback(){
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="700"><rect width="100%" height="100%" fill="#EEE5D2"/><text x="600" y="330" text-anchor="middle" font-size="50" font-family="sans-serif" fill="#34432C">紐西蘭南島</text><text x="600" y="390" text-anchor="middle" font-size="25" font-family="sans-serif" fill="#745b49">離線圖片尚未下載</text></svg>';
  return new Response(svg,{headers:{'Content-Type':'image/svg+xml;charset=utf-8','Cache-Control':'no-store'}});
}

/* 頁面請求「把全部圖片下載到這台裝置」 */
async function precacheImages(urls){
  const cache=await caches.open(IMAGE_CACHE);
  const list=[...new Set(urls)].filter(u=>/^https?:/i.test(u));
  let done=0,failed=0;const total=list.length;
  const post=async()=>{const cs=await self.clients.matchAll({type:'window'});cs.forEach(c=>c.postMessage({type:'PRECACHE_PROGRESS',done,failed,total}));};
  const queue=list.slice();
  async function worker(){
    while(queue.length){
      const url=queue.shift();
      try{
        const own=url.startsWith(self.location.origin);
        if(await cache.match(url)||(own&&await caches.match(url,{ignoreSearch:true}))){done++;}
        else{
          let res=null;
          try{const r=await fetch(url,{mode:'cors'});if(r.ok)res=r;}catch(e){}
          if(!res){try{const r=await fetch(url,{mode:'no-cors'});if(r&&(r.ok||r.type==='opaque'))res=r;}catch(e){}}
          if(res){await (own?await caches.open(SHELL_CACHE):cache).put(url,res);done++;}else failed++;
        }
      }catch(e){failed++;}
      if((done+failed)%4===0)await post();
    }
  }
  await Promise.all([worker(),worker(),worker(),worker()]);
  await post();
}
self.addEventListener('message',event=>{
  const d=event.data||{};
  if(d.type==='PRECACHE_IMAGES'&&Array.isArray(d.urls))event.waitUntil(precacheImages(d.urls));
});

/* 訊號很弱（火車、山上）時 fetch 可能卡很久：超過 ms 就先用快取；網路晚點回來仍會更新快取 */
function netFirst(req,opts,ms,onOk,fallback){
  return new Promise(resolve=>{
    let done=false;const finish=r=>{if(!done&&r){done=true;resolve(r);}};
    const timer=setTimeout(async()=>{const c=await fallback();if(c)finish(c);},ms);
    fetch(req,opts).then(res=>{clearTimeout(timer);if(res.ok)onOk(res.clone());finish(res);})
      .catch(async()=>{clearTimeout(timer);finish(await fallback()||new Response('',{status:504}));});
  });
}
self.addEventListener('fetch',event=>{
  const req=event.request;if(req.method!=='GET')return;
  let url;try{url=new URL(req.url);}catch(e){return;}
  if(isWeather(url))return;
  /* 單機預覽模式上傳的照片 */
  if(url.origin===self.location.origin&&url.pathname.includes('/local-media/')){
    event.respondWith(caches.open(LOCAL_MEDIA_CACHE).then(c=>c.match(url.href)).then(r=>r||new Response('',{status:404})));
    return;
  }

  if(req.mode==='navigate'){
    /* no-store：跳過瀏覽器 10 分鐘的暫存，避免拿到舊首頁配新程式 */
    event.respondWith(netFirst(req.url,{cache:'no-store',credentials:'same-origin'},3000,copy=>caches.open(SHELL_CACHE).then(c=>c.put('./index.html',copy)),
      async()=>await caches.match('./index.html')||await caches.match('./',{ignoreSearch:true})||await caches.match(req,{ignoreSearch:true})));
    return;
  }

  if(url.origin===self.location.origin&&/\.(webp|png|jpe?g|gif|svg|ico)$/i.test(url.pathname)){
    /* 先找完全相同的網址，再忽略 ?v= 版本號找（安裝時存的是不帶版本號的檔名） */
    event.respondWith(caches.match(req).then(c=>c||caches.match(req,{ignoreSearch:true})).then(c=>c||fetch(req).then(res=>{if(res.ok){const copy=res.clone();caches.open(SHELL_CACHE).then(x=>x.put(req,copy));}return res;})).catch(()=>imageFallback()));
    return;
  }

  if(url.origin===self.location.origin){
    /* 程式碼與版面：先連網取最新版，離線才用快取 */
    /* 注意：clone 要在回傳前同步做，否則頁面讀完 body 後就無法再複製（舊版因此從沒存到帶 ?v= 的檔案，離線打不開） */
    event.respondWith(netFirst(req,{cache:'no-store'},3000,copy=>caches.open(SHELL_CACHE).then(c=>c.put(req,copy)),
      async()=>await caches.match(req)||await caches.match(req,{ignoreSearch:true})));
    return;
  }

  if(req.destination==='image'){
    /* 圖片：有快取就用快取（含「下載離線圖片」存下的），沒有才連網並順便存起來 */
    event.respondWith(caches.open(IMAGE_CACHE).then(async cache=>{
      const cached=await cache.match(req.url)||await cache.match(req);if(cached)return cached;
      try{const res=await fetch(req);if(res.ok||res.type==='opaque')await cache.put(req,res.clone()).catch(()=>{});return res;}catch(e){return /tile\.openstreetmap\.org$/.test(url.hostname)?new Response('',{status:504}):imageFallback();}
    }));
    return;
  }

  if(isStaticLib(url)){
    event.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(res=>{const copy=res.clone();caches.open(RUNTIME_CACHE).then(c=>c.put(req,copy));return res;})));
  }
});
