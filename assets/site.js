window.siteReady=true;
(()=>{
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=(s,c=document)=>c.querySelector(s), $$=(s,c=document)=>[...c.querySelectorAll(s)];
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));

/* ---- entrance + glitch ---- */
let entered=false;
const go=()=>{if(entered)return;entered=true;requestAnimationFrame(()=>document.documentElement.classList.add('loaded'))};
if(document.readyState==='complete') go(); else addEventListener('load',go);
setTimeout(go,1600);

/* ---- nav ---- */
const nav=$('#nav');
const mb=$('#menuBtn'),menu=$('#menu');
mb.addEventListener('click',()=>{const o=mb.getAttribute('aria-expanded')!=='true';mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Close menu':'Open menu');menu.classList.toggle('open',o);document.body.style.overflow=o?'hidden':''});
$$('#menu a').forEach(a=>a.addEventListener('click',()=>{if(mb.getAttribute('aria-expanded')==='true')mb.click()}));
mb.addEventListener('click',()=>{if(mb.getAttribute('aria-expanded')==='true')setTimeout(()=>$('#menu a').focus(),50)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&mb.getAttribute('aria-expanded')==='true'){mb.click();mb.focus()}
  if(e.key==='Tab'&&mb.getAttribute('aria-expanded')==='true'){const f=[mb,...$$('#menu a')];const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}});
matchMedia('(min-width:821px)').addEventListener('change',e=>{if(e.matches&&mb.getAttribute('aria-expanded')==='true')mb.click()});

/* ---- maroon smoke (replaces the light strands) ---- */
function smoke(c){
  const ctx=c.getContext('2d');let w,h,t=Math.random()*1000,vis=true;
  const blobs=[...Array(7)].map((_,i)=>({px:Math.random()*6.28,py:Math.random()*6.28,sx:.05+Math.random()*.08,sy:.04+Math.random()*.07,ax:.32+Math.random()*.18,ay:.28+Math.random()*.2,cx:.45+Math.random()*.4,cy:.3+Math.random()*.5,r:.28+Math.random()*.26,c:i%3===0?'242,36,61':(i%3===1?'122,10,24':'60,6,14'),a:i%3===0?.2:.5}));
  function size(){w=c.clientWidth;h=c.clientHeight;c.width=Math.max(1,w/2);c.height=Math.max(1,h/2);ctx.setTransform(.5,0,0,.5,0,0)}
  function frame(){
    ctx.clearRect(0,0,w,h);
    for(const b of blobs){const x=w*(b.cx+Math.sin(t*b.sx+b.px)*b.ax*.5),y=h*(b.cy+Math.cos(t*b.sy+b.py)*b.ay*.5),r=Math.max(w,h)*b.r;
      const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${b.c},${b.a})`);g.addColorStop(1,`rgba(${b.c},0)`);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
    t+=.008;if(!reduce&&vis&&!window.motionPaused)requestAnimationFrame(frame)}
  size();addEventListener('resize',()=>{size();frame()});
  new IntersectionObserver(([e])=>{const was=vis;vis=e.isIntersecting;if(vis&&!was&&!reduce&&!window.motionPaused)requestAnimationFrame(frame)}).observe(c);
  c.resume=()=>{if(!reduce&&vis)requestAnimationFrame(frame)};
  frame();
}
/* pause or resume continuous motion; remembered per visitor */
{const mt=$('#motionToggle');let saved=null;try{saved=localStorage.getItem('motion')}catch(e){}
 window.motionPaused=reduce||saved==='off';
 const sync=()=>{mt.setAttribute('aria-pressed',window.motionPaused);mt.textContent=window.motionPaused?'Play motion':'Pause motion';document.documentElement.classList.toggle('still',window.motionPaused)};
 sync();mt.addEventListener('click',()=>{window.motionPaused=!window.motionPaused;try{localStorage.setItem('motion',window.motionPaused?'off':'on')}catch(e){};sync();if(!window.motionPaused)$('#smoke').resume&&$('#smoke').resume()});}
smoke($('#smoke'));

/* ---- reveal on enter ---- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15,rootMargin:'0px 0px -8% 0px'});
$$('[data-fade],.clip').forEach(el=>io.observe(el));
const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target._rv.classList.add('in');rio.unobserve(e.target)}}),{threshold:0,rootMargin:'0px 0px -10% 0px'});
$$('[data-reveal]').forEach(el=>{const p=el.parentElement;p._rv=el;rio.observe(p)});

/* ---- word highlight ---- */
const wf=$('#wordfx');let ws=[];
if(wf){
  const parts=wf.textContent.split(/(\*[^*]+\*)/);wf.innerHTML='';
  parts.forEach(p=>{const hot=p.startsWith('*');(hot?p.slice(1,-1):p).split(/(\s+)/).forEach(tok=>{if(!tok||/^\s+$/.test(tok)){wf.append(tok);return}const s=document.createElement('span');s.className='w'+(hot?' hot':'');s.textContent=tok;wf.append(s)})});
  ws=$$('.w',wf); if(reduce) ws.forEach(w=>w.classList.add('on'));
}

/* ---- odometer counters ---- */
$$('[data-roll]').forEach(el=>{
  const val=el.dataset.roll;el.textContent='';const sr=document.createElement('span');sr.className='sr-only';sr.textContent=val;el.before(sr);el.setAttribute('aria-hidden','true');el.classList.add('roll');const cols=[];
  [...val].forEach((ch,i)=>{
    if(!/\d/.test(ch)){const s=document.createElement('span');s.className='sep';s.dataset.ch=ch;el.append(s);return}
    const col=document.createElement('span');col.className='col';const d=+ch,loops=2+(val.length-i);let html='';
    for(let k=0;k<=loops*10+d;k++)html+=(k?'\n':'')+(k%10);col.dataset.seq=html;col.dataset.end=loops*10+d;
    col.style.transform=`translateY(-${(loops*10+d)*.9}em)`;el.append(col);cols.push(col);
  });
  /* measure the real line pitch in pixels, so Safari's line rounding can't drift the digits */
  /* whole pixel line height, so every row is identical on every browser */
  const fit=()=>{const fs=parseFloat(getComputedStyle(el).fontSize);const p=Math.round(fs*.9);el.style.setProperty('--lh',p+'px');el.style.height=p+'px';el.querySelectorAll('.sep').forEach(s=>{s.style.height=p+'px';s.style.lineHeight=p+'px'});return p};
  let done=reduce;
  const place=(k,anim)=>{const p=fit();cols.forEach((c,i)=>{c.style.transition=anim?`transform ${1.6+i*.25}s cubic-bezier(.2,.7,.1,1)`:'none';c.style.transform=`translateY(${-(k(c))*p}px)`})};
  const final=()=>place(c=>+c.dataset.end,false);
  (document.fonts?document.fonts.ready:Promise.resolve()).then(()=>{
    if(reduce){final();return}
    place(c=>c.dataset.end%10,false);
    new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();done=true;
      requestAnimationFrame(()=>requestAnimationFrame(()=>place(c=>+c.dataset.end,true)));
    },{threshold:.6}).observe(el);
  });
  addEventListener('resize',()=>{if(done)final()});
});

/* ---- horizontal pinned featured work ---- */
const hs=$('#work'),track=$('#track'),bar=$('#hsBar');
const wide=matchMedia('(min-width:1025px)');
function fitsPin(){hs.classList.add('pinned');const pin=hs.querySelector('.pin');const ok=pin.scrollHeight<=innerHeight+2;return ok}
function setupHS(){
  if(wide.matches&&!reduce&&fitsPin()){hs.classList.add('pinned');const dist=Math.max(0,track.scrollWidth-innerWidth);hs.style.height=(innerHeight+dist)+'px';hs.dataset.dist=dist}
  else{hs.classList.remove('pinned');hs.style.height='';track.style.transform=''}
}
/* mouse steers the pinned ribbon: move right to slide right, the wheel still works */
let hsTarget=null,lastWheel=0;
const steer=sec=>e=>{
  if(!sec.classList.contains('pinned'))return;
  if(performance.now()-lastWheel<350)return;
  const r=sec.getBoundingClientRect();if(r.top>2||r.bottom<innerHeight-2)return;
  const dist=+sec.dataset.dist;const m=innerWidth*.12;const p=clamp((e.clientX-m)/(innerWidth-2*m));
  hsTarget=scrollY+r.top+p*dist;
};
hs.addEventListener('mousemove',steer(hs));
/* 12 Days rows: same pinned scroll and mouse steering as the work ribbon */
const ds=$('section#days'),dRowEls=[$('#dRowA'),$('#dRowB')].filter(Boolean),dBar=$('#dBar');
function setupDays(){if(!ds)return;
  ds.classList.remove('pinned');ds.style.height='';dRowEls.forEach(r=>r.style.transform='');
  if(!(wide.matches&&!reduce))return;
  ds.classList.add('pinned');
  if(ds.querySelector('.pin').scrollHeight>innerHeight+2){ds.classList.remove('pinned');return}
  const d=dRowEls.map(r=>Math.max(0,r.scrollWidth-innerWidth));const dist=Math.max(...d);
  const span=Math.round(dist*.6);ds.dataset.dist=span;dRowEls.forEach((r,i)=>r.dataset.dist=d[i]);ds.style.height=(innerHeight+span)+'px';
}
ds&&ds.addEventListener('mousemove',steer(ds));
setupDays();addEventListener('resize',setupDays);addEventListener('load',setupDays);wide.addEventListener('change',setupDays);
addEventListener('wheel',()=>{lastWheel=performance.now();hsTarget=null},{passive:true});
addEventListener('keydown',()=>{hsTarget=null});
setupHS();addEventListener('resize',setupHS);wide.addEventListener('change',setupHS);
addEventListener('load',setupHS);

/* ---- marquee driven by time + scroll velocity ---- */
let lastY=scrollY,vel=0;
const mq=$('#marq');const mqN=$$('span',mq).length;mq.innerHTML+=mq.innerHTML;$$('span',mq).slice(mqN).forEach(x=>x.setAttribute('aria-hidden','true'));
let mx=0,mqHover=false;mq.addEventListener('pointerenter',()=>mqHover=true);mq.addEventListener('pointerleave',()=>mqHover=false);

/* ---- scroll engine ---- */
const portrait=$('#portrait'),heroCopy=$('#heroCopy'),roles=$('#roles'),wire=$('#wire'),roleEls=$$('.role'),ctLines=$$('#ct-h .l');
function tick(){
  const y=scrollY,vh=innerHeight;
  nav.classList.toggle('scrolled',y>30);
  vel+=((y-lastY)-vel)*.12;lastY=y;
  if(!reduce){
    // hero parallax out
    const hp=clamp(y/vh);
    if(!window.motionPaused&&!mqHover){mx-=.45;const half=mq.scrollWidth/2;if(-mx>half)mx+=half;mq.style.transform=`translateX(${mx}px)`}
    heroCopy.style.transform=`translateY(${hp*-70}px)`;heroCopy.style.opacity=1-hp*1.1;
    // word highlight
    if(ws.length){const r=wf.getBoundingClientRect();const p=clamp((vh*.85-r.top)/(r.height+vh*.3));const n=Math.round(p*ws.length);for(let i=0;i<ws.length;i++)ws[i].classList.toggle('on',i<n)}
    // pinned horizontal
    if(hsTarget!==null){const d=hsTarget-scrollY;if(Math.abs(d)<1)hsTarget=null;else scrollTo(0,scrollY+d*.1)}
    if(ds&&ds.classList.contains('pinned')){const r=ds.getBoundingClientRect();const p=clamp(-r.top/Math.max(1,+ds.dataset.dist));dRowEls.forEach(x=>x.style.transform=`translateX(${-p*(+x.dataset.dist)}px)`);dBar.style.setProperty('--p',p)}
    if(hs.classList.contains('pinned')){const r=hs.getBoundingClientRect();const dist=+hs.dataset.dist;const p=clamp(-r.top/Math.max(1,dist));track.style.transform=`translateX(${-p*dist}px)`;bar.style.setProperty('--p',p)}
    // experience wire
    const rr=roles.getBoundingClientRect();const wp=clamp((vh*.6-rr.top)/rr.height);wire.style.setProperty('--p',wp);
    roleEls.forEach(el=>{el.classList.toggle('lit',el.getBoundingClientRect().top<vh*.6)});
    // contact lines slide in from opposite sides
    const cr=$('#contact').getBoundingClientRect();const cp=clamp(1-(cr.top/vh));ctLines.forEach(l=>{l.style.transform=`translateX(${(1-cp)*l.dataset.x*18}vw)`});
  }
  requestAnimationFrame(tick);
}
if(reduce){addEventListener('scroll',()=>nav.classList.toggle('scrolled',scrollY>30),{passive:true});roleEls.forEach(r=>r.classList.add('lit'));wire.style.setProperty('--p',1)}
else requestAnimationFrame(tick);

/* ---- smooth anchor scroll ---- */
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href');if(id.length<2||a.id==='watchBtn')return;const t=$(id);if(!t)return;e.preventDefault();t.scrollIntoView({behavior:reduce?'auto':'smooth'});history.replaceState(null,'',id)}));

/* ---- film: click to load the YouTube player ---- */
const film=$('#film');
{const im=new Image();im.onload=()=>{if(im.naturalWidth<200)film.classList.add('noposter')};im.onerror=()=>film.classList.add('noposter');im.src='https://i.ytimg.com/vi/'+film.dataset.yt+'/maxresdefault.jpg'}
const filmHTML=film.innerHTML;function resetFilm(){film.innerHTML=filmHTML}
function playFilm(){if(film.querySelector('iframe'))return;if(typeof stopYT==='function')stopYT();film.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${film.dataset.yt}?autoplay=1&rel=0" title="The Optical Frontier" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;film.querySelector('iframe').focus()}
film.addEventListener('click',e=>{if(e.target.closest('.film-btn'))playFilm()});


/* ---- inline YouTube players on work cards ---- */
let activeYT=null;
function stopYT(){if(activeYT){activeYT.querySelector('iframe')?.remove();activeYT=null}}
document.addEventListener('click',e=>{const v=e.target.closest('[data-yt-inline]');if(!v||v.querySelector('iframe'))return;stopYT();if(film.querySelector('iframe'))resetFilm();const t=(v.querySelector('button')?.getAttribute('aria-label')||'Video').replace(/^Play /,'');v.insertAdjacentHTML('beforeend',`<iframe src="https://www.youtube-nocookie.com/embed/${v.dataset.ytInline}?autoplay=1&rel=0" title="${t} video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`);activeYT=v;v.querySelector('iframe').focus()});

/* ---- official award art: shown when the file exists ---- */
$$('.aw-art img').forEach(im=>{const ok=()=>im.parentElement.classList.add('has-img');if(im.complete){if(im.naturalWidth)ok();else im.remove()}else{im.addEventListener('load',ok);im.addEventListener('error',()=>im.remove())}});

/* ---- scroll scenes: kinetic hero type, film frames, 12 days rows, parallax ---- */
const kRows=$$('.k-row'),frSec=$('#frames'),frImgs=$$('.frame-stack img'),frCount=$('#frCount'),frBar=$('#frBar'),dSec=$('section#days'),dA=$('#dRowA'),dB=$('#dRowB'),pars=$$('[data-par]');let frI=0;
function scenes(){
  const vh=innerHeight;
  if(!reduce){
    kRows.forEach((r,i)=>{r.style.translate=`${(i%2?1:-1)*scrollY*.35}px 0`});
    const fr=frSec.getBoundingClientRect(),fp=clamp(-fr.top/Math.max(1,fr.height-vh)),idx=Math.min(frImgs.length-1,Math.floor(fp*frImgs.length));
    if(idx!==frI){frImgs[frI].classList.remove('on');frImgs[idx].classList.add('on');frI=idx;frCount.textContent=String(idx+1).padStart(2,'0')}
    frBar.style.setProperty('--p',fp);
    pars.forEach(p=>{const r=p.getBoundingClientRect();const off=(r.top+r.height/2-vh/2);p.style.transform=`translateY(${off*-(+p.dataset.par)}px)`});
  }
  requestAnimationFrame(scenes);
}
requestAnimationFrame(scenes);
$$('.d-ctrl button').forEach(b=>b.addEventListener('click',()=>{const r=document.getElementById(b.dataset.row);const c=r.querySelector('.dcard');r.scrollBy({left:(+b.dataset.dir)*(c.offsetWidth+16)*2,behavior:reduce?'auto':'smooth'})}));

/* ---- gallery ---- */
const tiles=$$('.tile');
/* masonry that keeps reading order, so each collection stays together */
const gals=$$('.gallery');
function masonry(){gals.forEach(gal=>{const cs=getComputedStyle(gal);const row=parseFloat(cs.gridAutoRows)||2,gap=14;
  $$('.tile',gal).forEach(t=>{if(t.offsetParent===null)return;const im=t.querySelector('img');const r=(+im.getAttribute('height')||3)/(+im.getAttribute('width')||4);const h=Math.min(t.clientWidth*r,560);t.style.gridRowEnd='span '+Math.ceil((h+gap)/row)})})}
gals.forEach(gal=>gal.classList.add('masonry'));masonry();addEventListener('resize',masonry);
const tio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');tio.unobserve(e.target)}}),{threshold:.1});
tiles.forEach(t=>tio.observe(t));
const g=$('#gallery'),mbtn=$('#moreBtn');
mbtn.addEventListener('click',()=>{const o=!g.classList.contains('all');g.classList.toggle('all',o);mbtn.setAttribute('aria-expanded',o);mbtn.textContent=o?'Show less':'Show all work';masonry();if(!o)$('#portfolio').scrollIntoView()});
$$('.filters button').forEach(b=>b.addEventListener('click',()=>{
  $$('.filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  const f=b.dataset.f;$$('.tile',g).forEach(t=>t.classList.toggle('hide',f!=='all'&&t.dataset.c!==f));
  if(f!=='all'){g.classList.add('all');mbtn.parentElement.hidden=true}else{g.classList.remove('all');mbtn.parentElement.hidden=false;mbtn.setAttribute('aria-expanded',false);mbtn.textContent='Show all work'}
  masonry();
}));
const lb=$('#lb'),li=$('#lbImg');let cur=0,last=null,items=[];
const full=src=>src.replace(/-sm\.jpg(\?.*)?$/,'.jpg');
function show(i){cur=(i+items.length)%items.length;const t=items[cur];li.removeAttribute('width');li.removeAttribute('height');li.src=t.src;li.alt=t.t;$('#lbT').textContent=t.t;$('#lbS').textContent=t.s||'';const multi=items.length>1;$('#lbP').hidden=!multi;$('#lbN').hidden=!multi}
function openList(list,i,from){items=list;last=from;show(i);lb.classList.add('open');lb.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';$('#lbX').focus()}
function close(){lb.classList.remove('open');lb.setAttribute('aria-hidden','true');document.body.style.overflow='';last&&last.focus&&last.focus()}
/* portfolio tiles */
tiles.forEach(t=>t.addEventListener('click',()=>{const v=$$('.tile',t.closest('.gallery')).filter(x=>x.offsetParent!==null);openList(v.map(x=>({src:`assets/work/${x.dataset.src}.jpg`,t:x.dataset.t,s:x.dataset.s})),v.indexOf(t),t)}));
/* every other campaign image: click to enlarge, arrows step through its group */
const zoomGroups=[
  ['#track .card .shot:not(.cm-open) img',null],
  ['#dRowA .dcard img','12 Days of Data Center, 2025'],
  ['#dRowB .dcard img','12 Days of Data Center, 2024'],
  ['#concepts .cn:not(.alt) figure img','Neural Network'],
  ['#concepts .bbh-grid figure img','Bring Broadband Home'],
];
zoomGroups.forEach(([sel,title])=>{const imgs=$$(sel);imgs.forEach((im,i)=>{
  im.classList.add('zoomable');im.tabIndex=0;im.setAttribute('role','button');
  const go=()=>openList(imgs.map(x=>({src:full(x.currentSrc||x.src),t:title||x.closest('.card')?.querySelector('h3')?.textContent||x.alt,s:x.alt})),i,im);
  im.addEventListener('click',go);im.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}});
})});
/* picture book cover: open the book pages from the portfolio */
const bookBtn=$('#bookCover');

/* film frames: click the scene to open the frame on screen */
const frPin=$('#frames .pin');
const frExtra=[{src:'assets/work/event-kickoff.jpg',t:'The Optical Frontier',s:'In the room. The 2025 regional kickoff in the main hall of The Grove Park Inn, Asheville.'}];
const frOpenList=k=>{const fr=$$('.frame-stack img');openList(fr.map((x,j)=>({src:x.currentSrc||x.src,t:'The Optical Frontier',s:`Frame ${String(j+1).padStart(2,'0')} of ${fr.length}`})).concat(frExtra),k,$('#frOpen'))};
$('#frOpen').addEventListener('click',e=>{e.stopPropagation();frOpenList(0)});
if(frPin){frPin.classList.add('zoomable');frPin.addEventListener('click',e=>{if(e.target.closest('a,button'))return;const fr=$$('.frame-stack img');const hit=fr.indexOf(e.target);const on=hit>=0&&reduce?hit:Math.max(0,fr.findIndex(x=>x.classList.contains('on')));openList(fr.map((x,k)=>({src:x.currentSrc||x.src,t:'The Optical Frontier',s:`Frame ${String(k+1).padStart(2,'0')} of ${fr.length}`})),on,frPin)})}
$('#lbX').onclick=close;$('#lbP').onclick=()=>show(cur-1);$('#lbN').onclick=()=>show(cur+1);
lb.addEventListener('click',e=>{if(e.target===lb||e.target.tagName==='FIGURE')close()});
addEventListener('keydown',e=>{if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowLeft')show(cur-1);if(e.key==='ArrowRight')show(cur+1);
  if(e.key==='Tab'){const f=$$('button',lb);const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}});
})();
/* ---- image protection: no right click save, drag or long press save on artwork ---- */
(()=>{const art='img,picture,video,#lb,.tile,.shot,.frame-stack,.frames .pin,.dcard,.card,.portrait,.concepts,.film';
document.addEventListener('contextmenu',e=>{if(e.target.closest(art))e.preventDefault()});
document.addEventListener('dragstart',e=>{if(e.target.closest('img,picture'))e.preventDefault()});})();

