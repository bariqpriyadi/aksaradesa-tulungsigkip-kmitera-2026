{
const $=s=>document.querySelector(s);

/* Sprite piksel 12x12 untuk tiap alat */
const PAL={k:'#0E1411',g:'#1E5B3A',l:'#B9DB8F',G:'#4f8a3c',b:'#2f69a8',w:'#6b7a3e',f:'#4b4838',F:'#8a8468',c:'#F5F4EF',S:'#5d6563',y:'#ecd77a',o:'#a8642c',O:'#d79a4e',m:'#e8dfc0',p:'#7a5530',n:'#23344a',s:'#9aa3a0',r:'#b5482e'};
const SPR={
kolam:["............","....kkk.....","...kfffkk...","..kfFFffkk..","...kkkkk.k..","............",".kkkkkkkkkk.","kwwwwwwwwwwk","kbbbbbbbbbbk","ksbbsbbsbbsk","kbbbbbbbbbbk",".kkkkkkkkkk."],
hidro:[".l...l...l..","lGl.lGl.lGl.",".G...G...G..","kkkkkkkkkkkk","kcccccccccck","kkkkkkkkkkkk",".k........k.",".k.l...l..k.",".klGl.lGl.k.","kkkkkkkkkkkk","kcccccccccck","kkkkkkkkkkkk"],
maggot:["............","..mm....mm..",".mkmm..mmkm.","..mm.mm.mm..","....mkmm....","............","kkkkkkkkkkkk","kppppppppppk","kpmmpmmpmmpk","kppppppppppk","kpmmpmmpmmpk","kkkkkkkkkkkk"],
surya:["y.y.y.......",".yyy........","yyyyy.......",".yyy........","y.y.y.......","......kkkkkk",".....knsnsnk","....knsnsnk.","...knsnsnk..","..kkkkkkkk..","......kk....",".....kkkk..."],
sensor:["kkkkkkkkkkkk","kggggggggggk","kggggggglggk","kgggggglglgk","kglgggglgggk","kgglgglggggk","kggglglggggk","kgggglgggggk","kggggggggggk","kkkkkkkkkkkk","....kkkk....","..kkkkkkkk.."],
dapur:["...c...c....","..c...c.....","...c...c....","............","..oOooOoO...","kkkkkkkkkk..","kSSSSSSSSkkk",".kSSSSSSk...","..kkkkkk....","..r..r..r...",".ryr.ryr.r..","kkkkkkkkkk.."],
pilah:["..y....k....",".yyy..cbc...","y.y.y.cbc.rr","......cbc.rr","............","kkkkkkkkkkkk","kppkkcckkSSk","kppkkbbkkSSk","kppkkcckkSSk","kppkkcckkSSk","kppkkbbkkSSk","kkkkkkkkkkkk"],
lapak:["gcgcgcgcgcgc","gcgcgcgcgcgc","kkkkkkkkkkkk",".p........p.",".p.oO.ff..p.",".p.oO.ff..p.","kkkkkkkkkkkk","kppppppppppk","kpcccccccppk","kppppppppppk","kkkkkkkkkkkk",".k........k."]};
const sprite=n=>{let r='';(SPR[n]||[]).forEach((row,y)=>{[...row].forEach((ch,x)=>{if(PAL[ch])r+=`<rect x="${x}" y="${y}" width="1.02" height="1.02" fill="${PAL[ch]}"/>`})});return `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`};
document.querySelectorAll('[data-sprite]').forEach(el=>{el.innerHTML=sprite(el.dataset.sprite)});

const SW1=[['Rumput','#5c8a3c'],['Tanah','#8d6f4c'],['Terpal kolam','#2f69a8'],['Air bioflok','#6b7a3e'],['Lele','#4b4838'],['Pagar bambu','#cdb27a'],['Rompi','#7a5530'],['Kabut','#d3e4c4']];
const SW2=[['Hijau Daun','#1E5B3A'],['Tinta','#0E1411'],['Kertas','#F5F4EF'],['Pucuk','#B9DB8F']];
const swatch=a=>a.map(([n,c])=>`<li><i style="background:${c}"></i><span>${n}<code>${c}</code></span></li>`).join('');
for(const [id,l] of [['#sw1',SW1],['#sw2',SW2]]){const e=$(id);if(e)e.innerHTML=swatch(l)}

/* Simpanan kecil di perangkat */
const store={best:0,bestPilah:0,music:true,sfx:true,pixel:true,lele:0,koin:0,pakan:0,avatar:0,elus:0,quest:0,foto:0,qv:0};
/* Simpanan lama memakai satu saklar "muted" untuk semua suara */
try{const s=JSON.parse(localStorage.getItem('jts-lele')||'{}');if(s.muted===true&&s.music==null){s.music=false;s.sfx=false}delete s.muted;Object.assign(store,s)}catch(e){}
/* v0.24 menyisipkan tiga misi Aan setelah misi Cecep: progres lama yang sudah melewati Cecep digeser */
if((store.qv|0)<2){if(store.quest>=10)store.quest+=3;store.qv=2}
const save=()=>{try{localStorage.setItem('jts-lele',JSON.stringify({best:store.best,bestPilah:store.bestPilah,music:store.music,sfx:store.sfx,pixel:store.pixel,lele:store.lele,koin:store.koin,pakan:store.pakan,avatar:store.avatar,elus:store.elus,quest:store.quest,foto:store.foto,qv:store.qv}))}catch(e){}};

/* Suara chiptune: 2 pulse, 1 segitiga, 1 noise */
const A={ac:null,on:false,step:0,next:0,iv:0,pw:{}};
const mtof=m=>440*2**((m-69)/12);
function audioInit(){
  if(A.ac){if(A.ac.state==='suspended')A.ac.resume().catch(()=>{});return true}
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
  try{A.ac=new AC()}catch(e){return false}
  const ac=A.ac;
  A.master=ac.createGain();A.master.gain.value=.5;A.master.connect(ac.destination);
  A.mus=ac.createGain();A.mus.gain.value=store.music?.55:0;A.mus.connect(A.master);
  A.fx=ac.createGain();A.fx.gain.value=store.sfx?.9:0;A.fx.connect(A.master);
  [.125,.25,.5].forEach(d=>{const n=32,re=new Float32Array(n+1),im=new Float32Array(n+1);for(let i=1;i<=n;i++)re[i]=2/(i*Math.PI)*Math.sin(i*Math.PI*d);A.pw[d]=ac.createPeriodicWave(re,im)});
  const len=ac.sampleRate;A.noise=ac.createBuffer(1,len,ac.sampleRate);const ch=A.noise.getChannelData(0);for(let i=0;i<len;i++)ch[i]=Math.random()*2-1;
  if(ac.state==='suspended')ac.resume().catch(()=>{});
  return true;
}
function tone(f,t,d,w,v,dest,f2){
  const ac=A.ac,o=ac.createOscillator(),g=ac.createGain();
  if(typeof w==='string')o.type=w;else o.setPeriodicWave(w);
  o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.006);g.gain.setValueAtTime(v,t+d*.6);g.gain.exponentialRampToValueAtTime(.0008,t+d);
  o.connect(g);g.connect(dest||A.fx);o.start(t);o.stop(t+d+.03);
}
function hiss(t,d,v,type,f,f2,dest){
  const ac=A.ac,s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();
  s.buffer=A.noise;fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);
  s.connect(fl);fl.connect(g);g.connect(dest||A.fx);s.start(t,Math.random()*.5);s.stop(t+d+.02);
}
const SCALE=[62,64,66,69,71,74,76,78,81,83],ARP=[0,1,2,1];
const SONGS={
  jelajah:{bpm:112,soft:true,form:['A','B','A','B'],bass:"R...O...R...O.R.",
    mel:{A:["3-5-4-3-2---0-2-","3-5-7-5-4-------","5-4-3-2-3-4-5-3-","2-1-0-1-2-------"],B:["7---8-7-5---4-5-","4-3-2-3-4-------","5-7-8-9-8-7-5-4-","3-2-1-2-0-------"]},
    chord:{A:[[62,66,69],[55,59,62],[59,62,66],[57,61,64]],B:[[55,59,62],[57,61,64],[62,66,69],[59,62,66]]}},
  lele:{bpm:132,soft:false,form:['A','A','B','A'],bass:"R..RO.R.R..RO.RO",
    mel:{A:["5.5.7-5.4-3.4-5-","7.7.8-7.5-4.5---","5.5.7-5.4-3.2-3-","4.3.2-0.2-3.0---"],B:["8-7-5-7-8-..9-8-","7-5-4-5-7---5---","8-7-5-7-8-9-8-7-","5-4-3-4-5-------"]},
    chord:{A:[[62,66,69],[59,62,66],[55,59,62],[57,61,64]],B:[[55,59,62],[57,61,64],[59,62,66],[57,61,64]]}},
  pilah:{bpm:140,soft:false,form:['A','B','A','B'],bass:"R.R.O.R.R.R.O.R.",
    mel:{A:["4.4.5.4.2.0.2---","3.3.4.3.1.0.1---","4.4.5.4.2.0.2.4.","5.4.2.1.0-------"],B:["7.5.7.5.8.7.5---","6.5.4.5.6-------","7.5.7.5.8.7.8.9.","8.7.5.4.5-------"]},
    chord:{A:[[62,66,69],[57,61,64],[59,62,66],[55,59,62]],B:[[55,59,62],[57,61,64],[59,62,66],[57,61,64]]}}
};
let song=SONGS.jelajah;
function playStep(i,t){
  const S=song,s16=60/S.bpm/4,bar=Math.floor(i/16)%16,sec=S.form[Math.floor(bar/4)],bi=bar%4,s=i%16,ch=S.chord[sec][bi],line=S.mel[sec][bi],c=line[s];
  if(c>='0'&&c<='9'){let j=s+1;while(line[j]==='-')j++;tone(mtof(SCALE[+c]),t,(j-s)*s16*.92,A.pw[.25],S.soft?.12:.15,A.mus)}
  if(S.soft?s%2===0:(bar>=4||s%2===0))tone(mtof(ch[ARP[s%4]]+12),t,s16*.8,A.pw[.125],.04,A.mus);
  const b=S.bass[s];if(b!=='.')tone(mtof(ch[0]-24+(b==='O'?12:0)),t,s16*1.6,'triangle',.3,A.mus);
  if(s===0||s===8||(!S.soft&&sec==='B'&&s===10))tone(150,t,.13,'sine',S.soft?.35:.55,A.mus,42);
  if(!S.soft&&(s===4||s===12))hiss(t,.12,.22,'highpass',1400,0,A.mus);
  if(S.soft?(s===4||s===12):s%4===2)hiss(t,.035,S.soft?.04:.07,'highpass',7000,0,A.mus);
}
function musicStart(){
  if(!A.ac||A.on)return;A.on=true;A.step=0;A.next=A.ac.currentTime+.08;
  A.iv=setInterval(()=>{if(!A.ac)return;while(A.next<A.ac.currentTime+.12){if(store.music)playStep(A.step,A.next);A.next+=60/song.bpm/4;A.step++}},25);
}
function setSong(n){if(song!==SONGS[n]){song=SONGS[n];A.step=0}}
const SFX={
  splash(){const t=A.ac.currentTime;hiss(t,.3,.35,'bandpass',1600,300)},
  swish(){const t=A.ac.currentTime;hiss(t,.12,.08,'highpass',2600,5000)},
  catch(){const t=A.ac.currentTime;tone(988,t,.08,A.pw[.25],.16);tone(1319,t+.07,.16,A.pw[.25],.16)},
  small(){const t=A.ac.currentTime;tone(330,t,.12,A.pw[.5],.13);tone(247,t+.11,.2,A.pw[.5],.13)},
  tick(){tone(1760,A.ac.currentTime,.04,'square',.05)},
  blip(){tone(620+Math.random()*240,A.ac.currentTime,.035,A.pw[.5],.035)},
  step(){hiss(A.ac.currentTime,.05,.05,'lowpass',700)},
  kecipak(){hiss(A.ac.currentTime,.1,.09,'bandpass',1800,600)},
  jump(){tone(300,A.ac.currentTime,.16,A.pw[.5],.08,null,760)},
  land(){hiss(A.ac.currentTime,.08,.09,'lowpass',520)},
  open(){const t=A.ac.currentTime;tone(784,t,.06,A.pw[.5],.1);tone(1175,t+.05,.1,A.pw[.5],.1)},
  coin(){const t=A.ac.currentTime;[988,1319,1568].forEach((f,i)=>tone(f,t+i*.06,.1,A.pw[.25],.14))},
  start(){const t=A.ac.currentTime;[69,74,81].forEach((m,i)=>tone(mtof(m),t+i*.07,.1,A.pw[.25],.14))},
  end(){const t=A.ac.currentTime;[74,78,81,86].forEach((m,i)=>tone(mtof(m),t+i*.12,i===3?.5:.11,A.pw[.25],.15))},
  jepret(){const t=A.ac.currentTime;tone(2400,t,.015,'square',.05);hiss(t,.035,.16,'highpass',3200);hiss(t+.08,.06,.12,'bandpass',1800,700)},
  hey(){const t=A.ac.currentTime;tone(587,t,.06,A.pw[.5],.045);tone(784,t+.07,.09,A.pw[.5],.045)},
  honk(){const t=A.ac.currentTime;for(const d of [0,.2]){tone(370,t+d,.15,'square',.045);tone(466,t+d,.15,'square',.035)}},
  tin(){const t=A.ac.currentTime;for(const d of [0,.14])tone(880,t+d,.09,'square',.04)},
  zoom(){const t=A.ac.currentTime;hiss(t,.55,.05,'bandpass',300,2600);tone(220,t,.5,'sine',.05,null,880)},
  lock(){const t=A.ac.currentTime;tone(1319,t,.05,'square',.035);tone(1760,t+.07,.09,'square',.035)},
  meong(){const t=A.ac.currentTime;tone(620,t,.1,A.pw[.25],.05,null,980);tone(980,t+.09,.26,A.pw[.25],.05,null,520)},
  kring(){const t=A.ac.currentTime;for(const d of [0,.17]){tone(2349,t+d,.07,'triangle',.05);tone(3136,t+d+.03,.11,'triangle',.035)}},
  misi(){const t=A.ac.currentTime;[79,84].forEach((m,i)=>tone(mtof(m),t+i*.09,i?.22:.08,A.pw[.25],.11))},
  tuntas(){const t=A.ac.currentTime;[72,76,79,84].forEach((m,i)=>tone(mtof(m),t+i*.08,i===3?.3:.07,A.pw[.25],.12))},
  purr(){const t=A.ac.currentTime+.4;for(let i=0;i<9;i++)hiss(t+i*.15,.11,.09,'lowpass',300,130)}
};
/* Deru kendaraan: derau yang disaring, keras pelannya mengikuti jarak kendaraan terdekat */
function hum(l){
  if(!A.ac)return;
  if(!A.eng){if(l<=0)return;const s=A.ac.createBufferSource(),f=A.ac.createBiquadFilter(),g=A.ac.createGain();s.buffer=A.noise;s.loop=true;f.type='lowpass';f.frequency.value=320;g.gain.value=0;s.connect(f);f.connect(g);g.connect(A.fx);s.start();A.eng=g}
  A.eng.gain.setTargetAtTime(l,A.ac.currentTime,.1);
}
const sfx=n=>{if(A.ac&&store.sfx)try{SFX[n]()}catch(e){}};
/* Musik, efek suara, dan efek piksel punya saklar sendiri; tombolnya ada di menu jeda dan di bawah layar.
   Tombolnya berupa ikon piksel 16x16: not musik, pengeras suara, dan papan catur. Kalau mati, ikonnya dicoret. */
const TG={mus:'Musik',sfx:'Efek suara',pix:'Efek piksel'};
const PXI={mus:['','     ##########','     ##########','     ##      ##','     ##      ##','     ##      ##','     ##      ##','     ##      ##','     ##   #####','     ##  ######','     ##  ######','  #####   ####',' ######',' ######','  ####',''],
  sfx:['','       #','      ##','     ###   #','    ####    #',' ####### #   #',' #######  #  #',' #######  #  #',' #######  #  #',' #######  #  #',' ####### #   #','    ####    #','     ###   #','      ##','       #','']};
/* Papan catur 4x4 berbingkai, dibuat dari aturan */
PXI.pix=Array.from({length:16},(_,y)=>Array.from({length:16},(_,x)=>y<1||y>14||x<1||x>14?' ':y===1||y===14||x===1||x===14?'#':(((x-2)/3|0)+((y-2)/3|0))&1?' ':'#').join(''));
function pxIcon(k,off){
  const g=PXI[k],cell=(x,y)=>{if(off){const d=x-y;if((d===0&&y>0&&y<15)||(d===1&&y>0&&y<14))return true;if(d===-1||d===2)return false}return (g[y]||'')[x]==='#'};
  let d='';for(let y=0;y<16;y++)for(let x=0;x<16;){if(!cell(x,y)){x++;continue}let e=x;while(e<16&&cell(e,y))e++;d+=`M${x} ${y}h${e-x}v1h${x-e}z`;x=e}
  return `<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><path fill="currentColor" d="${d}"/></svg>`;
}
const tgTip=(k,on)=>`${TG[k]} ${on?'nyala':'mati'}`;
const tgBtn=(k,on)=>`<button class="tg" data-tg="${k}" aria-pressed="${on}" aria-label="${TG[k]}" title="${tgTip(k,on)}">${pxIcon(k,!on)}</button>`;
function syncTog(k,on){for(const b of document.querySelectorAll(`[data-tg=${k}]`)){b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',TG[k]);b.title=tgTip(k,on);b.innerHTML=pxIcon(k,!on)}}
function setMusic(on){store.music=on;save();if(A.mus)A.mus.gain.setTargetAtTime(on?.55:0,A.ac.currentTime,.03);syncTog('mus',on)}
function setSfx(on){store.sfx=on;save();if(A.fx)A.fx.gain.setTargetAtTime(on?.9:0,A.ac.currentTime,.03);syncTog('sfx',on)}
function toggle(k){if(k==='mus'){audioInit();setMusic(!store.music);if(store.music)musicStart()}else if(k==='sfx'){audioInit();setSfx(!store.sfx);sfx('open')}else setPix(!store.pixel)}
setMusic(store.music);setSfx(store.sfx);syncTog('pix',store.pixel);
document.addEventListener('visibilitychange',()=>{if(!A.ac)return;if(document.hidden)A.ac.suspend().catch(()=>{});else A.ac.resume().catch(()=>{})});

/* Keadaan permainan */
const screen=$('#screen'),glc=$('#gl'),hud=$('#hud'),hx=hud.getContext('2d'),ovEl=$('#ov'),live=$('#live'),whereEl=$('#where'),fpsEl=$('#fps');
const talkEl=$('#talk'),whoEl=$('#who'),sayEl=$('#say'),faceC=$('#face');
let LW=400,LH=240,HW=400,HH=240;const ROUND=45,KG=10,HARGA=10,PAKAN=4;
/* Di website, elemen .stage membawa data-site dan data-shop (alamat relatif) dan tautan dibuka di tab yang sama.
   Di artifact keduanya kosong, jadi tautan menuju situs GitHub Pages di tab baru. */
const CFG=(document.querySelector('.stage')||{dataset:{}}).dataset,ONSITE=!!CFG.site;
const SITE=CFG.site||'https://bariqpriyadi.github.io/aksaradesa-tulungsigkip-kmitera-2026/2026/',SHOP=CFG.shop||SITE+'belanja/',NEWTAB=ONSITE?'':' target="_blank" rel="noopener"';
const siteLink=t=>`<a class="alt" href="${SITE}"${NEWTAB}>${t}</a>`;
/* Safari di bawah 16 (misalnya iPhone 7, yang mentok di iOS 15) belum mengenal satuan cqw, jadi deklarasi ukuran
   di layar game dibuang dan menu tampil berantakan. Di browser itu CSS game disalin sekali dengan cqw diganti
   calc(n * var(--cqw)), dan --cqw diisi seperseratus lebar layar game. Browser baru tidak menjalankan ini. */
(function cqwCadangan(){
  if(!window.CSS||!CSS.supports||CSS.supports('width','1cqw'))return;
  const ubah=t=>':root{--cqw:1vw}\n'+t.replace(/(-?(?:\d+\.?\d*|\.\d+))cqw\b/g,'calc($1 * var(--cqw))');
  const pasang=t=>{const el=document.createElement('style');el.textContent=ubah(t);document.head.appendChild(el)};
  const link=document.querySelector('link[rel="stylesheet"][href*="jelajah"]');
  if(link)fetch(link.href).then(r=>r.ok?r.text():'').then(t=>{if(t)pasang(t)}).catch(()=>{});
  else for(const el of document.querySelectorAll('style'))if(el.textContent.includes('cqw'))pasang(el.textContent);
  const isi=()=>screen.style.setProperty('--cqw',screen.clientWidth/100+'px');
  isi();new ResizeObserver(isi).observe(screen);
})();
hx.imageSmoothingEnabled=false;
let W=null,L=null,P=null,R=null;
let mode='jelajah',rphase='muat',gphase='ready',lapak=null,talk=null,intro=null,introSeen=false,padL=8;
let timeLeft=ROUND,score=0,caught=0,smallC=0,combo=0,lastSec=99,toast=null,clock=0;
const camS={yaw:0,pitch:.76,dist:15};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const G=()=>mode==='lele'?L:mode==='pilah'?P:null;
const POSTS=[
  {id:'kolam',name:'Kolam bioflok',x:-5.4,z:-10,mg:1,info:'Minigame Tangkap Lele bersama Bu Wati',npc:{name:'Bu Wati',role:'kader kolam KWT',look:'wati'}},
  {id:'sensor',name:'Sensor IoT',x:-.6,z:-9.6,info:'Mang Udin, pengukur air kolam',npc:{name:'Mang Udin',role:'penjaga kolam',look:'udin'}},
  {id:'hidro',name:'Rak hidroponik',x:7.85,z:-12.8,mx:8.2,mz:-10.6,info:'Pak Haris, sayur tanpa tanah',npc:{name:'Pak Haris',role:'petani hidroponik',look:'haris'}},
  {id:'maggot',name:'Kandang maggot',x:-20.6,z:-5.2,mg:1,info:'Minigame Pilah Sampah zero waste bersama Mbak Rina',npc:{name:'Mbak Rina',role:'Karang Taruna, kandang maggot',look:'rina'}},
  {id:'surya',name:'Panel surya',x:16,z:4.8,info:'Pak Joko, listrik dari matahari',npc:{name:'Pak Joko',role:'teknisi desa',look:'joko'}},
  {id:'dapur',name:'Dapur KWT',x:27,z:12.4,info:'Bu Siti, olahan lele',npc:{name:'Bu Siti',role:'anggota KWT',look:'siti'}},
  {id:'lapak',name:'Lapak desa',x:8,z:15.2,mg:1,info:'Buka Lapak: jual lele tanpa plastik',npc:{name:'Mas Andi',role:'pemuda Karang Taruna',look:'andi'}},
  {id:'masjid',name:'Masjid',x:-16.4,z:5.5,mx:-23,mz:5.5,info:'Pak Salim, tempat warga berkumpul',npc:{name:'Pak Salim',role:'takmir masjid',look:'salim',face:Math.PI/2}},
  {id:'kopdes',name:'Kopdes Merah Putih',x:54.1,z:.4,mx:59,mz:1.5,mg:1,info:'Bu Rahma, jual lele juga di sini',npc:{name:'Bu Rahma',role:'pengurus Kopdes',look:'rahma',face:-Math.PI/2}},
  {id:'balai',name:'Kantor desa',x:80,z:12.9,info:'Pak Kades, kepala desa',npc:{name:'Pak Kades',role:'kepala desa',look:'darto'}},
  {id:'kkn',name:'Sosialisasi KKN',x:40.5,z:28.6,info:'Cecep, ketua KKN ITERA, mengenalkan Aksara Peduli',npc:{name:'Cecep',role:'ketua KKN ITERA',look:'cecep',face:Math.PI}},
  {id:'layang',name:'Lapangan desa',x:12,z:29.6,info:'Bimo dan teman-teman main layangan',npc:{name:'Bimo',role:'anak desa, main layangan',look:'bimo',kite:1}}
];
/* Sapaan: warga memanggil tokoh sesuai pilihan tokohnya */
const ADDR=['Mas','Mbak','Pak','Bu','Mas','Mbak','Mbak'],addr=()=>ADDR[store.avatar]||'Kak';
const pick=a=>a[Math.floor(Math.random()*a.length)];
const CALLS={kolam:a=>`${a}, bantu panen lele!`,sensor:()=>'Sini, cek air kolam!',hidro:a=>`${a}, bantu cek pipa!`,maggot:()=>'Tolong bantu pilah!',surya:()=>'Bantu bersihkan panel!',dapur:()=>'Mampir, cicipi abon!',lapak:a=>store.lele>0?'Bawa lelenya ke sini!':`Lelenya habis, ${a}!`,balai:a=>`${a}, mampir ke kantor desa!`,raka:()=>'Kak, main yuk!',ani:a=>`Mari, ${a}.`,
  masjid:a=>`Mampir ke masjid, ${a}!`,kopdes:a=>store.lele>0?`Lelenya jual ke sini, ${a}!`:`Mampir ke Kopdes, ${a}!`,yati:()=>'Kopdes lagi ramai!',dimas:()=>'Kak, ke masjid yuk!',rudi:a=>`Duduk dulu, ${a}!`,kkn:a=>{const q=qCur();return q&&q.to.includes('kkn')?`${a}, sini sebentar!`:`${a}, mampir ke sosialisasi!`},layang:a=>`${a}, lihat layanganku!`,sumi:()=>'Mampir dulu, Nak!',
  agung:a=>store.quest===0?`${a}, sini dulu!`:store.quest===QUEST.length-1?`${a}, bagaimana hasilnya?`:null,dodo:()=>{const q=qCur();return q&&q.to.includes('dodo')?'Tolong bantu Lek!':null},
  aan:a=>{const q=qCur();return q&&q.to.includes('aan')?(q.k==='aan2'?`Mana fotonya, ${a}?`:`${a}, bantu aku, yuk!`):null},
  nova:a=>`Mampir ke posko, ${a}!`,bayu:()=>'Sampahnya dipilah, ya!'};
const callText=t=>CALLS[t.id]?CALLS[t.id](addr()):null;
const replyTo=t=>{const h=t.name.split(' ')[0];return t.id==='kkn'?'Iya, Kak!':t.id==='layang'?'Wah, tinggi sekali!':t.id==='sumi'?'Iya, Mbah!':t.id==='aan'?'Siap, Kak!':t.id==='raka'||t.id==='dimas'?'Nanti, Dik!':t.id==='ani'?`Mari, ${h}!`:`Iya, ${h}!`};
const GREET=['Mari, {a}!','Halo, {a}!','Duluan, {a}!','Permisi, {a}!'],REPLY=['Mari!','Hati-hati!','Halo!','Silakan!'];
const WALKERS=[
  {id:'raka',name:'Raka',role:'anak desa',look:'raka',spd:1.3,path:[[-1.4,4.4],[-1.4,8.6]]},
  {id:'ani',name:'Bu Ani',role:'warga',look:'ani',spd:1.1,path:[[-20,16.9],[30,16.9]]},
  {id:'yati',name:'Bu Yati',role:'warga, belanja di Kopdes',look:'yati',spd:1.1,path:[[53,1.4],[52.6,8],[52.6,16.3],[44,16.6],[52.6,16.3],[52.6,8]]},
  {id:'dimas',name:'Dimas',role:'anak desa',look:'dimas',spd:1.4,path:[[-15.2,14.4],[-8.4,14.4],[-8.4,9.4],[-8.4,14.4]]}
];
/* Warga yang diam di tempat ramai: ngobrol di halaman masjid, duduk di bangku Kopdes */
const IDLERS=[
  {id:'kadir',name:'Pak Kadir',role:'jamaah masjid',look:'kadir',at:[-24.6,13.4],face:.9},
  {id:'yusuf',name:'Mas Yusuf',role:'remaja masjid',look:'yusuf',at:[-23.6,14.2],face:-2.25},
  {id:'rudi',name:'Pak Rudi',role:'petani sayur',look:'rudi',at:[53.6,3.4],face:-Math.PI/2,sit:1},
  /* seberang jalan: menyapu daun di halaman rumah, daunnya dikompos */
  {id:'sumi',name:'Mbah Sumi',role:'warga, menyapu halaman',look:'sumi',at:[32.4,28.2],face:-Math.PI/2,sweep:1},
  /* Bang Agung, Menteri Sosial Masyarakat KM-ITERA: berdiri di depan gubuk dekat titik awal, memegang papan catatan misi */
  {id:'agung',name:'Bang Agung',role:'Menteri Sosial Masyarakat KM-ITERA',look:'agung',at:[-1.2,15.1],face:-1.1,clip:1},
  /* Lek Dodo: duduk di ember terbalik di tepi kolam bioflok, memancing lele */
  {id:'dodo',name:'Lek Dodo',role:'warga, memancing lele',look:'dodo',at:[4.45,-6.3],face:-Math.PI/2,sit:1,rod:1},
  /* Aan, kadiv PDD (publikasi, dekorasi, dan dokumentasi) KKN ITERA: berdiri di halaman posko KKN, memotret posko dan teman-temannya */
  {id:'aan',name:'Aan',role:'kadiv PDD KKN ITERA',look:'aan',at:[-22.2,27],face:-.66,cam:1},
  /* Posko KKN ITERA di seberang masjid: Nova menulis logbook di meja teras, Bayu menata tong pilah sampah di halaman */
  {id:'nova',name:'Nova',role:'sekretaris KKN ITERA',look:'nova',at:[-26.2,31.15],face:Math.PI,sit:1},
  {id:'bayu',name:'Bayu',role:'sie perlengkapan KKN ITERA',look:'bayu',at:[-28,27.7],face:0}
];
/* Obrolan antarwarga: a bicara dulu, b menjawab. Hanya muncul kalau keduanya berdekatan (r) dan pemain ada di dekat mereka.
   Kunci c-... adalah orang di kerumunan sosialisasi KKN. */
const CHATS=[
  {a:'sensor',b:'kolam',r:6,l:[['Wah, lelenya gemuk-gemuk ya!','Iya, airnya dipantau sensor.'],['pH aman, Bu Wati?','Aman, Mang. Alarmnya diam.'],['Aeratornya nyala terus, ya.','Listriknya dari panel surya!'],['Pakannya maggot lagi, Bu?','Iya, lebih hemat pelet.']]},
  {a:'ani',b:'lapak',r:3.2,l:[['Wah, lelenya bagus-bagus ya!','Iyaa, kolamnya buatan anak ITERA!'],['Bungkusnya kresek, Mas?','Daun pisang dong, Bu!'],['Nugget lelenya ada, Mas?','Ada, bikinan ibu-ibu KWT!']]},
  {a:'ani',b:'dapur',r:5,l:[['Masak apa, Bu Siti?','Abon lele! Nanti mampir.'],['Kulit lelenya dibuang, Bu?','Dibikin kerupuk, Bu Ani!']]},
  {a:'c-ani',b:'kkn',r:4,l:[['Wah, lelenya bagus-bagus ya!','Iyaa, buatan anak ITERA, Bu!'],['Maggot itu belatung, Kak?','Larva lalat BSF, Bu. Doyan sampah!'],['Sampah dapur jangan dibakar?','Iya, Bu. Buat pakan maggot!']]},
  {a:'c-raka',b:'c-kkn2',r:4,l:[['Kak, ITERA itu di mana?','Di Lampung Selatan, Dik!'],['Kak, panel surya buat apa?','Nyalakan pompa kolam, Dik!'],['Aku mau kuliah di ITERA!','Wah, semangat belajar ya!']]},
  {a:'c-parman',b:'c-mhs',r:4,l:[['Spanduknya bagus, Mas.','Makasih, Pak! Mampir ke posko kami, ya.'],['Botol bekas dikemanakan?','Ke bank sampah, Pak. Ada nilainya!']]},
  {a:'kadir',b:'yusuf',r:3,l:[['Botolnya terkumpul, Suf?','Sudah dua karung, Pak!'],['Pengajian pakai rantang?','Iya, Pak. Styrofoam pensiun!'],['Abon lele Bu Siti enak.','Nanti saya titip satu, Pak!']]},
  {a:'rudi',b:'kopdes',r:4,l:[['Sayur hidroponik laku, Bu?','Laris, Pak! Segar terus.'],['Lele kolam KWT ada, Bu?','Ada, bungkus daun pisang.']]},
  {a:'yati',b:'kopdes',r:3.5,l:[['Isi ulang sabun ada, Bu?','Ada! Bawa botolnya, ya.'],['Saya bawa tas kain, Bu.','Mantap, tanpa kresek!']]},
  {a:'c-lala',b:'layang',r:5.5,l:[['Bim, ulur lagi benangnya!','Siap! Anginnya kencang.'],['Layanganku goyang terus!','Ekornya kurang panjang, La!'],['Nanti benangnya digulung, ya.','Iya, biar tak nyangkut di pohon.']]},
  {a:'c-tio',b:'c-lala',r:9,l:[['Ayo adu tinggi, La!','Punyaku lebih tinggi, Tio!'],['Kertasnya koran bekas, ya?','Iya, lemnya dari nasi!']]},
  {a:'bayu',b:'nova',r:5,l:[['Nov, tong pilahnya sudah kupasang.','Sip! Kucatat di logbook.'],['Rapat malam ini jam berapa?','Habis Isya, Bay!'],['Botol bekas posko kemana?','Ke bank sampah remaja masjid.']]},
  {a:'c-kknb',b:'aan',r:6,l:[['An, fotoin dari bawah, dong!','Senyum! Satu, dua, tiga!'],['Spanduknya sudah lurus, An?','Sudah! Masuk bingkai.']]},
  {a:'aan',b:'nova',r:6.5,l:[['Nov, lihat sini! Buat dokumentasi.','Aduh, lagi ngetik logbook, An!']]},
  {a:'sumi',b:'c-kkni',r:6,l:[['Daun kering dibuang ke mana?','Jadikan kompos, Mbah!'],['Sisa sayur Mbah antar ke maggot.','Mantap, Mbah! Maggot senang.']]}
];
/* Celetukan sendiri: kadang menggantikan panggilan minta bantuan, lebih sering setelah pemain mengobrol dengan warganya */
const SOLO={
  kolam:['Lelenya lahap hari ini!','Panen sebentar lagi!'],sensor:['Suhu air pas, 28 derajat.','Oksigen cukup, aman.'],
  hidro:['Kangkungnya subur tanpa tanah!','Air kolam jadi pupuk sayur.'],maggot:['Maggotnya lahap banget!','Sisa dapur jangan dibuang!'],
  surya:['Panas terik, aki penuh!','Panelnya mesti dilap lagi.'],dapur:['Abon lele hampir matang!','Nugget lele, siapa mau?'],
  lapak:['Lele segar, tanpa kresek!','Oyen, jangan nyolong lele!'],masjid:['Pakai galon isi ulang, ya.','Gelas dicuci, bukan dibuang.'],
  kopdes:['Isi ulang minyak ada!','Bawa botol sendiri, ya.'],balai:['Program desa jalan bersama.','Sampah desa makin berkurang.'],
  kkn:['Pilah sampah dari rumah, yuk!','Kenalan sama Aksara Peduli!'],raka:['Oyen! Sini, Oyen!','Aku mau jadi anak ITERA!'],
  dimas:['Botol bekas buat bank sampah!'],yati:['Tas kain lebih awet.'],ani:['Lele hari ini segar.'],rudi:['Sayur pagi ini segar.'],
  kadir:['Habis Isya rapat kolam.'],yusuf:['Botol plastik buat kas remaja.'],
  layang:['Tarik, tarik!','Anginnya kencang!','Layanganku paling tinggi!'],sumi:['Daun jangan dibakar, ya.','Komposnya hampir jadi.'],
  agung:['Cek catatan misimu, ya!','KM-ITERA turun ke desa!'],aan:['Senyum, ya! Satu, dua...','Cahayanya pas!','Poskonya masuk bingkai.'],nova:['Logbook hari ini beres!','Sinyalnya naik turun...'],bayu:['Hijau, kuning, merah. Gampang!','Tong pilah siap dipakai!'],dodo:['Sst, lagi mancing.','Umpannya dicuekin lagi...','Ayo, makan umpannya!']
};
/* Oyen, kucing kampung oranye: berkeliling di jalan setapak dekat titik awal, bisa dielus */
const CAT={name:'Oyen',role:'kucing kampung',path:[[-8,15.9],[-3,15.9],[2.5,15.9],[-3,15.9],[-8,15.9],[-7,11],[-7,6],[-1,5],[-7,6],[-7,11]]};
/* Misi foto dari Aan: lima sudut desa. x,z: tanda kamera tempat berdiri; at: titik yang dibidik kamera */
const FOTO=[
  {id:'kolam',name:'Kolam bioflok',x:-1.5,z:-2.6,at:[-1.5,.8,-14]},
  {id:'maggot',name:'Kandang maggot',x:-17.6,z:-5.4,at:[-21,.9,-10]},
  {id:'surya',name:'Panel surya',x:17.4,z:-2.2,at:[16,1.1,2]},
  {id:'masjid',name:'Masjid',x:-10.6,z:16.2,at:[-22,3,5]},
  {id:'layang',name:'Lapangan layangan',x:10.5,z:25.6,at:[13,2.8,34]}
];
FOTO.forEach((f,i)=>{f.i=i;f.foto=1});
const fotoDone=i=>(store.foto>>i)&1,fotoN=()=>FOTO.filter(f=>fotoDone(f.i)).length;
/* Hasil jepretan disimpan kecil (192x144 JPEG) di perangkat, supaya album tetap ada setelah halaman dibuka lagi */
const fotoImg=(()=>{try{return JSON.parse(localStorage.getItem('jts-foto')||'{}')}catch(e){return {}}})();
const fotoSave=()=>{try{localStorage.setItem('jts-foto',JSON.stringify(fotoImg))}catch(e){}};
/* Misi: Bang Agung, Menteri Sosial Masyarakat KM-ITERA, memberi arahan. Urutannya mengikuti siklus zero waste program:
   sowan ke Pak Kades, panen lele bersama Lek Dodo, pilah sampah jadi pakan maggot, air kolam ke hidroponik, listrik surya,
   olahan KWT, sampai lele terjual. Setelah itu Cecep, ketua KKN, meminta pemain membantu Aan memotret desa dan menyapa warga sebelum lapor ke Bang Agung.
   to: siapa yang dituju. ev: yang menyelesaikan misi (talk = selesai ngobrol, lele = panen lele, pilah = selesai memilah, jual = lele terjual,
   foto = lima sudut desa sudah dipotret). where: petunjuk tempat. k: penanda untuk obrolan misi yang sama orangnya. */
const QUEST=[
  {to:['agung'],ev:'talk',title:'Temui Bang Agung',where:'depan gubuk dekat titik awal'},
  {to:['balai'],ev:'talk',title:'Sowan ke Pak Kades',where:'kantor desa di ujung timur jalan, lewat SMP'},
  {to:['dodo'],ev:'lele',title:'Bantu Lek Dodo panen lele',where:'tepi kolam bioflok'},
  {to:['maggot'],ev:'pilah',title:'Bantu Mbak Rina pilah sampah',where:'kandang maggot'},
  {to:['sensor'],ev:'talk',title:'Cek air kolam dengan Mang Udin',where:'sensor IoT di kolam'},
  {to:['hidro'],ev:'talk',title:'Ikuti air kolam ke hidroponik',where:'rak di pojok timur kolam'},
  {to:['surya'],ev:'talk',title:'Tanya Pak Joko soal listrik',where:'panel surya'},
  {to:['dapur'],ev:'talk',title:'Mampir ke dapur KWT Bu Siti',where:'dapur KWT'},
  {to:['lapak','kopdes'],ev:'jual',title:'Jual lele tanpa plastik',where:'lapak desa atau Kopdes'},
  {to:['kkn'],ev:'talk',title:'Temui Cecep, ketua KKN',where:'sosialisasi KKN di seberang jalan'},
  {to:['aan'],ev:'talk',k:'aan1',title:'Bantu Aan, kadiv PDD KKN',where:'posko KKN, rumah biru di seberang masjid'},
  {to:[],ev:'foto',title:'Foto lima sudut desa',where:'tanda kamera di peta dan minimap'},
  {to:['aan'],ev:'talk',k:'aan2',title:'Serahkan foto ke Aan',where:'posko KKN di seberang masjid'},
  {to:['sumi'],ev:'talk',title:'Cek kompos Mbah Sumi',where:'halaman rumah di sebelah sosialisasi KKN'},
  {to:['masjid'],ev:'talk',title:'Ajak Pak Salim pilah sisa makanan',where:'masjid di seberang posko KKN'},
  {to:['agung'],ev:'talk',title:'Lapor ke Bang Agung',where:'depan gubuk dekat titik awal'}
];
let qNotes=[],qFlash=0,qShown=false;
const qOn=()=>store.quest<QUEST.length;
/* Misi jual butuh lele: kalau ember kosong, tujuan sementara pindah ke kolam */
function qCur(){const q=QUEST[store.quest];if(!q)return null;
  if(q.ev==='jual'&&store.lele<=0)return {to:['dodo','kolam'],ev:'jual',title:'Tangkap lele lagi di kolam',where:'kolam bioflok',sub:1};return q}
function qNote(head,txt,snd){qNotes.push({head,txt,snd,t:0})}
function qEvent(ev,id){
  const q=QUEST[store.quest];if(!q||q.ev!==ev||(ev==='talk'&&!q.to.includes(id)))return false;
  store.quest++;if(QUEST[store.quest]&&QUEST[store.quest].ev==='foto')store.foto=0;save();qFlash=1.2;
  qNotes=qNotes.filter(n=>n.t>0).slice(0,1);if(qNotes[0])qNotes[0].t=Math.max(qNotes[0].t,(qNotes[0].snd==='all'?5:3.2)-.4);
  qNote('Misi selesai',q.title,'done');
  const n=QUEST[store.quest];if(n)qNote('Misi baru',n.title,'new');else qNote('Semua misi selesai','Terima kasih sudah membantu desa!','all');
  live.textContent='Misi selesai: '+q.title+'.'+(n?' Misi baru: '+n.title+', di '+n.where+'.':' Semua misi selesai.');
  return true;
}
function qRestart(){store.quest=0;store.foto=0;save();qNotes=[];resume();qNote('Misi baru',QUEST[0].title,'new')}
function setPix(on){store.pixel=on;save();syncTog('pix',on);resize()}

function ov(html,full,cls){
  if(!html){ovEl.hidden=true;ovEl.innerHTML='';return}
  ovEl.hidden=false;ovEl.className='ov'+(full?' full':'')+(cls?' '+cls:'');ovEl.style.removeProperty('--k');ovEl.innerHTML=html;
}
const fmt=n=>n.toLocaleString('id-ID',{maximumFractionDigits:1});
const say=(t,s)=>{toast={t:s||2.6,txt:t}};
const focusScreen=()=>screen.focus({preventScroll:true});

/* Judul: pilih tokoh warga */
function titleOv(){ov(`<p>Pilih tokoh warga atau mahasiswa ITERA, lalu jelajahi area program dan ngobrol dengan warga di tiap pos.</p><div class="row pick" role="group" aria-label="Pilih tokoh"><button data-act="prev" aria-label="Tokoh sebelumnya">&lsaquo;</button><span id="pickName" aria-live="polite">${AVATARS[store.avatar].label}</span><button data-act="next" aria-label="Tokoh berikutnya">&rsaquo;</button></div><button data-act="jalan">Mulai jelajah</button>`,false,'title')}
function pickAvatar(i){i=(i+AVATARS.length)%AVATARS.length;store.avatar=i;save();if(W)W.setAvatar();if(L)L.setAvatar();const n=$('#pickName');if(n)n.textContent=AVATARS[i].label;sfx('step')}
function startWalk(){goFull();audioInit();setSong('jelajah');musicStart();rphase='jalan';ov(null);focusScreen();
  if(qOn()&&!qShown){qShown=true;qNote(store.quest?'Lanjutkan misi':'Misi baru',qCur().title,'new')}}
/* Layar penuh: Mulai jelajah membuka layar penuh. Bila browser atau bingkai menolak,
   panggung dibentangkan menutupi jendela dengan CSS. Layar game dijaga antara 5:4 dan 16:9.
   Di HP dan layar pendek, layar penuh dibuat ringkas: tanpa bingkai dan bilah bawah, dan layar game boleh selebar 2,4:1
   supaya ponsel 20:9 terisi penuh. Tombol Perkecil pindah ke menu jeda. */
const stageEl=document.querySelector('.stage'),fsb=$('#fsb'),barEl=stageEl.querySelector('.bar');
let fsOn=false,fsNative=false;
let fsCompact=false;
function fitFs(){
  if(!fsOn){screen.style.width=screen.style.height=barEl.style.width='';stageEl.classList.remove('fsc');fsCompact=false;return}
  fsCompact=touchOn||window.innerHeight<560;stageEl.classList.toggle('fsc',fsCompact);
  const cs=getComputedStyle(stageEl),px=parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight),py=parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom);
  const W=stageEl.clientWidth-px,H=stageEl.clientHeight-py-(fsCompact?0:barEl.offsetHeight+8),a=W/Math.max(1,H),amax=fsCompact?2.4:16/9;
  let w=W,h=H;if(a>amax)w=H*amax;else if(a<1.25)h=W/1.25;
  screen.style.width=Math.floor(w)+'px';screen.style.height=Math.floor(h)+'px';barEl.style.width=Math.floor(w)+'px';
}
function setFs(on){
  fsOn=on;stageEl.classList.toggle('fs',on);document.documentElement.classList.toggle('fsdoc',on);
  fsb.textContent=on?'Perkecil':'Layar penuh';fsb.setAttribute('aria-pressed',String(on));
  fitFs();requestAnimationFrame(()=>{fitFs();if(typeof fitRes==='function')fitRes()});
}
function goFull(){
  if(fsOn)return;setFs(true);
  const req=stageEl.requestFullscreen||stageEl.webkitRequestFullscreen;
  if(req&&!document.fullscreenElement)try{const r=req.call(stageEl);
    if(r&&r.then)r.then(()=>{fsNative=true;try{window.screen.orientation.lock('landscape').catch(()=>{})}catch(_){}}).catch(()=>{fsNative=false})}catch(_){}
}
function exitFull(){
  if(document.fullscreenElement||document.webkitFullscreenElement){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}
  fsNative=false;setFs(false);focusScreen();
}
['fullscreenchange','webkitfullscreenchange'].forEach(t=>document.addEventListener(t,()=>{if(!(document.fullscreenElement||document.webkitFullscreenElement)&&fsNative){fsNative=false;setFs(false)}else fitFs()}));
window.addEventListener('resize',fitFs);
fsb.addEventListener('click',()=>{if(fsOn)exitFull();else goFull()});

/* Percakapan dengan warga */
/* Percakapan misi: dipakai kalau warga ini sedang dituju misi. Bang Agung selalu menjelaskan misi yang sedang berjalan. */
function questLines(t){
  const q=qCur(),is=!!q&&q.to.includes(t.id);
  if(t.id==='agung'){
    if(store.quest===0)return [[0,'Halo! Aku Agung, Menteri Sosial Masyarakat KM-ITERA. Panggil saja Bang Agung.'],
      [0,'Hari ini kita bantu program Aksara Peduli. Sampah desa diputar jadi pakan, pakan jadi lele, lele jadi rezeki warga.'],
      [1,'Siap, Bang. Mulai dari mana?'],
      [0,'Sowan dulu ke Pak Kades di kantor desa, di ujung timur jalan lewat SMP. Minta izin dan arahan beliau. Nanti Cecep, ketua KKN, juga punya tugas untukmu.'],
      [0,'Misimu tercatat di pojok kiri atas. Tanda seru menunjukkan orang yang dituju, di layar dan di minimap.']];
    if(store.quest===QUEST.length-1)return [[0,'Sudah kembali! Bagaimana keliling desanya?'],
      [1,'Lele dipanen, sampah dipilah jadi pakan maggot, air kolam menyiram sayur, dan lelenya terjual.'],
      [1,'Aku juga bantu Aan, kadiv PDD KKN, memotret lima sudut desa buat publikasi Aksara Peduli.'],
      [1,'Mbah Sumi dan Pak Salim juga mau antar sisa makanan ke kandang maggot. Kata Cecep, tim KKN siap bantu.'],
      [0,'Itulah siklus zero waste Aksara Peduli. Sampah jadi pakan, pakan jadi lele, lele jadi rezeki warga.'],
      [0,'Terima kasih sudah membantu. Desa ini maju karena warga dan mahasiswa bergerak bersama.']];
    if(!q)return [[0,'Kerja bagus hari ini! Siklusnya terus berputar selama warga ikut memilah sampah.'],[0,'Mau mengulang misi? Pilih Ulang misi di menu jeda.']];
    return [[0,`Misi sekarang: ${q.title}. Tempatnya di ${q.where}.`],[0,'Ikuti tanda seru di atas kepala orangnya. Minimap juga menunjukkan arahnya.'],[1,'Siap, Bang!']];
  }
  if(t.id==='dodo'&&!is)return store.quest<2?[[0,'Sst, Lek lagi mancing. Pelan-pelan, nanti lelenya kabur.'],[0,'Umpannya pelet. Tapi lele kolam ini sudah kenyang makan maggot.'],[1,'Semoga dapat banyak, Lek.']]
    :[[0,'Makasih tadi sudah bantu panen. Sekarang Lek mancing buat santai saja.'],[0,'Kalau mau panen lagi, temui Bu Wati. Seroknya di sana.'],[1,'Siap, Lek.']];
  if(t.id==='aan'&&q&&q.ev==='foto'){const n=fotoN(),left=FOTO.filter(f=>!fotoDone(f.i)).map(f=>f.name.toLowerCase());
    return [[0,n?`Sudah ${n} foto, mantap! Tinggal ${left.join(', ')}.`:'Belum ada foto, ya? Kameranya sudah kamu pegang.'],[0,`Cari tanda kamera di tiap tempat, berdiri di situ, lalu tekan ${touchOn?'Aksi':'F'}. Peta juga menunjukkan tandanya.`]]}
  if(!is)return null;
  if(q.sub)return t.id==='dodo'?[[0,'Lelenya sudah habis? Kolamnya masih penuh. Ayo serok lagi.']]:null;
  switch(t.id){
    case 'balai':return [[0,'Selamat datang di Kantor Desa Tulung Singkip.'],[1,'Bang Agung meminta saya sowan dulu sebelum membantu program Aksara Peduli, Pak.'],
      [0,'Bagus. Desa sudah memberi lahan untuk kolam bioflok, kandang maggot, dan panel surya.'],
      [0,'Tolong temui Lek Dodo di kolam bioflok. Dari subuh dia mancing lele untuk dijual, tapi dapatnya sedikit.'],
      [0,'Bantu dia panen. Setelah itu ikuti putarannya: pakan maggot, air kolam, sampai lelenya terjual.']];
    case 'dodo':return [[0,'Eh, disuruh Pak Kades, ya? Lek mancing dari subuh, baru dapat satu ekor.'],[1,'Susah ya, Lek, mancing di kolam bioflok?'],
      [0,'Lelenya kenyang, umpannya dicuekin. Pakai serok saja, lebih cepat.'],[0,'Serok yang besar waktu naik ambil napas. Yang kecil biarkan tumbuh, ya.']];
    case 'maggot':return [[0,'Habis panen, ya? Pakan lelenya dari sini: maggot BSF yang makan sisa dapur.'],
      [0,'Tapi sampahnya harus dipilah dulu. Sisa makanan untuk maggot, botol dan kardus ke bank sampah, sachet ke residu.'],
      [1,'Siap, Mbak. Saya bantu pilah.'],[0,'Kalau bingung, baca mading di sebelah kandang. Ayo mulai!']];
    case 'sensor':return [[0,'Pakan sudah aman, sekarang airnya. Kotak putih ini mengukur pH, suhu, dan oksigen kolam.'],
      [0,'Air kolam lele penuh kotoran ikan. Kalau dibuang ke selokan, jadi limbah.'],[1,'Terus airnya dibawa ke mana, Mang?'],
      [0,'Dialirkan ke rak hidroponik Pak Haris di pojok timur kolam, dekat gubuk biru. Kotoran lele jadi pupuk sayur. Lihat sendiri ke sana.']];
    case 'hidro':return [[0,'Ini dia air dari kolam lele. Mengalir di pipa, akar sayur menyerap nutriennya.'],
      [0,'Airnya kembali ke kolam lebih bersih. Tidak ada yang terbuang.'],[1,'Pompanya pakai listrik apa, Pak?'],
      [0,'Listrik matahari! Tanya Pak Joko di panel surya, di sebelah selatan.']];
    case 'surya':return [[0,'Panel 550 Wp ini menyalakan aerator, alat pakan otomatis, dan pompa hidroponik.'],
      [0,'Listrik PLN di sini sering naik turun. Kalau aerator mati, lelenya bisa kekurangan oksigen.'],[1,'Jadi kolam tetap hidup walau listrik padam.'],
      [0,'Betul. Nah, lelenya sudah dipanen, kan? Mampir ke dapur KWT, Bu Siti mau lihat.']];
    case 'dapur':return [[0,'Lele segar dari kolam, ya? Ibu-ibu KWT mengolahnya jadi abon, nugget, dan keripik.'],
      [0,'Kepala dan tulangnya direbus jadi kaldu. Sisanya kembali ke maggot. Tidak ada yang dibuang.'],[1,'Benar-benar tanpa sisa, Bu.'],
      [0,'Lele yang segar jual saja di lapak Mas Andi atau di Kopdes. Ingat, bungkusnya tanpa plastik!']];
    case 'kkn':return [[0,'Halo! Aku Cecep, ketua KKN ITERA. Bang Agung sudah cerita, kamu keliling bantu program dari kolam sampai lapak.'],
      [0,'Tim KKN butuh bantuan. Aan, kadiv PDD kami, mau dokumentasi desa buat publikasi Aksara Peduli, tapi dia sendirian.'],[1,'Siap, Kak. Aan di mana?'],
      [0,'Di posko KKN, rumah biru berpilar merah di seberang masjid. Yang pegang kamera itu Aan. Bantu dia foto-foto desa, ya.'],
      [0,'Habis itu mampir ke Mbah Sumi di sebelah dan Pak Salim di masjid sebelah warung. Lalu lapor ke Bang Agung, bilang tim KKN siap bantu.']];
    case 'aan':return q.k==='aan2'?[[0,'Sudah lengkap lima? Coba lihat hasilnya!'],[1,'Ini, Kak. Kolam, kandang maggot, panel surya, masjid, sampai layangan.'],
        [0,'Keren! Buat publikasi Aksara Peduli, biar orang tahu desa ini mengolah sampahnya sendiri.'],
        [0,'Oh iya, Cecep titip pesan: mampir ke Mbah Sumi, rumahnya di sebelah sosialisasi. Komposnya mau ditunjukkan.']]
      :[[0,'Halo! Aku Aan, kadiv PDD KKN: publikasi, dekorasi, dan dokumentasi. Disuruh Cecep, ya?'],
        [0,'Aku lagi motret posko, padahal sudut desa yang perlu didokumentasikan banyak. Kameraku dua, pinjam satu, ya.'],[1,'Siap! Foto apa saja, Kak?'],
        [0,'Lima sudut: kolam bioflok, kandang maggot, panel surya, masjid, dan lapangan layangan. Ada tanda kamera di tiap tempat, di minimap, dan di peta.'],
        [0,`Berdiri di tanda kamera, tekan ${touchOn?'Aksi':'F'}, tunggu fokus, lalu jepret. Pastikan objeknya masuk bingkai!`]];
    case 'sumi':return [[0,'Eh, ada tamu lagi. Disuruh Nak Cecep, ya?'],[0,'Ini kompos daun Mbah. Sudah sebulan, baunya seperti tanah, tidak busuk.'],
      [1,'Mbah, sisa sayur dan nasi juga bisa diantar ke kandang maggot Mbak Rina. Jadi pakan lele.'],[0,'Oh, begitu. Besok Mbah titip ke cucu, sekalian dia main ke sana.']];
    case 'masjid':return [[1,'Assalamualaikum, Pak. Saya diutus Cecep dari tim KKN.'],[0,'Waalaikumsalam. Wah, soal sampah pengajian, ya?'],
      [1,'Iya, Pak. Sisa makanan pengajian bisa diantar ke kandang maggot Mbak Rina, jadi pakan lele.'],
      [0,'Bagus itu. Mulai Jumat ini sisa makanannya kami pisahkan, nanti remaja masjid yang mengantar.']];
  }
  return null;
}
function talkLines(t){
  const ql=questLines(t);if(ql)return ql;
  switch(t.id){
    case 'kolam':return [[0,'Eh, mampir juga. Ini kolam bioflok KWT, lebarnya tiga meter. Lelenya banyak yang siap panen.'],[0,'Dulu pakan ditabur kira-kira. Sekarang dijadwal alat, targetnya 1,2 kilo pakan untuk sekilo lele.'],[1,'Boleh saya bantu panen, Bu?'],[0,'Boleh. Serok yang besar saja waktu naik ambil napas. Yang kecil biarkan tumbuh.']].concat(store.pakan>=PAKAN?[[0,'Wah, kamu bawa pakan maggot. Lelenya jadi besar-besar.']]:[]);
    case 'maggot':return [[0,'Sampah dari dapur KWT dan warung baru datang. Bantu pilah, ya?'],[1,'Dipilah ke mana saja, Mbak?'],[0,'Sisa makanan buat maggot BSF. Botol, kaleng, dan kardus ke bank sampah. Sachet dan styrofoam ke residu.'],[0,'Sekitar dua minggu, maggotnya dipanen jadi pakan lele. Bekasnya jadi kompos.']];
    case 'lapak':return store.lele>0?[[0,'Pas sekali, ada pembeli menunggu lele segar.'],[0,'Ingat, lapak kita sedang belajar jualan tanpa kantong plastik.']]:[[0,'Lapak lagi sepi, lelenya habis.'],[1,'Lelenya dari mana, Mas?'],[0,'Dari kolam Bu Wati di belakang warung. Tangkap dulu, nanti bawa ke sini.']];
    case 'dapur':return [[0,'Ibu-ibu KWT sedang belajar membuat abon, nugget, dan keripik lele.'],[1,'Boleh ikut masak, Bu?'],[0,'Nanti, ya. Kukus, suwir, dan sangrai semua ikut irama. Dapurnya masih kami siapkan.']];
    case 'hidro':return [[0,'Sayur di pipa ini tumbuh tanpa tanah. Airnya dialirkan dari kolam lele, sudah membawa nutrien.'],[1,'Kalau airnya berhenti, Pak?'],[0,'Ya layu. Nanti kamu yang jaga keran dan tambah nutrisi kalau kurang. Raknya masih dirakit.']];
    case 'sensor':return [[0,'Kotak putih ini mengukur pH, suhu, dan oksigen air kolam.'],[0,'Kalau angkanya keluar batas, alarm berbunyi. Nanti kamu bantu memilih tindakannya.'],[1,'Siap, Mang!']];
    case 'surya':return [[0,'Panel 550 Wp ini menyalakan aerator, alat pakan otomatis, dan pompa hidroponik.'],[0,'Listrik PLN di sini sering naik turun, jadi kami pakai matahari.'],[0,'Kalau berdebu, listriknya turun. Nanti kamu bantu membersihkan panelnya. Kabelnya masih dicek.']];
    case 'balai':return [[0,'Selamat datang di Kantor Desa Tulung Singkip.'],[0,'Desa memberi izin dan lahan untuk kolam bioflok, kandang maggot, dan panel surya.'],[0,'Desa juga menghubungkan KWT dan Karang Taruna. Maggot dari pemuda jadi pakan lele ibu-ibu.'],[1,'Jadi semuanya saling menyambung ya, Pak.'],[0,'Betul. Hasilnya nanti kita rembukkan di balai ini bersama warga.']];
    case 'masjid':return [[0,'Masjid ini tempat warga berkumpul. Selain salat, ada pengajian dan rapat warga.'],[0,'Kami mulai mengurangi sampah. Air minum pakai galon isi ulang dan gelas yang dicuci, bukan air kemasan.'],[1,'Konsumsi pengajiannya bagaimana, Pak?'],[0,'Pakai rantang dan piring, bukan kotak styrofoam. Sisa makanannya dikirim ke kandang maggot Mbak Rina.']];
    case 'kopdes':return store.lele>0?[[0,'Selamat datang di Kopdes Merah Putih. Koperasi ini milik warga desa.'],[0,'Kamu bawa lele? Koperasi mau beli. Bungkusnya tetap tanpa plastik, ya.']]
      :[[0,'Selamat datang di Kopdes Merah Putih. Koperasi ini milik warga desa.'],[0,'Di sini ada isi ulang sabun dan minyak goreng. Bawa botol sendiri, sachetnya berkurang.'],[1,'Kalau mau jual lele ke sini, Bu?'],[0,'Boleh. Tangkap dulu di kolam bioflok bersama Bu Wati, lalu bawa ke sini.']];
    case 'kadir':return [[0,'Habis salat, warga biasa ngobrol dulu di halaman.'],[0,'Rapat soal kolam lele dan kandang maggot juga dibahas di sini.'],[1,'Ramai juga ya, Pak.']];
    case 'yusuf':return [[0,'Remaja masjid sedang mengumpulkan botol plastik untuk bank sampah.'],[1,'Hasilnya dipakai untuk apa, Mas?'],[0,'Untuk kas kegiatan. Sampahnya juga tidak dibakar.']];
    case 'rudi':return [[0,'Saya menunggu pikap sayur. Hasil hidroponik dijual lewat Kopdes.'],[1,'Jadi sayur desa sampai ke pembeli ya, Pak.']];
    case 'yati':return [[0,'Saya belanja di Kopdes pakai tas kain, jadi tidak perlu kresek.'],[1,'Wah, contoh yang bagus, Bu.']];
    case 'dimas':return [[0,'Kak, nanti sore ada mengaji di masjid.'],[1,'Iya, Dimas. Jangan lupa bawa botol minum sendiri.']];
    case 'kkn':return [[0,'Halo! Aku Cecep, ketua KKN ITERA. Hari ini kami sosialisasi program Aksara Peduli di pinggir jalan.'],[0,'Di area program ada kolam lele bioflok, kandang maggot, rak hidroponik, dan panel surya. Semuanya dikelola bersama warga.'],[1,'Warga bisa ikut dari mana, Kak?'],[0,'Datangi pos-pos di area program dan ngobrol dengan pengelolanya. Nanti diajak praktik langsung.'],[0,'Dari rumah juga bisa: pilah sampah, dan bawa wadah sendiri kalau belanja.']];
    case 'layang':return [[0,'Kak, lihat! Layanganku paling tinggi di lapangan.'],[0,'Bikin sendiri, lho. Rangkanya bambu sisa pagar kolam, kertasnya koran bekas, lemnya nasi.'],[1,'Keren! Benangnya nanti dibawa pulang, ya?'],[0,'Iya, Kak. Benang putus yang nyangkut di pohon bisa melilit burung. Jadi kami gulung lagi.'],[0,'Mainnya juga di lapangan, jauh dari jalan dan kabel listrik.']];
    case 'sumi':return [[0,'Eh, ada tamu. Mbah lagi nyapu daun kering.'],[0,'Dulu daunnya Mbah bakar. Asapnya bikin batuk, cucu Mbah jadi sesak.'],[0,'Sekarang daunnya masuk keranjang bambu itu, dicampur sisa sayur. Sebulan jadi kompos buat pot cabai.'],[1,'Hemat pupuk, udaranya juga bersih ya, Mbah.'],[0,'Betul. Anak KKN di sebelah yang ngajari.']];
    case 'aan':return store.quest>QUEST.findIndex(x=>x.k==='aan2')?[[0,'Makasih fotonya! Sudah kupakai buat publikasi Aksara Peduli.'],[0,'Kalau mau lihat lagi, albumnya ada di kameraku.'],[1,'Sama-sama, Kak.']]
      :[[0,'Halo! Aku Aan, kadiv PDD KKN ITERA. Kerjaanku publikasi, dekorasi, dan dokumentasi.'],[0,'Spanduk posko dan spanduk sosialisasi itu tim PDD yang bikin.'],[1,'Pantas rapi, Kak.'],[0,'Senyum, ya! Satu, dua, tiga... Nah, kamu masuk dokumentasi KKN.']];
    case 'nova':return [[0,'Selamat datang di posko KKN ITERA! Aku Nova, sekretaris.'],[0,'Tiap malam kami menulis logbook: kegiatan hari ini, warga yang ikut, dan sampah yang terpilah.'],[1,'Rajin juga, Kak.'],
      [0,'Laporannya dikirim ke kampus dalam bentuk file, jadi hemat kertas. Rapat tim di teras ini, habis Isya.']];
    case 'bayu':return [[0,'Halo! Aku Bayu, sie perlengkapan KKN.'],[0,'Tong ini buat posko: hijau sisa makanan, kuning botol dan kardus, merah residu.'],[1,'Sisa makanannya dibawa ke mana, Kak?'],
      [0,'Ke kandang maggot Mbak Rina, jadi pakan lele. Botol dan kardus ke bank sampah. Posko juga harus zero waste, dong!']];
    case 'raka':return [[0,'Kak, jajan di warung sekarang boleh bawa wadah sendiri, lho.'],[1,'Bagus, jadi bungkus plastiknya berkurang.']];
    default:return [[0,'Mau ke lapak? Lele segar paling enak dibungkus daun pisang.']];
  }
}
function talkAfter(t){
  if(t.id==='kolam')return ()=>enterGame('lele');
  if(t.id==='dodo'){const q=qCur();return q&&q.to.includes('dodo')?()=>enterGame('lele'):null}
  if(t.id==='maggot')return ()=>enterGame('pilah');
  if(t.id==='aan'){const q=qCur();return q&&q.k==='aan2'?showAlbum:store.quest>QUEST.findIndex(x=>x.k==='aan2')?showAlbum:null}
  if((t.id==='lapak'||t.id==='kopdes')&&store.lele>0)return openLapak;
  return null;
}
function talkTo(t){audioInit();t.talked=true;t.bub=null;talk={t,lines:talkLines(t),i:0,n:0,after:talkAfter(t)};rphase='bicara';ov(null);sfx('open');showLine()}
function showLine(){
  const [s,text]=talk.lines[talk.i];
  portrait(faceC,LOOK[s?AVATARS[store.avatar].look:talk.t.look]);
  whoEl.innerHTML=s?'Kamu':`${talk.t.name}<span>${talk.t.role}</span>`;
  talk.n=0;sayEl.textContent='';talkEl.hidden=false;talkEl.classList.remove('done');talkEl.classList.toggle('me',!!s);
  live.textContent=(s?'Kamu':talk.t.name)+': '+text;
}
function talkStep(){
  if(!talk)return;const text=talk.lines[talk.i][1];
  if(talk.n<text.length){talk.n=text.length;sayEl.textContent=text;talkEl.classList.add('done');return}
  if(++talk.i>=talk.lines.length)endTalk();else showLine();
}
function endTalk(){const after=talk&&talk.after,who=talk&&talk.t;talk=null;talkEl.hidden=true;rphase='jalan';focusScreen();if(who)qEvent('talk',who.id);if(after)after()}
talkEl.addEventListener('click',e=>{e.stopPropagation();if(e.target.closest('[data-act=lewati]'))endTalk();else talkStep()});
talkEl.addEventListener('pointerdown',e=>e.stopPropagation());

/* Lapak: jual lele, pilih kemasan tanpa plastik */
const shopLink=`<a class="alt" href="${SHOP}"${NEWTAB}>Buka Belanja</a>`;
function openLapak(){
  rphase='kartu';const n=store.lele;
  lapak={n,own:Math.random()<.5};
  ov(`<b>Buka Lapak</b><p>Pembeli membeli ${n} lele segar.${lapak.own?' Ia membawa ember sendiri.':''} Bungkus pakai apa?</p><div class="row">${lapak.own?'<button data-act="bungkus" data-v="ember">Ember pembeli</button>':''}<button data-act="bungkus" data-v="daun">Daun pisang</button><button data-act="bungkus" data-v="kresek">Kantong plastik</button></div>`,true);
}
function bungkus(v){
  if(!lapak)return;
  const {n,own}=lapak;lapak=null;
  const per=v==='ember'?2:v==='daun'?1:0,base=n*HARGA,bonus=n*per;
  store.koin+=base+bonus;store.lele=0;save();sfx(per?'coin':'small');
  const msg=v==='ember'?'Lele langsung masuk ember pembeli. Tidak ada kemasan yang dibuang.'
    :v==='daun'?(own?'Daun pisang bisa terurai, tapi pembeli sudah membawa ember. Pakai wadah yang ada lebih dulu.':'Daun pisang membungkus lele, lalu terurai jadi kompos setelah dipakai.')
    :'Kresek dipakai sebentar, lalu jadi sampah yang bertahan puluhan sampai ratusan tahun. Tawarkan daun pisang atau wadah pembeli.';
  const qj=qEvent('jual');
  ov(`<b>${per?'Terjual tanpa plastik':'Terjual'}</b><p>${msg}</p><p>+${base+bonus} koin${bonus?', termasuk bonus '+bonus:''}.</p>${qj?'<p>Kabar dari Bang Agung: Cecep, ketua KKN, menunggumu di sosialisasi seberang jalan.</p>':''}<div class="row"><button data-act="tutup">Lanjut jelajah</button>${shopLink}</div>`,true);
  live.textContent=`Terjual ${n} lele, ${base+bonus} koin.`+(qj?' Misi baru: temui Cecep, ketua KKN.':'');
}
function closeCard(){lapak=null;rphase='jalan';ov(null);focusScreen()}

/* Alur minigame: siap, main, jeda, selesai */
const INTRO={
  lele:()=>`<p>Serok lele besar saat muncul ke permukaan. Biarkan yang kecil tumbuh.${store.pakan>=PAKAN?' Pakan maggot cukup: lele besar lebih banyak.':''}</p>`,
  pilah:()=>'<b>Ke wadah mana?</b>'+pilahTable()
};
/* Infografis Pilah Sampah: tiap wadah dengan gambar dan contoh sampahnya. Gambar dibuat dari model 3D yang sama dengan di meja,
   dan daftar disusun dari ITEMS, jadi isinya selalu cocok dengan game */
const BIN_HINT=['sisa makanan','laku dijual','tak bisa didaur'];
function pilahTable(){
  let th={items:[],bins:[]};try{if(P&&P.thumbs)th=P.thumbs()}catch(e){}
  const img=u=>u?`<img src="${u}" alt="" width="64" height="64">`:'';
  return `<div class="pinfo">${BINS.map((b,i)=>`<div class="pcol"><div class="phead">${img(th.bins[i])}<strong>${b}</strong><small>${BIN_HINT[i]}</small></div>`+
    `<ul aria-label="Masuk ${b}">${ITEMS.map((it,j)=>it.b===i?`<li>${img(th.items[j])}<span>${it.n}</span></li>`:'').join('')}</ul></div>`).join('')}</div>`;
}
/* Kartu pembuka Pilah dan kartu foto dikecilkan bertahap sampai muat di layar yang pendek, misalnya ponsel mendatar */
function fitOv(){if(ovEl.hidden||!(ovEl.classList.contains('pilah')||ovEl.classList.contains('foto')))return;let k=1;ovEl.style.setProperty('--k',k);
  while(ovEl.scrollHeight>ovEl.clientHeight+1&&k>.45){k-=.05;ovEl.style.setProperty('--k',k.toFixed(2))}}
/* Mading desa: kamera mendekat ke papan, lalu posternya terbuka sebagai kertas tutorial Pilah Sampah */
let madT=0;
function openMading(){if(rphase!=='jalan'||!W)return;rphase='mading';madT=0;W.madingStart();ov(null);sfx('open');live.textContent='Membaca mading desa: cara memilah sampah.'}
function showMading(){
  ov(`<div class="paper"><b>Mading desa</b><p class="lead">Pilah sampah dari sumbernya. Coba langsung di kandang maggot bersama Mbak Rina.</p>${pilahTable()}`+
    `<p class="how"><strong>Cara main</strong> Ketuk lajur, atau panah kiri dan kanan lalu spasi. Salah wadah memunculkan kartu fakta singkat.</p></div>`+
    `<div class="row"><button data-act="tutup-mading">Tutup</button></div>`,true,'pilah mading');fitOv();focusScreen()}
function closeMading(){if(rphase!=='mading')return;rphase='jalan';ov(null);sfx('swish');focusScreen()}
/* Mode kamera misi Aan: kamera berpindah ke mata tokoh di tanda kamera, bingkai fokus mengecil, lalu jepret.
   Gambar diambil dari layar 3D tepat setelah digambar, jadi HUD dan tanda misi tidak ikut terfoto. */
let fotoS=null,fotoT=0,fotoShot=false,fotoFlash=0,snapReq=null;
function openFoto(s){if(rphase!=='jalan'||!W)return;audioInit();rphase='foto';fotoS=s;fotoT=0;fotoShot=false;
  ov('<button class="alt" data-act="foto-batal">Batal</button>',false,'skipi');sfx('open');
  live.textContent=`Mode kamera: ${s.name}. Tunggu fokus, lalu tekan ${touchOn?'layar':'F'} untuk memotret. ${touchOn?'Batal':'Esc'} untuk kembali.`}
function fotoCancel(){if(rphase!=='foto'||fotoShot)return;rphase='jalan';fotoS=null;ov(null);sfx('swish');focusScreen()}
function fotoSnap(){if(rphase!=='foto'||fotoShot||fotoT<.6)return;fotoShot=true;ov(null);sfx('jepret');
  snapReq=url=>{const s=fotoS;fotoImg[s.id]=url;fotoSave();store.foto|=1<<s.i;save();fotoFlash=1;if(fotoN()>=FOTO.length)qEvent('foto');setTimeout(()=>fotoCard(s,url),480)}}
const polFig=(f,url)=>`<figure class="pol">${url?`<img src="${url}" alt="Foto ${f.name.toLowerCase()}" width="192" height="144">`:'<span class="ph"></span>'}<figcaption>${f.name}</figcaption></figure>`;
function fotoCard(s,url){if(rphase!=='foto')return;rphase='kartu';fotoS=null;fotoShot=false;const n=fotoN(),all=n>=FOTO.length;
  ov(`<div class="polo">${polFig(s,url)}</div><div class="side"><b>Jepret!</b><p>${all?'Lima foto lengkap! Bawa kameranya kembali ke Aan.':`Foto ${n} dari ${FOTO.length} tersimpan di kamera Aan.`}</p><div class="row"><button data-act="tutup">Lanjut</button></div></div>`,true,'foto satu');fitOv();
  live.textContent=`Foto ${s.name} tersimpan, ${n} dari ${FOTO.length}.`+(all?' Bawa kameranya ke Aan.':'')}
function showAlbum(){rphase='kartu';sfx('coin');
  ov(`<b>Album dokumentasi KKN</b><div class="polo album">${FOTO.map(f=>polFig(f,fotoImg[f.id])).join('')}</div><p>Aan memakai foto-fotomu untuk publikasi Aksara Peduli.</p><div class="row"><button data-act="tutup">Lanjut jelajah</button></div>`,true,'foto');fitOv();
  live.textContent='Album dokumentasi KKN: lima foto sudut desa.'}
const BTN_GO='<div class="row"><button data-act="main">Mulai</button><button class="alt" data-act="kembali">Kembali</button></div>';
const BTN_END='<div class="row"><button data-act="main">Main lagi</button><button class="alt" data-act="kembali">Kembali jelajah</button></div>';
function enterGame(id){mode=id;gphase='ready';G().reset();setSong(id);ov(INTRO[id]()+BTN_GO,id==='pilah',id==='pilah'?'pilah':'');fitOv();focusScreen()}
function startGame(){
  audioInit();musicStart();setSong(mode);
  score=0;combo=0;timeLeft=ROUND;lastSec=99;gphase='play';ov(null);
  if(mode==='lele'){caught=0;smallC=0;const fed=store.pakan>=PAKAN;if(fed){store.pakan-=PAKAN;save()}L.setSmall(fed?1:4)}
  G().reset();sfx('start');focusScreen();
}
function endGame(){
  gphase='end';timeLeft=0;sfx('end');
  if(mode==='lele'){
    const nb=score>store.best;if(nb)store.best=score;store.lele+=caught;save();if(caught>0)qEvent('lele');
    ov(`<b>Panen selesai</b><ul><li>Lele konsumsi: ${caught} ekor, sekitar ${fmt(caught/KG)} kg</li><li>Lele kecil terserok: ${smallC}</li><li>Skor ${score}${nb?', rekor baru':', terbaik '+store.best}</li></ul>`+BTN_END,true);
    live.textContent=`Panen selesai. ${caught} lele konsumsi, skor ${score}.`;
  }else{
    const c=P.counts(),nb=score>store.bestPilah;if(nb)store.bestPilah=score;store.pakan+=c[0];store.koin+=c[1]*2;save();if(c[0]+c[1]+c[2]>0)qEvent('pilah');
    ov(`<b>Pilah selesai</b><ul><li>Ke maggot: ${c[0]}, jadi ${c[0]} pakan</li><li>Ke bank sampah: ${c[1]}, +${c[1]*2} koin</li><li>Salah wadah: ${c[3]}</li><li>Skor ${score}${nb?', rekor baru':', terbaik '+store.bestPilah}</li></ul><p>${P.tip()}</p>`+BTN_END,true);
    live.textContent=`Pilah selesai. ${c[0]+c[1]+c[2]} sampah di wadah yang tepat, skor ${score}.`;
  }
}
function backToWalk(){
  const was=mode,ended=gphase==='end';
  mode='jelajah';rphase='jalan';setSong('jelajah');ov(null);
  if(ended&&was==='lele'&&caught>0)say(`+${caught} lele masuk ember. Jual di lapak.`);
  if(ended&&was==='pilah'){const c=P.counts(),m=[c[0]?`+${c[0]} pakan maggot`:'',c[1]?`+${c[1]*2} koin`:''].filter(Boolean);if(m.length)say(m.join(', '))}
  focusScreen();
}
/* Keluar di tengah ronde: hasil yang sudah didapat tetap dibawa, skor tidak masuk rekor */
function quitGame(){
  if(mode==='jelajah')return;
  if(mode==='lele'){store.lele+=caught;if(caught>0)qEvent('lele')}else{const c=P.counts();store.pakan+=c[0];store.koin+=c[1]*2;if(c[0]+c[1]+c[2]>0)qEvent('pilah')}
  save();gphase='end';sfx('open');backToWalk();
}
function toTitle(){rphase='title';titleOv();focusScreen()}
/* Menu jeda: lanjut, peta atau keluar, dan pengaturan suara serta gambar */
const setRow=()=>`<div class="row set" role="group" aria-label="Pengaturan">${tgBtn('mus',store.music)}${tgBtn('sfx',store.sfx)}${tgBtn('pix',store.pixel)}</div>`;
function pause(){
  if(mode!=='jelajah'&&gphase==='play'){gphase='pause';ov(`<b>Jeda</b><p>Waktu ${Math.ceil(timeLeft)} detik, skor ${score}</p><div class="row"><button data-act="lanjut">Lanjut</button><button class="alt" data-act="keluar">Keluar</button></div>${setRow()}<p class="note">Keluar: hasil yang sudah didapat tetap dibawa, skor tidak masuk rekor.</p>`,true)}
  else if(mode==='jelajah'&&rphase==='jalan'){rphase='jeda';ov(`<b>Jeda</b><div class="row"><button data-act="lanjut">Lanjut</button><button class="alt" data-act="peta">Peta</button><button class="alt" data-act="menu">Ganti tokoh</button>${qOn()?'':'<button class="alt" data-act="ulang-misi">Ulang misi</button>'}${fsOn?'<button class="alt" data-act="perkecil">Perkecil</button>':''}<button class="alt" data-act="keluar-game">Keluar</button></div>${setRow()}`,true)}
}
/* Peta besar: tombol M, ketuk minimap, atau dari menu jeda */
function openMap(){
  if(mode!=='jelajah'||!W||(rphase!=='jalan'&&rphase!=='jeda'))return;rphase='peta';sfx('open');
  const li=p=>`<li${p.mg?' class="lmg"':''}><i>${POSTS.indexOf(p)+1}</i><span><strong>${p.name}</strong> ${p.info}</span></li>`;
  ov(`<div class="mapw"><canvas id="bigmap" role="img" aria-label="Peta Desa Tulung Singkip: jalan, selokan, bangunan, dan tempat bernomor sesuai keterangan"></canvas></div><div class="leg"><div class="lt"><b>Peta desa</b><button data-act="tutup-peta">Tutup</button></div>${qOn()?`<p class="lh">Misi ${store.quest+1} dari ${QUEST.length}</p><ol><li class="lmg lq"><i>!</i><span><strong>${qCur().title}</strong> ${qCur().where}</span></li></ol>`:''}<p class="lh">Minigame dan zero waste</p><ol>${POSTS.filter(p=>p.mg).map(li).join('')}</ol><p class="lh">Tempat lain</p><ol>${POSTS.filter(p=>!p.mg).map(li).join('')}</ol><ul class="keys"><li><i class="k-me"></i>Kamu</li><li><i class="k-road"></i>Jalan</li><li><i class="k-rabat"></i>Jalan rabat</li><li><i class="k-ditch"></i>Selokan</li><li><i class="k-fence"></i>Pagar bambu</li></ul><p class="hint">Ketuk peta, tekan M, atau Esc untuk menutup.</p></div>`,true,'peta');mapShape();
  requestAnimationFrame(drawBigMap);
}
function mapShape(){const r=screen.getBoundingClientRect();ovEl.classList.toggle('tall',r.height>r.width*.75)}
function closeMap(){if(rphase!=='peta')return;rphase='jalan';ov(null);focusScreen()}
/* Intro: lacak lokasi dari luar angkasa sampai desa */
function startIntro(){goFull();audioInit();introSeen=true;rphase='intro';intro={t:0,k:-1};ov('<button class="alt" data-act="lewati-intro">Lewati</button>',false,'skipi');
  live.textContent='Melacak lokasi: Indonesia, Pulau Sumatera, Provinsi Lampung, Kecamatan Blambangan Pagar, Desa Tulung Singkip.';focusScreen()}
function endIntro(){if(rphase!=='intro')return;intro=null;sfx('open');toTitle()}
/* Keluar dari game: layar penuh ditutup, suara berhenti, lalu ada jalan ke situs Aksara Peduli ITERA */
function exitGame(){
  if(rphase!=='jeda')return;rphase='keluar';exitFull();if(A.ac)A.ac.suspend().catch(()=>{});
  ov(`<b>Sampai jumpa</b><p>Lele, pakan, koin, dan tokohmu tetap tersimpan di browser ini.</p><div class="row">${siteLink(ONSITE?'Ke beranda Aksara Peduli':'Ke situs Aksara Peduli ITERA')}<button data-act="main-lagi">Main lagi</button></div>`,true,'bye');
  live.textContent='Game ditutup. Pilih tautan ke situs Aksara Peduli atau Main lagi.';
}
function playAgain(){if(rphase!=='keluar')return;goFull();audioInit();rphase='jalan';ov(null);focusScreen()}
function resume(){
  audioInit();
  if(mode!=='jelajah'&&gphase==='pause'){gphase='play';ov(null)}
  else if(mode==='jelajah'&&rphase==='jeda'){rphase='jalan';ov(null)}
  focusScreen();
}
ovEl.addEventListener('click',e=>{if(e.target.id==='bigmap'){e.stopPropagation();closeMap();return}
  const b=e.target.closest('button');if(!b)return;e.stopPropagation();
  if(b.dataset.tg){toggle(b.dataset.tg);return}
  const a=b.dataset.act;
  if(a==='buka'){if(introSeen)toTitle();else startIntro()}else if(a==='lewati-intro')endIntro();else if(a==='peta')openMap();else if(a==='tutup-peta')closeMap();else if(a==='tutup-mading')closeMading();else if(a==='foto-batal')fotoCancel();
  else if(a==='jalan')startWalk();else if(a==='prev')pickAvatar(store.avatar-1);else if(a==='next')pickAvatar(store.avatar+1);else if(a==='main')startGame();else if(a==='kembali')backToWalk();else if(a==='lanjut')resume();else if(a==='keluar')quitGame();else if(a==='keluar-game')exitGame();else if(a==='main-lagi')playAgain();else if(a==='menu')toTitle();else if(a==='tutup')closeCard();else if(a==='bungkus')bungkus(b.dataset.v);else if(a==='ulang-misi')qRestart();else if(a==='perkecil'){exitFull();resume()}});
ovEl.addEventListener('pointerdown',e=>e.stopPropagation());

for(const id of ['#mus','#sfxb','#pix'])$(id).addEventListener('click',e=>toggle(e.currentTarget.dataset.tg));
function pressA(){
  if(mode!=='jelajah'){if(gphase==='play')G().a();else if(gphase==='pause')resume();else startGame();return}
  if(rphase==='title')startWalk();else if(rphase==='jalan'){const t=W&&W.near();if(t){if(t.cat)W.pet();else if(t.mading)openMading();else if(t.foto)openFoto(t);else talkTo(t)}}else if(rphase==='mading')closeMading();else if(rphase==='foto')fotoSnap();else if(rphase==='bicara')talkStep();else if(rphase==='kartu'){if(!lapak)closeCard()}else if(rphase==='jeda')resume();else if(rphase==='peta')closeMap();else if(rphase==='intro')endIntro();
}
$('#bA').addEventListener('click',e=>{e.stopPropagation();pressA()});
const pbEl=$('#pb');pbEl.addEventListener('click',e=>{e.stopPropagation();pause()});pbEl.addEventListener('pointerdown',e=>e.stopPropagation());
const bJ=$('#bJ');bJ.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(W)W.jump()});
bJ.addEventListener('click',e=>{e.stopPropagation();if(e.detail===0&&W)W.jump()});

/* Tombol, stik sentuh, dan kamera bebas */
const K={u:0,d:0,l:0,r:0,q:0,e:0};
let inView=true,touchOn=matchMedia('(pointer:coarse)').matches;
const setTouch=on=>{touchOn=on;screen.classList.toggle('tc',on);if(fsOn)fitFs()};setTouch(touchOn);
window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!touchOn)setTouch(true)},true);
const KEYS={ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',KeyQ:'q',KeyE:'e'};
const active=()=>(mode!=='jelajah'&&gphase==='play')||(mode==='jelajah'&&rphase==='jalan');
window.addEventListener('keydown',e=>{
  if(!inView)return;
  if(rphase==='peta'&&/^(KeyM|Escape|KeyP)$/.test(e.code)){closeMap();e.preventDefault();return}
  if(rphase==='intro'&&/^(Space|Enter|Escape)$/.test(e.code)){endIntro();e.preventDefault();return}
  if(rphase==='mading'&&/^(Space|Enter|Escape|KeyF|KeyP)$/.test(e.code)){closeMading();e.preventDefault();return}
  if(rphase==='foto'){if(/^(Space|Enter|KeyF)$/.test(e.code)){fotoSnap();e.preventDefault()}else if(/^(Escape|KeyP)$/.test(e.code)){fotoCancel();e.preventDefault()}return}
  if(e.target.closest&&e.target.closest('button,a,input,select'))return;
  if(mode==='jelajah'&&rphase==='jalan'&&e.code==='KeyM'){openMap();e.preventDefault();return}
  if(mode==='jelajah'&&rphase==='title'&&/^(ArrowLeft|ArrowRight|KeyA|KeyD)$/.test(e.code)){pickAvatar(store.avatar+(/Left|KeyA/.test(e.code)?-1:1));e.preventDefault();return}
  if(mode==='jelajah'&&rphase==='bicara'){if(e.code==='Space'||e.code==='Enter'||e.code==='KeyF'){talkStep();e.preventDefault()}else if(e.code==='Escape'){endTalk();e.preventDefault()}return}
  if(active()&&KEYS[e.code]){K[KEYS[e.code]]=1;e.preventDefault();return}
  if(mode==='jelajah'&&rphase==='jalan'){if(e.code==='Space'){if(!e.repeat&&W)W.jump();e.preventDefault();return}if(e.code==='KeyF'||e.code==='Enter'){pressA();e.preventDefault();return}}
  if(mode==='jelajah'&&rphase==='jalan'&&/^(Equal|Minus|NumpadAdd|NumpadSubtract)$/.test(e.code)){camS.dist=clamp(camS.dist*(/Minus|Subtract/.test(e.code)?1.12:.89),6,24);e.preventDefault();return}
  if(e.code==='Space'||e.code==='Enter'){if(active()||(mode==='jelajah'&&rphase==='kartu'&&!lapak)||(mode!=='jelajah'&&gphase==='ready')){pressA();e.preventDefault()}}
  else if(e.code==='KeyP'||e.code==='Escape'){if(mode==='jelajah'&&rphase==='kartu')closeCard();else if(active())pause();else resume();e.preventDefault()}
});
window.addEventListener('keyup',e=>{if(KEYS[e.code])K[KEYS[e.code]]=0});

const joy={on:false,x:0,y:0,id:null},stick=$('#stick'),knob=stick.querySelector('i');
function moveJoy(e){const b=stick.getBoundingClientRect(),r=b.width/2;let x=(e.clientX-b.left-r)/r,y=(e.clientY-b.top-r)/r;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}
  joy.x=x;joy.y=y;knob.style.transform=`translate(${Math.round(x*r*.55)}px,${Math.round(y*r*.55)}px)`;
  K.l=x<-.45?1:0;K.r=x>.45?1:0;K.u=y<-.45?1:0;K.d=y>.45?1:0}
stick.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();joy.id=e.pointerId;try{stick.setPointerCapture(e.pointerId)}catch(_){}joy.on=true;moveJoy(e)});
stick.addEventListener('pointermove',e=>{if(e.pointerId===joy.id)moveJoy(e)});
const offJoy=e=>{if(e.pointerId!==joy.id)return;joy.on=false;joy.x=joy.y=0;joy.id=null;knob.style.transform='';K.l=K.r=K.u=K.d=0};
['pointerup','pointercancel'].forEach(t=>stick.addEventListener(t,offJoy));
$('#touch').addEventListener('pointerdown',e=>e.stopPropagation());

const ptrs=new Map();let pinch0=0;
screen.addEventListener('pointerdown',e=>{
  focusScreen();
  if(mode!=='jelajah'){if(gphase==='play'&&G()){e.preventDefault();G().tap(e)}return}
  if(rphase==='foto'){e.preventDefault();fotoSnap();return}
  if(rphase!=='jalan')return;
  {const b=screen.getBoundingClientRect(),m=mmGeo(),x=(e.clientX-b.left)/b.width*HW,y=(e.clientY-b.top)/b.height*HH;if(Math.hypot(x-m.cx,y-m.cy)<m.r+6){e.preventDefault();openMap();return}}
  e.preventDefault();ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,moved:false});
  try{screen.setPointerCapture(e.pointerId)}catch(_){}
  if(ptrs.size===2){const [a,b]=[...ptrs.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y)}
});
screen.addEventListener('pointermove',e=>{
  if(mode==='lele'&&gphase==='play'&&L&&e.pointerType==='mouse'){L.aim(e);return}
  const p=ptrs.get(e.pointerId);if(!p)return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(Math.hypot(p.x-p.x0,p.y-p.y0)>7)p.moved=true;
  if(ptrs.size===1&&p.moved){const bw=screen.clientWidth||600;camS.yaw-=dx/bw*5;camS.pitch=clamp(camS.pitch+dy/bw*3.2,.22,1.35)}
  else if(ptrs.size===2){const [a,b]=[...ptrs.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch0&&d)camS.dist=clamp(camS.dist*pinch0/d,6,24);pinch0=d;for(const q of ptrs.values())q.moved=true}
});
const endPtr=e=>{const p=ptrs.get(e.pointerId);if(!p)return;ptrs.delete(e.pointerId);pinch0=0;
  if(!p.moved&&e.type==='pointerup'&&mode==='jelajah'&&rphase==='jalan'&&W)W.tap(e)};
screen.addEventListener('pointerup',endPtr);screen.addEventListener('pointercancel',endPtr);
screen.addEventListener('wheel',e=>{if(mode!=='jelajah'||rphase!=='jalan'||document.activeElement!==screen)return;e.preventDefault();camS.dist=clamp(camS.dist*(e.deltaY>0?1.1:.9),6,24)},{passive:false});

const hotState=()=>({best:store.best,bestPilah:store.bestPilah,music:store.music,sfx:store.sfx,pixel:store.pixel,lele:store.lele,koin:store.koin,pakan:store.pakan,avatar:store.avatar,quest:store.quest,foto:store.foto,yaw:camS.yaw,pitch:camS.pitch,dist:camS.dist,px:W?W.pos().x:null,pz:W?W.pos().z:null});

/* Gambar: render kecil lalu dithering 4x4 */
let post,pscene,pcam,T3;
function makeRenderer(){
  T3=THREE;
  R=new T3.WebGLRenderer({canvas:glc,antialias:false,powerPreference:'high-performance'});
  R.setPixelRatio(1);R.shadowMap.enabled=true;R.shadowMap.type=T3.BasicShadowMap;
  post=new T3.WebGLRenderTarget(LW,LH,{minFilter:T3.NearestFilter,magFilter:T3.NearestFilter});
  /* Dither halus: 12 tingkat warna dan pola Bayer setengah kekuatan, supaya bidang datar tetap bersih */
  const pmat=new T3.ShaderMaterial({uniforms:{tex:{value:post.texture},lv:{value:12}},depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'uniform sampler2D tex;uniform float lv;varying vec2 vUv;float b2(vec2 a){a=floor(a);return fract(dot(a,vec2(.5,a.y*.75)));}float b4(vec2 a){return b2(.5*a)*.25+b2(a);}void main(){vec3 c=texture2D(tex,vUv).rgb;float d=(b4(gl_FragCoord.xy)-.47)*.5;c=floor(c*lv+d+.5)/lv;gl_FragColor=vec4(clamp(c,0.,1.),1.);}'});
  pscene=new T3.Scene();pscene.add(new T3.Mesh(new T3.PlaneGeometry(2,2),pmat));pcam=new T3.OrthographicCamera(-1,1,1,-1,0,1);
}
function resize(){if(!R)return;if(store.pixel)R.setSize(LW,LH,false);else{const b=glc.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,2);R.setSize(Math.max(LW,Math.round(b.width*d)),Math.max(LH,Math.round(b.height*d)),false)}}
/* Potongan 4:3 dari tengah layar 3D, dikecilkan ke 192x144 */
function grabShot(){const c=document.createElement('canvas');c.width=192;c.height=144;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  const sw=glc.width,sh=glc.height,cw=Math.min(sw,sh*4/3),ch=cw*3/4;g.drawImage(glc,(sw-cw)/2,(sh-ch)/2,cw,ch,0,0,192,144);
  try{return c.toDataURL('image/jpeg',.82)}catch(e){return ''}}
function draw3d(sc,cam){if(store.pixel){R.setRenderTarget(post);R.render(sc,cam);R.setRenderTarget(null);R.render(pscene,pcam)}else{R.setRenderTarget(null);R.render(sc,cam)}}
function kit(seed0){
  const MC={};let seed=seed0;
  const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
  const mat=(c,o)=>{const k=c+'|'+(o?JSON.stringify(o):'');return MC[k]||(MC[k]=new T3.MeshPhongMaterial(Object.assign({color:c,flatShading:true,shininess:0,specular:0},o||{})))};
  const mesh=(geo,c,x,y,z,o)=>{const m=new T3.Mesh(geo,mat(c,o));m.position.set(x||0,y||0,z||0);m.castShadow=true;m.receiveShadow=true;return m};
  const box=(a,b,c)=>new T3.BoxGeometry(a,b,c);
  return {rnd,mat,mesh,box};
}
/* Warga desa: tubuh chibi dari kotak, dengan caping, peci, topi, helm, atau jilbab */
const LOOK={
  pemuda:{skin:0xc98e62,shirt:0x8a2f2a,pants:0x2b3a52,hair:0x1b1a17,head:'topi',hat:0x2f6b3a},
  pemudi:{skin:0xd3a07a,shirt:0xe8dfc9,pants:0x5a4a6a,hair:0x1b1a17,head:'hijab',hijab:0x6f8f4e,skirt:1},
  petani:{skin:0xb57a50,shirt:0x7d6a4a,pants:0x2b2e33,hair:0x2a2622,head:'caping',hat:0xd8b56a,kumis:1},
  ibu:{skin:0xc98e62,shirt:0x7a3b4a,pants:0x7a3b4a,hair:0x1b1a17,head:'hijab',hijab:0x2f4f6a,skirt:1,apron:0xe8e4da},
  wati:{skin:0xc08a5e,shirt:0x3f6e8a,pants:0x3f6e8a,hair:0x1b1a17,head:'hijab',hijab:0x8a2f2a,skirt:1,apron:0xd9cfb8,shoe:0x2f3a2a},
  udin:{skin:0xc08a5e,shirt:0xc96a2e,pants:0x2b2e33,hair:0x1b1a17,head:'short'},
  haris:{skin:0xb57a50,shirt:0x5a7a6a,pants:0x3a3328,hair:0x2a2622,head:'caping',hat:0xd8b56a},
  rina:{skin:0xd3a07a,shirt:0x4f7a3a,pants:0x3a3328,hair:0x1b1a17,head:'hijab',hijab:0xb9875a,skirt:1,apron:0x3a4a3a},
  joko:{skin:0xc08a5e,shirt:0x2f4f6a,pants:0x2b2e33,hair:0x1b1a17,head:'helm',hat:0xe0b84a},
  siti:{skin:0xc98e62,shirt:0xd9c7a0,pants:0x6a4a3a,hair:0x1b1a17,head:'hijab',hijab:0x8a3b5a,skirt:1,apron:0xf1efe6},
  andi:{skin:0xc08a5e,shirt:0x3a6b4a,pants:0x2b3a52,hair:0x1b1a17,head:'short'},
  raka:{skin:0xc98e62,shirt:0xf1efe6,pants:0xa83a32,hair:0x1b1a17,head:'short',scale:.78},
  ani:{skin:0xc98e62,shirt:0xc9a77a,pants:0x4a5a3a,hair:0x1b1a17,head:'hijab',hijab:0x5a7a4a,skirt:1,basket:1},
  darto:{skin:0xb57a50,shirt:0xb5a47a,pants:0x5a5040,hair:0x2a2622,head:'peci',hat:0x1b1a17,kumis:1},
  parman:{skin:0xc08a5e,shirt:0x7d8a6a,pants:0x3a3328,hair:0x2a2622,head:'topi',hat:0x5a5040,kumis:1},
  /* Bang Agung: jas almamater ITERA. Lek Dodo: caping, kaus pudar, kumis */
  agung:{skin:0xc08a5e,shirt:0x1d201e,inner:0xf1efe6,badge:0xd8b56a,pants:0x2b2e33,hair:0x1b1a17,head:'short'},
  dodo:{skin:0xa86f48,shirt:0x7a8a7d,pants:0x3a3328,hair:0x4a4540,head:'caping',hat:0xc9a45a,kumis:1},
  salim:{skin:0xb57a50,shirt:0xf1efe6,pants:0x3f5a4a,hair:0x2a2622,head:'peci',hat:0x1b1a17,kumis:1},
  rahma:{skin:0xc98e62,shirt:0xb3352a,pants:0x3a3328,hair:0x1b1a17,head:'hijab',hijab:0xf1efe6,skirt:1},
  kadir:{skin:0xb57a50,shirt:0x6a7d5a,pants:0x4a3f5a,hair:0x2a2622,head:'peci',hat:0x1b1a17},
  yusuf:{skin:0xc08a5e,shirt:0xe8e4da,pants:0x2b2e33,hair:0x1b1a17,head:'peci',hat:0xf1efe6},
  rudi:{skin:0xb57a50,shirt:0x8a6a45,pants:0x2b2e33,hair:0x2a2622,head:'topi',hat:0x8a3b2a},
  yati:{skin:0xc98e62,shirt:0xd9b48a,pants:0x5a4a3a,hair:0x1b1a17,head:'hijab',hijab:0x7a4a6a,skirt:1,basket:1},
  dimas:{skin:0xc98e62,shirt:0xf1efe6,pants:0x2f5a3a,hair:0x1b1a17,head:'peci',hat:0x1b1a17,scale:.78},
  /* mahasiswa ITERA: jas almamater hitam, kemeja putih, logo emas di dada */
  mhs:{skin:0xc98e62,shirt:0x1d201e,inner:0xf1efe6,badge:0xd8b56a,pants:0x2b2e33,hair:0x1b1a17,head:'short'},
  mhsj:{skin:0xd3a07a,shirt:0x1d201e,inner:0xf1efe6,badge:0xd8b56a,pants:0x3a3f4a,hair:0x1b1a17,head:'hijab',hijab:0x9a5a6a,skirt:1},
  mhsi:{skin:0xd3a07a,shirt:0x1d201e,inner:0xf1efe6,badge:0xd8b56a,pants:0x2b2e33,hair:0x3a2a1f,head:'long',skirt:1},
  /* mahasiswa KKN ITERA: rompi KKN coklat berlogo di dada, kartu nama, kaus atau kemeja lengan panjang di dalamnya */
  kkn:{skin:0xc08a5e,shirt:0x2b2e33,vest:0x8a5a36,kkn:1,pants:0x8a8068,hair:0x1b1a17,head:'short'},
  kkn2:{skin:0xc98e62,shirt:0x7a2f3a,vest:0x8a5a36,kkn:1,pants:0x2b2e33,hair:0x1b1a17,head:'topi',hat:0x2b2e33},
  kkn3:{skin:0xb57a50,shirt:0x4a4f4c,vest:0x8a5a36,kkn:1,pants:0x8a8068,hair:0x1b1a17,head:'short'},
  kknj:{skin:0xd3a07a,shirt:0x3a3f4a,vest:0x8a5a36,kkn:1,pants:0x2b2e33,hair:0x1b1a17,head:'hijab',hijab:0xe8dfc9,skirt:1},
  kknj2:{skin:0xc98e62,shirt:0x2b2e33,vest:0x8a5a36,kkn:1,pants:0x3a3328,hair:0x1b1a17,head:'hijab',hijab:0x1d201e,skirt:1},
  kkni:{skin:0xd3a07a,shirt:0x8a96a0,vest:0x8a5a36,kkn:1,pants:0x2b2e33,hair:0x2a1f17,head:'long'},
  /* Cecep, ketua KKN ITERA: rompi KKN, kacamata, poni ke depan */
  cecep:{skin:0xc98e62,shirt:0xe8e4da,vest:0x8a5a36,kkn:1,pants:0x2b2e33,hair:0x1b1a17,head:'short',glasses:1,poni:1},
  /* Aan, kadiv PDD KKN: rompi KKN, topi, kamera bertali di leher */
  aan:{skin:0xc08a5e,shirt:0x3a4a3f,vest:0x8a5a36,kkn:1,pants:0x2b2e33,hair:0x1b1a17,head:'topi',hat:0x1d201e,camera:1},
  /* tim KKN di posko: Nova (sekretaris, tanpa kerudung, rambut diikat ke belakang dengan jedai), Bayu (sie perlengkapan), dan mahasiswi KKN di balkon */
  nova:{skin:0xd3a07a,shirt:0x2f4f4a,vest:0x8a5a36,kkn:1,pants:0x2b2e33,hair:0x1b1a17,head:'jedai',clip:0xd9a5b0},
  bayu:{skin:0xb57a50,shirt:0xe8e4da,vest:0x8a5a36,kkn:1,pants:0x3a3328,hair:0x1b1a17,head:'topi',hat:0xb3352a},
  kknb:{skin:0xc98e62,shirt:0x5a3a4a,vest:0x8a5a36,kkn:1,pants:0x2b2e33,hair:0x1b1a17,head:'hijab',hijab:0xB9DB8F,skirt:1},
  mhsj2:{skin:0xc98e62,shirt:0x1d201e,inner:0xf1efe6,badge:0xd8b56a,pants:0x2b2e33,hair:0x1b1a17,head:'hijab',hijab:0x2f5a3a,skirt:1},
  ojek1:{skin:0xc08a5e,shirt:0x2f4f6a,pants:0x2b2e33,hair:0x1b1a17,head:'helm',hat:0xb3352a},
  ojek2:{skin:0xc98e62,shirt:0x6f8f4e,pants:0x3a3328,hair:0x1b1a17,head:'helm',hat:0xe8e4da},
  ojek3:{skin:0xb57a50,shirt:0x7d6a4a,pants:0x2b2e33,hair:0x2a2622,head:'helm',hat:0x2f6b3a},
  /* anak desa main layangan di lapangan, kaus main sepulang sekolah */
  bimo:{skin:0xc08a5e,shirt:0xd9873a,pants:0x2b3a52,hair:0x1b1a17,head:'short',scale:.78},
  lala:{skin:0xd3a07a,shirt:0x7a3b4a,pants:0x3a3f4a,hair:0x1b1a17,head:'hijab',hijab:0xe8a0a0,skirt:1,scale:.76},
  tio:{skin:0xb57a50,shirt:0x2f6b3a,pants:0x3a3328,hair:0x1b1a17,head:'topi',hat:0xb3352a,scale:.8},
  sumi:{skin:0xb57a50,shirt:0x6a4a5a,pants:0x5a4636,hair:0x9a958a,head:'hijab',hijab:0xd9cfb8,skirt:1,shoe:0x3a3328},
  /* anak SD bersepeda pulang sekolah: seragam putih merah, topi merah atau kerudung putih */
  sd1:{skin:0xc98e62,shirt:0xf1efe6,pants:0xa83a32,hair:0x1b1a17,head:'topi',hat:0xa83a32,scale:.76},
  sd2:{skin:0xd3a07a,shirt:0xf1efe6,pants:0xa83a32,hair:0x1b1a17,head:'hijab',hijab:0xf1efe6,scale:.74},
  sd3:{skin:0xb57a50,shirt:0xf1efe6,pants:0xa83a32,hair:0x1b1a17,head:'short',scale:.76},
  sd4:{skin:0xc08a5e,shirt:0xf1efe6,pants:0xa83a32,hair:0x2a1f17,head:'long',scale:.74},
  sd5:{skin:0xc98e62,shirt:0xf1efe6,pants:0xa83a32,hair:0x1b1a17,head:'topi',hat:0xf1efe6,scale:.78},
  sd6:{skin:0xd3a07a,shirt:0xf1efe6,pants:0xa83a32,hair:0x1b1a17,head:'hijab',hijab:0xf1efe6,scale:.76}
};
const AVATARS=[{label:'Pemuda',look:'pemuda'},{label:'Pemudi',look:'pemudi'},{label:'Bapak tani',look:'petani'},{label:'Ibu KWT',look:'ibu'},{label:'Mahasiswa ITERA',look:'mhs'},{label:'Mahasiswi ITERA',look:'mhsj'},{label:'Mahasiswi ITERA',look:'mhsi'}];
function makePerson(mesh,box,o){
  const kid=new T3.Group(),sk=o.skin,sh=o.shirt,pa=o.pants;
  const leg=x=>{const g=new T3.Group();g.position.set(x,.42,0);g.add(mesh(box(.17,.42,.2).translate(0,-.21,0),pa));g.add(mesh(box(.18,.08,.26).translate(0,-.38,.03),o.shoe||0x3a3328));kid.add(g);return g};
  const legL=leg(-.1),legR=leg(.1);
  kid.add(mesh(box(.46,.5,.3),sh,0,.67,0));
  if(o.skirt)kid.add(mesh(new T3.CylinderGeometry(.22,.32,.44,6),pa,0,.3,0));
  if(o.vest){kid.add(mesh(box(.15,.5,.33),o.vest,-.17,.67,0));kid.add(mesh(box(.15,.5,.33),o.vest,.17,.67,0));kid.add(mesh(box(.48,.5,.05),o.vest,0,.67,-.15))}
  if(o.kkn){kid.add(mesh(box(.1,.07,.02),0xe8a33a,.17,.82,.17));kid.add(mesh(box(.12,.09,.02),0x6e4528,-.17,.54,.17));kid.add(mesh(box(.12,.09,.02),0x6e4528,.17,.54,.17));
    kid.add(mesh(box(.02,.26,.02),0x1E5B3A,-.045,.8,.158));kid.add(mesh(box(.02,.26,.02),0x1E5B3A,.045,.8,.158));kid.add(mesh(box(.11,.13,.02),0xf1efe6,0,.62,.165))}
  if(o.apron)kid.add(mesh(box(.36,.56,.04),o.apron,0,.58,.17));
  if(o.inner)kid.add(mesh(box(.12,.44,.03),o.inner,0,.7,.152));
  if(o.badge)kid.add(mesh(box(.08,.08,.02),o.badge,.13,.8,.16));
  kid.add(mesh(box(.5,.46,.46),sk,0,1.17,0));
  kid.add(mesh(box(.06,.1,.02),0x0e1411,-.11,1.18,.235));kid.add(mesh(box(.06,.1,.02),0x0e1411,.11,1.18,.235));
  if(o.kumis)kid.add(mesh(box(.22,.04,.02),o.hair,0,1.07,.235));
  /* kacamata: lensa terang dengan pupil di depannya, bingkai gelap, gagang ke telinga */
  if(o.glasses){const gc=0x141414;for(const s of [-1,1]){const cx=s*.11;kid.add(mesh(box(.15,.12,.01),0xcfe0dc,cx,1.18,.247));kid.add(mesh(box(.05,.07,.01),0x0e1411,cx,1.18,.253));
    kid.add(mesh(box(.18,.03,.02),gc,cx,1.255,.25));kid.add(mesh(box(.18,.03,.02),gc,cx,1.105,.25));kid.add(mesh(box(.03,.18,.02),gc,cx-.075,1.18,.25));kid.add(mesh(box(.03,.18,.02),gc,cx+.075,1.18,.25));
    kid.add(mesh(box(.02,.03,.3),gc,s*.255,1.23,.1))}kid.add(mesh(box(.06,.03,.02),gc,0,1.21,.25))}
  /* poni ke depan: jambul menutup dahi dengan ujung bergerigi di atas kacamata */
  if(o.poni){kid.add(mesh(box(.54,.1,.08),o.hair,0,1.34,.215));for(const [x,w] of [[-.17,.13],[-.02,.1],[.14,.12]])kid.add(mesh(box(w,.06,.06),o.hair,x,1.29,.23))}
  if(o.head==='hijab'){const c=o.hijab;
    kid.add(mesh(box(.58,.14,.54),c,0,1.44,-.01));kid.add(mesh(box(.08,.5,.52),c,-.29,1.18,-.01));kid.add(mesh(box(.08,.5,.52),c,.29,1.18,-.01));
    kid.add(mesh(box(.58,.52,.08),c,0,1.18,-.25));kid.add(mesh(box(.6,.16,.5),c,0,.9,0))}
  else{
    kid.add(mesh(box(.54,.15,.5),o.hair,0,1.42,0));kid.add(mesh(box(.54,.3,.12),o.hair,0,1.27,-.2));
    if(o.head==='caping')kid.add(mesh(new T3.ConeGeometry(.46,.24,8),o.hat,0,1.6,0));
    else if(o.head==='peci')kid.add(mesh(box(.46,.16,.42),o.hat,0,1.56,0));
    else if(o.head==='topi'){kid.add(mesh(box(.54,.14,.5),o.hat,0,1.53,0));kid.add(mesh(box(.44,.04,.24),o.hat,0,1.47,.33))}
    else if(o.head==='helm'){kid.add(mesh(new T3.SphereGeometry(.31,6,3,0,Math.PI*2,0,Math.PI/2),o.hat,0,1.42,0));kid.add(mesh(box(.62,.03,.58),o.hat,0,1.43,.03))}
    /* jedai: rambut dipelintir ke atas di belakang kepala dan dijepit, ujungnya mencuat di atas jepitan; anak rambut di depan telinga dan poni samping */
    else if(o.head==='jedai'){kid.add(mesh(box(.28,.3,.16),o.hair,0,1.34,-.32));kid.add(mesh(box(.22,.14,.12),o.hair,0,1.56,-.33));
      kid.add(mesh(box(.38,.12,.12),o.clip,0,1.47,-.41));for(const x of [-.14,-.05,.05,.14])kid.add(mesh(box(.05,.16,.05),o.clip,x,1.37,-.45));
      for(const x of [-.27,.27])kid.add(mesh(box(.05,.3,.08),o.hair,x,1.17,.15));kid.add(mesh(box(.34,.09,.06),o.hair,-.1,1.33,.22))}
    else if(o.head==='long'){kid.add(mesh(box(.56,.7,.12),o.hair,0,1.08,-.2));kid.add(mesh(box(.08,.62,.3),o.hair,-.28,1.08,-.02));kid.add(mesh(box(.08,.62,.3),o.hair,.28,1.08,-.02));kid.add(mesh(box(.5,.09,.06),o.hair,0,1.34,.22))}
  }
  const arm=s=>{const g=new T3.Group();g.position.set(.3*s,.9,0);g.add(mesh(box(.13,.42,.15).translate(0,-.2,0),sh));g.add(mesh(box(.11,.1,.13).translate(0,-.46,0),sk));kid.add(g);return g};
  const armL=arm(-1),armR=arm(1);
  if(o.basket){armR.add(mesh(new T3.CylinderGeometry(.2,.15,.18,6),0xb08a5a,0,-.56,.06));armR.add(mesh(box(.3,.08,.2),0x5fa046,0,-.45,.06))}
  if(o.scale)kid.scale.setScalar(o.scale);
  return {kid,legL,legR,armL,armR};
}
/* Potret piksel 16x16 untuk kotak percakapan */
function portrait(c,o){
  const g=c.getContext('2d'),hex=n=>'#'+n.toString(16).padStart(6,'0'),r=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
  g.clearRect(0,0,16,16);r(0,0,16,16,'#1E5B3A');
  r(2,12,12,4,hex(o.shirt));if(o.apron)r(6,13,4,3,hex(o.apron));if(o.inner)r(7,12,2,4,hex(o.inner));if(o.vest){r(2,12,4,4,hex(o.vest));r(10,12,4,4,hex(o.vest));r(11,13,2,1,'#e8a33a');r(7,13,2,2,'#f1efe6')}if(o.badge)r(10,13,1,1,hex(o.badge));
  if(o.camera){r(5,12,6,4,'#1d201e');r(7,13,2,2,'#7d9a96');r(9,12,1,1,'#b3352a')}
  r(6,11,4,1,hex(o.skin));r(4,4,8,7,hex(o.skin));
  r(6,7,1,1,'#0E1411');r(9,7,1,1,'#0E1411');
  if(o.kumis){r(6,9,4,1,hex(o.hair));r(7,10,2,1,'#8a4a3a')}else r(7,9,2,1,'#8a4a3a');
  if(o.glasses){r(5,6,3,3,'#0E1411');r(8,6,3,3,'#0E1411');r(6,7,1,1,'#cfe0dc');r(9,7,1,1,'#cfe0dc')}
  if(o.head==='hijab'){const h=hex(o.hijab);r(4,2,8,3,h);r(3,3,2,9,h);r(11,3,2,9,h);r(3,11,10,2,h)}
  else{const h=hex(o.hair);r(4,3,8,2,h);r(4,5,1,2,h);r(11,5,1,2,h);if(o.poni){r(4,5,8,1,h);r(5,6,1,1,h);r(9,6,1,1,h)}
    const t=o.hat!=null?hex(o.hat):null;
    if(o.head==='caping'){r(6,0,4,1,t);r(4,1,8,1,t);r(2,2,12,1,t)}
    else if(o.head==='peci')r(4,1,8,3,t);
    else if(o.head==='topi'){r(4,1,8,3,t);r(10,3,5,1,t)}
    else if(o.head==='helm'){r(5,0,6,1,t);r(4,1,8,2,t);r(3,3,10,1,t)}
    else if(o.head==='jedai'){r(4,5,4,1,h);r(4,7,1,3,h);r(11,7,1,3,h);r(11,1,3,3,h);r(12,0,2,1,h);r(11,2,4,1,hex(o.clip));r(14,3,1,1,hex(o.clip))}
    else if(o.head==='long'){r(3,4,1,9,h);r(12,4,1,9,h);r(2,8,1,5,h);r(13,8,1,5,h);r(4,4,3,1,h)}}
}

/* Dunia jelajah: denah sementara area program */
/* Logo ITERA dan Bina Desa, 48 px, untuk spanduk */
const LOGO={itera:'data:image/png;base64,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',bina:'data:image/png;base64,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'};
/* Kolam bioflok seperti di lokasi: dinding jaring besi hitam dengan tali putih zig-zag, atau terpal bermotif bata oranye.
   Bibirnya terpal biru yang dilipat keluar, sisi dalamnya terpal biru, alasnya cincin beton. Dipakai di desa dan di minigame lele */
const PONDTEX={};
function pondTex(k){
  if(PONDTEX[k])return PONDTEX[k];
  const c=document.createElement('canvas');c.width=32;c.height=16;const g=c.getContext('2d');
  if(k==='bata'){g.fillStyle='#e4d5c2';g.fillRect(0,0,32,16);
    for(let y=0;y<4;y++)for(let x=0;x<8;x++){g.fillStyle=(x*5+y*3)%7?'#c65b3b':'#a84a30';g.fillRect(x*4+1,y*4,3,3)}}
  else{g.fillStyle='#262b2f';g.fillRect(0,0,32,16);g.fillStyle='#41484d';
    for(let x=0;x<32;x+=4)g.fillRect(x,0,1,16);for(let y=2;y<16;y+=4)g.fillRect(0,y,32,1);
    g.fillStyle='#e8e4da';for(let x=0;x<32;x++)g.fillRect(x,4+Math.round(Math.abs((x+8)%16-8)*5/8),1,1)}
  const t=new T3.CanvasTexture(c);t.magFilter=T3.NearestFilter;t.minFilter=T3.NearestFilter;t.wrapS=t.wrapT=T3.RepeatWrapping;
  return PONDTEX[k]=t;
}
function pondBody(mesh,r,h,k){
  const g=new T3.Group(),n=16,t=pondTex(k).clone();t.needsUpdate=true;t.repeat.set(Math.round(r*5.6),k==='bata'?2:1);
  const w=new T3.Mesh(new T3.CylinderGeometry(r,r,h,n,1,true),new T3.MeshPhongMaterial({map:t,flatShading:true,shininess:0,specular:0}));
  w.position.y=h/2;w.castShadow=w.receiveShadow=true;g.add(w);
  g.add(mesh(new T3.CylinderGeometry(r-.02,r-.02,h,n,1,true),0x2f69a8,0,h/2,0,{side:T3.BackSide}));
  g.add(mesh(new T3.CylinderGeometry(r+.04,r+.04,.26,n,1,true),0x2a5fb0,0,h-.13,0));
  const rim=mesh(new T3.TorusGeometry(r+.01,.05,4,n),0x2a5fb0,0,h,0);rim.rotation.x=Math.PI/2;g.add(rim);
  g.add(mesh(new T3.CylinderGeometry(r+.2,r+.24,.12,n),0xb8b4a8,0,.06,0));
  return g;
}
function buildWorld(){
  const {rnd,mat,mesh,box}=kit(29);
  const scene=new T3.Scene(),SKY=0xd3e4c4;scene.background=new T3.Color(SKY);scene.fog=new T3.Fog(SKY,30,66);
  const cam=new T3.PerspectiveCamera(42,LW/LH,.5,90);
  scene.add(new T3.HemisphereLight(0xf4f1dc,0x4a5a2a,.72));
  const sun=new T3.DirectionalLight(0xfff0d0,.9);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
  Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:1,far:80});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.002;sun.shadow.normalBias=.04;
  scene.add(sun);scene.add(sun.target);
  const solids=[];
  const C=(x,z,r)=>solids.push({c:1,x,z,r});
  /* Selokan di kedua tepi jalan. Utara: z 17,87 sampai 18,93. Selatan: z 26,47 sampai 27,53, celahnya ditutup jembatan kecil
     (plat beton selebar halaman di depan posko KKN), lapangan desa, rumah Mbah Sumi, sosialisasi KKN, rumah warga, dan jalan rabat ke lapangan bola */
  const DITCH=[[-100,-19.4],[-14.6,-5.4],[-.6,28.6],[33.4,39.6],[44.4,49.4],[54.6,75.6],[80.4,88.6],[93.4,170]],CURB=[17.87,18.93];
  const DITCH_S=[[-100,-29.8],[-18.2,9.6],[14.4,27.1],[31.9,37.5],[43.5,53.1],[57.9,64.6],[69.4,170]],CURB_S=[26.47,27.53];
  const ditchX=x=>DITCH.some(([a,b])=>x>a&&x<b),ditchSX=x=>DITCH_S.some(([a,b])=>x>a&&x<b),
    ditchAt=(x,z)=>(z>17.93&&z<18.87&&ditchX(x))||(z>26.53&&z<27.47&&ditchSX(x));
  const B=(x0,z0,x1,z1)=>solids.push({c:0,x0:Math.min(x0,x1),z0:Math.min(z0,z1),x1:Math.max(x0,x1),z1:Math.max(z0,z1)});
  const add=(m)=>{scene.add(m);return m};
  /* Denah untuk minimap: [x, z, lebar, dalam, warna] */
  const MAP=[],mr=(x0,z0,x1,z1,c)=>MAP.push([Math.min(x0,x1),Math.min(z0,z1),Math.abs(x1-x0),Math.abs(z1-z0),c]);
  const occ=[],oc=m=>{occ.push(m);return m};
  mr(-16,-26.6,10,-18.6,'#7fa850');mr(-16,-18.1,-9.6,-3.5,'#7fa850');mr(-100,20,170,26,'#5d5f5c');mr(50,-10,54,17.7,'#a9a69c');mr(-16,12,18,18.4,'#a58660');mr(-4.6,-1,-1.4,18,'#9a7b55');mr(-9,-18,10,-1,'#8d6f4c');
  mr(-10.2,.8,-5.3,8.5,'#93b85a');mr(-7.4,8.5,-5.3,15.6,'#93b85a');mr(-25,-14.5,-17,-5.5,'#957552');mr(3,9,19,14,'#dedad0');mr(23,4.5,31,9.5,'#dedad0');mr(22.8,9.5,31.2,13.8,'#a58660');mr(29.8,13.8,32.2,17.7,'#a58660');mr(-2,10.5,1.5,13.5,'#8a6a45');
  const flat=(w,d,c,x,z,y)=>{const m=mesh(box(w,.02,d),c,x,y||.01,z);m.castShadow=false;return add(m)};
  const O=new T3.Object3D(),CO=new T3.Color();
  function inst(geo,color,list,shadow){
    const m=new T3.InstancedMesh(geo,mat(color),list.length);
    list.forEach((t,i)=>{O.position.set(t[0],t[1],t[2]);O.rotation.set(t[3]||0,t[4]||0,t[5]||0);const s=t[6]||1;O.scale.set(s,t[7]||s,t[8]||s);O.updateMatrix();m.setMatrixAt(i,O.matrix);if(t[9]!=null)m.setColorAt(i,CO.set(t[9]))});
    if(m.instanceColor)m.instanceColor.needsUpdate=true;m.castShadow=shadow!==false;m.receiveShadow=true;return add(m);
  }
  const tex=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));const t=new T3.CanvasTexture(c);t.magFilter=T3.NearestFilter;t.minFilter=T3.NearestFilter;t.wrapS=t.wrapT=T3.RepeatWrapping;return t};

  /* Tanah, jalan, selokan */
  /* Bukit di luar area main. Area timur sampai kantor desa (x 30 sampai 104) dan jalur jalan tetap datar.
     Tinggi bukit dari hash posisi; rnd() tetap dipanggil seperti dulu supaya letak pohon tidak bergeser.
     Lapangan desa di seberang jalan (x -14 sampai 32, sampai z 40), halaman posko KKN di seberang masjid, dan SMP di seberang Kopdes juga datar. */
  const hash=(x,z)=>{const s=Math.sin(x*12.9898+z*78.233)*43758.5453;return s-Math.floor(s)};
  const elev=(x,z)=>z>16&&z<30?0:Math.min(Math.max(Math.abs(x)-38,Math.abs(z)-30,0),Math.max(30-x,x-104,-18-z,z-36,0),Math.max(-14-x,x-32,26-z,z-40,0),Math.max(-33-x,x+15,26-z,z-41,0),Math.max(45-x,x-66,26-z,z-42,0));
  const hill=(x,z)=>{const e=elev(x,z);return e>0?(hash(x,z)*.8+.2)*Math.min(4,e*.35):0};
  const gg=new T3.PlaneGeometry(150,120,30,24);gg.rotateX(-Math.PI/2);
  {const p=gg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(z>16&&z<30?0:Math.max(Math.abs(x)-38,Math.abs(z)-30,0))rnd();p.setY(i,hill(x,z))}gg.computeVertexNormals()}
  const ground=mesh(gg,0x5c8a3c);ground.castShadow=false;add(ground);
  const ge=new T3.PlaneGeometry(100,120,20,24);ge.rotateX(-Math.PI/2);ge.translate(125,0,0);
  {const p=ge.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,hill(p.getX(i),p.getZ(i)));ge.computeVertexNormals()}
  const groundE=mesh(ge,0x5c8a3c);groundE.castShadow=false;add(groundE);
  flat(3.2,19,0x9a7b55,-3,8.5,.012);
  flat(34,6.4,0xa58660,1,15.2,.015);
  flat(20,18,0x8d6f4c,.5,-9.5,.012);
  flat(8,9,0x957552,-21,-10,.012);
  /* Jalan desa memanjang ke timur sampai kantor desa, simpang, dan gapura */
  flat(270,6,0x5d5f5c,35,23,.03);
  flat(270,.15,0xd8d4c8,35,20.2,.035);flat(270,.15,0xd8d4c8,35,25.8,.035);
  inst(box(1.6,.02,.15),0xe8e4da,Array.from({length:45},(_,i)=>[-99+i*6,.04,23]),false);
  flat(270,1.1,0xb59a74,35,19.5,.02);flat(270,.5,0xb59a74,35,26.22,.02);
  /* Selokan berair di tepi jalan: bisa diseberangi, pemain melompati bibir selokan dan berjalan pelan di air */
  for(const [segs,[c0,c1]] of [[DITCH,CURB],[DITCH_S,CURB_S]])for(const [x0,x1] of segs){const len=x1-x0,cx=(x0+x1)/2,cz=(c0+c1)/2;
    add(mesh(box(len,.04,.9),0x2f362c,cx,.03,cz)).castShadow=false;
    add(mesh(box(len,.02,.9),0x3f6d72,cx,.13,cz,{transparent:true,opacity:.84,depthWrite:false})).castShadow=false;
    add(mesh(box(len,.25,.16),0x9a9a90,cx,.12,c0));add(mesh(box(len,.25,.16),0x9a9a90,cx,.12,c1));mr(x0,c0+.08,x1,c1-.08,'#3b5f73')}
  const ripples=[];let rip=0;
  for(let i=0;i<8;i++){const m=new T3.Mesh(new T3.RingGeometry(.12,.17,18),new T3.MeshBasicMaterial({color:0xe4efe9,transparent:true,opacity:0,depthWrite:false}));
    m.rotation.x=-Math.PI/2;m.visible=false;add(m);ripples.push({m,t:0})}
  const ripple=(x,z)=>{const r=ripples[rip++%ripples.length];r.t=.8;r.m.position.set(x,.15,z);r.m.scale.setScalar(1);r.m.visible=true};
  for(const x of [-17,-3,31,42,52,78,91]){add(mesh(box(4.8,.14,1.6),0xb8b4a8,x,.07,18.4));mr(x-2.4,17.7,x+2.4,19.1,'#b8b4a8')}
  for(const x of [-19.6,-14.4,-5.6,-.4,28.6,33.4,39.4,44.6,49.4,54.6,75.4,80.6,88.4,93.6]){add(mesh(box(.5,.62,1.3),0xe8e4da,x,.31,18.4));add(mesh(box(.52,.18,1.32),0xb3352a,x,.66,18.4));B(x-.25,17.75,x+.25,19.05)}
  /* jembatan kecil dan patok di selokan selatan */
  for(const [x,w] of [[-24,11.6],[12,4.8],[29.5,4.8],[40.5,6],[55.5,4.8],[67,4.8]]){add(mesh(box(w,.14,1.6),0xb8b4a8,x,.07,27));mr(x-w/2,26.3,x+w/2,27.7,'#b8b4a8')}
  for(const x of [-30,-18,9.4,14.6,26.9,32.1,37.3,43.7,52.9,58.1,64.4,69.6]){add(mesh(box(.5,.62,1.3),0xe8e4da,x,.31,27));add(mesh(box(.52,.18,1.32),0xb3352a,x,.66,27));B(x-.25,26.35,x+.25,27.65)}
  /* Jalan rabat beton ke utara: rumah warga di barat, Kopdes di timur */
  flat(4,27.7,0xa9a69c,52,3.85,.03);flat(4,1.3,0xa9a69c,52,19.4,.03);

  /* Warung di tepi jalan dan gubuk yang dilingkari */
  oc(add(mesh(box(16,3,5),0xdedad0,11,1.5,11.5)));
  const roof=add(mesh(box(17,.22,7),0x8a3b2a,11,3.3,11.8));roof.rotation.x=.12;
  [[0xc8372d,4.2],[0x2d5fa8,6.6],[0xe8e4da,9],[0x2d5fa8,11.4],[0xc8372d,13.8],[0x2d5fa8,16.2]].forEach(([c,x])=>add(mesh(box(2.1,.7,.05),c,x,2.45,14.05)));
  for(let i=0;i<4;i++)add(mesh(box(2.6,1.9,.05),0x4d524e,5+i*3.6,.95,14.04));
  for(let i=0;i<5;i++)add(mesh(box(.2,3,.2),0xc9c4b8,3.3+i*3.85,1.5,14.6));
  B(3,9,19,14.8);
  add(mesh(box(7.5,1.1,.2),0xe2ded4,23.3,.55,14.5));add(mesh(box(.35,1.4,.35),0xb3352a,19.6,.7,14.5));add(mesh(box(.35,1.4,.35),0xe2ded4,27,.7,14.5));B(19.4,14.3,27.2,14.7);
  add(mesh(box(3.5,2.1,3),0x8a6a45,-.25,1.05,12));
  const hr=add(mesh(box(4.3,.12,3.9),0x7d4a33,-.25,2.25,12.2));hr.rotation.x=.1;
  add(mesh(box(1.6,.45,.7),0x9c7a4f,-.6,.23,14.2));B(-2,10.5,1.5,13.6);
  {const g=new T3.Group();g.position.set(-4.9,0,13.4);g.rotation.y=.4;
   g.add(mesh(box(.3,.5,1.3),0x1f2a3a,0,.55,0));g.add(mesh(box(.32,.18,.6),0x111111,0,.86,-.2));
   for(const z of [-.55,.6]){const w=mesh(new T3.TorusGeometry(.26,.08,4,8),0x1a1a1a,0,.3,z);w.rotation.y=Math.PI/2;g.add(w)}
   add(g);C(-4.9,13.4,.7)}

  /* Rumah dan dapur KWT: di timur warung, menghadap jalan desa; tempat lamanya di barat warung kini dipakai masjid */
  oc(add(mesh(box(8,2.6,5),0xe6dccb,27,1.3,7)));
  add(mesh(box(1,1.8,.06),0x5a3d27,27,.9,9.52));add(mesh(box(1.2,.8,.06),0x37403c,24.4,1.5,9.52));add(mesh(box(1.2,.8,.06),0x37403c,29.6,1.5,9.52));
  add(mesh(box(.5,1.4,.5),0x8f8a80,29.4,4,6.1));B(23,4.5,31,9.6);
  flat(8.4,4.2,0xa58660,27,11.7,.015);flat(2.4,4.1,0xa58660,31,15.75,.015);

  /* Pagar bambu di utara, barat, dan timur kolam, paranet di atasnya. Sisi selatan yang menghadap warung terbuka, hanya tiang paranet */
  const bamboo=tex(16,4,g=>{for(let x=0;x<16;x++){g.fillStyle=x%4===3?'#a58a52':x%2?'#c8ad72':'#d4ba80';g.fillRect(x,0,1,4)}});
  const fence=(x0,z0,x1,z1)=>{const len=Math.hypot(x1-x0,z1-z0),t=bamboo.clone();t.needsUpdate=true;t.repeat.set(len*1.5,1);
    const m=new T3.Mesh(box(len,1.8,.1),new T3.MeshPhongMaterial({map:t,flatShading:true,shininess:0,specular:0}));
    m.position.set((x0+x1)/2,.9,(z0+z1)/2);m.rotation.y=-Math.atan2(z1-z0,x1-x0);m.castShadow=m.receiveShadow=true;add(m);oc(m);B(x0-.15,z0-.15,x1+.15,z1+.15);mr(x0-.25,z0-.25,x1+.25,z1+.25,'#cdb27a')};
  fence(-9,-18,10,-18);fence(-9,-18,-9,-1);fence(10,-18,10,-1);
  const poles=[];for(const x of [-9,-1.5,6,10])for(const z of [-18,-10,-1])poles.push([x,1.9,z]);
  inst(new T3.CylinderGeometry(.07,.07,3.8,5),0x7d837f,poles);
  const netMat=new T3.MeshBasicMaterial({color:0x1b211e,transparent:true,opacity:.45,depthWrite:false,side:T3.DoubleSide});
  const net=new T3.Mesh(new T3.PlaneGeometry(19,17),netMat);net.rotation.x=-Math.PI/2;net.position.set(.5,3.8,-9.5);add(net);
  /* Spanduk Aksara Peduli: logo ITERA di kiri, Bina Desa di kanan, langsung di atas kain biru tanpa kotak putih */
  const bannerC=document.createElement('canvas');bannerC.width=128;bannerC.height=32;
  const banner=new T3.CanvasTexture(bannerC);banner.magFilter=T3.NearestFilter;
  const logoIm={};
  const drawBanner=()=>{const g=bannerC.getContext('2d');g.fillStyle='#2a4fa0';g.fillRect(0,0,128,32);
    g.imageSmoothingEnabled=true;
    if(logoIm.itera)g.drawImage(logoIm.itera,3,2,28,28);if(logoIm.bina)g.drawImage(logoIm.bina,97,2,28,28);
    g.fillStyle='#F5F4EF';g.font='8px "Press Start 2P",monospace';g.textBaseline='top';g.textAlign='center';g.fillText('AKSARA',64,7);g.fillText('PEDULI',64,17);banner.needsUpdate=true};
  for(const k of ['itera','bina']){const im=new Image();im.onload=()=>{logoIm[k]=im;drawBanner()};im.src=LOGO[k]}
  drawBanner();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(drawBanner);
  add(new T3.Mesh(new T3.PlaneGeometry(4,1),new T3.MeshBasicMaterial({map:banner}))).position.set(-1.5,1.25,-17.93);

  /* Empat kolam bioflok 2x2 seperti di lokasi: barat laut bermotif bata (di samping spanduk), tiga lainnya jaring besi hitam.
     Tiap kolam punya alat pakan otomatis di tiang kayu (kotak hitam berselubung terpal, corongnya ke air) di sisi yang menghadap
     simpang tengah, buih aerator, dan tali putih melintang */
  const ponds=[[-4.6,-13.4],[1.6,-13.4],[-4.6,-6.6],[1.6,-6.6]],PR=2.1,BATA=[0];
  const FEED=[[1.63,1.63],[-1.63,1.63],[1.63,-1.63],[-1.63,-1.63]];
  const foamM=new T3.MeshBasicMaterial({color:0xeef3ee,transparent:true,opacity:.5,depthWrite:false}),ropes=[];
  ponds.forEach(([x,z],i)=>{
    const g=pondBody(mesh,PR,1.05,BATA.includes(i)?'bata':'jaring');g.position.set(x,0,z);add(g);
    const w=add(new T3.Mesh(new T3.CircleGeometry(PR*.98,14).rotateX(-Math.PI/2),new T3.MeshPhongMaterial({color:0x6b7a3e,flatShading:true,shininess:30,specular:0x3a4a2a})));w.position.set(x,.88,z);w.receiveShadow=true;
    const fm=add(new T3.Mesh(new T3.CircleGeometry(.48,9).rotateX(-Math.PI/2),foamM));fm.position.set(x-.4,.895,z+.3);
    ropes.push([x,1.08,z,0,.5+i*.9,0]);
    const [dx,dz]=FEED[i],fg=new T3.Group();fg.position.set(x+dx,0,z+dz);fg.rotation.y=Math.atan2(-dx,-dz);
    fg.add(mesh(box(.12,1.55,.12),0x6b4a2b,0,.78,0));fg.add(mesh(box(.4,.34,.34),0x2b2f2c,0,1.6,.06));fg.add(mesh(box(.5,.05,.44),0x4a4f4c,0,1.8,.06));
    const ch=mesh(box(.08,.08,.4),0x1d201e,0,1.45,.35);ch.rotation.x=.35;fg.add(ch);add(fg);
    C(x,z,PR+.25);C(x+dx,z+dz,.16);
  });
  inst(box(2*PR+.1,.025,.025),0xf0eee6,ropes,false);
  /* Sensor IoT di tiang */
  add(mesh(new T3.CylinderGeometry(.05,.05,1.8,5),0x8d9592,-2.2,.9,-10.9));add(mesh(box(.5,.6,.25),0xe8e4da,-2.2,1.5,-10.9));
  add(mesh(box(.04,.5,.04),0x2b2f2c,-2.05,2.05,-10.9));
  const ledM=new T3.MeshBasicMaterial({color:0xB9DB8F});const ledB=add(new T3.Mesh(box(.08,.08,.04),ledM));ledB.position.set(-2.3,1.6,-10.76);
  C(-2.2,-10.9,.35);

  /* Sudut timur di dalam pagar, urut dari utara seperti di lokasi: gubuk terpal biru beratap seng putih dengan bak beton di depannya,
     rak hidroponik NFT berangka besi putih beratap bening, lalu bale bambu. Talang PVC putih tergeletak dan bersandar di bale.
     Rak lama di luar pagar timur memanggil rnd() 288 kali; tetap dipanggil supaya letak pohon tidak bergeser */
  for(let i=0;i<288;i++)rnd();
  const rk=kit(53).rnd;
  {const x0=8.1,x1=9.8,z0=-17.7,z1=-15.1,cx=(x0+x1)/2,cz=(z0+z1)/2;
   for(const [x,h] of [[x0+.04,1.8],[x1-.04,2.15]])for(const z of [z0+.04,z1-.04])add(mesh(box(.06,h,.06),0xd2d4ce,x,h/2,z));
   add(mesh(box(.04,1.95,z1-z0),0x2f62c8,x1-.06,.98,cz));
   for(const z of [z0+.05,z1-.05])add(mesh(box(x1-x0-.1,1.8,.04),0x2f62c8,cx,.9,z));
   add(mesh(box(.04,.85,z1-z0-.1),0x283f86,x0+.06,.43,cz));
   add(mesh(box(1.3,.05,z1-z0-.3),0x9c7a4f,cx+.1,.85,cz));add(mesh(box(.45,.18,.6),0x1d201e,cx+.2,.97,cz-.3));
   const rf=add(mesh(box(x1-x0+.5,.04,z1-z0+.4),0xdfe2dc,cx-.05,2.02,cz));rf.rotation.z=.2;
   B(x0,z0,x1,z1);mr(x0,z0,x1,z1,'#2f62c8')}
  {const x0=5.8,x1=7.6,z0=-17.55,z1=-16.35,h=.5,t=.14;
   for(const z of [z0+t/2,z1-t/2])add(mesh(box(x1-x0,h,t),0x8f918c,(x0+x1)/2,h/2,z));
   for(const x of [x0+t/2,x1-t/2])add(mesh(box(t,h,z1-z0-2*t),0x8f918c,x,h/2,(z0+z1)/2));
   flat(x1-x0-2*t,z1-z0-2*t,0x34423a,(x0+x1)/2,(z0+z1)/2,.38);
   const pp=add(mesh(new T3.CylinderGeometry(.05,.05,.5,6),0xf0eee6,x1-.35,.45,z0+.3));pp.rotation.z=Math.PI/2;
   for(const z of [-15.75,-15.5])add(mesh(box(2,.08,.16),0xf0eee6,6.9,.05,z));
   B(x0,z0,x1,z1);mr(x0,z0,x1,z1,'#8f918c')}
  {const x0=8.85,x1=9.75,z0=-14.3,z1=-11.7,cz=(z0+z1)/2,L=z1-z0,veg=[];
   for(const x of [x0+.03,x1-.03]){for(const z of [z0+.03,z1-.03])add(mesh(box(.05,1.9,.05),0xc9ccc6,x,.95,z));add(mesh(box(.05,.05,L),0xc9ccc6,x,.8,cz))}
   for(const x of [9.02,9.3,9.58]){add(mesh(box(.13,.09,L+.1),0xf0eee6,x,.86,cz));for(let z=z0+.2;z<z1-.1;z+=.33)if(rk()<.55)veg.push([x,.97,z,rk(),rk(),0,.8+rk()*.5,null,null,rk()<.5?0x5fa046:0x6fb34e])}
   inst(new T3.IcosahedronGeometry(.13,0),0xffffff,veg);
   const rf=add(mesh(box(1.2,.03,L+.3),0xe6ebe4,(x0+x1)/2,1.92,cz,{transparent:true,opacity:.8}));rf.rotation.z=.08;
   B(x0,z0,x1,z1);mr(x0,z0,x1,z1,'#d8dcd6')}
  {const x0=9,x1=9.8,z0=-10.9,z1=-8.9,cz=(z0+z1)/2;
   add(mesh(box(x1-x0,.08,z1-z0),0xcdb27a,(x0+x1)/2,.46,cz));add(mesh(box(.06,.42,z1-z0),0xc2a56a,x1-.04,.72,cz));
   for(const x of [x0+.06,x1-.06])for(const z of [z0+.06,z1-.06])add(mesh(box(.07,.46,.07),0xa88a52,x,.23,z));
   const tl=add(mesh(box(.05,1.6,.17),0xf0eee6,x0,.62,cz+.45));tl.rotation.z=-.675;
   B(x0,z0,x1,z1);mr(x0,z0,x1,z1,'#cdb27a')}

  /* Kandang maggot BSF */
  add(mesh(box(6.2,.12,5.2),0x8d918c,-21,2.3,-10));
  for(const [x,z] of [[-23.9,-12.4],[-18.1,-12.4],[-23.9,-7.6],[-18.1,-7.6]])add(mesh(box(.12,2.3,.12),0x7a5a3a,x,1.15,z));
  const wire=new T3.MeshBasicMaterial({color:0xc4c8c4,wireframe:true});
  for(const [x,z] of [[-22.6,-11.6],[-20.6,-11.6],[-22.6,-8.4],[-20.6,-8.4],[-18.9,-10]]){add(mesh(box(1.3,.9,1),0x3a3328,x,.45,z));const c=new T3.Mesh(box(1.4,1,1.1,3,2,2),wire);c.position.set(x,.5,z);add(c);add(mesh(box(1.1,.08,.8),0xe8dfc0,x,.93,z))}
  B(-24,-12.5,-18.2,-7.5);
  /* Tiga wadah pilah di depan kandang */
  add(mesh(box(.9,.6,.8),0x7a5530,-21.7,.3,-6.7));
  add(mesh(new T3.CylinderGeometry(.4,.34,.7,7),0xe8e4da,-20.6,.35,-6.7));add(mesh(new T3.CylinderGeometry(.41,.41,.08,7),0x2f69a8,-20.6,.45,-6.7));
  add(mesh(new T3.CylinderGeometry(.4,.36,.7,7),0x6f7775,-19.5,.35,-6.7));
  B(-22.2,-7.1,-19.1,-6.3);
  /* Mading desa di samping kandang maggot: poster pilah sampah. Didekati lalu F, kamera mendekat dan posternya terbuka sebagai tutorial */
  const MD={x:-24.6,z:-5.9,ry:.45,y:1.42,name:'Mading desa',mading:1};MD.nx=Math.sin(MD.ry);MD.nz=Math.cos(MD.ry);
  {const g=new T3.Group();g.position.set(MD.x,0,MD.z);g.rotation.y=MD.ry;
   for(const x of [-1.02,1.02])g.add(mesh(box(.12,2.1,.12),0x6b4a2b,x,1.05,0));
   g.add(mesh(box(2.18,1.44,.08),0x7a5530,0,MD.y,0));
   const rf=mesh(box(2.56,.07,.6),0x6e3a2c,0,2.18,.05);rf.rotation.x=.2;g.add(rf);
   const cv=document.createElement('canvas');cv.width=192;cv.height=128;MD.cv=cv;MD.tex=new T3.CanvasTexture(cv);MD.tex.magFilter=T3.NearestFilter;
   const pm=new T3.Mesh(new T3.PlaneGeometry(1.98,1.28),new T3.MeshBasicMaterial({map:MD.tex}));pm.position.set(0,MD.y,.045);g.add(pm);
   MD.g=add(g);oc(g.children[2]);
   for(const t of [-.95,0,.95])C(MD.x+Math.cos(MD.ry)*t,MD.z-Math.sin(MD.ry)*t,.2);
   mr(MD.x-.9,MD.z-.25,MD.x+.9,MD.z+.25,'#7a5530')}
  /* Poster: judul, tiga wadah, dan contoh sampahnya. Gambar menyusul setelah tempat pilah sampah selesai dibuat */
  let madIm=null;
  const drawPoster=()=>{const g=MD.cv.getContext('2d'),Wd=192,Ht=128;g.imageSmoothingEnabled=false;
    g.fillStyle='#F5F4EF';g.fillRect(0,0,Wd,Ht);g.fillStyle='#1E5B3A';g.fillRect(0,0,Wd,15);
    g.font='8px "Press Start 2P",monospace';g.textAlign='center';g.textBaseline='top';g.fillStyle='#F5F4EF';g.fillText('PILAH SAMPAH',Wd/2,4);
    const cols=[0x7a5530,0xe8e4da,0x6f7775];
    for(let i=0;i<3;i++){const x0=i*64;g.fillStyle='#cfccc0';if(i)g.fillRect(x0,19,1,Ht-23);
      if(madIm&&madIm.bins[i])g.drawImage(madIm.bins[i],x0+18,16,28,28);else{g.fillStyle='#'+cols[i].toString(16).padStart(6,'0');g.fillRect(x0+22,22,20,18)}
      g.fillStyle='#1E5B3A';g.font='bold 8px Poppins,sans-serif';g.fillText(BINS[i],x0+32,45);g.fillRect(x0+6,56,52,1);
      ITEMS.filter(it=>it.b===i).forEach((it,j)=>{const k=ITEMS.indexOf(it),x=x0+7+(j%2)*26,y=60+Math.floor(j/2)*32;
        if(madIm&&madIm.items[k])g.drawImage(madIm.items[k],x,y,24,24);else{g.fillStyle='#d8d4c6';g.fillRect(x+4,y+6,16,12)}})}
    g.fillStyle='#b3352a';for(const x of [6,Wd-9])g.fillRect(x,18,3,3);
    MD.tex.needsUpdate=true};
  drawPoster();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(drawPoster);
  const madingArt=th=>{if(!th||!th.items.length)return;const all=[...th.bins,...th.items],ims=all.map(u=>{const im=new Image();im.src=u;return im});let n=0;
    ims.forEach(im=>{const done=()=>{if(++n===ims.length){madIm={bins:ims.slice(0,3),items:ims.slice(3)};drawPoster()}};if(im.complete)done();else{im.onload=done;im.onerror=done}})};

  /* Panel surya */
  const pt=tex(8,4,g=>{g.fillStyle='#23344a';g.fillRect(0,0,8,4);g.fillStyle='#3f5876';for(let x=0;x<8;x+=2)g.fillRect(x,0,1,4);g.fillRect(0,2,8,1)});pt.repeat.set(2,2);
  const pan=add(new T3.Mesh(box(3.4,.08,2),new T3.MeshPhongMaterial({map:pt,flatShading:true,shininess:60,specular:0x556677})));pan.position.set(16,1.45,2);pan.rotation.x=-.35;pan.castShadow=true;
  for(const [x,z,h] of [[14.6,1.3,1.1],[17.4,1.3,1.1],[14.6,2.7,1.7],[17.4,2.7,1.7]])add(mesh(box(.1,h,.1),0xb0b5b2,x,h/2,z));
  add(mesh(box(.7,.9,.45),0xd9d6cc,18.6,.45,2.4));B(14.4,1,17.7,3);B(18.2,2.1,19,2.7);

  /* Halaman belakang warung, seperti di lokasi. Gudang kayu menempel di dinding belakang warung dan menghadap kolam:
     dinding bilah bambu, atap seng miring, karung putih di dalam, drum berkarat di sudutnya */
  {const x0=3.6,x1=8.4,z0=6.5,z1=9,sl=[];
   for(const x of [x0+.05,(x0+x1)/2,x1-.05])add(mesh(box(.1,2,.1),0x7a5a3a,x,1,z0+.05));
   for(let x=x0+.1;x<x1-.05;x+=.16)if(x<5.3||x>6.3)sl.push([x,.95,z0+.06]);
   for(let z=z0+.15;z<z1-.05;z+=.16)sl.push([x0+.06,.95,z,0,Math.PI/2,0]);
   inst(box(.08,1.7,.025),0xb9ad92,sl);
   const rf=add(mesh(box(x1-x0+.5,.05,z1-z0+.5),0x8a8c86,(x0+x1)/2,2.25,(z0+z1)/2-.15));rf.rotation.x=-.19;
   for(const [x,z,k] of [[4.3,8.3,1],[4.95,8.4,.9],[4.5,7.6,.85]])add(mesh(new T3.IcosahedronGeometry(.34,0),0xe8e6de,x,.3*k,z)).scale.setScalar(k);
   add(mesh(new T3.CylinderGeometry(.3,.3,.9,8),0x8a4a2a,x1+.4,.45,z0-.1));
   B(x0,z0,x1,z1);C(x1+.4,z0-.1,.35);mr(x0,z0,x1,z1,'#8a6a45')}
  /* Kandang kayu kecil berkaki di sisi barat warung, pasir bangunan, dan tumpukan bata merah dekat pohon */
  {const g=new T3.Group();g.position.set(2.25,0,8);
   for(const [dx,dz] of [[-.38,-.28],[.38,-.28],[-.38,.28],[.38,.28]])g.add(mesh(box(.07,.4,.07),0x6b4a2b,dx,.2,dz));
   g.add(mesh(box(.9,.6,.7),0x9c6a3a,0,.7,0));g.add(mesh(box(.5,.4,.02),0x3a3328,0,.7,.36));
   const r=mesh(box(1.05,.05,.9),0x8a4a2a,0,1.06,0);r.rotation.x=.18;g.add(r);add(g);
   B(1.8,7.65,2.7,8.35);mr(1.8,7.65,2.7,8.35,'#9c6a3a')}
  {const s=add(mesh(new T3.ConeGeometry(1.15,.75,8),0xd6c193,.4,.37,5.6));s.castShadow=false;C(.4,5.6,.85);mr(-.4,4.8,1.2,6.4,'#d6c193')}
  {const brT=tex(8,8,g=>{g.fillStyle='#ad573b';g.fillRect(0,0,8,8);g.fillStyle='#7f3f2b';for(let y=1;y<8;y+=2)g.fillRect(0,y,8,1);for(let y=0;y<8;y+=2)g.fillRect(y%4?1:5,y,1,1)});brT.repeat.set(2,2);
   const bm=new T3.MeshPhongMaterial({map:brT,flatShading:true,shininess:0,specular:0});
   for(const [x,y,w,h] of [[1.6,.4,.95,.8],[1.45,.93,.55,.26]]){const m=new T3.Mesh(box(w,h,.55),bm);m.position.set(x,y,2.4);m.castShadow=m.receiveShadow=true;add(m)}
   B(1.12,2.12,2.08,2.68);mr(1.12,2.12,2.08,2.68,'#ad573b')}

  /* Pepohonan, singkong, rumput: semuanya instanced supaya ringan */
  const clear=[[-19,-20,13,1.5],[1,7,22,17],[-4,9,3,17.5],[-23,6.5,-11,16],[11,-15,22.5,-3],[-26,-15,-15,1.5],[13,-1,20,7],[-7,-2,1,18],[-36,17,40,27],[-9,2,-5,7],[-11,3,-5,17]];
  const inClear=(x,z)=>clear.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d);
  /* Area timur yang dikosongkan: jalur di tepi selokan, jalan, rumah, SMP, Kopdes, kantor desa, gapura */
  const eastClear=[[19,13.5,130,28.5],[38.5,5,49.5,13.6],[49,-11,55,19],[54,6,62.5,14.5],[62.5,6,71,13.6],[70,-3,91,18.5],[35.5,-9.5,50,6.5],[52.5,-4,64.5,7],[34.5,27.5,46,36],[56,27.5,66.5,36],[80.5,27.5,92,36],[92,16,98,30]];
  const inEC=(x,z)=>eastClear.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d);
  const walkable=(x,z)=>(Math.abs(x)<36&&Math.abs(z)<26)||(x>33&&x<98&&z>-16&&z<28);
  /* seberang jalan juga bisa didatangi sampai kaki bukit, jadi pohon di sana ikut padat */
  const reach=(x,z)=>walkable(x,z)||(x>-36&&x<98&&z>=24&&z<37);
  const trunk=[],crown=[],bt=[],bl=[],pt2=[],pl=[],cas=[],tuft=[];
  /* lapangan desa, sosialisasi KKN, masjid, rumah KWT, SMP, simpang, lapangan bola, posko KKN, dan ujung barat jalan:
     pohonnya dibuang setelah ditanam, jadi urutan acak pohon lain tetap */
  const cut=[[-47,17,-35,27.6],[-47,25.9,130,27.9],[-31.5,25.5,-17,39.5],[-3,25,27,38],[24.5,25,35,36.5],[34.5,25,47,36.5],[45.5,25,66,43],[-30.5,-1.5,-10.8,17.5],[21.5,2.5,34.5,17.5],[33,7,50.5,17.5],[87.8,-21,94.2,19.5],[64.5,26,93.5,37.8],[.5,-.8,10.8,9.2],[-17,-27.5,11,-18.3]],inCut=(x,z)=>cut.some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d);
  const lens=()=>[trunk.length,crown.length,bt.length,bl.length,pt2.length,pl.length],cutBack=n0=>[trunk,crown,bt,bl,pt2,pl].forEach((a,j)=>{a.length=n0[j]});
  const plant=(x,z,i,R)=>{
    const k=R(),s=.8+R()*.8,col=[0x3f7a35,0x4a8a3c,0x356b2e,0x5a9440][i%4];
    if(k<.55){trunk.push([x,.65*s,z,0,0,0,s]);crown.push([x,1.75*s,z,R(),R(),R(),s*(1+R()*.4),null,null,col])}
    else if(k<.82){bt.push([x,.8*s,z,0,0,0,s]);for(let j=0;j<6;j++){const a=j/6*Math.PI*2+R()*.3;bl.push([x+Math.cos(a)*.55*s,1.6*s,z-Math.sin(a)*.55*s,0,a,-.45,s,null,null,j%2?0x5d9a3a:0x4c8a32])}}
    else{const h=4+R()*2;pt2.push([x,h/2,z,0,0,(R()-.5)*.12,1,h/3.6,1]);for(let j=0;j<7;j++){const a=j/7*Math.PI*2;pl.push([x+Math.cos(a)*.9,h,z-Math.sin(a)*.9,0,a,-.35,1,null,null,j%2?0x4f8f3a:0x3f7a35])}}
    return s};
  for(let i=0;i<260;i++){
    const x=rnd()*92-46,z=rnd()*74-40;if(inClear(x,z))continue;
    const n0=[trunk.length,crown.length,bt.length,bl.length,pt2.length,pl.length],s=plant(x,z,i,rnd);
    if(inEC(x,z)||inCut(x,z)){cutBack(n0);continue}
    if(reach(x,z))C(x,z,.45*s);
  }
  const rE=kit(37).rnd;
  for(let i=0;i<240;i++){
    const x=46+rE()*82,z=rE()*76-40;if(inEC(x,z)||(walkable(x,z)&&rE()<.5))continue;
    const n0=lens(),s=plant(x,z,i,rE);if(inCut(x,z)){cutBack(n0);continue}if(reach(x,z))C(x,z,.45*s);
  }
  /* bekas lahan SMP di utara jalan: beberapa pohon di belakang dua rumah warga (acak sendiri, pohon lain tidak bergeser) */
  {const rT=kit(91).rnd;[[35.5,3.5],[40.5,1.5],[44.5,4.5],[48,1],[37.5,-3],[43,-4.5],[47.5,-6.5]].forEach(([x,z],i)=>{const s=plant(x,z,i,rT);C(x,z,.45*s)})}
  /* halaman belakang warung: satu pohon di dekat tumpukan bata. Bekas lahan rak hidroponik di timur pagar kolam: pohon dan pisang (acak sendiri) */
  {const rY=kit(67).rnd;trunk.push([2.9,.85,1.4,0,0,0,1.3]);crown.push([2.9,2.28,1.4,rY(),rY(),rY(),1.6,null,null,0x3f7a35]);C(2.9,1.4,.5);
   [[12.6,-13.2],[15.6,-11],[18.8,-13.4],[13.2,-6.6],[16.8,-7.6],[20.6,-9.6],[19.4,-5.2]].forEach(([x,z],i)=>{const s=plant(x,z,i,rY);C(x,z,.45*s)})}
  const treeXZ=[...trunk,...bt,...pt2].map(t=>[t[0],t[2]]);
  inst(new T3.CylinderGeometry(.12,.17,1.3,5),0x6b4a2b,trunk);
  inst(new T3.IcosahedronGeometry(.9,0),0xffffff,crown);
  inst(new T3.CylinderGeometry(.13,.18,1.6,5),0x8a9a4a,bt);
  inst(box(1.2,.04,.32).translate(.55,0,0),0xffffff,bl);
  inst(new T3.CylinderGeometry(.1,.16,3.6,5),0x8a7556,pt2);
  inst(box(1.9,.04,.3).translate(.9,0,0),0xffffff,pl);
  for(let i=0;i<190;i++){const x=i<110?-10+rnd()*4.6:-34+rnd()*10,z=i<110?3+rnd()*13:rnd()*16;if(inClear(x,z)&&i>=110)continue;cas.push([x,.55+rnd()*.25,z,rnd(),rnd(),0,.7+rnd()*.5,.55,null,rnd()<.5?0x4f9a3e:0x3f8a35])}
  /* Semak dan rumput disaring sesudah ditanam (urutan acak tetap): tidak tumbuh di masjid, rumah KWT, SMP, jalan simpang, dan lapangan bola */
  const bare=[[-29.5,-.5,-12.4,13],[-18.4,10,-12.6,18],[-12.6,8.5,-7.4,15.6],[22.5,4,31.5,13.8],[33,7.5,50,14.6],[45.5,26,66,43],[88.4,-20,93.6,19],[65,26,93,37],[-17,-27.5,11,-18.3]];
  const tumbuh=t=>!bare.some(([a,b,c,d])=>t[0]>a&&t[0]<c&&t[2]>b&&t[2]<d),saring=a=>{const k=a.filter(tumbuh);a.length=0;a.push(...k)};
  {const k=cas.filter(t=>!(t[0]>-10.6&&t[0]<-5&&t[2]>2.5&&t[2]<16.5));cas.length=0;cas.push(...k)}
  saring(cas);
  inst(new T3.OctahedronGeometry(.5,0),0xffffff,cas);
  for(let i=0;i<420;i++){const x=rnd()*70-35,z=rnd()*44-24;if(inClear(x,z))continue;tuft.push([x,.15,z,0,rnd()*3,0,1,.8+rnd(),1,rnd()<.5?0x4c8a32:0x6fa04a])}
  for(let i=0;i<300;i++){const x=34+rE()*64,z=rE()*32-4;if(inEC(x,z))continue;tuft.push([x,.15,z,0,rE()*3,0,1,.8+rE(),1,rE()<.5?0x4c8a32:0x6fa04a])}
  saring(tuft);
  inst(new T3.ConeGeometry(.09,.36,3),0xffffff,tuft,false);
  /* Serai: barisan di kebun barat jalan setapak (dulu singkong), seperti di samping halaman belakang warung, dan rumpun di depan spanduk kolam */
  {const bl=[],clump=(x,z)=>{const a0=rk()*6.3;for(let j=0;j<5;j++)bl.push([x,.02,z,0,a0+j*1.26,.22+rk()*.2,1,.8+rk()*.5,1,[0x9cc25a,0x8bb34c,0xadc96c][j%3]])};
   for(let x=-9.8;x<-5.5;x+=.9)for(let z=1.2;z<8.2;z+=.75)clump(x,z);
   for(let x=-7;x<-5.5;x+=.9)for(let z=8.9;z<15.4;z+=.8)clump(x,z);
   for(let x=-4.3;x<1.4;x+=.8)clump(x,-17.25);
   inst(box(.05,.9,.02).translate(0,.45,0),0xffffff,bl,false)}
  /* Sawah di utara pagar kolam dan di baratnya, terlihat dari dalam kolam: petak-petak dengan pematang */
  {const x0=-16,x1=10,z0=-26.6,z1=-18.6,rice=[];flat(x1-x0,z1-z0,0x6f9a4c,(x0+x1)/2,(z0+z1)/2,.014);
   for(const x of [x0,-3,x1])flat(.5,z1-z0,0x8d7a55,x,(z0+z1)/2,.02);for(const z of [z0,-22.6,z1])flat(x1-x0+.5,.5,0x8d7a55,(x0+x1)/2,z,.02);
   for(let x=x0+.5;x<x1-.3;x+=.55)for(let z=z0+.45;z<z1-.3;z+=.55){if(Math.abs(x+3)<.45||Math.abs(z+22.6)<.45)continue;rice.push([x,.17,z,0,rk()*3,0,1,.9+rk()*.4,1,rk()<.5?0x7fb046:0x92bf55])}
   inst(new T3.ConeGeometry(.08,.4,3),0xffffff,rice,false)}
  {const x0=-16,x1=-9.6,z0=-18.1,z1=-3.5,zm=-10.8,rice=[];flat(x1-x0,z1-z0,0x6f9a4c,(x0+x1)/2,(z0+z1)/2,.014);
   for(const x of [x0,x1])flat(.5,z1-z0,0x8d7a55,x,(z0+z1)/2,.02);for(const z of [z0,zm,z1])flat(x1-x0+.5,.5,0x8d7a55,(x0+x1)/2,z,.02);
   for(let x=x0+.5;x<x1-.3;x+=.55)for(let z=z0+.45;z<z1-.3;z+=.55){if(Math.abs(z-zm)<.45)continue;rice.push([x,.17,z,0,rk()*3,0,1,.9+rk()*.4,1,rk()<.5?0x7fb046:0x92bf55])}
   inst(new T3.ConeGeometry(.08,.4,3),0xffffff,rice,false)}

  /* Meja lapak: baskom lele dan tumpukan daun pisang */
  add(mesh(box(1.5,.08,.7),0x9c7a4f,9.6,.78,15.25));
  for(const [x,z] of [[8.95,14.98],[10.25,14.98],[8.95,15.52],[10.25,15.52]])add(mesh(box(.08,.78,.08),0x7a5a3a,x,.39,z));
  add(mesh(new T3.CylinderGeometry(.3,.24,.18,8),0x2f69a8,9.3,.91,15.25));add(mesh(new T3.CylinderGeometry(.27,.27,.02,8),0x6b7a3e,9.3,.99,15.25));
  add(mesh(box(.5,.06,.36),0x4c8a32,10,.85,15.25));
  B(8.85,14.9,10.35,15.6);

  /* Kampung di timur, urutannya mengikuti desa aslinya: SMP di selatan jalan dengan Kopdes di seberangnya, simpang, kantor desa di utara jalan,
     lapangan bola di seberang kantor desa, lalu gapura */
  /* atap limasan dengan plafon di bawahnya, supaya kamera tidak bisa masuk ke rongga atap */
  const hipRoof=(w,d,h)=>{const r=Math.max(0,w-d)/2,x=w/2,z=d/2,g=new T3.BufferGeometry();
    g.setAttribute('position',new T3.Float32BufferAttribute([-x,0,z,x,0,z,r,h,0,-x,0,z,r,h,0,-r,h,0, x,0,-z,-x,0,-z,-r,h,0,x,0,-z,-r,h,0,r,h,0, -x,0,-z,-x,0,z,-r,h,0, x,0,z,x,0,-z,r,h,0, -x,0,z,x,0,-z,x,0,z, -x,0,z,-x,0,-z,x,0,-z],3));
    g.computeVertexNormals();return g};
  const roofAt=(w,d,h,c,x,y,z)=>{const m=add(mesh(hipRoof(w,d,h),c,x,y,z,{side:T3.DoubleSide}));if(w*d>=30)oc(m);return m};
  /* atap limasan rumah KWT, cerobongnya tetap menembus atap */
  roofAt(9.2,6.2,1.9,0x6e3a2c,27,2.6,7);
  const signTex=(w,h,lines,bg)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new T3.CanvasTexture(c);t.magFilter=T3.NearestFilter;
    const draw=()=>{const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle='#F5F4EF';g.font='8px "Press Start 2P",monospace';g.textAlign='center';g.textBaseline='top';
      lines.forEach((s,i)=>g.fillText(s,w/2,Math.round((h-lines.length*10)/2)+1+i*10));t.needsUpdate=true};
    draw();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(draw);return t};
  function house(x,z,w,d,wall,roof,f){
    oc(add(mesh(box(w,2.6,d),wall,x,1.3,z)));roofAt(w+1.2,d+1.2,1.7,roof,x,2.6,z);
    const fz=z+f*(d/2+.03);add(mesh(box(1,1.8,.06),0x5a3d27,x,.9,fz));
    for(const dx of [-w/2+1.4,w/2-1.4])add(mesh(box(1.2,.8,.06),0x37403c,x+dx,1.5,fz));
    flat(w+.4,1.4,0xb8b2a2,x,z+f*(d/2+.7),.03);
    B(x-w/2,z-d/2,x+w/2,z+d/2);mr(x-w/2,z-d/2,x+w/2,z+d/2,'#dedad0');
  }
  house(66.5,10,7,5,0xd9e2cf,0x6e3a2c,1);
  house(29.5,31.5,8,5,0xe8dfc9,0x7d4a33,-1);
  /* rumah warga di utara jalan, di seberang SMP, seperti bangunan di seberang SMP pada peta desa */
  house(37.5,10.5,8,5,0xdedad0,0x8a3b2a,1);house(45.5,11,7,5,0xd9e2cf,0x6e3a2c,1);
  /* Pos ronda dengan kentongan */
  {const x=57.5,z=12.5;add(mesh(box(2.4,.12,2),0x9c7a4f,x,.55,z));
   for(const [dx,dz] of [[-1.1,-.9],[1.1,-.9],[-1.1,.9],[1.1,.9]])add(mesh(box(.12,2.3,.12),0x7a5a3a,x+dx,1.15,z+dz));
   roofAt(3,2.6,.7,0x7d4a33,x,2.3,z);add(mesh(new T3.CylinderGeometry(.11,.11,.6,6),0x9c6a3a,x+.6,1.75,z+.95));
   B(x-1.2,z-1,x+1.2,z+1);mr(x-1.2,z-1,x+1.2,z+1,'#9c7a4f')}
  /* Masjid: tepat di seberang jalan dari posko KKN (x yang sama, -24), di sebelah barat warung dan gubuk, sisi jalan yang sama
     dengan warung (di desa aslinya di utara toko, tapi jalan di game melintang barat-timur). Atap tumpang dua susun dengan mustaka, serambi bertiang menghadap timur,
     menara di tenggara dekat jalan, jalan setapak dari serambi ke jembatan selokan */
  {const x=-24,z=5.5,G=0x2f6b3a,Wc=0xf1efe6;
   flat(3.6,11,0xcfc9b8,x+6.3,z-.5,.03);flat(2,4,0xcfc9b8,x+7.7,z,.035);flat(2.4,7.4,0xcfc9b8,x+7,z+8.6,.03);
   add(mesh(box(9.4,.3,9.4),0x9a958a,x,.15,z));oc(add(mesh(box(9,3.6,9),Wc,x,2,z)));
   add(mesh(box(2.5,.3,8.2),0xb8b2a2,x+5.75,.15,z));
   for(const dz of [-3.4,-.8,1.8,4.2]){oc(add(mesh(box(.28,3.1,.28),0xf5f4ef,x+6.75,1.75,z+dz)));C(x+6.75,z+dz,.22)}
   const sr=oc(add(mesh(box(3,.16,9),G,x+5.9,3.35,z)));sr.rotation.z=-.16;
   roofAt(11,11,1.7,G,x,3.8,z);oc(add(mesh(box(5.2,1,5.2),Wc,x,5.22,z)));roofAt(6.6,6.6,1.5,G,x,5.72,z);
   add(mesh(new T3.SphereGeometry(.45,8,4),0xd8b56a,x,7.45,z));add(mesh(new T3.CylinderGeometry(.04,.04,.9,4),0xd8b56a,x,8.1,z));
   for(const dz of [-2.4,0,2.4])add(mesh(box(.06,2.1,1.2),0x5a3d27,x+4.53,1.35,z+dz));
   for(const s of [-1,1])for(const dx of [-2.6,0,2.6])add(mesh(box(1,1.5,.06),0x37403c,x+dx,2.1,z+s*4.53));
   for(let i=0;i<7;i++)add(mesh(box(.22,.06,.34),[0x2b3a52,0xb3352a,0x2f6b3a,0x3a3328][i%4],x+6.3,.33,z-1.9+i*.62));
   const st=signTex(64,16,['MASJID'],'#1E5B3A');const ms=add(new T3.Mesh(new T3.PlaneGeometry(2.2,.55),new T3.MeshBasicMaterial({map:st})));ms.position.set(x+7.42,2.8,z);ms.rotation.y=Math.PI/2;
   /* menara */
   const mx=x+4.2,mz=z+6.4;oc(add(mesh(box(1.5,8,1.5),Wc,mx,4,mz)));for(const y of [2.6,5.2])add(mesh(box(1.56,.25,1.56),G,mx,y,mz));
   add(mesh(box(2.1,.2,2.1),0xd9d4c8,mx,7.2,mz));add(mesh(new T3.CylinderGeometry(.7,.7,.8,8),Wc,mx,8.4,mz));
   add(mesh(new T3.SphereGeometry(.72,8,4,0,Math.PI*2,0,Math.PI/2),G,mx,8.8,mz));add(mesh(new T3.CylinderGeometry(.03,.03,.7,4),0xd8b56a,mx,9.8,mz));
   B(x-4.5,z-4.5,x+4.5,z+4.5);B(mx-.75,mz-.75,mx+.75,mz+.75);
   mr(x-4.7,z-4.7,x+4.7,z+4.7,'#f1efe6');mr(x+4.5,z-6,x+8.1,z+5,'#cfc9b8');mr(x+5.8,z+5,x+8.2,z+12.3,'#cfc9b8');mr(mx-.75,mz-.75,mx+.75,mz+.75,'#2f6b3a')}
  /* Kopdes Merah Putih: toko koperasi desa menghadap barat ke jalan rabat */
  {const x=59,z=1.5;
   oc(add(mesh(box(8,3,7),0xf1ece0,x,1.5,z)));add(mesh(box(.08,.5,7),0xb3352a,55.02,2.75,z));roofAt(9.2,8.2,1.5,0x8a3b2a,x,3,z);
   add(mesh(box(1.6,.2,7.2),0xd9d4c8,54.2,.1,z));
   const aw=add(mesh(box(1.7,.08,7.4),0xb3352a,54.3,2.35,z));aw.rotation.z=.18;
   for(const dz of [-1.7,1.7])add(mesh(box(.06,2,2.4),0x2b2f2c,54.97,1.05,z+dz));
   for(const dz of [-2.4,-1,1,2.4])add(mesh(box(.04,1.3,.04),0xd9d4c8,54.94,1.1,z+dz));
   const kt=signTex(128,24,['KOPDES','MERAH PUTIH'],'#b3352a');const ks=add(new T3.Mesh(new T3.PlaneGeometry(4.8,.9),new T3.MeshBasicMaterial({map:kt})));ks.position.set(55.3,3.8,z);ks.rotation.y=-Math.PI/2;add(mesh(box(.06,.96,4.9),0x2b2f2c,55.34,3.8,z));
   /* karung beras, galon isi ulang, peti sayur, bangku */
   for(const [dy,dz] of [[.25,0],[.25,.62],[.7,.3]])add(mesh(box(.5,.42,.58),0xe8dfc0,54.2,dy,-1.5+dz));
   for(const dz of [4.4,4.95])add(mesh(new T3.CylinderGeometry(.2,.2,.5,8),0x3a78a8,54.3,.25,dz));
   add(mesh(box(.55,.3,.5),0x9c7a4f,54.3,.15,-.2));for(const dx of [-.1,.12])add(mesh(new T3.IcosahedronGeometry(.16,0),0x5fa046,54.3+dx,.38,-.2));
   add(mesh(box(.5,.08,2.2),0x8a6a45,53.6,.45,3.4));for(const dz of [2.5,4.3])add(mesh(box(.4,.45,.1),0x6b4a2b,53.6,.22,dz));
   B(55,-2,63,5);B(53.9,-1.85,54.5,-.95);B(54.05,4.15,54.55,5.2);B(54,-.5,54.6,.1);B(53.35,2.3,53.85,4.5);
   mr(55,-2,63,5,'#d9a69a');mr(53.4,-2,55,5,'#b8b2a2')}
  /* Kantor desa (dulu disebut balai desa): atap limasan bertumpuk, serambi bertiang, halaman dan tiang bendera */
  const balaiT=signTex(128,24,['KANTOR DESA','TULUNG SINGKIP'],'#1E5B3A');
  let flagG=null,flag0=null,flagM=null;
  {const x=80;
   add(mesh(box(14.6,.3,7.6),0x9a958a,x,.15,5.5));add(mesh(box(14,3.2,7),0xf1ece0,x,1.9,5.5));
   roofAt(17,11,1.5,0x7d3326,x,3.5,7);roofAt(9,5,1.6,0x7d3326,x,4.4,7);
   flat(14.6,3.4,0xcfc9b8,x,10.7,.035);flat(18,5.2,0xb8b2a2,x,15,.03);
   for(let i=0;i<6;i++){const cx=73.4+i*2.64;oc(add(mesh(box(.3,3.3,.3),0xf5f4ef,cx,1.65,12.1)));C(cx,12.1,.25)}
   add(mesh(box(10,1,.1),0xf1ece0,x,3.95,9));add(mesh(box(2,2.2,.06),0x6b4a2b,x,1.4,9.04));for(const dx of [-4.6,-2.6,2.6,4.6])add(mesh(box(1.2,1.1,.06),0x37403c,x+dx,1.9,9.04));
   const sg=add(new T3.Mesh(new T3.PlaneGeometry(4.4,.82),new T3.MeshBasicMaterial({map:balaiT})));sg.position.set(x,3.02,9.05);
   /* papan nama di tepi jalan */
   for(const dx of [-1.4,1.4])add(mesh(box(.1,1.9,.1),0x6f7775,86.5+dx,.95,16.6));
   const bd=add(new T3.Mesh(new T3.PlaneGeometry(3,.56),new T3.MeshBasicMaterial({map:balaiT})));bd.position.set(86.5,1.6,16.66);
   add(mesh(box(3.1,.66,.06),0x2b2f2c,86.5,1.6,16.6));B(84.9,16.5,88.1,16.7);
   /* tiang bendera merah putih */
   add(mesh(box(.8,.3,.8),0x9a958a,72.5,.15,15));add(mesh(new T3.CylinderGeometry(.05,.07,6.4,6),0xf5f4ef,72.5,3.2,15));C(72.5,15,.45);
   const fc=document.createElement('canvas');fc.width=2;fc.height=2;{const g=fc.getContext('2d');g.fillStyle='#c8372d';g.fillRect(0,0,2,1);g.fillStyle='#F5F4EF';g.fillRect(0,1,2,1)}
   const ft=new T3.CanvasTexture(fc);ft.magFilter=ft.minFilter=T3.NearestFilter;
   flagG=new T3.PlaneGeometry(1.5,1,6,1);flagG.translate(.78,0,0);flag0=flagG.attributes.position.array.slice();
   const fl=add(new T3.Mesh(flagG,new T3.MeshBasicMaterial({map:ft,side:T3.DoubleSide})));fl.position.set(72.5,5.85,15);flagM=fl;
   B(72.7,1.7,87.3,9.3);
   mr(71,12.4,89,17.6,'#b8b2a2');mr(73,9,87,12.4,'#cfc9b8');mr(73,2,87,9,'#efe9d8')}
  /* SMP: sekolah satu lantai di selatan jalan, di seberang Kopdes dan sebelum jalan rabat ke lapangan bola, berseberangan dengan
     kantor desa yang di utara jalan, seperti letaknya di desa aslinya (di peta asli di barat jalan, di utara simpang).
     Tiga kelas, selasar bertiang menghadap halaman upacara dan jalan desa, tiang bendera, papan nama di gedung dan di tepi jalan
     dengan dua nama yang tercatat di Google Maps untuk sekolah ini (SMP N01 Tulung Singkip dan SMP Negeri 2 Blambangan Pagar), gerbang di jembatan selokan.
     Gedungnya bukan penghalang kamera: kalau menutupi tokoh di halaman, gedung dan selasarnya memudar dan atapnya hilang (poskoFx). */
  const smpFx={mats:[],f:1,to:.25,roof:null,box:[new T3.Box3(new T3.Vector3(48,0,32.4),new T3.Vector3(63,5,40.2))]};
  {const x=55.5,zf=35,z=zf+2.2,Wc=0xf1ece0,smpT=signTex(240,24,['SMP N01 TULUNG SINGKIP','SMP NEGERI 2 BLAMBANGAN PAGAR'],'#2d5fa8'),smpB=signTex(144,44,['SMP N01','TULUNG SINGKIP','SMP NEGERI 2','BLAMBANGAN PAGAR'],'#2d5fa8'),gS=new T3.Group(),SF={name:'smpF'},
     sm=(geo,c,px,py,pz,o)=>{const m=mesh(geo,c,px,py,pz,Object.assign({},o||{},SF));gS.add(m);return m};
   sm(box(15,.3,7),0x9a958a,x,.15,z-1.1);sm(box(14,3,4.4),Wc,x,1.8,z);
   smpFx.roof=sm(hipRoof(15.6,7.8,1.6),0x8a3b2a,x,3.3,z-1,{side:T3.DoubleSide});
   for(let i=0;i<6;i++){const cx=x-6.6+i*2.66;sm(box(.24,3,.24),0xf5f4ef,cx,1.8,zf-2.05);C(cx,zf-2.05,.18)}
   for(const dx of [-4.4,0,4.4]){sm(box(1,2,.06),0x5a3d27,x+dx,1.3,zf-.03);for(const w of [-1.5,1.5])sm(box(1.2,.9,.06),0x37403c,x+dx+w,1.75,zf-.03)}
   const sg=new T3.Mesh(new T3.PlaneGeometry(6.4,.64),new T3.MeshBasicMaterial({map:smpT}));sg.position.set(x,2.72,zf-.06);sg.rotation.y=Math.PI;gS.add(sg);
   add(gS);gS.traverse(o=>{if(o.material&&!smpFx.mats.includes(o.material))smpFx.mats.push(o.material)});
   flat(14,4.3,0xcfc9b8,x,30.45,.03);flat(4.8,1,0xcfc9b8,x,28,.035);
   add(mesh(box(.8,.3,.8),0x9a958a,x,.15,30.6));add(mesh(new T3.CylinderGeometry(.05,.07,6.4,6),0xf5f4ef,x,3.2,30.6));C(x,30.6,.45);
   if(flagM){const f2=add(flagM.clone());f2.position.set(x,5.85,30.6)}
   const bx=x-5;for(const dx of [-1.9,1.9])add(mesh(box(.1,2.5,.1),0x6f7775,bx+dx,1.25,28.6));
   const bd=add(new T3.Mesh(new T3.PlaneGeometry(3.9,1.19),new T3.MeshBasicMaterial({map:smpB})));bd.position.set(bx,1.85,28.54);bd.rotation.y=Math.PI;
   add(mesh(box(4,1.29,.06),0x2b2f2c,bx,1.85,28.6));B(bx-2.05,28.5,bx+2.05,28.7);
   B(x-7,zf,x+7,zf+4.4);
   mr(x-7,zf,x+7,zf+4.4,'#f1ece0');mr(x-7.5,zf-2.4,x+7.5,zf,'#b8b2a2');mr(x-7,28.3,x+7,zf-2.4,'#cfc9b8')}
  /* Simpang di timur kantor desa: jalan ke utara menuju kampung sebelah, dan jalan rabat ke selatan menuju lapangan bola,
     seperti simpang di dekat kantor desa yang asli */
  flat(4.4,40.6,0x5d5f5c,91,-.1,.031);mr(88.8,-20.4,93.2,20,'#5d5f5c');
  flat(3,11.2,0xa9a69c,67,31.6,.03);mr(65.5,26,68.5,37.2,'#a9a69c');
  /* Lapangan sepak bola di seberang kantor desa: garis kapur, dua gawang besi, dan bola */
  {const x=80.75,z=32.25,L=22,D=8,ln=(w,d,lx,lz)=>flat(w,d,0xf1efe6,lx,lz,.026);
   flat(L,D,0x6fa24a,x,z,.02);
   ln(L-.6,.12,x,z-D/2+.3);ln(L-.6,.12,x,z+D/2-.3);ln(.12,D-.6,x-L/2+.3,z);ln(.12,D-.6,x+L/2-.3,z);ln(.12,D-.6,x,z);
   const ring=add(new T3.Mesh(new T3.RingGeometry(1.15,1.27,20).rotateX(-Math.PI/2),new T3.MeshBasicMaterial({color:0xf1efe6})));ring.position.set(x,.027,z);
   const netM=new T3.MeshBasicMaterial({color:0xf5f4ef,transparent:true,opacity:.35,side:T3.DoubleSide,depthWrite:false});
   for(const s of [-1,1]){
     ln(.12,3.6,x+s*(L/2-3.1),z);ln(2.8,.12,x+s*(L/2-1.7),z-1.8);ln(2.8,.12,x+s*(L/2-1.7),z+1.8);
     const gx=x+s*(L/2-.3),bx=gx+s*.6;
     for(const dz of [-1.3,1.3]){add(mesh(box(.12,1.4,.12),0xf5f4ef,gx,.7,z+dz));C(gx,z+dz,.12);add(mesh(box(.6,.06,.06),0xf5f4ef,gx+s*.3,1.38,z+dz))}
     add(mesh(box(.12,.12,2.72),0xf5f4ef,gx,1.4,z));
     const nb=add(new T3.Mesh(new T3.PlaneGeometry(2.6,1.4),netM));nb.position.set(bx,.7,z);nb.rotation.y=Math.PI/2;
     B(Math.min(gx,bx)+(s>0?.2:0),z-1.36,Math.max(gx,bx)-(s>0?0:.2),z+1.36);mr(Math.min(gx,bx),z-1.3,Math.max(gx,bx),z+1.3,'#f5f4ef')}
   add(mesh(new T3.IcosahedronGeometry(.17,0),0xf5f4ef,x+2.2,.17,z+.8));
   mr(x-L/2,z-D/2,x+L/2,z+D/2,'#6fa24a')}
  /* Gapura desa, batas timur area jelajah */
  {const x=95;for(const z of [18.6,27.4]){add(mesh(box(.9,4.6,.9),0xe8e4da,x,2.3,z));for(const y of [.9,2.7])add(mesh(box(.94,.6,.94),0xc8372d,x,y,z));add(mesh(box(1.1,.4,1.1),0xc8372d,x,4.8,z));B(x-.45,z-.45,x+.45,z+.45)}
   add(mesh(box(.7,1,9.6),0xe8e4da,x,4.5,23));const gt=signTex(160,16,['DESA TULUNG SINGKIP'],'#c8372d');
   for(const s of [-1,1]){const m=add(new T3.Mesh(new T3.PlaneGeometry(7.6,.76),new T3.MeshBasicMaterial({map:gt})));m.position.set(x+s*.36,4.5,23);m.rotation.y=s*Math.PI/2}
   mr(x-.5,18.2,x+.5,27.8,'#e8e4da')}
  /* Batas utara area timur: hutan di belakang rumah warga dan Kopdes */
  B(34,-60,130,-16);

  /* Penanda pos di atas kepala warga */
  const markM=new T3.MeshBasicMaterial({color:0xB9DB8F});
  /* Tanda kamera misi foto: ikon kamera berputar di atas lingkaran, hanya saat misi foto berjalan dan belum dipotret */
  const fotoMk=FOTO.map(f=>{const g=new T3.Group();g.position.set(f.x,1.25,f.z);add(g);
    g.add(mesh(box(.44,.28,.16),0x1d201e,0,0,0));g.add(mesh(box(.15,.07,.12),0x1d201e,-.1,.17,0));
    for(const z of [-1,1]){g.add(mesh(new T3.CylinderGeometry(.1,.1,.06,10).rotateX(Math.PI/2),0xF5F4EF,0,-.01,z*.1));g.add(mesh(new T3.CylinderGeometry(.065,.065,.02,10).rotateX(Math.PI/2),0xB9DB8F,0,-.01,z*.135))}
    const r=add(new T3.Mesh(new T3.RingGeometry(.7,.88,16).rotateX(-Math.PI/2),new T3.MeshBasicMaterial({color:0xF5F4EF,transparent:true,opacity:.55,depthWrite:false})));r.position.set(f.x,.05,f.z);
    g.visible=r.visible=false;return {g,r}});
  const marks=POSTS.map(p=>{const m=add(new T3.Mesh(new T3.OctahedronGeometry(.28,0),markM));m.position.set(p.x,2.4,p.z);
    const r=add(new T3.Mesh(new T3.RingGeometry(1.05,1.25,16).rotateX(-Math.PI/2),new T3.MeshBasicMaterial({color:0xB9DB8F,transparent:true,opacity:.45,depthWrite:false})));r.position.set(p.x,.05,p.z);return {m,r}});

  /* Warga desa: satu di tiap pos, dua berjalan */
  /* Sosialisasi KKN ITERA di seberang jalan, di antara rumah Mbah Sumi dan SMP: spanduk Aksara Peduli di tepi jalan, meja selebaran,
     mahasiswa berompi KKN dan berjas almamater berkerumun, beberapa warga ikut mendengarkan. Yang bisa diajak ngobrol hanya Cecep, ketua KKN (pos 11).
     Tata letaknya yang dulu di utara jalan, diputar setengah lingkaran di sekitar tikar (40,5, 29,4): spanduk, meja, dan mahasiswa menghadap jalan,
     warga yang mendengarkan berdiri di sisi jalan. Bagian belakang spanduk polos supaya tulisannya tidak terbaca terbalik. */
  const crowd=[];
  {const X=v=>71.5-v,Z=v=>45.5-v;
   flat(9.4,3.2,0xa58660,40.5,29.4,.016);mr(35.8,27.9,45.2,31,'#a58660');
   const kC=document.createElement('canvas');kC.width=192;kC.height=48;const kT=new T3.CanvasTexture(kC);kT.magFilter=T3.NearestFilter;const kIm={};
   const drawK=()=>{const g=kC.getContext('2d');g.fillStyle='#1E5B3A';g.fillRect(0,0,192,48);g.fillStyle='#B9DB8F';g.fillRect(0,0,192,2);g.fillRect(0,46,192,2);
     g.imageSmoothingEnabled=true;if(kIm.itera)g.drawImage(kIm.itera,5,8,32,32);if(kIm.bina)g.drawImage(kIm.bina,155,8,32,32);
     g.font='8px "Press Start 2P",monospace';g.textBaseline='top';g.textAlign='center';g.fillStyle='#F5F4EF';g.fillText('AKSARA PEDULI',96,9);
     g.fillStyle='#B9DB8F';g.fillText('SOSIALISASI',96,21);g.fillText('KKN ITERA',96,32);kT.needsUpdate=true};
   for(const k of ['itera','bina']){const im=new Image();im.onload=()=>{kIm[k]=im;drawK()};im.src=LOGO[k]}
   drawK();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(drawK);
   const kb=add(new T3.Mesh(new T3.PlaneGeometry(5.6,1.4),new T3.MeshBasicMaterial({map:kT})));kb.position.set(40.5,3.25,Z(14.95)-.02);kb.rotation.y=Math.PI;
   oc(add(mesh(box(5.64,1.44,.03),0x1a4d32,40.5,3.25,Z(14.95)+.01)));
   for(const x of [28.1,33.9]){add(mesh(new T3.CylinderGeometry(.06,.07,4.1,6),0xcdb27a,X(x),2.05,Z(14.95)));C(X(x),Z(14.95),.2)}
   add(mesh(box(1.4,.06,.62),0xe8e4da,X(34.3),.74,Z(15.75)));for(const [dx,dz] of [[-.62,-.25],[.62,-.25],[-.62,.25],[.62,.25]])add(mesh(box(.05,.72,.05),0x6a6f6c,X(34.3)+dx,.36,Z(15.75)+dz));
   for(let i=0;i<5;i++)add(mesh(box(.2,.02,.28),i%2?0xB9DB8F:0xf1efe6,X(33.85+i*.2),.78+i*.005,Z(15.7+(i%2)*.08)));add(mesh(box(.34,.26,.26),0xb08a5a,X(34.75),.9,Z(15.8)));B(X(35.05),Z(16.1),X(33.55),Z(15.4));
   for(const [look,x0,z0,f0,act] of [['kkn2',29.3,16.2,.3],['mhsj',30.2,15.6,.1],['kknj',31.9,15.6,-.2,'flyer'],['mhs',32.8,16.4,-.35,'mega'],['kkn3',28.2,15.5,.5],['mhsi',33.7,16.9,-.7,'flyer'],['kknj2',27.5,16.6,.75],['kkni',34.8,15.1,-.4],['mhsj2',29.1,15.2,.2],
       ['ani',28.8,17.35,Math.PI-.4,'listen'],['parman',33.4,17.55,Math.PI+.35,'listen'],['raka',29.9,17.75,Math.PI-.1,'listen']]){
     const x=X(x0),z=Z(z0),f=f0+Math.PI,o=makePerson(mesh,box,LOOK[look]);o.kid.position.set(x,0,z);o.kid.rotation.y=f;add(o.kid);C(x,z,.3);
     if(act==='mega'){o.armR.add(mesh(new T3.ConeGeometry(.1,.28,8,1,true).rotateX(Math.PI/2),0xe8e4da,0,-.5,.16));o.armR.rotation.x=-1.35}
     if(act==='flyer')o.armL.add(mesh(box(.16,.02,.22),0xf1efe6,0,-.5,.1));
     crowd.push({o,x,z,f,act,ph:x*1.7,look})}
  }
  /* Lapangan desa di seberang jalan: rumput lebih terang, gawang bambu di kedua ujung, anak-anak main layangan.
     Angin dari utara, jadi layangan terbang ke selatan di atas lapangan dan terlihat dari kamera yang menghadap utara. */
  {flat(24,9.6,0x6b9a45,12,32.4,.011);mr(0,27.6,24,37.2,'#6b9a45');
   for(const gx of [.7,23.3]){for(const dz of [-1.3,1.3]){add(mesh(box(.1,1.3,.1),0xcdb27a,gx,.65,32.4+dz));C(gx,32.4+dz,.14)}add(mesh(box(.1,.1,2.72),0xcdb27a,gx,1.3,32.4))}
   for(const [look,x,z,f] of [['lala',7.8,30.2,.12],['tio',16.4,30.5,-.18]]){
     const o=makePerson(mesh,box,LOOK[look]);o.kid.position.set(x,0,z);o.kid.rotation.y=f;add(o.kid);C(x,z,.3);
     o.armL.add(mesh(new T3.CylinderGeometry(.09,.09,.1,8).rotateZ(Math.PI/2),0x8d9592,0,-.5,.08));
     crowd.push({o,x,z,f,act:'kite',ph:x*1.7,look})}
   /* pagar bambu rendah di tepi selatan lapangan: batas jalan-jalan yang terlihat, bukan dinding tak terlihat */
   const P=[[-12.5,29.9],[-4.3,38.1],[30.3,38.1],[32.9,35.9]],posts=[],rails=[];
   for(let i=0;i<P.length-1;i++){const [x0,z0]=P[i],[x1,z1]=P[i+1],L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/2.2)),a=Math.atan2(z1-z0,x1-x0);
     for(let j=0;j<n;j++){const u=j/n;posts.push([x0+(x1-x0)*u,.45,z0+(z1-z0)*u])}
     for(const y of [.35,.7])rails.push([(x0+x1)/2,y,(z0+z1)/2,0,-a,0,L,1,1])}
   posts.push([32.9,.45,35.9]);inst(box(.1,.9,.1),0xcdb27a,posts);inst(box(1,.06,.06),0xb89a62,rails);mr(-4.3,38,30.3,38.2,'#cdb27a')
  }
  /* Halaman rumah Mbah Sumi: tumpukan daun kering dan keranjang kompos bambu */
  {for(let i=0;i<9;i++){const a=i*2.4,r=.15+(i%3)*.12;const m=add(mesh(box(.2,.03,.13),[0xa8743a,0xc9a24a,0x8a6a2a][i%3],30.85+Math.cos(a)*r,.03+(i%2)*.02,28.15+Math.sin(a)*r*.7));m.rotation.y=a}
   const pile=add(mesh(new T3.IcosahedronGeometry(.36,0),0x9a6a32,30.85,.07,28.15));pile.scale.set(1,.35,.8);
   add(mesh(new T3.CylinderGeometry(.42,.36,.72,8,1,true),0xb08a5a,34.5,.36,28.25,{side:T3.DoubleSide}));add(mesh(new T3.CylinderGeometry(.4,.4,.04,8),0x4a3a2a,34.5,.6,28.25));
   for(const y of [.18,.5])add(mesh(new T3.CylinderGeometry(.43,.43,.05,8,1,true),0x8a6a45,34.5,y,28.25,{side:T3.DoubleSide}));C(34.5,28.25,.48);mr(34.1,27.85,34.9,28.65,'#b08a5a')}
  /* Posko KKN ITERA di seberang masjid, menghadap jalan: rumah dua lantai bertembok semen dicat biru, lis putih antarlantai,
     balkon di lantai dua dengan spanduk posko, dan empat pilar merah dari tanah sampai atap. Di teras: meja logbook Nova.
     Di halaman: tong pilah sampah tiga warna (Bayu), dua motor anak KKN, dan Aan yang memotret. Selokan di depan halaman ditutup plat beton selebar halaman.
     Rumahnya bukan penghalang kamera. Kalau lantai dua, balkon, atau atap menutupi tokoh dari kamera, bagian atas itu memudar
     dan atapnya hilang; kalau lantai bawah ikut menutupi, lantai bawah juga memudar (poskoFx). Jadi kamera tidak perlu maju
     ke bawah balkon. Teras tidak dimasuki; Nova diajak ngobrol dari depan mejanya. */
  const V3=(a,b,c)=>new T3.Vector3(a,b,c);
  const poskoFx=[{mats:[],f:1,to:.3,box:[new T3.Box3(V3(-28.8,0,29.2),V3(-19.2,2.7,38.3))]},
    {mats:[],f:1,to:.18,roof:null,box:[new T3.Box3(V3(-28.8,2.68,28.7),V3(-19.2,6.3,38.3)),new T3.Box3(V3(-26.6,6.3,31),V3(-21.4,7.6,36))]},smpFx];
  {const x=-24,zf=31.6,w=9,d=6,zb=zf+d,zc=zf+d/2,H=2.8,BL=0x74a9dc,RD=0xb3352a,WT=0xf1efe6,z0=29.2,zm=(z0+zf)/2,dd=zf-z0,zp=29.45;
   const gL=new T3.Group(),gU=new T3.Group(),PL={name:'poskoL'},PU={name:'poskoU'},
     pa=(g,m)=>{g.add(m);return m},pl=(geo,c,px,py,pz)=>pa(gL,mesh(geo,c,px,py,pz,PL)),pm=(geo,c,px,py,pz,o)=>pa(gU,mesh(geo,c,px,py,pz,Object.assign({},o||{},PU)));
   flat(11.6,3.3,0xcfc9b8,x,27.55,.025);flat(w,dd,0xe4dccb,x,zm,.035);
   mr(x-5.8,25.9,x+5.8,z0,'#cfc9b8');mr(x-w/2,z0,x+w/2,zf,'#e4dccb');mr(x-w/2,zf,x+w/2,zb,'#74a9dc');
   pl(box(w,H,d),BL,x,H/2,zc);pm(box(w,H,d),BL,x,H*1.5,zc);pl(box(w+.06,.24,d+.06),0x9a958a,x,.12,zc);pm(box(w+.1,.16,d+.1),WT,x,H,zc);
   B(x-w/2,zf,x+w/2,zb);
   /* pintu dan jendela: depan dua lantai, samping satu per lantai */
   const fz=zf-.03;pl(box(1.1,2.1,.06),0x5a3d27,x,1.05,fz);pm(box(1.1,2.05,.06),0x37403c,x,H+1.12,fz);
   for(const dx of [-2.7,2.7])for(const y of [1.55,H+1.45]){const f=y<H?pl:pm;f(box(1.62,1.22,.04),WT,x+dx,y,zf-.02);f(box(1.4,1,.06),0x37403c,x+dx,y,fz-.01)}
   for(const sx of [-1,1])for(const y of [1.55,H+1.45]){const f=y<H?pl:pm;f(box(.04,1.22,1.62),WT,x+sx*(w/2+.02),y,zc);f(box(.06,1,1.4),0x37403c,x+sx*(w/2+.03),y,zc)}
   /* balkon: pelat lantai dua di atas teras, pagar besi putih, spanduk posko di pagar depan */
   pm(box(w+.2,.22,dd),0xd9d4c6,x,H,zm);
   const rl=[],ry=H+.11,O3=new T3.Object3D();
   for(let i=0;i<=22;i++)rl.push([x-w/2+.15+i*(w-.3)/22,z0+.07]);
   for(const sx of [-1,1])for(let i=1;i<5;i++)rl.push([x+sx*(w/2-.03),z0+.07+i*dd/5]);
   const bal=pa(gU,new T3.InstancedMesh(box(.05,.84,.05),mat(WT,PU),rl.length));
   rl.forEach(([bx,bz],i)=>{O3.position.set(bx,ry+.45,bz);O3.updateMatrix();bal.setMatrixAt(i,O3.matrix)});bal.castShadow=bal.receiveShadow=true;
   pm(box(w+.12,.07,.09),WT,x,ry+.9,z0+.07);for(const sx of [-1,1])pm(box(.09,.07,dd),WT,x+sx*(w/2-.03),ry+.9,zm);
   const sp=pa(gU,new T3.Mesh(new T3.PlaneGeometry(4.6,.7),new T3.MeshBasicMaterial({map:signTex(160,24,['POSKO KKN ITERA','AKSARA PEDULI 2026'],'#1E5B3A')})));
   sp.position.set(x,ry+.47,z0-.01);sp.rotation.y=Math.PI;pm(box(4.66,.76,.03),0x1a4d32,x,ry+.47,z0+.02);
   /* pilar merah dari tanah sampai atap, atap limasan menaungi balkon */
   for(const dx of [-4.2,-1.4,1.4,4.2]){pl(box(.34,H,.34),RD,x+dx,H/2,zp);pm(box(.34,H,.34),RD,x+dx,H*1.5,zp);C(x+dx,zp,.24)}
   poskoFx[1].roof=pm(hipRoof(10.4,9.6,1.9),0x9a4a32,x,H*2,(z0-.4+zb+.6)/2,{side:T3.DoubleSide});
   /* dinding teras setinggi pinggang di kiri kanan */
   for(const sx of [-1,1]){pl(box(.16,.9,dd),BL,x+sx*(w/2-.08),.45,zm);pl(box(.2,.06,dd),WT,x+sx*(w/2-.08),.92,zm);B(x+sx*(w/2-.16)-.08,z0,x+sx*(w/2-.16)+.08,zf)}
   [gL,gU].forEach((g,i)=>{add(g);g.traverse(o=>{if(o.material&&!poskoFx[i].mats.includes(o.material))poskoFx[i].mats.push(o.material)})});
   /* meja teras: laptop dan logbook Nova, kursinya di belakang meja */
   const tx=x-2.2;add(mesh(box(1.4,.06,.7),0x9c7a4f,tx,.76,30.45));for(const [ax,az] of [[-.62,-.28],[.62,-.28],[-.62,.28],[.62,.28]])add(mesh(box(.06,.74,.06),0x6b4a2b,tx+ax,.37,30.45+az));
   add(mesh(box(.42,.02,.3),0x2b2e33,tx,.8,30.6));const lp=add(mesh(box(.42,.28,.02),0x2b2e33,tx,.94,30.76));lp.rotation.x=-.2;
   add(mesh(box(.24,.02,.32),WT,tx-.45,.8,30.45));add(mesh(box(.1,.02,.02),0x2f6b3a,tx-.45,.815,30.4));
   add(mesh(box(.48,.06,.46),0x6b4a2b,tx,.45,31.15));add(mesh(box(.48,.5,.06),0x6b4a2b,tx,.72,31.4));
   B(tx-.72,30.08,tx+.72,30.82);
   /* pot tanaman di teras dan di balkon */
   for(const [px,py,pz] of [[x-3.7,0,31.1],[x+3.7,0,31.1],[x-3.4,ry,29.75],[x+1.9,ry,29.75]]){add(mesh(new T3.CylinderGeometry(.2,.15,.34,8),0x9a4a32,px,py+.17,pz));add(mesh(new T3.IcosahedronGeometry(.28,0),0x4c8a32,px,py+.48,pz));if(!py)C(px,pz,.24)}
   /* tong pilah sampah: hijau organik, kuning anorganik, merah residu */
   for(const [i,c] of [[0,0x2f6b3a],[1,0xd9a52a],[2,RD]]){const bx=x-4.7+i*.7;add(mesh(new T3.CylinderGeometry(.27,.23,.72,10),c,bx,.36,28.65));add(mesh(new T3.CylinderGeometry(.29,.29,.06,10),0x2b2e33,bx,.74,28.65));add(mesh(box(.2,.14,.02),WT,bx,.48,28.38))}
   B(x-5.02,28.36,x-3,28.94);
   /* dua motor anak KKN diparkir menghadap rumah */
   for(const [mx,mz,c] of [[x+4.5,28.1,0x2b3a52],[x+5.4,27.9,RD]]){const g=new T3.Group();g.position.set(mx,0,mz);g.rotation.y=-Math.PI/2;g.rotation.x=.06;add(g);
     g.add(mesh(box(1.1,.32,.26),c,0,.55,0));g.add(mesh(box(.6,.14,.3),0x1b1a17,-.15,.78,0));g.add(mesh(box(.28,.32,.3),c,.55,.74,0));
     g.add(mesh(box(.06,.36,.06),0x8d9592,.62,.98,0));g.add(mesh(box(.06,.06,.62),0x2b2e33,.6,1.16,0));
     for(const wx of [.62,-.6])g.add(mesh(new T3.CylinderGeometry(.3,.3,.12,8).rotateX(Math.PI/2),0x1a1a1a,wx,.3,0));
     B(mx-.22,mz-.95,mx+.22,mz+.95)}
   /* mahasiswi KKN bersandar di pagar balkon, melihat ke jalan */
   {const bx=x+2.7,bz=29.75,o=makePerson(mesh,box,LOOK.kknb);o.kid.position.set(bx,ry,bz);o.kid.rotation.y=Math.PI;add(o.kid);
    crowd.push({o,x:bx,z:bz,y:ry,f:Math.PI,act:'listen',ph:bx*1.7,look:'kknb'})}
  }
  const talkers=[];
  for(const p of POSTS){const o=makePerson(mesh,box,LOOK[p.npc.look]);o.kid.position.set(p.x,0,p.z);add(o.kid);talkers.push(Object.assign({id:p.id,post:p,o,x:p.x,z:p.z,ph:0},p.npc))}
  for(const w of WALKERS){const o=makePerson(mesh,box,LOOK[w.look]),[x,z]=w.path[0];o.kid.position.set(x,0,z);add(o.kid);talkers.push(Object.assign({o,x,z,seg:1,ph:0,walk:w},w))}
  for(const w of IDLERS){const o=makePerson(mesh,box,LOOK[w.look]),[x,z]=w.at;o.kid.position.set(x,0,z);o.kid.rotation.y=w.face;add(o.kid);talkers.push(Object.assign({o,x,z,ph:0,idle:w},w));
    if(w.sweep){const st=mesh(box(.04,.95,.04),0x8a6a45,.06,.42,.5);st.rotation.x=-.6;o.kid.add(st);const fan=mesh(box(.36,.24,.05),0xc9b27a,.06,.07,.78);fan.rotation.x=-.6;o.kid.add(fan)}
    /* papan catatan di tangan kiri Bang Agung */
    if(w.clip){const cb=mesh(box(.26,.03,.34),0x8a6a45,0,-.5,.12);cb.rotation.x=.75;o.armL.add(cb);cb.add(mesh(box(.21,.012,.26),0xf1efe6,0,.02,.01));cb.add(mesh(box(.12,.02,.04),0x8d9592,0,.025,-.15))}
    /* Lek Dodo: duduk di ember terbalik, joran menjulur ke atas kolam, pelampung di permukaan air; ember berisi lele di sampingnya */
    if(w.rod){const tk=talkers[talkers.length-1];add(mesh(new T3.CylinderGeometry(.19,.16,.4,8),0x2f6b3a,x,.2,z));
      add(mesh(new T3.CylinderGeometry(.17,.13,.27,8),0xb3352a,x+.1,.135,z+.62));add(mesh(new T3.CircleGeometry(.15,8).rotateX(-Math.PI/2),0x5c563f,x+.1,.25,z+.62));C(x+.1,z+.62,.22);
      const rod=new T3.Group();rod.position.set(.3,.65,.39);rod.rotation.x=.96;o.kid.add(rod);rod.add(mesh(new T3.CylinderGeometry(.012,.024,2.6,5).translate(0,1.3,0),0x6a4a2a,0,0,0));
      o.kid.add(mesh(box(.008,1.3,.008),0xe8e4da,.3,1.49,2.52));tk.flo=mesh(new T3.SphereGeometry(.05,6,4),0xc8372d,.3,.84,2.52);o.kid.add(tk.flo)}
    /* Aan: kamera bertali leher, diangkat ke depan muka saat memotret, turun ke dada kalau didekati. Lampu kilat menyala sesekali */
    if(w.cam){const tk=talkers[talkers.length-1],cg=new T3.Group();cg.position.set(0,1.13,.34);o.kid.add(cg);
      cg.add(mesh(box(.34,.2,.12),0x1d201e,0,0,0));cg.add(mesh(new T3.CylinderGeometry(.075,.085,.14,10).rotateX(Math.PI/2),0x2e3330,0,-.01,.12));
      cg.add(mesh(new T3.CylinderGeometry(.056,.056,.02,10).rotateX(Math.PI/2),0x7d9a96,0,-.01,.195));cg.add(mesh(box(.1,.05,.08),0x1d201e,-.08,.12,0));cg.add(mesh(box(.04,.03,.04),0xb3352a,.11,.115,0));
      const fl=new T3.Mesh(box(.1,.06,.02),new T3.MeshBasicMaterial({color:0xffffff}));fl.position.set(-.08,.12,.045);fl.visible=false;cg.add(fl);
      for(const sx of [-.1,.1])o.kid.add(mesh(box(.03,.24,.02),0x1d201e,sx,1,.165));tk.camG=cg;tk.camF=fl;tk.shot=2+rnd()*3;tk.camT=0}}
  for(const t of talkers)if(t.kite)t.o.armL.add(mesh(new T3.CylinderGeometry(.09,.09,.1,8).rotateZ(Math.PI/2),0x8d9592,0,-.5,.08));
  /* Layangan: wajik dua warna dengan ekor berpita, benang dari tangan anak yang melengkung sedikit */
  const kites=[],kHand=new T3.Vector3(),kTail=new T3.Vector3();
  {const owners=[talkers.find(t=>t.kite),...crowd.filter(c=>c.act==='kite')],KC=[[0xb3352a,0xf1efe6,6.6,6.4,.5],[0x2f6b3a,0xB9DB8F,5.5,5.7,-.7],[0xd9873a,0x3a3328,6.1,6.1,.9]];
   const strM=new T3.LineBasicMaterial({color:0xf1efe6}),w=.47,h=.58;
   const line=(n,m)=>{const geo=new T3.BufferGeometry();geo.setAttribute('position',new T3.BufferAttribute(new Float32Array(n*3),3));const l=new T3.Line(geo,m);l.frustumCulled=false;add(l);return l};
   owners.forEach((o,i)=>{const [c1,c2,ht,dist,side]=KC[i],g=new T3.Group();
     const tri=(a,b,c,col)=>{const geo=new T3.BufferGeometry();geo.setAttribute('position',new T3.Float32BufferAttribute([...a,...b,...c],3));geo.computeVertexNormals();
       const m=new T3.Mesh(geo,mat(col,{side:T3.DoubleSide,emissive:new T3.Color(col).multiplyScalar(.5).getHex()}));m.castShadow=true;g.add(m)};
     tri([0,h,0],[-w,.16,0],[0,0,0],c1);tri([0,h,0],[0,0,0],[w,.16,0],c2);tri([-w,.16,0],[0,-h*.85,0],[0,0,0],c2);tri([0,0,0],[0,-h*.85,0],[w,.16,0],c1);
     g.add(mesh(box(.03,h*1.85,.03),0x8a6a45,0,.07,.02));g.add(mesh(box(w*2.04,.03,.03),0x8a6a45,0,.16,.02));add(g);
     const bows=[2,4,6,7].map(()=>{const b=mesh(box(.2,.06,.03),c2);b.castShadow=false;add(b);return b});
     kites.push({o,g,str:line(16,strM),tail:line(8,new T3.LineBasicMaterial({color:c1})),bows,ht,dist,side,ph:i*2.1,pos:new T3.Vector3()})});
  }
  const ACT={};for(const t of talkers)ACT[t.id]=t;for(const c of crowd)ACT['c-'+c.look]=c;
  let chatQ=null,chatCd=3;
  const cat=(()=>{const g=new T3.Group(),up=new T3.Group(),head=new T3.Group(),tail=new T3.Group(),tip=new T3.Group(),OR=0xd9873a,DK=0xa85a22,WH=0xf1efe6,PK=0xd98a8a;
    g.add(up);up.add(mesh(box(.26,.22,.46),OR,0,.27,0));up.add(mesh(box(.2,.12,.12),WH,0,.22,.19));
    for(const z of [-.12,0,.12])up.add(mesh(box(.27,.03,.05),DK,0,.385,z));
    head.position.set(0,.42,.26);up.add(head);head.add(mesh(box(.3,.26,.24),OR));head.add(mesh(box(.18,.03,.05),DK,0,.135,-.02));
    for(const s of [-1,1]){head.add(mesh(box(.08,.1,.06),OR,s*.09,.17,-.02));head.add(mesh(box(.04,.06,.012),PK,s*.09,.16,.012))}
    const eyes=[-1,1].map(s=>{const e=mesh(box(.05,.06,.02),0x0e1411,s*.075,.035,.125);head.add(e);return e});
    head.add(mesh(box(.14,.08,.02),WH,0,-.055,.125));head.add(mesh(box(.04,.03,.02),PK,0,-.02,.137));
    tail.position.set(0,.33,-.22);up.add(tail);tail.add(mesh(box(.06,.06,.2).translate(0,0,-.1),OR));tip.position.set(0,0,-.2);tail.add(tip);tip.add(mesh(box(.06,.06,.17).translate(0,0,-.085),DK));
    const legs=[[-.08,.15],[.08,.15],[-.08,-.15],[.08,-.15]].map(([x,z])=>{const l=new T3.Group();l.position.set(x,.18,z);l.add(mesh(box(.07,.16,.07).translate(0,-.08,0),OR));l.add(mesh(box(.075,.04,.08),WH,0,-.16,.005));g.add(l);return l});
    g.scale.setScalar(1.1);const [x,z]=CAT.path[0];g.position.set(x,0,z);add(g);
    return Object.assign({g,up,head,tail,tip,eyes,legs,x,z,seg:1,ph:0,pose:'jalan',wait:0,petT:0,meowT:5,bub:null,cat:1},CAT)})();
  const hearts=[];let petArm=0;
  function pet(){if(rphase!=='jalan'||cat.petT>0)return;cat.petT=3.2;cat.wait=0;cat.bub={txt:'Purrr...',t:2.6};cat.meowT=10;petArm=1.4;
    store.elus=(store.elus||0)+1;save();sfx('meong');sfx('purr');
    for(let i=0;i<4;i++)hearts.push({x:cat.x+(rnd()-.5)*.5,z:cat.z+(rnd()-.5)*.5,t:-i*.28});
    say(store.elus>1?`Oyen senang dielus (${store.elus}x)`:'Oyen senang dielus')}

  /* Pemain */
  let PL=makePerson(mesh,box,LOOK[AVATARS[store.avatar].look]),me=PL.kid;add(me);me.position.set(-3,0,16);me.rotation.y=0;
  let tx=null,tz=null,walkPh=0,stepT=0,nearT=null,orbit=0,hop=0,jy=0,jv=0,air=false,land=0,wet=false,wade=0;
  /* Lompat: kecepatan awal dan gravitasi, tinggi puncak sekitar 0,85 */
  const JV=5.4,GRAV=17;
  function jump(){if(rphase!=='jalan'||air)return false;air=true;jv=JV;land=0;sfx('jump');return true}
  function setAvatar(){const pos=me.position.clone(),ry=me.rotation.y;scene.remove(me);PL=makePerson(mesh,box,LOOK[AVATARS[store.avatar].look]);me=PL.kid;me.position.copy(pos);me.rotation.y=ry;add(me);hop=.35}
  /* Kendaraan lewat. Lajur kiri: ke timur di z 21,5, ke barat di z 24,5. Berhenti dan membunyikan klakson kalau tokoh di depannya. */
  function vehicle(kind,col,look){
    const g=new T3.Group(),wh=[];let len,wid,top,rider=null;
    const wheel=(x,z,r)=>{const m=mesh(new T3.CylinderGeometry(r,r,r<.32?.12:.24,8).rotateX(Math.PI/2),0x1a1a1a,x,r,z);g.add(m);wh.push(m)};
    if(kind==='motor'){
      len=1.8;wid=.7;top=2.05;
      g.add(mesh(box(1.1,.32,.26),col,0,.55,0));g.add(mesh(box(.6,.14,.3),0x1b1a17,-.15,.78,0));g.add(mesh(box(.28,.32,.3),col,.55,.74,0));
      g.add(mesh(box(.06,.36,.06),0x8d9592,.62,.98,0));g.add(mesh(box(.06,.06,.62),0x2b2e33,.6,1.16,0));g.add(mesh(box(.06,.1,.12),0xfff2c0,.71,.8,0));
      wheel(.62,0,.3);wheel(-.6,0,.3);
      rider=makePerson(mesh,box,LOOK[look]);rider.kid.rotation.y=Math.PI/2;rider.kid.position.set(-.2,.4,0);rider.kid.scale.setScalar(.95);
      rider.legL.rotation.x=rider.legR.rotation.x=-1.3;rider.armL.rotation.x=rider.armR.rotation.x=-1.2;g.add(rider.kid);
    }else{
      len=kind==='pikap'?4.2:3.8;wid=1.8;top=2.2;
      g.add(mesh(box(len,.7,1.7),col,0,.72,0));
      if(kind==='pikap'){
        g.add(mesh(box(1.5,.8,1.66),col,1.15,1.45,0));g.add(mesh(box(.06,.5,1.5),0x2b3a44,1.91,1.5,0));
        for(const z of [-.83,.83])g.add(mesh(box(2.5,.45,.08),col,-.85,1.3,z));g.add(mesh(box(.08,.45,1.7),col,-2.06,1.3,0));
        g.add(mesh(box(.8,.5,.7),0xd9cfb0,-1.4,1.3,.35));g.add(mesh(box(.8,.5,.7),0xd9cfb0,-.5,1.3,-.3));g.add(mesh(new T3.IcosahedronGeometry(.38,0),0x5fa046,-1.5,1.45,-.4));g.add(mesh(new T3.IcosahedronGeometry(.32,0),0x4c8a32,-.4,1.4,.4));
      }else{
        g.add(mesh(box(2.2,.62,1.62),0x2b3a44,-.15,1.38,0));g.add(mesh(box(2.3,.1,1.68),col,-.15,1.73,0));
        for(const x of [-1.2,.9])g.add(mesh(box(.12,.62,1.66),col,x,1.38,0));
      }
      for(const z of [-.55,.55]){g.add(mesh(box(.06,.16,.3),0xfff2c0,len/2+.01,.85,z));g.add(mesh(box(.06,.16,.3),0xb3352a,-len/2-.01,.85,z))}
      for(const x of [len/2-.85,-len/2+.85])for(const z of [-.78,.78])wheel(x,z,.34);
    }
    return {g,wh,len,wid,top,rider};
  }
  const cars=[['mobil',0xb3352a,'',0,10,-30],['pikap',0xe8e4da,'',1,8.5,40],['motor',0x2b3a52,'ojek1',0,8.5,12],['motor',0xb3352a,'ojek2',1,7.5,-48],['mobil',0x2f6b3a,'',1,9.5,120],['motor',0x3a3328,'ojek3',0,9,70]].map(([kind,col,lk,lane,spd,x])=>{
    const o=vehicle(kind,col,lk),dir=lane?-1:1,z=lane?24.5:21.5;o.g.rotation.y=dir>0?0:Math.PI;o.g.position.set(x,0,z);add(o.g);
    return Object.assign(o,{kind,lane,dir,z,x,spd,v:spd,wait:0,honkT:0,greeted:false,bub:null,zo:0,zc:z})});
  /* Rombongan anak SD bersepeda pulang sekolah: muncul acak dari salah satu ujung jalan, berdua-dua di tepi kiri jalan.
     Berhenti dan membunyikan bel kalau tokoh menghalangi, menyapa kalau lewat dekat. Mobil menyalip agak ke tengah. */
  const SDL=['sd1','sd2','sd3','sd4','sd5','sd6','sd3','sd2'],BCOL=[0xb3352a,0x2f6b3a,0x3a3328,0xd9873a,0x8a96a0,0x7a2f3a,0x2b2e33,0x5fa046],BAG=[0xb3352a,0x2f6b3a,0x3a3f4a,0xd9873a,0x7a3b4a];
  const bikes=SDL.map((look,i)=>{const g=new T3.Group(),wh=[],col=BCOL[i],M=(geo,c,x,y,z,rz)=>{const m=mesh(geo,c,x,y,z);if(rz)m.rotation.z=rz;g.add(m);return m};
    for(const x of [-.46,.46])wh.push(M(new T3.CylinderGeometry(.27,.27,.05,10).rotateX(Math.PI/2),0x1a1a1a,x,.27,0));
    M(box(.8,.05,.05),col,.02,.56,0);M(box(.62,.05,.05),col,.08,.42,0,.6);M(box(.05,.44,.05),col,-.2,.47,0);M(box(.05,.52,.05),col,.42,.46,0,.22);
    M(box(.22,.05,.12),0x1b1a17,-.21,.72,0);M(box(.05,.26,.05),0x8d9592,.37,.8,0);M(box(.05,.05,.5),0x8d9592,.35,.93,0);
    if(i%2)M(box(.22,.16,.26),0xb08a5a,.58,.78,0);
    const r=makePerson(mesh,box,LOOK[look]);r.kid.rotation.y=Math.PI/2;r.kid.position.set(-.16,.38,0);r.armL.rotation.x=r.armR.rotation.x=-1.2;
    r.kid.add(mesh(box(.34,.38,.15),BAG[i%5],0,.7,-.23));g.add(r.kid);g.visible=false;add(g);
    return {g,wh,r,look,x:0,z:0,v:0,dir:1,on:false,ph:i*1.3,wob:i*2.3,bub:null,wave:0}});
  const groups=[];let bikeT=5+Math.random()*6;
  const BIKE_SAY=()=>pick(['Kring kring!','Duluan, '+addr()+'!','Ayo balapan!','Pulang sekolah, '+addr()+'!','Halo, '+addr()+'!']),BIKE_CHAT=['Ayo cepat!','Tunggu aku!','Balapan sampai masjid!','PR-nya sudah?','Besok bawa botol minum!'];
  function spawnBikes(){
    const free=bikes.filter(b=>!b.on).sort(()=>Math.random()-.5),n=Math.min(free.length,3+Math.floor(Math.random()*3));if(n<3)return false;
    const used=groups.map(g=>g.dir),dirs=[1,-1].filter(d=>!used.includes(d));if(!dirs.length)return false;
    const dir=pick(dirs),x0=clamp(me.position.x-dir*(40+Math.random()*12),-96,166);
    const gr={dir,x:x0,v:0,spd:3.2+Math.random()*.9,m:[],greeted:false,ringT:0,chatT:3+Math.random()*4,age:0};
    for(let i=0;i<n;i++){const b=free[i];b.on=true;b.g.visible=true;b.dir=dir;b.lane=dir>0?(i%2?21.28:20.78):(i%2?24.72:25.22);b.back=Math.floor(i/2)*1.95+(i%2)*.8;b.bub=null;b.wave=0;
      b.x=x0-dir*b.back;b.z=b.lane;b.g.rotation.y=dir>0?0:Math.PI;b.g.position.set(b.x,0,b.z);gr.m.push(b)}
    groups.push(gr);return true}
  function ride(dt){
    const p=me.position;
    if(rphase==='jalan'||rphase==='bicara'||rphase==='mading'){bikeT-=dt;if(bikeT<=0)bikeT=spawnBikes()?16+Math.random()*28:5}
    for(let gi=groups.length-1;gi>=0;gi--){const gr=groups[gi];let tgt=gr.spd;gr.age+=dt;
      for(const b of gr.m){const ah=(p.x-b.x)*gr.dir;
        if(Math.abs(p.z-b.z)<.85&&ah>-.3&&ah<4.5){tgt=Math.min(tgt,Math.max(0,(ah-1.2)*1.6));
          if(gr.ringT<=0&&rphase==='jalan'){gr.ringT=2.8;sfx('kring');b.bub={txt:pick(['Kring kring!','Permisi, '+addr()+'!','Awas, '+addr()+'!']),t:1.8}}}
        for(const v of cars)if(v.wait<=0&&v.dir===gr.dir&&Math.abs(v.zc-b.z)<v.wid/2+.35){const a=(v.x-b.x)*gr.dir-v.len/2;if(a>-.5&&a<5)tgt=Math.min(tgt,Math.max(0,(a-.9)*1.5))}}
      gr.v+=clamp(tgt-gr.v,-9*dt,2.2*dt);gr.x+=gr.v*gr.dir*dt;gr.ringT-=dt;
      let near=null,nd=99;
      for(const b of gr.m){const off=b.back+Math.sin(clock*.45+b.wob)*.3;b.x=gr.x-gr.dir*off;b.z=b.lane+Math.sin(clock*.8+b.wob)*.09;b.v=gr.v;
        b.g.position.set(b.x,0,b.z);b.g.rotation.y=(gr.dir>0?0:Math.PI)+Math.cos(clock*.8+b.wob)*.06*Math.min(1,gr.v);
        b.ph+=gr.v*dt*2.4;const sn=Math.sin(b.ph);b.r.legL.rotation.x=-1.05+sn*.5;b.r.legR.rotation.x=-1.05-sn*.5;
        for(const w of b.wh)w.rotation.z-=gr.v*dt/.27;
        if(b.bub){b.bub.t-=dt;if(b.bub.t<=0){b.bub=null;b.wave=0}}
        b.r.armL.rotation.x=b.wave?-2.7+Math.sin(clock*9)*.3:-1.2;
        const d=Math.hypot(p.x-b.x,p.z-b.z);if(d<nd){nd=d;near=b}}
      if(rphase==='jalan'&&near){
        if(!gr.greeted&&nd<5.5&&gr.v>1.5){gr.greeted=true;if(Math.random()<.85&&!near.bub){near.bub={txt:BIKE_SAY(),t:2.2};near.wave=1;sfx('kring');reply(pick(['Hati-hati, Dik!','Halo, Dik!','Pelan-pelan, Dik!']),.8)}}
        if(nd<16&&(gr.chatT-=dt)<=0){gr.chatT=4+Math.random()*5;const b=pick(gr.m);if(!b.bub)b.bub={txt:pick(BIKE_CHAT),t:2.2}}}
      const rear=Math.min(...gr.m.map(b=>(b.x-p.x)*gr.dir));
      if(rear>55||(gr.x-p.x)*gr.dir<-75||gr.x>168||gr.x<-98||gr.age>150){for(const b of gr.m){b.on=false;b.g.visible=false;b.bub=null}groups.splice(gi,1)}
    }
  }
  let meBub=null,meQ=null,humLv=0;
  const reply=(txt,d)=>{if(!meBub&&!meQ)meQ={txt,t:d}};
  function drive(dt){
    const p=me.position;humLv=0;
    for(const v of cars){
      if(v.wait>0){v.wait-=dt;if(v.wait<=0){v.g.visible=true;v.x=v.dir>0?-100:170;v.v=v.spd}continue}
      let tgt=v.spd;const ahead=(p.x-v.x)*v.dir-v.len/2;
      if(Math.abs(p.z-v.zc)<1.7&&ahead>-.6&&ahead<13){tgt=Math.min(tgt,Math.max(0,(ahead-1.8)*1.5));
        if(ahead<9&&v.honkT<=0&&rphase==='jalan'){v.honkT=3;sfx(v.kind==='motor'?'tin':'honk');v.bub={txt:'Awas, '+addr()+'!',t:1.8}}}
      for(const o of cars)if(o!==v&&o.wait<=0&&o.lane===v.lane){const a=(o.x-v.x)*v.dir-(o.len+v.len)/2;if(a>0&&a<10)tgt=Math.min(tgt,Math.max(0,(a-1.5)*1.6))}
      /* rombongan sepeda searah: menyalip sedikit ke tengah kalau lajur lawan kosong, kalau tidak ikut pelan di belakangnya */
      let want=0;for(const b of bikes)if(b.on&&b.dir===v.dir){const a=(b.x-v.x)*v.dir;if(a>-v.len/2-1.6&&a<v.len/2+12){
        if(Math.abs(v.zo)>.3||!cars.some(o=>o.dir!==v.dir&&o.wait<=0&&Math.abs(o.x-v.x)<18))want=v.dir;else if(a>0)tgt=Math.min(tgt,b.v+Math.max(0,(a-v.len/2-2)*1.2))}}
      v.zo+=(want-v.zo)*Math.min(1,dt*2.5);v.zc=v.z+v.zo;v.g.position.z=v.zc;
      v.v+=clamp(tgt-v.v,-14*dt,5*dt);v.x+=v.v*v.dir*dt;v.honkT-=dt;v.g.position.x=v.x;
      for(const w of v.wh)w.rotation.z-=v.v*dt/w.position.y;
      if(v.dir>0?v.x>170:v.x<-100){v.g.visible=false;v.wait=1+Math.random()*5;v.bub=null;continue}
      const dx=Math.abs(p.x-v.x),dz=Math.abs(p.z-v.z),d=Math.hypot(dx,dz);
      humLv=Math.max(humLv,(v.kind==='motor'?.16:.12)*Math.pow(Math.max(0,1-d/18),2)*(.35+.65*v.v/v.spd));
      if(!v.greeted&&dx<6&&dz<7&&v.v>2&&rphase==='jalan'){v.greeted=true;if(!v.bub&&Math.random()<.8){v.bub={txt:pick(GREET).replace('{a}',addr()),t:2.2};if(v.honkT<=0){sfx(v.kind==='motor'?'tin':'honk');v.honkT=1.5}reply(pick(REPLY),.7)}}
      if(dx>30)v.greeted=false;
      if(v.bub){v.bub.t-=dt;if(v.bub.t<=0)v.bub=null}
      if(v.rider)v.rider.armL.rotation.x=v.bub?-2.7+Math.sin(clock*9)*.3:-1.2;
    }
  }
  const camPos=new T3.Vector3(),look=new T3.Vector3(),lookCur=new T3.Vector3(-3,1,16);
  /* Kamera tidak boleh terhalang pagar atau dinding: sinar dari titik pandang ke kamera,
     kalau kena, kamera maju ke depan penghalang lalu naik supaya tetap melihat tokoh */
  const ocRay=new T3.Raycaster(),ocD=new T3.Vector3(),ocA=new T3.Vector3(),ocB=new T3.Vector3();
  const clearFrac=(from,to)=>{ocD.subVectors(to,from);const L=ocD.length();if(L<1e-3)return 1;ocD.divideScalar(L);ocRay.set(from,ocD);ocRay.far=L;
    const h=ocRay.intersectObjects(occ,false);return h.length?Math.max(0,(h[0].distance-.4)/L):1};
  /* naiknya kamera dibatasi penghalang di atasnya, misalnya pelat balkon posko KKN, supaya kamera tidak masuk ke dalam pelat */
  const ocU=new T3.Vector3();
  const fxR=new T3.Ray(),fxD=new T3.Vector3(),fxV=new T3.Vector3();
  const unblock=(from,to)=>{const f=clearFrac(from,to);if(f>=1)return 1;const L=from.distanceTo(to);to.lerpVectors(from,to,f);const d=L*f;
    if(d<3){const up=(3-d)*.9;ocU.copy(to);ocU.y+=up+.4;to.y+=Math.min(up,clearFrac(to,ocU)*(up+.4))}return f};
  const pushBox=(p,pr,x0,z0,x1,z1)=>{const cx=Math.max(x0,Math.min(p.x,x1)),cz=Math.max(z0,Math.min(p.z,z1)),dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);
    if(d<pr){if(d>1e-4){p.x=cx+dx/d*pr;p.z=cz+dz/d*pr}else{const l=p.x-x0,r=x1-p.x,t=p.z-z0,b=z1-p.z,mn=Math.min(l,r,t,b);if(mn===l)p.x=x0-pr;else if(mn===r)p.x=x1+pr;else if(mn===t)p.z=z0-pr;else p.z=z1+pr}}};
  /* batas selatan: lapangan desa (x -4 sampai 30) sampai z 37,5, di barat 29,5 sebelum bukit (tepat di depan teras posko KKN), di timur 35,5 */
  const zMax=x=>x<-12?29.5:x<-4?29.5+(x+12):x<30?37.5:x<32?37.5-(x-30):35.5;
  const resolve=()=>{const p=me.position,pr=.35;
    for(const s of solids){
      if(s.c){const dx=p.x-s.x,dz=p.z-s.z,d=Math.hypot(dx,dz),m=s.r+pr;if(d<m&&d>1e-4){p.x=s.x+dx/d*m;p.z=s.z+dz/d*m}}
      else pushBox(p,pr,s.x0,s.z0,s.x1,s.z1);
    }
    for(const v of cars)if(v.wait<=0)pushBox(p,pr,v.x-v.len/2,v.zc-v.wid/2,v.x+v.len/2,v.zc+v.wid/2);
    for(const b of bikes)if(b.on)pushBox(p,pr,b.x-.62,b.z-.24,b.x+.62,b.z+.24);
    for(const t of talkers){const dx=p.x-t.x,dz=p.z-t.z,d=Math.hypot(dx,dz),m=.38+pr;if(d<m&&d>1e-4){p.x=t.x+dx/d*m;p.z=t.z+dz/d*m}}
    {const dx=p.x-cat.x,dz=p.z-cat.z,d=Math.hypot(dx,dz),m=.26+pr;if(d<m&&d>1e-4){p.x=cat.x+dx/d*m;p.z=cat.z+dz/d*m}}
    p.x=Math.max(-34,Math.min(94,p.x));p.z=Math.max(-24,Math.min(zMax(p.x),p.z));
  };
  const turn=(o,want,k)=>{let d=want-o.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));o.rotation.y+=d*Math.min(1,k)};
  const ray=new T3.Raycaster(),gplane=new T3.Plane(new T3.Vector3(0,1,0),0),hit=new T3.Vector3(),ndc=new T3.Vector2();
  function tap(e){const b=glc.getBoundingClientRect();ndc.set((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height*2-1));ray.setFromCamera(ndc,cam);
    if(ray.intersectObject(cat.g,true).length){if(cat===nearT)pet();else{tx=cat.x;tz=cat.z}return}
    if(ray.intersectObject(MD.g,true).length){if(MD===nearT)openMading();else{tx=MD.x+MD.nx*1.2;tz=MD.z+MD.nz*1.2}return}
    for(const t of talkers)if(ray.intersectObject(t.o.kid,true).length){if(t===nearT)talkTo(t);else{tx=t.x;tz=t.z}return}
    if(ray.ray.intersectPlane(gplane,hit)){tx=hit.x;tz=hit.z}}
  const inside=()=>me.position.x>-16&&me.position.x<10&&me.position.z>-18&&me.position.z<-1;
  function update(dt){
    const walking=rphase==='jalan';
    let vx=0,vz=0,mag=0;
    if(!walking)tx=null;
    if(walking){
      camS.yaw+=(K.e-K.q)*dt*1.8;
      let ix=K.r-K.l,iz=K.u-K.d;if(joy.on){ix=joy.x;iz=-joy.y}
      const il=Math.hypot(ix,iz);
      if(il>.2){tx=null;mag=Math.min(1,il);ix/=il;iz/=il;const cy=Math.cos(camS.yaw),sy=Math.sin(camS.yaw);vx=cy*ix-sy*iz;vz=-sy*ix-cy*iz}
      else if(tx!==null){const dx=tx-me.position.x,dz=tz-me.position.z,d=Math.hypot(dx,dz);if(d<.25)tx=null;else{vx=dx/d;vz=dz/d;mag=1}}
    }
    const moving=mag>0,spd=4.6*mag*(wet?.6:1);
    if(moving){const ox=me.position.x,oz=me.position.z;me.position.x+=vx*spd*dt;me.position.z+=vz*spd*dt;resolve();
      if(tx!==null&&Math.hypot(me.position.x-ox,me.position.z-oz)<spd*dt*.2)tx=null;
      /* melangkahi bibir selokan: lompatan kecil */
      if(!air&&hop<=0&&((ditchX(me.position.x)&&CURB.some(c=>(oz-c)*(me.position.z-c)<0))||(ditchSX(me.position.x)&&CURB_S.some(c=>(oz-c)*(me.position.z-c)<0))))hop=.35;
      turn(me,Math.atan2(vx,vz),dt*14);
      walkPh+=dt*11*Math.max(.55,mag)*(air?.35:1);stepT-=dt;if(stepT<=0&&!air){if(wet){stepT=.36;sfx('kecipak');ripple(me.position.x,me.position.z)}else{stepT=.3;sfx('step')}}}
    else walkPh+=(Math.round(walkPh/Math.PI)*Math.PI-walkPh)*Math.min(1,dt*10);
    const sw=Math.sin(walkPh)*.7;PL.legL.rotation.x=sw;PL.legR.rotation.x=-sw;PL.armL.rotation.x=-sw*.8;PL.armR.rotation.x=sw*.8;
    if(air){jv-=GRAV*dt;jy+=jv*dt;if(jy<=0){jy=0;jv=0;air=false;land=.18;sfx('land')}}
    if(air){const up=Math.max(0,Math.min(1,jv/JV));PL.legL.rotation.x=-.75;PL.legR.rotation.x=.45;PL.armL.rotation.x=-2.3-up*.4;PL.armR.rotation.x=-2.3-up*.4;me.position.y=jy}
    else if(hop>0){hop-=dt;me.position.y=Math.max(0,Math.sin(hop/.35*Math.PI))*.4}else me.position.y=moving?Math.abs(Math.sin(walkPh))*.06:0;
    /* di dalam selokan kaki terendam air */
    {const w=!air&&ditchAt(me.position.x,me.position.z);if(w&&!wet){sfx('splash');ripple(me.position.x,me.position.z)}wet=w;
      wade+=((wet&&hop<=0?-.13:0)-wade)*Math.min(1,dt*12);me.position.y+=wade}
    for(const r of ripples)if(r.t>0){r.t-=dt;const u=1-r.t/.8;r.m.scale.setScalar(1+u*1.8);r.m.material.opacity=.7*(1-u);if(r.t<=0)r.m.visible=false}
    if(petArm>0){petArm-=dt;PL.armR.rotation.x=-1.15+Math.sin(clock*11)*.28;if(!moving)turn(me,Math.atan2(cat.x-me.position.x,cat.z-me.position.z),dt*10)}
    if(land>0){land=Math.max(0,land-dt);const q=Math.sin(land/.18*Math.PI)*.16;me.scale.set(1+q*.5,1-q,1+q*.5)}else if(me.scale.y!==1)me.scale.set(1,1,1);
    /* tujuan misi didahulukan kalau ada warga lain yang sama dekat, misalnya Bu Ani yang lewat di depan Bang Agung */
    nearT=null;let bd=9;const qt=qCur();for(const t of talkers){const d=Math.hypot(t.x-me.position.x,t.z-me.position.z),dd=d-(qt&&qt.to.includes(t.id)?.8:0);if(d<(t.post?2.6:1.8)&&dd<bd){bd=dd;nearT=t}}
    {const d=Math.hypot(cat.x-me.position.x,cat.z-me.position.z);if(d<1.5&&d<bd){bd=d;nearT=cat}}
    {const d=Math.hypot(MD.x-me.position.x,MD.z-me.position.z);if(d<2.1&&d<bd){bd=d;nearT=MD}}
    if(qt&&qt.ev==='foto')for(const f of FOTO){if(fotoDone(f.i))continue;const d=Math.hypot(f.x-me.position.x,f.z-me.position.z);if(d<1.5&&d-.8<bd){bd=d-.8;nearT=f}}
    const talking=talk?talk.t:null,line=talk?talk.lines[talk.i]:null,typing=line&&talk.n<line[1].length;
    /* Warga memanggil minta bantuan: balon teks di atas kepala, paling banyak dua sekaligus */
    const calling=rphase==='jalan';let nb=0;
    for(const t of talkers){if(t.bub){t.bub.t-=dt;if(t.bub.t<=0||!calling||t===nearT)t.bub=null;else nb++}}
    if(calling)for(const t of talkers){
      if(t===nearT||t.bub)continue;const d=Math.hypot(t.x-me.position.x,t.z-me.position.z);if(d>16)continue;
      if(t.callT==null)t.callT=1+rnd()*4;t.callT-=dt;if(t.callT>0)continue;
      if(nb>=2){t.callT=1.2;continue}
      const s=callText(t),o=SOLO[t.id],solo=!!o&&(!s||rnd()<(t.talked?.75:.35)),txt=solo?pick(o):s;
      if(txt){t.bub={txt,t:3.2,call:!solo};nb++;if(!solo){sfx('hey');if(d<11)reply(replyTo(t),1)}}
      t.callT=t.talked?24+rnd()*10:7+rnd()*5;
    }
    /* Obrolan antarwarga soal program: dua warga yang berdekatan bergantian bicara kalau pemain ada di dekat mereka */
    for(const c of crowd){if(c.bub){c.bub.t-=dt;if(c.bub.t<=0||!calling)c.bub=null}if(c.hold>0)c.hold-=dt}
    const free=a=>a!==nearT&&a!==talking&&!a.bub;
    if(chatQ){chatQ.t-=dt;if(chatQ.t<=0){const b=chatQ.b;if(calling&&free(b))b.bub={txt:chatQ.txt,t:3.4,to:chatQ.a};chatQ=null}}
    if(calling&&!chatQ&&(chatCd-=dt)<=0){
      const ok=CHATS.filter(c=>{const a=ACT[c.a],b=ACT[c.b];return a&&b&&free(a)&&free(b)&&Math.hypot(a.x-b.x,a.z-b.z)<c.r&&Math.hypot(a.x-me.position.x,a.z-me.position.z)<14});
      if(ok.length){const c=pick(ok),a=ACT[c.a],b=ACT[c.b];c.i=c.i==null?Math.floor(rnd()*c.l.length):(c.i+1)%c.l.length;const [la,lb]=c.l[c.i];
        a.bub={txt:la,t:4.4,to:b};a.hold=b.hold=7;a.with=b;b.with=a;chatQ={b,a,txt:lb,t:2.2};chatCd=6+rnd()*5}
      else chatCd=1.2}
    if(rphase!=='jeda'){drive(dt);ride(dt)}
    if(meQ){meQ.t-=dt;if(meQ.t<=0){if(calling)meBub={txt:meQ.txt,t:1.8};meQ=null}}
    if(meBub){meBub.t-=dt;if(meBub.t<=0||!calling)meBub=null}
    for(const t of talkers){const k=t.o.kid,chat=t.hold>0&&t.with,focus=t===nearT||t===talking||(!!t.bub&&!t.bub.to);
      if(t.hold>0)t.hold-=dt;
      if(t.walk&&!focus&&!chat){const [gx,gz]=t.walk.path[t.seg],dx=gx-t.x,dz=gz-t.z,d=Math.hypot(dx,dz);
        if(d<.1)t.seg=(t.seg+1)%t.walk.path.length;else{const s=Math.min(d,t.walk.spd*dt);t.x+=dx/d*s;t.z+=dz/d*s;turn(k,Math.atan2(dx,dz),dt*8);t.ph+=dt*9}}
      else{t.ph+=(Math.round(t.ph/Math.PI)*Math.PI-t.ph)*Math.min(1,dt*10);turn(k,t.rod?t.face:focus?Math.atan2(me.position.x-t.x,me.position.z-t.z):chat?Math.atan2(t.with.x-t.x,t.with.z-t.z):t.face||0,dt*6)}
      const s2=Math.sin(t.ph)*.6;t.o.legL.rotation.x=t.sit?-1.45:s2;t.o.legR.rotation.x=t.sit?-1.45:-s2;t.o.armL.rotation.x=-s2*.7;
      t.o.armR.rotation.x=t===talking&&line[0]===0&&typing?-.9+Math.sin(clock*9)*.35:(t===nearT&&!talking)||(t.bub&&t.bub.call)?-2.6+Math.sin(clock*7)*.3:t.bub?-.9+Math.sin(clock*9)*.35:t.idle&&!t.sit?-.45+Math.sin(clock*2.2+t.x*3)*.4:s2*.7;
      k.position.set(t.x,t.sit?.06:t.walk&&!focus?Math.abs(Math.sin(t.ph))*.05:0,t.z);
      if(t.kite)t.o.armL.rotation.x=(t===nearT&&!talking)||(t.bub&&t.bub.call)?-2.5+Math.sin(clock*7)*.3:-.95;
      if(t.sweep){const a=Math.sin(clock*3.1+t.x);if(!focus&&!chat){t.o.armR.rotation.x=t.o.armL.rotation.x=-.7+a*.1;turn(k,t.face+a*.38,dt*8)}else t.o.armR.rotation.x=t.o.armL.rotation.x=-.55}
      if(t.clip)t.o.armL.rotation.x=-.75;
      if(t.camG){const shoot=!focus&&!chat,kk=Math.min(1,dt*6);t.camG.position.y+=((shoot?1.13:.8)-t.camG.position.y)*kk;t.camG.position.z+=((shoot?.34:.25)-t.camG.position.z)*kk;
        if(shoot){t.o.armL.rotation.x=t.o.armR.rotation.x=-1.85;if((t.shot-=dt)<=0){t.shot=3+rnd()*4;t.camT=.09}}t.camT-=dt;t.camF.visible=t.camT>0}
      /* pelampung bergoyang pelan, sesekali tenggelam sebentar seperti disambar lele */
      if(t.rod){t.o.armR.rotation.x=t.o.armL.rotation.x=-1;t.flo.position.y=.84+Math.sin(clock*2.1+t.x)*.012-(Math.sin(clock*.7)>.95?.05:0)}
    }
    for(const c of crowd){const a=clock*1.9+c.ph,o=c.o;
      turn(o.kid,c.hold>0&&c.with?Math.atan2(c.with.x-c.x,c.with.z-c.z):c.f,dt*5);
      if(c.act==='kite')o.armR.rotation.x=-2.1;else if(c.act==='mega')o.armR.rotation.x=-1.35+Math.sin(a*3)*.06;else o.armR.rotation.x=c.bub?-.9+Math.sin(clock*9)*.35:c.act==='listen'?-.1+Math.sin(a)*.08:-.35+Math.sin(a)*.3;
      o.armL.rotation.x=c.act==='kite'?(c.bub?-1.6+Math.sin(clock*8)*.25:-.95):c.act==='flyer'?-.9+Math.sin(a*.7)*.1:c.act==='listen'?.1:Math.sin(a+1)*.15;o.kid.position.y=(c.y||0)+Math.abs(Math.sin(a*.5))*.02}
    /* Layangan: naik turun dan bergoyang, ditarik-ulur dari tangan; benang melengkung, ekor melambai searah angin */
    for(const k of kites){const o=k.o,a=clock*.8+k.ph,tug=Math.sin(clock*2.3+k.ph*1.7);
      o.o.armR.rotation.x=-2.1+tug*.14;o.o.armR.updateWorldMatrix(true,false);kHand.set(0,-.5,.06).applyMatrix4(o.o.armR.matrixWorld);
      k.pos.set(o.x+k.side+Math.sin(a*.7)*.8,k.ht+Math.sin(a)*.4-tug*.18,o.z+k.dist+Math.cos(a*.5)*.5);
      k.g.position.copy(k.pos);k.g.lookAt(kHand);k.g.rotateZ(Math.sin(a*1.3)*.3);k.g.rotateX(-.3);
      const sp=k.str.geometry.attributes.position,sag=.5+.25*(1-tug);
      for(let i=0;i<16;i++){const u=i/15;sp.setXYZ(i,kHand.x+(k.pos.x-kHand.x)*u,kHand.y+(k.pos.y-kHand.y)*u-sag*4*u*(1-u),kHand.z+(k.pos.z-kHand.z)*u)}sp.needsUpdate=true;
      kTail.set(0,-.49,0);k.g.localToWorld(kTail);
      const tp=k.tail.geometry.attributes.position,dx=k.pos.x-kHand.x,dz=k.pos.z-kHand.z,dl=Math.hypot(dx,dz)||1;
      for(let i=0;i<8;i++){const wv=Math.sin(clock*4.2-i*.9+k.ph)*.06*i;tp.setXYZ(i,kTail.x+dx/dl*i*.24-dz/dl*wv,kTail.y-i*.19,kTail.z+dz/dl*i*.24+dx/dl*wv)}tp.needsUpdate=true;
      [2,4,6,7].forEach((n,j)=>{k.bows[j].position.set(tp.getX(n),tp.getY(n),tp.getZ(n));k.bows[j].rotation.y=Math.atan2(dx,dz)+Math.PI/2})}
    /* Oyen: jalan berkeliling, sesekali duduk atau menjilat kaki, berhenti dan menoleh kalau didekati, mendengkur kalau dielus */
    {const c=cat,dp=Math.hypot(me.position.x-c.x,me.position.z-c.z),toMe=Math.atan2(me.position.x-c.x,me.position.z-c.z),kk=Math.min(1,dt*8);let mv=false;
     if(c.petT>0){c.petT-=dt;c.pose='elus';turn(c.g,toMe,dt*4);if(c.petT<=0){c.pose='duduk';c.wait=2.5}}
     else if(dp<1.7&&walking){if(c.pose==='jalan')c.pose='diri';turn(c.g,toMe,dt*5)}
     else if(c.wait>0)c.wait-=dt;
     else{const [gx,gz]=c.path[c.seg],dx=gx-c.x,dz=gz-c.z,d=Math.hypot(dx,dz);c.pose='jalan';
       if(d<.08){c.seg=(c.seg+1)%c.path.length;if(rnd()<.5){c.wait=2.5+rnd()*5;c.pose=pick(['duduk','duduk','jilat','diri'])}}
       else{const s=Math.min(d,1.25*dt);c.x+=dx/d*s;c.z+=dz/d*s;turn(c.g,Math.atan2(dx,dz),dt*8);c.ph+=dt*13;mv=true}}
     if(!mv)c.ph+=(Math.round(c.ph/Math.PI)*Math.PI-c.ph)*kk;
     const low=c.pose==='duduk'||c.pose==='jilat'||c.pose==='elus';
     c.up.position.y+=((low?-.13:mv?Math.abs(Math.sin(c.ph))*.015:0)-c.up.position.y)*kk;
     c.legs.forEach((l,i)=>{l.scale.y+=((low?.3:1)-l.scale.y)*kk;l.rotation.x=mv?Math.sin(c.ph+(i===0||i===3?0:Math.PI))*.55:0});
     const shut=c.pose==='elus'||Math.sin(clock*.9+1)>.985;for(const e of c.eyes)e.scale.y=shut?.25:1;
     c.head.rotation.x+=((c.pose==='jilat'?.35+Math.sin(clock*8)*.12:c.pose==='elus'?-.25:0)-c.head.rotation.x)*kk;
     c.head.rotation.y+=((c.pose==='jilat'?.5:c.pose==='diri'?Math.sin(clock*1.3)*.25:0)-c.head.rotation.y)*kk;
     c.tail.rotation.x+=((c.pose==='elus'?.35:low?.12:mv?.9:1.15)-c.tail.rotation.x)*Math.min(1,dt*5);
     c.tail.rotation.y=Math.sin(clock*(c.pose==='elus'?2:3.2))*(c.pose==='elus'?.5:.3);c.tip.rotation.x=low?.1:.7;
     c.g.position.set(c.x,0,c.z);
     if(walking&&dp<8&&c.petT<=0){c.meowT-=dt;if(c.meowT<=0&&!c.bub){c.bub={txt:pick(['Meong!','Miaw?','Meooong~']),t:1.8};sfx('meong');c.meowT=9+rnd()*9}}
     if(c.bub){c.bub.t-=dt;if(c.bub.t<=0||!walking)c.bub=null}
     for(let i=hearts.length-1;i>=0;i--){hearts[i].t+=dt;if(hearts[i].t>1.4)hearts.splice(i,1)}}
    if(talking){turn(me,Math.atan2(talking.x-me.position.x,talking.z-me.position.z),dt*8);if(line[0]===1&&typing)PL.armR.rotation.x=-.9+Math.sin(clock*9)*.35}
    /* saat memotret, tanda pos dan tanda kamera disembunyikan supaya fotonya bersih */
    const shooting=rphase==='foto';
    marks.forEach((k,i)=>{const n=nearT&&nearT.post===POSTS[i];k.m.position.y=2.4+Math.sin(clock*2.4+i)*.15;k.m.rotation.y=clock*1.6;k.m.scale.setScalar(n?1.3:1);k.m.visible=!shooting&&!(talking&&talking.post===POSTS[i]);k.r.visible=!shooting;k.r.material.opacity=n?.85:.4});
    {const fq=qCur(),fon=!!fq&&fq.ev==='foto'&&!shooting;fotoMk.forEach((k,i)=>{const v=fon&&!fotoDone(i);k.g.visible=k.r.visible=v;
      if(v){k.g.position.y=1.25+Math.sin(clock*2.4+i)*.12;k.g.rotation.y=clock*1.6;k.r.material.opacity=nearT===FOTO[i]?.9:.5}})}
    me.visible=!shooting;
    ledM.color.setHex(Math.sin(clock*4)>0?0xB9DB8F:0x3a4a2a);
    if(flagG){const a=flagG.attributes.position;for(let i=0;i<a.count;i++){const x=flag0[i*3];a.setZ(i,Math.sin(clock*5-x*3)*.13*x)}a.needsUpdate=true}
    netMat.opacity+=((inside()?.08:.45)-netMat.opacity)*Math.min(1,dt*6);
    /* Kamera: putar di judul, dekat saat ngobrol, selebihnya bebas */
    const p=me.position;
    if(rphase==='title'||rphase==='muat'||rphase==='intro'){orbit+=dt*.3;const ya=Math.sin(orbit)*.9;camPos.set(p.x+Math.sin(ya)*6.2,2.9,p.z+Math.cos(ya)*6.2);look.set(p.x,.15,p.z);turn(me,ya,dt*4)}
    /* Mading: tokoh menepi ke sisi barat papan (menjauh dari Mbak Rina), kamera meluncur ke depan papan */
    else if(rphase==='mading'){const dx=MD.sx-p.x,dz=MD.sz-p.z,d=Math.hypot(dx,dz);if(d>.04){const st=Math.min(d,dt*3.2);p.x+=dx/d*st;p.z+=dz/d*st;walkPh+=dt*16}
      turn(me,Math.atan2(MD.x-p.x,MD.z-p.z),dt*8);camPos.set(MD.x+MD.nx*2.25,MD.y+.05,MD.z+MD.nz*2.25);look.set(MD.x,MD.y,MD.z)}
    else if(rphase==='foto'&&fotoS){const f=fotoS,dx=f.x-f.at[0],dz=f.z-f.at[2],dl=Math.hypot(dx,dz)||1;
      camPos.set(f.x+dx/dl*.4,1.6,f.z+dz/dl*.4);look.set(f.at[0]+Math.sin(clock*1.3)*.04,f.at[1]+Math.sin(clock*1.9)*.03,f.at[2]);turn(me,Math.atan2(-dx,-dz),dt*8)}
    /* Sosialisasi KKN: kamera dari sisi jalan di utara supaya muka spanduk dan kerumunan terlihat, tidak masuk ke tengah kerumunan */
    else if(talking&&talking.id==='kkn'){const mx=(p.x+talking.x)/2,mz=(p.z+talking.z)/2,a=Math.atan2(talking.x-p.x,talking.z-p.z);
      /* serong dari sisi jalan: tegak lurus garis tokoh dan Cecep, ditarik ke utara supaya keduanya dan muka spanduk terlihat */
      let sx=Math.cos(a),sz=-Math.sin(a);if(sz>0||(Math.abs(sz)<.2&&sx*(p.x-talking.x)<0)){sx=-sx;sz=-sz}
      const dx=sx,dz=sz-.9,dl=Math.hypot(dx,dz);camPos.set(mx+dx/dl*5.4,2.5,mz+dz/dl*5.4);look.set(mx,1.15,mz+.4)}
    /* Main layangan: kamera rendah di sisi lapangan, menengadah supaya anak dan layangannya terlihat */
    else if(talking&&talking.id==='layang'){camPos.set(talking.x-12.5,1.5,talking.z-.8);look.set(talking.x+.5,2.3,talking.z+4.2)}
    else if(talking){const mx=(p.x+talking.x)/2,mz=(p.z+talking.z)/2,a=Math.atan2(talking.x-p.x,talking.z-p.z),dy=v=>Math.abs(Math.atan2(Math.sin(v-camS.yaw),Math.cos(v-camS.yaw)));
      /* Dua sisi percakapan: pakai sisi yang dekat arah kamera kalau tidak terhalang, kalau terhalang pakai sisi lain */
      const y1=dy(a+Math.PI/2)<dy(a-Math.PI/2)?a+Math.PI/2:a-Math.PI/2,y2=y1+Math.PI;ocA.set(mx,1,mz);
      ocB.set(mx+Math.sin(y1)*5.6,2.3,mz+Math.cos(y1)*5.6);const f1=clearFrac(ocA,ocB);
      let yw=y1;if(f1<1){ocB.set(mx+Math.sin(y2)*5.6,2.3,mz+Math.cos(y2)*5.6);if(clearFrac(ocA,ocB)>f1)yw=y2}
      camPos.set(mx+Math.sin(yw)*5.6,2.3,mz+Math.cos(yw)*5.6);look.set(mx,.45,mz);unblock(ocA,camPos)}
    else{const cp=Math.cos(camS.pitch);camPos.set(p.x+Math.sin(camS.yaw)*cp*camS.dist,Math.sin(camS.pitch)*camS.dist+.6,p.z+Math.cos(camS.yaw)*cp*camS.dist);look.set(p.x,1,p.z);ocA.set(p.x,1.1,p.z);unblock(ocA,camPos)}
    const k=Math.min(1,dt*(rphase==='title'?3:rphase==='mading'||rphase==='foto'?3.4:7));cam.position.lerp(camPos,k);lookCur.lerp(look,k);cam.lookAt(lookCur);
    /* posko KKN dan SMP tembus pandang selama menutupi tokoh dari kamera */
    {fxR.origin.set(p.x,1.1,p.z);fxD.subVectors(cam.position,fxR.origin);const L=fxD.length()||1;fxR.direction.copy(fxD).divideScalar(L);
     for(const P of poskoFx){const hit=P.box.some(b=>b.containsPoint(cam.position)||(fxR.intersectBox(b,fxV)&&fxV.distanceTo(fxR.origin)<L));
       P.f+=((hit?P.to:1)-P.f)*Math.min(1,dt*6);const on=P.f<.985;if(P.roof)P.roof.visible=P.f>.6;
       for(const m of P.mats){if(m.transparent!==on){m.transparent=on;m.depthWrite=!on;m.needsUpdate=true}m.opacity=on?P.f:1}}}
    sun.position.set(p.x-14,26,p.z+10);sun.target.position.set(p.x,0,p.z);
  }
  const pv=new T3.Vector3();
  const proj=(x,y,z)=>{pv.set(x,y,z).project(cam);if(pv.z>1||Math.abs(pv.x)>1.15||Math.abs(pv.y)>1.15)return null;return [(pv.x+1)/2*HW,(1-pv.y)/2*HH]};
  const bubbles=()=>{const o=[];
    for(const t of talkers)if(t.bub)o.push({x:t.x,y:1.95*(LOOK[t.look].scale||1),z:t.z,txt:t.bub.txt,t:t.bub.t});
    for(const c of crowd)if(c.bub)o.push({x:c.x,y:1.95*(LOOK[c.look].scale||1)+(c.y||0),z:c.z,txt:c.bub.txt,t:c.bub.t});
    if(cat.bub)o.push({x:cat.x,y:.95,z:cat.z,txt:cat.bub.txt,t:cat.bub.t});
    for(const v of cars)if(v.bub&&v.g.visible)o.push({x:v.x,y:v.top,z:v.zc,txt:v.bub.txt,t:v.bub.t});
    for(const b of bikes)if(b.on&&b.bub)o.push({x:b.x,y:1.85,z:b.z,txt:b.bub.txt,t:b.bub.t});
    if(meBub)o.push({x:me.position.x,y:me.position.y+1.95,z:me.position.z,txt:meBub.txt,t:meBub.t,me:1});
    return o};
  return {scene,cam,sun,update,tap,setAvatar,jump,air:()=>air,near:()=>nearT,pos:()=>me.position,place:(x,z)=>{me.position.set(x,0,z);lookCur.set(x,1,z);cam.position.set(x,10.5,z+11)},ponds,
    map:MAP,trees:treeXZ,cars,bikes,kites,spawnBikes,talkers,facing:()=>me.rotation.y,hum:()=>humLv,proj,bubbles,pet,cat:()=>cat,hearts:()=>hearts,madingArt,
    /* titik menepi: di samping papan, tetap di sisi tempat tokoh berdiri */
    madingStart(){const p=me.position,lx=Math.cos(MD.ry),lz=-Math.sin(MD.ry),rx=p.x-MD.x,rz=p.z-MD.z,lo=rx*lx+rz*lz,no=rx*MD.nx+rz*MD.nz,
      l2=Math.min(lo,-1.45),n2=clamp(no,.75,1.5);MD.sx=MD.x+lx*l2+MD.nx*n2;MD.sz=MD.z+lz*l2+MD.nz*n2;tx=null}};
}

/* Minigame Tangkap Lele */
function buildLele(){
  const {rnd,mat,mesh,box}=kit(11);
  const scene=new T3.Scene(),HAZE=0xcfdcb8;scene.background=new T3.Color(HAZE);scene.fog=new T3.Fog(HAZE,13,26);
  const cam=new T3.PerspectiveCamera(38,LW/LH,.1,60);
  scene.add(new T3.HemisphereLight(0xf4f1dc,0x4a5a2a,.72));
  const sun=new T3.DirectionalLight(0xfff0d0,.9);sun.position.set(-6,11,5);sun.castShadow=true;sun.shadow.mapSize.set(512,512);
  Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:1,far:32});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.004;sun.shadow.normalBias=.03;scene.add(sun);
  const gg=new T3.PlaneGeometry(46,46,23,23);gg.rotateX(-Math.PI/2);
  {const p=gg.attributes.position;for(let i=0;i<p.count;i++){const d=Math.hypot(p.getX(i),p.getZ(i));p.setY(i,d<5.5?0:(rnd()-.4)*.6*Math.min(1,(d-5.5)/4))}gg.computeVertexNormals()}
  const ground=mesh(gg,0x55843a);ground.castShadow=false;scene.add(ground);
  const dirt=mesh(new T3.CircleGeometry(4.4,12).rotateX(-Math.PI/2),0x7d6a4f,0,.02,-.2);dirt.castShadow=false;scene.add(dirt);
  const R0=2.6,WALL=1.05,WY=.84;
  function pond(x,z,r,k){
    const g=new T3.Group();g.position.set(x,0,z);
    g.add(pondBody(mesh,r,WALL,k));
    const wg=new T3.PlaneGeometry(2*r,2*r,10,10);wg.rotateX(-Math.PI/2);
    const p=wg.attributes.position;for(let i=0;i<p.count;i++){const px=p.getX(i),pz=p.getZ(i),d=Math.hypot(px,pz),m=r*.985;if(d>m){p.setX(i,px/d*m);p.setZ(i,pz/d*m)}}
    const water=new T3.Mesh(wg,new T3.MeshPhongMaterial({color:0x6b7a3e,flatShading:true,transparent:true,opacity:.72,shininess:40,specular:0x3a4a2a}));
    water.position.y=WY;water.receiveShadow=true;water.userData.base=Float32Array.from(p.array);g.add(water);
    scene.add(g);return water;
  }
  const waters=[pond(0,0,R0,'jaring'),pond(-5.4,-6.2,2.1,'bata'),pond(.6,-7.6,2.1,'jaring'),pond(6.4,-7,2.1,'jaring')];
  {const t=new T3.Mesh(box(26,1.8,.1),mat(0xcdb27a));t.position.set(0,.9,-10.5);scene.add(t)}
  for(const [x,z,s] of [[-5.6,1.2,1.2],[5.9,-2.6,1.4],[-8.5,-3,1.6],[9,-4,1.3]]){const g=new T3.Group();g.position.set(x,0,z);g.scale.setScalar(s);g.add(mesh(new T3.CylinderGeometry(.12,.17,1.3,5),0x6b4a2b,0,.65,0));const cr=mesh(new T3.IcosahedronGeometry(.9,0),0x3f7a35,0,1.75,0);cr.rotation.set(rnd(),rnd(),rnd());g.add(cr);scene.add(g)}
  for(let i=0;i<40;i++){const a=rnd()*Math.PI*2,d=3.4+rnd()*7;const x=Math.cos(a)*d,z=Math.sin(a)*d-1;if(Math.hypot(x-2.5,z-2.45)<1.1||Math.hypot(x-1.45,z-3)<.7)continue;const t=mesh(new T3.ConeGeometry(.09,.32+rnd()*.2,3),rnd()<.5?0x4c8a32:0x6fa04a,x,.15,z);t.castShadow=false;scene.add(t)}
  const stand=new T3.Group();stand.position.set(2.5,0,2.45);scene.add(stand);
  stand.add(mesh(box(1,.34,1),0x9a7448,0,.17,0));
  let kid=null;
  function setAvatar(){if(kid)stand.remove(kid);const o=makePerson(mesh,box,LOOK[AVATARS[store.avatar].look]);kid=o.kid;kid.position.y=.34;o.armL.rotation.x=o.armR.rotation.x=-1.05;stand.add(kid)}
  setAvatar();
  const bucket=new T3.Group();bucket.position.set(1.45,0,3);scene.add(bucket);
  bucket.add(mesh(new T3.CylinderGeometry(.34,.27,.52,8),0x2b2f2c,0,.26,0));
  bucket.add(mesh(new T3.CircleGeometry(.31,8).rotateX(-Math.PI/2),0x6b7a3e,0,.48,0));
  const net=new T3.Group();scene.add(net);
  {const ring=mesh(new T3.TorusGeometry(.42,.035,4,12),0x3a3f3d);ring.rotation.x=Math.PI/2;net.add(ring);
   const bag=new T3.Mesh(new T3.ConeGeometry(.42,.42,10,3,true),new T3.MeshBasicMaterial({color:0xe9e6dc,wireframe:true}));bag.rotation.x=Math.PI;bag.position.y=-.21;net.add(bag)}
  const pole=mesh(new T3.CylinderGeometry(.035,.035,1,5),0xa88a5a);scene.add(pole);
  const fishMat=[mat(0x4b4838),mat(0x7c7558)];
  function makeFish(small){
    const g=new T3.Group(),b=new T3.Group();g.add(b);const m=fishMat[small?1:0];
    const body=new T3.Mesh(new T3.SphereGeometry(.5,7,5),m);body.scale.set(.9,.22,.28);b.add(body);
    const head=new T3.Mesh(new T3.SphereGeometry(.5,6,4),m);head.scale.set(.36,.18,.34);head.position.x=.3;b.add(head);
    const fin=new T3.Mesh(box(.5,.06,.02),m);fin.position.set(-.05,.11,0);b.add(fin);
    const tail=new T3.Group();tail.position.x=-.4;b.add(tail);
    const tf=new T3.Mesh(new T3.ConeGeometry(.15,.36,4),m);tf.rotation.z=Math.PI/2;tf.position.x=-.12;tf.scale.z=.3;tail.add(tf);
    for(const s of [-1,1])for(const u of [0,1]){const w=new T3.Mesh(box(.3,.014,.014),mat(0x2a2820));w.position.set(.55,-.02+u*.04,.08*s);w.rotation.y=-.6*s;w.rotation.z=u?.15:-.2;b.add(w)}
    b.traverse(o=>{if(o.isMesh)o.castShadow=true});
    const sc=small?.72:1.3;g.scale.setScalar(sc);scene.add(g);
    return {g,tail,small,sc,parts:[body,head,fin,tf],ang:rnd()*6.28,rad:.7+rnd()*1.4,spd:.55+rnd()*.35,dir:rnd()<.5?-1:1,ph:rnd()*6,y:WY-.45,st:'deep',t:.3+rnd()*3,wig:rnd()*6,ft:0,p0:new T3.Vector3()};
  }
  const fish=[];for(let i=0;i<7;i++)fish.push(makeFish(false));for(let i=0;i<4;i++)fish.push(makeFish(true));
  const ripples=[];for(let i=0;i<8;i++){const r=new T3.Mesh(new T3.RingGeometry(.22,.29,10).rotateX(-Math.PI/2),new T3.MeshBasicMaterial({color:0xe6ecd2,transparent:true,opacity:0}));r.visible=false;r.position.y=WY+.03;scene.add(r);ripples.push(r)}
  const drops=[];const dg=box(.07,.07,.07),dm=new T3.MeshBasicMaterial({color:0xdfe8c8});for(let i=0;i<40;i++){const d=new T3.Mesh(dg,dm);d.visible=false;d.userData={v:new T3.Vector3(),life:0};scene.add(d);drops.push(d)}
  function ripple(x,z){const r=ripples.find(q=>!q.visible);if(!r)return;r.visible=true;r.position.x=x;r.position.z=z;r.scale.setScalar(.5);r.material.opacity=.75}
  function splash(x,y,z,n){let k=0;for(const d of drops){if(d.visible)continue;d.visible=true;d.position.set(x,y,z);const a=rnd()*6.28,s=.6+rnd()*1.4;d.userData.v.set(Math.cos(a)*s,2.2+rnd()*2,Math.sin(a)*s);d.userData.life=.7;if(++k>=n)break}}
  let nx=0,nz=.4,tx=0,tz=.4,ny=WY+.32,sc=null,pend=0,demo=1.2,bump=0;
  const HOV=WY+.32;
  const clampP=v=>{const d=Math.hypot(v.x,v.z),m=R0-.5;if(d>m){v.x*=m/d;v.z*=m/d}return v};
  const ray=new T3.Raycaster(),plane=new T3.Plane(new T3.Vector3(0,1,0),-WY),hit=new T3.Vector3(),ndc=new T3.Vector2();
  function aim(e){const b=glc.getBoundingClientRect();ndc.set((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height*2-1));ray.setFromCamera(ndc,cam);if(ray.ray.intersectPlane(plane,hit)){clampP(hit);tx=hit.x;tz=hit.z;return true}return false}
  function tap(e){if(aim(e))pend=.3}
  const pops=[];
  function pop(txt,v,col){pops.push({txt,x:v.x,y:v.y,z:v.z,t:0,col})}
  function scoop(isDemo){if(sc)return;sc={t:0,chk:false,f:null,demo:!!isDemo};if(!isDemo)sfx('swish')}
  const near=f=>(f.st==='up'||((f.st==='rise'||f.st==='dive')&&f.y>WY-.2));
  function checkCatch(){
    splash(nx,WY,nz,8);ripple(nx,nz);if(!sc.demo)sfx('splash');
    let best=null,bd=.68;for(const f of fish){if(!near(f))continue;const d=Math.hypot(f.g.position.x-nx,f.g.position.z-nz);if(d<bd){bd=d;best=f}}
    if(!best){if(!sc.demo&&gphase==='play')combo=0;return}
    best.st='net';sc.f=best;
    if(sc.demo||gphase!=='play')return;
    if(best.small){score=Math.max(0,score-5);combo=0;smallC++;sfx('small');pop('-5 kecil',best.g.position,'#f0b59a')}
    else{combo++;const mul=combo>=6?3:combo>=3?2:1;score+=10*mul;caught++;sfx('catch');pop('+'+10*mul,best.g.position,'#B9DB8F')}
  }
  function respawn(f){f.g.visible=true;f.ang=rnd()*6.28;f.rad=.7+rnd()*1.3;f.y=WY-.45;f.st='deep';f.t=1+rnd()*2.5;f.g.rotation.z=0}
  function setSmall(n){fish.slice(7).forEach((f,i)=>{f.small=i<n;f.parts.forEach(o=>{o.material=fishMat[f.small?1:0]});f.sc=f.small?.72:1.3;f.g.scale.setScalar(f.sc)})}
  function reset(){for(const f of fish)respawn(f);for(const f of fish)f.t=.2+rnd()*2;sc=null;pend=0;pops.length=0}
  const v3=new T3.Vector3(),up3=new T3.Vector3(0,1,0),hand=new T3.Vector3(),edge=new T3.Vector3();
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function update(dt){
    const g=gphase==='pause'?0:dt;
    for(const w of waters){const p=w.geometry.attributes.position,b=w.userData.base;for(let i=0;i<p.count;i++){const x=b[i*3],z=b[i*3+2];p.setY(i,Math.sin(x*2.1+clock*1.7)*.035+Math.cos(z*2.4+clock*1.3)*.035)}p.needsUpdate=true}
    cam.position.set(reduce?0:Math.sin(clock*.3)*.35,6.4,6.5);cam.lookAt(0,.3,.55);
    let upN=0;for(const f of fish)if(f.st==='up'||f.st==='rise')upN++;
    const hurry=gphase==='play'&&timeLeft<15?.8:1;
    for(const f of fish){
      f.wig+=g*(f.st==='up'?7:11);f.tail.rotation.y=Math.sin(f.wig)*.55;
      if(f.st==='net'){f.g.position.set(nx,ny-.12,nz);f.g.rotation.z=Math.sin(clock*20)*.3;continue}
      if(f.st==='fly'){f.ft+=g/.6;const t=Math.min(1,f.ft);f.g.position.lerpVectors(f.p0,v3.set(bucket.position.x,.6,bucket.position.z),t);f.g.position.y+=Math.sin(Math.PI*t)*1.4;f.g.rotation.z+=g*14;if(t>=1){f.g.visible=false;f.st='wait';f.t=1.2;bump=.25}continue}
      if(f.st==='wait'){f.t-=g;if(f.t<=0)respawn(f);continue}
      if(f.st==='drop'){f.y-=g*2.2;f.g.position.y=f.y;if(f.y<WY){splash(f.g.position.x,WY,f.g.position.z,6);ripple(f.g.position.x,f.g.position.z);f.st='dive'}continue}
      const sp=f.spd*(f.st==='up'?.3:1);
      f.ang+=sp*f.dir*g/f.rad;f.rad+=Math.sin(clock*.6+f.ph)*g*.25;f.rad=Math.max(.55,Math.min(R0-.6,f.rad));
      f.g.position.x=Math.cos(f.ang)*f.rad;f.g.position.z=Math.sin(f.ang)*f.rad;
      const vx=-Math.sin(f.ang)*f.dir,vz=Math.cos(f.ang)*f.dir;f.g.rotation.y=Math.atan2(-vz,vx);
      const deep=WY-.45,top=WY-.05*f.sc;f.t-=g;
      if(f.st==='deep'){f.y+=(deep-f.y)*Math.min(1,g*3);if(f.t<=0){if(upN<3){f.st='rise';upN++}else f.t=.4+rnd()}}
      else if(f.st==='rise'){f.y+=g*1.5;if(f.y>=top){f.y=top;f.st='up';f.t=(f.small?1.8:1.5)*hurry;ripple(f.g.position.x,f.g.position.z)}}
      else if(f.st==='up'){f.y=top+Math.sin(clock*5+f.ph)*.015;if(f.t<=0)f.st='dive'}
      else if(f.st==='dive'){f.y-=g*1.1;if(f.y<=deep){f.st='deep';f.t=(1.2+rnd()*3.4)*hurry}}
      f.g.position.y=f.y;f.g.rotation.z=f.st==='rise'?.3:f.st==='dive'?-.3:0;
    }
    if(gphase==='play'){const s=3.4*g;tx+=(K.r-K.l)*s;tz+=(K.d-K.u)*s;v3.set(tx,0,tz);clampP(v3);tx=v3.x;tz=v3.z}
    if(gphase==='ready'||gphase==='end'){
      demo-=dt;
      if(!sc){const tg=fish.find(f=>f.st==='up'&&!f.small);if(tg){tx=tg.g.position.x;tz=tg.g.position.z;if(Math.hypot(nx-tx,nz-tz)<.2&&demo<=0){scoop(true);demo=1.6}}else{tx=Math.cos(clock*.5)*1.1;tz=Math.sin(clock*.7)*.9+.2}}
    }
    nx+=(tx-nx)*Math.min(1,g*11);nz+=(tz-nz)*Math.min(1,g*11);
    if(pend>0){pend-=g;if(Math.hypot(nx-tx,nz-tz)<.12||pend<=0){pend=0;scoop(false)}}
    if(sc){sc.t+=g/.5;const ph=Math.min(1,sc.t);ny=HOV-Math.sin(ph*Math.PI)*.58;
      if(ph>=.5&&!sc.chk){sc.chk=true;checkCatch()}
      if(ph>=1){const f=sc.f;if(f){if(f.small){f.st='drop';f.y=ny;f.ang=Math.atan2(nz,nx);f.rad=Math.max(.55,Math.hypot(nx,nz))}else{f.st='fly';f.ft=0;f.p0.copy(f.g.position)}}sc=null}
    }else ny=HOV+Math.sin(clock*3)*.03;
    net.position.set(nx,ny,nz);
    kid.rotation.y=Math.atan2(nx-stand.position.x,nz-stand.position.z);
    kid.position.y=.34+(sc?Math.sin(Math.min(1,sc.t)*Math.PI)*-.06:0);
    stand.updateMatrixWorld(true);hand.set(0,.62,.42);kid.localToWorld(hand);
    edge.set(hand.x-nx,0,hand.z-nz).normalize().multiplyScalar(.42).add(net.position);
    v3.subVectors(hand,edge);const len=v3.length();pole.position.copy(edge).addScaledVector(v3,.5);pole.scale.set(1,len,1);pole.quaternion.setFromUnitVectors(up3,v3.normalize());
    if(bump>0){bump-=dt;bucket.scale.setScalar(1+Math.sin(bump/.25*Math.PI)*.15)}else bucket.scale.setScalar(1);
    for(const r of ripples){if(!r.visible)continue;r.scale.multiplyScalar(1+g*2.2);r.material.opacity-=g*.85;if(r.material.opacity<=0)r.visible=false}
    for(const d of drops){if(!d.visible)continue;const u=d.userData;u.life-=g;u.v.y-=9.8*g;d.position.addScaledVector(u.v,g);if(u.life<=0||d.position.y<WY-.1)d.visible=false}
    for(let i=pops.length-1;i>=0;i--){pops[i].t+=g;if(pops[i].t>1)pops.splice(i,1)}
  }
  function proj(p){v3.set(p.x,p.y,p.z).project(cam);return [Math.round((v3.x+1)/2*HW),Math.round((1-v3.y)/2*HH)]}
  return {scene,cam,sun,update,reset,setSmall,setAvatar,a:()=>scoop(false),aim,tap,proj,pops};
}

/* Minigame Pilah Sampah (zero waste) */
const BINS=['Maggot','Bank sampah','Residu'];
const ITEMS=[
  {n:'Kulit pisang',b:0,f:'Sisa buah jadi pakan maggot.'},
  {n:'Sisa sayur',b:0,f:'Sisa dapur dimakan maggot,\nbukan dibuang ke TPS.'},
  {n:'Ampas tahu',b:0,f:'Ampas tahu pakan maggot\nyang paling disukai.'},
  {n:'Kulit semangka',b:0,f:'Kulit buah cepat busuk:\nberikan ke maggot.'},
  {n:'Botol plastik',b:1,f:'Botol plastik bersih laku\ndi bank sampah.'},
  {n:'Kaleng',b:1,f:'Kaleng dilebur jadi\nlogam baru.'},
  {n:'Kardus',b:1,f:'Kardus kering didaur ulang\njadi kertas lagi.'},
  {n:'Gelas plastik',b:1,f:'Bilas gelas plastik, lalu\nsetor ke bank sampah.'},
  {n:'Sachet kopi',b:2,f:'Sachet berlapis tidak bisa\ndidaur ulang. Pilih isi ulang.'},
  {n:'Styrofoam',b:2,f:'Styrofoam sulit didaur ulang.\nBawa wadah sendiri.'},
  {n:'Sedotan',b:2,f:'Sedotan plastik jadi residu.\nMinum tanpa sedotan.'},
  {n:'Bungkus mi',b:2,f:'Bungkus mi berlapis: residu.\nKurangi jajan berkemasan.'}
];
const TIPS=['Tips: tolak sedotan dan kresek kalau tidak perlu.','Tips: beli isi ulang supaya sachet berkurang.','Tips: bawa rantang atau ember saat belanja.','Tips: setor botol, kaleng, dan kardus ke bank sampah.','Tips: sisa dapur untuk maggot, bekas maggot jadi pupuk.'];
function buildPilah(){
  const {rnd,mat,mesh,box}=kit(47);
  const scene=new T3.Scene(),SKY=0xd3e4c4;scene.background=new T3.Color(SKY);scene.fog=new T3.Fog(SKY,15,32);
  const cam=new T3.PerspectiveCamera(40,LW/LH,.1,60);
  scene.add(new T3.HemisphereLight(0xf4f1dc,0x4a5a2a,.72));
  const sun=new T3.DirectionalLight(0xfff0d0,.9);sun.position.set(-6,11,6);sun.castShadow=true;sun.shadow.mapSize.set(512,512);
  Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:1,far:32});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.003;sun.shadow.normalBias=.03;scene.add(sun);
  const gg=new T3.PlaneGeometry(50,50,20,20);gg.rotateX(-Math.PI/2);
  {const p=gg.attributes.position;for(let i=0;i<p.count;i++){const d=Math.hypot(p.getX(i),p.getZ(i));p.setY(i,d<8?0:(rnd()-.4)*.6*Math.min(1,(d-8)/4))}gg.computeVertexNormals()}
  const gr=mesh(gg,0x5c8a3c);gr.castShadow=false;scene.add(gr);
  const dirt=mesh(new T3.CircleGeometry(6,12).rotateX(-Math.PI/2),0x8d6f4c,0,.02,-1.5);dirt.castShadow=false;scene.add(dirt);
  /* Meja bambu tiga lajur */
  const LANES=[-1.85,0,1.85],Z0=-4.3,Z1=1.65,TY=.92;
  scene.add(mesh(box(5.6,.12,6.4),0xcdb27a,0,.86,-1.35));
  for(const x of [-2.775,-.925,.925,2.775])scene.add(mesh(box(.08,.12,6.4),0xa58a52,x,.98,-1.35));
  for(const [x,z] of [[-2.65,-4.4],[2.65,-4.4],[-2.65,-1.4],[2.65,-1.4],[-2.65,1.7],[2.65,1.7]])scene.add(mesh(box(.14,.8,.14),0x8a6a45,x,.4,z));
  /* Wadah: peti maggot, karung bank sampah, tong residu */
  const bins=[],bump=[0,0,0];
  {const g=new T3.Group();g.position.set(LANES[0],0,2.75);
   g.add(mesh(box(1.3,.8,1.1),0x7a5530,0,.4,0));g.add(mesh(box(1.14,.02,.94),0x3a3328,0,.81,0));
   for(let i=0;i<14;i++){const m=mesh(box(.13,.045,.05),0xe8dfc0,(rnd()-.5)*.9,.83,(rnd()-.5)*.7);m.rotation.y=rnd()*3;g.add(m)}
   scene.add(g);bins.push(g)}
  {const g=new T3.Group();g.position.set(LANES[1],0,2.75);
   g.add(mesh(new T3.CylinderGeometry(.56,.48,.85,8),0xe8e4da,0,.425,0));
   for(const y of [.3,.6])g.add(mesh(new T3.CylinderGeometry(.56,.53,.08,8),0x2f69a8,0,y,0));
   g.add(mesh(new T3.CircleGeometry(.53,8).rotateX(-Math.PI/2),0x3a3d3b,0,.84,0));
   scene.add(g);bins.push(g)}
  {const g=new T3.Group();g.position.set(LANES[2],0,2.75);
   g.add(mesh(new T3.CylinderGeometry(.52,.46,.85,8),0x6f7775,0,.425,0));
   const rim=mesh(new T3.TorusGeometry(.52,.05,4,8),0x4d524e,0,.85,0);rim.rotation.x=Math.PI/2;g.add(rim);
   g.add(mesh(new T3.CircleGeometry(.5,8).rotateX(-Math.PI/2),0x2b2f2c,0,.84,0));
   scene.add(g);bins.push(g)}
  [[0x1E5B3A,0],[0x2f69a8,1],[0x4d524e,2]].forEach(([c,i])=>scene.add(mesh(box(.9,.26,.04),c,LANES[i],.5,3.38)));
  /* Latar: kandang maggot, pagar bambu, pisang */
  scene.add(mesh(box(7,.12,3.2),0x8d918c,0,2.5,-9.2));
  for(const x of [-3.3,3.3])for(const z of [-10.6,-7.8])scene.add(mesh(box(.12,2.5,.12),0x7a5a3a,x,1.25,z));
  const wire=new T3.MeshBasicMaterial({color:0xc4c8c4,wireframe:true});
  for(const x of [-2.25,-.75,.75,2.25]){scene.add(mesh(box(1.2,.8,1),0x3a3328,x,.4,-9.2));const c=new T3.Mesh(box(1.3,.9,1.1,3,2,2),wire);c.position.set(x,.45,-9.2);scene.add(c)}
  scene.add(mesh(box(34,1.8,.1),0xcdb27a,0,.9,-12.5));
  for(const [x,z,s] of [[-4.6,-2.5,1.2],[4.9,-4,1.3],[-6.4,-7,1.5],[6.6,-8.4,1.3],[-7.5,1.5,1.4],[7.6,.5,1.2]]){
    const g=new T3.Group();g.position.set(x,0,z);g.scale.setScalar(s);
    g.add(mesh(new T3.CylinderGeometry(.13,.18,1.6,5),0x8a9a4a,0,.8,0));
    for(let j=0;j<6;j++){const a=j/6*Math.PI*2+rnd()*.3,l=mesh(box(1.2,.04,.32).translate(.55,0,0),j%2?0x5d9a3a:0x4c8a32,0,1.6,0);l.rotation.set(0,a,-.45);g.add(l)}
    scene.add(g);
  }
  /* Bentuk sampah, urut sama dengan ITEMS */
  const glassy={transparent:true,opacity:.78};
  const grp=(...ms)=>{const g=new T3.Group();ms.forEach(m=>g.add(m));return g};
  const MK=[
    ()=>{const g=grp(mesh(box(.14,.14,.14),0x6b4a2b,0,.07,0));for(let i=0;i<3;i++){const a=i*2.1,m=mesh(box(.15,.05,.5),0xe2c548,Math.sin(a)*.22,.03,Math.cos(a)*.22);m.rotation.y=a;g.add(m)}return g},
    ()=>{const g=grp();[[0,0,0x5fa046],[.2,.1,0x4c8a32],[-.18,.12,0x6fb34e]].forEach(([x,z,c])=>{const m=mesh(new T3.IcosahedronGeometry(.2,0),c,x,.06,z);m.scale.y=.35;g.add(m)});g.add(mesh(box(.08,.06,.08),0xf3efe4,.05,.12,-.15));g.add(mesh(box(.08,.06,.08),0xf3efe4,-.1,.12,-.05));return g},
    ()=>{const m=mesh(new T3.IcosahedronGeometry(.27,0),0xeee4c8,0,.14,0);m.scale.set(1.3,.55,1);return grp(m,mesh(new T3.IcosahedronGeometry(.13,0),0xe6dcbc,.28,.07,.12))},
    ()=>grp(mesh(new T3.CylinderGeometry(.36,.36,.14,7,1,false,0,Math.PI),0x3f7a35,0,.07,0),mesh(new T3.CylinderGeometry(.29,.29,.16,7,1,false,0,Math.PI),0xd2483a,0,.08,.02)),
    ()=>{const g=grp(mesh(new T3.CylinderGeometry(.13,.13,.5,6),0xa9d3e6,0,0,0,glassy),mesh(new T3.CylinderGeometry(.06,.13,.12,6),0xa9d3e6,0,.31,0,glassy),mesh(new T3.CylinderGeometry(.065,.065,.07,6),0x2f69a8,0,.4,0));g.rotation.z=Math.PI/2;g.position.y=.13;return grp(g)},
    ()=>grp(mesh(new T3.CylinderGeometry(.15,.15,.34,7),0xb8bcb8,0,.17,0),mesh(new T3.CylinderGeometry(.155,.155,.16,7),0xc8372d,0,.17,0)),
    ()=>grp(mesh(box(.62,.36,.46),0xb08a5a,0,.18,0),mesh(box(.63,.02,.1),0xd8c39a,0,.365,0)),
    ()=>{const m=mesh(new T3.CylinderGeometry(.17,.11,.36,7,1,true),0xe6eef0,0,.18,0,Object.assign({side:T3.DoubleSide},glassy));return grp(m,mesh(new T3.TorusGeometry(.17,.02,3,7),0xd0dadd,0,.36,0))},
    ()=>grp(mesh(box(.44,.04,.3),0x5a3a28,0,.02,0),mesh(box(.45,.045,.08),0xb3352a,0,.02,0)),
    ()=>grp(mesh(box(.56,.22,.42),0xf3f3ee,0,.11,0),mesh(box(.57,.02,.43),0xd6d6ce,0,.16,0)),
    ()=>{const a=mesh(new T3.CylinderGeometry(.035,.035,.3,5),0xc8372d,0,.15,0),b=mesh(new T3.CylinderGeometry(.035,.035,.3,5),0xf3f3ee,0,.45,0);const g=grp(a,b);g.rotation.z=Math.PI/2;g.position.set(.3,.04,0);return grp(g)},
    ()=>grp(mesh(box(.48,.05,.34),0xd9b23a,0,.025,0),mesh(box(.49,.055,.1),0xc8372d,0,.025,0))
  ];
  /* Gambar kecil tiap sampah dan wadah untuk infografis kartu pembuka, dirender sekali dari model yang sama */
  let TH=null;
  function thumbs(){
    if(TH)return TH;
    const S=64,ts=new T3.Scene(),tc=new T3.PerspectiveCamera(28,1,.05,40),rt=new T3.WebGLRenderTarget(S,S),buf=new Uint8Array(S*S*4);
    ts.add(new T3.HemisphereLight(0xf4f1dc,0x4a5a2a,.85));const dl=new T3.DirectionalLight(0xfff0d0,.85);dl.position.set(-3,6,5);ts.add(dl);
    const cv=document.createElement('canvas');cv.width=cv.height=S;const cg=cv.getContext('2d'),id=cg.createImageData(S,S);
    const bb=new T3.Box3(),sp=new T3.Sphere(),dir=new T3.Vector3(.45,1.35,1).normalize(),oc=R.getClearColor(new T3.Color()),oa=R.getClearAlpha();
    const shot=o=>{ts.add(o);bb.setFromObject(o).getBoundingSphere(sp);
      tc.position.copy(sp.center).addScaledVector(dir,sp.radius/Math.sin(tc.fov*Math.PI/360)*.86);tc.lookAt(sp.center);
      R.setRenderTarget(rt);R.setClearColor(0,0);R.clear();R.render(ts,tc);R.readRenderTargetPixels(rt,0,0,S,S,buf);
      for(let y=0;y<S;y++)id.data.set(buf.subarray((S-1-y)*S*4,(S-y)*S*4),y*S*4);cg.putImageData(id,0,0);ts.remove(o);return cv.toDataURL()};
    try{TH={items:MK.map(f=>shot(f())),bins:bins.map(b=>{const c=b.clone();c.position.set(0,0,0);c.scale.setScalar(1);return shot(c)})}}
    catch(e){TH={items:[],bins:[]}}
    R.setRenderTarget(null);R.setClearColor(oc,oa);rt.dispose();return TH}
  /* Gerak sampah di meja */
  const its=[],cnt=[0,0,0,0],missed=[],pops=[];let nextT=.3,prev=-1,banner=null,pl=0,pr=0,pd=0;
  const v3=new T3.Vector3(),pv=new T3.Vector3();
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function spawn(demo){let i;do{i=Math.floor(Math.random()*ITEMS.length)}while(i===prev);prev=i;
    const g=MK[i]();g.scale.setScalar(1.7);g.position.set(0,TY+.1,Z0);scene.add(g);
    its.push({g,k:ITEMS[i],lane:1,x:0,z:Z0,st:'slide',fast:false,ft:0,p0:new T3.Vector3(),demo,rot:Math.random()*6})}
  const ctl=()=>{let c=null;for(const it of its)if(it.st==='slide'&&!it.demo&&(!c||it.z>c.z))c=it;return c};
  function move(d){const c=ctl();if(!c)return;const n=Math.max(0,Math.min(2,c.lane+d));if(n!==c.lane){c.lane=n;sfx('step')}}
  function drop(){const c=ctl();if(c&&!c.fast){c.fast=true;sfx('swish')}}
  const ray=new T3.Raycaster(),plane=new T3.Plane(new T3.Vector3(0,1,0),-TY),hit=new T3.Vector3(),ndc=new T3.Vector2();
  function tap(e){const c=ctl();if(!c)return;const b=glc.getBoundingClientRect();ndc.set((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height*2-1));ray.setFromCamera(ndc,cam);
    if(ray.ray.intersectPlane(plane,hit)){let best=0,bd=99;LANES.forEach((x,i)=>{const d=Math.abs(hit.x-x);if(d<bd){bd=d;best=i}});c.lane=best;c.fast=true;sfx('swish')}}
  function pop(txt,p,col){pops.push({txt,x:p.x,y:p.y+.4,z:p.z,t:0,col})}
  function judge(it){
    const bin=it.lane,ok=bin===it.k.b;bump[bin]=.25;
    if(it.demo||gphase!=='play')return;
    if(ok){combo++;const mul=combo>=6?3:combo>=3?2:1;score+=10*mul;cnt[bin]++;sfx('catch');pop('+'+10*mul,it.g.position,'#B9DB8F')}
    else{combo=0;score=Math.max(0,score-5);cnt[3]++;missed.push(it.k);sfx('small');pop('-5',it.g.position,'#f0b59a');banner={t:3.4,head:it.k.n+': '+BINS[it.k.b],txt:it.k.f}}
  }
  function reset(){for(const it of its)scene.remove(it.g);its.length=0;cnt.fill(0);missed.length=0;pops.length=0;banner=null;nextT=.3}
  function update(dt){
    const g=gphase==='pause'?0:dt,playing=gphase==='play';
    if(playing){if(K.l&&!pl)move(-1);if(K.r&&!pr)move(1);if(K.d&&!pd)drop()}
    pl=K.l;pr=K.r;pd=K.d;
    const spd=playing?1.5+(1-timeLeft/ROUND)*1.7:1.6;
    let sl=0,lead=null;for(const it of its)if(it.st==='slide'){sl++;if(!lead||it.z>lead.z)lead=it}
    if(g>0){
      if(!sl)nextT-=g;
      const two=playing&&timeLeft<ROUND-18&&sl===1&&lead.z>-.8;
      if((!sl&&nextT<=0)||two){spawn(!playing);nextT=.35}
    }
    for(let i=its.length-1;i>=0;i--){const it=its[i];
      if(it.st==='slide'){
        if(it.demo&&it.z>-2.6)it.lane=it.k.b;
        it.z+=spd*(it.fast?4:1)*g;it.x+=(LANES[it.lane]-it.x)*Math.min(1,g*14);
        it.g.position.set(it.x,TY+.08+Math.sin(clock*6+it.rot)*.02,it.z);it.g.rotation.y=it.rot+Math.sin(clock*2+it.rot)*.25;
        if(it.z>=Z1){it.st='fall';it.ft=0;it.p0.copy(it.g.position)}
      }else if(it.st==='fall'){
        it.ft+=g/.32;const t=Math.min(1,it.ft);
        it.g.position.lerpVectors(it.p0,v3.set(LANES[it.lane],.6,2.75),t);it.g.position.y+=Math.sin(Math.PI*t)*.4;it.g.rotation.x+=g*7;
        if(t>=1){judge(it);it.st='in';it.ft=0}
      }else{it.ft+=g;it.g.position.y-=g*1.5;if(it.ft>.3){scene.remove(it.g);its.splice(i,1)}}
    }
    bins.forEach((b,i)=>{if(bump[i]>0){bump[i]-=dt;b.scale.setScalar(1+Math.max(0,Math.sin(bump[i]/.25*Math.PI))*.1)}else b.scale.setScalar(1)});
    if(banner&&g>0){banner.t-=g;if(banner.t<=0)banner=null}
    for(let i=pops.length-1;i>=0;i--){pops[i].t+=g;if(pops[i].t>1)pops.splice(i,1)}
    cam.position.set(reduce?0:Math.sin(clock*.3)*.25,6.2,8.4);cam.lookAt(0,.5,.56);
  }
  function proj(p){pv.set(p.x,p.y,p.z).project(cam);return [Math.round((pv.x+1)/2*HW),Math.round((1-pv.y)/2*HH)]}
  function hud(ready){
    LANES.forEach((x,i)=>{const [sx,sy]=proj({x,y:.15,z:3.55});txt(BINS[i],sx,sy,8,'#F5F4EF','center')});
    if(ready)return;
    const c=ctl();if(c&&gphase==='play'){const [sx,sy]=proj({x:c.g.position.x,y:c.g.position.y+.7,z:c.g.position.z});txt(c.k.n,sx,sy-10,8,'#F5F4EF','center')}
    if(combo>=3)txt('Kombo x'+(combo>=6?3:2),HW/2,3,8,'#B9DB8F','center');
    if(banner&&gphase!=='end'){hx.globalAlpha=Math.min(1,banner.t*2);hx.fillStyle='rgba(14,20,17,.86)';hx.fillRect(6,17,HW-12,37);
      txt(banner.head,HW/2,20,8,'#B9DB8F','center');banner.txt.split('\n').forEach((l,j)=>txt(l,HW/2,31+j*11,8,'#F5F4EF','center'));hx.globalAlpha=1}
  }
  function tip(){
    if(!missed.length)return TIPS[Math.floor(Math.random()*TIPS.length)];
    const m=[0,0,0];missed.forEach(k=>m[k.b]++);const w=m.indexOf(Math.max(...m));
    return [TIPS[4],TIPS[3],TIPS[1]][w];
  }
  return {scene,cam,sun,update,reset,a:drop,tap,proj,pops,hud,tip,thumbs,counts:()=>cnt.slice()};
}

/* Layar HUD */
const PX='"Press Start 2P",monospace';
function gtxt(g,s,x,y,size,col,align){
  g.font=size+'px '+PX;g.textAlign=align||'left';g.textBaseline='top';
  g.fillStyle='#0E1411';for(const[a,b]of[[-1,0],[1,0],[0,-1],[0,1],[1,1]])g.fillText(s,x+a,y+b);
  g.fillStyle=col||'#F5F4EF';g.fillText(s,x,y);
}
const txt=(s,x,y,size,col,align)=>gtxt(hx,s,x,y,size,col,align);
/* Ikon piksel HUD: lele, pakan maggot, koin. Garis gelap di sekelilingnya supaya terbaca di atas dunia 3D. */
const ICON={
  lele:{w:11,p:{d:'#7d7660',l:'#d9cfb0',e:'#F5F4EF',f:'#5c563f'},r:['....ddddd..','f.ddddddddd','ffddddddded','f.lllllllll','.....l...l.']},
  pakan:{w:10,p:{m:'#efe3bf',s:'#c9b789',k:'#4b3a2a'},r:['..mmmmm...','.msmsmsmm.','mmmmmmmmmk','msmsmsmmkk','.mmmmmmm..']},
  koin:{w:7,p:{y:'#ecd77a',o:'#b8912e',h:'#fff4c2'},r:['..ooo..','.oyyyo.','oyhyyyo','oyhyyyo','oyyyyyo','.oyyyo.','..ooo..']}
};
function icon(g,k,x,y){const I=ICON[k];
  g.fillStyle='#0E1411';I.r.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!=='.')g.fillRect(x+i-1,y+j-1,3,3)});
  I.r.forEach((row,j)=>{for(let i=0;i<row.length;i++){const c=I.p[row[i]];if(c){g.fillStyle=c;g.fillRect(x+i,y+j,1,1)}}})}
/* Minimap bulat: tokoh di tengah, peta berputar mengikuti arah pandang kamera, U menunjuk utara.
   Tempat minigame bertanda kotak putih; yang di luar jangkauan muncul sebagai titik di tepi. Ketuk atau M membuka peta besar. */
const mmGeo=()=>{const r=Math.round(clamp(HH*.14,32,48));return {r,cx:HW-r-7,cy:r+9}};
function minimap(){
  const {r,cx,cy}=mmGeo(),q=W.pos(),yw=camS.yaw,co=Math.cos(yw),si=Math.sin(yw),S=r/24;
  const toM=(x,z)=>{const dx=(x-q.x)*S,dz=(z-q.z)*S;return [cx+dx*co-dz*si,cy+dx*si+dz*co]};
  hx.save();
  hx.fillStyle='rgba(14,20,17,.82)';hx.beginPath();hx.arc(cx,cy,r+2,0,Math.PI*2);hx.fill();
  hx.beginPath();hx.arc(cx,cy,r,0,Math.PI*2);hx.clip();
  hx.fillStyle='#55843a';hx.fillRect(cx-r,cy-r,r*2,r*2);
  hx.translate(cx,cy);hx.rotate(yw);hx.scale(S,S);hx.translate(-q.x,-q.z);
  for(const [x,z,w,d,c] of W.map){hx.fillStyle=c;hx.fillRect(x,z,w,d)}
  hx.fillStyle='#2f69a8';for(const [x,z] of W.ponds){hx.beginPath();hx.arc(x,z,2.1,0,Math.PI*2);hx.fill()}
  hx.setTransform(1,0,0,1,0,0);
  const dot=(x,z,c,s)=>{const [a,b]=toM(x,z);if(Math.hypot(a-cx,b-cy)>r-1)return;hx.fillStyle=c;hx.fillRect(Math.round(a-s/2),Math.round(b-s/2),s,s)};
  for(const v of W.cars)if(v.g.visible)dot(v.x,v.zc,'#F5F4EF',2);
  for(const b of W.bikes)if(b.on)dot(b.x,b.z,'#e8dfc0',1);
  for(const t of W.talkers)dot(t.x,t.z,t.bub&&Math.sin(clock*10)>0?'#F5F4EF':t.post?'#B9DB8F':'#e8dfc0',t.post?3:2);
  {const c=W.cat();dot(c.x,c.z,'#d9873a',2)}
  for(const p of POSTS){if(!p.mg)continue;const [a,b]=toM(p.x,p.z),dx=a-cx,dy=b-cy,d=Math.hypot(dx,dy);
    if(d<r-4){hx.fillStyle='#0E1411';hx.fillRect(Math.round(a)-3,Math.round(b)-3,6,6);hx.fillStyle='#F5F4EF';hx.fillRect(Math.round(a)-2,Math.round(b)-2,4,4)}
    else{const e=(r-4)/d;hx.fillStyle='#0E1411';hx.fillRect(Math.round(cx+dx*e)-3,Math.round(cy+dy*e)-3,6,6);hx.fillStyle=Math.sin(clock*5)>-.3?'#F5F4EF':'#B9DB8F';hx.fillRect(Math.round(cx+dx*e)-2,Math.round(cy+dy*e)-2,4,4)}}
  /* tujuan misi: lencana tanda seru, menempel di tepi kalau jauh */
  {const g=qTarget();if(g){const [a,b]=toM(g.t.x,g.t.z),dx=a-cx,dy=b-cy,d=Math.hypot(dx,dy),e=d>r-6?(r-6)/d:1,X=Math.round(cx+dx*e),Y=Math.round(cy+dy*e);
    hx.fillStyle='#0E1411';hx.fillRect(X-4,Y-6,9,13);hx.fillStyle=Math.sin(clock*5)>-.2?'#B9DB8F':'#F5F4EF';hx.fillRect(X-3,Y-5,7,11);hx.fillStyle='#0E1411';hx.fillRect(X-1,Y-4,3,5);hx.fillRect(X-1,Y+2,3,2)}}
  const f=W.facing(),fx=Math.sin(f),fz=Math.cos(f),mx=fx*co-fz*si,my=fx*si+fz*co;
  hx.beginPath();hx.moveTo(cx+mx*6,cy+my*6);hx.lineTo(cx-mx*3-my*4,cy-my*3+mx*4);hx.lineTo(cx-mx*3+my*4,cy-my*3-mx*4);hx.closePath();
  hx.fillStyle='#F5F4EF';hx.fill();hx.strokeStyle='#0E1411';hx.lineWidth=1;hx.stroke();
  hx.restore();
  const nx=Math.round(cx+si*r),ny=Math.round(cy-co*r);
  hx.fillStyle='#0E1411';hx.beginPath();hx.arc(nx,ny,7,0,Math.PI*2);hx.fill();
  hx.fillStyle='#B9DB8F';hx.font='8px '+PX;hx.textAlign='center';hx.textBaseline='middle';hx.fillText('U',nx+.5,ny+1);
  txt(touchOn?'Ketuk: peta':'M: peta',HW-5,cy+r+8,8,'#B9DB8F','right');
}
/* Balon teks piksel di atas kepala; ekornya menunjuk ke pembicara */
/* Hati piksel 7x6 untuk Oyen yang dielus */
const HEART=['.##.##.','#######','#######','.#####.','..###..','...#...'];
function heart(x,y){x=Math.round(x-3.5);y=Math.round(y-3);
  for(const [dx,dy,c] of [[-1,0,'#0E1411'],[1,0,'#0E1411'],[0,-1,'#0E1411'],[0,1,'#0E1411'],[0,0,'#e0566e']]){hx.fillStyle=c;HEART.forEach((r,j)=>{for(let i=0;i<7;i++)if(r[i]==='#')hx.fillRect(x+i+dx,y+j+dy,1,1)})}
  hx.fillStyle='#f5b3bf';hx.fillRect(x+1,y+1,1,1)}
/* Balon teks. P berisi balon yang sudah digambar: balon yang bertumpuk digeser ke atas balon lain, tanpa ekor */
function bubble(x,y,s,me,al,P){
  hx.font='8px '+PX;hx.textAlign='left';hx.textBaseline='top';
  const w=Math.ceil(hx.measureText(s).width)+10,h=16,bx=Math.round(clamp(x-w/2,2,HW-w-2)),t0=Math.round(clamp(x,bx+4,bx+w-5)),bg=me?'#B9DB8F':'#F5F4EF';
  let by=Math.round(clamp(y-h-5,2,HH-h-8)),moved=false;
  if(P){for(let k=0;k<6;k++){const o=P.find(r=>bx<r.x+r.w+3&&bx+w+3>r.x&&by<r.y+r.h+6&&by+h+6>r.y);if(!o)break;by=o.y-h-6;moved=true}by=Math.max(2,by);P.push({x:bx,y:by,w,h})}
  hx.globalAlpha=al;
  hx.fillStyle='#0E1411';hx.fillRect(bx-1,by,w+2,h);hx.fillRect(bx,by-1,w,h+2);
  hx.fillStyle=bg;hx.fillRect(bx,by,w,h);
  if(!moved)for(let i=0;i<4;i++){hx.fillStyle='#0E1411';hx.fillRect(t0-3+i,by+h+i,7-2*i,1);if(i<3){hx.fillStyle=bg;hx.fillRect(t0-2+i,by+h+i,5-2*i,1)}}
  hx.fillStyle='#0E1411';hx.fillText(s,bx+5,by+4);
  hx.globalAlpha=1;
}
/* Intro pelacak lokasi: dari luar angkasa ke Indonesia, Sumatera, Lampung, Blambangan Pagar, lalu Tulung Singkip.
   Garis pantai dan batas negara: Natural Earth lewat world-atlas (110m, 50m). Batas kabupaten: BPS, WFP, dan OCHA ROAP
   lewat geoBoundaries (CC BY 3.0 IGO); Provinsi Lampung digambar dari gabungan 15 kabupaten dan kotanya. Semua disederhanakan.
   Batas kecamatan tidak dimuat: Blambangan Pagar ditandai dengan pin di dalam Kabupaten Lampung Utara. */
const GEO={"world":"fd@~p@JRtAAb@KwA@YOSF nbBtp@d@@r@SKGe@Ba@JEH f[vo@YHK\\nCRhAGCG{@Km@_@eA? vjA|l@q@?\\Jn@GCGWB z|@|k@k@@KHzA?\\KaA? xi@jk@DVl@DX?IGl@DNE?Gy@IGa@[Kc@h@ noB|s@QKc@F[G]F]Gy@C{@LqDNy@EeCHkBKCGnCEdAKQWBIlAQ}AA]DsASFGt@IrBEv@UDU[FaACOF_@AgBQFOEEYCKDuDWuHBsBO_@RSEiANu@EuAFIGVMVAV]{AD[L[?mAGm@@QMOFo@@OFiAFWOqAPqCSQCQOZm@QW@WGGuAm@gBYKBFFvAPJLIL^Df@\\q@V[\\Up@@HfA^zBXbC@EF_ANrAH@Ns@TyHh@]NgD]kCFg@MsFUTM?EtBBBWIC_C[_CKcBSc@KEGTCUO}@Mg@Uy@FIOs@JgAEIF}Ca@c@@YNs@OY?GFOGcAAk@BUJyACaBOe@W}AXcAWyASQ@cAOSMu@Ge@Bm@Xu@LS?a@K_BHOX@Hb@JAFW?VVg@FUCy@k@iAG]WiAUoAAWQa@PyBDmAC}@_@cAXoACcAOg@NsAJcAOoBDwBKEQ]\\QB_DAURk@HiAHc@Eq@No@Bo@RqBBmAPd@f@~@Lp@b@@PWTe@@GHfBFf@`@mA\\gBPIHkAJw@Cm@D|~EB ji@r`@u@PFH\\ETLTA|@Sn@a@gAXOWSGM@OV pc@|^OFDFZDFGPHHIWIOBMG }j@`^^@CW_@HBJ {yAnXSDe@CAVHTDELLPAXm@?IM@ ckBpXCFOGCF?H\\^GH^DP`@XLr@GBEIOeAi@_@g@MICF clBrUMRAMGDCNODa@CH\\NAVj@NFHGIODKTGOMA[h@y@a@NEP mgBzLFBVM\\_@SFi@`@ onBxIED@JV?EOMA noBjIe_FF@GOCn_FGBJ i^nGEh@BDDKBDAVt@~C`@LZKLy@Ug@Fu@GWe@G[WCQG@Qc@Q^ wxArGELMEONSnAo@ZQd@S@CTg@b@CN?VINHv@L`@LFZt@D`@`@Ff@VZKAIZPz@OJKFY\\IEIBMHLPBUa@@MZVFNNG?KTUCCz@UfBLd@NHPjA@d@TZA^O?KME?a@Li@`@cAIFFQOLNe@Ms@ALGMi@UsASY]AQMQGPICFIEIIBAMY[[GYTW@BKWe@g@G?INEKCy@TWEIHRPH`@}At@MEOo@BYKu@GEEHOr@ wlAhEP@IQUKk@Ej@RLL uhA`DSBCFn@DWQ ykA`D@Jx@@?GOCKD_@G {bAfCe@@EGc@FGLu@NTF|BSx@QMSW@YN m`BfCLEL[]Z@D _~AlBb@Nd@KAE[@EIAHK?OM@KO@DV qpA|@ENNIh@?CKo@D u~AxADDFS`@UCCYLQX yrAVE^UJOUUKQ?}Bj@WRCJ_@JEHP@CL]`@K??F]N@Dv@Id@g@XIZJANND^CPORC\\DGOMENe@rAe@LJBONIc@E@E\\?`@Ye@I_@FAF gmA[NRLBdA?BLQPKGc@G?HHCXRSXBDQV?JJDFEIORFBEAGLKASLDAr@RAAe@F?DMWcAQMg@FW?SMAB moAU@NHA@LGHD@Le@COEGAJK@AF caAtBT?h@a@`AwAL_@~@_A@Ik@D}@|@U?i@f@FNSFIVM@ILDv@ uhAc@UPV@D^PLHp@@ETFFKVGVFFI\\A@YRU?c@KMMDOCCO_@GiAkAG?KP]J@FL?CHLFJPMP@H _nAgDAVDPFSFHENDFVKDMEIJG\\PBEGOWMEHOECIM?@OOHCP wq@{BPBFOB[G_@a@l@BRFD `e@iET?EMKACN olAmERXJMIWK?BJOQ@P aiAyDXPm@{@CNVX ekAmFWD?FTN@] mmAsFEVNEEPHDH[K@?GJOQ@ED }jAeGBPRYWF yjAqJKDEEEZBNJF?^m@HAXVUBFLKZAGKDE@FHKB[GFGq@K? `o@eJZE[CMHL? jl@mKs@Da@RFFf@CLNRK\\BJEAGi@?HOJAOE }cAuJNHNE@QIGa@ECFLR d`B}JF??WUNLF xp@gMGFSAc@XQB@D]FNFv@?MIREJQ|@KFCGCRAXNP?WQ]Gs@F lo@{MPOCKE?GZ wjAgMHNJ_@[a@IDNj@ csAiTCDJJFENNJEIUKBGIMD sTiU^TLIm@K yMiUs@F@D\\@VGCG uH{VF^t@SCIy@A wDwXKL@XPDFEBc@SC cwAeVBXHL|@HZTLE?OpALSNL^JHHGCQRSSEk@c@}@ASc@MHg@[MWBWGKUCIZ?NPR?T _EkYFNLQQMCN }xAsZMBMGCTZDPR^MHTT?BSIMUAKk@e@Z xf@a\\a@@PFVGDEGEEH dlAi]j@EXSTCDOs@Hm@b@ `b@u^LPMEKBDDm@FDLMCIVHNTACOBCVPJ?MIRCz@?@EKGFCc@k@]QI?LP |qAw`@SAFTQNd@W@OIB wxAu^U`@\\EJZQT?LNKJLAcBJQA[QIFGICQhA fCu_@b@JZAOUHSi@WQASJHLCLNP }Fwa@JNVS]EEH r~Aub@RFLOi@GIDPH z@sc@TRi@AT`@S@SXM@Q^WB@JJDGHPHdA@j@LJCo@W^CDGUEJICM]@CKLKVCDEGGDEJH?SJIWc@g@? nfBmd@J@XGc@AAF dr@ef@VHPEOGYB hjB{f@{@HNDh@E@I ft@ah@CHICy@P?H]DPD\\EJGn@RFIX@OIIa@M? `Hqh@BLULXLjAPpAISGj@Ic@C?Eh@CKM_@A]L]KYD_@Ia@? ln@}h@T?BIGIQCOD@JLD noBcj@eBb@@JMDDOu@Bg@Pr@J@PFBz@KBIj@?HECGVBIHJF_`F?XHXAg@^BLb@ChANbAb@ZMr@NHGPHZC\\`@AFUB@ZR@FNGF`@JFT\\BDTZPZwAI[QK?G_@EiB{@O]V@JPr@TNYr@Fp@^OLhAD?M\\CXH|BBlCtA_@@IJSBKIU@[TAPNRHv@d@h@`Ax@ZJVIl@ZDRj@T@JSJUb@?VFHr@LAYHSOCLOP?JGIKAQRE~@RU]JIr@^R@HHKJOB?HOBUM_@FAJZBd@b@SHa@t@?NJBOPF^J@n@fAv@`@`@JFEJFn@LFTH??UZEb@RNPBL_AjAGd@@`@nA|@FKEM^MP_@b@GCOP?PrAM?Kb@q@d@GJAh@M\\L@h@_@Vq@@W^e@BJBIM}@^mBb@VVEEYBQNWCEXSRi@P?BRXE@Fd@B?NHHZLx@p@?Fd@LFlBJ@FNEDPDNPPQ`@kAHe@P[PkBZJLAXWGGDEd@UR]`BDpAKFYHAb@J~@[Zk@VCPDOl@[R@NMTCWKBBVGJk@Ao@m@?\\GLe@JUXXd@LB@XTDDLRD?Fx@NBNr@PPL|@LJJ\\@Ps@A_@b@u@b@c@?YJURKn@kAH?E[Rd@\\m@a@jA_@j@BN[TKbAQJQh@oAdA?FJD[XI?aC_@@Z\\jAb@r@rCfCTh@Fb@KDB`@Yl@ElAXf@h@Pr@j@@LQ^@f@x@^EHLr@nAnAn@T~@?z@PZQDYEC?Mz@{APcBp@oA?m@Mm@U]AYN]EKXgA|@mASsAFKPUr@H^g@n@BlAZr@Ix@P\\IbAq@n@gAb@Y@[PUU[Gg@Bg@NQAQSc@QOMc@c@a@QAi@c@BYI[o@]Sa@iAJiA[kAASGi@BUIMB?HQCHHEL@PJHAHWLiANIPcATSMDOEG[K[BEFg@JY?o@Li@MMBEHCG_@DOI[}@AWDIGG\\ALJ\\@NITAPJRKT?X]IOJIUQ]AGMe@@o@Qa@?}@Ti@AWIAIBK~As@MCOOHG[MpAR?J]BBFn@LJCCGREUKDC^C?GR@T^N@BVPTGRQDBBV@VNDKVAVBMJH@TIBBOTFBSN?HPCEHJ@GPL?NGJ]`@g@A[dAc@NMDQJADFDECINANDEXq@h@O?EDDBs@XBFZKFJMF@HRPF@GULS`Aa@^WDSXIn@Xd@E\\D@VPLXBT`@GJNTLBLLl@?RNHAJQn@?A[LGMi@Bc@FG[MyBDIKCg@b@_@\\G@M{@@DWQHm@OEOk@MQ]o@KSBMIL]?SGKi@KDNKFXREPSB?F_@I_@LeAUi@HCI[EB_@IKQGONO?E[RC@Ks@Gi@@UIRIfBL^QCSFQGKmAe@@GZI`@DRLCJfA`@LZa@VPTTDPr@VAJNV?p@qAf@VXBZILcAQK{Ae@uAaAwAg@kAG]OiAC}@LXDUJSEcDf@OF?LTH^DfBK_@LA\\i@HAGJIMEo@JOEJMm@Se@FIMNKIKLKw@FIHV@?JMD_@CCKoB[O@RJW@qAOUJWKTKKGy@FcBZMITOVAGGJUc@QMQcA?CJRNSRBZUJn@h@U@u@_@JIGMTABIOSXOc@MBMIAIJFRU@HMa@Gi@?c@JPQ@S}BENKWKwBQeA@qAIWQo@Ga@DZDm@@CHmAC{@PBHxATgABILi@I_ABCHsA@AMiA@_@JIJJFw@VSS_@FwBANQ[GsDJeAZwBAOF@NWDiCCc@PWENMIGaDLb_FF u]yXYRN@LZEV_@L{@AAg@NEEML?CQSDOGRUNB@NDa@VER]S@?Ma@A?_@b@Ah@Jn@b@QP@L_@`@ vz@ej@LDdAK_@Ms@R noBuk@_`FLT?BEd_FG noBuk@o@Bn@H?M pw@mj@?RYOWLDLSLa@_@AUy@BYHAHNJMH@Hd@Lp@C\\b@VLZ@NF@JTBXNRTHf@]@Q`@[CuBf@u@BCb@MT]ROEIUH]LK_@Ga@[N_@VMWUNo@uAAo@Xc@?Eh@_@N]K_@]_A`AFLk@Tm@JGNUHAVtAd@~B?h@Tr@l@OC_@Yi@O]AQHPJKd@YHa@CSU?LMFnBn@LA@Qc@Ot@BAD|@TJL@LEHG?@EEB@DhALc@?h@@BTLNJKGTNVCMHGBOARLAMDKl@LNt@Xj@h@?ZW|@D`@N?HMVg@?WVSRHXOv@@F@GPRBZKj@?v@ZNPE\\NdA_@|@e@Vo@KWKIa@_AIELNVBXHC@f@HJmAA_@LCRJ~@_@h@OBc@Ow@RUOCWKI]A_@WMDDJH@ERHHGNG?EOFUWG@GGGELM@MNg@?YHKIo@ANDEH_@HAN_@JKV[N}@Bu@^Ol@IBALNNEDc@@?ROKy@RIHBJWEcAHw@d@_@DQj@F`@fApAJ~A^nAPHBJr@Fz@\\PRFv@`BpBTJXA^GJK@HYPBLMF@HPX\\H|@@Cd@JDTBPGFDARMDIGEJ`@PF\\P?NJDLg@PFPVJJVXNETKJXAXJBP^El@WLgAGSUO\\EQOEa@WFIi@LEDXJCKaAIKFi@GAc@}A@eAKYM{CB]TQxAw@DUdA}B\\UGGHS_@g@BIFHJIAUECIa@WKIWIAOUFE?s@LO?OZKPNIJPDBKn@K@MZS@HJE?Wf@c@GABER@t@MdAm@d@HhCs@f@_@BIEAAQL[n@o@PG?Ox@s@Pk@NGPCA^}@dAQn@I?OPJJDKd@Y@Yv@a@I?GQXSb@cAVSh@KjAqBCa@DOKu@Nu@_@BIPEEH_@v@[b@GJQCKXIBOVM?I\\MBQXOJQp@A`AYpAI|@QTBCLhANBIISUEDEbAd@MHPNh@Lh@Z~B^{@]WAy@_@MYh@HJIDDFI^FAQJGXB\\M@KLG]_@]?m@MLKMGf@Hj@AZE`@SgAQO?@Hi@?hAe@ZGKIc@?WIYQiBUm@LuEHmCXi@M]@}@MMFSMm@R[MANw@G}BPYHZHkBASJUIRGKGi@Ac@Nw@F}@CBKQC_@F?PKOO?ISl@SAUWMm@J[TPHe@B jfAul@HFm@EYHWIQFOPIGLSe@?UFQ`@eAR@F^@KFDDfAGpCLJIj@CVOaBGlBAHGm@G`AE]Uu@KSB h`A{l@PJ\\Mo@@ tn@ul@?D~@@ZKAGGAm@@c@J bu@wl@OLQOs@Ia@TBJ{@MgARAHe@ESLaANQPb@HmAP]P]?DL`@Vv@[X@@Jw@XKRDLjASs@b@~ASVIEEx@S?Dx@BPGMMmACDE_@]BGnAWMCv@Ul@HrCMNGSGZ?DSOQSGs@ENJ v}@cm@{@?EDRH_@FBPr@D~@U?Ei@@TMUG wxAwl@hACk@I]L fy@ol@TNTAJY]MoAB\\PVB hjAsk@r@Hv@Sg@c@RKqC@i@LhARXL?F e}A}m@TFdAIEEuAF ny@{m@JFr@Ee@MYJ uyAgn@NNhBBf@MIKYC}BH p|@}n@OFHX^@TC?I^?@MqAG rbAsn@GFe@CCHJHrCJBEi@ItB?m@Y}BRZQQGS@GH }b@ek@jAADGb@E@ISC@Kg@OPCo@ODIoBWcBIg@AMFpCV|@R|@d@CPe@N dz@eo@}@DQDDFc@HaDAYNh@HzB?tAGHURG~@IGGg@@ rgAoo@@LNFvAJZCkA[y@A zcAqo@d@DZEk@I[BDD mNuo@j@Hb@EMCJGi@Cc@J pcAcp@v@BSIc@D zz@yo@l@?HO{@HBD p}@}o@GFlBISEVC@G}AHMH u`A}o@pBFe@YOAaAJDF mJyp@_ALp@FHNPBHNV?h@KQEdAWNOw@EID[?GE]AYF {Ngq@g@D\\Jx@@x@Ct@MmBGq@D }^iq@dAHTCKGl@?eACCD]G]BFB m}@ip@`BA`@GNMXC}ASuA\\DP ju@yp@WF~@Rb@@h@ATIAEOEd@?`@O[MSAFCm@AYJaAFOJ xi@}r@_BBc@D?BrBPk@?nAP`@NpBH[@LBOHvAXe@Ft@JpDE@Ic@CHMaAFXM`@Cy@QZGFKeAB_@GrB?b@Gj@SyBOm@FOK}@CwE? |Oes@}BNd@FlDDcCBe@EOFTHsCM{@BKFzAR~@@m@@f@X?VWJ~@Fe@HCPT?YPj@@WFFDv@BYL?Ff@GHDu@NEN`@Bf@QEJVJqA@jB^pAFn@ZnBVPLHX^NGNRb@Z@\\Qf@?`Au@L_@ZQGMLGSW]EKWr@JVEEW{@Br@Qb@CUQr@i@XG?Gt@KnC?x@Q{AG`CKAGuCSGGt@EsBWFIkBGsADs@IuBLn@IAGcAKeDG_D@","land50":"m~Ljd@D`@MHMVQnAB\\KX~u@AcA@CUKCq@XcF?Oi@]MKMJOAQOGGSUC?SKAKLASMA?KSCGKCNIDk@CQBSIOJIOSAFGCg@RMf@AXQMKSLIKG@a@ZQII?U\\c@Jc@@s@T]G]TS@eAg@FFCHPN?DWEEBGTQ@EMBOOQI?EPKFQ@CHf@j@ETLTNGd@NEr@BPmP?BSOu@@_@OOM@?EDOPG?MSe@GFSoBOEMQMBBLOLKZCr@IHSB enKsAM?GSSK?OEG_@OOB?h@f@TBLa@RIPSLl@Ql@GHPIt@[p@ONLABIRGN[PQ?s@LU@KEUP]UeAY]MENb@ML?b@LPTL@FIH smJkYHF?IKYu@s@WIyAeBSKISDOCMSc@E@Bb@Ol@^PNXh@L?N`@p@\\NNT`Aj@ y}Jic@KDUCIFBFYIBXHNTL@NXJ^FVP?k@IUCu@BGNGAEICo@Z y_Ki[L?LY\\OLU@KGMWAMIBi@MSAQ[KYFCLf@zA@XQ^PT idKmb@EBQIK@GN?j@MLI`@J@?HNQC^VKB[E]DMFGTBLw@GCSP cgKod@@TOl@BFKFCHJGd@?\\a@@GGSJAPU }oLzXVJ`AASk@We@UKm@CSPAJRb@VT otK|GUJg@?SNIXI@GNDZlAe@PO^??JD@p@M?GH?TRJ?d@[V`@@[_@c@oACQJ]O[F mkKrHOFU^?N\\JXDLC^QNQBWEGMBa@G]@ u~J|YnBZFGN?HHZ@p@Mh@ATFHOG[G@g@QYAqA`@s@Kc@NKAKO[MGGNCGGMDANRNCFDD avJh\\SJELO?KFUVALb@R\\ITW^QV?^KFMUM}@?MGGF opJ~XIB[GILAGQCUb@DDX?F@IHh@@BQPNdANj@HZIEm@_@Qg@DW\\O?[Kh@YDSOESBKR okJ|YJRED`@Bd@M?CU?@]a@W_@LFZ wgJnXYVb@TJRF@BACKFKTOTCNUCCk@DUK[H kjIdDKRE^MZm@JJFFVCP`AYHQCMN_@TITBRGEKQI?OGGKEKTEGBKSCKN ylKhYd@\\XDPLjBb@f@ZBHt@n@VB^NXGKQJKIa@[W{@U_@S[_@}@MqACa@Ma@H whKc\\GDKA?NINAJPVUJIZ@b@MN?j@LTVNCJBj@Nu@Tq@LF\\x@STIV@VR^JDHO?]RPJ?dAc@LOH{@UY?MVY\\ON@Jf@RKFQJNL@BSPCLJ`@dAJ@JOM[Im@IKMIu@KGE?MIKWIIKWFQPAXJJC@g@QSe@UFKCC_@GI[JGO[?CKJs@EIg@VKR c`LfAq@@MHBNQb@Nb@Ix@Yt@AYGGEBGf@MCC\\ULe@?e@a@OYUOM]eAQIGDQq@[]G{DtAc@?IFc@@KNk@@gCx@aBVu@b@m@Dw@n@YBi@j@@x@aAT_A\\e@Be@b@EVBLdA@PN_@x@m@h@[L?pE`@IXa@d@]HMCQH@NE`A}A^KhAOJO`@GFJ\\FVGVU[n@H?CFB?^AIRr@Jf@CPBF?HOLBK?ON_@A_@LYZ@RfAb@h@Mz@BTGXFb@W\\c@n@i@K[PPv@FHGBKBHXPBABIUw@`@_@k@G`@CVSYGh@s@Lg@GIPCMKX@@WjAk@@GFDx@Q~@[lAGj@YFKAKQA|@?JMN@\\a@AWMQL@BZLDAHJT@NNNZBHIH]IMHYh@_@`@K@GYIo@H_@]OCg@HIFEOME?IJ?MSRFjAH`ACZWHk@|@OPDJCCMOKE]u@O_@We@Kc@F}@\\ ieKcBn@r@`APp@AXQrBD^Ep@Dj@GVFLPPl@Cb@Q\\[PM`@e@@KEKU]]OHW@]Q{@?DIa@GUDELDTN?NKN@~@`Af@LRRXEBB@DWTQF_@p@UNI\\FFD`@_@XKRMAC`@NE?FV?b@JF\\l@GHQMo@\\Qh@g@Oc@?g@PKT@f@ZQjAFd@Et@Lr@Ol@JEb@BVJNGPS@IWoAAo@L]@UHEb@FFEFSAc@FS_@WGa@MU?s@Qq@UUKPJmAKE@Yk@iAE?ILQAYg@UE_@FSPsABg@PUImAHk@QMOKCEQQESWQDGL`@p@ qnIvQ[TcADQRO^}@DSE_@H{@BOMK[MIM@SVc@Cu@Xm@@K\\MF?XUHo@Dw@Gc@NARDf@IRKF@F\\M`@EbA[x@JtBIxAOhA_@x@Kt@CZLVAh@Ir@SpAKBKIQx@SbAAAKIE?HI@Q_@K?Ga@USiAPSIAIa@H qlHiOa@EeAFc@^ITWV?TEHc@PKNe@Py@f@mAbBc@VD]KEIBYVQ^]F_@XMb@ONu@PKNDFl@Rc@Ek@WMBSRIVb@V@NKHFJIPQJaARMhACH[P@LPPAP_@Ui@?QJm@z@AJNRDRGTF^CrADbAFLJAZYXRj@UCd@F?jAqA`C{Ah@w@t@k@Zk@PMVa@@]d@_APo@j@q@Rc@p@_@b@qBRc@r@a@d@OHo@TMh@{@NKb@KbBgBVi@A[ECm@@g@Zc@F _lJ}S@HMES]I@GX_@NGPFL?XJD_@EQKKRPFCFe@IOFGJaAV@NHHl@Lh@AFNe@^@Jt@J\\GRRBD_@f@NBHGFHd@?[RATYLAHFBMBDDMF[h@@HXR]^w@d@a@`@FHb@D`@EZUCTTNTn@Dv@Il@^L^\\JCDMAZn@l@M??ZHFSDAT@HRB@BGAD^NFILRTHX|Bv@FCHiAFHHC?SHJNGJJXDDC@UZB\\]DVTLNF^Gh@VBq@JQFHXCj@LHGGIRJJK^DN_BLMGa@DW\\a@f@I?IIIXS?QGYEC^_@Bk@Ea@QKJ@EYSSIUYIGNMHYDWA_@PU?SLK?NG@OKIIg@BE@QCESD?YGISK}B]}AkBIa@g@Gy@c@C?@Jg@EOWJEBOQQMDMGQYGWc@g@Ym@G@BX mtIod@@H@IDFCRDJH?DXN@t@d@PBHPN@x@\\PIFODXJCHIJFM@AL\\?_@PPXl@c@c@f@GPHFH?t@k@_@f@CHBH`A\\P\\RPTBJAKMFEAoAEUSG@IZSL@f@c@^CDGBFPFFEBIMICMDOJGPTR?D]AWP_@@FN]|G?DDBRPZLx@^v@?x@K^@NMB_@IKBMdAMNCGKVYfBHEDYHACODEHD?JYh@O?k@^[CSB]d@]VWDS^w@l@_@t@El@J~@IV@x@IN[Rm@lB?DHDRYAN\\?TLJU~@_@PQf@Sb@a@XITSEMDWx@eAGEPc@?[X{A@g@Tm@h@k@AUNKCMVAHWFIH?BOVQHSJGNNJCF_@AUm@oCLNBEDy@U]EY?c@MKFENBCY gaKhDJACQIJ@F syJ_REFQ??DHDFEZBDEOMK@ wbJdUP@PHb@?b@GBEMQoBAIHVJ scLaVD@@OMSD`@ k}Khb@JYIGERBL s{Ll`@FDDKECGH gjLbj@GBCGEDJPb@??MOMKCAJ whLdj@J?IOELB@ {iLpb@FD?CYe@BPLP aiLfc@NFGIUKLL uvKnc@MLv@CCIKABQMMO`@ ewKpb@g@CWO[XFLF?FLb@Rh@]Ng@ECSR {lJsWDFBIAOG??P wuJw_@J@BIIGMFFF cvJqc@H?FYQB?T g~Jw_@HD?QOMCFHP q`Ko\\B@@EEo@_@s@a@oABvA\\ZRt@JL kdKq]VLVBPAJSc@_@OAWLAV _eKq[@DJE?GGAEH qaK{[?HFBJIOGCB yvJmODHFENLL@?Ga@SIF q|JaSL?NSCCUGUHCBTP }hKo]DGGUIXJB wgK_^PSAQMMAr@ qbKod@AV^SACp@?FF?G omMfQTUAKSF }jM~OPMMIED@P igMvMDBFIKKEHBF qjMbEe@DVNl@CRD?GEA?GECg@A u_MnYXKYB?F u_M~YABLEXSe@T afL`As@DYXUJTJVCFEH]HDRKDI kfL~CgADeALbAHhAW?E wdLnBH?BMK?EDBF aqLdY\\?BGKIKAIR kvKhDEHBHCFPDb@ELK}@O kxKbCN?DEH]UGMBCBFb@ axKlADFj@DGGi@E ewKr@NCOEEBDD ywK?m@NELFD^AXYD?ADKNMB?FL@DMNDBIXEKKm@G mpKmEN@FYIO[MGJDXNN slKp@J@?WO?BT ylKlALACME?CN smK^KLFNEFQ@?JFBLKNB?ONMAOMDIG ooKdDHDp@?NGEQQKYHWNAD adLxP@z@FDRAZ[?CMACOLMM@O[GAOZ mcLbSBNPVJDHE?c@IAFC?Wi@X k~KlQFFI]Qe@EBDVLNDN _~KhQDFDAB_@IDER {oKnJFDHEJHDGIIWGE?BN }_KfMAXFID@Ff@UL@DTDLZPADQQYI{@GQMEIP g~JlOFJNCHB@EKWDWCG_@ME^LRAJ k|J~OD@PSKQKF?Z c`KzKHJDAJQEES@AJ }hKtFFCJa@EIGBEj@ yhKpD_@Bd@Hr@@DI_AE oeKhDU@ADKB?D^DNCh@HHMISWA]D a`KtBARIKIAIH@HNDFEHPDEEE@SZZFMIY_@? y{Jf@AHT@GKK? ikKsKH@@EKQHGCSIDEPHX ugKwINA@[Q\\ swJtRBNB[Cg@EP@`@ m{KnU@DRMOAEH }wK~XF@WWOBZHBF kyK~WR?A_@e@s@KCIFHDEPFP\\d@ wtKzWDFD?JKAKS@AL mnKhX]FHFRG?G gkK|VAFVDHNj@GVH?IQUWBe@KSF u`Kd_@HB?GMKCDH@AF g_K`a@L?AMUE_@UCPl@V {{Jb`@PCOKM?JN idKlXADk@AG@AJdAJFEEG@CAGOC kcK~XLTF@BKH?IKGBMOE@@H gbKzXL@TX^AWUHCU@QKMH k`KbY@BZ?SOK@@H itJhZF?E_@KHJNAD qgJxTNAAIQAIDABNB ooJuKPDJKCMUFCJ unJgIHC@KMB@J yjJxIBPDIGKAB mjJ`KRRFc@Ic@MGCz@ osI`DJBBIO??D yuItBVHA]YDBL oqIoJL@FCMKNCFK?EWQOV?LFN oiI}GDA?QMFFJ y|HoEGLDNJDHAHOAKUIEB a_IcBBBHK@_@QN@V i_IqC?Jh@ODIk@HCB }`IiA@Bp@O?UCEm@ZAJ kaIwAFBd@UAI[HOP waIu@L?COKF@F gbIaAHKCIKNDD adIuBK@FNJGGI yeIyBGPFRNKAIPB?GIGUC mfIPECOLFBTKLBJEISWR oeI`@KJHLFADFHSCGQC ecI`@Z@GMQDAD cqIjHBLHFF?JMBFRBD[Ic@QAe@NGLHN soHqCm@n@Jh@LCFWRIHWTWO?KKKF {~HbPF?POICQF@J yxH|HCLJI?ILM?SYTBP cxHpGDFJ?B]UN?D _wHhFVGDICMIBOZ {tHpDF?XOTi@GWQCGB_@`AAJJB urHt@DBHCK_@HUI@KVFZ eoHoEVMS@CJ mlHkF`A]FOGIIBs@b@CN c{IqFFAA_@E`@ amJkUDB@MSI?LJD edIo_@Bd@Pc@MCG@ }cIeCNFNECIKAMBAD kxHqOF@CQIBDJ _wHeSGHPHHOSC wwH}\\@JHB@MMA orHuW?FHBBMEWKFBP mdHkTFHN[AOMEKXBL a`H_`@L@?UOMERFL w`Hac@D?Ja@GKM?CFFd@ }qHga@ETJOF@GIE@ _sHuc@BRFADWM?CD e_KcV?BLBAIK@ ahKwT@DFQCIEB?P kdK}b@J@JQOAGP mxJfUL??IMB?D i_KtYBDDAACKIMBPD knJbYFA?OQCHT","idn":"soHqCm@n@Jh@LCFWRIHWTWO?KKKF {tHpDF?XOTi@GWQCGB_@`AAJJB okJ|YJRED`@Bd@M?CU?@]a@W_@LFZ wgJnXYVb@TJRF@BACKFKTOTCNUCCk@DUK[H kjIdDKRE^MZm@JJFFVCP`AYHQCMN_@TITBRGEKQI?OGGKEKTEGBKSCKN }_KfMAXFID@Ff@UL@DTDLZPADQQYI{@GQMEIP g~JlOFJNCHB@EKWDWCG_@ME^LRAJ oqIoJL@FCMKNCFK?EWQOV?LFN cqIjHBLHFF?JMBFRBD[Ic@QAe@NGLHN afL`As@DYXUJTJVCFEH]HDRKDI kfL~CgADeALbAHhAW?E ywK?m@NELFD^AXYD?ADKNMB?FL@DMNDBIXEKKm@G mpKmEN@FYIO[MGJDXNN ooKdDHDp@?NGEQQKYHWNAD }hKtFFCJa@EIGBEj@ yhKpD_@Bd@Hr@@DI_AE oeKhDU@ADKB?D^DNCh@HHMISWA]D kyK~WR?A_@e@s@KCIFHDEPFP\\d@ gkK|VAFVDHNj@GVH?IQUWBe@KSF idKlXADk@AG@AJdAJFEEG@CAGOC kxKbCN?DEH]UGMBCBFb@ qlHiOa@EeAFc@^ITWV?TEHc@PKNe@Py@f@mAbBc@VD]KEIBYVQ^]F_@XMb@ONu@PKNDFl@Rc@Ek@WMBSRIVb@V@NKHFJIPQJaARMhACH[P@LPPAP_@Ui@?QJm@z@AJNRDRGTF^CrADbAFLJAZYXRj@UCd@F?jAqA`C{Ah@w@t@k@Zk@PMVa@@]d@_APo@j@q@Rc@p@_@b@qBRc@r@a@d@OHo@TMh@{@NKb@KbBgBVi@A[ECm@@g@Zc@F u~J|YnBZFGN?HHZ@p@Mh@ATFHOG[G@g@QYAqA`@s@Kc@NKAKO[MGGNCGGMDANRNCFDD avJh\\SJELO?KFUVALb@R\\ITW^QV?^KFMUM}@?MGGF opJ~XIB[GILAGQCUb@DDX?F@IHh@@BQPNdANj@HZIEm@_@Qg@DW\\O?[Kh@YDSOESBKR ieKcBn@r@`APp@AXQrBD^Ep@Dj@GVFLPPl@Cb@Q\\[PM`@e@@KEKU]]OHW@]Q{@?DIa@GUDELDTN?NKN@~@`Af@LRRXEBB@DWTQF_@p@UNI\\FFD`@_@XKRMAC`@NE?FV?b@JF\\l@GHQMo@\\Qh@g@Oc@?g@PKT@f@ZQjAFd@Et@Lr@Ol@JEb@BVJNGPS@IWoAAo@L]@UHEb@FFEFSAc@FS_@WGa@MU?s@Qq@UUKPJmAKE@Yk@iAE?ILQAYg@UE_@FSPsABg@PUImAHk@QMOKCEQQESWQDGL`@p@ qnIvQ[TcADQRO^}@DSE_@H{@BOMK[MIM@SVc@Cu@Xm@@K\\MF?XUHo@Dw@Gc@NARDf@IRKF@F\\M`@EbA[x@JtBIxAOhA_@x@Kt@CZLVAh@Ir@SpAKBKIQx@SbAAAKIE?HI@Q_@K?Ga@USiAPSIAIa@H suIiEHJIJANsAjA{@SeABKIOAI]]Km@?EJ}@R[So@EMBQg@MKD[g@YHKCYKKUAIg@Aq@IYQMOBUEQDIGy@Bo@NJH_@f@NBHGFHd@?[RATYLAHFBMBDDMF[h@@HXR]^w@d@a@`@FHb@D`@EZUCTTNTn@Dv@Il@^L^\\JCDMAZn@l@M?CLBLHFSDCHBTRB@BGAD^HFDCIPRTHX|Bv@FCHiAFHHC?SHJNGJJXDDC@UZB\\]DVTLNF^Gh@VBq@JQFHXCj@LHGGIRJJK^DN_BLMGa@DWRYr@UKOTMBIGg@EC^_@@w@CUQKJ@EYSSIUYI enKsAM?GSSK?OEG_@OOB?h@f@TBLa@RIPSLl@Ql@GHPIt@[p@ONLABIRGN[PQ?s@LU@KEUP]UeAY]MENb@ML?b@LPTL@FIH otK|GUJg@?SNIXI@GNDZlAe@PO^??JD@p@M?GH?TRJ?d@[V`@@[_@c@oACQJ]O[F mkKrHOFU^?N\\JXDLC^QNQBWEGMBa@G]@ keK|ZAJOECBBLLBI\\HLt@n@VB^NTA@IIMJKIa@a@[EFU?KWo@W adLxP@z@FDRAZ[?CMACOLMM@O[GAOZ mcLbSBNPVJDHE?c@IAFC?Wi@X }oLzXVJ`AASk@We@UKm@CSPAJRb@VT qwLdG?rJJf@KN?|EbB_BMWPPv@FHGBKBHXPBABIUw@`@_@k@G`@CVSYGh@s@Lg@GIPCMKX@@WjAk@@GFDx@Q~@[lAGj@YFKAKQA|@?JMN@\\a@AWMQL@BZLDAHJT@NNN^?Nc@IMHYh@_@ZEFMYIo@H_@]OCg@HIFEOME?IJ?MSRFjAH`ACZWHk@|@OVBDESUE]u@O_@W[Im@D}@\\q@@MHBNQb@Nb@Ix@Yt@AYGGEBGf@MCG`@a@JUAe@a@OYUOM]eAQIGDQcAc@sA^QJaBh@c@?IFc@@KNW@ aqLdY\\?BGKIKAIR y|HoEGLDNJDHAHOAKUIEB a_IcBBBHK@_@QN@V i_IqC?Jh@ODIk@HCB }`IiA@Bp@O?UCEm@ZAJ kaIwAFBd@UAI[HOP waIu@L?COKF@F gbIaAHKCIKNDD adIuBK@FNJGGI yeIyBGPFRNKAIPB?GIGUC mfIPECOLFBTKLBJEISWR oeI`@KJHLFADFHSCGQC ecI`@Z@GMQDAD yuItBVHA]YDBL wbJdUP@PHb@?b@GBEMQoBAIHVJ wdLnBH?BMK?EDBF slKp@J@?WO?BT smK^KLFNEFQ@?JFBLKNB?ONMAOMDIG k~KlQFFI]Qe@EBDVLNDN _~KhQDFDAB_@IDER {oKnJFDHEJHDGIIWGE?BN ikKsKH@@EKQHGCSIDEPHX ugKwINA@[Q\\ }wK~XF@WWOBZHBF wtKzWDFD?JKAKS@AL mnKhX]FHFRG?G kvKhDEHBHCFPDb@ELK}@O {~HbPF?POICQF@J yxH|HCLJI?ILM?SYTBP cxHpGDFJ?B]UN?D _wHhFVGDICMIBOZ urHt@DBHCK_@HUI@KVFZ mlHkF`A]FOGIIBs@b@CN k|J~OD@PSKQKF?Z a`KtBARIKIAIH@HNDFEHPDEEE@SZZFMIY_@? y{Jf@AHT@GKK? swJtRBNB[Cg@EP@`@ qgJxTNAAIQAIDABNB mjJ`KRRFc@Ic@MGCz@ g_K`a@L?AMUE_@UCPl@V kcK~XLTF@BKH?IKGBMOE@@H gbKzXL@TX^AWUHCU@QKMH k`KbY@BZ?SOK@@H oiI}GDA?QMFFJ osI`DJBBIO??D eoHoEVMS@CJ gaKhDJACQIJ@F c`KzKHJDAJQEES@AJ itJhZF?E_@KHJNAD snJ_LWACJPDJKAC unJgIHC@KMB@J mxJfUL??IMB?D knJbYFA?OQCHT yjJxIBPDIGKAB axKlADFj@DGGi@E ewKr@NCOEEBDD ylKlALACME?CN m{KnU@DRMOAEH u`Kd_@HB?GMKCDH@AF {{Jb`@PCOKM?JN i_KtYBDDAACKIMBPD","prov":"m`Tpi@XHCDS@BJZ?HGHZH?FJNAAFLJOAQJ[AIJICKBCGDGEKKAGQQEFKEE^@@] a_Tfj@AQEHEG?BSCCGVG?EHFRMT?@FC@DBBE@FKL@F\\N@PMAKJO@GKI?I[ mvS~K?SGO`B@QPFPOj@BJQECYKDUSHEAEOC?FCC ypSzJVJBJCLSCMNIES@KIOFa@B@OGKPS ozS`QPNUJO?AQTI c|SrPFJKDAIDG syS~OZMB@?IJ?CKr@BCUNFNA@DBORDAJHJKl@[BIF[BKLO?Q\\MGOBOA?O\\MMk@ itSxMWRSEANc@KBRGBME]?BJK??HK?SJQUSGbBUTYJc@PATRJEBXPD _lT`l@JDGHJHELH?AF\\FGHSGS@ amS~JVCDFSHIM kjSzJi@x@ULOAGLjAf@^QHBEJDDQBWR\\f@IFA\\FFOKQAGDBEY@CDIEKBAGEB@QI?@KECKJIA?DGCAHNNSHCJG@QMAQDGQGDECc@W@AGFI_@e@Y@SKt@EPG^HPID@?RDMCOLABLNFBh@A]FUIBEMWS@WHMVADJH@DHCIIAAKFENFJGBIBH?K ojTxm@FAAITc@RDNL@CJ?FRFBADKAAHSHQ@AESHa@?@KLC?E seSrL@WNA?IF?BE?M~C?g@JUA@FIBWMk@?FNKVGAe@l@Ac@ k|Sbd@T?EDDNEDH@?NG?EJBFCHHHEFGA?FUFICBGCA?QKIAYf@UAQ s~SrPVJML?EKC@O saT`ORABEJDPAFFCFFNEP?IF@BFCJLJQCJRETI@HNCFm@OAGHGKG?GTUSCCMYCVQKW aaT`RUVCRSC?OYCDEEUOYBYb@]H?BL@OLCJVWPXBBLRBSP?L {cSnYRBHQX@H^HBSXc@LQ_@EA?OOCAETC i`SvVDWHCBMPSf@T@HCLS@IXm@K o}R``@JD@FUJMPAEODAEDCE?AMj@S c_SxTFURCAONKH@DKASRSDWPUJCALJPBRPLDNLDBBCF}@j@CFw@`@AIg@U u{Sxf@BMP^DCBBPCBOX?LGADD@DIFFCNHBEl@GLI@KGIDUEGD[FOI@M[?QEAGHI@MTG?GF@DG kzStg@KJ?TLECCHKGK iiTll@AEVIAOBFN?BCEC@IICAIG?E]DQZNNEBG@LLPGP@NNNUD[XO?ABOMIA mdTdk@j@AIDD`@QLYDAXMHI?@DQAEE?KI@CIHORPRKOGGWLI@GVK u}Slk@JKL@AQ_@SNSBFEKD@ECDEG@FEAIDG@FPDZ?AJDFSd@FBAJJEFJG\\@P\\HFFAF}BLAQIKDMEEl@IMK@G ahTxl@^YPADGJALDELDRWBGLC`@iB?RI@DPARI@IJ?M[ egTfi@CED@LLJAFIBBJCDFBIGIBa@PHDIPNE^]DAN[D?FK?CLQq@ uhSr]MGRILTMF@IGA ubShT?TFBHNFMHC?NJJ@NVH_@VGJQAIH]?EODKKOFg@KU@ELDVO w~Sjl@DDELHJ@Pi@Py@?E[?KHGIEDG[MAQICCKHMHBVIDDGLN@HRJ@DJEFBFJCHBHKN@ keTvg@@GZWFUBBXID@GFNLh@Q?TFRGHLJc@TQ[GLIGSHOQIAAHQI y|Sng@GTSSO@BE_@II_@KI^KZc@`@BLI@Pg@T@XJH?PB@CFHB ecSn[i@\\IRIAEJQ@KJGK_@Q@GNAEKFKJACMHAPJNKMc@ZIBGDFNB?ND@R^ }jTbn@AJ_@??QRALF i`SvVYIAOKK?OXB`@KLF[\\EV {qRhRMZHCADI@KPG?NUDIEB?CFCUCBWC?`@_@ gwRzJBDSXIE[?EJHD?HXNADu@`@@S]?O]KCf@w@ u_Tzi@DCFH?J_@@CKRA@E cfT|l@TENJSJQQ q{Spe@DNF@CHBPIECMCLIKBEAOJE a~RjV?HINDHEBUOHCDUN@ kzStg@FJIJBBMD?UJK _uSxd@UAAFGGHUAIHF?JLL e_Thj@EGDKFLGD ueTdi@DKFHCJII g{S~f@LKJBCIPJCLQBCCEBGK }ySbe@B??LEB?DK@GQF@LI mzSxe@ABKCCIJCDL wzSrf@CWV?GREABHIC q{Sle@HDFADD@ZGDGABSGAES q{S`e@XDFEP@MHGCSHIE?K qbS~S?SD?CCFMJGHHAJLFG@CHOA?HOC qdSrYMS?KKWJBDFTIRDMZ@LUD _mS|QOJEIG@IGCKd@OALDCDHCJ avSjLQ@HQPBIJ ijS`TNECJBVa@H@QKUZ? {vSrd@L??HNH?JOA@DEBKCEIFC?U g{S`j@@JDDOC@IDC wwRzKGd@YO?IIEDKZ?HD yySbe@H@PPg@HJO?M _zSvf@IABSTCAXM? ecTll@FBI^MC@KIEVM whT`j@I@EKJ?BH wfTrj@F@?IJ??GXCBQR?Bv@WJEJIGO@SICSDE {cSnY?QJYT?PF?F[RCJSC ocSbXSEUHEGKCTt@YOEMEDIAIWGE@EMGC[GCDIG?DGEMZMPFBHDQVBd@EHRGf@JNEJBN exStf@t@IHVN@R`@APBDDADLCJGEU@w@b@OA?QIOQIJCFMDm@ICBO {~RbTWK@i@HIV@JEDURIJUNIJ@OVEVSR@REJIAOJ@NSB mdTdk@Cw@HG@WZKHFFMNRWN@NMXPTEDg@CEB _|RbPMCQHB]SUFQa@MAFIAUc@U?KIBIVQDUbD?g@v@JBN\\\\?@h@YE[^UH ueSdZY@C]QE@QMCa@a@IBYCa@[Q??GMICOHERJ@KL@AER?Bc@T??HPANO`@B@FHI@PLL?JQG[LDLEFF?EHFBBZLFADFDHVH@DEDLXNCF[J sjS~QHh@EBDR[?HX]??MKGK]JGDOEEUBMILIBFJCFDRGJ?CDFEJB udSzJ?LCDG??HO@AVSGHKIOHGCK s{R~Od@e@VFAWt@a@HJj@ZW\\c@TOd@c@p@QIEOQMCSKQ@M afSzJBJIFHNIJRF@`@f@k@LHEZLFPIHDCJ[L?FKDIMADIDGJDRLJORODBFS^YTAJKAEDGECS]YMBUCAFI?@_@HE]g@VSPCEEDKIC_@PkAg@FMN@TMh@y@ }cSxTc@FWCCNE??SMM?YGI@IXUR_@CGNENSZBD@?Lf@DCHFA?Jd@Df@RA\\[PSEWe@KFGLBBE?C\\WNMEAD q_SlRg@Se@E?KG@BIg@E?Mi@IKWDMJG@EHLJE?GZMBKVGFJGHNV^NFLXBJABGXEDLRFJF?BKH?FSHETKDWAIH {mS`RDADHDELHTCDDENKFFHAJPN?L\\?CVSKKHFLJF@FGBICSHO_@G_@YE@w@CGFQ }mSbRCnAXDF`@YD?FUNB\\MABJVVDVE@s@WIQC?CW[I?OIOENMC?HQ@?HEAAHI@B@GJBHIA@FEAEJG@EGMJC_@Qe@XU?[Si@a@YHo@LGNBLGDI?e@TAJGDSE[^JXA^d@GH@FVABb@EDPFEFFZLBHMPG sfS|Yc@SGLARI?MPYEWQAUI?KKDSIM]MIYRIHBVC`@ZXBHC`@`@LBAPPD?R uhSr]UAQFGM[@GIFAFSECDAGM?IHAV]d@LLQH?@SFMRNJ?FLXAL`@OJQKI@BLK@GJDJO@EJI?GNGKM?GFLF olSxVHX\\LHLERJJH?@TLJ]\\E?A[GMo@[GHSAMe@SO?EJ@BCC]\\[N@N\\ }pSvg@NBPNOG?RKGEW qvShf@?GLCJHPGBFHKHBALD^PJHCAED?DZTTDPF?HOBQTTHAEPQGOHEASDYEi@?BKEME@CE@MIWMQK@CQGG udTzm@HCFDCPmAADWL??LLDH??GRE _lTvi@FNJFBLKh@KE siThl@e@IEGGJI@Hg@CMKGGONMNLPB@R\\b@ET ajS`RFGTBLC\\XDTV?FLKJAGa@CONQ@?IS@AEODESDCIg@DCLJAG _xR`MB]HWLICE|@?E\\JVM^Y\\k@[GQ skTfl@JCFKDFd@FUd@@He@E@GIABOE@CGFI o_T`i@@YFECOLOXJCDR?LPGH@JIBGEM?_@PEI g_S`UMGa@J[COPIOGCAYFELB?IN@FKXL\\QAJTFBHMV u_S|JHAETWPCHJHT?Tb@H@@G`@LGPRTELBL_@MIOe@PYCGM_@OOWFIGKUFKEQHMGDUGQJWGKj@?VLHC?GR@TIP? wbS~XPSQGPIP@FK^Wj@JRNDCKP}AdAICI_@SC _uSxd@FBH`@ICIJCGQFKIMB?FIBc@BDWCKHQMGBG\\AB^EBHLJCAEN@?IOK?EHKAIFID?@HKLFND?AGT@ m`Tpi@QE?QDAGE?OMKFII]FY`@JRCFFH`@GJBNGDA^]H wxSfi@NJHVAFGESD?NNL?HJ@DVELGCWJm@B@GGG]IAQFUGSMB?WP]JDVGFETDHEJF g{S`j@EBAHNBEEAK maTlj@YHICGJQU@GHK?UTOBFFAXQ@LFDE@?PRHAVOBOC qySvf@@YPGQOOCBK^CFDPCLFIPBJGZKIAHG@AGWF }cTzl@HDAJNBF_@GCEc@PI@LHB@PZLEFHDIF?JDZwA?BQEEM@FOAIRC oiThl@@U]c@ASd@CDJHA@RF?@HHB?PQ?AG@LCDSD@DEC a~Szh@V@EDDBEADJCGIHBOEDCCBCGE","lampung":"wqcA`rBGERU@SGIAIBIF??EDE?GB?@KHD?E@?CEFCBFD?@KFAPTH@@LDCLNCDM@ALIDEP@BCBBBMGADAUEAA@@EQCIBIJBDED?HG@GJ gpcA|jBM@OGABCE@ECEDOCAAGIEHGQOBCDFR@@EEG@AFBVXADGACBJNAHHFI??L asbAvdBDG@QJMLA?MLCN@BOB?^LFLRLJ@BDH?LLH?DH?FLRY?YFEG?CKEKEI@[FADKJME?UGMGCARKFU^KC[NECIJQBSNEJFXCFGESBQNBHCF]XIDg@FKJSXENc@h@IDAHIFUa@IaAGSBKAIUBAG{@e@_@_@DUTEDBRC?o@JGXFBEAIJIDYf@DFEPJDAJOHJPBPMN@BRNRF@h@EJEBIBAFFTBb@@HIFB@HHACHC?DDCBBHTSRCMY {scAz~BBCHHDC?HEDO@GKBID@ kscAh~BEEFGBFED arcAj~BUOEKPFLNCB }tcAjzBN@DFBJCDKDMEEOHK {zcAzxB?AFHGBCKB? oucAzxBDFHC?JF@GF?HOEAMGCHCCGB? wqcA`rBIJKZSZWFEFI??DSFMPEAAOEACDCEC@BRUVDRCXKPG@MBMCK@GFK?ED?^ICEMKGIQECAQC?AGC?@CCYDWKSKeAFAFBBLDCAHBA?BFB?EBBDACGFBAK@D@GNPLC@GF?@HHA?GJOCGPE@c@^GESBE\\@ABBABD?FD?BMGA@ICEBM?SEQHOBEH?@EFCAGD?FJZ?BB@UOBKCAWR@@GEATA@GM@?E`@@?@LH?DHCBQLDBFJMBQBCNDBGXD?DHDF?FF?JIV?FJAFKB@HRF@BJm@J[XUUG@AJE?CGGBBFAA?DIEAJC??FED?DG?CH@HFHARSTFD eqcAfhB]O@IXCESGGQDICQ?HYUWCACFE@KEM@IKMBQIOFGAISKDIE@OKM@GGGI?CWWGEFE?EIG?ABM@GHKAAEFMCIEEBMAQF@FKFA?EAE@EGIE?ACDACMDEB?@BFA?OF@DGFHD?BED@BGHCCC@GHEB?BHND@QHBBRJ@BCD?BJB@BKV@?GDA@EFCF@BGHHBCBBDCPJF?BD?CF?RDHJ?FH@FL@AFDJVBA?DFA@BDA@FTDJE?OTB?JC@PXJ@CNLP?THTXj@HDANB@?PDJD?FFH?FQPE?CHBL?PXAJBD\\H?CKI@E`@JFD@DNB?PFCLHJ?JLHCHLNCH@BBRAPQ^^QBQVG?EBSAULSCOUQ?IHIC?HG?AHE?ORUFMVICCBEJWCMKABWGMIQa@KGEWALEGA@DLCDGGMAKBCKOAAIQHAJG?ABIDCHOECB?MH?IG@IKOBCF@@EWYIC gpcA|jBCPKLCGMECPIB?EMI?Aa@A?DLAAFU@D@AFSA@VJBNCATCC[?GKE?@FGBADI?CDINDP?RCLBDAHF@CLE??GCEC@@C]ACDDR_@FAb@QDBFKN?FI@AIG?AFMBOQAFAE@JGCBFC@EC?DGC?CC@@IEBAIKK@WEU@wBEQUWB{BCs@ESSQDSLSDY?o@Ki@BMNECK@OD?BGB?BLFD@PCLDDBHEDBBEB@DJ@FILA@CF?DHD?DGVFBVH?FFAFJLANHDJEHRF@NGPHLCHJLAJDDABGB@TVIXP?HBPEJL@LYBAHH@DFLDDHADSAEGCBPNIFHD@FB@ENBDADBD@CNFLA wacAjhBQPS@CCIAOBIMIBKMK?MIGB?QOCAEGEa@KADJH?B]ICE@KQYM?IC?BQDGPI?GGE?EK?QCA@OIEYk@IU@GCONITA@GFCJOVE@a@FIEGB@@ODEDOVBNLLGF@FHJDLA?JD?R?ZO^CEJDHCDb@VDNNHBFADMD@DDBQVDHAHHJ@LDDDCb@BCHDL\\z@@f@SBECUDET ezcAjuAB@JILDBA@IGKNC@MB?HHDABK?CIE@GLBHE@HH?CSKOJWLI?CMA?AFIFFNEESNKHHFADMGO?ET?FKHBTAAYHCR?NJB?DI?UJQHDDP@TLB@REJHTTPFIP?NHHTD?BEF@@FED@JBB?DDFD?FJAFGB?FN?JXHFALHLGF@DGHDRADMB?GOC@LOGCFCA?M[GKKUL[AUSc@B?UM?IGO?@Z]??QWA?RO?q@TANI@ACS@?Mk@E?FYCB_@ qpcAxwB?GFPB?@EFHB?@CLHCBa@@EMG@ACJI aqcArwB@CBDIFAHE?@IHI aocA~tBHDE@BDE??BGACGBAGCLA eocA~sBFD?FKAGB?CJK aocAxnBZYl@K?CCGGAISCAGJK@?GHW?KGGG?IE?EYGHE@CF?@KPI@HN@BJJCL@FFBEEM@ADF@MDVJFJVG?ID?HBFHBFT?XM@?DEF?FE@ADB@BJ@CR?FBFAHFJ?QDDDZDNp@MR@Vg@Ro@j@ADI?Db@ILE@ELc@D?JIBEA?GICEBAGJG?BP?@BFECCHIKEEKMCEHEGBGLA?EFGGAHESKACBAHB@GC@BC@IDADGEIKAGEUHCACIDECECBAGCCH@AK?GB?CACFECHWLFCCBCACDQHE@MLABEMOEB?IGE enbAzeBKNBNKBKSM?WPAPDDEJI?EGI@CFMBOHCJMPIA[TCA@@EL?LHLJBAJEDQA]LOTJJAFUHAF@FSLGRYLGPm@TOL?HOBg@\\MXBHB@DCAHo@T[REF@BOLEJiAdAGVDFFA?FSJECi@??WJO?OBGCIICNKHAR]AAOA?SIONSHEBIFINEBBDA@CGGRI@ILG?GTK@ED@FG?GHK@Or@y@@IHERUh@}@JKf@GHE\\YBGCIPORCFDBGGYDKROPCHKDBZOJBT_@JG@SFBFL?TLDJK@E`@IZJBHF@ gfcAvjBJEHJ?DGN@LFJUPCNGHACABE@MLG?AJBHEDECEJMHHHIFAJFRHD?JIP?DKFUF?[LSOq@[EEEPEK?IGG@GCS?ABCKCA@EDA?GDG?ELA?QG]MG?MHEF?RRVF@CLJVBDKBCHBLWTGNSD? agcArwBNGFGH??HE@MZM?IHCABWHG }|bAboBi@p@ANIJ?FGFEAADUJ?FMFAHSHFFABE@CCODGHCHIDORHN?RN@@@S\\I@OJHBBHCF?NKN?Vk@AECJWJIIU@Gh@{@?GEAH[p@w@J]JGYYUCCEAD_ALMPAFE?KJMPa@JGHUFAFE??BMCMBLDSPIEGNKCCBK?EB@DEEC@BDEJACCBIEEJGEK@@JKAJNQMGD?HACKHME?Kb@EDMDAHMEc@H?@En@k@f@SABTGLIACFK@QIEGS@KHGIILIDKDBDECI@KF?LMDA@C@BFIBOTQGKAMFO?EIKKD@IF??IHBHIP?NTRBTMR@DCF?PWPCz@d@@FTC@HCJFRH`AT`@ uncAb_BASPM@_@FKC@QIDEMIC@CISNKQDC?KJEAONAJI?GCAIAEBAGR@@_@ZC?MGCK??WOCGWCAPKJJZF?LB@BGNFAMNB?FJABGESFIAEHGF?NT\\?JD@DJ??DIRSNI@CHAXB?@NETDVECMF?EEDAECDAECBAC?BE?@@CBAJA?@RHBP?ZMBDBPHHDROAENEDANCAB@C?DDGHA`@WDKNGBAFU@OHKOBOKAQYBA?KOA o{cAz_BGECMC?CFG@BXIDS@MYPQBSCOIIBi@Ga@DAFBPSFACSLIFKBm@Ey@D]FMJ?FEBB?FJNCXXB?Gj@D?LRA@BHA@Op@UN??SV@?P\\?A[N?@B@ADDL??Tb@CTRZ@DEABB@FVNB?VJ?FB?L[BA^SA@FDCH@B@?FKHO@@NKD?JEBJPROBHBALHEDPHBAGJA^QL@RG?@LC@S@ICAGE@ACG@@CE?AECAEOGEA@GMIA?GOOUA?BCEG?QKEBCCCBIICFGAGBADE@?FWAAHE@CME?CBKACSICAPOECIC?IDAFBBIBCFEACDE?GIEFGA?NG@ACC?EDBLE@@BD?FH?PG@GJGA c`cAffB]{@EMBIc@CEBEEAMIK@IEIPWECAELE@ECGOIEOc@WBEEIDK_@B[NY??KM@KEGIGAMFOMG?EUIICQCE[LQ?ICAS@?@KBCAAD??C@BBC@DBE@DDE?DLGDBEWDUAOC?@YBIHAROHYXPF?@HF?BDX?LD@HTMZJBC^@HIPACCBEEADGTPA@b@J\\XDEFLF?DGHB?DNNPDBPRNBJBB@TBBCXBFF?@FGLEf@DLD?@DJF?LDHAHCBMG?BLD?DGH@VOV?DGDO@ECHPJLA@EBGCO@OCEXKH@HCDYGKFAF","kab":"kwcBjcCVDTLNGPB?xFq@y@AQIIEOa@G@sAS?GMKAKFCGK@MGC[bAQPFRK kodB`xCLKOI[GCHKBOCEMJSPCHOVCJGR@F@J`@NFRl@JNIDW@]^EQBCEID?BMM@CMOC {tcBnoB?zKMH[k@Aa@DCHDBSNE?e@GUYE]u@Xq@Gm@BOGI\\YAs@ {tcBzmCu@\\{AfAKTYLI\\WPAJHJQXQBAIIEUBWRGLADFNCDOHQIu@J]PCV]HI?U_@@IIOM@SSQAEGk@SMYk@QAQPOH@BE\\K\\DGOWQHk@HGAKl@g@j@@WYCME?NYTGT@f@j@l@Jn@o@d@MMq@KICs@Sa@OKCOHIjAQt@WTe@RBAFFVV@BFJGJ@FLR?ArA`@FDNHH@Pp@x@ c{eBpkDKGZa@B[IOCODKJAAIHG?KFA@OLH?GDAGILCBJF?DQFA\\\\JBBRHCTTGJS@AROHIV@FCDDBUIAFA]IECD@IWEODMPBFGFANGBMN cmfB|{DMDEESJGGOBDIAESFEES?Hd@O@MCM]QGEc@XK?a@ZUIU@c@f@d@AFJ?IXF^HF@FHB@HJBAEDDEDFC@DF?PV {xeBz`DSDWMCBEGBGGGHWGCAKMGNMYUBEFH\\BDGKKBCJDb@d@CJICEBNVANLHM@?R uzcB`dCWESaAOEOUAQFOGIBOICY]SoAZFFCTHNh@LBl@ABEMSDIXEFB^Ob@@TLf@JMXQ`AYf@EN?r@FNUNQGcAP gvfB~zDHBLC?DHB`@E?ZDHEHFAFHTHHL_C?J_@KWJ[ kwcBjcC@GGKDcAXg@VoAFKJDHI?nFQCOFUMWE qucBn|Bg@KUMc@A_@NGCYDEHLRCDm@@MCOi@UIGB[GRnAX\\HBCNFHGN@PNTNDR`A_CqAOy@KK]\\OUa@@GHe@gACq@EIQ?WUJWe@_@MBSK?_@I]DUKIISFMAII?CKUCAIHGF]HGKGUBFOEKP@FM[OBQCGJ?GExR?@r@]XFHCNFl@Yp@\\t@XDFT?d@ODCRIEEB@`@NRBP amdBrwCFM@YRSRCASTGVBDUDAp@THR\\TPBDFP@RRLAHNAHT^e@?g@HIG@GQGQIQ@g@LAHQNUG@c@MSKCA\\QJa@l@QCi@TGCONYF]TIRLd@GJMI[F[VDJCLm@f@MF{@LQN_@d@GVu@~@OFANMJa@s@MaBM[FSCOa@DAKyAu@o@q@Ha@^GHD\\E?gAPKd@JBIAMPOJe@x@FJIXRJCNWLRZDXWVBF\\V\\HB~@IPGBOFAHH`@Ft@@NKJBBLLACLE?DHCBDP\\_@`@CUg@ g|eBr}DKIGORBPT }_fBbxDV@HHDPEHQFSGIWLO w`fBxuDHJJE@PJBIHANYIASKGLCCKD? c{eBpkDOPOj@_@f@a@JILMA?H_@JSXGCESGCEFEGE@F\\c@b@H\\Cf@SXIBUBSCS@KJOAIH?n@OEGQQMO[GCA[G?CIEADGEc@Fc@Q]QgBJEHDFTFCCLFE?FJDAIHDDACKHBCODFBKTZTG@IJ?BLLA?KPWCIXI?w@p@IG]BIj@B?DBCDF?LH?FUMC@KEKFS?]I[LUFGLABIHC?KDAJRj@?BDBa@YDOGAa@\\@@IGC^CBIU??Er@@ABTL@FLCD[PFFLRUB[DCXDBId@F@FLHJ?JJ?ROb@@JNCLQB@P^H@DReANi@d@a@]G@EPG?CKMBFLEA?FMIANG@?JIF@HK@EJBNHNCZ[`@JF gzeB||Cm@[@Mf@EI]KK[HKE[?Lg@_@c@EAEJI@OIUBOOSDYOYJIAO]SFKG?YOSBKMKM?Ec@c@IGHI?IMI?CDU@ILQCCEJSEQIEDUA[JBJQHA@KCGDGOQGBAGHCEQFIDA@DJC?UJ@JKHNH?BGHBFMJECG@ILGF?BLVF@YNBF^NBDGF?DRD?DMd@?AIJA@IJEJ@DKLLDEFFFEZPHADH@EHA\\JNN?JL@JVBCJFPb@DA@FHABDFC@L`@FRIAW^F?NCBXf@P@EVRX?`@P`@d@`ALFCTDB?ZHRHAJJL?JYXG@ILFR?Zd@CPDFl@P@GUMBIr@PJH@HVB?\\LGRNP?PRLENRTCN@FDZCZYn@p@[DY`@K?GD_@C]T_@CWa@[AMPOG?LI@AJI@W\\a@JUd@MGGBGRa@GUOADe@KSM[s@QKGc@ARIKCBHTCFMKUCQDEOWCAOYNCPK?AFOFCJYEEB?SLAMI@OOWDCHBBKc@e@MC {xeBz`DCZSTGMQGEZMBAGUM@Cs@A?DT?CH_@BFBAH]A@`@NFXEC`@CEk@?KSE@?JIBCHM@GFMTHZ?\\GRDJAJLBGTI??MEGCB?Ek@CCHF\\q@H?v@YHBHQV?JM@CMK?AHUFU[CJEGBNICBJC@KE@HKE?GGDBMGBAMSSDc@K_@DsDK[_@c@FwDIoAG][YF]T]Fg@?eAQaADQVIEQ@WJ?BKF@BPJH@ZETHDDPGFBBGFBDPBHMTABEH?HLH?FIb@HDb@L?LJCJNR?XJFRGN\\H@XKXNRENNTCNHHADKD@^b@Mf@Z?JDZIPTBRg@DANLBHJTHHLEF]CGICDXTOLLF@JFBIVFFCFDFBCVLRE wgfBr`CD@NOTHDCBMMQVEBUDALPHCDQ?GOGBIRBLGDNLAE]QUPc@TO?EUA?EJMLLVKKYXSLNHEJSMW@G^?JQLD`@ACe@NI\\@VPF?DM?a@PYNFHZB^RD@\\IPN^^ZLOV?XLN`@F?DGHBBHEH?PFDAHFJJAHRAJMB@LVAPf@NJCTNTKF@HMLH^AHSBAKUC@RUMILCA?Si@MQQa@Tg@Aa@]s@@A_@U@MKW?@h@k@A?Yc@A?\\U?kA\\CXO@CC[@?UaAGAJc@EDm@ k`dB`gC_@FSLIGQBEO[AOFYeAC[JUE[SCEKy@M@aBm@CUKS_@UEMOSIk@k@?e@c@IKOYI[^_@Ko@AMIa@?y@_@MOMAASYYAOq@[QP[MYFUGHSCSKAEMo@SKOUk@DWdB?@FHA`@NNK@IzO?FDK?BFCPZNGLQADJGNTCJFIFG\\IF@HTBBJH?@HGLHRJHETH\\?^RJLCd@^KVVTP?DHBp@d@fAFI`@ANT\\]JJNx@bCrAUd@u@VkAPIR ozdBnoBAHOJa@OI@AGeB?EVTj@JNn@RDLJ@BRKNHFc@Ri@MKDBOC@YJECCN{@R[e@EMDAKUUUKk@IIAu@ eeeBnoBBv@S@i@G]HELa@J@f@uAp@KNGP@l@NNDNSRT^IPK@YQEDW@Nv@d@NRLFPNFBFE\\HFP@@HHDDj@HBRf@HHG@?RG?[PCMUGe@AEGK@AOK?g@YQ?CIQIm@@M]UAOUBUOKQg@W@AMLC@KISK@GK@IGE?QDICIICEFG?Oa@YMW?MN_@[O_@HQA]SEC_@I[OGQX?`@ELG?WQUASD?h@a@@MEKP_@?AFLVKRIDMOYRJXWJMMKL?DT@?DUNQb@PTD\\M@EOMFSCCHNFARMHMQE@CTWDLTILUIONEASO@KEGMHQ@O`@KJKCCQB[WkBK_@u@qAOe@Ec@b@o@PMf@WNJBETs@Bs@Gg@ eedBpeCE?GQ}@Am@k@w@_@i@bAI`Bs@FUd@m@j@]QKA_@JQKa@GIKq@W}@q@?_@EKBKC@EWDe@OHe@EE[OKK@KCISJU?WHQEQJS_@UOk@U@SEEE?QYAWYW?[QEOBo@q@o@@Qv@SBODBXKBACNJEh@L\\M?ERBXGZLPQp@Z@NXX@RL@LNx@^`@?LHn@@^JZ_@XHJNb@HBj@JDZ^RHLNTDR^XLh@@A`Bx@LDJRBDZKTDh@ kodB`xCKJu@Aa@GIIG@CNQF_AHICW]G]WCYV[EMSOVKBSKY[KYVDRK?IVc@Ac@JQAESG?ERJFE?MGQ?SOICIG@IUFo@ND\\KX_@GE^OVw@r@]CIp@VHJ`@FPJ^Kh@Rl@k@Te@r@GHaBh@cAv@^l@j@|@@FPHDRp@NGZ@DNPCHFRM^GRPR`@Br@JHLp@e@Lo@n@m@Kg@k@UAYHKVD?BLVXk@AUNWV@JIFEPCXVPFN]E]JCDIAOJ?TKAETWCUF@RSBSRAXGLIYOGKa@[CKFWBINQBKRDLNBJCBIZFNHMJ kbeB|uBAPp@n@Cn@DNZPV?VXX@?PDDRDTANj@^TKRDPIP?VKTHRJBJANJDZd@DNIEd@DVBACJDJ?^bAv@u@`@Wv@_@NFDMTa@RWAJe@AIMACIDe@GG?]GECS]WEY[IWUAKMCGJK?KSGDk@e@w@O@E_@YGJFBEDBFYBKNq@CCDg@M?WFAIISg@ICEk@IEAIQAIGD]CGOGGQSM_@IQc@A]b@ATPPUU_@RSEOOOAm@FQJOtAq@Ag@`@KDMJEPCh@FLEFBPr@`@j@E@DLLXPJ kyeBdtD?IJVFB?IJJH@?ETNEDs@@ISI@AENO aweB|oDLHGDBFIA@DICGIDAKETE gweBnnDJFALOAKD?GPQ cweBtfDh@e@dAO?GEKIAQ_@CAMPOBAKNc@?SKKK?MIAGe@ING@GJ?BQXO@NVBDNPETBLJBGIUBCHJ@SFb@PJRd@MCMH?NBJNBL`@Af@S@?JIH@JIBAHD?BRBE\\ALFHCNHN?YJHFf@HXhAU\\@d@y@XgAbAAFQ@Hr@MTIBIRu@F?RMBGAAMMCIDAKNK@DXABFJGCGJOOGIOSGILGGBKTEAGLKIAJI[OAGDCLD?IC?DE@KFAHMIOO?KK_@NGCCMHGEGGBAIGGPBES@KB?EACJKENc@THECBEAGHWNI@SRAFKUUIB?MKI yedBhyCQVDXO@S[S?c@XCXJHIRO?IMM@ELUDULEPWXKAk@`@CCBDKP?RNTNF?PIFYAm@TU^NPCH_@NCJDJ_@TKZe@TKZeA\\WT?NYB{@l@Sf@FND@DCAJgA`@i@^GF@HURGPqBfBIb@HHHA?L[PIEaAA@c@PW?WDKEMMEVQNCXi@AEW?@_@QWV[PIBOLMTIFDFA@GII\\O@MTMAK^QBEJ@FM?KPOBYjAuA@ONG\\_@~@}APOz@MLGl@g@BMEKZWZGLHFKMe@HS\\UXGNOFBh@UPB`@m@PK@]JBLRAb@TFPO@Ir@Mh@NBLJB yieBp`DLENP@FKV@THN_@ZCXKJCCADI@STK?CNBNEFGCIPUJLNKJCPH^NF@PQX?HOLa@H?i@T]YiAg@IIGXKO?OIIBMG]@CDCSE?@IHCAKHI?KRA@[Mm@SK?SLILBZZd@J@ETN`@FFSFCLFTe@`@KV]HA _kfBpxDXJQFCTMKH] wtfBjxDFIR?APIBOK cmfB|{Df@V@\\uM??IJO?IIAOWEDIMY?CEHGJe@REDDBOH@FLNDROp@GJF@VXVKZJVK^~B?IMUIGIG@DIEI?[\\KRYM?JCMCFA@KECFGKQHEBKFCRYT@FGAb@HT[T?`@YJDb@PFL\\LBNAIe@R?DDRG@DEHNCFFRKDDLE gbgBr}D?gA\\B`@ULVH?TJNA^OHBRGBDX?HL@EJFFNH@?HKN?H ckeB|sDVILON@ANG@Uf@SBOJGAFc@LK {{dBdgD}@hACXQN?JGLKACD_@P@JULAL]NHHAFG@GEUHMLCNQHWZPVA^V?@DYh@OBWPLDDLEJ?VQVAb@_AAIERc@NMMa@@K`AyAAMIANg@jAsAPo@NIe@e@a@GCGAHcBTSXAJG?SNQZs@PKLa@JCJG?@DUCUBTJ_@VKGKVUEEFOAIBBHGGEBDFGNECEDMIIRIKSBBPQARV[SKF?LECOLUG?St@GHSHCLUIs@PA@GfAcAx@YAB`@IRQCELO@[OGI_@BQJKMOTKHQFBDGCOBOJ?RUHA@EBBJKBY^[IOAUJWAGOQMD@KHA?MNFLQZ@V`@^B\\U^BFEJ?Xa@ZExAt@@J`@EBNGRLZL`B`@r@ oveBdoCC]ZU@o@LQEB]MFKQKE@GO[VSYJE?QNICUVARO?KGCKAIDAMZ@Bm@f@C@WKES@?c@WEIc@ECXQPPh@L?RB@HMTLASTB@JPABKI_@LMAINIH?T`@l@APHBHN??HKZ]TOBGLAh@FA?VE`@Hb@KESJ?IGHCIEHAIEDCE?FGABDI@?TEAB\\NDZ?f@UFHBXNNF\\WAGTIFAVE?D@E?FFKLAt@a@FSVKBCJ_@DWLQWDWQAYg@BC?OUC wifBhpCKICQGACJM@Df@OF]@Qe@XYD]GYMMD}@Mq@JCHDX]LCE[ROJQFeAIsAHo@HQPALIDFAJRTEf@b@D@K`AF?TZABBNABYjA]T??]b@@?Xj@@Ai@V?@DBCFHTA@^r@A`@\\f@@JGCBDBHb@VD?b@RAJDAVg@BCl@[A@LHEJ@FB?JSNW@BTOH?PKDRXZWFNDAPJGJ\\LDCMPAn@[TB\\KABTGB]@OCAMGBCEI@?EG?AGGCGWKGCBKWMA?KYU]CADEII@[QGDGGEDMMEJKAKDAHK@@He@?AJGBGUG?EFOCG_@OCAXWGCMG?MFAHBFKDGLICCFI?IOKJKA?TKBAEE@GHDPIB@FFCNPCZI@KPKC s`eBxyCo@wAGUDMu@CGDIIAUOS@MGMZa@IEAIRKBGGKWMEWu@c@BGGODOm@Bg@Xg@AAQS@OGMOKASHYQI?Ia@OOCYGIg@T[?OEC]D@?UHACEF@?GBDDE@HDIBHFI?HRKJDIc@Da@?WG@@i@FMNC\\UJe@h@XJ?@NJADFd@@TFBL^Qj@PBEp@BJOXCCGDEGCFK^XADv@Nj@d@FEJRJ?FKLB@JVTZHDX\\VBRFD?\\FFEd@BHL@@HIVIz@HTFABHNH?RFP?LGDSK?DRF?HIL@b@Wb@?HKHU@IEJXRRCBGDKCUBWGKd@QN@LCHe@KQJAH","lutara":"cceB`}CQRID[BGEOAGBM?EACKEEE@AACDA?AEG??EC?CGA@CCK@SOMF?]QEE@AIKII?]QK?C@?FTLAFA?SKWEEGBQGEAGGGAKGCI@GCA@ACE@EEAHGAQHGL?FCBM?KKI@?GIK?[ECBUMGWk@MUQa@BMCI?IAADGPETABED@BKJCRWD?PGD@BA@]BOCGJMCCA?ACD?EAD?CCBC@OHGFUb@DXPRIJ@LNNFNCB@@PF?^@FIF@NMFCVET@A?BDGB?DFNCFB@@DBAFFD??@B@?DXJ@DADFFABF@NJBHB@?BCBQFAB@HHDGLC@INE@FLCF@DJPB@ABBPHHFEt@B?DEB?BFJA@BBABFFBPDBJXB@BD?FHNBPEF@PBDAJMDO?E?CESBGBC?ARGL"};
const D2R=Math.PI/180;
let GD=null;
function geoData(){
  if(GD)return GD;
  const dec=(s,q)=>s.split(' ').filter(Boolean).map(r=>{const o=[];let i=0,x=0,y=0;
    const nx=()=>{let v=0,sh=0,b;do{b=r.charCodeAt(i++)-63;v|=(b&31)<<sh;sh+=5}while(b>=32);return v&1?~(v>>1):v>>1};
    while(i<r.length){x+=nx();y+=nx();o.push(x*q*D2R,y*q*D2R)}
    const a=new Float64Array(o);let x0=9,y0=9,x1=-9,y1=-9;for(let j=0;j<a.length;j+=2){x0=Math.min(x0,a[j]);x1=Math.max(x1,a[j]);y0=Math.min(y0,a[j+1]);y1=Math.max(y1,a[j+1])}
    a.bb=[x0,y0,x1,y1];return a});
  GD={world:dec(GEO.world,.1),land50:dec(GEO.land50,.02),idn:dec(GEO.idn,.02),prov:dec(GEO.prov,.01),lampung:dec(GEO.lampung,.003),kab:dec(GEO.kab,.002),lutara:dec(GEO.lutara,.002)};
  return GD;
}
/* [detik, bujur, lintang, rentang derajat yang terlihat setinggi layar] */
const KF=[[0,40,18,150],[1.8,116,-2,150],[3,117.5,-2.5,30],[4.4,117.5,-2.5,30],[5.6,104.9,-4.85,3.2],[6.8,104.9,-4.85,3.2],[8,104.85,-4.9,.9],[9.2,104.85,-4.9,.9],[10.4,105.046,-4.9,.05],[13,105.046,-4.9,.05]];
const INTRO_END=13,TS=[105.046,-4.9];
const TGT=['BUMI','INDONESIA','PULAU SUMATERA','PROVINSI LAMPUNG','PROVINSI LAMPUNG','KAB. LAMPUNG UTARA','KEC. BLAMBANGAN PAGAR','DESA TULUNG SINGKIP','DESA TULUNG SINGKIP'];
const ease3=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
function introView(t){let i=0;while(i<KF.length-2&&t>KF[i+1][0])i++;const a=KF[i],b=KF[i+1],u=ease3(clamp((t-a[0])/(b[0]-a[0]),0,1));
  return {lon:a[1]+(b[1]-a[1])*u,lat:a[2]+(b[2]-a[2])*u,span:Math.exp(Math.log(a[3])+(Math.log(b[3])-Math.log(a[3]))*u),seg:i,p:clamp((t-a[0])/(b[0]-a[0]),0,1),moving:a[3]!==b[3]||a[1]!==b[1]}}
const num=(v,d)=>v.toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});
function drawIntro(){
  const t=intro.t,v=introView(t),g=hx,cx=HW/2,cy=HH/2,k=HH/(v.span*D2R),l0=v.lon*D2R,p0=v.lat*D2R,sp=Math.sin(p0),cp=Math.cos(p0),D=geoData();
  if(v.seg!==intro.k){intro.k=v.seg;sfx(v.moving?'zoom':'lock')}
  /* proyeksi ortografis ke qx,qy tanpa membuat larik baru, supaya tidak memicu jeda pembersihan memori; qc<0 artinya di balik bumi */
  let qx=0,qy=0,qc=0,ux=0,uy=0;
  const Q=(lon,lat)=>{const cl=Math.cos(lat),dl=lon-l0,cd=Math.cos(dl);ux=cl*Math.sin(dl);uy=cp*Math.sin(lat)-sp*cl*cd;qc=sp*Math.sin(lat)+cp*cl*cd;qx=cx+ux*k;qy=cy-uy*k};
  const P=(lon,lat)=>{Q(lon,lat);if(qc<0){const m=Math.hypot(ux,uy)||1;return [cx+ux/m*k,cy-uy/m*k]}return [qx,qy]};
  /* Pulau dipotong di garis cakrawala: bagian di balik bumi diganti busur tepi bola.
     Dulu titik di belakang ditempel ke tepi, sehingga benua Amerika menutupi seluruh bola dan warna darat dan laut terbalik.
     Saat diperbesar, pulau di luar layar dilewati dan titik yang jaraknya kurang dari satu piksel digabung. */
  const hy=v.span*.65*D2R,hw=hy*HW/HH/Math.max(.2,cp),win=v.span<40?[l0-hw,p0-hy,l0+hw,p0+hy]:null,TAU=Math.PI*2;
  const path=rs=>{g.beginPath();for(const r of rs){const b=r.bb;if(win&&(b[2]<win[0]||b[0]>win[2]||b[3]<win[1]||b[1]>win[3]))continue;
    const n=r.length;let s0=-1;for(let i=0;i<n;i+=2){Q(r[i],r[i+1]);if(qc>=0){s0=i;break}}if(s0<0)continue;
    let lx=qx,ly=qy,px=ux,py=uy,pc=qc,ea=0;g.moveTo(qx,qy);
    for(let j=2;j<=n;j+=2){const i=(s0+j)%n;Q(r[i],r[i+1]);
      if((pc>=0)!==(qc>=0)){const f=pc/(pc-qc),ex=px+(ux-px)*f,ey=py+(uy-py)*f,a=Math.atan2(-ey,ex);
        if(qc<0){ea=a;g.lineTo(cx+Math.cos(a)*k,cy+Math.sin(a)*k)}
        else{let d=a-ea;d-=Math.round(d/TAU)*TAU;const st=Math.max(1,Math.ceil(Math.abs(d)/.08));for(let q=1;q<=st;q++){const aa=ea+d*q/st;g.lineTo(cx+Math.cos(aa)*k,cy+Math.sin(aa)*k)}}
        lx=1e9}
      if(qc>=0&&(j===n||Math.abs(qx-lx)+Math.abs(qy-ly)>.9)){g.lineTo(qx,qy);lx=qx;ly=qy}
      px=ux;py=uy;pc=qc}
    g.closePath()}};
  const poly=(rs,fill,stroke,lw)=>{path(rs);
    if(fill){g.fillStyle=fill;g.fill('evenodd')}if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||1;g.stroke()}};
  g.fillStyle='#0E1411';g.fillRect(0,0,HW,HH);
  /* bintang */
  const sa=clamp((v.span-70)/50,0,1);
  if(sa>0){g.fillStyle='#F5F4EF';for(let i=0;i<80;i++){g.globalAlpha=sa*(.25+.75*(((i*31+Math.floor(t*3+i))%7)/7));g.fillRect(Math.floor((i*7919%997)/997*HW),Math.floor((i*104729%991)/991*HH),1,1)}g.globalAlpha=1}
  /* laut dan bola bumi */
  g.fillStyle='#132a22';if(k<Math.hypot(HW,HH)){g.beginPath();g.arc(cx,cy,k,0,Math.PI*2);g.fill()}else g.fillRect(0,0,HW,HH);
  if(v.span>40){g.globalAlpha=.3*clamp((v.span-40)/40,0,1);g.strokeStyle='#B9DB8F';g.lineWidth=1;g.beginPath();
    for(let lo=-180;lo<180;lo+=30){let on=false;for(let la=-90;la<=90;la+=6){const L=lo*D2R,A=la*D2R,c=sp*Math.sin(A)+cp*Math.cos(A)*Math.cos(L-l0);if(c<0){on=false;continue}const [x,y]=P(L,A);if(on)g.lineTo(x,y);else g.moveTo(x,y);on=true}}
    for(let la=-60;la<=60;la+=30){let on=false;for(let lo=-180;lo<=180;lo+=6){const L=lo*D2R,A=la*D2R,c=sp*Math.sin(A)+cp*Math.cos(A)*Math.cos(L-l0);if(c<0){on=false;continue}const [x,y]=P(L,A);if(on)g.lineTo(x,y);else g.moveTo(x,y);on=true}}
    g.stroke();g.globalAlpha=1}
  const vil=clamp((t-10.1)/.8,0,1),geo=vil<1;
  const aW=geo?clamp((v.span-24)/20,0,1):0,aOut=clamp((v.span-2.4)/1.6,0,1),a50=clamp((60-v.span)/20,0,1)*aOut,aI=clamp((t-1.1)/.8,0,1)*aOut,aP=geo?clamp((6-v.span)/2.5,0,1):0,aK=geo?clamp((2-v.span)/.8,0,1):0;
  if(aW>0){g.globalAlpha=aW;poly(D.world,'#2b4a36')}
  if(a50>0){g.globalAlpha=a50;poly(D.land50,'#2b4a36')}
  if(aI>0){g.globalAlpha=aI;poly(D.idn,'#1E5B3A','#B9DB8F',1)}
  /* Lampung digabung dari 15 kabupaten: garis tebal dulu, lalu isi menutup garis dalam, jadi hanya tepi luar yang tampak */
  if(aP>0){g.globalAlpha=aP;poly(D.prov,'#2b4a36','#4a6e55',1);path(D.lampung);g.strokeStyle='#B9DB8F';g.lineWidth=3;g.lineJoin='round';g.stroke();g.fillStyle='#1E5B3A';g.fill('nonzero')}
  if(aK>0){g.globalAlpha=aK;poly(D.kab,'#1E5B3A','#4f8a5f',1);poly(D.lutara,'#2f7a4a','#B9DB8F',2)}
  if(k<Math.hypot(HW,HH)){g.globalAlpha=.6;g.strokeStyle='#B9DB8F';g.lineWidth=1;g.beginPath();g.arc(cx,cy,k,0,Math.PI*2);g.stroke()}
  g.globalAlpha=1;
  /* pin dan label yang diketik */
  const pin=(lon,lat,t0,t1,lines)=>{if(t<t0||t>t1)return;const [x,y]=P(lon*D2R,lat*D2R),age=t-t0,fa=Math.min(1,(t1-t)*3,age*4);if(x<-8||y<-8||x>HW+8||y>HH+8)return;
    const pr=(age*1.4)%1;g.globalAlpha=fa*(1-pr);g.strokeStyle='#B9DB8F';g.lineWidth=1.5;g.beginPath();g.arc(x,y,3+pr*16,0,Math.PI*2);g.stroke();
    g.globalAlpha=fa;g.fillStyle='#0E1411';g.beginPath();g.arc(x,y-9,5.2,0,Math.PI*2);g.fill();g.beginPath();g.moveTo(x-4.5,y-7);g.lineTo(x+4.5,y-7);g.lineTo(x,y+1);g.fill();
    g.fillStyle='#F5F4EF';g.beginPath();g.arc(x,y-9,3.8,0,Math.PI*2);g.fill();g.beginPath();g.moveTo(x-3.2,y-8);g.lineTo(x+3.2,y-8);g.lineTo(x,y-1.2);g.fill();
    g.fillStyle='#b3352a';g.fillRect(Math.round(x)-1,Math.round(y-10),2,2);
    const n0=Math.floor(clamp((age-.3)/.45,0,1)*lines[0].length),n1=lines[1]?Math.floor(clamp((age-.8)/.45,0,1)*lines[1].length):0;
    if(n0>0){const w=Math.max(lines[0].length,lines[1]?lines[1].length:0)*8+12,h=lines[1]?30:18,bx=Math.round(clamp(x+16,4,HW-w-4)),by=Math.round(clamp(y-h-22,22,HH-h-30));
      g.strokeStyle='#B9DB8F';g.lineWidth=1;g.beginPath();g.moveTo(x,y-14);g.lineTo(bx,by+h);g.stroke();
      g.fillStyle='rgba(14,20,17,.88)';g.fillRect(bx,by,w,h);g.fillStyle='#B9DB8F';g.fillRect(bx,by,2,h);
      txt(lines[0].slice(0,n0),bx+7,by+5,8,'#F5F4EF');if(n1)txt(lines[1].slice(0,n1),bx+7,by+17,8,'#B9DB8F')}
    g.globalAlpha=1};
  pin(TS[0],TS[1],3.2,5.5,['PULAU SUMATERA']);
  pin(TS[0],TS[1],5.9,7.9,['PROVINSI LAMPUNG']);
  pin(TS[0],TS[1],8.2,10.3,['KEC. BLAMBANGAN PAGAR','KAB. LAMPUNG UTARA']);
  /* desa: peta game muncul dari titik pin */
  if(vil>0){g.globalAlpha=vil;g.fillStyle='#0E1411';g.fillRect(0,0,HW,HH);const sc=.5+.5*ease3(vil),w=HW*.9*sc,h=(HH-70)*sc;
    const m=paintMap(g,-36,-20,100,40,cx-w/2,cy-h/2+8,w,h);mapMarks(g,m,3.5,false);mapMe(g,m,.8);
    const n=Math.floor(clamp((t-10.8)/.6,0,1)*26);if(n)txt('Area program Aksara Peduli'.slice(0,n),cx,HH-38,8,'#B9DB8F','center');g.globalAlpha=1}
  /* bingkai pelacak: kisi, garis pindai, siku, keterangan */
  g.fillStyle='#B9DB8F';g.globalAlpha=.07;for(let x=Math.round((t*6)%24);x<HW;x+=24)g.fillRect(x,0,1,HH);for(let y=0;y<HH;y+=24)g.fillRect(0,y,HW,1);
  g.globalAlpha=.16;g.fillRect(0,Math.round((t*80)%(HH+40))-20,HW,2);g.globalAlpha=1;
  for(const [x,y,sx,sy] of [[6,6,1,1],[HW-6,6,-1,1],[6,HH-6,1,-1],[HW-6,HH-6,-1,-1]]){g.fillRect(sx>0?x:x-18,sy>0?y:y-2,18,2);g.fillRect(sx>0?x:x-2,sy>0?y:y-18,2,18)}
  /* bidikan membesar halus saat bergerak, tidak meloncat dari 10 ke 14 piksel */
  if(vil<1){const a=t*2.4,mv=v.moving?Math.sin(Math.PI*v.p):0,r=10+4*mv;g.strokeStyle='#F5F4EF';g.lineWidth=1.5;g.globalAlpha=(.95-.25*mv)*(1-vil);
    for(let i=0;i<4;i++){g.beginPath();g.arc(cx,cy,r,a+i*Math.PI/2,a+i*Math.PI/2+.9);g.stroke()}g.globalAlpha=1}
  txt('PELACAK LOKASI',14,14,8,'#B9DB8F');txt(TGT[v.seg],HW-14,14,8,'#F5F4EF','right');
  txt(`${num(Math.abs(v.lat),2)} ${v.lat>0?'LU':'LS'}  ${num(v.lon,2)} BT`,14,HH-24,8,'#F5F4EF');
  if(v.span<60){const km=Math.exp(Math.log(v.span*HW/HH*111)*(1-vil)+Math.log(.136)*vil);txt('LEBAR '+(km<1?num(Math.round(km*1000),0)+' M':(km<10?num(km,1):num(Math.round(km),0))+' KM'),HW-14,26,8,'#B9DB8F','right')}
  if(v.moving&&Math.sin(t*12)>0)txt('MEMPERBESAR',cx,HH-40,8,'#B9DB8F','center');else if(!v.moving&&vil<1)txt('TERKUNCI',cx,HH-40,8,'#B9DB8F','center');
  if(t>12.4){g.globalAlpha=clamp((t-12.4)/.6,0,1);g.fillStyle='#0E1411';g.fillRect(0,0,HW,HH);g.globalAlpha=1}
}
/* Peta desa: dipakai peta besar dan akhir intro */
function paintMap(g,X0,Z0,X1,Z1,x0,y0,w,h){
  const s=Math.min(w/(X1-X0),h/(Z1-Z0)),ox=x0+(w-(X1-X0)*s)/2-X0*s,oz=y0+(h-(Z1-Z0)*s)/2-Z0*s;
  const R=(x,z,ww,dd)=>g.fillRect(Math.round(ox+x*s),Math.round(oz+z*s),Math.max(1,Math.round(ww*s)),Math.max(1,Math.round(dd*s)));
  g.save();g.beginPath();g.rect(Math.round(ox+X0*s),Math.round(oz+Z0*s),Math.round((X1-X0)*s),Math.round((Z1-Z0)*s));g.clip();
  g.fillStyle='#55843a';g.fillRect(Math.round(ox+X0*s),Math.round(oz+Z0*s),Math.round((X1-X0)*s),Math.round((Z1-Z0)*s));
  g.fillStyle='#3d6a2c';for(const [x,z] of W.trees)R(x-.7,z-.7,1.4,1.4);
  for(const [x,z,ww,dd,c] of W.map){g.fillStyle=c;R(x,z,ww,dd)}
  g.fillStyle='#2f69a8';for(const [x,z] of W.ponds){g.beginPath();g.arc(ox+x*s,oz+z*s,2.1*s,0,Math.PI*2);g.fill()}
  g.restore();
  return {s,ox,oz};
}
function mapMarks(g,m,rr,nums){
  g.font='8px '+PX;g.textAlign='center';g.textBaseline='middle';
  POSTS.forEach((p,i)=>{const x=Math.round(m.ox+(p.mx??p.x)*m.s),y=Math.round(m.oz+(p.mz??p.z)*m.s),r=rr+(p.mg?1:0)+(nums!==false&&i>=9?1.5:0);
    if(p.mg){g.strokeStyle='#B9DB8F';g.lineWidth=2;g.beginPath();g.arc(x,y,r+3,0,Math.PI*2);g.stroke()}
    g.fillStyle='#0E1411';g.beginPath();g.arc(x,y,r+1.5,0,Math.PI*2);g.fill();
    g.fillStyle=p.mg?'#F5F4EF':'#1E5B3A';g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
    if(nums!==false){g.fillStyle=p.mg?'#0E1411':'#F5F4EF';g.fillText(String(i+1),x+.5,y+1)}});
}
function mapMe(g,m,sc){const q=W.pos(),f=W.facing(),x=m.ox+q.x*m.s,y=m.oz+q.z*m.s,fx=Math.sin(f),fy=Math.cos(f),a=8*(sc||1),b=5*(sc||1);
  g.beginPath();g.moveTo(x+fx*a,y+fy*a);g.lineTo(x-fx*b-fy*b,y-fy*b+fx*b);g.lineTo(x-fx*b+fy*b,y-fy*b-fx*b);g.closePath();
  g.fillStyle='#F5F4EF';g.fill();g.strokeStyle='#0E1411';g.lineWidth=1.5;g.stroke()}
/* Peta besar: tujuan misi dilingkari dan diberi lencana tanda seru */
function qMap(g,m){for(const t of qTargets()){const P=t.post,x=Math.round(m.ox+(P?(P.mx??P.x):t.x)*m.s),y=Math.round(m.oz+(P?(P.mz??P.z):t.z)*m.s);
  g.strokeStyle='#0E1411';g.lineWidth=4;g.beginPath();g.arc(x,y,13,0,Math.PI*2);g.stroke();g.strokeStyle='#F5F4EF';g.lineWidth=2;g.stroke();
  g.fillStyle='#0E1411';g.fillRect(x-6,y-33,13,17);g.fillStyle='#F5F4EF';g.fillRect(x-5,y-32,11,15);g.fillStyle='#0E1411';g.fillRect(x-1,y-30,3,7);g.fillRect(x-1,y-21,3,3)}}
function drawBigMap(){
  const c=$('#bigmap');if(!c||!W)return;const cw=c.clientWidth,ch=c.clientHeight;if(!cw||!ch)return;
  const z=cw>=600?2:1;c.width=Math.round(cw/z);c.height=Math.round(ch/z);const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle='#0E1411';g.fillRect(0,0,c.width,c.height);
  const m=paintMap(g,-36,-20,100,40,2,2,c.width-4,c.height-4);
  gtxt(g,'Jalan desa',Math.round(m.ox+68*m.s),Math.round(m.oz+23*m.s)-4,8,'#F5F4EF','center');
  gtxt(g,'Area program',Math.round(m.ox+.5*m.s),Math.round(m.oz-17.2*m.s),8,'#F5F4EF','center');
  gtxt(g,'Lapangan',Math.round(m.ox+12*m.s),Math.round(m.oz+35*m.s),8,'#F5F4EF','center');
  gtxt(g,'SMP',Math.round(m.ox+55.5*m.s),Math.round(m.oz+38.6*m.s),8,'#F5F4EF','center');
  gtxt(g,'Lapangan bola',Math.round(m.ox+80.75*m.s),Math.round(m.oz+37.6*m.s),8,'#F5F4EF','center');
  gtxt(g,'Posko KKN',Math.round(m.ox-24*m.s),Math.round(m.oz+38.6*m.s),8,'#F5F4EF','center');
  mapMarks(g,m,7);qMap(g,m);mapMe(g,m);
  const mR=Math.round(m.ox+100*m.s),mT=Math.round(m.oz-20*m.s),mB=Math.round(m.oz+40*m.s),mL=Math.round(m.ox-36*m.s);
  const nx=mR-14,ny=mT+10;g.fillStyle='#0E1411';g.fillRect(nx-9,ny-4,18,26);g.fillStyle='#B9DB8F';g.beginPath();g.moveTo(nx,ny-1);g.lineTo(nx+5,ny+6);g.lineTo(nx-5,ny+6);g.fill();gtxt(g,'U',nx,ny+9,8,'#F5F4EF','center');
  const sx=Math.round(10*m.s),bx=mL+6,by=mB-8;g.fillStyle='#0E1411';g.fillRect(bx-4,by-14,sx+46,20);g.fillStyle='#F5F4EF';g.fillRect(bx,by-2,sx,2);g.fillRect(bx,by-5,2,5);g.fillRect(bx+sx-2,by-5,2,5);gtxt(g,'10 m',bx+6+sx,by-9,8,'#F5F4EF');
}
/* Tombol aksi di dekat objek, seperti game pada umumnya: kotak kecil di atas kepala (atau di atas papan mading),
   berisi nama dan tombolnya. Kalau titik itu di luar layar, kotaknya turun ke tengah bawah. */
const topY=t=>t.cat?1.05:t.foto?1.6:t.mading?2.5:t.post?2.85:(t.sit?1.6:2.1)*(LOOK[t.look].scale||1);
function drawPrompt(t,P,draw){
  const verb=t.cat?'Elus':t.mading?'Baca':t.foto?'Foto':'Ngobrol',key=touchOn?'Aksi':'F',kw=key.length*8+6,rw=kw+5+verb.length*8,w=Math.max(t.name.length*8,rw)+14,h=30;
  const p=W.proj(t.x,topY(t),t.z),ax=p?p[0]:HW/2,ay=p?p[1]:HH-8;
  const bx=Math.round(clamp(ax-w/2,2,HW-w-2)),by=Math.round(clamp(ay-h-6,2,HH-h-8)),G2='#B9DB8F',D='#0E1411';
  if(!draw){P.push({x:bx-1,y:by-1,w:w+2,h:h+6});return}
  hx.fillStyle=G2;hx.fillRect(bx-1,by-1,w+2,h+2);hx.fillStyle=D;hx.fillRect(bx,by,w,h);
  if(p&&ay-h-6>=2){const t0=Math.round(clamp(ax,bx+5,bx+w-6));for(let i=0;i<4;i++){hx.fillStyle=G2;hx.fillRect(t0-3+i,by+h+1+i,7-2*i,1);if(i<3){hx.fillStyle=D;hx.fillRect(t0-2+i,by+h+i,5-2*i,1)}}}
  txt(t.name,bx+w/2,by+4,8,'#F5F4EF','center');
  const kx=Math.round(bx+(w-rw)/2),ky=by+16;
  hx.fillStyle='#F5F4EF';hx.fillRect(kx,ky-1,kw,10);hx.fillStyle='#8d9592';hx.fillRect(kx,ky+9,kw,2);
  hx.font='8px '+PX;hx.textAlign='center';hx.textBaseline='top';hx.fillStyle=D;hx.fillText(key,kx+kw/2+.5,ky);
  txt(verb,kx+kw+5,ky,8,G2);
}
/* Misi di HUD: catatan di pojok kiri atas, pemberitahuan di tengah atas, tanda seru di atas kepala orang yang dituju */
function wrapTxt(s,n){const o=[];let l='';for(const w of s.split(' ')){if(l&&(l+' '+w).length>n){o.push(l);l=w}else l=l?l+' '+w:w}if(l)o.push(l);return o}
function qTargets(){const q=qCur();if(!q||!W)return [];if(q.ev==='foto')return FOTO.filter(f=>!fotoDone(f.i));return W.talkers.filter(t=>q.to.includes(t.id))}
function qTarget(){const q=W.pos();let b=null,bd=1e9;for(const t of qTargets()){const d=Math.hypot(t.x-q.x,t.z-q.z);if(d<bd){bd=d;b=t}}return b?{t:b,d:bd}:null}
function qMark(near,P){
  const g=qTarget();if(!g||g.t===near)return;
  const p=W.proj(g.t.x,topY(g.t)+.2,g.t.z);if(!p)return;
  const x=Math.round(p[0]),y=Math.round(p[1]-18+Math.sin(clock*4)*2);
  txt('!',x+1,y,16,Math.sin(clock*5)>-.2?'#B9DB8F':'#F5F4EF','center');
  P.push({x:x-8,y:y-1,w:16,h:20});
}
function drawTracker(){
  const q=qCur();if(!q)return;
  const title=q.ev==='foto'?`Foto sudut desa ${fotoN()}/${FOTO.length}`:q.title;
  const pw=Math.min(Math.floor(HW*.36),196),lines=wrapTxt(title,Math.floor((pw-14)/8)).slice(0,3),x=4,y=46,h=19+lines.length*11+3,g=qTarget();
  hx.fillStyle='rgba(14,20,17,.8)';hx.fillRect(x,y,pw,h);
  hx.fillStyle=qFlash>0&&Math.sin(clock*20)>0?'#F5F4EF':'#B9DB8F';hx.fillRect(x,y,3,h);
  txt(`Misi ${store.quest+1}/${QUEST.length}`,x+8,y+5,8,'#B9DB8F');
  if(g)txt(Math.round(g.d)+' m',x+pw-5,y+5,8,'#F5F4EF','right');
  lines.forEach((l,i)=>txt(l,x+8,y+18+i*11,8,'#F5F4EF'));
}
/* Jendela bidik: sudut bingkai mengecil saat fokus, titik fokus di tengah, nama tempat, lalu tombol jepret. Kilat putih sesudah jepret */
function drawFinder(){
  const s=fotoS,W2='#F5F4EF',G2='#B9DB8F',D='#0E1411';
  if(s){const m=Math.round(HH*.07),L=Math.round(HH*.1),o=Math.round(Math.max(0,1-fotoT/.6)*16),ok=fotoT>=.6,c=ok?G2:W2;hx.fillStyle=c;
    for(const [sx,sy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const x=sx<0?m-o:HW-m+o,y=sy<0?m-o:HH-m+o;
      hx.fillRect(sx<0?x:x-L,sy<0?y:y-2,L,2);hx.fillRect(sx<0?x:x-2,sy<0?y:y-L,2,L)}
    const cx=HW>>1,cy=HH>>1;hx.fillRect(cx-7,cy,4,1);hx.fillRect(cx+4,cy,4,1);hx.fillRect(cx,cy-7,1,4);hx.fillRect(cx,cy+4,1,4);
    txt(s.name,HW/2,m+6,8,W2,'center');txt(`${fotoN()+1}/${FOTO.length}`,m+6,m+6,8,G2);
    if(ok&&!fotoShot){const key=touchOn?'Ketuk':'F',verb='Jepret',kw=key.length*8+6,w=kw+5+verb.length*8+14,h=18,bx=Math.round((HW-w)/2),by=HH-m-h-8;
      hx.fillStyle=G2;hx.fillRect(bx-1,by-1,w+2,h+2);hx.fillStyle=D;hx.fillRect(bx,by,w,h);
      hx.fillStyle=W2;hx.fillRect(bx+7,by+4,kw,10);hx.font='8px '+PX;hx.textAlign='center';hx.textBaseline='top';hx.fillStyle=D;hx.fillText(key,bx+7+kw/2+.5,by+5);
      txt(verb,bx+7+kw+5,by+5,8,G2)}}
  if(fotoFlash>0){hx.fillStyle=`rgba(255,255,255,${Math.min(1,fotoFlash*1.4).toFixed(2)})`;hx.fillRect(0,0,HW,HH)}
}
function drawNote(){
  const n=qNotes[0];if(!n||n.t<=0)return;
  const life=n.snd==='all'?5:3.2,a=Math.max(0,Math.min(1,n.t*5,(life-n.t)*3)),{r}=mmGeo(),mw=Math.max(150,HW-2*(2*r+20));
  const lines=wrapTxt(n.txt,Math.floor((mw-20)/8)).slice(0,2),w=Math.max(n.head.length,...lines.map(l=>l.length))*8+22,h=18+lines.length*11+4;
  const bx=Math.round((HW-w)/2),by=Math.round(6-(1-Math.min(1,n.t*6))*12),c=n.snd==='new'?'#B9DB8F':'#F5F4EF';
  hx.globalAlpha=a;hx.fillStyle=c;hx.fillRect(bx-1,by-1,w+2,h+2);hx.fillStyle='rgba(14,20,17,.94)';hx.fillRect(bx,by,w,h);
  txt(n.head,HW/2,by+5,8,c,'center');lines.forEach((l,i)=>txt(l,HW/2,by+18+i*11,8,'#F5F4EF','center'));hx.globalAlpha=1;
}
function drawHud(){
  hx.clearRect(0,0,HW,HH);
  if(mode==='jelajah'){
    if(!W||rphase==='muat')return;
    if(rphase==='intro'){if(intro)drawIntro();return}
    if(rphase==='title'){txt('Jelajah',HW/2,12,16,'#F5F4EF','center');txt('Tulung Singkip',HW/2,32,16,'#F5F4EF','center');return}
    if(rphase==='bicara')return;
    if(rphase==='foto'||fotoFlash>0){drawFinder();return}
    const nt=rphase==='jalan'?W.near():null;
    if(rphase==='jalan'){const P=[];qMark(nt,P);if(nt)drawPrompt(nt,P,false);W.bubbles().map(b=>[b,W.proj(b.x,b.y,b.z)]).filter(a=>a[1]).sort((a,b)=>b[1][1]-a[1][1]).forEach(([b,p])=>bubble(p[0],p[1],b.txt,b.me,Math.min(1,b.t*3),P))}
    if(rphase==='jalan')for(const h of W.hearts()){if(h.t<0)continue;const p=W.proj(h.x,.8+h.t*.75,h.z);if(p){hx.globalAlpha=Math.max(0,Math.min(1,(1.4-h.t)*2.5));heart(p[0]+Math.sin(h.t*6+h.x*9)*3,p[1]);hx.globalAlpha=1}}
    icon(hx,'lele',padL,7);txt(String(store.lele),padL+15,6,8);icon(hx,'pakan',padL+1,20);txt(String(store.pakan),padL+15,18,8);icon(hx,'koin',padL+2,31);txt(String(store.koin),padL+15,30,8,'#B9DB8F');
    drawTracker();minimap();
    /* prompt digambar paling akhir supaya tidak tertutup catatan misi atau balon teks */
    if(nt)drawPrompt(nt,null,true);
    if(rphase==='jalan')drawNote();
    if(toast&&rphase==='jalan'){const w=toast.txt.length*8+16;hx.globalAlpha=Math.min(1,toast.t*2);hx.fillStyle='rgba(14,20,17,.8)';hx.fillRect((HW-w)/2,40,w,18);txt(toast.txt,HW/2,45,8,'#B9DB8F','center');hx.globalAlpha=1}
    return;
  }
  const M=G();if(!M)return;
  if(gphase==='ready'){
    if(!ovEl.hidden&&ovEl.classList.contains('pilah'))return;
    if(M.hud)M.hud(true);
    txt(mode==='lele'?'Tangkap Lele':'Pilah Sampah',HW/2,12,16,'#F5F4EF','center');
    const b=mode==='lele'?store.best:store.bestPilah;if(b>0)txt('Terbaik '+b,HW/2,34,8,'#B9DB8F','center');return}
  hx.fillStyle='rgba(14,20,17,.6)';hx.fillRect(0,0,HW,14);
  const s=Math.max(0,Math.ceil(timeLeft));
  txt('Waktu '+s,padL,3,8,s<=5&&gphase==='play'?'#f0b59a':'#F5F4EF');
  txt('Skor '+score,HW-4,3,8,'#B9DB8F','right');
  if(mode==='lele'&&(gphase==='play'||gphase==='pause')){txt('Ember '+caught,4,HH-12,8);if(combo>=3)txt('Kombo x'+(combo>=6?3:2),HW-4,HH-12,8,'#B9DB8F','right')}
  if(M.hud)M.hud(false);
  for(const p of M.pops){const[x,y]=M.proj(p);hx.globalAlpha=Math.max(0,1-p.t*p.t);txt(p.txt,x,y-18-Math.round(p.t*16),8,p.col,'center');hx.globalAlpha=1}
}

/* Putaran gambar, dengan penjaga 60 fps */
let last=performance.now(),ema=16.7,slow=0,fpsN=0,fpsT=0,ledTxt='';
function frame(now){
  requestAnimationFrame(frame);
  const raw=now-last,dt=Math.min(.05,raw/1000);last=now;
  if(!inView||document.hidden){hum(0);return}
  clock+=dt;if(toast){toast.t-=dt;if(toast.t<=0)toast=null}
  if(qNotes.length&&mode==='jelajah'&&rphase==='jalan'){const n=qNotes[0];if(n.t===0)sfx(n.snd==='new'?'misi':'tuntas');n.t+=dt;if(n.t>(n.snd==='all'?5:3.2))qNotes.shift()}
  if(qFlash>0)qFlash-=dt;
  if(intro){intro.t+=dt;if(intro.t>=INTRO_END)endIntro()}
  if(rphase==='mading'&&madT>=0){madT+=dt;if(madT>.75){madT=-1;showMading()}}
  if(rphase==='foto')fotoT+=dt;if(fotoFlash>0)fotoFlash=Math.max(0,fotoFlash-dt*2.6);
  if(mode!=='jelajah'&&gphase==='play'){timeLeft-=dt;const s=Math.ceil(timeLeft);if(s<=5&&s!==lastSec&&s>0){lastSec=s;sfx('tick')}if(timeLeft<=0)endGame()}
  if(R&&W&&L&&P&&rphase==='intro'&&mode==='jelajah')hum(0);
  else if(R&&W&&L&&P){
    const S=G()||W;S.update(dt);draw3d(S.scene,S.cam);
    if(snapReq&&S===W){const f=snapReq;snapReq=null;f(grabShot())}
    hum(mode==='jelajah'&&rphase!=='jeda'&&rphase!=='title'?W.hum():0);
    ema+=(raw-ema)*.05;
    if(ema>21){slow+=dt;if(slow>2&&W.sun.castShadow){for(const x of [W,L,P])x.sun.castShadow=false;slow=0}}else slow=0;
  }
  drawHud();
  fpsN++;fpsT+=raw;if(fpsT>=1000){fpsEl.textContent=Math.round(fpsN*1000/fpsT)+' fps';fpsN=0;fpsT=0}
  let place=null,q=null;if(W&&mode==='jelajah'){q=W.pos();let bd=9;for(const p of POSTS){const d=Math.hypot(p.x-q.x,p.z-q.z);if(d<bd){bd=d;place='Dekat '+p.name}}}
  const nt=W&&W.near(),t=mode==='lele'?'Kolam bioflok':mode==='pilah'?'Pilah sampah':(nt?(nt.post?nt.post.name:nt.name):place||(q&&q.z>26?'Seberang jalan':q&&(q.x>28||q.z>19.6)?'Jalan desa':'Area program'));
  if(t!==ledTxt){ledTxt=t;whereEl.querySelector('span').textContent=t}
  whereEl.classList.toggle('on',active()||rphase==='bicara');
  if(talk){const text=talk.lines[talk.i][1];if(talk.n<text.length){const n0=Math.floor(talk.n);talk.n=Math.min(text.length,talk.n+dt*42);const n1=Math.floor(talk.n);if(n1!==n0){sayEl.textContent=text.slice(0,n1);if(n1%3===0)sfx('blip')}if(talk.n>=text.length)talkEl.classList.add('done')}}
  const ui=!ovEl.hidden||!talkEl.hidden?'menu':mode==='jelajah'?(rphase==='jalan'?'walk':'menu'):(gphase==='play'?'game':'menu');
  if(screen.dataset.ui!==ui)screen.dataset.ui=ui;
}
const io=new IntersectionObserver(es=>{for(const e of es){inView=e.intersectionRatio>.25;if(!inView)pause()}},{threshold:[0,.25,.5]});
io.observe(screen);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function fitRes(){
  /* Tinggi gambar ikut ukuran layar: sekitar 3 piksel layar per piksel game, 240 sampai 360 baris */
  const b=screen.getBoundingClientRect();if(!b.width||!b.height)return;
  const h=Math.round(clamp(b.height/3.1,240,360)),w=Math.round(clamp(h*b.width/b.height,h*1.2,h*2.4));
  /* HUD punya resolusi sendiri: teks 8 px tetap sekitar 20 px di layar, juga saat layar penuh */
  const hh=Math.round(Math.max(h,b.height/2.6)),hw=Math.round(hh*w/h);
  /* teks HUD kiri atas bergeser ke kanan tombol jeda */
  padL=Math.round((clamp(b.width*.055,34,46)+b.width*.014+6)/b.width*hw);
  if(w===LW&&h===LH&&hud.width===hw&&hud.height===hh)return;
  LW=w;LH=h;HW=hw;HH=hh;hud.width=HW;hud.height=HH;hx.imageSmoothingEnabled=false;if(post)post.setSize(LW,LH);
  for(const s of [W,L,P])if(s){s.cam.aspect=LW/LH;s.cam.updateProjectionMatrix()}
  resize();
}
new ResizeObserver(()=>{fitRes();fitOv();if(!store.pixel)resize();if(rphase==='peta'){mapShape();drawBigMap()}}).observe(screen);

/* Layar muat: bilah kemajuan mengikuti tahap membangun dunia, lalu tombol Main */
function setLoad(p,msg){const i=$('#lbar i');if(i)i.style.width=Math.round(p*100)+'%';const b=$('#lbar');if(b)b.setAttribute('aria-valuenow',String(Math.round(p*100)));const m=$('#lmsg');if(m)m.textContent=msg}
const nap=ms=>new Promise(r=>setTimeout(r,ms));
async function start(data){
  data=data||{};
  for(const k of ['best','bestPilah','lele','koin','pakan','quest','foto'])if(typeof data[k]==='number'&&data[k]>store[k])store[k]=data[k];
  if(typeof data.avatar==='number'&&AVATARS[data.avatar])store.avatar=data.avatar;
  if(!AVATARS[store.avatar])store.avatar=0;
  for(const k of ['yaw','pitch','dist'])if(typeof data[k]==='number')camS[k]=data[k];
  if(typeof data.music==='boolean')setMusic(data.music);if(typeof data.sfx==='boolean')setSfx(data.sfx);
  if(data.muted===true&&data.music==null){setMusic(false);setSfx(false)}
  requestAnimationFrame(frame);
  setLoad(.12,'Menyiapkan grafis 3D');await nap(30);
  if(window.THREE){try{
    makeRenderer();setLoad(.25,'Membangun desa, jalan, masjid, dan Kopdes');await nap(30);
    W=buildWorld();setLoad(.55,'Mengisi kolam lele');await nap(30);
    L=buildLele();setLoad(.7,'Menyiapkan tempat pilah sampah');await nap(30);
    P=buildPilah();fitRes();setPix(typeof data.pixel==='boolean'?data.pixel:store.pixel);setLoad(.85,'Memanaskan grafis');await nap(30);
    for(const s of [W,L,P])R.compile(s.scene,s.cam);
    try{W.madingArt(P.thumbs())}catch(e){}
  }catch(e){R=W=L=P=null;console.error(e)}}
  else setPix(store.pixel);
  if(!W){screen.dataset.boot='siap';ov(null);const d=document.createElement('div');d.className='nogl';d.textContent='Grafis 3D tidak bisa dimuat di perangkat ini. Rancangan minigame tetap bisa dibaca di bawah.';screen.appendChild(d);return}
  if(typeof data.px==='number'&&typeof data.pz==='number')W.place(data.px,data.pz);
  setLoad(.95,'Memuat huruf piksel');
  if(document.fonts&&document.fonts.load)await Promise.race([document.fonts.load('8px "Press Start 2P"').catch(()=>{}),nap(1500)]);
  /* data peta dibuka dan intro digambar sekali selagi layar muat tampil, supaya frame pertama intro tidak tersendat */
  setLoad(.98,'Menyiapkan peta');await nap(0);
  try{geoData();for(const t of [0,5,11]){intro={t,k:introView(t).seg};drawIntro()}}catch(e){}intro=null;hx.clearRect(0,0,HW,HH);
  setLoad(1,'Siap');screen.dataset.boot='siap';await nap(120);
  ov('<b>Jelajah Tulung Singkip</b><div class="lbar" role="progressbar" aria-label="Memuat" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100"><i style="width:100%"></i></div><p>Siap. Main membuka layar penuh, menyalakan suara, lalu melacak lokasi desa dari luar angkasa.</p><p class="note">Game ini karya ilustrasi. Bentuk desa, bangunan, dan tokohnya tidak sama dengan Desa Tulung Singkip yang asli.</p><div class="row"><button data-act="buka">Main</button>'+(ONSITE?'':siteLink('Situs Aksara Peduli'))+'</div>',true,'load');
}
/* Tanda untuk penjaga layar muat (jaga.js): skrip game sudah jalan sampai akhir */
screen.dataset.boot='1';
try{window.claude?.hot?.snapshot?.(hotState)}catch(e){}
const hot=window.claude?.hot;
if(hot&&hot.ready)hot.ready(start);else start(hot?.data??{});
}
