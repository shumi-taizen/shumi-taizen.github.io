/* 角から重なる案（6-5）の派生の見本。corner-lab.html だけで読み込む */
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


const K=innerWidth<600?.55:1,H_=()=>hero.clientHeight,W_=()=>hero.clientWidth;
const POS={bl:s=>`left:${-s/2}px;bottom:${-s/2}px`,tr:s=>`right:${-s/2}px;top:${-s/2}px`,tl:s=>`left:${-s/2}px;top:${-s/2}px`,br:s=>`right:${-s/2}px;bottom:${-s/2}px`};
/* 丸い紙。shape: 円 / 'scallop' 花形 / 'wavy' 波形 / 'torn' ちぎり */
function blob(n,a,s0){if(!n)return null;seed=s0||5;let d='';for(let i=0;i<=360;i+=2){const t=i*Math.PI/180;let r=n==='scallop'?.94+.06*Math.cos(t*a):n==='wavy'?.95+.05*Math.sin(t*a):.95+(srand()-.5)*.05;d+=(i?'L':'M')+(r*Math.cos(t)).toFixed(3)+' '+(r*Math.sin(t)).toFixed(3)}return d+'Z'}
function C(c,size,color,f,o={}){size*=K;if(c==='tr'&&innerWidth<600)size*=.6;const e=document.createElement('div');e.className='corner';const sh=blob(o.shape,o.n||18,o.seed);
  e.style.cssText=`width:${size}px;height:${size}px;${POS[c](size)}`;
  if(sh){e.classList.add('svg');e.innerHTML=`<svg viewBox="-1 -1 2 2"><path d="${sh}" fill="${color}"/></svg>`}else e.style.background=color;
  if(o.ring){e.style.background='transparent';e.style.border=`${o.ring}px solid ${color}`;e.style.boxShadow='none'}
  e.dataset.f=f;bg.append(e);return e}
const spin=(els,deg=8,base=10)=>els.map((e,i)=>gsap.to(e,{rotation:i%2?deg:-deg,duration:base+i,repeat:-1,yoyo:true,ease:'sine.inOut'}));
const done=(m,arr)=>()=>{m&&m();arr.flat().forEach(t=>t&&t.kill&&t.kill())};
const B1='#4d6ee8',B2='#7d98f6';

