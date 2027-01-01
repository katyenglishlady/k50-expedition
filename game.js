'use strict';
const IMG = {};
[['hero','hero.webp'],['head','head.webp'],
 ['logo','logo.png']]
 .forEach(([k,s])=>{const i=new Image();i.src=s;IMG[k]=i;});

const $=s=>document.querySelector(s);
const cv=$('#cv'), ctx=cv.getContext('2d');
let W=0,H=0,u=1,dpr=1;
const TOP=62;
const isTouch=matchMedia('(pointer: coarse)').matches;
function resize(){dpr=Math.min(window.devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;
  cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);u=Math.min(W,H)/100;}
addEventListener('resize',resize);resize();

const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const hash=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s);};
const FONT_D='Unbounded, Rubik, sans-serif', FONT_B='Rubik, system-ui, sans-serif';
function rr(x,y,w,h,r){r=Math.min(r,w/2,h/2);ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function wrap(text,maxW){const words=String(text).split(' ');const out=[];let line='';
  for(const w of words){const t=line?line+' '+w:w;if(ctx.measureText(t).width>maxW&&line){out.push(line);line=w;}else line=t;}
  if(line)out.push(line);return out;}
function drawHead(x,y,h){if(IMG.head.complete){const w=h*IMG.head.width/IMG.head.height;ctx.drawImage(IMG.head,x-w/2,y-h/2,w,h);}}
function initials(n){const s=n.replace(/[\[\]]/g,'').trim();const p=s.split(/\s+/);return (p[0]?.[0]||'?')+(p[1]&&/\d/.test(p[1])?p[1]:'');}
const CREW_COLORS=['#2196f3','#ff7a59','#4cd39b','#9b7bff','#ffc23d','#ff4d8d','#36c9d6','#a7e05a'];

/* ---------- звёзды и созвездие Водолея ---------- */
const STARS=Array.from({length:180},()=>({x:Math.random(),y:Math.random(),z:Math.random()*0.8+0.2}));
function drawStars(off,alpha=1){for(const s of STARS){let x=((s.x*W-off*s.z)%W+W)%W;ctx.globalAlpha=s.z*alpha;ctx.fillStyle='#fff';ctx.fillRect(x,s.y*H,s.z*2,s.z*2);}ctx.globalAlpha=1;}
const AQR=[[0.06,0.66],[0.2,0.44],[0.36,0.6],[0.52,0.34],[0.68,0.58],[0.86,0.38],[0.95,0.6],[0.58,0.82],[0.28,0.2]];
const AQR_LINES=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[4,7],[1,8]];

/* ---------- звук: трек, который собирается по уровням ---------- */
const mtof=m=>440*Math.pow(2,(m-69)/12);
const Snd={ctx:null,on:true,layers:1,step:0,next:0,
  init(){if(this.ctx)return;try{this.ctx=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
    this.master=this.ctx.createGain();this.master.gain.value=this.on?0.45:0;this.master.connect(this.ctx.destination);
    const len=this.ctx.sampleRate*0.5;this.noise=this.ctx.createBuffer(1,len,this.ctx.sampleRate);
    const d=this.noise.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
    this.next=this.ctx.currentTime+0.1;setInterval(()=>this.sched(),25);},
  setOn(v){this.on=v;if(this.master)this.master.gain.setTargetAtTime(v?0.45:0,this.ctx.currentTime,0.05);},
  sched(){const c=this.ctx;if(!c)return;const spb=60/124/4;while(this.next<c.currentTime+0.12){this.play(this.step,this.next);this.step=(this.step+1)%64;this.next+=spb;}},
  env(g,t,a,peak,dur){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);},
  kick(t){const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(40,t+0.12);this.env(g,t,0.003,0.9,0.25);o.connect(g).connect(this.master);o.start(t);o.stop(t+0.3);},
  nz(t,f,type,peak,dur){const c=this.ctx,s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=this.noise;fl.type=type;fl.frequency.value=f;this.env(g,t,0.002,peak,dur);s.connect(fl).connect(g).connect(this.master);s.start(t);s.stop(t+dur+0.05);},
  tone(t,f,type,peak,dur,cut){const c=this.ctx,o=c.createOscillator(),fl=c.createBiquadFilter(),g=c.createGain();o.type=type;o.frequency.value=f;fl.type='lowpass';fl.frequency.value=cut||3000;this.env(g,t,0.01,peak,dur);o.connect(fl).connect(g).connect(this.master);o.start(t);o.stop(t+dur+0.05);},
  play(s,t){const L=this.layers,st=s%16,bar=Math.floor(s/16),roots=[45,41,48,43],r=roots[bar],third=bar===0?3:4;
    if(st%4===0)this.kick(t);
    if(L>=2&&st%2===1)this.nz(t,8000,'highpass',st%4===3?0.08:0.04,0.05);
    if(L>=3&&[0,3,6,8,11,14].includes(st))this.tone(t,mtof(r-12+ (st===14?12:0)),'sawtooth',0.16,0.14,500);
    if(L>=4){const arp=[0,7,12,third+12,12,7,third,7];this.tone(t,mtof(r+12+arp[st%8]),'square',0.035,0.09,2600);}
    if(L>=5&&st===0)[0,third,7].forEach(iv=>this.tone(t,mtof(r+12+iv),'sawtooth',0.04,1.9,1200));
    if(L>=6&&(st===4||st===12))this.nz(t,1500,'bandpass',0.25,0.12);
    if(L>=7){const mel=[24,null,null,third+24,null,19,null,null,24,null,third+24,null,26,null,19,null];const m=mel[st];if(m!=null)this.tone(t,mtof(r+m),'triangle',0.09,0.22,5000);}},
  sfx(n){const c=this.ctx;if(!c||!this.on)return;const t=c.currentTime;
    if(n==='pick'){this.tone(t,880,'square',0.06,0.08,6000);this.tone(t+0.06,1320,'square',0.06,0.1,6000);}
    else if(n==='flap')this.tone(t,520,'triangle',0.05,0.08,4000);
    else if(n==='hit'){this.nz(t,600,'lowpass',0.4,0.25);this.tone(t,110,'sawtooth',0.1,0.2,800);}
    else if(n==='shot')this.tone(t,1400,'square',0.025,0.04,5000);
    else if(n==='pop')this.nz(t,2500,'bandpass',0.15,0.08);
    else if(n==='win'){[0,4,7,12].forEach((k,i)=>this.tone(t+i*0.1,mtof(72+k),'square',0.07,0.25,5000));}}
};

/* ---------- сохранение ---------- */
const previewMode=document.documentElement.hasAttribute('data-preview')||location.hash==='#test';
const SAVE_KEY=previewMode?'kirill50-preview':'kirill50-v1';
let save={done:{},fails:{},intro:false};
try{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(s&&s.done)save=Object.assign(save,s);}catch(e){}
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));}catch(e){}}
try{const m=localStorage.getItem('kirill50-mute');if(m==='1')Snd.on=false;}catch(e){}

/* ---------- интерфейс ---------- */
let toastTimer=null;
function toast(text,ms=2800,jay=true){const el=$('#toast');$('#toastImg').src=jay?IMG.logo.src:'';$('#toastImg').style.display=jay?'':'none';
  const t=$('#toastTxt');t.textContent='';if(jay){const b=document.createElement('b');b.textContent='Джей: ';t.appendChild(b);}t.appendChild(document.createTextNode(text));
  el.classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('on'),ms);}
function hideToast(){$('#toast').classList.remove('on');}
function dialog({cover,img,imgClass,title,text,ctl,big,buttons}){const c=$('#card');c.textContent='';
  if(cover)c.appendChild(levelCover(cover));
  else if(img){const i=document.createElement('img');i.src=img;i.alt='';if(imgClass)i.className=imgClass;c.appendChild(i);}
  const h=document.createElement('h2');h.textContent=title;c.appendChild(h);
  (Array.isArray(text)?text:[text]).filter(Boolean).forEach(tx=>{const p=document.createElement('p');p.textContent=tx;c.appendChild(p);});
  if(big){const b=document.createElement('div');b.className='big';b.textContent=big;c.appendChild(b);}
  if(ctl){const p=document.createElement('p');p.className='ctl';p.textContent=ctl;c.appendChild(p);}
  const bx=document.createElement('div');bx.className='btns';
  buttons.forEach(b=>{const e=document.createElement('button');e.className='btn'+(b.primary?' primary':'');e.textContent=b.label;e.onclick=()=>{$('#dlg').hidden=true;b.on&&b.on();};bx.appendChild(e);});
  c.appendChild(bx);$('#dlg').hidden=false;setTimeout(()=>{const p=bx.querySelector('.primary')||bx.querySelector('button');p&&p.focus();},50);}
function updMute(){['#mute','#muteHud'].forEach(s=>{$(s).textContent=Snd.on?'♪':'×';$(s).setAttribute('aria-label',Snd.on?'Выключить звук':'Включить звук');});}
function toggleMute(){Snd.init();Snd.setOn(!Snd.on);try{localStorage.setItem('kirill50-mute',Snd.on?'0':'1');}catch(e){}updMute();}
$('#mute').onclick=toggleMute;$('#muteHud').onclick=toggleMute;updMute();

