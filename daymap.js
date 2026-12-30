/* 今日路線圖：編號照當天順序，線條沿著真正的道路；時間讀自當天時間表，不使用定位 */
const dayMap={map:null,layer:null,day:null,pick:{},sel:null,view:null};
let _dmLoad=null;
const DM_V=(document.querySelector('script[src*="daymap.js"]')?.src.split('?')[1])||'';
function loadDayMap(){
  if(window.L&&window.L.map&&window.DAY_ROUTES)return Promise.resolve();
  if(_dmLoad)return _dmLoad;
  const js=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{s.remove();no(new Error(src));};document.head.appendChild(s);});
  if(!document.getElementById('leafletCss')){const l=document.createElement('link');l.id='leafletCss';l.rel='stylesheet';l.href='leaflet.css?'+DM_V;document.head.insertBefore(l,document.head.querySelector('link[rel=stylesheet]'));}
  _dmLoad=Promise.all([js('leaflet.js?'+DM_V),js('routes.js?'+DM_V),js('basemap.js?'+DM_V)]).catch(e=>{_dmLoad=null;throw e;});
  return _dmLoad;
}
function dmDecode(s,k=1e5){
  const o=[];let i=0,a=0,b=0;
  const next=()=>{let r=0,h=0,c;do{c=s.charCodeAt(i++)-63;r|=(c&31)<<h;h+=5;}while(c>=32);return r&1?~(r>>1):r>>1;};
  while(i<s.length){a+=next();b+=next();o.push([a/k,b/k]);}
  return o;
}
function dmRoute(i){const v=window.DAY_ROUTES?.[days[i].date];return v?v[Math.min(dayMap.pick[i]||0,v.length-1)]:null;}
/* 停靠時間：改了時間表，這裡會跟著變；找不到就不寫 */
function dmTime(i,[name,kind,key]){
  if(!kind)return '';
  const rows=timelineRows(i),k=rows.filter(r=>r.k===kind);
  if(kind==='go'&&key===name&&/住宿|出發|Millbrook/.test(name))return k[0]?.t||'';
  if(kind==='in')return k[k.length-1]?.t||'';
  return (k.find(r=>r.x.includes(key))||rows.find(r=>r.x.includes(key)))?.t||spotTime(i,{name:key})||'';
}
/* 同一個地點（例如早上出發、晚上回來）共用一個圖釘 */
function dmPins(r){
  const pins=[];
  r.s.forEach((s,n)=>{const p=pins.find(x=>x.lat===s[4]&&x.lng===s[5]);p?p.n.push(n):pins.push({lat:s[4],lng:s[5],n:[n]});});
  return pins;
}
function dmMode(g){return g[0]==='f'?`${ic('plane')}飛行`:g[0]==='w'?`${ic('walk')}走路 ${g[1]<1?Math.round(g[1]*10)*100+' 公尺':g[1]+' 公里'}`:`${ic('car')}開車 ${g[1]<1?'不到 1':Math.round(g[1])} 公里`;}
function dmGmaps(r){
  /* Google 地圖一次最多 10 個點；飛行段不放 */
  const pts=[];r.s.forEach((s,n)=>{if((r.g[n-1]&&r.g[n-1][0]!=='f')||(r.g[n]&&r.g[n][0]!=='f'))pts.push(s[4]+','+s[5]);});
  const u=pts.filter((p,n)=>p!==pts[n-1]);
  return u.length<2?'':'https://www.google.com/maps/dir/'+u.slice(0,10).join('/')+'/data=!4m2!4m1!3e0';
}
/* 從前一站到這一站；旅途當天從現在的位置出發 */
function dmNav(r,n,i){
  const p=r.s[n-1],q=r.s[n],same=p&&p[4]===q[4]&&p[5]===q[5],walk=r.g[n-1]&&r.g[n-1][0]==='w';
  return 'https://www.google.com/maps/dir/?api=1'+(p&&!same&&i!==tripTodayIndex()&&!(r.g[n-1]&&r.g[n-1][0]==='f')?`&origin=${p[4]},${p[5]}`:'')+'&destination='+encodeURIComponent(gmPlace(q[3]))+'&travelmode='+(walk?'walking':'driving');
}
function dayMapBody(i){
  const r=dmRoute(i),v=window.DAY_ROUTES[days[i].date];
  if(!r)return '<div class="empty">今天沒有排路線。</div>';
  const g=dmGmaps(r);
  return `${v.length>1?`<div class="dm-pick" role="group" aria-label="下午路線">${v.map((x,n)=>`<button type="button" aria-pressed="${r===x}" onclick="dmPick(${i},${n})">下午 ${escHtml(x.l)}</button>`).join('')}</div>`:''}
  <div class="dm-box"><div id="dayMap" role="img" aria-label="今日路線地圖"></div><p class="dm-cap" id="dmCap" hidden></p></div>
  <div class="dm-bar"><button type="button" onclick="dayMap.map?.zoomOut()" aria-label="縮小">－</button><button type="button" onclick="dayMap.map?.zoomIn()" aria-label="放大">＋</button><button type="button" class="dm-all" onclick="dmFit()">看整天</button></div>
  <p class="dm-off" id="dmOff" hidden>沒有網路，先用簡單地圖。</p>
  <ol class="dm-list">${r.s.map((s,n)=>{const t=dmTime(i,s);return `<li><button type="button" class="dm-go" data-n="${n}" onclick="dmSelect(${n})"><i>${n+1}</i><span><b>${escHtml(s[0])}</b>${t?`<small>${t}</small>`:''}</span></button>${dmStayTodo(i,n,s)?'<em class="bk-chip todo">還沒訂</em>':`<a class="sp-nav" href="${escAttr(dmNav(r,n,i))}" target="_blank" rel="noopener" aria-label="導航到 ${escAttr(s[0])}">${ic('pin')}導航</a>`}${r.g[n]?`<p class="dm-leg">${dmMode(r.g[n])}</p>`:''}</li>`;}).join('')}</ol>
  ${g?`<a class="dm-g" href="${escAttr(g)}" target="_blank" rel="noopener">${ic('map')}用 Google 地圖開整天路線</a>`:''}`;
}
function dayMapHTML(i){
  const d=days[i];
  return `<section class="spot-list dm" id="dayMapCard"><h3 class="spot-list-h">今日路線</h3><p class="dm-sum">${escHtml(d.region)}</p><div id="dmBody"><div class="dm-box dm-wait">地圖載入中…</div></div></section>`;
}
function dmDrop(){if(dayMap.map){try{dayMap.map.remove();}catch(e){}}dayMap.map=dayMap.layer=null;}
async function showDayMap(i){
  try{await loadDayMap();}catch(e){const b=document.getElementById('dmBody');if(b)b.innerHTML=`<div class="empty">地圖沒有載入成功。<br><button type="button" class="dp-link" onclick="showDayMap(${i})">再試一次</button></div>`;return;}
  const body=document.getElementById('dmBody');
  if(!body||activeDay!==i||activeSubTabStore[i]!=='routemap')return;
  /* 背景同步會重畫整頁：同一天就留住剛剛的位置 */
  const same=dayMap.day===i;if(!same){dayMap.sel=null;dayMap.view=null;}
  dayMap.day=i;
  if(dayMap.map&&same)dayMap.view=[dayMap.map.getCenter(),dayMap.map.getZoom()];
  dmDrop();body.innerHTML=dayMapBody(i);
  const host=document.getElementById('dayMap'),r=dmRoute(i);if(!host||!r)return;
  const m=dayMap.map=L.map(host,{scrollWheelZoom:false,zoomSnap:.25,zoomControl:false});
  m.attributionControl.setPrefix('');
  const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:18,crossOrigin:true,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'});
  /* 內建簡單底圖墊在下面：沒網路時還看得到湖、海岸、主要公路和地名 */
  const B=window.DAY_BASE;if(B){
    const pane=m.createPane('base');pane.style.zIndex=150;const cv=L.canvas({pane:'base',padding:.5}),o={pane:'base',renderer:cv,interactive:false};
    B.w.forEach(p=>L.polygon(p.map(x=>dmDecode(x,1e4)),{...o,stroke:false,fillColor:'#C3D3CB',fillOpacity:1}).addTo(m));
    B.r.forEach(x=>L.polyline(dmDecode(x,1e4),{...o,color:'#D8C7A6',weight:3}).addTo(m));
    B.p.forEach(([n,a,b])=>L.marker([a,b],{pane:'base',interactive:false,keyboard:false,icon:L.divIcon({className:'dm-town',html:n,iconSize:null})}).addTo(m));
  }
  let ok=false;const off=h=>{const o=document.getElementById('dmOff');if(o)o.hidden=h;};
  tiles.on('tileload',()=>{ok=true;off(true);}).on('tileerror',()=>{if(!ok)off(false);}).addTo(m);
  dayMap.layer=L.layerGroup().addTo(m);
  if(dayMap.view)m.setView(dayMap.view[0],dayMap.view[1],{animate:false});else dmFit(false);
  dmDraw();m.on('zoomend',dmDraw);
}
function dmLine(r,n){
  const g=r.g[n],a=r.s[n],b=r.s[n+1];
  return g[0]==='f'?[[a[4],a[5]],[b[4],b[5]]]:[[a[4],a[5]],...dmDecode(g[2]),[b[4],b[5]]];
}
/* 圖釘太近就推開一點，細線連回真正的位置 */
function dmSpread(pins){
  pins.forEach(p=>{const q=dayMap.map.latLngToLayerPoint([p.lat,p.lng]);p.x0=p.x=q.x;p.y0=p.y=q.y;p.w=p.n.length>1?30:18;});
  /* 原本就在畫面裡的圖釘，推開後也要留在畫面裡 */
  const lo=dayMap.map.containerPointToLayerPoint([0,0]),z=dayMap.map.getSize(),inn=pins.filter(p=>p.x>lo.x&&p.x<lo.x+z.x&&p.y>lo.y&&p.y<lo.y+z.y);
  for(let k=0;k<60;k++){let hit=false;
    inn.forEach(p=>{p.x=Math.min(Math.max(p.x,lo.x+p.w+4),lo.x+z.x-p.w-4);p.y=Math.min(Math.max(p.y,lo.y+20),lo.y+z.y-38);});
    pins.forEach((a,i)=>pins.slice(i+1).forEach(b=>{
      const dx=b.x-a.x,dy=b.y-a.y,ox=a.w+b.w-Math.abs(dx),oy=36-Math.abs(dy);
      if(ox<=0||oy<=0)return;hit=true;
      if(ox<oy){const m=(ox/2+.5)*(dx<0?-1:1);a.x-=m;b.x+=m;}else{const m=(oy/2+.5)*(dy<0?-1:1);a.y-=m;b.y+=m;}
    }));
    if(!hit)break;}
  return pins;
}
function dmDraw(){
  const i=dayMap.day,r=dmRoute(i);if(!dayMap.map||!r)return;
  dayMap.layer.clearLayers();
  /* 選到的那一段最後畫，來回同一條路才不會被蓋住 */
  r.g.map((g,n)=>n).sort((a,b)=>(a+1===dayMap.sel)-(b+1===dayMap.sel)).forEach(n=>{
    const g=r.g[n],pts=dmLine(r,n),on=dayMap.sel===n+1;
    L.polyline(pts,{color:'#fff',weight:on?11:8,opacity:.9,interactive:false}).addTo(dayMap.layer);
    L.polyline(pts,{color:on?'#B4531F':'#4B6A3F',weight:on?6:4.5,opacity:1,interactive:false,dashArray:g[0]==='f'?'10 9':g[0]==='w'?'1 9':null}).addTo(dayMap.layer);
  });
  dmSpread(dmPins(r)).forEach(p=>{
    const on=p.n.includes(dayMap.sel),t=p.n.map(n=>n+1).join('・');
    if(Math.hypot(p.x-p.x0,p.y-p.y0)>14)L.polyline([[p.lat,p.lng],dayMap.map.layerPointToLatLng([p.x,p.y])],{color:'#33231A',weight:1.5,interactive:false}).addTo(dayMap.layer);
    L.marker(dayMap.map.layerPointToLatLng([p.x,p.y]),{icon:L.divIcon({className:'dm-pin'+(on?' on':'')+(p.n.length>1?' two':''),html:`<span>${t}</span>`,iconSize:[44,44],iconAnchor:[22,22]}),zIndexOffset:on?900:0,title:t+' '+r.s[p.n[0]][0],alt:r.s[p.n[0]][0]}).on('click',()=>dmSelect(p.n.includes(dayMap.sel)?dayMap.sel:p.n[0],true)).addTo(dayMap.layer);
  });
  const cap=document.getElementById('dmCap');if(cap){cap.hidden=dayMap.sel==null;cap.textContent=dayMap.sel==null?'':`${dayMap.sel+1}　${r.s[dayMap.sel][0]}`;}
  document.querySelectorAll('.dm-go').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.n)===dayMap.sel)));
}
function dmFit(animate=true){
  const r=dmRoute(dayMap.day);if(!dayMap.map||!r)return;
  dayMap.sel=null;
  dayMap.map.fitBounds(r.g.flatMap((g,n)=>dmLine(r,n)),{padding:[36,36],maxZoom:15,animate});
  if(animate)dmDraw();
}
/* 點一站：地圖移到「上一站到這一站」那一段 */
function dmSelect(n,fromMap){
  const r=dmRoute(dayMap.day);if(!dayMap.map||!r)return;
  if(dayMap.sel===n){dmFit();return;}
  dayMap.sel=n;dmDraw();
  if(fromMap)return;
  if(n)dayMap.map.fitBounds(dmLine(r,n-1),{paddingTopLeft:[44,56],paddingBottomRight:[44,44],maxZoom:15});
  else dayMap.map.setView([r.s[0][4],r.s[0][5]],13);
  const box=document.querySelector('.dm-box'),t=box.getBoundingClientRect().top;
  if(t<100)window.scrollTo({top:window.scrollY+t-150,behavior:'smooth'});
}
function dmPick(i,n){dayMap.pick[i]=n;dayMap.sel=null;dayMap.view=null;dmDrop();dayMap.day=null;showDayMap(i);}
/* 還沒訂的住宿：不給導航，寫「還沒訂」。第一站看前一晚，最後一站看當晚 */
function dmStayTodo(i,n,s){if(!/住宿$|^Millbrook$/.test(s[0]))return false;const st=dayStays(n?i:i-1)[0];return !!st&&!stayReady(st.key);}
