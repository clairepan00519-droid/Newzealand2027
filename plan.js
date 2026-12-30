/* =====================================================================
   nz25：預約清單（封面、收藏面板、指南、總覽、搜尋都讀同一份）、今日必備、
   頂端日期、起點到終點的導航、指南的只看模式。
   在 app.js 之前載入；這裡只有函式和資料，用到 app.js 的東西都在執行時才讀。
   ===================================================================== */

/* ---------- 航班 ----------
   時間照機票；國內線的班號和時間由家人在網站上填，填了之後每日時間、交通、總覽一起變。 */
const FLIGHT_BASE={
  '去程 台北 → 奧克蘭 JX183':{day:'4/4',no:'JX183',dep:'4/4（日）20:50',arr:'4/5（一）16:10',tdep:'桃園機場 第一航廈',tarr:'奧克蘭機場 國際航廈',via:'雪梨 4/5 08:10–11:05，不能走出機場'},
  '國內線 奧克蘭 → 基督城':{day:'4/5',dom:1,no:'NZ569',dep:'20:00',arr:'21:25',tdep:'奧克蘭機場 國內航廈',tarr:'基督城機場（只有一棟航廈）',date:'4/5（一）',plan:'20:00 起飛'},
  '國內線 皇后鎮 → 奧克蘭':{day:'4/17',dom:1,no:'',dep:'12:15',arr:'14:05',tdep:'皇后鎮機場（只有一棟航廈）',tarr:'奧克蘭機場 國內航廈',date:'4/17（六）',plan:'12:15 起飛'},
  '回程 奧克蘭 → 台北 JX184':{day:'4/17',no:'JX184',dep:'4/17（六）17:30',arr:'4/18（日）04:15',tdep:'奧克蘭機場 國際航廈',tarr:'桃園機場 第一航廈',via:'雪梨 4/17 19:05–20:35'}
};
const FLIGHT_FIELDS=['no','dep','arr','tdep','tarr'];
function flightInfo(d){const b=FLIGHT_BASE[d&&d.t];if(!b)return null;const o={...b};FLIGHT_FIELDS.forEach(f=>{if(d[f])o[f]=d[f];});return o;}
function flightDoc(re){return docsData.find(d=>FLIGHT_BASE[d.t]&&re.test(d.t))||null;}
const hhmm=s=>(String(s||'').match(/(\d{1,2}:\d{2})(?!.*\d{1,2}:\d{2})/)||[])[1]?.padStart(5,'0')||'';
function flightRowsHTML(d){
  const f=flightInfo(d),row=(k,v,miss)=>`<div class="flight-row"><span>${k}</span><span${v?'':' class="is-miss"'}>${escHtml(v||miss)}</span></div>`;
  return row('航班',f.no?(f.dom?f.no:`星宇 ${f.no}`):'','班號待確認，看訂票信')+row('起飛',f.dep?(f.dom?`${f.date} ${f.dep}`:f.dep):'',`${f.date}・時間待填`)+(f.tdep?row('出發航廈',f.tdep):'')+(f.via?row('中途停留',f.via):'')+row('抵達',f.arr?(f.dom?`${f.date} ${f.arr}`:f.arr):'','時間待填')+(f.tarr?row('抵達航廈',f.tarr):'');
}
function renderFlights(){
  const el=document.getElementById('flightList');if(!el)return;
  el.innerHTML=docsData.map((d,i)=>FLIGHT_BASE[d.t]?`<button type="button" class="flight-box" onclick="openBooking('doc:${i}')"><span class="ftitle">${ic('plane')} ${escHtml(d.t.replace(/ JX\d+$/,''))}${bkChip(d.confirmed)}</span>${flightRowsHTML(d)}</button>`:'').join('');
}
/* 國內線填好時間後，每日時間表跟著改 */
function timelineWithFlights(text,date){
  const re=date==='4/5'?/基督城$/:date==='4/17'?/^國內線.*奧克蘭$/:null;if(!re)return text;
  const d=flightDoc(re),f=d&&flightInfo(d);if(!f)return text;
  const dep=hhmm(f.dep),arr=hhmm(f.arr),name=f.no?`國內線 ${f.no}`:'國內線';
  let out=text.split('\n').map(l=>{
    if(/國內線(最晚)?起飛/.test(l))return `${dep||l.slice(0,5)} fly ${dep?`${name} 起飛`:date==='4/5'?`${name} 起飛`:'國內線最晚起飛時間'}｜${dep?f.tdep:'已訂，時間還沒填'}`;
    if(arr&&(date==='4/5'?/抵達基督城/:/抵達奧克蘭/).test(l))return arr+l.slice(5);
    return l;});
  if(date==='4/5'&&arr){const m=tlMin(arr)+40,t=m<1440?String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'):'23:59';out=out.map(l=>/ in 入住/.test(l)?t+l.slice(5):l);}
  return out.map((l,n)=>[l,n]).sort((a,b)=>a[0].slice(0,5).localeCompare(b[0].slice(0,5))||a[1]-b[1]).map(x=>x[0]).join('\n');
}

/* ---------- 住宿：名稱、地址、入住時間存在當晚的住宿卡，連住的每一晚一起改 ---------- */
const STAY_WORD=/基督城|Akaroa|Geraldine|Twizel|Clyde|Millbrook/;
const cleanStay=n=>String(n||'').replace(/（待訂）|\(待訂\)/g,'').trim();
function stayKeysFor(d){
  const w=((d&&d.t||'').match(STAY_WORD)||[])[0];if(!w||FLIGHT_BASE[d.t]||/租車/.test(d.t))return [];
  const out=[];planDays().forEach(i=>(days[i].moreSpots||[]).forEach((s,j)=>{if(s.cat==='hotel'&&s.name.includes(w))out.push(`d${i}-s${j}`);}));return out;
}
function stayInfo(d){
  const k=stayKeysFor(d)[0];if(!k)return null;
  return {key:k,name:currentFieldValue(k,'name',null)||'',addr:currentFieldValue(k,'mapQuery',null)||'',cin:currentFieldValue(k,'cin',null)||'',cout:currentFieldValue(k,'cout',null)||''};
}
function docForKey(key){
  const m=String(key).match(/^d(\d+)-([ms])(\d+)$/);if(!m||!days[m[1]])return null;
  const s=(m[2]==='m'?days[m[1]].spots:days[m[1]].moreSpots||[])[m[3]];if(!s)return null;
  if(s.flight)return /JX\d+/.test(s.name)?flightDoc(new RegExp(s.name.match(/JX\d+/)[0])):flightDoc(/基督城/.test(s.name)?/基督城$/:/^國內線.*奧克蘭$/);
  if(s.cat==='hotel'){const w=(s.name.match(STAY_WORD)||[])[0];return w?docsData.find(d=>d.t.startsWith(w))||null:null;}
  return null;
}

/* ---------- 預約清單 ---------- 景點編號:[說明, 電話, 是不是選配] */
const SPOT_BOOK={
  'd50-m1':['Black Cat 遊船','13:30 開船，提早 30 分鐘報到','',1],
  'd54-s0':['Olivers 晚餐','每天 18:00 起，先訂位','034492805'],
  'd55-m1':['Pitches Store 午餐','先打電話確認當天有開','034473240'],
  'd57-m3':['Gibbston Valley 午餐','午餐 12:00–15:00，建議先訂','+6434426910']
};
const BOOK_FIRST=[/^Millbrook/,/^Twizel/,/^Clyde/];
function bookingStatus(key){
  const d=docForKey(key);if(d)return d.confirmed?'booked':'todo';
  const s=marksFor(key).status;if(s)return s==='todo'?'todo':'booked';
  return SPOT_BOOK[key]&&spotShown(key)?'todo':'';
}
function spotShown(key){const s=spotByKey(key),i=spotDayOf(key);return !!s&&i!=null&&inPlan(i)&&!(hiddenFixedSpotsStore[i]||[]).includes(key);}
function bookingList(){
  const out=[];
  docsData.forEach((d,i)=>{
    const f=flightInfo(d),st=f?null:stayInfo(d);
    const m=!f&&!st&&String(d.s||'').match(/(\d{1,2}\/\d{1,2})/);
    const day=f?planDays().find(x=>days[x].date===f.day):st?+st.key.match(/\d+/)[0]:m?planDays().find(x=>days[x].date===m[1]):null;
    const sub=f?[f.no||'班號待確認，看訂票信',f.dep?`${f.dom?f.date+' ':''}${f.dep} 起飛`:`${f.date}・${f.plan}`].join('・'):st?[d.s,st.name].filter(Boolean).join('・'):d.s;
    out.push({id:'doc:'+i,kind:f?'flight':st?'stay':/租車/.test(d.t)?'car':'other',icon:f?'plane':st?'bed':'key',title:st&&st.name?st.name:d.t.replace(/（.*優先）/,''),sub,booked:!!d.confirmed,day:day??null,pri:BOOK_FIRST.findIndex(r=>r.test(d.t))});
  });
  const keys=new Set([...Object.keys(SPOT_BOOK).filter(spotShown),...Object.keys(marksStore).filter(k=>marksStore[k].status&&!docForKey(k))]);
  const t=markTargets();
  keys.forEach(k=>{
    const x=t.get(k),b=SPOT_BOOK[k];if(!x)return;
    const day=x.dayIdx??null,m=marksFor(k);
    out.push({id:'spot:'+k,kind:'spot',icon:'food',title:b?b[0]:x.name,sub:[day!=null?`${days[day].date}（${days[day].weekday}）`:'',b&&b[3]?'選配':'',m.info||(b?b[1]:'')].filter(Boolean).join('・'),tel:b&&b[2],booked:bookingStatus(k)==='booked',day,pri:-1});
    if(/Black Cat/.test(b&&b[0]||''))out[out.length-1].icon='pin';
  });
  const o=b=>b.pri<0?99:b.pri;
  return out.map((b,n)=>({...b,n})).sort((a,b)=>a.booked-b.booked||(a.booked?0:o(a)-o(b))||(a.day??99)-(b.day??99)||a.n-b.n);
}
const bkChip=on=>`<em class="bk-chip ${on?'booked':'todo'}">${on?'已訂':'未訂'}</em>`;
function bkRowHTML(b){
  return `<div class="bk-row"><button type="button" class="bk-main" onclick="openBooking('${jsQuote(b.id)}')">${ic(b.icon)}<span><b>${escHtml(b.title)}</b>${bkChip(b.booked)}<small>${escHtml(b.sub)}</small></span></button><button type="button" class="bk-set edit-only" onclick="setBooking('${jsQuote(b.id)}',${!b.booked})">${b.booked?'改回未訂':'標成已訂'}</button></div>`;
}
let _bkAll=false;
function bookCardHTML(where){
  const l=bookingList(),todo=l.filter(b=>!b.booked),done=l.length-todo.length;
  const short=where==='cover'&&!_bkAll&&todo.length>4,show=short?todo.slice(0,3):todo;
  return `<div class="bk-head"><h3>${ic('list')} 還沒訂的</h3><p><b>${todo.length}</b> 項未訂<i></i>${done} 項已訂</p></div>
    ${show.map(bkRowHTML).join('')||'<p class="bk-none">全部都訂好了！</p>'}
    <div class="bk-foot">${short?`<button type="button" onclick="_bkAll=true;renderBookCards()">看全部 ${todo.length} 項未訂</button>`:''}<button type="button" onclick="openMarksPanel('booked')">看已訂的 ${done} 項</button></div>`;
}
function renderBookCards(){
  ['cover','guide'].forEach(w=>{const el=document.getElementById(w+'Book');if(el)el.innerHTML=bookCardHTML(w);});
}
/* 任何一邊改了狀態，所有地方一起重畫 */
function refreshBookings(){
  renderBookCards();renderFlights();renderDocsList();renderMarksBar();
  if(typeof activeDay==='number'&&document.getElementById('view-itinerary').classList.contains('active'))safeRenderDayContent();
  if(document.querySelector('.global-search-results.open'))searchRender();
  const p=document.querySelector('#formModal .mk-tab.on');if(p)openMarksPanel(p.dataset.tab);
}
function setBooking(id,on){
  if(currentUiMode()!=='edit')return;
  const doc=id.match(/^doc:(\d+)$/),key=id.replace(/^spot:/,'');
  let undo,name;
  if(doc){const d=docsData[+doc[1]];if(!d)return;const old=!!d.confirmed;d.confirmed=!!on;persistDocs();name=d.t.replace(/（.*優先）/,'');undo=()=>{const x=docsData.find(y=>y.id===d.id&&y.t===d.t)||d;x.confirmed=old;persistDocs();refreshBookings();};}
  else{const old=marksFor(key).status||'';setMark(key,{status:on?'booked':'todo'});name=(SPOT_BOOK[key]||[markLabel(key)])[0];undo=()=>{setMark(key,{status:old});refreshBookings();};}
  refreshBookings();offerUndo(`「${name}」改成${on?'已訂':'未訂'}了`,undo);
}
/* 住宿訂好、也填了名稱或地址，才給導航；沒訂的只寫「還沒訂」 */
function stayReady(key){const d=docForKey(key);return d?!!d.confirmed&&!!(currentFieldValue(key,'mapQuery',null)||cleanStay(currentFieldValue(key,'name',null)||'')):true;}
const CAR_FIELDS=[['co','租車公司','例：Apex、GO Rentals'],['pick','取車櫃檯（4/6 基督城機場）','例：入境大廳，或要搭接駁車'],['drop','還車櫃檯（4/17 皇后鎮機場）','例：航廈外停車場'],['tel','租車公司電話','訂車信上的號碼']];
/* 只看模式：看資料，不能改。要改先按「進入編輯模式」並確認 */
function showBooking(id){
  const doc=id.match(/^doc:(\d+)$/),key=id.replace(/^spot:/,''),row=(k,v,miss)=>`<div class="flight-row"><span>${k}</span><span${v?'':' class="is-miss"'}>${escHtml(v||miss)}</span></div>`;
  let title,html;
  if(doc){
    const d=docsData[+doc[1]];if(!d)return;const st=flightInfo(d)?null:stayInfo(d),sp=st&&spotByKey(st.key),car=/租車/.test(d.t);
    title=d.t.replace(/（.*優先）/,'');
    html=row('狀態',d.confirmed?'已訂':'','還沒訂')+(flightInfo(d)?flightRowsHTML(d):'')+(car?row('日期',d.s)+CAR_FIELDS.map(([k,l])=>row(l.replace(/（.*/,''),d[k],'還沒填')).join(''):'')
      +(st?row('日期',d.s)+row('飯店',cleanStay(st.name),'還沒填')+row('地址',st.addr,'還沒填')+row('入住',st.cin&&st.cin+' 後','還沒填')+row('退房',st.cout&&st.cout+' 前','還沒填'):'')
      +(d.note?row('備註',d.note):'')+(d.img?`<button type="button" class="bk-shot" onclick="openAttachModal('${escAttr(d.img)}')">${ic('image')} 看截圖</button>`:'')
      +(st&&stayReady(st.key)?`<a class="bk-shot" href="${escAttr(navLink(stayNav({key:st.key,nav:st.name}),+st.key.match(/\d+/)[0],st.key))}" target="_blank" rel="noopener">${ic('pin')} 導航</a>`:'')+(sp&&!d.confirmed?candsHTML(sp,st.key):'');
  }else{
    const b=bookingList().find(x=>x.id===id),m=marksFor(key);title=b?b.title:markLabel(key);
    html=row('狀態',bookingStatus(key)==='booked'?'已訂':'','還沒訂')+(b?row('說明',b.sub):'')+(m.remind?row('提醒',[m.remindDate,m.remind].filter(Boolean).join('　')):'')+(b&&b.tel?`<a class="bk-shot" href="tel:${escAttr(b.tel)}">${ic('phone')} 打電話</a>`:'');
  }
  openFormModal({title,fields:[{id:'v',type:'custom',label:'',html:`<div class="bk-info">${html}</div>`,noFocus:true}],saveText:'關閉',onSave:()=>true});
  const a=document.querySelector('#formModal .spot-edit-modal-actions');a.insertAdjacentHTML('afterbegin',`<button type="button" class="spot-edit-reset bk-edit">${ic('edit')} 我要修改</button>`);
  a.querySelector('.bk-edit').onclick=()=>{toggleUiMode();if(currentUiMode()==='edit')openBooking(id);};
}
/* 點一筆預約：只看模式看資料，編輯模式可以填 */
function openBooking(id){
  if(currentUiMode()!=='edit'){showBooking(id);return;}
  const doc=id.match(/^doc:(\d+)$/);
  if(!doc){editMarks(id.replace(/^spot:/,''));return;}
  const i=+doc[1],d=docsData[i];if(!d)return;
  const f=flightInfo(d),st=f?null:stayInfo(d),B=f&&FLIGHT_BASE[d.t];
  const fields=[{id:'ok',label:'狀態',type:'select',value:d.confirmed?'1':'',options:[{value:'',label:'未訂'},{value:'1',label:'已訂'}],noFocus:true}];
  if(f&&f.dom)fields.push({id:'no',label:'航班號碼',value:f.no,placeholder:'例：NZ 開頭加數字'},{id:'dep',label:`起飛時間（${f.date}）`,value:f.dep,placeholder:'例：19:30'},{id:'arr',label:'抵達時間',value:f.arr,placeholder:'例：20:55'},{id:'tdep',label:'出發航廈',value:f.tdep},{id:'tarr',label:'抵達航廈',value:f.tarr});
  else if(f)fields.push({id:'x',type:'custom',label:'',html:`<div class="bk-info">${flightRowsHTML(d)}<p>時間照機票，都是當地時間。航廈出發前再看一次航空公司公告。</p></div>`});
  if(st)fields.push({id:'name',label:'飯店名稱',value:cleanStay(st.name),placeholder:'訂好後填，例：Four Peaks Motel'},{id:'addr',label:'地址（導航會用這個）',value:st.addr,placeholder:'門牌和路名'},{id:'cin',label:'最早入住時間',value:st.cin,placeholder:'例：15:00'},{id:'cout',label:'最晚退房時間',value:st.cout,placeholder:'例：10:00'});
  if(/租車/.test(d.t))CAR_FIELDS.forEach(([k,l,p])=>fields.push({id:'c_'+k,label:l,value:d[k]||'',placeholder:p}));
  fields.push({id:'note',label:'備註（家人登入後都看得到）',type:'textarea',rows:2,value:d.note||''});
  const sp=st&&spotByKey(st.key);
  fields.push({id:'y',type:'custom',label:'',html:`<div class="bk-info">${d.img?`<button type="button" class="bk-shot" onclick="openAttachModal('${escAttr(d.img)}')">${ic('image')} 看截圖</button>`:''}${sp&&!st.name?candsHTML(sp,st.key):''}</div>`});
  openFormModal({title:d.t.replace(/（.*優先）/,''),fields,onSave:v=>{
    const time=x=>{const m=/^(\d{1,2})[:：]?(\d{2})$/.exec(String(x||'').trim());return !String(x||'').trim()?'':m&&+m[1]<24&&+m[2]<60?m[1].padStart(2,'0')+':'+m[2]:null;};
    const ts={};for(const k of ['dep','arr','cin','cout'])if(k in v&&(ts[k]=time(v[k]))===null){alert('時間請寫成 15:00 這樣');return false;}
    const x=docsData.find(y=>y.t===d.t)||d;
    x.confirmed=v.ok==='1';if(v.note)x.note=v.note;else delete x.note;
    if('c_co' in v)CAR_FIELDS.forEach(([k])=>{if(v['c_'+k])x[k]=v['c_'+k];else delete x[k];});
    if(B&&B.dom){const n={...v,...ts};FLIGHT_FIELDS.forEach(k=>{if(n[k]&&n[k]!==B[k])x[k]=n[k];else delete x[k];});}
    if(st){
      const old=st.name;
      stayKeysFor(d).forEach(k=>[['name',v.name],['mapQuery',v.addr||v.name],['cin',ts.cin],['cout',ts.cout]].forEach(([fd,val])=>{const kk=fieldOverrideKey(k,fd);if(val)fieldOverrideStore[kk]=val;else if(fd!=='name'||old)delete fieldOverrideStore[kk];}));
      persistFieldOverrides();
    }
    persistDocs();refreshBookings();if(typeof activeDay==='number')renderDayContent();showToast('存好了');
  }});
}

/* ---------- 今日必備 ---------- */
function mustGo(i){
  const rows=timelineRows(i),car=rows.findIndex(r=>/取車/.test(r.x)),go=rows.findIndex(r=>r.k==='go');
  const r=rows[car>=0&&(go<0||car<go)?car:go>=0?go:0];if(!r)return null;
  return {t:r.t,x:r.x.replace(/^退房出發$/,'退房出發'),n:r.n,icon:{go:'car',fly:'plane',in:'bed',at:'clock'}[r.k],lb:r.k==='go'?'出發':r.k==='fly'?'航班':'最早'};
}
/* 下一餐：旅途當天看現在幾點，其他日子列出當天第一餐，後面的寫在下面 */
function nextMeal(i){
  const m=timelineRows(i).filter(isMeal),d=new Date(),now=i===tripTodayIndex()?d.getHours()*60+d.getMinutes()-30:-1;
  const n=m.findIndex(r=>tlMin(r.t)>now);return n<0?{l:[],over:m.length>0}:{l:m.slice(n)};
}
const mealCut=x=>x.replace(/^(早餐|午餐|晚餐)：/,'$1　');
function mealHTML(i){
  const {l,over}=nextMeal(i),r=l[0],q=l.some(isDinner)&&MEAL_MAP[days[i].date];
  return `<div class="mu-row mu-meal">${ic('food')}<small>下一餐</small><p>${r?`<b>${r.t}</b>${escHtml(mealCut(r.x))}${r.n?`<span>${escHtml(r.n)}</span>`:''}${l.length>1?`<span class="mu-then">之後　${l.slice(1).map(x=>`<i>${x.t} ${escHtml(mealCut(x.x))}</i>`).join('')}</span>`:''}${q?`<a class="mu-link" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}" target="_blank" rel="noopener">看晚餐店家的營業時間</a>`:''}`:over?'今天的三餐都吃完了':'回到台灣再吃'}</p></div>`;
}
/* 取車、還車那天：公司和櫃檯 */
function carHTML(i){
  const back=days[i].date==='4/17';if(!back&&days[i].date!=='4/6')return '';
  const n=docsData.findIndex(d=>/租車/.test(d.t)),d=docsData[n];if(!d)return '';
  const row=timelineRows(i).find(r=>back?/還車/.test(r.x):/取車/.test(r.x));
  return `<div class="mu-row mu-bk">${ic('key')}<small>${back?'還車':'取車'}</small><div><button type="button" onclick="openBooking('doc:${n}')"><span><b>${row?row.t+'　':''}${escHtml(d.co||'租車公司還沒填')}</b>${bkChip(d.confirmed)}<small>櫃檯：${escHtml(d[back?'drop':'pick']||`${back?'皇后鎮':'基督城'}機場，位置等訂車後填`)}</small><small>${back?'先加滿油，還車後再進航廈':'帶駕照正本、國際駕照；檢查車況、拍照'}</small></span></button></div></div>`;
}
function mustHTML(i,stayHTML){
  const g=mustGo(i),l=bookingList().filter(b=>b.day===i&&b.kind!=='stay'&&b.kind!=='car');
  return `<section class="must"><h3>今日必備</h3>
    <div class="mu-row">${ic(g?g.icon:'clock')}<small>最早</small><p>${g?`<b>${g.t}</b>${escHtml(g.x)}${g.n?`<span>${escHtml(g.n)}</span>`:''}`:'今天沒有排時間'}</p></div>
    ${stayHTML}
    ${mealHTML(i)}
    ${carHTML(i)}
    ${l.length?`<div class="mu-row mu-bk">${ic('bell')}<small>預約</small><div>${l.map(b=>`<button type="button" onclick="openBooking('${jsQuote(b.id)}')"><span><b>${escHtml(b.title.replace(/ JX\d+$/,''))}</b>${bkChip(b.booked)}<small>${escHtml(b.sub.replace(/\d+\/\d+（.）・?/,''))}</small></span></button>`).join('')}</div></div>`:''}
  </section>`;
}

/* ---------- 頂端固定的日期與住宿地 ---------- */
function stayTown(i){
  const s=dayStays(i)[0];if(!s)return ['4/4','4/17'].includes(days[i].date)?'機上過夜':'回到家';
  const w=(((spotByKey(s.key)||{}).name||s.name).match(STAY_WORD)||[])[0];
  return '住 '+(w||cleanStay(s.name));
}
function renderCtx(){
  const el=document.getElementById('hdCtx');if(!el)return;
  const day=document.getElementById('view-itinerary').classList.contains('active')&&typeof activeDay==='number',t=tripTodayIndex(),i=day?activeDay:t;
  const n=daysUntil('2027-04-04');
  el.innerHTML=i>=0?`<b>${days[i].date}<i>週${days[i].weekday}</i></b><small>${escHtml(stayTown(i))}</small>`:`<b>${n>0?`還有 ${n} 天`:'旅程結束'}</b><small>${n>0?'4/4 出發':'2027.4.4–4.18'}</small>`;
  el.onclick=()=>{if(day)scrollTo({top:0,behavior:'smooth'});else if(i>=0)openDay(i);else setTab('cover');};
}

/* ---------- 導航：起點到終點 ----------
   旅途當天從「現在的位置」出發；其他日子從前一站出發，在家也看得到路線。 */
function gmPlace(v){v=String(v||'').trim();return /^[-+]?\d{1,3}\.\d+\s*[,，]/.test(v)?v.replace('，',','):navPlace(v);}
function prevPlace(i,key){
  if(typeof i!=='number'||!days[i])return '';
  const q=o=>currentFieldValue(o.key,'mapQuery',null)||o.spot.mapQuery||o.spot.name;
  const l=dayPlanList(i).filter(o=>!o.spot.flight&&!/休息$/.test(o.spot.name)),n=l.findIndex(o=>o.key===key);
  const before=key===null?null:n<0?l.slice(-1)[0]:l[n-1];
  if(before&&!/^https?:/.test(q(before)))return q(before);
  const date=days[i].date;if(date==='4/5'||date==='4/6')return 'Christchurch Airport';
  const s=dayStays(i-1)[0];return s?stayNav(s):'';
}
/* 還沒訂的住宿先導到鎮上 */
function stayNav(s){const o=currentFieldValue(s.key,'mapQuery',null);return o||(spotByKey(s.key)||{}).mapQuery||s.nav;}
function navLink(to,i,key,mode='driving'){
  const v=String(to||'').trim();if(/^https?:\/\//i.test(v))return v;
  const from=i===tripTodayIndex()?'':prevPlace(i,key),same=from&&gmPlace(from)===gmPlace(v);
  return `https://www.google.com/maps/dir/?api=1${from&&!same&&!/^https?:/.test(from)?`&origin=${encodeURIComponent(gmPlace(from))}`:''}&destination=${encodeURIComponent(gmPlace(v))}&travelmode=${mode}`;
}
const nearLink=(w,q)=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(`${w} near ${gmPlace(q)}`);
/* 停車提醒：只寫查得到的；其他就看地圖上的停車場 */
const PARK_NOTE={
  'd50-m1':'基督城市政府的舊資料寫，圖書館對面 Selwyn Avenue 的斜格停車位不限時。其他路邊大多限時，看現場牌子。',
  'd58-m1':'今天從 Lake Hayes 直接開來，10:00 前到。先看 Norfolk Street 一帶，停好就整天不要動。',
  'd58-m2':'車子跟早上停同一個地方，不用再找車位。',
  'd59-m2':'下午才到鎮上，車位多半滿了。車留在 Millbrook，搭計程車約 5 分鐘。'
};
function nearHTML(key,spot,q){
  if(spot.flight||spot.cat==='hotel'&&!stayReady(key)||spot.cat==='transport'||/休息$/.test(spot.name)||/^https?:/.test(q))return '';
  const n=currentFieldValue(key,'park',spot.park)||PARK_NOTE[key]||'';
  return `<div class="near"><b>${ic('car')} 停車、加油</b>${n?`<p>${escHtml(n)}</p>`:''}<span><a href="${escAttr(nearLink('parking',q))}" target="_blank" rel="noopener">附近停車場</a><a href="${escAttr(nearLink('petrol station',q))}" target="_blank" rel="noopener">附近加油站</a></span></div>`;
}
/* 每天可以加油的城鎮 */
const DAY_FUEL={'4/7':['Akaroa'],'4/8':['Akaroa','Ashburton','Geraldine'],'4/9':['Geraldine','Fairlie','Lake Tekapo','Twizel'],'4/10':['Twizel','Kurow'],'4/11':['Twizel','Omarama'],'4/12':['Alexandra'],'4/13':['Alexandra','Cromwell'],'4/14':['Cromwell'],'4/15':['Frankton Queenstown'],'4/16':['Frankton Queenstown'],'4/17':['Frankton Queenstown']};
const FUEL_ZH={'Frankton Queenstown':'Frankton（機場旁）','Lake Tekapo':'Tekapo'};
function fuelHTML(i){
  const l=DAY_FUEL[days[i].date];if(!l)return '';
  return `<div class="near"><b>${ic('car')} 今天可以加油的地方</b><span>${l.map(t=>`<a href="${escAttr(nearLink('petrol station',t))}" target="_blank" rel="noopener">${FUEL_ZH[t]||t}</a>`).join('')}</span></div>`;
}

/* ---------- 指南：平常只看，按了才能勾 ---------- */
function guideEditing(){return document.body.classList.contains('guide-on')||document.body.classList.contains('mode-edit');}
function setGuideMode(on){
  document.body.classList.toggle('guide-on',!!on);
  document.querySelectorAll('.gm-seg button').forEach((b,n)=>{const a=!!n===!!on;b.classList.toggle('on',a);b.setAttribute('aria-pressed',a);});
}
document.addEventListener('DOMContentLoaded',()=>{
  const v=document.getElementById('view-guide');if(!v)return;
  const stop=e=>{
    const t=e.target;if(guideEditing()||!t.closest)return;
    if(!t.closest('input,textarea,select,.td-check,.qty,.del,.td-acts,.td-add,.pack-add-trigger,.bk-set,.add-row'))return;
    e.preventDefault();e.stopPropagation();
    if(e.type==='click')offerUndoAs('現在是「只看」，不會誤改到','改成可以勾',()=>setGuideMode(true));
  };
  v.addEventListener('click',stop,true);v.addEventListener('change',stop,true);
});
/* 提示條上的按鈕換成別的字 */
function offerUndoAs(msg,label,fn){offerUndo(msg,fn);const b=document.getElementById('undoToastButton');b.textContent=label;}

/* ---------- 離線與同步的顯示 ---------- */
const SYNC_NAME={notes:'景點筆記',info_overrides:'景點補充資訊',field_overrides:'修改過的景點資料',photos:'上傳的照片',covers:'封面照片',custom_spots:'自己新增的景點',order:'景點順序',block_order:'卡片內容順序',route_maps:'上傳的路線圖',transport_extras:'交通補充',foliage_maps:'秋色地圖',pack:'行李清單',shop:'購物清單',rules:'旅遊規範',docs:'票券與住宿',hidden_fixed_spots:'隱藏的景點',transport_cards:'交通提醒',eatshop:'吃逛收藏',photo_pos:'照片位置',marks:'收藏與預約',livelinks:'即時路況連結',mama:'家人筆記',surprises:'小驚喜',tips_seen:'看過的小驚喜',eat_area:'吃逛分區',eat_plan:'吃逛排程',detail_covers:'展開後的大圖',hidden_orig:'隱藏的原圖',transport_custom:'自己新增的交通',eat_area_custom:'自訂分區',sub_spots:'小景點',spot_day:'改過日期的景點',eat_area_order:'分區順序',todos:'出發前待辦',reviews:'每日回顧'};
const syncName=k=>SYNC_NAME[k.replace('nzautumn_','')]||'其他資料';

/* ---------- Esc 關掉最上面的視窗 ---------- */
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  const a=document.getElementById('attachModal');
  if(a.classList.contains('active')){closeAttachModal();e.stopImmediatePropagation();return;}
  const all=[...document.querySelectorAll('.spot-edit-modal.active,.sheet-wrap,.mama-page,#spotDetailSheet,#surpriseCard')].filter(x=>x.offsetParent!==null||getComputedStyle(x).position==='fixed');
  const top=all.sort((x,y)=>(+getComputedStyle(x).zIndex||0)-(+getComputedStyle(y).zIndex||0)).pop();
  if(!top)return;
  e.stopImmediatePropagation();
  const x=top.querySelector('[data-close],.spot-edit-modal-close,.mama-back,[aria-label="關閉"]');
  if(x)x.click();else top.remove();
},true);