/* ---------- ввод ---------- */
const keys={};
addEventListener('blur',()=>cur?.stopDrive?.());
document.addEventListener('visibilitychange',()=>{if(document.hidden)cur?.stopDrive?.()});
const GAME_KEYS=['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
addEventListener('keydown',e=>{if(cur&&$('#dlg').hidden){if(cur.stopDrive&&e.repeat){if(GAME_KEYS.includes(e.code))e.preventDefault();return}if(GAME_KEYS.includes(e.code))e.preventDefault();if(!keys[e.code]&&cur.key)cur.key(e.code,true);keys[e.code]=true;}});
addEventListener('keyup',e=>{keys[e.code]=false;cur&&cur.key&&cur.key(e.code,false);});
cv.addEventListener('pointerdown',e=>{e.preventDefault();Snd.init();if(cur&&cur.pdown)cur.pdown(e.offsetX,e.offsetY,e);});
cv.addEventListener('pointermove',e=>{if(cur&&cur.pmove)cur.pmove(e.offsetX,e.offsetY,e);});
addEventListener('pointerup',e=>{if(cur&&cur.pup)cur.pup(e.offsetX,e.offsetY,e);});
addEventListener('pointercancel',e=>{if(cur&&cur.pup)cur.pup(0,0,e);});
function buildTouch(defs){const t=$('#touch');t.textContent='';if(!isTouch||!defs){t.hidden=true;document.body.classList.remove('touchui');return;}
  const L=document.createElement('div'),R=document.createElement('div');L.className=R.className='grp';
  defs.forEach(d=>{const b=document.createElement('button');b.textContent=d.label;b.setAttribute('aria-label',d.aria||d.label);
    b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();Snd.init();keys[d.k]=true;cur&&cur.key&&cur.key(d.k,true);});
    const up=e=>{keys[d.k]=false;cur&&cur.key&&cur.key(d.k,false);};b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up);b.addEventListener('pointercancel',up);
    (d.side==='right'?R:L).appendChild(b);});
  t.appendChild(L);t.appendChild(R);t.hidden=false;document.body.classList.add('touchui');}

/* ============================================================
   УРОВЕНЬ 1. ВЗЛЁТ (Flappy)
   ============================================================ */
function Flappy(api){
  const L={easy:false,title:'Взлёт'};
  const LABELS=['Сдать до пятницы','Срочно!!!','Прод упал','Квартальный план'];
  let y,vy,cols,items,dist,nextAt,ipa=0,slow=0,inv=0,t=0,spawned=0;
  const px=()=>Math.max(W*0.24,18*u);
  function reset(){y=H*0.45;vy=0;cols=[];items=[];nextAt=(dist||0)+W*0.55;inv=1.3;}
  dist=0;reset();
  const flap=()=>{vy=-46*u;Snd.sfx('flap');};
  L.key=(k,d)=>{if(d&&(k==='Space'||k==='ArrowUp'||k==='KeyW'))flap();};
  L.pdown=()=>flap();
  L.prog=()=>`IPA ${ipa}/15`;
  function crash(){Snd.sfx('hit');api.fail();api.jay('Задели блок! Собранные банки IPA остаются у тебя.');reset();}
  L.update=dt=>{t+=dt;slow-=dt;inv-=dt;const k=slow>0?0.55:1;const sdt=dt*k;
    const gap=(L.easy?46:36)*u,cw=11*u,spacing=(L.easy?62:52)*u,sp=34*u,r=4.4*u,x=px();
    vy=Math.min(vy+150*u*sdt,90*u);y+=vy*sdt;
    if(y<TOP+r){y=TOP+r;vy=0;} if(y>H-6*u){y=H-6*u;vy=0;}
    dist+=sp*sdt;
    if(dist>=nextAt){nextAt+=spacing;spawned++;const gy=rand(TOP+gap/2+6*u,H-gap/2-12*u);
      cols.push({x:W+cw,gy,label:LABELS[spawned%LABELS.length]});
      items.push({x:W+cw+cw/2,y:gy,type:'ipa'});
      if(spawned%6===3)items.push({x:W+cw+spacing/2+cw/2,y:rand(TOP+14*u,H-20*u),type:'can'});}
    for(const c of cols){c.x-=sp*sdt;
      if(inv<=0&&x+r>c.x&&x-r<c.x+cw&&(y-r<c.gy-gap/2||y+r>c.gy+gap/2)){crash();return;}
    }
    cols=cols.filter(c=>c.x>-cw*2);
    for(const it of items){it.x-=sp*sdt;if(!L.finished&&!it.got&&Math.hypot(it.x-x,it.y-y)<r+3.5*u){it.got=true;Snd.sfx('pick');
      if(++ipa===15){api.finish();break;}if(it.type==='can'){slow=3;api.toast('Хмельное ускорение наоборот: 3 секунды всё медленнее.',2000,true);}}}
    items=items.filter(i=>i.x>-10*u&&!i.got);
  };
  function skyline(off,base,hmax,col,seed,win){const step=9*u;const i0=Math.floor(off/step)-1;
    for(let i=i0;i<i0+W/step+3;i++){const x=i*step-off,r=hash(i+seed),h=hmax*(0.3+r*0.55);ctx.fillStyle=col;ctx.fillRect(x,base-h,step+1,h+2);
      const sp=hash(i*7+seed);
      if(sp>0.94){ctx.beginPath();ctx.moveTo(x+step*0.3,base-h);ctx.lineTo(x+step*0.5,base-h-hmax*0.9);ctx.lineTo(x+step*0.7,base-h);ctx.fill();}
      else if(sp>0.88){ctx.beginPath();ctx.arc(x+step*0.5,base-h,step*0.45,Math.PI,0);ctx.fill();ctx.fillRect(x+step*0.47,base-h-step*0.75,step*0.06,step*0.4);}
      if(win){ctx.fillStyle='rgba(255,210,120,.55)';for(let wy=0;wy<4;wy++)for(let wx=0;wx<2;wx++)if(hash(i*13+wy*3+wx)>0.6)ctx.fillRect(x+step*(0.2+wx*0.4),base-h+u*(1.5+wy*2.4),u*0.9,u*1.1);}}}
  function can(x,y,s,gold){
    ctx.save();ctx.translate(x,y);ctx.scale(s,s);
    if(gold){ctx.shadowColor='#ffbe23';ctx.shadowBlur=s*.7;}
    rr(-.6,-.86,1.2,1.72,.2);ctx.fillStyle=gold?'#ffbd29':'#1cdac9';ctx.fill();
    ctx.shadowBlur=0;ctx.lineWidth=.045;ctx.strokeStyle=gold?'#fff6ae':'#adfff8';ctx.stroke();
    for(const h of [-.93,.82]){rr(-.51,h,1.02,.12,.05);ctx.fillStyle='#f3f6ff';ctx.fill();}
    ctx.fillStyle=gold?'#612f05':'#073b50';ctx.font='900 .52px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('IPA',0,.04,1.08);
    ctx.fillRect(-.36,.41,.72,.05);ctx.fillText(gold?'★':'✦',0,-.5);ctx.restore();
  }
  L.draw=()=>{const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#070623');g.addColorStop(1,'#2a1a63');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    drawStars(dist*0.05);
    ctx.fillStyle='#fff6d8';ctx.beginPath();ctx.arc(W*0.8,H*0.2,7*u,0,7);ctx.fill();ctx.fillStyle='#070623';ctx.beginPath();ctx.arc(W*0.8+3*u,H*0.2-1.5*u,6.4*u,0,7);ctx.fill();
    skyline(dist*0.15,H,26*u,'#1d1550',3,false);skyline(dist*0.35,H,16*u,'#120d36',11,true);
    const gap=(L.easy?46:36)*u,cw=11*u;
    for(const c of cols){const tH=c.gy-gap/2,bY=c.gy+gap/2;
      ctx.fillStyle='#4a4f86';ctx.fillRect(c.x,-2,cw,tH+2);ctx.fillRect(c.x,bY,cw,H-bY);
      ctx.fillStyle='#ff4d5e';ctx.fillRect(c.x-u,tH-3*u,cw+2*u,3*u);ctx.fillRect(c.x-u,bY,cw+2*u,3*u);
      ctx.save();const fs=Math.min(cw*0.42,20);ctx.font=`800 ${fs}px ${FONT_D}`;ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';
      const tw=ctx.measureText(c.label).width;const useTop=tH>H-bY;const segLen=useTop?tH-3*u-TOP*0:H-bY-3*u;
      if(tw<segLen-2*u){ctx.translate(c.x+cw/2,useTop?(tH-3*u)/2:bY+3*u+(H-bY-3*u)/2);ctx.rotate(-Math.PI/2);ctx.fillText(c.label,0,0);}ctx.restore();}
    for(const it of items){const b=Math.sin(t*4+it.x*0.05)*0.8*u;can(it.x,it.y+b,3.5*u,it.type==='can');}
    if(!(inv>0&&Math.floor(inv*10)%2)&&IMG.hero.complete){const w=24*u,h=w*IMG.hero.height/IMG.hero.width;ctx.save();ctx.translate(px(),y);ctx.rotate(clamp(vy/(160*u),-0.35,0.4));
      ctx.drawImage(IMG.hero,-w*0.55,-h*0.74,w,h);ctx.restore();}
    if(slow>0){ctx.fillStyle='rgba(255,194,61,.08)';ctx.fillRect(0,0,W,H);}
  };
  L.touch=null;
  return L;
}

/* ============================================================
   УРОВЕНЬ 2. СБОР ЭКИПАЖА (свободное управление)
   ============================================================ */
