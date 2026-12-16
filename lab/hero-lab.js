/* トップの青い背景を10通り試すための見本。hero-lab.html だけで読み込む */
import createGlobe from './cobe.js';
const gsap=window.gsap;gsap.registerPlugin(window.ScrollTrigger);
const hero=document.querySelector('.hero');
const bg=document.createElement('div');bg.className='hbg';bg.setAttribute('aria-hidden','true');hero.prepend(bg);
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const BLUE='#2347c8',SKY='#e3eaff',TOM='#ff5a36',NAVY='#16246e';
const rnd=(a,b)=>a+Math.random()*(b-a);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* データ（絵のIDと発祥地） */
const D=await fetch('data/index.json').then(r=>r.json()).then(M=>Promise.all(M.batches.map(b=>fetch(b).then(r=>r.json())))).then(L=>L.flat());
const IDS=shuffle([...new Set(D.map(h=>h.id))]);
const PTS=D.filter(h=>h.lat!=null&&h.lon!=null).map(h=>[h.lat,h.lon]);
const pic=(i,cls='')=>`<img${cls?` class="${cls}"`:''} src="img/${IDS[i%IDS.length]}.webp" alt="" loading="lazy" decoding="async">`;

/* 共通：マウスの位置（-1〜1） */
const mouse={x:0,y:0};hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();mouse.x=(e.clientX-r.left)/r.width*2-1;mouse.y=(e.clientY-r.top)/r.height*2-1});
function loop(f){let id=0,t0=performance.now();const tick=t=>{f((t-t0)/1000);id=requestAnimationFrame(tick)};id=requestAnimationFrame(tick);return()=>cancelAnimationFrame(id)}
function canvas(){const c=document.createElement('canvas');bg.append(c);const ctx=c.getContext('2d');const fit=()=>{const d=Math.min(devicePixelRatio,2);c.width=bg.clientWidth*d;c.height=bg.clientHeight*d;ctx.setTransform(d,0,0,d,0,0)};fit();const ro=new ResizeObserver(fit);ro.observe(bg);return{c,ctx,w:()=>bg.clientWidth,h:()=>bg.clientHeight,stop:()=>ro.disconnect()}}

const V=[
{name:'浮かぶ挿絵',plugin:'GSAP',desc:'趣味の挿絵が奥・中・手前の3層に浮かび、マウスやスクロールに合わせて層ごとに違う速さで動きます。奥の絵はぼかして奥行きを出します。',
 init(){bg.className='hbg v1';const W=bg.clientWidth,Hh=bg.clientHeight,mob=W<820;
  const spots=mob?[[4,6,90,'mid'],[78,4,80,'far'],[86,40,110,'near'],[-6,52,100,'near'],[60,62,70,'far'],[30,90,90,'mid'],[90,84,80,'mid']]
   :[[2,8,100,'mid'],[16,62,80,'far'],[34,4,70,'far'],[40,74,120,'near'],[-3,78,140,'near'],[50,40,60,'far'],[60,2,90,'mid'],[93,10,130,'near'],[96,62,90,'mid'],[72,86,110,'near'],[24,30,60,'far'],[84,46,70,'far']];
  const els=spots.map(([x,y,s,d],i)=>{const t=document.createElement('div');t.className='tile '+d;t.style.cssText=`left:${x}%;top:${y}%;width:${s}px;height:${s}px`;t.innerHTML=pic(i);t.dataset.d=d==='far'?.3:d==='mid'?.6:1;bg.append(t);return t});
  const tw=els.map((t,i)=>gsap.to(t,{y:'+=14',rotation:rnd(-6,6),duration:rnd(3,5),repeat:-1,yoyo:true,ease:'sine.inOut',delay:i*.2}));
  const st=els.map(t=>gsap.to(t,{yPercent:-60*t.dataset.d,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}}));
  gsap.from(els,{opacity:0,scale:.6,duration:.9,stagger:.06,ease:'back.out(1.6)'});
  const stop=loop(()=>{for(const t of els){const d=+t.dataset.d;gsap.to(t,{x:mouse.x*30*d,duration:.8,overwrite:'auto'})}});
  return()=>{stop();tw.forEach(t=>t.kill());st.forEach(t=>{t.scrollTrigger.kill();t.kill()})}}},

{name:'斜めに流れる挿絵',plugin:'CSS',desc:'すべての趣味の挿絵が斜めの帯になって、ゆっくり左右に流れ続けます。図鑑らしく「たくさん集まっている」感じが出ます。左側は青を濃くして文字を読みやすくしています。',
 init(){bg.className='hbg v2';const rows=4,per=16;let h='<div class="rows">';for(let r=0;r<rows;r++){let s='';for(let i=0;i<per;i++)s+=pic(r*per+i);h+='<div class="row">'+s+s+'</div>'}bg.innerHTML=h+'</div><div class="veil"></div>';return()=>{}}},