/* ---------- 不要露出完整信箱 ---------- */
function maskEmail(e){const [a,b]=String(e||'').split('@');return b?a.slice(0,2)+'***@'+b:a;}
/* 以前沒取名字時會自動用信箱前半段：顯示時遮起來 */
function dispName(n){n=String(n||'');return n.includes('@')?maskEmail(n):/^(?=.*\d)[\w.+-]{8,}$/.test(n)||n.length>5&&n===(myEmail().split('@')[0]||null)?n.slice(0,2)+'***':n;}

/* ---------- 緊急聯絡 ---------- */
const EMERGENCY=[['緊急求救','111','警察、消防、救護車都打這支，免費'],['免費健康諮詢 Healthline','0800 611 116','不確定要不要看醫生時先問，24 小時'],['台灣駐紐西蘭代表處','027 449 5300','護照遺失、重大事故；在威靈頓'],['台灣駐奧克蘭辦事處','027 271 2700','在奧克蘭機場轉機時出事打這支']];
function renderEmergency(){const e=document.getElementById('emergencyList');if(e)e.innerHTML=EMERGENCY.map(([t,n,d])=>`<a href="tel:${n.replace(/ /g,'')}">${ic('phone')}<span><b>${n}</b><strong>${t}</strong><small>${d}</small></span></a>`).join('');}
document.addEventListener('DOMContentLoaded',renderEmergency);
window.addEventListener('offline',()=>showToast('沒有網路了。行程、時間、電話照樣看得到；導航和即時天氣要等有網路'));

