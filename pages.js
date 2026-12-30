/* =====================================================================
   nz18：每日時間軸、可分享網址、搜尋與篩選、四月氣候。
   在 app.js 之前載入；這裡只有函式和資料，用到 app.js 的東西都在執行時才讀。
   ===================================================================== */

/* ---------- 每日時間軸 ----------
   每行「時間 類型 內容｜補充」；類型：go 出發、at 抵達或停留、fly 航班（時間照機票）、in 入住。
   除了航班，時間都是依車程估的建議。 */
const DAY_TIMELINE={
'4/4':`17:50 at 到桃園機場報到
20:50 fly JX183 起飛｜機上過夜`,
'4/5':`08:10 fly 抵達雪梨｜停留約 3 小時，不能走出機場
11:05 fly 雪梨起飛
16:10 fly 抵達奧克蘭｜入境、領行李、過農業檢查
18:00 at 到國內航廈報到｜免費接駁車，或走路約 10 分鐘
19:00 fly 國內線起飛
20:30 fly 抵達基督城｜飛行約 1 小時 25 分
21:00 in 入住機場旁｜車子明天早上再取`,
'4/6':`09:00 at 機場取車｜檢查車況、拍照
09:10 go 開往市區｜約 20 分鐘
09:30 at 基督城植物園、Hagley Park
12:00 at Riverside Market 午餐
14:00 at Avon 河撐船｜選配，雨天跳過
15:00 at 紙教堂｜選配
15:45 at New Regent Street 電車老街｜選配
17:00 in 回到住宿`,
'4/7':`09:30 go 基督城出發
10:15 at 抵達 Little River｜喝咖啡、上廁所
10:45 at Hilltop Lookout 看海灣
11:30 at 抵達 Akaroa，吃午餐、散步
13:00 at 遊船報到｜選配，13:30 開船，要先訂
15:30 at 喝咖啡、逛街
17:30 in 入住 Akaroa`,
'4/8':`09:00 at Akaroa 燈塔｜看外觀和海景
09:45 go 離開 Akaroa｜最晚 11:00
12:00 at Ashburton 吃午餐、加油
13:30 go 開往 Geraldine
14:30 at Barker’s Foodstore｜16:30 關門
16:00 in 入住 Geraldine`,
'4/9':`09:00 go Geraldine 出發
09:40 at 抵達 Fairlie Bakehouse｜11:00 前到比較不用排隊
10:30 go 開往 Burkes Pass
10:50 at 抵達 Burkes Pass｜拍照 20 分鐘
11:45 at Tekapo 的 Four Square 買野餐
12:15 at 抵達 Lake Alexandrina 野餐
14:30 go 開往 Twizel
15:30 in 入住 Twizel｜還有體力就去 Wairepo Arm 看夕陽`,
'4/10':`07:15 go Twizel 出發｜早餐回來再吃
07:30 at 抵達 Kellands Ponds｜清晨倒影最美
09:00 at 抵達 Lake Poaka｜最後 2.5 公里碎石路
10:30 at 抵達鮭魚場 High Country Salmon，提早吃午餐
12:30 at 下午二選一：Waitaki 河谷，或 Lake Ohau｜看天氣和體力決定
16:30 at 抵達 Wairepo Arm｜看夕陽
17:30 in 回到 Twizel`,
'4/11':`08:15 go 退房出發｜先查 Lindis Pass 路況
09:00 at 抵達 Clay Cliffs｜下雨就跳過
10:30 go 出發，在 Omarama 加滿油
11:30 at 抵達 Lindis Pass
12:15 go 開往 Clyde
13:30 at 抵達 Clyde，午餐、逛老街
15:00 in 入住 Clyde
18:00 at Olivers 晚餐｜要先訂位`,
'4/12':`09:00 go Clyde 出發
09:30 at 抵達 Ophir｜郵局只開到 12:00
11:00 at Pitches Store 午餐｜先打電話確認有開
12:15 go 開往 St Bathans
13:00 at 抵達 St Bathans 藍湖
15:00 go 回程
15:45 in 回到 Clyde`,
'4/13':`09:15 go Clyde 出發
09:30 at 抵達 Alexandra，走 Shaky Bridge
11:30 at 抵達 Butchers Dam
12:15 at 回 Alexandra 吃午餐
14:00 at Earnscleugh 果園小路｜路邊看就好
15:30 at Lake Dunstan 看湖光
17:00 in 回到 Clyde`,
'4/14':`09:00 go Clyde 退房出發
09:30 at 抵達 Cromwell 老街
10:45 at 抵達 Bannockburn
11:30 go 進入 Kawarau Gorge
12:00 at Kawarau Bungy 停車看高空彈跳
13:00 at 抵達 Gibbston Valley Winery，吃午餐
15:00 go 開往 Millbrook
15:30 in 入住 Millbrook`,
'4/15':`07:45 go Millbrook 出發
08:00 at 抵達 Lake Hayes｜無風時看倒影
09:30 go 開往箭鎮｜早點到比較好停車
10:00 at 箭鎮華人聚落、Arrow River 步道
12:30 at Buckingham Street 午餐、秋天節第一天
17:00 in 回到 Millbrook`,
'4/16':`08:15 go Millbrook 出發
08:30 at Tobins Track｜短而陡，來回 45–60 分鐘
10:30 at Speargrass Flat Road 白楊大道
11:30 at Edith Cavell Bridge
12:30 at 午餐
14:00 at 箭鎮秋天節第二天｜或回莊園休息
17:00 in 回到 Millbrook｜晚上整理行李`,
'4/17':`09:00 go Millbrook 出發｜一定要準時，多抓 30 分鐘
09:55 at 加油、還車、報到
12:00 fly 國內線最晚起飛時間
14:00 fly 抵達奧克蘭｜走路或接駁到國際航廈
14:30 at 國際線報到
17:30 fly JX184 起飛
19:05 fly 抵達雪梨
20:35 fly 雪梨起飛｜機上過夜`,
'4/18':`04:15 fly 抵達桃園
05:15 go 出關，搭車回家｜先約好接機`
};
function timelineText(i){return currentFieldValue('day'+i+'-tl','list',null)||timelineWithFlights(DAY_TIMELINE[days[i].date]||'',days[i].date);}
function timelineRows(i){
  return timelineText(i).split('\n').map(l=>{const m=l.trim().match(/^(\d{1,2}:\d{2})\s*(?:(go|at|fly|in)\s)?\s*([^｜|]+)(?:[｜|](.*))?$/);
    if(!m)return null;const x=m[3].trim();
    return {t:m[1].padStart(5,'0'),k:m[2]||(/起飛|航班/.test(x)?'fly':/出發|開往|回程/.test(x)?'go':/入住|回到/.test(x)?'in':'at'),x,n:(m[4]||'').trim()};}).filter(Boolean);
}
function dayTimelineHTML(i){
  const rows=timelineRows(i);
  if(!rows.length)return '';
  const IC={go:'car',at:'pin',fly:'plane',in:'bed'};
  return `<section class="tl"><div class="tl-head"><h3>今天的時間</h3><small>航班以外都是建議時間</small><button type="button" class="edit-only" onclick="editTimeline(${i})">修改</button></div><p class="tl-now" hidden></p><ol>${rows.map(r=>{const to=tlTarget(i,r),q=`<span><b>${escHtml(r.x)}</b>${r.n?`<small>${escHtml(r.n)}</small>`:''}</span>`;return `<li class="tl-${r.k}"><time>${r.t}</time>${ic(IC[r.k])}${to?`<button type="button" class="tl-to" onclick="tlGo(${i},'${to}')">${q}<i aria-hidden="true"></i></button>`:q}</li>`;}).join('')}</ol></section>`;
}
/* 景點清單上的時間：從當天時間軸找最像的那一行，改了時間軸這裡會跟著變；找不到就不寫 */
function spotTime(i,spot){
  return spotRow(i,spot)?.t||'';
}
const tlCut=t=>[...new Set([...(String(t).match(/[A-Za-zĀ-ſ]{3,}/g)||[]),...(String(t).match(/[\u4e00-\u9fff]+/g)||[]).flatMap(w=>[...w].slice(1).map((c,n)=>w[n]+c))])];
function tlScore(spot,r){
  const x=r.x+r.n,hit=(l,w)=>l.reduce((n,t)=>n+(x.includes(t)?(/[A-Za-z]/.test(t)?1:1.5)*w:0),0),main=hit(tlCut(spot.name),1);
  return main>=1?main+hit(tlCut(spot.desc||''),.2):0;
}
function spotRow(i,spot){
  if(spot.flight)return null;
  let best=null,top=0;
  timelineRows(i).filter(r=>r.k==='at').forEach(r=>{const sc=tlScore(spot,r);if(sc>top){top=sc;best=r;}});
  return best;
}
/* 當天一份清單：景點照原本順序，午餐、採買照時間插進去（資料還是在「食衣住」，兩邊同一份） */
function dayPlanList(i){
  const base=applyOrder(i,'main',getNaturalList(i,'main')),min=o=>{const t=spotTime(i,o.spot);return t?tlMin(t):null;};
  const out=base.slice();
  applyOrder(i,'life',getNaturalList(i,'life')).filter(o=>['food','shopping'].includes(o.spot.cat)).forEach(o=>{
    const t=min(o);let at=out.length;
    if(t!=null){const n=out.findIndex(b=>{const m=min(b);return m!=null&&m>t;});if(n>=0)at=n;}
    out.splice(at,0,{...o,extra:true});
  });
  return out;
}
const tlMin=t=>{const [h,m]=t.split(':');return h*60+ +m;};
/* 點時間表的一行：景點→打開那張卡；開車、飛行→交通；入住→住宿卡 */
function tlTarget(i,r){
  if(r.k==='go'||r.k==='fly')return 'transport';
  if(r.k==='in')return dayStays(i)[0]?'stay':'';
  let best='',top=0;dayPlanList(i).forEach(o=>{if(o.spot.flight)return;const sc=tlScore(o.spot,r);if(sc>top){top=sc;best=o.key;}});
  /* 名稱對不到，再看是不是寫在某個景點的介紹裡（例如 Edith Cavell Bridge） */
  if(!best){const x=r.x.replace(/^抵達\s*/,'');if(/^[A-Za-z][\w ’']{7,}$/.test(x))best=dayPlanList(i).find(o=>(o.spot.fullDesc||'').includes(x))?.key||'';}
  return best;
}
function tlGo(i,to){
  if(to==='transport'){switchSubTab(i,'transport');document.getElementById('dayTools').scrollIntoView({behavior:'smooth',block:'start'});return;}
  if(to==='stay'){const s=dayStays(i)[0];if(s)jumpToSearchResult(i,s.key,'more');return;}
  const c=document.getElementById('spot-card-'+to);if(!c)return;
  c.classList.add('open');openSpotCardKeys.add(to);
  const bar=document.getElementById('dayScroll')?.getBoundingClientRect().bottom||0;
  window.scrollTo({top:scrollY+c.getBoundingClientRect().top-Math.max(bar,60)-30,behavior:'smooth'});
}
/* 旅途當天：標出「現在」和「下一站」 */
function tlMark(){
  const el=document.querySelector('.tl');if(!el||typeof activeDay!=='number')return;
  const li=[...el.querySelectorAll('li')],box=el.querySelector('.tl-now');
  li.forEach(x=>{x.classList.remove('is-now','is-next','is-past');x.querySelector('.tl-tag')?.remove();});
  const on=activeDay===tripTodayIndex();box.hidden=!on;if(!on)return;
  const d=new Date(),now=d.getHours()*60+d.getMinutes(),rows=timelineRows(activeDay),nx=rows.findIndex(r=>tlMin(r.t)>now),cur=nx<0?rows.length:nx-1;
  const tag=(n,c,t)=>{li[n]?.classList.add(c);li[n]?.querySelector('b')?.insertAdjacentHTML('beforebegin',`<em class="tl-tag">${t}</em>`);};
  li.forEach((x,n)=>x.classList.toggle('is-past',n<cur));
  if(cur>=0&&nx>=0)tag(cur,'is-now','現在');
  if(nx>=0){tag(nx,'is-next','下一站');const m=tlMin(rows[nx].t)-now;box.innerHTML=`<small>下一站</small><b>${rows[nx].t}　${escHtml(rows[nx].x)}</b><span>還有 ${m>=60?Math.floor(m/60)+' 小時'+(m%60?' '+m%60+' 分':''):m+' 分'}</span>`;}
  else box.innerHTML='<b>今天的行程都走完了</b>';
}
setInterval(()=>{if(!document.hidden)tlMark();},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)tlMark();});
function spotWhenHTML(spot){
  const t=spotTime(activeDay,spot),d=String(spot.dur||'').replace(/^約(?=\d)/,'約 ').replace(/(\d)(?=[小分])/g,'$1 ');
  return t||d?`<p class="sp-when">${t?`<b>${t}</b>`:''}${d?`<span>${escHtml(d)}</span>`:''}</p>`:'';
}
/* 餐廳和店家：營業時間直接寫在卡片上 */
function spotHoursHTML(key,spot){
  const h=['food','shopping'].includes(spot.cat)&&currentFieldValue(key,'hours',spot.hours);
  return h?`<p class="sp-hours">${ic('clock')}${escHtml(h)}</p>`:'';
}
/* ---------- 補充與避雷：想多玩一點，或要避開的事 ---------- [標題, 說明, 地圖搜尋字] */
const DAY_EXTRA={
'4/7':[['The Giant’s House 巨人之家','68 Rue Balguerie，滿園的馬賽克雕塑。風格強烈、門票不便宜，開放時間常變，想去先上網確認。','The Giants House Akaroa'],['Hilltop Tavern','Google 地圖顯示已經歇業，不要排在這裡吃午餐。','']],
'4/9':[['Hayman Road','Lake Pukaki 東岸的碎石死路，秋色很美，但是顛簸又花時間。租車合約可以開碎石路、時間也夠，就開前面一小段拍照再折返；不然跳過。','Hayman Road Lake Pukaki']],
'4/10':[['Lake Ruataniwha','備案。湖面大、步道平緩，只想散步放空就來這裡。','Lake Ruataniwha Twizel'],['Twizel 觀星團','天氣好又有體力，可以先預約當地導覽。','']],
'4/12':[['Naseby','從 St Bathans 再往東約 45 分鐘的森林老鎮，秋色不錯，但來回多開約 1.5 小時。確定 17:30 前能回到 Clyde 再去。','Naseby Central Otago']],
'4/17':[['箭鎮市集日與遊行','今天是週六，又遇上學校假期，鎮上停車和往機場的路很容易塞。真的想看，08:00 前去晃 20 分鐘就走，09:00 前一定要出發去機場。','Buckingham Street Arrowtown']]
};
function dayExtraHTML(i){
  const x=DAY_EXTRA[days[i].date];if(!x)return '';
  return `<section class="spot-list day-extra" id="dayExtra"><h3 class="spot-list-h">補充與避雷</h3>${x.map(([t,d,q])=>`<div class="dx"><b>${escHtml(t)}</b><p>${escHtml(d)}</p>${q?`<a class="sp-nav" href="${escAttr(navLink(q,i,null))}" target="_blank" rel="noopener">${ic('pin')}導航</a>`:''}</div>`).join('')}</section>`;
}
/* 還沒訂的住宿：候選旅館，可以直接導航或打電話 */
function candsHTML(spot,key){
  if(!spot.cands)return '';
  return `<div class="cands"><b class="cands-h">候選住宿</b>${spot.cands.map(([n,a,p])=>`<div class="dx"><b>${escHtml(n)}</b><p>${escHtml(a)}</p><span class="cand-acts"><a class="sp-nav" href="${escAttr(navLink(n.replace(/（.*）/,'')+' '+(/旁|附近/.test(a)?'':a),spotDayOf(key),key))}" target="_blank" rel="noopener">${ic('pin')}導航</a><a class="sp-nav" href="tel:${p.replace(/ /g,'')}">${ic('phone')}${escHtml(p)}</a></span></div>`).join('')}</div>`;
}
function editTimeline(i){
  const plain=timelineText(i).split('\n').map(l=>l.replace(/^(\d{1,2}:\d{2}) (go|at|fly|in) /,'$1 ')).join('\n');
  openFormModal({title:`修改 ${days[i].date} 的時間`,fields:[{id:'v',label:'一行一件事：時間 空格 內容｜補充。清空就回到原本的安排',type:'textarea',rows:12,value:plain}],onSave:v=>{
    const bad=v.v.split('\n').find(l=>l.trim()&&!/^\d{1,2}:\d{2}\s*\S/.test(l.trim()));
    if(bad){alert('這一行開頭要寫時間，例如 10:00：\n'+bad);return false;}
    const k=fieldOverrideKey('day'+i+'-tl','list');
    if(v.v.trim()&&v.v.trim()!==plain.trim())fieldOverrideStore[k]=v.v.trim();else if(!v.v.trim())delete fieldOverrideStore[k];
    persistFieldOverrides();userRender();}});
}

/* ---------- 可分享的網址 ----------
   #cover #overview #guide #weather #day-4-10 #day-4-10-weather；用日期，不用內部編號。 */
const ROUTE_TAB={cover:'cover',overview:'route',guide:'guide',weather:'weather'},ROUTE_SUB={weather:'weather',transport:'transport',map:'routemap',stay:'more'};
let _routeQueued=false,_routeQuiet=false,_routeSaveT=0;
function routeNow(){
  const v=document.querySelector('.view.active');if(!v)return '#cover';
  const tab=v.id.replace('view-','');
  if(tab!=='itinerary')return '#'+(Object.keys(ROUTE_TAB).find(k=>ROUTE_TAB[k]===tab)||'cover');
  if(typeof activeDay!=='number')return '#cover';
  const sub=Object.keys(ROUTE_SUB).find(k=>ROUTE_SUB[k]===activeSubTabStore[activeDay]);
  return '#day-'+days[activeDay].date.replace('/','-')+(sub?'-'+sub:'');
}
/* 一個動作可能連續切分頁又切日期：等這一輪做完再記一筆 */
function routeTouch(){
  if(_routeQueued||_routeQuiet)return;_routeQueued=true;
  queueMicrotask(()=>{_routeQueued=false;if(_routeQuiet)return;const h=routeNow();routeTitle();if(h!==(location.hash||"#cover")){history.pushState({y:0},"",h);_routeLast=h;}});
}
function routeTitle(){
  const base='沿著金色的風旅行｜2027 紐西蘭南島',h=routeNow(),d=/^#day/.test(h)&&days[activeDay];
  document.title=d?`${d.date} ${d.title}｜沿著金色的風旅行`:({'#overview':'總覽｜','#guide':'指南｜','#weather':'天氣｜'}[h]||'')+base;
}
function routeApply(hash){
  const m=String(hash||'').match(/^#day-(\d{1,2})-(\d{1,2})(?:-(\w+))?$/);
  _routeQuiet=true;
  try{
    if(m){
      const i=planDays().find(x=>days[x].date===`${+m[1]}/${+m[2]}`);
      if(i==null)setTab('cover');
      else{activeSubTabStore[i]=ROUTE_SUB[m[3]]||'main';setTab('itinerary');setActiveDay(i);if(m[3]==='weather')switchSubTab(i,'weather');}
    }else setTab(ROUTE_TAB[String(hash||'').slice(1)]||'cover');
    routeTitle();
  }finally{_routeQuiet=false;}
}
/* 目前捲到哪、搜尋了什麼，記在這一頁的瀏覽紀錄裡，按上一頁才回得來 */
function routeState(){const s=searchState;return {y:Math.round(scrollY),...(s.q||s.type||s.book?{s:{q:s.q,type:s.type,book:s.book}}:{})};}
function routeSave(){clearTimeout(_routeSaveT);try{history.replaceState(routeState(),'');}catch(e){}}
function routeSearch(st){
  const s=st&&st.s,at=document.body.classList.contains('at-cover');if(!at&&!s)return;
  Object.assign(searchState,s||{q:'',type:'',book:''});if(at)runGlobalSearch(searchState.q);
}
function routeScroll(y){const go=()=>window.scrollTo({top:y||0,behavior:'instant'});requestAnimationFrame(()=>requestAnimationFrame(go));if(y)setTimeout(()=>{if(Math.abs(scrollY-y)>40)go();},350);}
/* 有視窗開著時，按上一頁先關視窗 */
function routeCloseSheet(){
  if(document.getElementById('toolsSheet')){closeToolsSheet();return true;}
  if(document.getElementById('attachModal').classList.contains('active')){closeAttachModal();return true;}
  if(document.getElementById('spotEditModal').classList.contains('active')){closeSpotEditModal();return true;}
  for(const id of ['photoPosModal','storagePanel'])if(document.getElementById(id)){document.getElementById(id).remove();return true;}
  if(document.getElementById('formModal')){closeFormModal();return true;}
  if(document.getElementById('mamaModal')){closeMama();return true;}
  return false;
}
let _routeLast='';
function routeInit(){
  history.scrollRestoration='manual';
  if(/^#(day-|cover$|overview$|guide$|weather$)/.test(location.hash)){const y=(history.state&&history.state.y)||0;routeApply(location.hash);routeSearch(history.state);routeScroll(y);}
  _routeLast=location.hash;
  addEventListener('popstate',e=>{
    if(location.hash===_routeLast)return;
    if(routeCloseSheet()){history.pushState(null,'',_routeLast||'#cover');return;}
    _routeLast=location.hash;routeApply(location.hash);routeSearch(e.state);routeScroll(e.state&&e.state.y);
  });
  addEventListener('scroll',()=>{clearTimeout(_routeSaveT);_routeSaveT=setTimeout(()=>{try{_routeLast=location.hash;history.replaceState(routeState(),'');}catch(e){}},180);},{passive:true});
}

/* ---------- 搜尋：比對名稱→簡介與標籤→內文，附類型與預約篩選 ----------
   日期的地區名不算進每張卡，否則搜 Cromwell 會跑出同一天的 Millbrook。 */
const SEARCH_ALIAS=[['箭鎮','arrowtown'],['皇后鎮','queenstown'],['基督城','christchurch'],['植物園','botanic'],['藍湖','blue lake']];
const SEARCH_TYPES=[['spot','景點'],['stay','住宿'],['move','交通'],['shop','採買']],SEARCH_BOOK=[['booked','已訂'],['todo','未訂']];
const searchState={q:'',type:'',book:''};
function docForItem(it){
  return docForKey(it.key);
}
function searchItems(){
  const seen=new Set(),out=[];
  allSearchableSpots().forEach(it=>{
    if(/^transport-\d+$/.test(it.key))return;
    const type=it.flight||it.listType==='transport'?'move':it.cat==='hotel'?'stay':it.cat==='shopping'?'shop':'spot';
    if(type==='stay'){if(seen.has(it.name))return;seen.add(it.name);}
    const book=bookingStatus(it.key);
    out.push({...it,type,book,name:it.cat==='hotel'?cleanStay(it.name):it.name,f:[it.name,[it.desc,...(it.tags||[])].join(' '),it.more||'']});
  });
  /* 每段車程一筆，只列真的有提到的那一段 */
  planDays().forEach(i=>((transportPlans[i]||{}).routes||[]).forEach(r=>{if(!/航|星宇|國內線/.test(r.mode))out.push({dayIdx:i,key:'transport-'+i,listType:'transport',type:'move',book:'',name:`${r.from} → ${r.to}`,desc:[noEmo(r.mode),r.time,r.note].filter(Boolean).join('・'),f:[`${r.from} ${r.to}`,`${r.mode} ${r.note}`,'']});}));
  planDays().forEach(i=>(DAY_EXTRA[days[i].date]||[]).forEach(([t,d])=>out.push({dayIdx:i,key:'extra',listType:'main',type:'spot',book:'',name:t,desc:'補充與避雷',f:[t,'',d]})));
  docsData.forEach(d=>{if(/租車/.test(d.t))out.push({doc:true,type:'move',book:d.confirmed?'booked':'todo',name:d.t,desc:d.s,f:[d.t,d.s,'']});});
  return out;
}
function searchRun(){
  const {q,type,book}=searchState,terms=q.toLocaleLowerCase('zh-Hant').split(/\s+/).filter(Boolean);
  const alts=t=>{const a=[t];SEARCH_ALIAS.forEach(([x,y])=>{if(t.includes(x))a.push(y);else if(y===t)a.push(x);});return a;};
  const res=[];
  searchItems().forEach((it,n)=>{
    if(type&&it.type!==type)return;if(book&&it.book!==book)return;
    let score=0;
    for(const t of terms){const hit=it.f.findIndex(f=>alts(t).some(a=>f.toLocaleLowerCase('zh-Hant').includes(a)));if(hit<0)return;score+=[100,30,5][hit];}
    res.push({it,score,n});
  });
  /* 名稱或簡介就找得到時，不列只在內文順帶提到的 */
  const best=Math.max(0,...res.map(r=>r.score));
  return res.filter(r=>best<30||r.score>=30).sort((a,b)=>b.score-a.score||a.n-b.n).map(r=>r.it);
}
function searchMark(t){
  const s=escHtml(t),q=searchState.q.split(/\s+/).filter(Boolean).map(x=>escHtml(x).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
  return q.length?s.replace(new RegExp('('+q.join('|')+')','gi'),'<mark>$1</mark>'):s;
}
function searchRender(){
  const {q,type,book}=searchState,on=!!(q||type||book);
  document.querySelectorAll('.gs-x').forEach(b=>b.hidden=!on);
  document.querySelectorAll('.gs-filter button').forEach(b=>{const a=b.dataset.t?b.dataset.t===type:b.dataset.b===book;b.classList.toggle('on',a);b.setAttribute('aria-pressed',a);});
  const targets=document.querySelectorAll('.global-search-results');
  if(!on){targets.forEach(el=>{el.classList.remove('open');el.innerHTML='';});return;}
  const list=searchRun(),IC={spot:'pin',stay:'bed',move:'car',shop:'cart'};
  const html=(list.length?`<p class="gs-count">${list.length} 筆</p>`:'')+(list.map(it=>`<button class="search-result-item" type="button" onclick="${it.doc?'searchGoDocs()':`jumpToSearchResult(${it.dayIdx},'${it.key}','${it.listType}')`}">${ic(it.flight?'plane':it.doc?'key':IC[it.type])}<span class="search-result-copy"><strong>${searchMark(it.name)}</strong><small>${it.doc?'':`${days[it.dayIdx].date}（${days[it.dayIdx].weekday}）　`}${searchMark(it.desc||'')}</small></span>${it.book?`<em class="gs-book ${it.book}">${it.book==='booked'?'已訂':'未訂'}</em>`:''}</button>`).join('')||`<div class="search-empty">${q?`找不到「${escHtml(q)}」`:'沒有符合的項目'}${type||book?'，試試取消篩選':''}</div>`);
  targets.forEach(el=>{el.innerHTML=html;el.classList.add('open');});
  clearTimeout(_routeSaveT);_routeSaveT=setTimeout(()=>{if(document.body.classList.contains('at-cover'))routeSave();},180);
}
function runGlobalSearch(raw){
  searchState.q=String(raw||'').trim();
  document.querySelectorAll('#globalSearchDesktop,#globalSearchMobile').forEach(i=>{if(i.value!==raw)i.value=raw;});
  searchRender();
}
function searchFilter(b){const k=b.dataset.t?'type':'book',v=b.dataset.t||b.dataset.b;searchState[k]=searchState[k]===v?'':v;searchRender();}
function searchReset(){searchState.type=searchState.book='';runGlobalSearch('');}
function searchGoDocs(){routeSave();setTab('route');const s=document.querySelector('.voucher-section');s.open=true;setTimeout(()=>s.scrollIntoView({behavior:'smooth',block:'start'}),80);}

/* ---------- 四月歷史平均（NIWA 1991–2020，2026-12-29 查 Figure.NZ 上的 NIWA 資料） ----------
   只有這五個地方有官方測站，其他地點用最近的測站參考。 */
const APRIL=[
  {st:'基督城',hi:17.2,lo:6.6,rain:57.5,frost:3.6,at:['Christchurch','Akaroa'],wear:'薄外套加長袖；Akaroa 海邊和山頂風大，多帶防風外套。'},
  {st:'Timaru',hi:15.6,lo:6.7,rain:49.3,frost:1.9,at:['Geraldine'],wear:'平原早晚溫差大，車上放一件外套。'},
  {st:'Lake Tekapo',hi:15.3,lo:3.5,rain:51,frost:13.7,at:['Fairlie','Twizel','Otematata','Omarama'],wear:'清晨很冷，常常結霜。羽絨外套、毛帽、手套都要。'},
  {st:'Alexandra',hi:16.7,lo:4.1,rain:22,frost:7.4,at:['Clyde'],wear:'乾燥、少雨，白天太陽大，早晚很冷。洋蔥式穿搭。'},
  {st:'皇后鎮',hi:15.2,lo:4.5,rain:57.5,frost:5.9,at:['Arrowtown','Queenstown'],wear:'山谷清晨冷，中午可以脫外套；帶雨具。'}
];
const stName=s=>s+(/[a-z]$/.test(s)?" ":"")+"測站";
const aprilFor=k=>APRIL.find(a=>a.at.includes(k));
/* 紐西蘭現在的季節；出發前 7 天到旅途中，即時天氣才真的有用 */
function liveWeatherNote(){
  const n=daysUntil('2027-04-04');
  if(tripTodayIndex()>=0)return {near:true,text:'旅途中，以現在的天氣為準'};
  if(n>=0&&n<=7)return {near:true,text:'快出發了，可以開始參考'};
  const m=new Date(Date.now()+12*3600000).getUTCMonth()+1,s=m===12||m<3?'夏季':m<6?'秋季':m<9?'冬季':'春季';
  return {near:false,text:`現在是${s}，僅供參考`};
}
function renderApril(){
  const el=document.getElementById('aprilList');if(!el)return;
  el.innerHTML=APRIL.map(a=>`<div class="ap-row"><div class="ap-top"><b>${a.at.map(k=>CITIES[k].label).join('、')}</b><span class="ap-t"><strong>${Math.round(a.hi)}°</strong><i>／</i>${Math.round(a.lo)}°</span></div><p class="ap-meta"><span>${ic('rain')}整月雨量約 ${Math.round(a.rain)} mm</span><span>${ic('snow')}約 ${Math.round(a.frost)} 天結霜</span></p><p class="ap-wear">${escHtml(a.wear)}</p><small>${stName(a.st)}</small></div>`).join('');
  const n=liveWeatherNote(),d=document.getElementById('liveWeatherBox');
  document.querySelectorAll('.live-note').forEach(e=>e.textContent=n.text);
  document.querySelectorAll('.city-n').forEach(e=>e.textContent=cityKeys().length);
  if(d&&n.near)d.open=true;
}
function dayWeatherPanelHTML(i){
  const d=days[i],fly=['4/4','4/18'].includes(d.date),cities=fly?[]:DAY_CITIES[i]||[],note=liveWeatherNote();
  if(fly)return `<div class="day-panel dw2"><p class="dp-note">今天人在台灣或飛機上，出門前看台灣的天氣就好。</p></div>`;
  const avg=cities.map(k=>{const a=aprilFor(k),sm=(daySunText(i,k)||'').match(/日出\s*(\d{1,2}:\d{2}).*日落\s*(\d{1,2}:\d{2})/);
    return `<div class="ap-row"><div class="ap-top"><b>${escHtml(CITIES[k].label)}</b><span class="ap-t"><strong>${Math.round(a.hi)}°</strong><i>／</i>${Math.round(a.lo)}°</span></div><p class="ap-meta">${sm?`<span>${ic('sunrise')}日出 ${sm[1]}</span><span>${ic('sunset')}日落 ${sm[2]}</span>`:''}</p><small>四月平均，${stName(a.st)}</small></div>`;}).join('');
  const live=cities.map(k=>{
    const e=weatherEntryFor(k),cw=e&&e.data&&e.data.current,yr=`<a class="dw-tenki2" href="${escAttr(TENKI_LINKS[k]||'https://www.yr.no/en')}" target="_blank" rel="noopener">yr.no 預報</a>`;
    if(!cw)return `<div class="lw-row"><b>${escHtml(CITIES[k].label)}</b><span>尚未取得</span>${yr}</div>`;
    const when=e.fetchedAt?new Date(e.fetchedAt).toLocaleString('zh-TW',{hour12:false,month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'';
    return `<div class="lw-row"><b>${escHtml(CITIES[k].label)}</b><span>${wxImgHTML(cw.weather_code,cw.wind_speed_10m)} ${Math.round(cw.temperature_2m)}°　${wmoInfo(cw.weather_code)[1]}　風 ${Math.round(cw.wind_speed_10m)} km/h</span>${yr}${when?`<small>${when} 更新</small>`:''}</div>`;
  }).join('');
  return `<div class="day-panel dw2">${avg}<details class="lw-box"${note.near?' open':''}><summary><b>現在的即時天氣</b><small>${note.text}</small></summary>${live}<button type="button" class="dp-btn" onclick="refreshDayWeather()">更新即時天氣</button></details><button type="button" class="dp-link" onclick="setTab('weather')">看全部地點的天氣</button></div>`;
}

/* ---------- 日期列：左右還有日期時，邊緣淡出並出現箭頭 ---------- */
function dayStripHints(){
  const s=document.getElementById('dayScroll');if(!s)return;
  s.classList.toggle('more-l',s.scrollLeft>6);s.classList.toggle('more-r',s.scrollLeft<s.scrollWidth-s.clientWidth-6);
}
function dayStripMove(n){document.getElementById('dayScroll').scrollBy({left:n*200,behavior:'smooth'});}
document.addEventListener('DOMContentLoaded',()=>{
  const s=document.getElementById('dayScroll');if(s)s.addEventListener('scroll',dayStripHints,{passive:true});
  addEventListener('resize',dayStripHints);
});

/* ---------- 入住／退房時間：訂好才填；換住宿那天提醒退房 ---------- */
const stayTime=(key,f)=>currentFieldValue(key,f,null)||'';
function stayInText(i){
  const s=dayStays(i)[0];if(!s||dayStays(i-1).some(x=>x.name===s.name))return '';
  const t=stayTime(s.key,'cin');return t?`<small class="stay-in">${escHtml(t)} 後入住</small>`:'';
}
function stayOutHTML(i){
  const now=dayStays(i).map(s=>s.name);
  return dayStays(i-1).filter(s=>!now.includes(s.name)&&stayTime(s.key,'cout')).map(s=>`<div class="pg-out">${ic('key')}<small>退房</small><b>${escHtml(stayTime(s.key,'cout'))} 前，${escHtml(s.name.replace('（待訂）',''))}</b></div>`).join('');
}
function editStayTimes(i,key){
  const s=dayStays(i).find(x=>x.key===key);if(!s)return;
  openFormModal({title:'入住／退房時間：'+s.name,fields:[{id:'cin',label:'最早入住（例 15:00）',value:stayTime(key,'cin')},{id:'cout',label:'最晚退房（例 10:00）',value:stayTime(key,'cout')}],onSave:v=>{
    const fix=x=>{const m=/^(\d{1,2})[:：]?(\d{2})$/.exec(x.trim());return !x.trim()?'':m&&+m[1]<24&&+m[2]<60?m[1].padStart(2,'0')+':'+m[2]:null;},a=fix(v.cin||''),b=fix(v.cout||'');
    if(a==null||b==null){alert('時間請寫成 15:00 這樣');return false;}
    /* 連住的每一晚一起改 */
    planDays().forEach(n=>dayStays(n).filter(o=>o.name===s.name).forEach(o=>[['cin',a],['cout',b]].forEach(([f,x])=>{const k=fieldOverrideKey(o.key,f);if(x)fieldOverrideStore[k]=x;else delete fieldOverrideStore[k];})));
    persistFieldOverrides();renderDayContent();}});
}

/* ---------- 左右滑動換日期 ----------
   地圖、輸入欄、可以橫向捲動的區塊、螢幕邊緣（手機的返回手勢）都不算 */
document.addEventListener('DOMContentLoaded',()=>{
  const box=document.getElementById('dayContent');if(!box)return;let st=null;
  const skip=t=>{for(let e=t;e&&e!==box;e=e.parentElement){
    if(/^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(e.tagName)||e.isContentEditable||e.classList?.contains('dm-box'))return true;
    if(e.scrollWidth>e.clientWidth+4&&/(auto|scroll)/.test(getComputedStyle(e).overflowX))return true;}
    return false;};
  box.addEventListener('touchstart',e=>{
    st=null;const t=e.touches[0];if(e.touches.length!==1||typeof activeDay!=='number'||t.clientX<24||t.clientX>innerWidth-24||skip(e.target))return;
    st={x:t.clientX,y:t.clientY,at:Date.now()};
  },{passive:true});
  box.addEventListener('touchmove',e=>{if(!st)return;const t=e.touches[0],dx=Math.abs(t.clientX-st.x),dy=Math.abs(t.clientY-st.y);if(e.touches.length>1||(dy>14&&dy>dx))st=null;},{passive:true});
  box.addEventListener('touchcancel',()=>{st=null;},{passive:true});
  box.addEventListener('touchend',e=>{
    if(!st)return;const t=e.changedTouches[0],dx=t.clientX-st.x,dy=t.clientY-st.y,ms=Date.now()-st.at;st=null;
    if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*2||ms>800||String(getSelection()))return;
    swipeDay(dx<0?1:-1);
  },{passive:true});
});
function swipeDay(dir){
  const l=planDays(),n=l[l.indexOf(activeDay)+dir];
  if(n==null){showToast(dir<0?'已經是第一天':'已經是最後一天');return;}
  /* 停在同一個分頁，例如連續看每天的路線圖 */
  activeSubTabStore[n]=activeSubTabStore[activeDay];setActiveDay(n);
  const b=document.getElementById('dayContent'),c=dir>0?'day-in-r':'day-in-l';b.classList.remove('day-in-l','day-in-r');void b.offsetWidth;b.classList.add(c);setTimeout(()=>b.classList.remove(c),320);
}
