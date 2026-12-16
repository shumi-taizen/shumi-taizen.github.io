/* 切り絵（案6）の派生を試すための見本。paper-lab.html だけで読み込む */
const gsap=window.gsap;gsap.registerPlugin(window.ScrollTrigger);
const hero=document.querySelector('.hero');
const bg=document.createElement('div');bg.className='hbg pp';bg.setAttribute('aria-hidden','true');hero.prepend(bg);
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const SKY='#e3eaff',TOM='#ff5a36',WHITE='#ffffff';
const rnd=(a,b)=>a+Math.random()*(b-a);
let seed=7;const srand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const NS='http://www.w3.org/2000/svg';

const D=await fetch('data/index.json').then(r=>r.json()).then(M=>Promise.all(M.batches.map(b=>fetch(b).then(r=>r.json())))).then(L=>L.flat());
const IDS=D.map(h=>h.id).sort(()=>Math.random()-.5);

const mouse={x:0,y:0};hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*2-1;mouse.y=(e.clientY-r.top)/r.height*2-1});
function loop(f){let id=0,t0=performance.now();const tick=t=>{f((t-t0)/1000);id=requestAnimationFrame(tick)};id=requestAnimationFrame(tick);return()=>cancelAnimationFrame(id)}

/* 形をつくる（幅1200・高さ300の座標） */
const wave=(y,amp,len,ph=0)=>{let d=`M0 300 L0 ${y+Math.sin(ph)*amp}`;for(let x=0;x<=1200;x+=20)d+=` L${x} ${(y+Math.sin(x/len+ph)*amp+Math.sin(x/(len*.43)+ph*1.7)*amp*.3).toFixed(1)}`;return d+' L1200 300Z'};
const hills=(y,amp,n,ph=0)=>{let d=`M0 300`;for(let x=0;x<=1200;x+=15)d+=` L${x} ${(y-Math.abs(Math.sin(x/1200*Math.PI*n+ph))*amp).toFixed(1)}`;return d+' L1200 300Z'};
const peaks=(y,h,n,s)=>{seed=s;let d=`M0 300 L0 ${y}`;const w=1200/n;for(let i=0;i<n;i++){const x0=i*w,px=x0+w*(.3+srand()*.4),ph=y-h*(.5+srand()*.5);d+=` L${(px-8).toFixed(0)} ${(ph+6).toFixed(0)} Q${px.toFixed(0)} ${(ph-4).toFixed(0)} ${(px+8).toFixed(0)} ${(ph+6).toFixed(0)} L${(x0+w).toFixed(0)} ${(y-h*.15*srand()).toFixed(0)}`}return d+' L1200 300Z'};
const torn=(y,amp,s)=>{seed=s;let d=`M0 300 L0 ${y}`;let yy=y;for(let x=0;x<=1200;x+=8){yy+= (srand()-.5)*6;yy=Math.max(y-amp,Math.min(y+amp,yy));d+=` L${x} ${yy.toFixed(1)}`}return d+' L1200 300Z'};
const slope=(y1,y2,amp,len,ph=0)=>{let d=`M0 300`;for(let x=0;x<=1200;x+=20)d+=` L${x} ${(y1+(y2-y1)*x/1200+Math.sin(x/len+ph)*amp).toFixed(1)}`;return d+' L1200 300Z'};