/* ---- MP mark: optically centre the letters using their real ink box ---- */
(()=>{const m=document.querySelector('.mark .m');if(!m)return;
const draw=()=>{const cs=getComputedStyle(m);const w=m.clientWidth,h=m.clientHeight;const ctx=document.createElement('canvas').getContext('2d');
  ctx.font=`${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;if('letterSpacing' in ctx)ctx.letterSpacing=cs.letterSpacing;
  const t=ctx.measureText('MP');const iw=t.actualBoundingBoxLeft+t.actualBoundingBoxRight,ih=t.actualBoundingBoxAscent+t.actualBoundingBoxDescent;
  if(!iw||!ih)return;const x=(w-iw)/2+t.actualBoundingBoxLeft,y=(h-ih)/2+t.actualBoundingBoxAscent;
  const ns='http://www.w3.org/2000/svg';let svg=m.querySelector('svg');if(!svg){svg=document.createElementNS(ns,'svg');svg.setAttribute('aria-hidden','true');svg.appendChild(document.createElementNS(ns,'text'));m.appendChild(svg)}
  svg.setAttribute('viewBox',`0 0 ${w} ${h}`);const tx=svg.firstChild;tx.textContent='MP';
  Object.entries({x,y,fill:getComputedStyle(m).getPropertyValue('--mk')||'#e3162f','font-family':cs.fontFamily,'font-weight':cs.fontWeight,'font-size':cs.fontSize,'letter-spacing':cs.letterSpacing}).forEach(([k,v])=>tx.setAttribute(k,v));
  tx.setAttribute('fill','#070708');
  m.classList.add('svgd')};
(document.fonts?document.fonts.ready:Promise.resolve()).then(draw);addEventListener('resize',draw)})();

/* ---- campaign gallery overlay ---- */
(()=>{const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];const cm=$('#cm');if(!cm)return;
const img=$('#cmImg'),cap=$('#cmCap'),cnt=$('#cmC'),th=$('#cmTh');let data=null,i=0,opener=null,savedY=0;
const vid=()=>{$$('#cmStage iframe,#cmStage video').forEach(f=>f.remove())};
const show=k=>{i=(k+data.items.length)%data.items.length;const it=data.items[i];vid();
  if(it.video){img.hidden=true;img.removeAttribute('src');const v=document.createElement('video');v.src=it.video;v.poster=it.thumb||'';v.controls=true;v.playsInline=true;v.preload='metadata';v.muted=true;v.autoplay=!matchMedia('(prefers-reduced-motion: reduce)').matches;v.loop=true;v.className='cm-yt';v.setAttribute('aria-label',it.alt);img.after(v)}
  else if(it.yt){img.hidden=true;img.removeAttribute('src');const f=document.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${it.yt}?rel=0`;f.title=it.alt;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.className='cm-yt';img.after(f)}else{img.hidden=false;img.src=it.src;img.alt=it.alt}
  cap.textContent=it.cap||'';cnt.textContent=`${String(i+1).padStart(2,'0')} / ${String(data.items.length).padStart(2,'0')}`;
  $$('button',th).forEach((b,j)=>b.setAttribute('aria-current',j===i?'true':'false'));const cur=th.children[i];cur&&cur.scrollIntoView({block:'nearest',inline:'nearest'});
  const nx=data.items[(i+1)%data.items.length];if(nx&&nx.src){const pre=new Image();pre.src=nx.src}};
const open=(id,from)=>{const el=document.getElementById('cm-'+id);if(!el)return;data=JSON.parse(el.textContent);opener=from;
  $('#cmTag').textContent=data.tag||'';$('#cmT').textContent=data.title;$('#cmD').innerHTML='';(data.desc||'').split(/\n\n+/).filter(Boolean).forEach(t=>{const q=document.createElement('p');q.textContent=t;$('#cmD').append(q)});
  $('#cmCr').innerHTML='';(data.credits||[]).forEach(([t,d])=>{const w=document.createElement('div');w.innerHTML='<dt></dt><dd></dd>';w.firstChild.textContent=t;w.lastChild.textContent=d;$('#cmCr').append(w)});
  th.innerHTML='';data.items.forEach((it,j)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',`Show image ${j+1}: ${it.alt}`);const t=document.createElement('img');t.alt='';t.addEventListener('error',()=>{if(it.yt&&!t.dataset.f){t.dataset.f='1';t.src=`https://img.youtube.com/vi/${it.yt}/mqdefault.jpg`}else{t.remove();b.classList.add('nothumb')}});t.src=it.thumb||it.src;b.append(t);if(it.video||it.yt)b.classList.add('vid');b.addEventListener('click',()=>show(j));th.append(b)});
  const multi=data.items.length>1;$('#cmP').hidden=$('#cmN').hidden=!multi;th.hidden=!multi;
  savedY=scrollY;document.documentElement.style.scrollBehavior='auto';document.body.style.cssText+=`;position:fixed;top:${-savedY}px;left:0;right:0;overflow:hidden`;
  window.motionPaused=window.motionPaused;cm.hidden=false;requestAnimationFrame(()=>cm.classList.add('open'));show(0);$('#cmX').focus()};
const close=()=>{vid();cm.classList.remove('open');cm.hidden=true;['position','top','left','right','overflow'].forEach(k=>document.body.style.removeProperty(k));
  scrollTo(0,savedY);requestAnimationFrame(()=>document.documentElement.style.scrollBehavior='');opener&&opener.focus&&opener.focus({preventScroll:true})};
$$('.cm-open').forEach(el=>{el.addEventListener('click',e=>{e.preventDefault();open(el.dataset.campaign,el)});
  if(el.getAttribute('role')==='button')el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open(el.dataset.campaign,el)}})});