function lastSyncText(){let t=0;try{t=+localStorage.getItem('nzautumn_last_sync')||0;}catch(e){}return t?fmtTime(t):'還沒同步過';}

/* ---------- 交通分頁 ---------- */
function flightCardHTML(key){const d=docForKey(key);return d?`<div class="bk-info">${flightRowsHTML(d)}<button type="button" class="bk-see" onclick="openBooking('doc:${docsData.indexOf(d)}')">看完整資料</button></div>`:'';}
/* 國內線那一段：填了班號和時間就換成真的 */
function liveLeg(r){
  if(r.mode!=='國內線')return r;
  const f=flightInfo(flightDoc(/基督城/.test(r.to)?/基督城$/:/^國內線.*奧克蘭$/));if(!f)return r;
  return {...r,mode:f.no?`國內線 ${f.no}`:'國內線（已訂）',time:f.dep?`${f.dep} 起飛`:r.time,note:f.arr?`${f.arr} 抵達`:r.note};
}
const LEG_FROM={'基督城':'Christchurch','租車公司':'Christchurch Airport','基督城機場':'Christchurch Airport','植物園':'Christchurch Botanic Gardens','Hilltop':'Hilltop Lookout Banks Peninsula','Fairlie':'Fairlie Canterbury','Burkes Pass':'Burkes Pass Village','Tekapo':'Four Square Lake Tekapo','A：鮭魚場':'High Country Salmon Twizel','B：鮭魚場':'High Country Salmon Twizel','A 或 B':'','Clay Cliffs':'Clay Cliffs Omarama','Lindis Pass':'Lindis Pass Viewpoint','Kawarau Gorge':'Kawarau Bungy Centre','Gibbston':'Gibbston Valley Winery','Millbrook':'Millbrook Resort','Alexandra':'Alexandra Central Otago','Speargrass Flat Road':'Speargrass Flat Road Queenstown','奧克蘭國際航廈':'Auckland Airport International Terminal','奧克蘭國內航廈':'Auckland Airport Domestic Terminal','奧克蘭 AKL':'','雪梨 SYD':''};
function legFrom(t){t=String(t||'').trim();return t in LEG_FROM?LEG_FROM[t]:/^[A-Za-z]/.test(t)?t:'';}
/* 一整天：昨晚住的地方 → 今天的主要景點 → 今晚住的地方 */
function dayRouteLink(i){
  const own=currentFieldValue('day'+i+'-nav','mapQuery',null);if(own)return navLink(own,i,null);
  const s=dayStays(i)[0],to=s?stayNav(s):days[i].date==='4/17'?'Queenstown Airport':'Christchurch Airport';
  const via=[];dayPlanList(i).forEach(o=>{const q=currentFieldValue(o.key,'mapQuery',null)||o.spot.mapQuery;
    if(q&&!o.spot.flight&&!/^https?:/.test(q)&&!(o.spot.tags||[]).some(t=>/二選一|選配/.test(t))&&!via.includes(q))via.push(q);});
  const from=i===tripTodayIndex()?'':prevPlace(i,null);
  return 'https://www.google.com/maps/dir/?api=1'+(from?'&origin='+encodeURIComponent(gmPlace(from)):'')+'&destination='+encodeURIComponent(gmPlace(to))+(via.length?'&waypoints='+encodeURIComponent(via.slice(0,8).map(gmPlace).join('|')):'')+'&travelmode=driving';
}

