/* Chordity — Band Stage: chord & lirik panggung, multitrack, click/cue split, vamp loop, pemisah track, transpose & tempo, setlist, rekam */
(()=>{
const cfg=Object.assign({sid:0,set:[],T:100,s:0,split:1,clk:1,cue:1,say:0,off:0,bpm:0},store.get('rl-stg',{}));
const nm=(v,d,a,b)=>{v=+v;return isFinite(v)?Math.min(b,Math.max(a,v)):d};
cfg.set=Array.isArray(cfg.set)?cfg.set.filter(x=>x!=null):[];cfg.T=nm(cfg.T,100,50,100);cfg.s=Math.round(nm(cfg.s,0,-6,6));cfg.off=nm(cfg.off,0,0,3600);cfg.bpm=nm(cfg.bpm,0,0,220);cfg.sid=cfg.sid||0;['split','clk','cue','say'].forEach(k=>cfg[k]=cfg[k]?1:0);
const sv=()=>store.set('rl-stg',cfg),mod=(a,n)=>((a%n)+n)%n,song=()=>songs.find(x=>x.id===cfg.sid),bpm=()=>cfg.bpm||(song()&&song().b)||90;
const db=new Promise(r=>{try{const q=indexedDB.open('chordity-stage',1);q.onupgradeneeded=()=>q.result.createObjectStore('t',{keyPath:'k'});q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch(e){r(null)}});
const dbx=async(m,...a)=>{const d=await db;if(!d)return;return new Promise(r=>{const q=d.transaction('t',m==='getAll'?'readonly':'readwrite').objectStore('t')[m](...a);q.onsuccess=()=>r(q.result);q.onerror=()=>r()})};
let tracks=[],P=null,at=0,C=null,recs=[],mr=null,msg='';
const say=t=>{msg=t;const e=$('stmsg');if(e)e.textContent=t};

/* Bagian lagu & waktu */
function secs(){const s=song(),o=[];if(!s)return o;let cur=null;(s.x||'').split('\n').forEach(raw=>{const t=raw.trim();if(t&&SEC.test(t)){cur={n:secName(t),bars:0};o.push(cur);return}
if(t&&isCh(raw)){if(!cur){cur={n:'Lagu',bars:0};o.push(cur)}cur.bars+=t.split(/\s+/).map(w=>w.replace(/^\|+|\|+$/g,'')).filter(w=>w&&!BARK.test(w)).length}});
const bs=240/bpm();let b=0;o.forEach(x=>{x.b0=b;x.t0=cfg.off+b*bs;b+=x.bars;x.t1=cfg.off+b*bs});return o}
const secAt=(S,x)=>{let r=0;S.forEach((s,i)=>{if(s.t0<=x+1e-6)r=i});return r};
const shift=(w,n)=>n?w.replace(/[A-G][#b]?/g,m=>{const q=mod(SH.indexOf(FL[m]||m)+n,12);return n<0&&[1,3,5,8,10].includes(q)?FLN[q]:SH[q]}):w;
function lyr(){const s=song();if(!s)return'<div class="empty">Pilih lagu dari Perpustakaan.</div>';let si=-1;return(s.x||'').split('\n').map(raw=>{const t=raw.trim();if(!t)return'<div class="sgl">&nbsp;</div>';
if(SEC.test(t)){si++;return'<div class="sgs" data-s="'+si+'">'+esc(secName(t))+'</div>'}const d=Math.max(si,0);return isCh(raw)?'<div class="sgc" data-s="'+d+'">'+esc(shift(raw.replace(/\s+$/,''),cfg.s))+'</div>':'<div class="sgy" data-s="'+d+'">'+esc(t)+'</div>'}).join('')}

/* Audio: WSOLA (ubah tempo tanpa mengubah nada) */
async function wsola(chs,sp){const N=2048,Hs=1024,tol=400,Ha=Hs*sp,n=chs[0].length,m=Math.ceil(n/sp)+N,out=chs.map(()=>new Float32Array(m)),w=new Float32Array(N),x=chs[0];
for(let i=0;i<N;i++)w[i]=.5-.5*Math.cos(2*Math.PI*i/N);let prev=0,pos=0,f=0;
for(let o=0;o<m-N;o+=Hs,pos+=Ha){let c=Math.round(pos);if(o>0){const tg=prev+Hs;if(tg+N>=n)break;let best=c,bc=-1e18;for(let k=Math.max(0,c-tol),h=Math.min(n-N-1,c+tol);k<=h;k+=8){let s=0;for(let i=0;i<N;i+=16)s+=x[tg+i]*x[k+i];if(s>bc){bc=s;best=k}}c=best}
if(c+N>=n)break;chs.forEach((a,ci)=>{const y=out[ci];for(let i=0;i<N;i++)y[o+i]+=a[c+i]*w[i]});prev=c;if(++f%200===0)await new Promise(r=>setTimeout(r))}return out}
const chans=b=>Array.from({length:b.numberOfChannels},(_,i)=>b.getChannelData(i));
async function proc(){stop();const sp=cfg.T/100/Math.pow(2,cfg.s/12);for(let i=0;i<tracks.length;i++){const t=tracks[i];say('Memproses '+t.name+' ('+(i+1)+'/'+tracks.length+')…');
if(Math.abs(sp-1)<.005){t.pb=t.buf;continue}const o=await wsola(chans(t.buf),sp),b=ctx.createBuffer(o.length,o[0].length,t.buf.sampleRate);o.forEach((a,c)=>b.copyToChannel(a,c));t.pb=b}
say(tracks.length?'Siap. Tempo '+cfg.T+'% · transpose '+(cfg.s>0?'+':'')+cfg.s:'Tambahkan file audio (MP3/WAV) sebagai track.');draw()}
const wav=b=>{const n=b.length,c=b.numberOfChannels,v=new DataView(new ArrayBuffer(44+n*c*2)),W=(o,s)=>[...s].forEach((ch,i)=>v.setUint8(o+i,ch.charCodeAt(0)));
W(0,'RIFF');v.setUint32(4,36+n*c*2,true);W(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,c,true);v.setUint32(24,b.sampleRate,true);v.setUint32(28,b.sampleRate*c*2,true);v.setUint16(32,c*2,true);v.setUint16(34,16,true);W(36,'data');v.setUint32(40,n*c*2,true);
const d=chans(b);let o=44;for(let i=0;i<n;i++)for(let k=0;k<c;k++){v.setInt16(o,Math.max(-1,Math.min(1,d[k][i]))*32767,true);o+=2}return new Blob([v],{type:'audio/wav'})};
async function addTrack(name,blob,buf,keep){audio();const t={k:cfg.sid+'|'+name,name,blob,buf:buf||await ctx.decodeAudioData(await blob.arrayBuffer()),vol:.9,mute:0,solo:0,bus:'pa'};tracks=tracks.filter(x=>x.k!==t.k).concat(t);if(keep!==0)await dbx('put',{k:t.k,sid:cfg.sid,name,blob});return t}
async function load(){stop();tracks=[];at=0;say('Memuat track…');draw();const all=(await dbx('getAll'))||[];for(const r of all.filter(x=>x.sid===cfg.sid))try{await addTrack(r.name,r.blob,null,0)}catch(e){}await proc()}
async function sep(t){say('Memisahkan '+t.name+'… (pendekatan DSP)');await new Promise(r=>setTimeout(r,30));const b=t.buf,sr=b.sampleRate,n=b.length,ch=chans(b),L=ch[0],R=ch[1]||L,mid=ctx.createBuffer(2,n,sr),m0=mid.getChannelData(0),m1=mid.getChannelData(1);
for(let i=0;i<n;i++)m0[i]=m1[i]=(L[i]+R[i])/2;
const F=(bf,fs)=>{const o=new OfflineAudioContext(bf.numberOfChannels,bf.length,sr),s=o.createBufferSource();s.buffer=bf;let q=s;fs.forEach(([ty,fr])=>{const f=o.createBiquadFilter();f.type=ty;f.frequency.value=fr;q.connect(f);q=f});q.connect(o.destination);s.start();return o.startRendering()};
const[bass,hi,voc]=await Promise.all([F(b,[['lowpass',180],['lowpass',180]]),F(b,[['highpass',6000],['highpass',6000]]),F(mid,[['highpass',200],['highpass',200],['lowpass',5000],['lowpass',5000]])]);
const rest=ctx.createBuffer(b.numberOfChannels,n,sr),B=chans(bass),H=chans(hi),V=chans(voc);
ch.forEach((a,c)=>{const o=rest.getChannelData(c);for(let i=0;i<n;i++)o[i]=a[i]-B[c][i]-H[c][i]-V[Math.min(c,1)][i]});
for(const[nm,bf]of[['Bass',bass],['Vokal (tengah)',voc],['Instrumen',rest],['Perkusi/atas',hi]]){const bl=wav(bf);await addTrack(t.name+' · '+nm,bl,bf)}
await proc()}

async function sepAI(t){const r=await dbx('get','model');if(!r||!r.blob){say('Pasang model .onnx dulu lewat tombol “Model AI”.');return}if(!window.stemAI){say('Modul AI tidak tersedia.');return}
try{const o=await stemAI(t.buf,r.blob,p=>say('Memisahkan dengan AI… '+Math.round(p*100)+'%'));for(const x of o)await addTrack(t.name+' · '+x.name,wav(x.buf),x.buf);await proc()}catch(e){say('AI gagal: '+e.message)}}
/* Mesin putar */
function eng(){audio();if(!C){C={m:ctx.createGain(),rec:ctx.createMediaStreamDestination(),cp:ctx.createStereoPanner()};C.m.connect(ctx.destination);C.m.connect(C.rec);C.cp.connect(C.m)}C.cp.pan.value=cfg.split?1:0;return C}
const gv=t=>tracks.some(x=>x.solo)?(t.solo?t.vol:0):(t.mute?0:t.vol),pn=t=>t.bus==='iem'?(cfg.split?1:0):t.bus==='pa'?(cfg.split?-1:0):0;
function tick(t,f,len,v){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(C.cp);o.start(t);o.stop(t+len+.02)}
const pos=()=>{if(!P)return at;const now=ctx.currentTime;if(now<P.t0)return P.x0;let r=P.x0+(now-P.t0)*P.T;if(P.loop&&r>=P.le)r=P.ls+((r-P.ls)%(P.le-P.ls));return r};
function anchor(){const x=pos(),bs=60/bpm();P.x0=x;P.t0=Math.max(P.t0,ctx.currentTime)===P.t0&&ctx.currentTime<P.t0?P.t0:ctx.currentTime;P.kb=Math.ceil((x-cfg.off)/bs-1e-6);P.tb=P.t0+(cfg.off+P.kb*bs-x)/P.T;P.j=0}
function start(x0){stop();const c=eng(),T=cfg.T/100,Pp=Math.pow(2,cfg.s/12),k=Pp/T,bs=60/bpm(),iv=bs/T,t0=ctx.currentTime+.15+(cfg.clk?4*iv:0);
P={x0,t0,T,k,loop:0,ls:0,le:0,src:[],S:secs()};
tracks.forEach(t=>{if(!t.pb)return;const s=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner();s.buffer=t.pb;s.playbackRate.value=Pp;g.gain.value=gv(t);p.pan.value=pn(t);s.connect(g).connect(p).connect(c.m);t.g=g;t.p=p;s.start(t0,Math.min(x0*k,Math.max(0,t.pb.duration-.05)));P.src.push(s)});
if(cfg.clk)for(let i=4;i>0;i--)tick(t0-i*iv,i===4?1500:1000,.05,.5);
anchor();P.iv=setInterval(()=>{if(!P)return;const bs=60/bpm(),iv=bs/P.T;while(P.tb+P.j*iv<ctx.currentTime+.2){const tt=P.tb+P.j*iv;let lt=cfg.off+(P.kb+P.j)*bs;if(P.loop&&lt>=P.le-1e-6)lt=P.ls+((lt-P.ls)%(P.le-P.ls));P.j++;
const bi=Math.round((lt-cfg.off)/bs);if(cfg.clk)tick(tt,bi%4===0?1500:1000,.05,.5);
if(cfg.cue){const nx=P.S.find(s=>s.b0*4-4===bi&&s.b0>0);if(nx){tick(tt+iv/2,2200,.06,.6);tick(tt+iv*.75,2200,.06,.6);if(cfg.say&&window.speechSynthesis)speechSynthesis.speak(new SpeechSynthesisUtterance(nx.n))}}}},25);
const tk=()=>{if(!P)return;const x=pos();hl(x);const ts=tracks.filter(t=>t.pb),end=ts.length?Math.max(...ts.map(t=>t.pb.duration/k)):(P.S.length?P.S[P.S.length-1].t1:1e9);if(!P.loop&&x>=end-.05){const i=cfg.set.indexOf(cfg.sid);stop(1);at=0;if(i>=0&&i<cfg.set.length-1){pick(cfg.set[i+1],1)}return}P.raf=requestAnimationFrame(tk)};P.raf=requestAnimationFrame(tk);$('stplay').textContent='■ Stop'}
function stop(keep){if(!P)return;at=keep?at:pos();clearInterval(P.iv);cancelAnimationFrame(P.raf);P.src.forEach(s=>{try{s.stop()}catch(e){}});P=null;const b=$('stplay');if(b)b.textContent='▶ Putar'}
function loopOn(){if(!P)return;if(P.loop)return loopOff();const x=pos(),S=P.S,i=secAt(S,x),s=S[i];if(!s)return;P.ls=s.t0;P.le=s.t1;P.loop=1;P.src.forEach(r=>{r.loopStart=s.t0*P.k;r.loopEnd=s.t1*P.k;r.loop=true});say('Loop bagian: '+s.n+' (tekan V untuk keluar)');draw()}
function loopOff(){if(!P||!P.loop)return;const x=pos();P.src.forEach(r=>r.loop=false);P.loop=0;P.x0=x;P.t0=ctx.currentTime;anchor();say('Keluar loop, lanjut ke bagian berikutnya');draw()}
function hl(x){const S=P?P.S:secs(),i=secAt(S,x),e=$('stout');if(!e)return;if(e.dataset.c!=i){e.dataset.c=i;e.querySelectorAll('.on').forEach(n=>n.classList.remove('on'));e.querySelectorAll('[data-s="'+i+'"]').forEach(n=>n.classList.add('on'));const f=e.querySelector('.sgs[data-s="'+i+'"]');if(f)e.scrollTo({top:f.offsetTop-e.offsetTop-8,behavior:'smooth'})}
const n=S[i+1],bs=240/bpm(),m=Math.floor(x/60);$('sttime').textContent=m+':'+String(Math.floor(x%60)).padStart(2,'0')+(P&&P.loop?' · LOOP':'');
$('stnext').textContent=n?'Berikutnya: '+n.n+' dalam '+Math.max(0,Math.ceil((n.t0-x)/bs))+' bar':S.length?'Bagian terakhir':'Lagu ini belum punya chord bagian. Tambahkan di Perpustakaan.'}

/* Setlist, rekam, UI */
async function pick(id,go){stop(1);cfg.sid=id;cfg.bpm=0;cfg.off=0;sv();await load();ui();if(go)start(0)}
async function rec(){if(mr){mr.stop();return}eng();let ms=null;try{ms=await navigator.mediaDevices.getUserMedia({audio:true});ctx.createMediaStreamSource(ms).connect(C.rec)}catch(e){say('Mikrofon tidak diizinkan — merekam mix saja.')}
const ch=[];mr=new MediaRecorder(C.rec.stream);mr.ondataavailable=e=>ch.push(e.data);mr.onstop=()=>{const b=new Blob(ch,{type:mr.mimeType});recs.unshift({n:(song()?song().t:'Sesi')+' · '+new Date().toLocaleTimeString('id-ID'),u:URL.createObjectURL(b)});mr=null;if(ms)ms.getTracks().forEach(t=>t.stop());ui()};mr.start();ui()}
const chip=(a,t,on)=>'<button class="btn sm" type="button" data-a="'+a+'" aria-pressed="'+!!on+'">'+t+'</button>';
function draw(){const e=$('stmix');if(!e)return;e.innerHTML=tracks.map((t,i)=>'<div class="stt"><b title="'+esc(t.name)+'">'+esc(t.name)+'</b><input type="range" min="0" max="1.5" step=".02" value="'+t.vol+'" data-v="'+i+'" aria-label="Volume">'+chip('m:'+i,'M',t.mute)+chip('s:'+i,'S',t.solo)+'<button class="btn sm" type="button" data-a="b:'+i+'">'+{pa:'PA',iem:'IEM',both:'PA+IEM'}[t.bus]+'</button>'+(t.name.includes(' · ')?'':'<button class="btn sm" type="button" data-a="sp:'+i+'">DSP</button><button class="btn sm" type="button" data-a="ai:'+i+'">AI</button>')+'<button class="btn sm" type="button" data-a="x:'+i+'" aria-label="Hapus">✕</button></div>').join('')||'<div class="sub">Belum ada track. Tambahkan file audio.</div>'}
function ui(){const o=songs.map(s=>'<option value="'+s.id+'"'+(s.id===cfg.sid?' selected':'')+'>'+esc(s.t)+'</option>').join('');
$('stui').innerHTML='<div class="pn"><div class="pt">Lagu &amp; setlist</div><div class="tgc"><select id="sts" aria-label="Lagu" style="flex:1 1 200px"><option value="0">— pilih lagu —</option>'+o+'</select>'+chip('ps','+ Setlist')+'<span class="seg">'+chip('pv','⏮ Lagu')+chip('nx','Lagu ⏭')+'</span></div></div>'
+'<div class="pn sticky"><div class="tgc"><button class="btn main" id="stplay" type="button" data-a="pl">▶ Putar</button><span class="seg">'+chip('rw','⏮ Awal')+chip('lp','Loop · L')+chip('vp','Keluar · V')+'</span><button class="btn sm" type="button" data-a="rc" aria-pressed="'+!!mr+'">'+(mr?'■ Simpan rekaman':'● Rekam')+'</button><span class="tm" id="sttime">0:00</span></div><div class="sub l" id="stnext"></div></div>'
+'<div class="pn"><div class="pt">Output &amp; click</div><div class="tgc seg">'+chip('split','PA kiri · Click kanan',cfg.split)+chip('clk','Click + count-in',cfg.clk)+chip('cue','Cue bagian',cfg.cue)+chip('say','Suara cue',cfg.say)+'</div>'
+'<div class="kn"><label>Tempo <b id="stT">'+cfg.T+'</b>%</label><input type="range" id="stTr" min="50" max="100" value="'+cfg.T+'"></div><div class="kn"><label>Transpose <b id="stS">'+(cfg.s>0?'+':'')+cfg.s+'</b></label><input type="range" id="stSr" min="-6" max="6" value="'+cfg.s+'"></div>'
+'<div class="tgc"><button class="btn sm" type="button" data-a="ap">Terapkan ke audio</button><label class="sub l">BPM</label><input type="number" id="stb" min="40" max="220" value="'+bpm()+'" style="width:78px"><label class="sub l">Bar 1 di (dtk)</label><input type="number" id="sto" step=".1" min="0" value="'+cfg.off+'" style="width:84px"></div></div>'
+'<div class="pn"><div class="pt">Track &amp; mixer</div><div id="stmix"></div><div class="tgc"><label class="btn sm" style="cursor:pointer">+ Audio<input type="file" id="stf" accept="audio/*" multiple hidden></label><label class="btn sm" style="cursor:pointer" title="Model .onnx pemisah (waveform stereo)">Model AI (.onnx)<input type="file" id="stm" hidden></label></div><div class="sub l" id="stmsg" role="status">'+esc(msg)+'</div></div>'
+'<div class="pn"><div class="pt">Chord &amp; lirik panggung</div><div id="stout" class="sgv" tabindex="0">'+lyr()+'</div></div>'
+'<div class="pn"><div class="pt">Setlist</div><div id="stset">'+(cfg.set.map((id,i)=>{const s=songs.find(x=>x.id===id);return s?'<div class="stt"><b>'+(i+1)+'. '+esc(s.t)+'</b><button class="btn sm" data-a="go:'+i+'" type="button">Buka</button><button class="btn sm" data-a="up:'+i+'" type="button" aria-label="Naik">↑</button><button class="btn sm" data-a="rm:'+i+'" type="button" aria-label="Hapus">✕</button></div>':''}).join('')||'<div class="sub l">Kosong. Pilih lagu lalu “+ Setlist”.</div>')+'</div></div>'
+'<div class="pn"><div class="pt">Rekaman latihan</div>'+(recs.map(r=>'<div class="stt"><b>'+esc(r.n)+'</b><audio controls src="'+r.u+'"></audio><a class="btn sm" download="latihan.webm" href="'+r.u+'">Unduh</a></div>').join('')||'<div class="sub l">Belum ada rekaman.</div>')+'</div>';draw();hl(at)}
const U=$('stui');
U.onclick=async e=>{const b=e.target.closest('button');const sg=e.target.closest('.sgs');if(sg&&!b){const s=secs()[+sg.dataset.s];if(s){at=s.t0;if(P)start(at);hl(at)}return}if(!b||!b.dataset.a)return;const a=b.dataset.a,[k,v]=a.split(':'),i=+v;
if(a==='pl'){if(P)stop();else{if(!tracks.length&&!cfg.clk)say('Tambahkan audio dulu.');start(at)}return}
if(a==='rw'){at=0;if(P)start(0);hl(0);return}if(a==='lp'){loopOn();return}if(a==='vp'){loopOff();return}if(a==='rc'){rec();return}
if(a==='ap'){await proc();return}if(a==='ps'){if(cfg.sid&&!cfg.set.includes(cfg.sid))cfg.set.push(cfg.sid);sv();ui();return}
if(a==='pv'||a==='nx'){const j=cfg.set.indexOf(cfg.sid)+(a==='nx'?1:-1);if(cfg.set[j])pick(cfg.set[j]);return}
if(k==='go'){pick(cfg.set[i]);return}if(k==='up'){if(i>0){[cfg.set[i-1],cfg.set[i]]=[cfg.set[i],cfg.set[i-1]]}sv();ui();return}if(k==='rm'){cfg.set.splice(i,1);sv();ui();return}
if(k==='m'){tracks[i].mute^=1;if(tracks[i].g)tracks.forEach(t=>t.g&&(t.g.gain.value=gv(t)));draw();return}if(k==='s'){tracks[i].solo^=1;tracks.forEach(t=>t.g&&(t.g.gain.value=gv(t)));draw();return}
if(k==='b'){const t=tracks[i];t.bus={pa:'iem',iem:'both',both:'pa'}[t.bus];if(t.p)t.p.pan.value=pn(t);draw();return}
if(k==='x'){const t=tracks.splice(i,1)[0];dbx('delete',t.k);draw();return}if(k==='sp'){await sep(tracks[i]);return}if(k==='ai'){await sepAI(tracks[i]);return}
if(a==='split'||a==='clk'||a==='cue'||a==='say'){cfg[a]^=1;sv();if(C)C.cp.pan.value=cfg.split?1:0;tracks.forEach(t=>t.p&&(t.p.pan.value=pn(t)));ui()}};
U.oninput=e=>{const t=e.target;if(t.dataset.v!==undefined){const k=tracks[+t.dataset.v];k.vol=+t.value;if(k.g)k.g.gain.value=gv(k)}else if(t.id==='stTr'){cfg.T=+t.value;$('stT').textContent=cfg.T;sv()}else if(t.id==='stSr'){cfg.s=+t.value;$('stS').textContent=(cfg.s>0?'+':'')+cfg.s;sv();$('stout').innerHTML=lyr()}};
U.onchange=async e=>{const t=e.target;if(t.id==='sts')pick(+t.value);else if(t.id==='stb'){cfg.bpm=+t.value;sv();stop();ui()}else if(t.id==='sto'){cfg.off=+t.value||0;sv();stop();ui()}
else if(t.id==='stm'){if(t.files[0]){await dbx('put',{k:'model',sid:-1,blob:t.files[0]});say('Model AI tersimpan: '+t.files[0].name+'. Tekan “AI” pada sebuah track.')}}else if(t.id==='stf'){say('Mengimpor audio…');for(const f of t.files)try{await addTrack(f.name.replace(/\.[^.]+$/,''),f)}catch(x){say('Gagal membaca '+f.name)}await proc()}};
addEventListener('keydown',e=>{if(!$('stage').classList.contains('on')||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;const k=e.key.toLowerCase();if(k==='l'){loopOn();e.preventDefault()}else if(k==='v'){loopOff();e.preventDefault()}else if(k===' '){U.querySelector('[data-a=pl]').click();e.preventDefault()}});

window.stShow=()=>{try{if(!U.innerHTML||!song()||!U.querySelector('#stplay')){const f=songs[0];if(!song()&&f)cfg.sid=f.id;ui();load().catch(e=>say('Gagal memuat track: '+e.message))}else{ui()}}catch(e){const u=$('stui');u.innerHTML='<div class="pn"><div class="pt">Terjadi kesalahan</div><div class="sub l">'+esc(String(e&&e.message||e))+'</div><button class="btn sm" id="strst" type="button">Atur ulang setelan</button></div>';$('strst').onclick=()=>{try{localStorage.removeItem('rl-stg')}catch(_){}location.reload()}}};window.stStop=()=>{};
})();