const covers={
 flappy:[13,8,180,337,373],
 snake:[12,105,100,850,808],
 ninja:[11,231,88,678,845],
 sail:[13,1081,224,290,380],
 arka:[13,342,222,250,380]
};
for(const n of [11,12,13]){const im=new Image();im.src=n===11?'ninja.png':n===12?'car.png':'characters.png';IMG[n]=im;}
const captainMasks={
 rocket:new Path2D('M130 270 C125 177 254 161 252 254 L241 313 L269 289 L282 298 L280 321 L209 377 L216 394 Q290 367 346 416 L330 447 Q286 501 188 503 Q157 542 88 538 L106 513 L64 520 L69 512 L35 510 L46 502 L15 490 L35 472 L32 467 L57 455 L54 446 L118 432 L91 423 L127 401 L161 415 L158 375 L112 394 L69 399 L59 377 L40 373 L79 348 L145 334 L160 323 Z'),

 sail:new Path2D('M1158 325 C1143 227 1263 221 1268 314 L1266 363 Q1264 390 1235 398 L1254 439 L1267 430 L1282 433 L1295 429 L1304 448 L1298 470 L1314 472 L1312 496 L1320 519 L1344 514 Q1357 516 1345 539 Q1336 572 1302 581 L1143 582 L1130 558 L1132 534 L1170 531 L1176 548 L1193 545 L1198 499 L1170 491 L1132 447 L1083 469 Q1080 439 1110 429 Q1146 423 1189 390 Q1169 382 1158 325Z'),
 arka:new Path2D('M398 333 C386 231 515 221 511 324 L510 361 L553 341 L560 373 L534 388 L526 419 L502 430 L505 464 Q529 447 545 468 L566 466 L590 509 L572 566 L511 566 L510 585 L408 585 L407 565 L342 569 L340 491 L358 454 L392 469 L410 408 L425 392 Q404 376 398 333Z')
};
function drawCaptain(id,x,bottom,h){
 const art=IMG[13];if(!art.naturalWidth)return;
 const boat=id==='sail',rocket=id==='rocket',k=h/(rocket?344:boat?333:335);
 ctx.save();ctx.translate(x,bottom);ctx.scale(k,k);ctx.translate(rocket?-181:boat?-1235:-461,rocket?-538:boat?-582:-584);
 ctx.clip(captainMasks[id]);ctx.drawImage(art,0,0);ctx.restore();
}
function levelCover(id){
 const el=document.createElement('canvas');el.className='levelCover';el.width=760;el.height=410;
 const [n,x,y,w,h]=covers[id],im=IMG[n],c=el.getContext('2d');
 function paint(){
  c.save();
  const scale=410/h;
  c.translate(380-w*scale/2,0);c.scale(scale,scale);c.translate(-x,-y);
  if(id==='arka'||id==='sail'||id==='flappy'){
   const p=id==='flappy'?'M8 180 H345 V443 H324 V554 H8 Z':id==='arka'?'M350 231 H584 V593 H341 V471 L390 397 Z':'M1120 225 H1370 V600 H1080 V434 L1120 415 Z';
   c.clip(new Path2D(p));
  }
  c.drawImage(im,x,y,w,h,x,y,w,h);c.restore();
 }
 if(im.naturalWidth)paint();else im.addEventListener('load',paint,{once:true});
 return el;
}
const carPath=new Path2D('M133 746 L149 711 Q123 698 148 644 L168 634 L193 590 Q220 356 434 317 Q414 145 540 145 Q680 139 650 316 Q717 327 734 386 L791 566 Q875 592 911 640 L928 733 Q949 793 883 797 Q845 864 773 835 Q698 926 602 819 L472 818 Q406 859 350 814 Q283 927 182 801 Q121 797 133 746Z');
// Rasterize once at display resolution, then move only by whole device pixels.
const carFrames=new Map();
function crewCar(x,y,cell,red){
 if(!IMG[12].naturalWidth)return;
 const size=Math.round(cell*1.65*dpr),key=red;
 let sprite=carFrames.get(key);
 if(!sprite||sprite.width!==size+4){
   sprite=document.createElement('canvas');sprite.width=sprite.height=size+4;
   const g=sprite.getContext('2d'),k=size/806;
   g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
   g.translate(sprite.width/2,sprite.height/2);g.scale(k,k);g.translate(-530,-511);
   g.clip(carPath);g.drawImage(IMG[12],0,0);
   if(red){g.fillStyle='rgba(255,24,44,.58)';g.fillRect(0,0,1024,1024)}
   carFrames.set(key,sprite);
 }
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;
 ctx.drawImage(sprite,Math.round(x*dpr-sprite.width/2),Math.round(y*dpr-sprite.height/2));ctx.restore();
}
const crewFaces=new Map(CFG.crew.map(c=>{const im=new Image();im.src=c.photo;return [c,im]}));
function crewFace(person,x,y,r,color){
 const im=crewFaces.get(person);
 ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();
 ctx.save();ctx.clip();
 if(im.naturalWidth)ctx.drawImage(im,x-r,y-r,2*r,2*r);
 else{ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+r*.8+'px Rubik';ctx.fillText(initials(person.n),x,y);}
 ctx.restore();ctx.strokeStyle=color;ctx.lineWidth=Math.max(1.5,r*.095);ctx.stroke();ctx.restore();
}
function Snake(api){
  const L={easy:false,title:'Сбор экипажа'};
  const OBS=['Выгорание','Хантер из конкурента','Лимиты закончились.'];

  const picked=[],spots=[],N=CFG.crew.length;
  let target=null,reading=false;
  function nextPerson(){
    target=null;
    if(reading||picked.length>=N)return;
    const tail=follow(),free=spots.filter(p=>Math.hypot(p.x-x,p.y-y)>2.5);
    const clear=free.filter(p=>tail.every(q=>Math.hypot(q.x-p.x,q.y-p.y)>1.2));
    const pool=clear.length?clear:free;
    target=pool[Math.floor(Math.random()*pool.length)];
  }
  let gw,gh,cell,ox,oy,x,y,obs=[],obsT=9,hold=0,flash=0,notice='',viewport='';
  const directions=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS'];
  function stop(){for(const k of directions)keys[k]=false}
  L.stopDrive=stop;
  L.prog=()=> 'Экипаж '+picked.length+'/'+N;
  L.touch=[{label:'◀',k:'ArrowLeft',aria:'Влево'},{label:'▶',k:'ArrowRight',aria:'Вправо'},{label:'▲',k:'ArrowUp',side:'right',aria:'Вверх'},{label:'▼',k:'ArrowDown',side:'right',aria:'Вниз'}];
  L.setEasy=()=>{obs=[]};
  // Distances are measured along the actual route, independently of frame rate.
  const trail=[];
  let distance=0;
  function follow(){
    let k=trail.length-1;
    return picked.map((id,i)=>{
      const target=distance-1.42-i*1.14;
      while(k>0&&trail[k].d>target)k--;
      const a=trail[k],b=trail[k+1]||a;
      const f=clamp((target-a.d)/(b.d-a.d||1),0,1);
      return {id,x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};
    });
  }
  function placeObs(){
    const old=obs;
    obs=[];obsT=9;if(L.easy)return;
    const free=[];
    const tail=follow();
    for(let j=.5;j<gh-1;j+=.5)for(let i=0;i<=gw-3;i++){
      if(Math.hypot(i+1-x,j-y)<2.5||spots.some(p=>Math.abs(p.y-j)<1.15&&Math.abs(p.x-i-1)<2.15))continue;
      if(old.some(o=>o.x===i&&o.y===j))continue;
      free.push({x:i,y:j});
    }
    for(const label of OBS){
      const pool=free.filter(p=>!obs.some(o=>Math.abs(p.y-o.y)<1.3&&Math.abs(p.x-o.x)<3.3));
      const clear=pool.filter(p=>!tail.some(q=>Math.abs(q.y-p.y)<1.1&&Math.abs(q.x-p.x-1)<2.1));
      const choices=clear.length?clear:pool;
      const fresh=choices.filter(p=>old.every(o=>Math.hypot(o.x-p.x,o.y-p.y)>=2));
      const list=fresh.length?fresh:choices;
      if(list.length)obs.push({...list[Math.floor(Math.random()*list.length)],label});
    }
  }
  function layout(){
    viewport=W+'x'+H;
    const avail=Math.max(80,H-TOP-(isTouch?106:10)-48);
    const portrait=W-32<avail;
    cell=Math.max(8,Math.floor(Math.min((W-32)/(portrait?7:10),avail/(portrait?13:8))));
    gw=Math.max(7,Math.floor((W-32)/cell));
    gh=Math.max(8,Math.floor(avail/cell));
    ox=Math.floor((W-gw*cell)/2);oy=TOP+10+Math.floor((avail-gh*cell)/2);
    x=portrait?(gw-1)*.25:(gw-1)/2;y=portrait?(gh-1)*.38:(gh-1)*.30;
    if(trail.length){
      const last=trail[trail.length-1];
      for(const p of trail){p.x*= (gw-1)/last.w;p.y*= (gh-1)/last.h}
      x=last.x;y=last.y;last.w=gw-1;last.h=gh-1;
    }else trail.push({x,y,d:0,w:gw-1,h:gh-1});
    spots.length=0;
    for(let i=0;i<N;i++){
      const cols=portrait?3:5,col=i%cols,row=Math.floor(i/cols);
      const px=Math.round((gw-1)*col/(cols-1)),py=Math.round((gh-1)*row/(15/cols-1));
      spots.push({x:px,y:py});
    }
    placeObs();nextPerson();
  }
  layout();obsT=8;
  L.update=dt=>{
    if(viewport!==W+'x'+H)layout();
    if(hold>0){hold-=dt;return}
    flash-=dt;
    const dx=Number(!!(keys.ArrowRight||keys.KeyD))-Number(!!(keys.ArrowLeft||keys.KeyA));
    const dy=Number(!!(keys.ArrowDown||keys.KeyS))-Number(!!(keys.ArrowUp||keys.KeyW));
    if(!L.easy&&(obsT-=dt)<=0)placeObs();
    const len=Math.hypot(dx,dy);if(!len||!dt)return;
    const step=dt*(L.easy?2.9:3.6)/len;
    const nx=clamp(x+dx*step,0,gw-1),ny=clamp(y+dy*step,0,gh-1);
    const block=obsT>.25&&obsT<8.75&&obs.find(o=>Math.abs(ny-o.y)<.82&&Math.abs(nx-o.x-1)<1.86);
    if(block){
      const lost=Math.min(2,picked.length);picked.splice(picked.length-lost,lost);
      stop();hold=1.35;flash=.55;Snd.sfx('hit');api.fail();
      notice='На пути блок «'+block.label+'»'+(lost===2?' · Отстали двое':lost?' · Отстал один коллега':'');
      placeObs();if(lost)nextPerson();return;
    }
    const delta=Math.hypot(nx-x,ny-y);
    if(!delta)return;
    x=nx;y=ny;distance+=delta;
    trail.push({x,y,d:distance,w:gw-1,h:gh-1});
    while(trail.length>2&&trail[1].d<distance-20)trail.shift();
    if(!target||Math.hypot(x-target.x,y-target.y)>=.88)return;
    const i=picked.length;reading=true;target=null;
    stop();picked.push(i);Snd.sfx('pick');hideToast();
    const c=CFG.crew[i],done=picked.length===N;
    dialog({img:c.photo,imgClass:'crewPhoto',title:c.n,text:[c.s],ctl:L.prog(),
      buttons:[{label:done?'Завершить сбор':'Едем дальше',primary:true,on:()=>{stop();reading=false;if(done)api.finish();else nextPerson()}}]});
  };
  L.draw=()=>{
    if(viewport!==W+'x'+H)layout();
    ctx.fillStyle='#0b0a2a';ctx.fillRect(0,0,W,H);drawStars(0,0.7);
    ctx.save();ctx.strokeStyle='rgba(124,200,255,.18)';ctx.lineWidth=2;ctx.beginPath();
    for(const[a,b]of AQR_LINES){ctx.moveTo(ox+AQR[a][0]*gw*cell,oy+AQR[a][1]*gh*cell);ctx.lineTo(ox+AQR[b][0]*gw*cell,oy+AQR[b][1]*gh*cell);}ctx.stroke();
    ctx.fillStyle='rgba(124,200,255,.5)';AQR.forEach(p=>{ctx.beginPath();ctx.arc(ox+p[0]*gw*cell,oy+p[1]*gh*cell,3,0,7);ctx.fill();});ctx.restore();
    rr(ox-4,oy-4,gw*cell+8,gh*cell+8,12);ctx.strokeStyle='rgba(124,200,255,.35)';ctx.lineWidth=2;ctx.stroke();
    ctx.fillStyle='rgba(255,255,255,.035)';for(let x=0;x<gw;x++)for(let y=0;y<gh;y++)if((x+y)%2)ctx.fillRect(ox+x*cell,oy+y*cell,cell,cell);
    const fade=Math.max(0,Math.min(1,obsT/.55,(9-obsT)/.55));
    ctx.save();ctx.globalAlpha=fade*fade*(3-2*fade);
    for(const o of obs){rr(ox+o.x*cell+2,oy+o.y*cell+2,cell*3-4,cell-4,8);ctx.fillStyle='#ff4d5e';ctx.fill();
      const lines=o.label==='Хантер из конкурента'?['Хантер из','конкурента']:o.label==='Лимиты закончились.'?['Лимиты','закончились.']:[o.label];
      const fs=Math.min(24,cell*.35);ctx.font='700 '+fs+'px '+FONT_B;
      ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';
      lines.forEach((line,j)=>ctx.fillText(line,ox+(o.x+1.5)*cell,oy+(o.y+.5)*cell+(j-(lines.length-1)/2)*fs*1.1,cell*3-10));}
    ctx.restore();

    if(target)crewFace(CFG.crew[picked.length],ox+(target.x+.5)*cell,oy+(target.y+.5)*cell,cell*.62,'#ffcf59');
    const tail=follow();
    for(let i=tail.length-1;i>=0;i--){
      const p=tail[i];
      crewFace(CFG.crew[p.id],Math.round((ox+(p.x+.5)*cell)*dpr)/dpr,Math.round((oy+(p.y+.5)*cell)*dpr)/dpr,cell*.47,'#a1dfff');
    }
    const spacing=Math.min(37,(W-24)/N),r=spacing*.42;
    for(let i=0;i<N;i++){
      const px=W/2+(i-(N-1)/2)*spacing,py=oy+gh*cell+29;
      if(i<picked.length)crewFace(CFG.crew[picked[i]],px,py,r,'#a1dfff');
      else{ctx.beginPath();ctx.arc(px,py,r,0,Math.PI*2);ctx.strokeStyle='#7cc8ff55';ctx.lineWidth=1.5;ctx.stroke()}
    }
    ctx.save();if(flash>0){ctx.shadowColor='#ff132e';ctx.shadowBlur=cell*.52}
    crewCar(ox+(x+.5)*cell,oy+(y+.5)*cell,cell,flash>0);ctx.restore();
    if(flash>0){
      const w=Math.min(W-20,540),y=TOP+4;
      ctx.save();ctx.globalAlpha=Math.min(1,flash*4);rr((W-w)/2,y,w,68,15);ctx.fillStyle='#a61736';ctx.fill();
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';
      ctx.font='900 23px '+FONT_D;ctx.fillText('УПС',W/2,y+20);
      ctx.font='600 16px '+FONT_B;ctx.fillText(notice,W/2,y+47,w-20);ctx.restore()
    }
  };
  return L;
}

