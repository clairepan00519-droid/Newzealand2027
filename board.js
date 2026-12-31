/* nz29：家庭留言板。每則留言各自一筆，逐項合併；萬一同時送出被蓋掉，boardHeal 會補送。
   只留：寫、附照片、回覆、放最上面、改或刪自己的。存在 nzautumn_board，全家同步。 */
var boardStore=(()=>{try{const v=JSON.parse(localStorage.getItem('nzautumn_board'));return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch(e){return {};}})();
function persistBoard(){
  safeSetItem('nzautumn_board',boardStore);
  const own={};Object.entries(boardStore).forEach(([k,m])=>{if(m&&boardMine(m))own[k]=m;});
  try{localStorage.setItem('nzautumn_board_own',JSON.stringify(own));}catch(e){}
}
/* 兩支手機同一瞬間送出時，雲端只留得下後寫的那份。自己的留言只有自己能刪，所以少了就是被蓋掉，補回去 */
function boardHeal(){
  let own={};try{own=JSON.parse(localStorage.getItem('nzautumn_board_own'))||{};}catch(e){}
  const lost=Object.keys(own).filter(k=>!boardStore[k]);if(!lost.length)return;
  lost.forEach(k=>{boardStore[k]=own[k];});persistBoard();boardRender();
}
/* 全家可能共用同一個帳號，所以「是不是我寫的」看這支手機，不看帳號 */
const boardDev=(()=>{const k='nzautumn_board_dev';let v='';try{v=localStorage.getItem(k)||'';if(!v){v='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);localStorage.setItem(k,v);}}catch(e){v=v||'d0';}return v;})();
const boardMine=m=>m.dev===boardDev;
const boardSeen=()=>{try{return localStorage.getItem('nzautumn_board_seen')||'';}catch(e){return '';}};
/* 記「看過的最後一則」的時間，不用這支手機的時鐘，時鐘不準也不會漏 */
function boardMarkSeen(){const t=boardMsgs().reduce((x,m)=>String(m.at)>x?String(m.at):x,boardSeen());try{localStorage.setItem('nzautumn_board_seen',t);}catch(e){}boardBadge();}
function boardMsgs(){return Object.entries(boardStore).filter(([,m])=>m&&(m.text||m.img)).map(([id,m])=>({...m,id}));}
function boardUnread(){const s=boardSeen();return boardMsgs().filter(m=>!boardMine(m)&&String(m.at||'')>s).length;}
function boardBadge(){const n=boardUnread();document.querySelectorAll('.board-badge').forEach(b=>{b.textContent=n>9?'9+':n;b.hidden=!n;});const b=document.getElementById('boardBtn');if(b)b.setAttribute('aria-label',n?`留言板，有 ${n} 則新留言`:'留言板');}
function boardWhen(iso){
  const t=new Date(iso);if(isNaN(t))return '';const m=Math.floor((Date.now()-t)/60000);
  if(m<1)return '剛剛';if(m<60)return m+' 分鐘前';
  const hm=String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0'),day=x=>x.toDateString();
  return day(t)===day(new Date())?'今天 '+hm:day(t)===day(new Date(Date.now()-864e5))?'昨天 '+hm:`${t.getMonth()+1}/${t.getDate()} ${hm}`;
}
function boardMsgHTML(m,reps,seen){
  const one=(x,re)=>{const nw=!boardMine(x)&&String(x.at||'')>seen;return `<div class="bd-who"><b>${escHtml(dispName(x.name)||'家人')}</b><span>${boardWhen(x.at)}${x.edited?'・改過':''}</span>${nw?'<em>新</em>':''}</div>
    ${x.text?`<p>${linkifyText(x.text)}</p>`:''}${safeBoardImg(x.img)?`<img class="bd-img" src="${escAttr(x.img)}" alt="留言附的照片，點一下放大" loading="lazy" onclick="openAttachModal(this.getAttribute('src'))">`:''}
    <div class="bd-acts">${re?'':`<button type="button" onclick="boardReply('${escAttr(x.id)}')">回覆</button><button type="button" onclick="boardPin('${escAttr(x.id)}')">${x.pin?'取消置頂':'放最上面'}</button>`}${boardMine(x)?`<button type="button" onclick="boardEdit('${escAttr(x.id)}')">修改</button><button type="button" onclick="boardDel('${escAttr(x.id)}')">刪除</button>`:''}</div>`;};
  return `<article class="bd-item${m.pin?' pin':''}">${m.pin?`<div class="bd-pin">${ic('pin')}放在最上面</div>`:''}${one(m)}${reps.length?`<div class="bd-reps">${reps.map(r=>`<div>${one(r,true)}</div>`).join('')}</div>`:''}</article>`;
}
const safeBoardImg=u=>/^(https:\/\/|data:image\/|(\.\/)?local-media\/|\/)/.test(String(u||''))||String(u||'').includes('local-media/');
let _boardSeenAt='';
function boardRender(){
  const el=document.querySelector('#boardPage .bd-list');if(!el)return;
  const all=boardMsgs(),reps=id=>all.filter(r=>r.re===id).sort((a,b)=>String(a.at).localeCompare(String(b.at))),last=m=>[m,...reps(m.id)].reduce((x,r)=>String(r.at)>x?String(r.at):x,'');
  const tops=all.filter(m=>!m.re||!boardStore[m.re]).sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||last(b).localeCompare(last(a)));
  el.innerHTML=tops.length?tops.map(m=>boardMsgHTML(m,reps(m.id),_boardSeenAt)).join(''):'<div class="bd-empty"><img src="images/gw/letter.webp" alt="" width="150" height="110"><p>還沒有留言。<br>有事要跟大家說，寫在上面就好。</p></div>';
}
function openBoard(){
  closeToolsSheet();if(typeof closeSearchSheet==='function')closeSearchSheet();closeBoard();
  _boardSeenAt=boardSeen();
  const w=document.createElement('div'),nm=myName();w.id='boardPage';w.setAttribute('role','dialog');w.setAttribute('aria-label','家庭留言板');
  w.innerHTML=`<div class="bd-in"><div class="bd-top"><b>${ic('chat')}家庭留言板</b><button type="button" onclick="closeBoard()" aria-label="關閉留言板">${ic('close')}</button></div>
  <div class="bd-scroll"><form class="bd-form" onsubmit="boardSend();return false">
    <textarea id="bdText" rows="2" aria-label="留言內容" placeholder="例：明天 8 點大廳集合"></textarea>
    <div class="bd-name">${boardNameHTML(nm)}</div>
    <div class="bd-row"><label class="bd-file">${ic('camera')}<span id="bdFileName">附照片</span><input type="file" id="bdFile" accept="image/*" onchange="document.getElementById('bdFileName').textContent=this.files[0]?'已選 1 張':'附照片'"></label><button type="submit" class="bd-send" id="bdSend">送出</button></div>
    ${CLOUD_CONFIGURED?'':'<small>現在只存在這支手機，還沒跟家人同步。</small>'}</form>
  <div class="bd-list"></div></div></div>`;
  document.body.appendChild(w);document.body.classList.add('board-open');
  w.addEventListener('click',e=>{if(e.target===w)closeBoard();});
  if(_boardDraft)document.getElementById('bdText').value=_boardDraft;
  boardRender();boardMarkSeen();w.querySelector('.bd-top button').focus({preventScroll:true});
}
const boardNameHTML=nm=>nm?`用「${escHtml(nm)}」的名字留言<button type="button" onclick="this.parentNode.innerHTML=boardNameHTML('');document.getElementById('bdName').focus()">改名字</button>`:'<input id="bdName" type="text" aria-label="你的名字" placeholder="你是誰？例：媽媽（只要填一次）">';
/* 寫到一半關掉，下次打開還在 */
let _boardDraft='';
function closeBoard(){const w=document.getElementById('boardPage');if(!w)return;_boardDraft=document.getElementById('bdText').value;w.remove();document.body.classList.remove('board-open');boardMarkSeen();flushDeferredRemoteRows();}
function boardAdd(o){let id='m'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);boardStore[id]={name:myName(),dev:boardDev,at:new Date().toISOString(),...o};persistBoard();return id;}
async function boardSend(){
  const ta=document.getElementById('bdText'),fi=document.getElementById('bdFile'),btn=document.getElementById('bdSend'),ni=document.getElementById('bdName'),text=ta.value.trim(),file=fi.files[0];
  if(btn.disabled)return;
  if(!text&&!file){ta.focus();showToast('先寫一句話，或附一張照片');return;}
  if(ni){const n=ni.value.trim();if(!n){ni.focus();showToast('先寫上你的名字，家人才知道是誰');return;}try{localStorage.setItem('nzautumn_my_name',n);}catch(e){}}
  btn.disabled=true;btn.textContent='送出中…';let img='';
  try{if(file)img=await uploadMediaFile(file,'board');}
  catch(err){reportUploadError(err);btn.disabled=false;btn.textContent='送出';return;}
  boardAdd({text,...(img?{img}:{})});
  _boardDraft='';ta.value='';fi.value='';document.getElementById('bdFileName').textContent='附照片';btn.disabled=false;btn.textContent='送出';
  const nb=document.querySelector('.bd-name');if(nb)nb.innerHTML=boardNameHTML(myName());
  boardRender();showToast(navigator.onLine?'留言送出了':'已存在這支手機，有網路時會自動送出');
}
function boardReply(id){
  const m=boardStore[id];if(!m)return;const nm=myName();
  openFormModal({title:`回覆 ${dispName(m.name)||'家人'}`,fields:[{id:'text',label:String(m.text||'照片').slice(0,40),type:'textarea',rows:3},...(nm?[]:[{id:'name',label:'你是誰？（只要填一次）',placeholder:'例：媽媽'}])],saveText:'回覆',
    onSave:v=>{if(!v.text){alert('寫一句話吧。');return false;}if(!nm){if(!v.name){alert('先寫上你的名字，家人才知道是誰');return false;}try{localStorage.setItem('nzautumn_my_name',v.name);}catch(e){}}
      boardAdd({text:v.text,re:id});boardRender();}});
}
function boardEdit(id){
  const m=boardStore[id];if(!m||!boardMine(m))return;
  openFormModal({title:'修改留言',fields:[{id:'text',label:'內容',type:'textarea',rows:4,value:m.text||''}],onSave:v=>{if(!v.text&&!m.img){alert('內容不能空白；不要了請按「刪除」。');return false;}boardStore[id]={...boardStore[id],text:v.text,edited:1};persistBoard();boardRender();}});
}
function boardDel(id){
  const m=boardStore[id];if(!m||!boardMine(m)||!confirm('刪除這則留言？（8 秒內可以復原）'))return;
  delete boardStore[id];persistBoard();boardRender();offerUndo('已刪除留言',()=>{boardStore[id]=m;persistBoard();boardRender();});
}
function boardPin(id){const m=boardStore[id];if(!m)return;const {pin,...r}=m;boardStore[id]=pin?r:{...m,pin:1};persistBoard();boardRender();}
/* 雲端帶來家人的新留言 */
function boardRemote(v){
  const old=boardStore;boardStore=v&&typeof v==='object'&&!Array.isArray(v)?v:{};setTimeout(boardHeal,300);
  if(document.getElementById('boardPage')){boardRender();boardMarkSeen();return;}
  boardBadge();
  const f=boardMsgs().filter(m=>!old[m.id]&&!boardMine(m)&&String(m.at)>boardSeen()).sort((a,b)=>String(a.at).localeCompare(String(b.at))),m=f[f.length-1];
  if(m)offerUndoAs(`${dispName(m.name)||'家人'}留言：${String(m.text||'照片').slice(0,24)}`,'看留言',openBoard);
}
document.addEventListener('DOMContentLoaded',()=>setTimeout(boardBadge,200));