{name:'ゆらぐ光',plugin:'GSAP',desc:'青の上に、水色・朱色・紺の大きな光のかたまりがゆっくり漂います。紙のようなざらつきを重ねて、のっぺりしない深みを出します。',
 init(){bg.className='hbg v3';const cols=[[SKY,.55],['#5b7cf0',.9],[TOM,.45],[NAVY,.9],['#8fb0ff',.6]];
  const bl=cols.map(([c,o],i)=>{const b=document.createElement('div');b.className='blob';const s=rnd(380,620);b.style.cssText=`width:${s}px;height:${s}px;background:${c};opacity:${o};left:${rnd(-10,80)}%;top:${rnd(-30,60)}%;${c===NAVY?'mix-blend-mode:multiply':''}`;bg.append(b);return b});
  bg.insertAdjacentHTML('beforeend','<div class="grain"></div>');
  const tw=bl.map(b=>{const go=()=>gsap.to(b,{x:rnd(-260,260),y:rnd(-160,160),scale:rnd(.8,1.25),duration:rnd(6,10),ease:'sine.inOut',onComplete:go});return go()});
  return()=>gsap.killTweensOf(bl)}},

{name:'回る地球儀',plugin:'cobe（WebGL）',desc:'点で描いた大きな地球儀が背景の中央でゆっくり回り、趣味の発祥地に朱色の点が灯ります。「世界中の趣味」をひと目で伝えます。',
 init(){bg.className='hbg v4';const c=document.createElement('canvas');c.className='globe';bg.append(c);let phi=0,w=c.offsetWidth;
  const g=createGlobe(c,{devicePixelRatio:2,width:w*2,height:w*2,phi:0,theta:.25,dark:1,diffuse:1.4,mapSamples:20000,mapBrightness:7,baseColor:[.16,.26,.78],markerColor:[1,.35,.21],glowColor:[.75,.82,1],opacity:.9,markers:PTS.map(p=>({location:p,size:.022}))});
  gsap.from(c,{opacity:0,scale:.9,duration:1.2,ease:'power2.out'});
  const stop=loop(()=>{phi+=RM?0:.0025;g.update({phi:phi+mouse.x*.3,theta:.25+mouse.y*.08})});
  return()=>{stop();g.destroy()}}},

{name:'漂う図形',plugin:'Canvas',desc:'丸・輪・半円などの小さな図形が泡のように上へ漂い、マウスを近づけるとよけます。「他の趣味をランダム表示」を押すと、ボタンから図形がはじけます。',
 init(){bg.className='hbg v5';const k=canvas(),P=[],cols=[SKY,'#ffffff',TOM,'#8fb0ff'];
  const add=(x,y,burst)=>P.push({x,y,r:rnd(3,burst?9:14),t:Math.floor(rnd(0,4)),c:cols[Math.floor(rnd(0,4))],vx:burst?rnd(-3,3):rnd(-.15,.15),vy:burst?rnd(-4,-1):rnd(-.5,-.15),a:rnd(.25,.7),rot:rnd(0,6),life:burst?90:Infinity});
  for(let i=0;i<70;i++)add(rnd(0,k.w()),rnd(0,k.h()));
  const onRoll=e=>{if(e.target.id!=='rollAgain')return;const r=e.target.getBoundingClientRect(),b=bg.getBoundingClientRect();for(let i=0;i<26;i++)add(r.left+r.width/2-b.left,r.top-b.top,true)};document.addEventListener('click',onRoll);
  const stop=loop(()=>{const{ctx}=k,W=k.w(),Hh=k.h(),mx=(mouse.x+1)/2*W,my=(mouse.y+1)/2*Hh;ctx.clearRect(0,0,W,Hh);
   for(let i=P.length-1;i>=0;i--){const p=P[i];const dx=p.x-mx,dy=p.y-my,d=Math.hypot(dx,dy);if(d<120){p.x+=dx/d*1.5;p.y+=dy/d*1.5}
    p.x+=p.vx;p.y+=p.vy;p.rot+=.01;if(p.life!==Infinity){p.vy+=.08;p.life--;if(p.life<=0){P.splice(i,1);continue}}
    if(p.y<-20){p.y=Hh+20;p.x=rnd(0,W)}
    ctx.save();ctx.globalAlpha=p.life!==Infinity?Math.min(1,p.life/40):p.a;ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillStyle=ctx.strokeStyle=p.c;ctx.lineWidth=2.5;ctx.beginPath();
    if(p.t===0)ctx.arc(0,0,p.r,0,7),ctx.fill();else if(p.t===1)ctx.arc(0,0,p.r,0,7),ctx.stroke();else if(p.t===2)ctx.arc(0,0,p.r,0,Math.PI),ctx.fill();else ctx.rect(-p.r*.7,-p.r*.7,p.r*1.4,p.r*1.4),ctx.fill();ctx.restore()}});
  return()=>{stop();k.stop();document.removeEventListener('click',onRoll)}}},

