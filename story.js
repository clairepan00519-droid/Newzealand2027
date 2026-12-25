/* 捲動時的小動畫：日期列的小車沿路開、頁面內容一段一段翻出來、封面的葉子跟著風飄。
   只用 element.animate()，沒有把任何內容預先藏起來：動畫不支援或出錯時，網頁照常可讀。 */
(function(){
  const calm=matchMedia('(prefers-reduced-motion:reduce)');
  const ok=()=>!calm.matches&&'animate' in Element.prototype&&'IntersectionObserver' in window;
  const seen=new Set(),EASE='cubic-bezier(.2,.8,.3,1)';
  const play=(el,from,ms=800,delay=0)=>{if(el)el.animate([{opacity:0,...from},{opacity:1,transform:'none'}],{duration:ms,delay,easing:EASE,fill:'backwards'});};

  /* 每種內容進場的樣子：n 是第幾個，單雙數從不同邊進來 */
  const ENTER={
    road(el,n){const s=n%2?1:-1;play(el.querySelector('img'),{transform:`translateX(${s*46}px) rotate(${s*5}deg)`},900);play(el.querySelector('.road-txt'),{transform:'translateY(22px)'},700,180);},
    stop(el){play(el.querySelector('img'),{transform:'scale(.8) rotate(-4deg)'},750);play(el.querySelector('button>span'),{transform:'translateX(26px)'},700,140);},
    spot(el,n){const s=n%2?1:-1,t=el.querySelector('.gh-thumb');play(t,{transform:`translateX(${s*40}px) rotate(${s*4}deg)`},850);if(t)[...t.parentElement.children].filter(x=>x!==t).forEach(x=>play(x,{transform:'translateY(18px)'},650,160));},
    line(el,n){play(el,{transform:'translateY(16px)'},600,n*70);},
    up(el){play(el,{transform:'translateY(30px)'},750);},
    /* 頁尾的小羊從左邊散步進來 */
    walk(el){const i=el.querySelector('img');if(i)i.animate([{opacity:0,transform:'translateX(-150px)'},{opacity:1,transform:'translateX(-110px) translateY(-7px) rotate(-3deg)',offset:.22},{transform:'translateX(-72px) rotate(2deg)',offset:.44},{transform:'translateX(-38px) translateY(-6px) rotate(-2deg)',offset:.68},{transform:'none'}],{duration:1900,easing:'ease-out',fill:'backwards'});play(el.querySelector('span'),{transform:'translateY(10px)'},700,1300);}
  };
  /* 底部導覽約 72px，內容從它上緣露出來才開始 */
  const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting)return;io.unobserve(e.target);
    const s=e.target._story;if(!s||seen.has(s.key))return;seen.add(s.key);
    if(ok()&&e.boundingClientRect.bottom>0)ENTER[s.kind](e.target,s.n);
  }),{rootMargin:'0px 0px -64px 0px'}):null;
  function watch(list,kind,scope=''){
    if(!io||!ok())return;
    [...list].forEach((el,n)=>{const key=`${scope}${kind}${n}`;if(seen.has(key))return;el._story={key,kind,n};io.observe(el);});
  }

  function cover(){const r=document.getElementById('routeTimeline');if(r)watch(r.querySelectorAll('.road-stop'),'road');}

  /* ---------- 日期列的小車：往下看今天的行程，車就沿路開向明天 ---------- */
  let face=1,carDay=null,carX=0;
  const strip=()=>document.querySelector('#dayScroll .day-chip.active i img');
  /* 路面高度：日期列每一格是半個波浪，單數格往下、雙數格往上 */
  function roadAt(chip,x){
    const w=chip.offsetWidth,n=[...chip.parentElement.children].indexOf(chip)+1,g=.5+x/w,k=Math.floor(g),t=g-k,e=t*t*(3-2*t),down=(n+k)%2===1;
    return {y:(down?-6+12*e:6-12*e),r:Math.cos((t-.5)*Math.PI)*(down?9:-9)};
  }
  const pose=(chip,x,f=face)=>{const p=roadAt(chip,x);return `translate(calc(-50% + ${x.toFixed(1)}px),${p.y.toFixed(1)}px) rotate(${p.r.toFixed(1)}deg) scaleX(${-f})`;};
  function drive(){
    const img=strip();if(!img||!ok()||!img.offsetParent)return;
    const chip=img.closest('.day-chip'),max=document.documentElement.scrollHeight-innerHeight;
    carX=chip.nextElementSibling&&max>0?Math.max(0,Math.min(1,scrollY/max))*chip.offsetWidth*.8:0;
    img.style.transform=pose(chip,carX);
  }
  /* 日期列重畫後：換了一天，就從原來那天一路開過來 */
  function chips(i){
    const img=strip();if(!img)return;
    const from=carDay,old=carX;carDay=i;
    if(!ok()||!img.offsetParent)return;
    if(from==null||from===i){drive();return;}
    const chip=img.closest('.day-chip'),prev=chip.parentElement.querySelector(`[data-i="${from}"]`);
    face=i>from?1:-1;carX=0;img.style.transform=pose(chip,0,1);
    if(!prev)return;
    const gap=Math.max(-3*chip.offsetWidth,Math.min(3*chip.offsetWidth,prev.offsetLeft+old-chip.offsetLeft)),N=16;
    img.animate(Array.from({length:N+1},(_,k)=>({transform:pose(chip,gap*(1-k/N))})),{duration:Math.min(1500,700+Math.abs(gap)*4),easing:'cubic-bezier(.35,0,.25,1)'});
    face=1;
  }

  /* ---------- 每日一頁 ---------- */
  let lastDay=null;
  function day(i){
    const box=document.getElementById('dayContent'),sc='d'+i+'-';if(!box)return;
    const turned=lastDay!==i;
    if(turned){[...seen].forEach(k=>{if(/^d\d+-/.test(k))seen.delete(k);});}
    if(turned&&ok()&&box.offsetParent){
      const back=lastDay!=null&&i<lastDay,s=back?-1:1;
      play(box.querySelector('.pg-art'),{transform:`perspective(900px) translateX(${s*60}px) rotateY(${s*-24}deg)`,transformOrigin:back?'100% 50%':'0 50%'},700);
      play(box.querySelector('.pg-head'),{transform:'translateY(18px)'},650,180);
    }
    lastDay=i;
    watch(box.querySelectorAll('.pg-route,.pg-facts>div,.pg .stay-quick-card,.nz-backup'),'line',sc);
    box.querySelectorAll('.spots-pane').forEach((p,k)=>watch(p.querySelectorAll('.guide-card'),'spot',sc+k));
    watch(box.querySelectorAll('.day-review,.end-mama'),'up',sc);
    watch(box.querySelectorAll('.end-note'),'walk',sc);
  }

  /* ---------- 風（只有封面）：捲動時葉子飄過，停下來就淡掉 ---------- */
  let leaves=null,wind=0,lastY=0,hide=0;
  function blow(dy){
    if(!leaves){
      leaves=document.createElement('div');leaves.id='windLeaves';leaves.setAttribute('aria-hidden','true');
      leaves.innerHTML='<img src="images/gw/leaf.webp" alt="">'.repeat(4);document.body.appendChild(leaves);
    }
    wind+=Math.min(60,Math.abs(dy));
    const W=innerWidth,H=innerHeight;
    [...leaves.children].forEach((l,n)=>{
      const sp=.42+n*.13,y=(wind*sp+n*H*.31)%(H+80)-40,edge=n%2?W-30:4;
      const x=edge+(n%2?-1:1)*(12+14*Math.sin(wind/(90+n*22)+n*2));
      l.style.transform=`translate(${x}px,${y}px) rotate(${wind*(.35+n*.08)+n*70}deg) scale(${.62+n*.13})`;
    });
    leaves.classList.add('on');clearTimeout(hide);hide=setTimeout(()=>leaves.classList.remove('on'),420);
  }
  let queued=false;
  addEventListener('scroll',()=>{
    if(queued||!ok())return;queued=true;
    requestAnimationFrame(()=>{queued=false;
      const dy=scrollY-lastY;lastY=scrollY;
      const cover=document.body.classList.contains('at-cover');
      if(!cover){if(Math.abs(dy)>1&&Math.abs(dy)<900)face=dy>0?1:-1;drive();}
      const typing=document.activeElement&&/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
      if(cover&&!typing&&Math.abs(dy)>2&&Math.abs(dy)<900&&!document.body.classList.contains('mode-edit')&&!document.body.classList.contains('family-locked'))blow(dy);
    });
  },{passive:true});
  addEventListener('resize',drive);
  window.Story={cover,day,watch,chips};
})();