$('#cmX').addEventListener('click',close);$('#cmP').addEventListener('click',()=>show(i-1));$('#cmN').addEventListener('click',()=>show(i+1));
cm.addEventListener('click',e=>{if(e.target===cm)close()});
document.addEventListener('keydown',e=>{if(cm.hidden)return;
  if(e.key==='Escape'){e.preventDefault();close()}else if(e.key==='ArrowRight')show(i+1);else if(e.key==='ArrowLeft')show(i-1);
  else if(e.key==='Tab'){const f=$$('button:not([hidden]),[href],[tabindex]:not([tabindex="-1"])',cm).filter(x=>x.offsetParent!==null);const a=f.indexOf(document.activeElement);
    if(e.shiftKey&&a<=0){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&a===f.length-1){e.preventDefault();f[0].focus()}}});
let x0=null,y0=0;const st=$('#cmStage');st.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
st.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))show(i+(dx<0?1:-1));x0=null});

/* ---- picture book: 3D page flip preview (curling pages) ---- */
(()=>{const $=(q,c=document)=>c.querySelector(q),$$=(q,c=document)=>[...c.querySelectorAll(q)],reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const fb=$('#fb'),book=$('#fbBook'),btn=$('#bookCover');if(!fb||!book||!btn)return;
const S=14;                       /* vertical strips per page: more = smoother curl */
const src=k=>`assets/book/${k}.jpg`;
const spreadLeaves=[['cover','p02'],['p03','p04'],['p05','p06'],['p07','p08'],['p09','end']];
const spreadLabels=['Cover','Pages 2 and 3','Pages 4 and 5','Pages 6 and 7','Pages 8 and 9','End of the preview'];
const singles=['cover','p02','p03','p04','p05','p06','p07','p08','p09','end'];
const singleLabels=['Cover','Page 2','Page 3','Page 4','Page 5','Page 6','Page 7','Page 8','Page 9','To be continued','End of the preview'];
const endR='<div class="fb-cta"><small>The Warning</small><b>Want to hear what he has to say?</b><a class="btn" id="fbBuy" href="https://a.co/d/08JiNOpT" target="_blank" rel="noopener">Buy on Amazon</a></div>';
const mq=matchMedia('(max-width:700px)');
let leaves=[],labels,N,s=0,busy=false,last=null,single=false,cast;
function leafHTML(f,bk,i){return `<div class="leaf" data-i="${i}" data-state="0"><div class="ffront" style="background-image:url(${src(f)})"></div><div class="fback" style="background-image:url(${src(bk)})"></div></div>`}
const imgs={};function img(k){if(!imgs[k]){const i=new Image();i.decoding='async';i.src=src(k);imgs[k]=i}return imgs[k]}
let cv,ctx,W=0,H=0,dpr=1,ox=0,oy=0;
function build(){single=mq.matches;book.classList.toggle('single',single);
  const list=single?singles.map(k=>[k,'plain']):spreadLeaves;labels=single?singleLabels:spreadLabels;N=list.length;
  book.innerHTML='<div class="fb-base">'+endR+'</div>'+list.map((l,i)=>leafHTML(l[0],l[1],i)).join('')+'<i class="fb-cast"></i><i class="fb-gutter"></i><canvas class="fb-cv" aria-hidden="true"></canvas>';
  cast=$('.fb-cast',book);cv=$('.fb-cv',book);ctx=cv.getContext('2d');W=0;
  leaves=$$('.leaf',book).map((el,i)=>({el,f:list[i][0],b:list[i][1],p:0}));leaves.forEach(L=>{img(L.f);img(L.b)})}
function sizeCv(){const w=book.offsetWidth/2,h=book.offsetHeight,d=Math.min(2,devicePixelRatio||1);if(w===W&&h===H&&d===dpr)return;
  W=w;H=h;dpr=d;cv.width=Math.round(W*2.2*dpr);cv.height=Math.round(H*1.4*dpr);ox=W*1.1*dpr;oy=H*0.2*dpr}
/* the turning page is drawn on a canvas, one thin column at a time, so it bends smoothly with no seams */
const clampA=a=>Math.max(0,Math.min(Math.PI,a));
function draw(L,p,dir){sizeCv();const c=ctx;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
  const w=W*dpr,h=H*dpr,n=Math.max(48,Math.round(W/2.5)),du=w/n,f=w*4.5,lift=Math.sin(Math.PI*p);
  const bend=(single?1.25:1.0)*lift*(dir>0?1:-1),a0=Math.PI*p;
  const P=[{x:0,z:0,a:clampA(a0)}];let x=0,z=0;
  for(let i=1;i<=n;i++){const a=clampA(a0+bend*Math.pow((i-.5)/n,1.7));x+=Math.cos(a)*du;z+=Math.sin(a)*du;P.push({x,z,a})}
  const S=[];for(let i=0;i<n;i++){const A=P[i],B=P[i+1],s0=f/(f-A.z),s1=f/(f-B.z);
    S.push({i,X0:ox+A.x*s0,X1:ox+B.x*s1,s:(s0+s1)/2,z:(A.z+B.z)/2,a:B.a})}
  /* soft shadow the lifted edge throws on the page below */
  const E=P[n],se=f/(f-E.z),XE=ox+E.x*se,away=E.x>=0?1:-1,sw=(14*dpr+E.z*.5);
  const g=c.createLinearGradient(XE,0,XE+away*sw,0);g.addColorStop(0,`rgba(0,0,0,${(.5*lift).toFixed(3)})`);g.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=g;c.fillRect(Math.min(XE,XE+away*sw),oy,sw,h);
  S.sort((m,k)=>m.z-k.z);const fi=img(L.f),bi=img(L.b);c.imageSmoothingQuality='high';
  for(const q of S){const front=q.X1>=q.X0,im=front?fi:bi;let xl=Math.round(Math.min(q.X0,q.X1)),xr=Math.round(Math.max(q.X0,q.X1));if(xr<=xl)continue;
    const hh=h*q.s,y=oy+h/2-hh/2,u0=q.i/n,u1=(q.i+1)/n;
    if(im.naturalWidth){const iw=im.naturalWidth,sx=(front?u0:1-u1)*iw;c.drawImage(im,sx,0,Math.max(1,(u1-u0)*iw),im.naturalHeight,xl,y,xr-xl,hh)}
    else{c.fillStyle='#1b1024';c.fillRect(xl,y,xr-xl,hh)}
    const sg=front?1:-1,nx=-Math.sin(q.a)*sg,nz=Math.cos(q.a)*sg,d=Math.max(0,nx*-.32+nz*.947);
    const u=front?u0:u1,spine=.22*Math.pow(1-u,8)*lift;
    c.fillStyle=`rgba(0,0,0,${Math.min(.85,(1-d)*.62+spine).toFixed(3)})`;c.fillRect(xl,y,xr-xl,hh);
    if(d>.975){c.fillStyle=`rgba(255,255,255,${((d-.975)/.025*.14).toFixed(3)})`;c.fillRect(xl,y,xr-xl,hh)}}}
let active=null;
/* pose a leaf: p = 0 (flat on the right) .. 1 (flat on the left); dir = which way it is being turned */
function pose(L,p,dir){L.p=p;const st=p<=0?'0':p>=1?'1':'m';L.el.dataset.state=st;
  if(st==='m'){active=L;draw(L,p,dir)}else if(active===L){active=null;ctx&&ctx.clearRect(0,0,cv.width,cv.height)}}
function stack(){leaves.forEach((L,i)=>{L.el.style.zIndex=i<s?10+i:10+N-i})}
function setCast(p){if(!cast)return;const v=Math.sin(Math.PI*p);cast.style.opacity=(v*0.55).toFixed(3);cast.style.setProperty('--cp',p.toFixed(3))}
function chrome(){book.classList.toggle('closed',s===0||single);book.classList.toggle('done',s===N&&!single);
  $('#fbCount').textContent=labels[s];$('#fbPrev').disabled=s===0;$('#fbNext').disabled=s===N}
function render(){leaves.forEach((L,i)=>pose(L,i<s?1:0,1));stack();setCast(0);chrome()}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
function animate(L,from,to,dir,done){
  const dur=(reduce?480:820)*Math.abs(to-from)+120,t0=performance.now();
  const f=t=>{const k=Math.min(1,(t-t0)/dur),p=from+(to-from)*ease(k);pose(L,p,dir);setCast(p);if(k<1)requestAnimationFrame(f);else{setCast(0);done&&done()}};requestAnimationFrame(f)}
function go(d,from){const t=s+d;if(t<0||t>N||busy)return;busy=true;const L=leaves[d>0?s:s-1];L.el.style.zIndex=100;s=t;chrome();
  animate(L,from??(d>0?0:1),d>0?1:0,d,()=>{busy=false;stack()})}
/* drag a page: it follows your finger and curls */
let drag=null;
book.addEventListener('pointerdown',e=>{if(busy||e.button>0||e.target.closest('a'))return;const r=book.getBoundingClientRect();
  const half=single?r.width/2:r.width/2,right=single?e.clientX>r.left+r.width*0.5:(e.clientX>r.left+half||s===0);
  let d=right?1:-1;if(single&&!right)d=-1;if((d>0&&s>=N)||(d<0&&s<=0))return;
  const L=leaves[d>0?s:s-1];drag={d,L,x:e.clientX,y:e.clientY,w:half,p:d>0?0:1,moved:false,t:performance.now()};L.el.style.zIndex=100;book.setPointerCapture(e.pointerId)});
book.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;if(Math.abs(dx)>4)drag.moved=true;if(!drag.moved)return;
  const q=Math.min(1,Math.max(0,(drag.d>0?-dx:dx)/(drag.w*1.25)));const p=drag.d>0?q:1-q;drag.p=p;pose(drag.L,p,drag.d);setCast(p)});