/* ============================================================
   УРОВЕНЬ 3. МАСТЕР АПРУВОВ (режем задачи апрувами)
   ============================================================ */
function Ninja(api){
  const L={easy:false,title:'Мастер апрувов'};
  const KINDS={
    reg:{c:'#f3efe2',ink:'#1b1650',tag:'РЕГЛАМЕНТ',labels:['Регламент п. 4.2','Регламент о регламентах','Приложение № 7 к приложению № 3']},
    ai:{c:'#9b7bff',ink:'#ffffff',tag:'НЕЙРОНКА',labels:['Нейронка выдумала факт','LLM отвечает стихами','Бот ушёл в цикл','Галлюцинация в проде']},
    meet:{c:'#36c9d6',ink:'#0b1a3a',tag:'ВСТРЕЧА',labels:['Созвон на 5 минут (на час)','Синк по синку','Встреча без повестки']},
    sign:{c:'#ffc23d',ink:'#2a1600',tag:'СОГЛАСОВАНИЕ',labels:['Согласовать с юристами','Визы 12 отделов','Ещё одно согласование']},
    bomb:{c:'#e0263a',ink:'#ffffff',tag:'НЕ ТРОГАТЬ',labels:['Деплой в пятницу 18:00']}
  };
  const GOAL=40;
  let items=[],halves=[],parts=[],pops=[],trail=[],down=false,lastP=null,score=0,misses=0,spT=1,t=0,state='play',boss=null,stampT=0,comboN=0,comboT=0,shake=0;
  const maxMiss=()=>L.easy?6:3;
  const grav=()=>H*(L.easy?0.7:0.9);
  const R=()=>Math.max(34,Math.min(7.5*u,60));
  L.setEasy=()=>{misses=0;};
  function spawn(kind){const r=R(),x=rand(W*0.15,W*0.85),apex=rand(TOP+H*0.06,H*0.42),g=grav(),vy=-Math.sqrt(2*g*(H+r-apex)),tt=-vy/g*2,vx=(rand(W*0.25,W*0.75)-x)/tt;
    const k=kind||pick(['reg','ai','meet','sign']);items.push({x,y:H+r,vx,vy,rot:rand(-0.4,0.4),vr:rand(-1.4,1.4),k,label:pick(KINDS[k].labels),r,seen:false});}
  function segDist(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1,k=clamp(((px-ax)*dx+(py-ay)*dy)/l,0,1);return Math.hypot(px-ax-dx*k,py-ay-dy*k);}
  function sparkle(x,y,cols,n){for(let i=0;i<n;i++){const a=rand(0,7),s=rand(8,40)*u;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:rand(0.4,0.8),c:pick(cols),s:rand(2,5)});}}
  function strike(msg){misses++;shake=0.3;Snd.sfx('hit');
    if(misses>=maxMiss()){api.fail();score=Math.max(0,score-5);misses=0;items=[];api.jay(msg||'Три задачи улетели без апрува. Минус 5, продолжаем!');}}
  function cut(it,a){it.cut=true;
    if(it.k==='bomb'){sparkle(it.x,it.y,['#ffc23d','#ff7a59','#fff'],24);api.jay('Пятничный деплой не апрувим!');strike('Деплой в пятницу прошёл. Минус 5 апрувов, держимся!');return;}
    if(state==='play')score++;
    const nx=-Math.sin(a),ny=Math.cos(a);
    for(const side of[1,-1])halves.push({x:it.x,y:it.y,vx:it.vx+nx*side*14*u,vy:Math.min(it.vy,0)*0.3+ny*side*14*u-6*u,rot:it.rot,vr:it.vr+side*2.5,k:it.k,label:it.label,r:it.r,side,a:a-it.rot,l:1.6});
    pops.push({x:it.x,y:it.y,l:0.9,rot:rand(-0.3,0.3)});sparkle(it.x,it.y,['#4cd39b','#7cc8ff','#ffc23d','#ffffff'],14);Snd.sfx('pick');
    comboN++;comboT=0.3;
    if(state==='play'&&score>=GOAL)startBoss();}
  function startBoss(){state='boss';boss={x:W/2,y:H+30*u,hp:L.easy?4:6,max:L.easy?4:6,cool:0,marks:[],t:0};api.jay('Последняя задача: «Генеральный Регламент». Режьте его апрувами!');}
  function slice(x1,y1,x2,y2){if(Math.hypot(x2-x1,y2-y1)<3)return;const a=Math.atan2(y2-y1,x2-x1);
    for(const it of items)if(!it.cut&&segDist(it.x,it.y,x1,y1,x2,y2)<it.r*1.1)cut(it,a);
    if(boss&&state==='boss'&&boss.cool<=0){const bw=Math.min(W*0.5,34*u),bh=bw*1.25;
      if(segDist(boss.x,boss.y,x1,y1,x2,y2)<bw*0.5){boss.hp--;boss.cool=0.3;shake=0.2;Snd.sfx('pick');
        boss.marks.push({x:rand(-0.3,0.3)*bw,y:rand(-0.3,0.35)*bh,rot:rand(-0.5,0.5)});sparkle(boss.x,boss.y,['#4cd39b','#ffc23d','#fff'],20);
        if(boss.hp<=0){state='won';stampT=0;Snd.sfx('win');sparkle(boss.x,boss.y,['#4cd39b','#ffc23d','#7cc8ff','#fff'],60);}}}}
  L.pdown=(x,y)=>{down=true;lastP={x,y};trail=[{x,y,t}];};
  L.pmove=(x,y,e)=>{if(!down&&!(e.pointerType==='mouse'&&e.buttons))return;if(!lastP)lastP={x,y};slice(lastP.x,lastP.y,x,y);lastP={x,y};trail.push({x,y,t});};
  L.pup=()=>{down=false;lastP=null;};
  L.key=()=>{};
  L.prog=()=>state==='play'?`Апрувы ${score}/${GOAL}   ${'★'.repeat(maxMiss()-misses)}${'☆'.repeat(misses)}`:'Финальный регламент';
  L.touch=null;
  L.update=dt=>{t+=dt;shake-=dt;
    trail=trail.filter(p=>t-p.t<0.14);
    if(comboT>0){comboT-=dt;if(comboT<=0){if(comboN>=3&&state==='play'){score+=1;api.toast(`Пакетное согласование ×${comboN}! Бонус +1`,1800,false);if(score>=GOAL)startBoss();}comboN=0;}}
    if(state==='play'){spT-=dt;if(spT<=0){const n=1+(score>8?1:0)+(score>22&&Math.random()<0.5?1:0);for(let i=0;i<n;i++)spawn();
      if(!L.easy&&score>4&&Math.random()<0.2)spawn('bomb');spT=rand(1.1,1.7)*(L.easy?1.3:1);}}
    const g=grav();
    for(const it of items){it.vy+=g*dt;it.x+=it.vx*dt;it.y+=it.vy*dt;it.rot+=it.vr*dt;if(it.y<H-it.r)it.seen=true;
      if(it.seen&&it.y>H+it.r*1.6&&!it.cut){it.gone=true;if(it.k!=='bomb'&&state==='play')strike();}}
    items=items.filter(it=>!it.cut&&!it.gone);
    for(const h of halves){h.vy+=g*dt;h.x+=h.vx*dt;h.y+=h.vy*dt;h.rot+=h.vr*dt;h.l-=dt;}halves=halves.filter(h=>h.l>0&&h.y<H+h.r*3);
    parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=12*u*dt;p.l-=dt;});parts=parts.filter(p=>p.l>0);
    pops.forEach(p=>{p.l-=dt;p.y-=10*u*dt;});pops=pops.filter(p=>p.l>0);
    if(boss){boss.t+=dt;boss.cool-=dt;if(state==='boss'){const ty=H*0.48;boss.y+=(ty-boss.y)*Math.min(1,dt*2.2);boss.x=W/2+Math.sin(boss.t*0.8)*W*0.12;}}
    if(state==='won'){stampT+=dt;if(stampT>2.8&&!L.sent){L.sent=true;api.finish();}}};
  function cardBody(k,label,r){const K=KINDS[k],w=r*2.4,h=r*1.7;
    rr(-w/2,-h/2,w,h,r*0.22);ctx.fillStyle=K.c;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='rgba(255,255,255,.55)';ctx.stroke();
    if(k==='bomb'){ctx.save();rr(-w/2,-h/2,w,h,r*0.22);ctx.clip();ctx.fillStyle='#ffc23d';for(let x=-w;x<w;x+=r*0.5){ctx.beginPath();ctx.moveTo(x,-h/2);ctx.lineTo(x+r*0.25,-h/2);ctx.lineTo(x+r*0.5,-h/2+r*0.42);ctx.lineTo(x+r*0.25,-h/2+r*0.42);ctx.fill();}ctx.restore();}
    else{ctx.fillStyle='rgba(0,0,0,.12)';rr(-w/2+r*0.15,-h/2+r*0.14,w-r*0.3,r*0.34,r*0.1);ctx.fill();}
    ctx.fillStyle=k==='bomb'?'#2a1600':K.ink;ctx.font=`800 ${r*0.2}px ${FONT_D}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(K.tag,0,-h/2+r*0.31);
    ctx.fillStyle=K.ink;let fs=r*0.29;ctx.font=`600 ${fs}px ${FONT_B}`;let ls=wrap(label,w-r*0.35);while(ls.length>3&&fs>10){fs-=1;ctx.font=`600 ${fs}px ${FONT_B}`;ls=wrap(label,w-r*0.35);}
    ls.slice(0,3).forEach((l,i)=>ctx.fillText(l,0,r*0.18+(i-(Math.min(3,ls.length)-1)/2)*fs*1.15));}
  function stampTxt(x,y,s,rot,alpha){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=alpha;ctx.font=`800 ${s}px ${FONT_D}`;const w=ctx.measureText('АПРУВ ✓').width+s*0.6;
    rr(-w/2,-s*0.75,w,s*1.5,s*0.3);ctx.lineWidth=Math.max(2,s*0.12);ctx.strokeStyle='#1fae6b';ctx.stroke();ctx.fillStyle='#1fae6b';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('АПРУВ ✓',0,s*0.05);ctx.restore();}
  L.draw=()=>{ctx.save();if(shake>0)ctx.translate(rand(-1,1)*u,rand(-1,1)*u);
    const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#05041a');g.addColorStop(1,'#1c0f4d');ctx.fillStyle=g;ctx.fillRect(-10,-10,W+20,H+20);
    [[0.2,0.3,'rgba(155,123,255,.18)'],[0.8,0.6,'rgba(54,201,214,.14)'],[0.5,0.9,'rgba(255,77,141,.12)']].forEach(([x,y,c])=>{const rg=ctx.createRadialGradient(W*x,H*y,0,W*x,H*y,Math.max(W,H)*0.45);rg.addColorStop(0,c);rg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=rg;ctx.fillRect(0,0,W,H);});
    drawStars(t*8);
    const pr=Math.min(W,H)*0.22;ctx.fillStyle='#3b2a8a';ctx.beginPath();ctx.arc(W*0.1,H*0.95,pr,0,7);ctx.fill();ctx.strokeStyle='rgba(124,200,255,.45)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(W*0.1,H*0.95,pr*1.7,pr*0.35,-0.25,0,7);ctx.stroke();
    if(boss&&(state==='boss'||state==='won')){const bw=Math.min(W*0.5,34*u),bh=bw*1.25;
      if(IMG[11].naturalWidth){
        const d=Math.min(bw*.95,W*.38-bw/2-10),side=1;
        const nx=boss.x+side*(bw/2+d/2+4),ny=boss.y+Math.sin(boss.t*3)*u;
        ctx.save();ctx.beginPath();ctx.arc(nx,ny,d/2,0,Math.PI*2);ctx.clip();
        ctx.drawImage(IMG[11],70,18,990,990,nx-d/2,ny-d/2,d,d);ctx.restore();
      }
      ctx.save();ctx.translate(boss.x,boss.y);ctx.rotate(Math.sin(boss.t*1.6)*0.05);
      rr(-bw/2,-bh/2,bw,bh,10);ctx.fillStyle='#f3efe2';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#ffc23d';ctx.stroke();
      ctx.fillStyle='#1b1650';ctx.font=`800 ${bw*0.075}px ${FONT_D}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('ГЕНЕРАЛЬНЫЙ',0,-bh*0.38);ctx.fillText('РЕГЛАМЕНТ',0,-bh*0.3);
      ctx.fillStyle='rgba(27,22,80,.25)';for(let i=0;i<7;i++)ctx.fillRect(-bw*0.38,-bh*0.18+i*bh*0.07,bw*(0.76-(i%3)*0.14),bh*0.022);
      boss.marks.forEach(m=>stampTxt(m.x,m.y,bw*0.09,m.rot,0.9));ctx.restore();
      if(state==='boss'){const hw=Math.min(W*0.6,360);rr(W/2-hw/2,TOP+4,hw,8,4);ctx.fillStyle='rgba(255,255,255,.15)';ctx.fill();rr(W/2-hw/2,TOP+4,hw*boss.hp/boss.max,8,4);ctx.fillStyle='#4cd39b';ctx.fill();}}
    for(const it of items){ctx.save();ctx.translate(it.x,it.y);ctx.rotate(it.rot);cardBody(it.k,it.label,it.r);ctx.restore();}
    for(const h of halves){ctx.save();ctx.translate(h.x,h.y);ctx.rotate(h.rot);ctx.globalAlpha=Math.min(1,h.l*1.5);ctx.save();ctx.rotate(h.a);ctx.beginPath();const S=h.r*3;ctx.rect(-S,h.side>0?0:-S,2*S,S);ctx.clip();ctx.rotate(-h.a);cardBody(h.k,h.label,h.r);ctx.restore();ctx.restore();}
    parts.forEach(p=>{ctx.globalAlpha=Math.max(0,p.l*1.6);ctx.fillStyle=p.c;ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?p.s*0.4:p.s;ctx.lineTo(p.x+Math.cos(a)*q,p.y+Math.sin(a)*q);}ctx.fill();});ctx.globalAlpha=1;
    pops.forEach(p=>stampTxt(p.x,p.y,Math.max(16,R()*0.42)*(1.4-Math.min(0.4,(0.9-p.l))),p.rot,Math.min(1,p.l*2)));
    if(trail.length>1){ctx.lineCap='round';ctx.lineJoin='round';for(const[wd,col]of[[14,'rgba(124,200,255,.25)'],[6,'rgba(255,255,255,.9)']]){ctx.strokeStyle=col;ctx.lineWidth=wd;ctx.beginPath();trail.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();}}
    if(t<4&&state==='play'&&score===0){ctx.globalAlpha=Math.min(1,4-t);ctx.fillStyle='#fff';ctx.font=`600 ${Math.max(15,2.4*u)}px ${FONT_B}`;ctx.textAlign='center';ctx.fillText(isTouch?'Проведи пальцем по задаче, чтобы поставить апрув':'Зажми кнопку мыши и проведи по задаче',W/2,H*0.62);ctx.globalAlpha=1;}
    ctx.restore();
    if(state==='won'){const s=Math.min(1,stampT*3);ctx.save();ctx.translate(W/2,H/2);ctx.rotate(-0.12);ctx.scale(2-s,2-s);ctx.globalAlpha=s;ctx.strokeStyle='#1fae6b';ctx.lineWidth=6;
      const fs=Math.min(W*0.1,64);ctx.font=`800 ${fs}px ${FONT_D}`;const w=ctx.measureText('СОГЛАСОВАНО').width+40;rr(-w/2,-fs*0.85,w,fs*1.7,14);ctx.fillStyle='rgba(5,4,26,.6)';ctx.fill();ctx.stroke();ctx.fillStyle='#4cd39b';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('СОГЛАСОВАНО',0,4);ctx.restore();}
  };
  return L;
}