/* ===== 箭鎮秋天節（4/15、4/16）：2027 節目還沒公布，先放 2026 年同一天的節目參考 ===== */
const FEST_WEB='https://arrowtownautumnfestival.co.nz/';
const FEST={
  '4/15':{h:'2026 年週四的節目',rows:[['10:00–17:00','稻草人尋寶','Buckingham Green，要買票'],['11:00–12:00','草地瑜伽','免費'],['12:00–14:00','午間音樂會','Buckingham Green，免費'],['13:00–14:00','兒童彩繪石頭','Library Green，免費'],['14:30–15:30','Arrow Ambles 小鎮散步','從 Lakes District Museum 出發，免費'],['19:00–22:30','80 年代猜謎之夜','滿 18 歲，要買票']],
    note:'開幕典禮 2026 年是第一天 12:00–13:00，在 Buckingham Green，時間表先照這個排，典禮完再吃午餐。2027 年 4/15 是第一天，開幕和煙火時間等官網公布。'},
  '4/16':{h:'2026 年週五的節目',rows:[['10:00–17:00','稻草人尋寶','Buckingham Green，要買票'],['12:00 起','午間音樂會','Buckingham Green，免費'],['13:00–14:00','老樹散步導覽','Lakes District Museum'],['13:00–15:00','兒童嘉年華','Butlers Green'],['14:30–15:30','Arrow Ambles 小鎮散步','從 Lakes District Museum 出發'],['15:30','南瓜與果醬比賽','Buckingham Green'],['18:30','戶外電影','Buckingham Green']],
    note:'14:00 到，剛好接得上小鎮散步和南瓜比賽。18:30 的電影是選配：想看就留在鎮上吃晚餐，看完搭計程車回 Millbrook。'}
};
const festPark=i=>days[i].date==='4/15'?['今天開車去，10:00 前到。鎮上先看 Norfolk Street 一帶停車，停好整天不要動。']:['今天下午才去，車留在 Millbrook 停好，搭計程車約 5 分鐘，回程先約好車。','上午走 Tobins Track 時還早，步道口在 Ford Street，停一下沒問題。'];
function festHTML(i){
  const f=FEST[days[i].date];if(!f)return '';
  return `<section class="fest"><h3>${ic('leaf')} 箭鎮秋天節</h3><p>2027 年是 4/15（四）–4/18（日），節目還沒公布。下面是${f.h}，先抓大概時間。</p>
    <ul>${f.rows.map(r=>`<li><time>${r[0]}</time><span><b>${escHtml(r[1])}</b><small>${escHtml(r[2])}</small></span></li>`).join('')}</ul><p>${escHtml(f.note)}</p>
    <h4>${ic('car')} 停車提醒</h4><ul class="fest-park">${festPark(i).map(t=>`<li>${t}</li>`).join('')}<li>2026 年開幕日 Buckingham Street 有一段 10:00–17:00 封路，Nairn Street 16:00–20:00 封路。2027 年開幕日可能就是 4/15。</li><li>4/17（六）是市集和遊行日。2026 年那天主街一帶 07:30–19:00 封路，離開 Millbrook 時不要穿過箭鎮。</li></ul>
    ${PHOTOS.park?`<img class="fest-pic" src="${photoSrc(PHOTOS.park)}" alt="${escAttr(PHOTOS.park.cap)}" loading="lazy" onclick="openAttachModal(this.src)">${photoCreditHTML("",{photo:PHOTOS.park})}`:''}<div class="fest-links"><a href="${FEST_WEB}event-directory/events-schedule/" target="_blank" rel="noopener">官網節目表</a><a href="${FEST_WEB}road-closures/" target="_blank" rel="noopener">封路公告</a><a href="${escAttr(nearLink('parking','Norfolk Street Arrowtown'))}" target="_blank" rel="noopener">找停車場</a></div></section>`;
}

/* ===== 實景照：來源與授權 ===== */
function photoCreditHTML(key,spot){
  const p=spot&&spot.photo;if(!p||hiddenOrigStore[key])return '';
  return `<p class="ph-by">${p.cap?`<b>${escHtml(p.cap)}</b>`:''}<a href="${escAttr(p.page)}" target="_blank" rel="noopener">照片：${escHtml(p.by)}，${escHtml(p.lic)}（Wikimedia Commons，已裁切縮小）</a></p>`;
}