const end=()=>{if(!drag)return;const g=drag;drag=null;const done=g.d>0?g.p:1-g.p;const fast=g.moved&&done>0.1&&performance.now()-g.t<280;
  if(!g.moved||done>0.4||fast){go(g.d,g.p)}else{busy=true;animate(g.L,g.p,g.d>0?0:1,g.d,()=>{busy=false;stack()})}};
book.addEventListener('pointerup',end);book.addEventListener('pointercancel',end);
$('#fbNext').onclick=()=>go(1);$('#fbPrev').onclick=()=>go(-1);
function open(){last=document.activeElement;s=0;build();render();fb.classList.add('open');fb.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
  $('#fbX').focus();$('.fb-hint').textContent=single?'Tap or swipe to turn the page':'Click or drag a page to turn it';if(!single)setTimeout(()=>go(1),reduce?0:450)}
function close(){fb.classList.remove('open');fb.setAttribute('aria-hidden','true');document.body.style.overflow='';last&&last.focus&&last.focus()}
btn.addEventListener('click',open);$('#fbX').onclick=close;
fb.addEventListener('click',e=>{if(e.target===fb||e.target.classList.contains('fb-stage'))close();if(e.target.id==='fbBuy'&&e.target.getAttribute('href')==='#book'){e.preventDefault();close()}});
addEventListener('keydown',e=>{if(!fb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1);
  if(e.key==='Tab'){const f=$$('button:not([disabled]),a',fb);const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}});