/* 下から重ねる紙の層 */
function layers(L,{h='clamp(130px,34vw,340px)',flip=false,cls=''}={}){return L.map(([color,d,depth,extra=''])=>{const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 1200 300');s.setAttribute('preserveAspectRatio','none');s.classList.add('layer');if(cls)s.classList.add(cls);s.style.height=h;if(flip){s.style.top='-2px';s.style.bottom='auto';s.style.transform='scaleY(-1)'}s.innerHTML=`<path d="${d}" fill="${color}" ${extra}/>`;s.dataset.f=depth;bg.append(s);return s})}
function disc(css,color,depth){const e=document.createElement('div');e.className='disc';e.style.cssText=css+`;background:${color}`;e.dataset.f=depth;bg.append(e);return e}
function motion(els,{intro='up',scroll=true,mx=40}={}){
  if(intro==='up')gsap.from(els.filter(e=>e.tagName==='svg'),{yPercent:100,duration:1.1,stagger:.1,ease:'power3.out'});
  if(intro==='down')gsap.from(els.filter(e=>e.tagName==='svg'),{yPercent:-100,duration:1.1,stagger:.1,ease:'power3.out'});
  gsap.from(els.filter(e=>e.tagName!=='svg'),{scale:0,opacity:0,duration:.9,stagger:.1,delay:.3,ease:'back.out(1.7)'});
  const st=scroll?els.map(e=>gsap.to(e,{y:-(+e.dataset.f||.3)*110,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}})):[];
  const xs=els.map(e=>gsap.quickTo(e,'x',{duration:1,ease:'power3'}));
  const stop=loop(()=>els.forEach((e,i)=>xs[i](mouse.x*mx*(+e.dataset.f||.3))));
  return()=>{stop();st.forEach(t=>{t.scrollTrigger.kill();t.kill()})}}
/* 波をゆっくり動かす */
function sway(svgs,makers,speed=.25){if(RM)return()=>{};return loop(t=>svgs.forEach((s,i)=>s.firstChild.setAttribute('d',makers[i](t*speed))))}

const V=[
{name:'さざ波',desc:'元の6の案です。色紙の波が4枚重なり、波そのものもゆっくり揺れます。朱色の太陽と水色の月を置いています。',
 init(){const mk=[t=>wave(120,26,160,t),t=>wave(170,20,130,t*1.3+1),t=>wave(225,14,110,t*.8+2),t=>wave(268,8,140,t*1.1+3)];
  const s=layers([['#3a5ad6',mk[0](0),.2],['#5b7cf0',mk[1](0),.45],[SKY,mk[2](0),.75],[WHITE,mk[3](0),1]]);
  const a=disc('width:200px;height:200px;right:-60px;top:-70px',TOM,.15),b=disc('width:56px;height:56px;left:44%;top:9%',SKY,.25);if(innerWidth<600)b.style.display='none';
  const m=motion([...s,a,b]),w=sway(s,mk);return()=>{m();w()}}},

{name:'山なみ',desc:'とがった山の紙を4枚重ねて、遠くの山ほど淡く小さくします。朱色の太陽が山の向こうに沈みかけています。',
 init(){const sun=disc('width:180px;height:180px;left:38%;bottom:8%',TOM,.1);
  const s=layers([['#3553cf',peaks(150,110,5,3),.15],['#4d6ee8',peaks(190,100,7,11),.35],['#7d98f6',peaks(230,80,9,23),.6],[WHITE,hills(285,26,3),1]]);
  return motion([sun,...s])}},

{name:'丘に立つ挿絵',desc:'ゆるやかな丘を重ね、丘の上に趣味の挿絵を丸い紙の札にして並べます。図鑑の中身が背景からも見える案です。',
 init(){const s=layers([['#4462dc',hills(180,60,2,.4),.25],[SKY,hills(240,40,3,1.2),.6],[WHITE,hills(285,16,2,0),1]]);
  const mob=innerWidth<600,pos=mob?[[6,40,58],[40,22,50],[74,46,62]]:[[4,44,84],[22,22,64],[40,58,74],[62,26,70],[86,48,80]];
  const tags=pos.map(([x,top,sz],i)=>{const e=document.createElement('div');e.className='badge';e.style.cssText=`left:${x}%;bottom:${top}px;width:${sz}px;height:${sz}px`;e.innerHTML=`<img src="img/${IDS[i]}.webp" alt="">`;e.dataset.f=.6;bg.append(e);return e});
  const m=motion([...s,...tags]);const bob=tags.map((t,i)=>gsap.to(t,{rotation:rnd(-6,6),yPercent:-6,duration:rnd(2.4,3.4),repeat:-1,yoyo:true,ease:'sine.inOut',delay:i*.3}));
  return()=>{m();bob.forEach(b=>b.kill())}}},

{name:'雲の重なり',desc:'上からは雲の紙が垂れ下がり、下には細い波を置いて、上下から挟みます。雲は左右にゆっくり流れます。',
 init(){const cloud=(y,r,n,s)=>{seed=s;let d='M0 0 L0 '+y;const w=1200/n;for(let i=0;i<n;i++){const rr=r*(.7+srand()*.6);d+=` A ${(w/2).toFixed(0)} ${rr.toFixed(0)} 0 0 0 ${((i+1)*w).toFixed(0)} ${y}`}return d+' L1200 0Z'};
  const top=['#3553cf',cloud(70,40,5,5),.3],top2=[SKY,cloud(36,26,8,9),.7];
  const s=[...layers([top,top2],{h:'clamp(90px,20vw,200px)',cls:'top'}),...layers([['#5b7cf0',wave(240,12,120),.4],[WHITE,wave(276,7,150,2),1]])];
  s.slice(0,2).forEach(e=>{e.style.top='-2px';e.style.bottom='auto'});
  const dr=s.slice(0,2).map((e,i)=>gsap.to(e,{xPercent:i?-4:4,duration:8+i*3,repeat:-1,yoyo:true,ease:'sine.inOut'}));
  const a=disc(innerWidth<600?'width:110px;height:110px;right:-20px;bottom:120px':'width:110px;height:110px;left:40%;top:18%',TOM,.2);
  const m=motion([...s,a],{intro:'none'});gsap.from(s.slice(0,2),{yPercent:-100,duration:1.1,stagger:.1,ease:'power3.out'});gsap.from(s.slice(2),{yPercent:100,duration:1.1,stagger:.1,ease:'power3.out'});
  return()=>{m();dr.forEach(d=>d.kill())}}},

{name:'角から重なる',desc:'左下と右上の角から、丸みのある紙が何枚も重なって伸びてきます。真ん中が広く空くので、文字やカードの邪魔をしません。',
 init(){const corner=(cls,c,size,f)=>{const e=document.createElement('div');e.className='corner '+cls;e.style.cssText=`width:${size}px;height:${size}px;background:${c};${cls==='bl'?'left':'right'}:${-size/2}px;${cls==='bl'?'bottom':'top'}:${-size/2}px`;e.dataset.f=f;bg.append(e);return e};
  const els=[corner('bl','#4d6ee8',760,.15),corner('bl','#7d98f6',540,.35),corner('bl',SKY,340,.6),corner('bl',WHITE,170,.9),corner('tr','#4d6ee8',620,.15),corner('tr','#7d98f6',420,.4),corner('tr',TOM,210,.8)];
  const sp=els.map((e,i)=>gsap.to(e,{rotation:i%2?8:-8,duration:10+i,repeat:-1,yoyo:true,ease:'sine.inOut'}));
  const m=motion(els,{intro:'none'});return()=>{m();sp.forEach(s=>s.kill())}}},

{name:'夕焼けの紙',desc:'青から水色、朱色、白へと色が変わる紙を重ね、夕焼けの海辺のような温かさを足します。朱色は細い1枚だけにして、青の印象は保ちます。',
 init(){const s=layers([['#4462dc',wave(110,22,170),.2],['#7d98f6',wave(160,18,140,1),.4],[TOM,wave(205,10,120,2),.55],[SKY,wave(222,12,110,3),.75],[WHITE,wave(266,8,150,4),1]]);
  const sun=disc('width:130px;height:130px;left:58%;top:52%',WHITE,.12);sun.style.opacity=.9;bg.prepend(sun);return motion([sun,...s])}},

{name:'紙の丸コラージュ',desc:'カードの後ろに、大きさの違う丸い色紙を何枚も重ねて貼ります。影で紙が浮いて見え、ゆっくり回ります。カードに目が行く案です。',
 init(){const mob=innerWidth<820;const C=mob?[[340,'#3553cf',.1,'right:-120px;bottom:-60px'],[220,'#5b7cf0',.3,'right:-30px;bottom:120px'],[120,SKY,.5,'left:-40px;bottom:40px'],[70,TOM,.7,'left:-10px;bottom:150px']]
   :[[560,'#4d6ee8',.1,'right:-80px;top:-120px'],[380,'#4d6ee8',.25,'right:220px;bottom:-140px'],[260,'#7d98f6',.4,'right:-40px;bottom:-60px'],[150,SKY,.6,'left:40%;top:-50px'],[90,TOM,.8,'right:46%;bottom:60px'],[48,WHITE,.9,'left:8%;bottom:40px']];
  const els=C.map(([s,c,f,pos])=>disc(`width:${s}px;height:${s}px;${pos}`,c,f));const sp=els.map((e,i)=>gsap.to(e,{y:rnd(-18,18),x:rnd(-14,14),duration:rnd(5,8),repeat:-1,yoyo:true,ease:'sine.inOut'}));
  const m=motion(els);return()=>{m();sp.forEach(s=>s.kill())}}},

{name:'ちぎり絵',desc:'紙を手でちぎったような、ぎざぎざの縁の層を重ねます。白い紙の繊維のような細かい点と、ざらつきを足して手作り感を出します。',
 init(){const s=layers([['#3a5ad6',torn(140,26,4),.2],['#5b7cf0',torn(185,20,8),.45],[SKY,torn(232,14,15),.75],[WHITE,torn(272,8,21),1]]);
  bg.insertAdjacentHTML('beforeend','<div class="grain"></div>');const a=disc('width:190px;height:190px;right:-50px;top:-60px;border-radius:47% 53% 50% 50%/52% 46% 54% 48%',TOM,.15);
  return motion([...s,a])}},

{name:'斜めに上がる',desc:'右に向かって高くなる斜めの紙を重ね、左上の文字側を広く空けます。視線が左上の見出しから右下のカードへ流れます。',
 init(){const s=layers([['#3a5ad6',slope(220,40,24,180),.2],['#5b7cf0',slope(250,90,18,150,1),.45],[SKY,slope(272,150,12,130,2),.75],[WHITE,slope(290,210,8,160,3),1]],{h:'clamp(180px,48vw,480px)'});
  const a=disc('width:120px;height:120px;right:-30px;top:-40px',TOM,.2);return motion([...s,a])}},

{name:'海と小舟',desc:'波がゆっくり揺れ、紙で折った小舟が波の上で上下します。遊び心のある、いちばん物語のある案です。',
 init(){const mk=[t=>wave(140,22,170,t),t=>wave(190,16,130,t*1.2+1),t=>wave(236,12,110,t*.9+2),t=>wave(272,7,150,t+3)];
  const s=layers([['#3a5ad6',mk[0](0),.2],['#5b7cf0',mk[1](0),.45],[SKY,mk[2](0),.75],[WHITE,mk[3](0),1]]);
  const boat=document.createElement('div');boat.className='boat';boat.innerHTML='<svg viewBox="0 0 120 90"><path d="M60 8 L60 58 L22 58Z" fill="#fff"/><path d="M64 18 L64 58 L94 58Z" fill="#ff5a36"/><path d="M8 60 L112 60 L96 82 L24 82Z" fill="#16246e"/></svg>';bg.insertBefore(boat,s[3]);
  const sun=disc('width:190px;height:190px;right:-50px;top:-60px',TOM,.15);
  const m=motion([...s,sun]),w=sway(s,mk);
  const bt=loop(t=>{const W=bg.clientWidth,lay=s[2],Hh=lay.getBoundingClientRect().height,px=.3*W,y=wave(236,12,110,(RM?0:t*.25)*.9+2).split(' L')[Math.round(.3*1200/20)+2];const yy=+y.split(' ')[1];boat.style.left=px+'px';boat.style.bottom=(Hh*(1-yy/300)-6)+'px';boat.style.transform=`rotate(${Math.sin(t*.25*.9+2+.3*1200/110)*-8}deg)`});
  return()=>{m();w();bt()}}}
];

const bar=document.createElement('div');bar.className='labbar';bar.innerHTML='<button class="tog" type="button" aria-label="パネルを小さくする">–</button><div class="nums">'+V.map((v,i)=>`<button type="button" data-v="${i+1}">${i+1}</button>`).join('')+'</div><div class="body"><b></b><p></p><div class="nav2"><button type="button" data-step="-1">‹ 前の案</button><button type="button" data-step="1">次の案 ›</button></div></div>';document.body.append(bar);
let cur=0,cleanup=null;
function show(n){n=((n-1+V.length)%V.length)+1;if(cleanup){try{cleanup()}catch(e){}}gsap.killTweensOf(bg.querySelectorAll('*'));bg.innerHTML='';cur=n;const v=V[n-1];cleanup=v.init()||null;
  bar.querySelector('b').textContent='6-'+n+'. '+v.name;bar.querySelector('p').textContent=v.desc;
  bar.querySelectorAll('.nums button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===n));history.replaceState(null,'','?v='+n+location.hash)}
bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.v)show(+b.dataset.v);else if(b.dataset.step)show(cur+ +b.dataset.step);else if(b.classList.contains('tog')){bar.classList.toggle('min');b.textContent=bar.classList.contains('min')?'+':'–'}});
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,dialog'))return;if(e.key==='ArrowRight')show(cur+1);if(e.key==='ArrowLeft')show(cur-1)});
let rt=0,lw=innerWidth;addEventListener('resize',()=>{if(innerWidth===lw)return;lw=innerWidth;clearTimeout(rt);rt=setTimeout(()=>show(cur),300)});
show(+(new URLSearchParams(location.search).get('v'))||1);