const V=[
{name:'元の案（色を明るく）',desc:'6-5 のままです。左下と右上の角から丸い紙が重なり、ゆっくり傾きます。',
 init(){const els=[C('bl',760,B1,.15),C('bl',540,B2,.35),C('bl',340,SKY,.6),C('bl',170,WHITE,.9),C('tr',620,B1,.15),C('tr',420,B2,.4),C('tr',210,TOM,.8)];return done(motion(els,{intro:'none'}),spin(els))}},

{name:'花形の紙',desc:'縁をレースのような花形に切った紙を重ねます。回ると縁の凹凸が動いて見えます。',
 init(){const els=[C('bl',760,B1,.15,{shape:'scallop',n:22}),C('bl',540,B2,.35,{shape:'scallop',n:18}),C('bl',340,SKY,.6,{shape:'scallop',n:14}),C('bl',170,WHITE,.9,{shape:'scallop',n:10}),C('tr',620,B1,.15,{shape:'scallop',n:20}),C('tr',420,B2,.4,{shape:'scallop',n:16}),C('tr',210,TOM,.8,{shape:'scallop',n:12})];
  return done(motion(els,{intro:'none'}),els.map((e,i)=>gsap.to(e,{rotation:(i%2?1:-1)*360,duration:120+i*20,repeat:-1,ease:'none'})))}},

{name:'波形の縁',desc:'縁がゆるく波打つ紙です。丸よりやわらかく、水面のような印象になります。',
 init(){const els=[C('bl',780,B1,.15,{shape:'wavy',n:7}),C('bl',560,B2,.35,{shape:'wavy',n:6}),C('bl',350,SKY,.6,{shape:'wavy',n:5}),C('bl',180,WHITE,.9,{shape:'wavy',n:4}),C('tr',640,B1,.15,{shape:'wavy',n:7}),C('tr',430,B2,.4,{shape:'wavy',n:6}),C('tr',220,TOM,.8,{shape:'wavy',n:5})];
  return done(motion(els,{intro:'none'}),spin(els,20,12))}},

{name:'ちぎった丸',desc:'手でちぎったような縁の丸です。ちぎり絵の手作り感と、角から重なる形を合わせました。',
 init(){const els=[C('bl',760,B1,.15,{shape:'torn',seed:3}),C('bl',540,B2,.35,{shape:'torn',seed:9}),C('bl',340,SKY,.6,{shape:'torn',seed:17}),C('bl',170,WHITE,.9,{shape:'torn',seed:29}),C('tr',620,B1,.15,{shape:'torn',seed:41}),C('tr',420,B2,.4,{shape:'torn',seed:53}),C('tr',210,TOM,.8,{shape:'torn',seed:61})];
  bg.insertAdjacentHTML('beforeend','<div class="grain"></div>');return done(motion(els,{intro:'none'}),spin(els,6))}},

{name:'四隅から',desc:'四つの角すべてから小さめの紙を重ねます。画面全体が額縁のように囲まれます。',
 init(){const els=[C('bl',520,B1,.15),C('bl',340,SKY,.5),C('bl',160,WHITE,.9),C('tr',480,B1,.15),C('tr',300,B2,.45),C('tr',140,TOM,.8),C('tl',300,B1,.2),C('tl',150,B2,.6),C('br',360,B2,.2),C('br',180,SKY,.6)];
  return done(motion(els,{intro:'none'}),spin(els))}},

{name:'朱色が主役',desc:'右上の朱色を大きくし、水色と白の細い紙で縁どります。左下は青だけで控えめにします。',
 init(){const els=[C('bl',700,B1,.15),C('bl',460,B2,.4),C('tr',700,WHITE,.1),C('tr',640,SKY,.25),C('tr',560,TOM,.45),C('tr',300,'#ff7a5c',.7),C('tr',120,WHITE,.95)];
  return done(motion(els,{intro:'none'}),spin(els,6))}},

{name:'軌道をめぐる挿絵',desc:'左下の丸を軌道に見立て、縁の上を趣味の挿絵がゆっくり回ります。図鑑の中身が背景から見えます。',
 init(){hero.classList.add('tall');const els=[C('bl',900,B1,.15),C('bl',640,B2,.3),C('bl',420,SKY,.5),C('bl',170,TOM,.8),C('tr',620,B1,.15),C('tr',420,B2,.4),C('tr',210,TOM,.8)];
  const R=(420*K)/2+((640-420)*K)/4,n=innerWidth<600?4:5,sz=(innerWidth<600?44:64);
  const orb=Array.from({length:n},(_,i)=>{const e=document.createElement('div');e.className='badge orbit';e.style.cssText=`width:${sz}px;height:${sz}px`;e.innerHTML=`<img src="img/${IDS[i]}.webp" alt="">`;bg.append(e);return {e,a0:i/n}});
  const m=motion(els,{intro:'none'});gsap.from(orb.map(o=>o.e),{scale:0,duration:.8,stagger:.08,delay:.5,ease:'back.out(1.7)'});
  const st=loop(t=>{const Hh=H_();orb.forEach(o=>{const a=(.06+((o.a0+t*(RM?0:.012))%1)*.88)*Math.PI/2;o.e.style.left=(R*Math.sin(a)-sz/2)+'px';o.e.style.top=(Hh-R*Math.cos(a)-sz/2)+'px'})});
  return()=>{m();st();hero.classList.remove('tall')}}},

{name:'回る扇',desc:'角の丸を扇子のように色違いの切れ目に分け、ゆっくり回します。和の雰囲気が少し出ます。',
 init(){const fan=(c,size,cols,f,dir)=>{size*=K;const e=document.createElement('div');e.className='corner svg';e.style.cssText=`width:${size}px;height:${size}px;${POS[c](size)}`;let p='';const n=24;for(let i=0;i<n;i++){const a1=i/n*2*Math.PI,a2=(i+1)/n*2*Math.PI;p+=`<path d="M0 0 L${Math.cos(a1).toFixed(3)} ${Math.sin(a1).toFixed(3)} A1 1 0 0 1 ${Math.cos(a2).toFixed(3)} ${Math.sin(a2).toFixed(3)}Z" fill="${cols[i%cols.length]}"/>`}e.innerHTML=`<svg viewBox="-1 -1 2 2">${p}</svg>`;e.dataset.f=f;bg.append(e);gsap.to(e,{rotation:dir*360,duration:90,repeat:-1,ease:'none'});return e};
  const els=[fan('bl',760,[B1,'#5b7cf0'],.15,1),C('bl',480,SKY,.5),fan('bl',300,[WHITE,'#f1f4ff'],.8,-1),fan('tr',600,[B1,'#5b7cf0'],.15,-1),fan('tr',260,[TOM,'#ff7a5c'],.7,1)];
  return motion(els,{intro:'none'})}},

{name:'水紋の輪',desc:'塗った紙ではなく、細い輪が角から広がっては消えていきます。いちばん静かで軽い案です。',
 init(){const els=[C('bl',420,B1,.2),C('tr',300,B1,.2),C('tr',120,TOM,.6)];const rings=[];
  ['bl','tr'].forEach((c,j)=>{for(let i=0;i<5;i++){const r=C(c,j?760:1000,j?SKY:WHITE,.3,{ring:3});rings.push(gsap.fromTo(r,{scale:.25,opacity:.9},{scale:1,opacity:0,duration:7,repeat:-1,delay:i*1.4+j*.7,ease:'sine.out'}))}});
  return done(motion(els,{intro:'none'}),rings)}},

{name:'右下に大きく',desc:'右下の角から大きな紙を重ね、カードの後ろに敷きます。左上の見出しの側はすっきり空けます。',
 init(){const els=[C('br',1560,B1,.1),C('br',1200,B2,.25),C('br',860,SKY,.45),C('br',520,WHITE,.7),C('tr',160,TOM,.85)];
  return done(motion(els,{intro:'none'}),spin(els,5,12))}}
];