/* ============================================================
   УРОВЕНЬ 4. ЗВЁЗДНЫЙ ПАРУС (космическое море)
   ============================================================ */
function Sail(api){
  const L={easy:false,title:'Звёздный парус'};
  const GOAL=10;let launched=0,passed=0,nextCapsule=true;
  let dist=0,y=0,ty=null,objs=[],spT=.35,slowT=0,boostT=0,t=0,wake=[],noteI=0,over=false;
  const minY=()=>H*0.5,maxY=()=>H-(isTouch?14:9)*u;
  y=(minY()+maxY())/2;
  L.key=()=>{};
  L.pdown=(x,yy)=>{ty=yy;};L.pmove=(x,yy,e)=>{if(e.buttons||e.pointerType!=='mouse')if(ty!==null)ty=yy;};L.pup=()=>{ty=null;};
  L.prog=()=>`Капсулы времени ${passed}/${GOAL} · Поймано ${noteI}`;
  L.touch=[{label:'▲',k:'ArrowUp',side:'right',aria:'Выше'},{label:'▼',k:'ArrowDown',side:'right',aria:'Ниже'}];
  L.update=dt=>{t+=dt;slowT-=dt;boostT-=dt;if(over)return;
    const sp=Math.max(48,W/u*.38)*(slowT>0?.72:1)*(boostT>0?1.35:1);dist+=sp*dt;const pxs=sp*u;
    let m=0;if(keys.ArrowUp||keys.KeyW)m--;if(keys.ArrowDown||keys.KeyS)m++;y+=m*H*.65*dt;if(ty!==null)y+=clamp(ty-y,-H*.65*dt,H*.65*dt);y=clamp(y,minY(),maxY());
    spT-=dt;if(spT<=0&&launched<GOAL){spT+=.95;const type=nextCapsule?'capsule':Math.random()<.5?'rock':'wind';if(nextCapsule)launched++;nextCapsule=!nextCapsule;objs.push({x:W+6*u,y:rand(minY(),maxY()),type,seed:Math.random()*100,rot:rand(0,6)});}
    const X=W*0.26;
    for(const o of objs){o.x-=pxs*dt*(o.type==='wind'?1.3:1);o.rot+=dt*0.6;if(!o.hit&&Math.abs(o.x-X)<7*u&&Math.abs(o.y-y)<4.5*u){o.hit=true;
      if(o.type==='rock'){slowT=1.5;boostT=0;Snd.sfx('hit');}else if(o.type==='wind'){boostT=2.5;Snd.sfx('flap');}else{Snd.sfx('pick');
        const [era,fact]=CFG.notes[noteI++];
        ty=null;
        for(const k in keys) keys[k]=false;
        dialog({title:'А помнишь?',text:[era,fact],ctl:'Капсула времени · '+(passed+1)+' из '+GOAL,
          buttons:[{label:passed+1===GOAL?'Завершить плавание':'Продолжить',primary:true}]});
      }}if(o.type==='capsule'&&!o.counted&&(o.hit||o.x<X-7*u)){o.counted=true;passed++;}}
    objs=objs.filter(o=>o.x>-10*u&&!(o.hit&&o.type!=='rock'));
    if(Math.random()<dt*24)wake.push({x:X-6*u,y:y+rand(0,2)*u,l:1});wake.forEach(w=>{w.x-=pxs*dt*1.2;w.l-=dt;});wake=wake.filter(w=>w.l>0);
    if(passed>=GOAL&&$('#dlg').hidden){over=true;Snd.sfx('win');setTimeout(()=>api.finish(),800);}};
  function rock(o){ctx.save();ctx.translate(o.x,o.y);ctx.rotate(o.rot);const r=3.4*u;ctx.fillStyle='#6b5f8a';ctx.beginPath();for(let i=0;i<9;i++){const a=i/9*Math.PI*2,q=r*(0.75+hash(o.seed+i)*0.35);ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q);}ctx.closePath();ctx.fill();
    ctx.fillStyle='#4a4068';[[-0.3,-0.2,0.28],[0.3,0.25,0.22],[0.1,-0.45,0.15]].forEach(([a,b,c])=>{ctx.beginPath();ctx.arc(a*r,b*r,c*r,0,7);ctx.fill();});ctx.restore();}
  L.draw=()=>{const hz=H*0.46;
    const g=ctx.createLinearGradient(0,0,0,hz);g.addColorStop(0,'#04031a');g.addColorStop(1,'#2a1466');ctx.fillStyle=g;ctx.fillRect(0,0,W,hz);
    const rg=ctx.createRadialGradient(W*0.3,hz*0.5,0,W*0.3,hz*0.5,W*0.5);rg.addColorStop(0,'rgba(255,77,141,.22)');rg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=rg;ctx.fillRect(0,0,W,hz);
    ctx.save();ctx.beginPath();ctx.rect(0,0,W,hz);ctx.clip();drawStars(dist*0.2*u);
    const px=W*0.72-((dist*0.04*u)%(W*0.2)),pr=Math.min(W,H)*0.16;const pg=ctx.createLinearGradient(px-pr,hz-pr,px+pr,hz+pr);pg.addColorStop(0,'#ffb36b');pg.addColorStop(1,'#9b4fd6');
    ctx.fillStyle=pg;ctx.beginPath();ctx.arc(px,hz+pr*0.25,pr,0,7);ctx.fill();ctx.strokeStyle='rgba(255,220,180,.7)';ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(px,hz+pr*0.25,pr*1.8,pr*0.3,-0.15,Math.PI*1.02,Math.PI*1.98);ctx.stroke();
    ctx.fillStyle='#c9c4ff';ctx.beginPath();ctx.arc(W*0.18,hz*0.35,1.6*u,0,7);ctx.fill();ctx.restore();
    const wg=ctx.createLinearGradient(0,hz,0,H);wg.addColorStop(0,'#5b2ba0');wg.addColorStop(0.25,'#24166b');wg.addColorStop(1,'#070522');ctx.fillStyle=wg;ctx.fillRect(0,hz,W,H-hz);
    ctx.fillStyle='rgba(255,180,120,.12)';ctx.fillRect(px-pr,hz,pr*2,H-hz);
    for(let i=0;i<12;i++){const yy=hz+(i/12)**1.6*(H-hz)+4,amp=(0.4+i*0.15)*u,off=dist*u*(0.3+i*0.08);ctx.strokeStyle=i%3?'rgba(124,200,255,.22)':'rgba(76,211,155,.3)';ctx.lineWidth=1.5+i*0.15;ctx.beginPath();
      for(let x=0;x<=W;x+=12){const yv=yy+Math.sin((x+off)*0.02+i)*amp;x?ctx.lineTo(x,yv):ctx.moveTo(x,yv);}ctx.stroke();}
    for(let i=0;i<30;i++){const sx=((hash(i)*W*2-dist*u*0.6)%W+W)%W,sy=hz+hash(i+50)*(H-hz);ctx.globalAlpha=0.3+0.5*Math.abs(Math.sin(t*2+i));ctx.fillStyle='#fff';ctx.fillRect(sx,sy,2,2);}ctx.globalAlpha=1;
    for(const o of objs){if(o.type==='rock')rock(o);
      else if(o.type==='wind'){ctx.save();ctx.shadowColor='#ffc23d';ctx.shadowBlur=12;ctx.strokeStyle='#ffd77a';ctx.lineWidth=0.6*u;ctx.lineCap='round';for(let k=-1;k<=1;k++){const yy=o.y+k*1.6*u;ctx.beginPath();ctx.moveTo(o.x+5*u,yy);ctx.lineTo(o.x-2*u,yy);ctx.moveTo(o.x,yy-1.2*u);ctx.lineTo(o.x-2*u,yy);ctx.lineTo(o.x,yy+1.2*u);ctx.stroke();}ctx.restore();}
      else{ctx.save();ctx.translate(o.x,o.y);ctx.rotate(Math.sin(t*3+o.seed)*0.4);ctx.shadowColor='#7cc8ff';ctx.shadowBlur=16;rr(-1.2*u,-2.6*u,2.4*u,5.2*u,1.2*u);ctx.fillStyle='#bfe6ff';ctx.fill();ctx.shadowBlur=0;ctx.fillStyle='#2196f3';ctx.fillRect(-1.2*u,-0.4*u,2.4*u,0.8*u);ctx.restore();}}
    wake.forEach(w=>{ctx.globalAlpha=w.l*0.7;ctx.fillStyle=w.l>0.6?'#bfe6ff':'#7cc8ff';ctx.beginPath();ctx.arc(w.x,w.y,(1.4-w.l)*1.2*u+1,0,7);ctx.fill();});ctx.globalAlpha=1;
    const X=W*0.26,bob=Math.sin(t*2.4)*0.6*u;ctx.save();ctx.translate(X,y+bob);ctx.rotate(Math.sin(t*1.7)*0.03);
    drawCaptain('sail',0,3*u,23*u);ctx.restore();
    if(boostT>0){ctx.strokeStyle='rgba(255,215,122,.25)';ctx.lineWidth=2;for(let i=0;i<8;i++){const yy=hash(i+Math.floor(t*10))*H;ctx.beginPath();ctx.moveTo(W,yy);ctx.lineTo(W*0.6,yy);ctx.stroke();}}
  };
  return L;
}