{name:'切り絵の重なり',plugin:'GSAP',desc:'色紙を切って重ねたような波が下から4枚重なり、影で奥行きを出します。マウスやスクロールで手前の紙ほど大きく動きます。挿絵の平らな画風と合わせやすい案です。',
 init(){bg.className='hbg v6';const layers=[['#3a5ad6',.0,'M0 120 C 180 40 360 160 560 90 S 900 30 1200 110 L1200 300 L0 300Z',.2],['#5b7cf0',.2,'M0 170 C 220 110 380 210 620 150 S 980 100 1200 170 L1200 300 L0 300Z',.45],['#e3eaff',.0,'M0 230 C 240 190 420 260 660 220 S 1000 190 1200 240 L1200 300 L0 300Z',.75],['#ffffff',.0,'M0 270 C 260 250 520 290 760 268 S 1040 258 1200 276 L1200 300 L0 300Z',1]];
  const els=layers.map(([c,,d,f])=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 1200 300');s.setAttribute('preserveAspectRatio','none');s.style.height='42%';s.innerHTML=`<path d="${d}" fill="${c}"/>`;s.dataset.f=f;bg.append(s);return s});
  const sun=document.createElement('div');sun.className='sun';sun.style.cssText=`width:160px;height:160px;background:${TOM};right:8%;top:10%`;const moon=document.createElement('div');moon.className='sun';moon.style.cssText=`width:60px;height:60px;background:${SKY};left:44%;top:14%;opacity:.9`;bg.prepend(sun,moon);
  gsap.from(els,{yPercent:100,duration:1.1,stagger:.12,ease:'power3.out'});
  const st=[...els,sun,moon].map((e,i)=>gsap.to(e,{y:-(e.dataset.f||.3)*120,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}}));
  const stop=loop(()=>{els.forEach(e=>gsap.to(e,{x:mouse.x*40*e.dataset.f,duration:1,overwrite:'auto'}));gsap.to(sun,{x:mouse.x*-15,y:mouse.y*-10,duration:1.2,overwrite:'auto'})});
  return()=>{stop();st.forEach(t=>{t.scrollTrigger.kill();t.kill()})}}},

{name:'方眼ノートと光',plugin:'CSS＋GSAP',desc:'図鑑のノートのような方眼を薄く敷き、マウスの位置にやわらかい光がついてきます。斜めに光の帯がときどき通ります。いちばん控えめで、読みやすさを崩さない案です。',
 init(){bg.className='hbg v7';bg.innerHTML='<div class="grid"></div><div class="sweep"></div><div class="spot"></div>';const sp=bg.querySelector('.spot');
  const stop=loop(()=>gsap.to(sp,{left:((mouse.x+1)/2*100)+'%',top:((mouse.y+1)/2*100)+'%',duration:1.2,overwrite:'auto'}));return stop}},

{name:'奥へ続く床',plugin:'CSS 3D',desc:'挿絵のタイルを敷いた床が遠近法で奥へ続き、ゆっくりこちらへ流れてきます。「趣味がどこまでも続いている」ような奥行きの強い案です。',
 init(){bg.className='hbg v8';let h='<div class="floor">';for(let i=0;i<14*8;i++)h+=pic(i);bg.innerHTML=h+'</div><div class="fade"></div>';return()=>{}}},

{name:'光の輪',plugin:'SVG＋GSAP',desc:'ランダム表示のカードの後ろに、点線や目盛りのついた大きな輪が何重にも重なり、ゆっくり逆向きに回ります。カードに視線が集まり、舞台のような奥行きが出ます。',
 init(){bg.className='hbg v9';const R=[[360,'#e3eaff',.35,'0'],[430,'#e3eaff',.45,'2 12'],[500,'#ffffff',.22,'0'],[570,'#ff5a36',.7,'1 20'],[640,'#e3eaff',.28,'50 16'],[700,'#ffffff',.16,'0']];
  bg.innerHTML='<svg viewBox="0 0 1400 1400"><defs><radialGradient id="glow"><stop offset="0" stop-color="#8fb0ff" stop-opacity=".55"/><stop offset="1" stop-color="#2347c8" stop-opacity="0"/></radialGradient></defs><circle cx="700" cy="700" r="600" fill="url(#glow)"/>'+R.map(([r,c,o,da],i)=>`<g class="r r${i%3+1}"><circle cx="700" cy="700" r="${r}" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="${da.startsWith('1 ')?6:2}" stroke-dasharray="${da}" stroke-linecap="round"/>${i===3?`<circle cx="${700+r}" cy="700" r="9" fill="${TOM}"/>`:''}</g>`).join('')+'</svg><div class="grain"></div>';
  const s=bg.querySelector('svg');gsap.from(s.querySelectorAll('g'),{scale:.6,opacity:0,transformOrigin:'700px 700px',duration:1.2,stagger:.08,ease:'power3.out'});
  const stop=loop(()=>gsap.to(s,{x:mouse.x*-20,y:mouse.y*-14,duration:1.4,overwrite:'auto'}));return stop}},