/* warm the images so the first turn is smooth */
btn.addEventListener('pointerenter',()=>{[...new Set(singles.concat(['plain']))].forEach(k=>{const i=new Image();i.src=src(k)})},{once:true})})();
})();

/* active section in the top navigation */
(()=>{const $$=(q,c=document)=>[...c.querySelectorAll(q)];const links=$$('#menu a[href^="#"]:not(.btn)');if(!links.length)return;
const map=links.map(a=>[a,document.querySelector(a.getAttribute('href'))]).filter(x=>x[1]);
const alias={frames:'awards'};let raf=0;
const upd=()=>{raf=0;const y=innerHeight*0.35;let cur=null;
  $$('main > section[id]').forEach(sec=>{const r=sec.getBoundingClientRect();if(r.top<=y&&r.bottom>y)cur=sec.id});
  cur=alias[cur]||cur;map.forEach(([a,sec])=>{const on=sec.id===cur;a.classList.toggle('is-active',on);on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')})};
addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(upd)},{passive:true});addEventListener('resize',upd);upd()})();

/* Awards links open the LinkedIn post in a pop up instead of leaving the site */
(()=>{const lp=document.getElementById('lp');if(!lp)return;const f=document.getElementById('lpF'),t=document.getElementById('lpT'),o=document.getElementById('lpO'),x=document.getElementById('lpX');let from=null,y=0;
const open=a=>{from=a;t.textContent=a.dataset.title||'LinkedIn post';o.href=a.href;f.title=a.dataset.title||'LinkedIn post';f.src='https://www.linkedin.com/embed/feed/update/'+a.dataset.embed;
  y=scrollY;document.body.style.cssText+=`;position:fixed;top:${-y}px;left:0;right:0;overflow:hidden`;lp.hidden=false;requestAnimationFrame(()=>lp.classList.add('open'));x.focus()};
const close=()=>{lp.classList.remove('open');lp.hidden=true;f.removeAttribute('src');['position','top','left','right','overflow'].forEach(k=>document.body.style.removeProperty(k));
  document.documentElement.style.scrollBehavior='auto';scrollTo(0,y);requestAnimationFrame(()=>document.documentElement.style.scrollBehavior='');from&&from.focus({preventScroll:true})};
document.querySelectorAll('a.li-pop').forEach(a=>a.addEventListener('click',e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.button===1)return;e.preventDefault();open(a)}));
x.addEventListener('click',close);lp.addEventListener('click',e=>{if(e.target===lp)close()});
document.addEventListener('keydown',e=>{if(lp.hidden)return;if(e.key==='Escape'){e.preventDefault();close()}
  if(e.key==='Tab'){const q=[x,f,o];const i=q.indexOf(document.activeElement);if(e.shiftKey&&(i<=0)){e.preventDefault();q[q.length-1].focus()}else if(!e.shiftKey&&i===q.length-1){e.preventDefault();q[0].focus()}}})})();