/* ============================================================
   УРОВЕНЬ 5. НОВАЯ ОРБИТА (Арканоид)
   ============================================================ */
function Arka(api){
  const L={easy:false,title:'Новая орбита'};
  const FIVE=['11111','10000','11110','00001','00001','10001','01110'],ZERO=['01110','10001','10011','10101','11001','10001','01110'];
  let bricks=[];for(let r=0;r<7;r++)for(let c=0;c<5;c++){if(FIVE[r][c]==='1')bricks.push({c,r});if(ZERO[r][c]==='1')bricks.push({c:c+6,r});}
  const cheers=[...CFG.cheers];
  for(let i=cheers.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cheers[i],cheers[j]]=[cheers[j],cheers[i]];}
  const ids=bricks.map((_,i)=>i).sort(()=>Math.random()-0.5);
  ids.slice(0,6).forEach((id,k)=>bricks[id].cheer=cheers[k]);
  let px=W/2,ball={x:0,y:0,vx:0,vy:0,stuck:true},t=0,parts=[],over=false,overT=0,left=bricks.length;
  const pw=()=>(L.easy?30:20)*u,py=()=>H-(isTouch?70:46);
  const geo=()=>{const aw=Math.min(W*0.92,640),bw=aw/11,bh=Math.min(bw*0.55,(H*0.4)/7);return{x0:(W-aw)/2,y0:TOP+24,bw,bh};};
  function launch(){if(ball.stuck&&!over){ball.stuck=false;const a=-Math.PI/2+rand(-0.4,0.4),s=(L.easy?50:60)*u;ball.vx=Math.cos(a)*s;ball.vy=Math.sin(a)*s;}}
  L.key=(k,d)=>{if(d&&(k==='Space'||k==='ArrowUp'))launch();};
  L.pdown=x=>{px=x;launch();};L.pmove=(x,y,e)=>{if(e.pointerType==='mouse'||e.buttons)px=x;};
  L.prog=()=>`Блоки ${bricks.length-left}/${bricks.length}`;
  L.touch=null;
  function fw(x,y){const c=pick(['#ffc23d','#7cc8ff','#ff4d8d','#4cd39b','#fff']);for(let i=0;i<40;i++){const a=rand(0,7),s=rand(10,45)*u;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:rand(0.8,1.4),c});}}
  L.update=dt=>{t+=dt;if(keys.ArrowLeft||keys.KeyA)px-=70*u*dt;if(keys.ArrowRight||keys.KeyD)px+=70*u*dt;px=clamp(px,pw()/2,W-pw()/2);
    parts.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=20*u*dt;p.l-=dt;});parts=parts.filter(p=>p.l>0);
    if(over){overT+=dt;if(Math.random()<dt*5)fw(rand(W*0.15,W*0.85),rand(H*0.15,H*0.5));if(overT>3&&!L.sent){L.sent=true;api.finish();}return;}
    const r=1.5*u;if(ball.stuck){ball.x=px;ball.y=py()-r-1;return;}
    const G=geo();const steps=4;for(let s=0;s<steps;s++){ball.x+=ball.vx*dt/steps;ball.y+=ball.vy*dt/steps;
      if(ball.x<r){ball.x=r;ball.vx=Math.abs(ball.vx);}if(ball.x>W-r){ball.x=W-r;ball.vx=-Math.abs(ball.vx);}if(ball.y<TOP+r){ball.y=TOP+r;ball.vy=Math.abs(ball.vy);}
      if(ball.vy>0&&ball.y+r>=py()&&ball.y<py()+12&&Math.abs(ball.x-px)<pw()/2+r){const k=(ball.x-px)/(pw()/2),sp=Math.hypot(ball.vx,ball.vy),a=-Math.PI/2+k*1.05;ball.vx=Math.cos(a)*sp;ball.vy=Math.sin(a)*sp;ball.y=py()-r;Snd.sfx('flap');}
      for(const b of bricks){if(b.dead)continue;const bx=G.x0+b.c*G.bw+2,by=G.y0+b.r*G.bh+2,bw=G.bw-4,bh=G.bh-4;
        const cx=clamp(ball.x,bx,bx+bw),cy=clamp(ball.y,by,by+bh);if(Math.hypot(ball.x-cx,ball.y-cy)<r){
          const ox=Math.min(Math.abs(ball.x-bx),Math.abs(ball.x-bx-bw)),oy=Math.min(Math.abs(ball.y-by),Math.abs(ball.y-by-bh));if(ox<oy)ball.vx*=-1;else ball.vy*=-1;
          b.dead=true;left--;Snd.sfx('pop');for(let i=0;i<8;i++)parts.push({x:bx+bw/2,y:by+bh/2,vx:rand(-20,20)*u,vy:rand(-20,10)*u,l:0.6,c:b.cheer?'#ffc23d':'#7cc8ff'});
          if(b.cheer){Snd.sfx('pick');api.toast(b.cheer,2400,true);}
          if(left===0){over=true;Snd.sfx('win');fw(bx,by);api.jay('Стена пройдена. С юбилеем, капитан!');}break;}}}
    if(ball.y>H+20){ball.stuck=true;Snd.sfx('hit');api.fail();}};
  L.draw=()=>{const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b0a2a');g.addColorStop(1,'#2a1a63');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);drawStars(t*3,0.7);
    const G=geo();for(const b of bricks){if(b.dead)continue;const bx=G.x0+b.c*G.bw+2,by=G.y0+b.r*G.bh+2;rr(bx,by,G.bw-4,G.bh-4,6);
      ctx.fillStyle=b.cheer?'#ffc23d':`hsl(${215+b.r*12},85%,${55+b.c%2*6}%)`;ctx.fill();if(b.cheer){ctx.fillStyle='rgba(255,255,255,'+(0.3+Math.sin(t*5+b.c)*0.2)+')';ctx.fillRect(bx+4,by+3,G.bw-12,3);}}
    parts.forEach(p=>{ctx.globalAlpha=Math.max(0,Math.min(1,p.l*1.5));ctx.fillStyle=p.c;ctx.fillRect(p.x-2,p.y-2,4,4);});ctx.globalAlpha=1;
    const w=pw();rr(px-w/2,py(),w,1.8*u,0.9*u);ctx.fillStyle='#e8eeff';ctx.fill();ctx.fillStyle='#2196f3';ctx.fillRect(px-w/2+w*0.1,py()+0.6*u,w*0.8,0.6*u);
    drawCaptain('arka',px-w*.23,py(),12*u);
    if(!over){ctx.save();ctx.translate(ball.x,ball.y);ctx.rotate(t*4);ctx.fillStyle='#ffc23d';ctx.beginPath();const r=1.9*u;for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*0.45:r;ctx.lineTo(Math.cos(a)*q,Math.sin(a)*q);}ctx.fill();ctx.restore();
      if(ball.stuck){ctx.fillStyle='rgba(255,255,255,.75)';ctx.font=`600 15px ${FONT_B}`;ctx.textAlign='center';ctx.fillText(isTouch?'Тапни, чтобы запустить звезду':'Клик или пробел — запустить звезду',W/2,py()-14*u);}}
  };
  return L;
}

