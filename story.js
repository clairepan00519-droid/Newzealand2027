/* 捲動時的小動畫（nz10）：小車沿路開、頁面內容一段一段翻出來、葉子跟著風飄。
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

  /* ---------- 封面：小車沿著路開 ---------- */
  const X=t=>{const u=1-t;return 24*u*u*u+72*u*u*t+228*u*t*t+76*t*t*t;},Y=t=>{const u=1-t;return 174*u*u*t+126*u*t*t+100*t*t*t;};
  const tAt=y=>{let a=0,b=1;for(let i=0;i<14;i++){const m=(a+b)/2;if(Y(m)<y)a=m;else b=m;}return (a+b)/2;};
  let car=null;
  function drive(){
    const road=document.getElementById('routeTimeline');if(!road||!car||!road.offsetHeight)return;
    const stops=road.querySelectorAll('.road-stop'),r=road.getBoundingClientRect(),aim=innerHeight*.56-r.top;
    let hit=null;
    stops.forEach((s,i)=>{
      const line=s.querySelector('.gone');if(!line)return;
      const top=s.offsetTop+s.offsetHeight/2,q=Math.max(0,Math.min(1,(aim-top)/s.offsetHeight)),p=.5+4*(q-.5)**3; /* 在圖與圖之間開慢一點，看得到車 */
      line.style.clipPath=`inset(-20px -20px ${100-p*100}% -20px)`;
      if(!hit||q>0)hit={s,i,p,top};
    });
    if(!hit)return;
    const t=tAt(hit.p*100),flip=hit.s.classList.contains('r'),x=flip?100-X(t):X(t);
    /* 車頭原圖朝左；往右開時翻面 */
    car.style.opacity=Math.max(0,Math.min(1,(.4-Math.abs(hit.p-.5))/.14)); /* 靠近圖中央就淡掉，像開進畫裡 */
    car.style.transform=`translate(${x/100*r.width}px,${hit.top+hit.p*hit.s.offsetHeight}px) rotate(${Math.sin(aim/16)*1.6}deg) scaleX(${flip?1:-1})`;
  }
  function cover(){
    const road=document.getElementById('routeTimeline');if(!road)return;
    watch(road.querySelectorAll('.road-stop'),'road');
    if(!ok())return;
    car=document.createElement('span');car.className='road-car';car.setAttribute('aria-hidden','true');car.innerHTML='<img src="images/gw/drive.webp" alt="">';
    road.classList.add('driving');road.prepend(car);drive();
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

  /* ---------- 風：捲動時葉子飄過，停下來就淡掉 ---------- */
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
      if(document.body.classList.contains('at-cover'))drive();
      const typing=document.activeElement&&/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
      if(!typing&&Math.abs(dy)>2&&Math.abs(dy)<900&&!document.body.classList.contains('mode-edit')&&!document.body.classList.contains('family-locked'))blow(dy);
    });
  },{passive:true});
  addEventListener('resize',drive);
  window.Story={cover,day,watch};
})();