const bar=document.createElement('div');bar.className='labbar';bar.innerHTML='<button class="tog" type="button" aria-label="パネルを小さくする">–</button><div class="nums">'+V.map((v,i)=>`<button type="button" data-v="${i+1}">${i+1}</button>`).join('')+'</div><div class="body"><b></b><p></p><div class="nav2"><button type="button" data-step="-1">‹ 前の案</button><button type="button" data-step="1">次の案 ›</button></div></div>';document.body.append(bar);
let cur=0,cleanup=null;
function show(n){n=((n-1+V.length)%V.length)+1;if(cleanup){try{cleanup()}catch(e){}}gsap.killTweensOf(bg.querySelectorAll('*'));bg.innerHTML='';cur=n;const v=V[n-1];cleanup=v.init()||null;
  bar.querySelector('b').textContent='6-5-'+n+'. '+v.name;bar.querySelector('p').textContent=v.desc;
  bar.querySelectorAll('.nums button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===n));history.replaceState(null,'','?v='+n+location.hash)}
bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.v)show(+b.dataset.v);else if(b.dataset.step)show(cur+ +b.dataset.step);else if(b.classList.contains('tog')){bar.classList.toggle('min');b.textContent=bar.classList.contains('min')?'+':'–'}});
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,dialog'))return;if(e.key==='ArrowRight')show(cur+1);if(e.key==='ArrowLeft')show(cur-1)});
let rt=0,lw=innerWidth;addEventListener('resize',()=>{if(innerWidth===lw)return;lw=innerWidth;clearTimeout(rt);rt=setTimeout(()=>show(cur),300)});
show(+(new URLSearchParams(location.search).get('v'))||1);