/* ============================================================
   ФИНАЛ И ТИТРЫ
   ============================================================ */
function Finale(){const L={title:'Финал',t:0};L.prog=()=>'';L.update=dt=>{L.t+=dt;};
  L.draw=()=>{ctx.fillStyle='#0b0a2a';ctx.fillRect(0,0,W,H);drawStars(L.t*5);const cx=W/2,cy=H*0.5,R=Math.min(W,H)*0.36;
    ctx.strokeStyle='rgba(255,194,61,.5)';ctx.lineWidth=2;ctx.beginPath();for(const[a,b]of AQR_LINES){ctx.moveTo(cx+(AQR[a][0]-0.5)*R*2,cy+(AQR[a][1]-0.5)*R*1.5);ctx.lineTo(cx+(AQR[b][0]-0.5)*R*2,cy+(AQR[b][1]-0.5)*R*1.5);}ctx.stroke();
    AQR.forEach((p,i)=>{ctx.fillStyle=i<6?'#ffc23d':'#fff';ctx.beginPath();ctx.arc(cx+(p[0]-0.5)*R*2,cy+(p[1]-0.5)*R*1.5,i<6?6:3,0,7);ctx.fill();});
    ctx.strokeStyle='rgba(124,200,255,'+(0.4+Math.sin(L.t*3)*0.3)+')';ctx.setLineDash([6,8]);ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,R*0.18,0,7);ctx.stroke();ctx.setLineDash([]);};
  return L;}
function Credits(){const L={title:'Титры',t:0};L.prog=()=>'';L.update=dt=>{L.t+=dt;};
  L.draw=()=>{const t=L.t;ctx.fillStyle='#120a3a';ctx.fillRect(0,0,W,H);
    for(let i=0;i<6;i++){const a=t*0.7+i;ctx.fillStyle=`hsla(${(i*60+t*40)%360},90%,60%,.12)`;ctx.beginPath();ctx.moveTo(W/2,-20);ctx.lineTo(W/2+Math.cos(a)*W,H);ctx.lineTo(W/2+Math.cos(a+0.25)*W,H);ctx.fill();}
    const beat=Math.abs(Math.sin(t*Math.PI*124/60));
    const h=H-TOP,mid=W/2;
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';
    ctx.font=`800 ${Math.min(W*.075,h*.08,48)}px ${FONT_D}`;ctx.fillText('С юбилеем, Кирилл!',mid,TOP+h*.075);
    ctx.font=`500 ${Math.min(W*.042,h*.044,21)}px ${FONT_B}`;ctx.fillStyle='#c3bcf7';ctx.fillText('Экипаж Just AI поздравляет капитана',mid,TOP+h*.155);
    drawCaptain('rocket',mid,TOP+h*(.54-.045*beat),Math.min(h*.30,W*.52));
    const n=CFG.crew.length,cols=W<h?5:W>2*h?15:8,rows=Math.ceil(n/cols),sz=Math.min(W/(cols*1.24),h*.32/(rows*1.45),84);
    CFG.crew.forEach((c,i)=>{
      const r=Math.floor(i/cols),k=i%cols,inRow=Math.min(cols,n-r*cols);
      const x=mid+(k-(inRow-1)/2)*sz*1.22,y=TOP+h*.72+(r-(rows-1)/2)*sz*1.42+sz*(.16-.32*Math.abs(Math.sin(t*Math.PI*124/60+i*.7)));
      crewFace(c,x,y,sz/2,CREW_COLORS[i%CREW_COLORS.length]);
    });
    ctx.fillStyle='#ffdc82';ctx.font=`700 ${Math.min(W*.04,h*.046,24)}px ${FONT_B}`;
    ctx.fillText('Отправь шифр '+CFG.code.join('')+' Тане Романовой',mid,TOP+h*.935,W*.94);};
  return L;}