{name:'つながる趣味',plugin:'Canvas',desc:'趣味の挿絵を小さな丸にして星座のように散らし、近いもの同士を細い線で結びます。マウスを近づけると周りの点がつながって光ります。「趣味は趣味を呼ぶ」という見せ方です。',
 init(){bg.className='hbg v10';const k=canvas(),N=[],imgs=IDS.slice(0,14).map(id=>{const i=new Image();i.src='img/'+id+'.webp';return i});
  for(let i=0;i<64;i++)N.push({x:rnd(0,k.w()),y:rnd(0,k.h()),vx:rnd(-.25,.25),vy:rnd(-.25,.25),img:i<14?imgs[i]:null,r:i<14?rnd(18,30):rnd(2,4)});
  const stop=loop(()=>{const{ctx}=k,W=k.w(),Hh=k.h(),mx=(mouse.x+1)/2*W,my=(mouse.y+1)/2*Hh;ctx.clearRect(0,0,W,Hh);
   for(const n of N){n.x+=n.vx;n.y+=n.vy;if(n.x<-40||n.x>W+40)n.vx*=-1;if(n.y<-40||n.y>Hh+40)n.vy*=-1}
   for(let i=0;i<N.length;i++)for(let j=i+1;j<N.length;j++){const a=N[i],b=N[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<150){const near=Math.hypot((a.x+b.x)/2-mx,(a.y+b.y)/2-my)<160;ctx.strokeStyle=near?`rgba(255,90,54,${.9-d/170})`:`rgba(227,234,255,${.28-d/600})`;ctx.lineWidth=near?1.6:1;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
   for(const n of N){if(n.img&&n.img.complete){ctx.save();ctx.beginPath();ctx.arc(n.x,n.y,n.r,0,7);ctx.fillStyle=SKY;ctx.fill();ctx.clip();ctx.drawImage(n.img,n.x-n.r,n.y-n.r,n.r*2,n.r*2);ctx.restore();ctx.beginPath();ctx.arc(n.x,n.y,n.r,0,7);ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=2;ctx.stroke()}else{ctx.beginPath();ctx.arc(n.x,n.y,n.r,0,7);ctx.fillStyle='rgba(227,234,255,.8)';ctx.fill()}}});
  return()=>{stop();k.stop()}}}
];

/* 切り替えパネル */
const bar=document.createElement('div');bar.className='labbar';bar.innerHTML='<button class="tog" type="button" aria-label="パネルを小さくする">–</button><div class="nums">'+V.map((v,i)=>`<button type="button" data-v="${i+1}">${i+1}</button>`).join('')+'</div><div class="body"><b></b><p></p><small></small><div class="nav2"><button type="button" data-step="-1">‹ 前の案</button><button type="button" data-step="1">次の案 ›</button></div></div>';document.body.append(bar);
let cur=0,cleanup=null;
function show(n){n=((n-1+V.length)%V.length)+1;if(cleanup){try{cleanup()}catch(e){}}gsap.killTweensOf(bg.querySelectorAll('*'));bg.innerHTML='';bg.removeAttribute('style');cur=n;const v=V[n-1];cleanup=v.init()||null;
  bar.querySelector('b').textContent=n+'. '+v.name;bar.querySelector('p').textContent=v.desc;bar.querySelector('small').textContent='使っている仕組み：'+v.plugin;
  bar.querySelectorAll('.nums button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.v===n));history.replaceState(null,'','?v='+n+location.hash)}
bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.v)show(+b.dataset.v);else if(b.dataset.step)show(cur+ +b.dataset.step);else if(b.classList.contains('tog')){bar.classList.toggle('min');b.textContent=bar.classList.contains('min')?'+':'–'}});
document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,dialog'))return;if(e.key==='ArrowRight')show(cur+1);if(e.key==='ArrowLeft')show(cur-1)});
show(+(new URLSearchParams(location.search).get('v'))||1);