/* ============================================================
   КАРТА, УРОВНИ, ПЕРЕХОДЫ
   ============================================================ */
const LEVELS=[
  {id:'flappy',mark:'1',shard:0,title:'Взлёт',make:Flappy,
    text:()=>[`${CFG.era}. Ракета только оторвалась от земли, а навстречу уже идут дедлайны.`,'Собери 15 банок IPA. Золотая тоже идёт в зачёт и замедляет время на 3 секунды. При столкновении банки сохраняются.'],
    ctl:isTouch?'Тап по экрану — подняться':'Пробел, стрелка вверх или клик — подняться'},
  {id:'snake',mark:'2',shard:1,title:'Сбор экипажа',make:Snake,
    text:()=>['Собери 15 коллег по очереди. Они поедут змейкой за машинкой. Удерживай стрелку, чтобы ехать. Отпусти, чтобы остановиться.','Объезжай «Выгорание», «Хантера из конкурента» и «Лимиты закончились.» При столкновении могут отстать до двух коллег.'],
    ctl:isTouch?'Стрелки внизу экрана':'Стрелки или WASD'},
  {id:'ninja',mark:'3',shard:2,title:'Мастер апрувов',make:Ninja,
    text:()=>['Космос завален задачами: регламенты, встречи, согласования и поломки нейронок летят со всех сторон.','Режь их апрувами: каждый удар ставит штамп «Апрув». Не трогай «Деплой в пятницу». Цель: 40 апрувов и финальный «Генеральный Регламент». Три пропущенные задачи — минус 5 апрувов, не старт сначала.'],
    ctl:isTouch?'Проводи пальцем по задачам':'Зажми кнопку мыши и проводи по задачам'},
  {id:'sail',mark:'4',bonus:true,title:'Звёздный парус',make:Sail,
    text:()=>['На пути 10 капсул времени. Лови их, подхватывай солнечный ветер и обходи астероиды. Пропускать капсулы можно.'],
    ctl:isTouch?'Веди пальцем или жми ▲ ▼':'Стрелки вверх и вниз или мышь с зажатой кнопкой'},
  {id:'arka',mark:'5',shard:3,title:'Новая орбита',make:Arka,
    text:()=>['Космическая аркада в стиле «Арканоида».','Отбивай звезду платформой и разбей все блоки.'],
    ctl:isTouch?'Веди пальцем — платформа, тап — запуск':'Мышь или стрелки — платформа, клик или пробел — запуск'}
];
const POS=[[10,68],[30,34],[50,65],[70,32],[90,63]];
if(previewMode)LEVELS.forEach(l=>save.done[l.id]=save.done[l.id]||false);
const isOpen=i=>previewMode||i===0||!!save.done[LEVELS[i-1].id];
const doneCount=()=>LEVELS.filter(l=>save.done[l.id]).length;
const allShards=()=>LEVELS.filter(l=>!l.bonus).every(l=>save.done[l.id]);

let cur=null,curIdx=-1,menuT=0;
function renderMap(){const a=$('#mapArea');a.textContent='';
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none');
  for(let i=0;i<POS.length-1;i++){const l=document.createElementNS('http://www.w3.org/2000/svg','line');l.setAttribute('x1',POS[i][0]);l.setAttribute('y1',POS[i][1]);l.setAttribute('x2',POS[i+1][0]);l.setAttribute('y2',POS[i+1][1]);
    l.setAttribute('stroke',save.done[LEVELS[i].id]?'#ffc23d':'rgba(124,200,255,.3)');l.setAttribute('stroke-width','0.5');l.setAttribute('vector-effect','non-scaling-stroke');l.style.strokeWidth='3px';svg.appendChild(l);}
  a.appendChild(svg);
  LEVELS.forEach((lv,i)=>{const b=document.createElement('button');const done=!!save.done[lv.id],open=isOpen(i);
    b.className='node'+(done?' done':open?' open':'');b.style.left=POS[i][0]+'%';b.style.top=POS[i][1]+'%';b.disabled=!open;
    const s=document.createElement('span');s.className='star';s.textContent=done&&!lv.bonus?CFG.code[lv.shard]:lv.mark;
    const t=document.createElement('span');t.className='lbl';t.textContent=lv.title;
    b.append(s,t);b.setAttribute('aria-label',`${lv.title}${done?', пройден':open?'':', закрыт'}`);b.onclick=()=>openLevel(i);a.appendChild(b);});
  const c=$('#code');c.textContent='';LEVELS.filter(l=>!l.bonus).forEach(l=>{const s=document.createElement('span');const got=!!save.done[l.id];s.className=got?'got':'';s.textContent=got?CFG.code[l.shard]:'?';c.appendChild(s);});
  $('#finalBtn').hidden=!previewMode&&!allShards();}
function showMap(){cur=null;curIdx=-1;document.body.classList.remove('playing');$('#hud').hidden=true;buildTouch(null);hideToast();$('#map').hidden=false;$('#mute').style.display='';
  Snd.layers=1+doneCount();renderMap();}
function openLevel(i){Snd.init();const lv=LEVELS[i];
  dialog({cover:lv.id,title:lv.title,text:lv.text(),ctl:lv.ctl,buttons:[{label:'На карту'},{label:'Старт',primary:true,on:()=>startLevel(i)}]});}
const API={toast:(t,ms,j)=>toast(t,ms,j),jay:t=>toast(t,3200,true),
  fail(){const id=LEVELS[curIdx].id;save.fails[id]=(save.fails[id]||0)+1;persist();if(save.fails[id]>=3&&cur&&!cur.easy)$('#help').hidden=false;},
  finish(){if(!cur||cur.finished)return;cur.finished=true;Snd.sfx('win');completeLevel(curIdx);}};
function startLevel(i){try{document.activeElement&&document.activeElement.blur();}catch(e){}const lv=LEVELS[i];curIdx=i;cur=lv.make(API);$('#map').hidden=true;$('#hud').hidden=false;$('#hudTitle').textContent=lv.title;
  document.body.classList.add('playing');$('#mute').style.display='none';
  $('#help').hidden=!((save.fails[lv.id]||0)>=3);buildTouch(cur.touch);Snd.layers=Math.min(7,2+doneCount());for(const k in keys)keys[k]=false;}
function completeLevel(i){const lv=LEVELS[i];save.done[lv.id]=true;save.fails[lv.id]=0;persist();Snd.layers=Math.min(7,1+doneCount());
  setTimeout(()=>{const final=!lv.bonus&&allShards();
    dialog({img:IMG.logo.src,imgClass:'logo',title:lv.bonus?'Звёздный парус пройден':`Осколок №${lv.shard+1} получен`,
      text:lv.bonus?['Солнечный ветер попутный. Капитан готов к настоящей воде.']:['На карте вспыхнула новая звезда Водолея. Символ кода:'],big:lv.bonus?null:CFG.code[lv.shard],
      buttons:[{label:final?'Собрать код':'На карту',primary:true,on:final?showFinale:showMap}]});},900);}
function showFinale(){Snd.init();Snd.layers=7;$('#map').hidden=true;cur=Finale();curIdx=-1;$('#hud').hidden=false;$('#hudTitle').textContent='Финал';$('#help').hidden=true;buildTouch(null);
  setTimeout(()=>dialog({img:IMG.logo.src,imgClass:'logo',title:'Маршрут пройден',
    text:['Капитан, все четыре осколка собраны! Отправь шифр Тане Романовой.'],
    big:CFG.code.join(''),
    buttons:[{label:'На карту',on:showMap},{label:'Титры',primary:true,on:showCredits}]}),1500);}
function showCredits(){cur=Credits();$('#hudTitle').textContent='Титры';$('#hud').hidden=false;$('#map').hidden=true;Snd.layers=7;}
$('#back').onclick=()=>{$('#dlg').hidden=true;showMap();};
$('#help').onclick=()=>{if(!cur)return;cur.easy=true;cur.setEasy&&cur.setEasy();$('#help').hidden=true;toast('Включил щадящий режим. Дальше будет полегче.',2800,true);};
$('#finalBtn').onclick=showFinale;
$('#reset').onclick=()=>dialog({title:'Начать заново?',text:'Все осколки и прогресс будут сброшены.',buttons:[{label:'Отмена',primary:true},{label:'Сбросить',on:()=>{save={done:{},fails:{},intro:true};persist();showMap();}}]});

/* ---------- главный цикл ---------- */
let last=performance.now();
function loop(now){const dt=Math.min(0.033,(now-last)/1000);last=now;
  if(cur){if($('#dlg').hidden&&!cur.finished)cur.update(dt);else if(cur.finished)cur.update(dt*0);
    cur.draw();const p=cur.prog?cur.prog():'';if($('#hudProg').textContent!==p)$('#hudProg').textContent=p;}
  else{menuT+=dt;ctx.fillStyle='#0b0a2a';ctx.fillRect(0,0,W,H);const g=ctx.createRadialGradient(W/2,H*0.45,0,W/2,H*0.45,Math.max(W,H)*0.7);g.addColorStop(0,'rgba(60,40,150,.5)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);drawStars(menuT*6);}
  requestAnimationFrame(loop);}

requestAnimationFrame(loop);

