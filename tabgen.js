/* Chordity — Tab Studio: tab melodi gitar, keyboard, bass + lick, dari awal sampai akhir lagu */
(()=>{
const W=4,GO=[64,59,55,50,45,40],GL=['e','B','G','D','A','E'],BO=[43,38,33,28],BL=['G','D','A','E'];
const MAJP=[0,2,4,7,9],MINP=[0,3,5,7,10],MAJS=[0,2,4,5,7,9,11],MINS=[0,2,3,5,7,8,10];
const IV={'':[0,4,7],m:[0,3,7],dim:[0,3,6],aug:[0,4,8],sus:[0,5,7],7:[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11]};
const NM=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],DG=['1','b2','2','b3','3','4','#4','5','b6','6','b7','7'];
const cfg=Object.assign({sid:-1,key:-1,sty:'pop',lv:1,ins:{g:1,k:1,b:1},fill:1,num:0,loop:0,clk:0,seed:1,man:'Am F C G Am F G E',bpm:0,lt:'g'},store.get('rl-tg',{}));
const save=()=>store.set('rl-tg',cfg),mod=(a,n)=>((a%n)+n)%n;
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hash=s=>{let h=7;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const hasCh=s=>(s.x||'').split('\n').some(isCh);
const eng=n=>/chorus|reff?|refrain|bait|solo|interlude/i.test(n)?2:/intro|outro|ending|coda|tag/i.test(n)?0:1;
const near=(pcs,m,lo,hi)=>{let b=lo,d=99;for(let x=lo;x<=hi;x++)if(pcs.includes(x%12)&&Math.abs(x-m)<d){d=Math.abs(x-m);b=x}return b};

/* Chord & lagu */
function pch(tok,d){const m=tok.match(/^([A-G][#b]?)(maj|min|m|dim|aug|sus|add|M)?(\d*)/);if(!m)return null;
const q=m[2]==='min'?'m':m[2]==='M'?'maj':(m[2]||''),n=m[3]||'',r=mod(SH.indexOf(FL[m[1]]||m[1])+d,12);
const k=q==='m'?(n==='7'?'m7':'m'):q==='maj'?(n?'maj7':''):/^(dim|aug|sus)$/.test(q)?q:(n==='7'?'7':'');
return{r,iv:IV[k],mi:k[0]==='m'&&k!=='maj7'||k==='dim',nm:SH[r]+k}}
function parseSong(s,d0){const bars=[],L=(s.x||'').split('\n');let si=-1,sd=0,name='Lagu';
L.forEach((raw,i)=>{const t=raw.trim();if(t&&SEC.test(t)){si++;sd=secMod(s,si,t);name=secName(t);return}
if(!t||!isCh(raw))return;const nx=(L[i+1]||'').trim(),ly=nx&&!isCh(L[i+1])&&!SEC.test(nx)?nx:'';
t.split(/\s+/).map(w=>w.replace(/^\|+|\|+$/g,'')).filter(w=>w&&!BARK.test(w)).forEach((w,j)=>{const c=pch(w,d0+sd);if(c)bars.push(Object.assign(c,{sec:Math.max(si,0),sn:name,sd,ly:j?'':ly}))})});return bars}

/* Generator */
const RT=[['1 0 0 0 1 0 0 0','1 0 0 1 0 0 1 0','1 0 0 0 1 0 1 0'],['1 0 1 0 1 0 1 0','1 0 0 1 1 0 1 0','1 0 1 0 1 1 0 1'],['1 1 1 0 1 1 1 0','1 0 1 1 1 0 1 1','1 1 0 1 1 1 0 1']].map(a=>a.map(x=>x.split(' ').map(Number)));
const lvE=(b,dn)=>Math.max(0,Math.min(2,b.e+cfg.lv-1+(dn||0)));
function melody(bars,R,lo,hi,dn){let cur=(lo+hi)>>1,rt=null,ls=-1;return bars.map((b,bi)=>{const e=lvE(b,dn),cs=b.iv.map(x=>(b.r+x)%12),sc=(b.mn?MINS:MAJS).map(x=>(x+b.tn)%12),nx=bars[bi+1],end=!nx||nx.sec!==b.sec,c=Array(8).fill(null);
if(b.sec!==ls||!rt||(bi%4===0&&R()<.3)){rt=RT[e][Math.floor(R()*3)];ls=b.sec}
rt.forEach((o,st)=>{if(!o)return;let m;if(st===0||st===4)m=near(cs,cur+Math.round((R()-.5)*5),lo,hi);
else{const dir=R()<.55?1:-1;m=cur;for(let k=R()<.7?1:2;k>0;k--){m+=dir;while(!sc.includes(mod(m,12)))m+=dir}if(m<lo||m>hi)m=near(sc,cur,lo,hi)}c[st]={m};cur=m});
if(end){c.fill(null);c[0]={m:near([b.r],cur,lo,hi)};cur=c[0].m}return c})}
const BP={pop:['R - - - - - 5 -','R - - R - 5 - A','R - R - O - 5 A'],rock:['R - R - R - R -','R R - R R - R R','R R R R R R R A'],balada:['R - - - - - - -','R - - - 5 - - A','R - 5 - O - 5 -'],funk:['R - - R - - R -','R - - R - R - O','R - O R - R 5 A']};
const bassR=r=>28+mod(r-28,12);
function bassLine(bars){return bars.map((b,bi)=>{const r=bassR(b.r),nx=bars[bi+1],nr=nx?bassR(nx.r):r,c=Array(8).fill(null);
BP[cfg.sty][lvE(b)].split(' ').forEach((t,st)=>{if(t==='-')return;let m=t==='R'?r:t==='5'?r+7:t==='O'?r+12:(nr===r?r+7:nr+(nr>r?-1:1));if(m>50)m-=12;c[st]={m}});
if(!nx){c.fill(null);c[0]={m:r}}return c})}
const LHS={pop:[[0],[0,4],[0,4,6]],rock:[[0,4],[0,2,4,6],[0,2,3,4,6]],funk:[[3],[1,3,6],[1,3,5,6]],balada:[[0,2,4,6],[0,1,2,3,4,5,6,7],[0,1,2,3,4,5,6,7]]};
function lhBars(bars){return bars.map((b,bi)=>{const r=48+b.r,v=[r,r+b.iv[1],r+b.iv[2]],c=Array(8).fill(null),arp=[0,1,2,1,0,1,2,1];
(bi===bars.length-1?[0]:LHS[cfg.sty][lvE(b)]).forEach(st=>{c[st]=cfg.sty==='balada'&&bi<bars.length-1?{n:[v[arp[st]]]}:{n:v,ch:b.nm}});return c})}
/* Lick: angka = indeks pentatonik (5 per oktaf); h=hammer, p=pull, /=slide, b=bend */
const LK={g:[['Run turun','9 8 7 6 5 4 3 2'],['Naik cepat','0 1 2 3 4 5 6 7'],['Hammer & pull','2 h3 p2 p0 - 0 h2 3'],['Blues bend','3 3b 2 0 - 1 2 3b'],['Slide naik','0 /2 /3 4 - 4 3 2'],['Tremolo atas','7 7 7 7 6 6 5 5'],['Turnaround','5 4 3 2 1 0 - 0'],['Selang-seling','4 7 4 7 3 6 3 6']],
b:[['Walk naik','0 - 1 - 2 - 3 4'],['Root-oktaf','0 - 5 - 0 - 5 3'],['Fill turun','5 4 3 2 1 0 - -'],['Slide funk','0 - /2 - 3 - 4 -'],['Sinkop','0 - 0 2 - 3 - 4'],['Hammer groove','0 h1 - 0 2 - h3 -']]};
function lickCells(k,tok,tn,mn){const S=mn?MINP:MAJP,base=k==='g'?52+mod(tn-52,12):28+mod(tn-28,12);
return tok.split(' ').map(t=>{if(t==='-')return null;const m=t.match(/^([h\/p]?)(\d+)(b?)$/);let v=base+12*Math.floor(+m[2]/5)+S[+m[2]%5];while(v>(k==='g'?79:52))v-=12;return{m:v,a:m[1],z:m[3]}})}
function fretFor(m,O,p){for(let sh=0;sh<5;sh++)for(const mm of[m+12*sh,m-12*sh]){let b=null,bc=1e9;O.forEach((o,i)=>{const f=mm-o;if(f<0||f>17)return;const c=Math.abs(f-(p?p.f:5))+(p?Math.abs(i-p.i)*.8:0)+f*.05-(f?0:.4);if(c<bc){bc=c;b={i,f}}});if(b)return b}return{i:0,f:0}}
function place(cellsArr,O){let p=null;cellsArr.forEach(cs=>cs.forEach(c=>{if(c){const h=fretFor(c.m,O,p);c.i=h.i;c.f=h.f;p=h}}))}

/* Model */
let M=null;
function build(){const s=cfg.sid>0&&songs.find(x=>x.id===cfg.sid);let bars,tn,mn,title,d0=0;
if(s){d0=cfg.key>=0?mod(cfg.key-baseKey(s),12):0;bars=parseSong(s,d0);tn=mod(baseKey(s)+d0,12);mn=/^[A-G][#b]?\s*(m(?!aj)|min)/i.test(s.k||'')||(!/maj|mayor/i.test(s.k||'')&&!!bars[0]&&bars[0].mi);title=s.t}
else{bars=cfg.man.split(/[\s|]+/).map(w=>pch(w,0)).filter(Boolean).map((c,i)=>Object.assign(c,{sec:0,sn:'Progresi',sd:0,ly:''}));
const k0=cfg.key>=0?cfg.key:(bars[0]?bars[0].r:0),sh=bars[0]?mod(k0-bars[0].r,12):0;bars.forEach(b=>{b.r=mod(b.r+sh,12);b.nm=SH[b.r]+b.nm.replace(/^[A-G]#?/,'')});tn=k0;mn=!!bars[0]&&bars[0].mi;title='Progresi manual'}
bars.forEach(b=>{b.tn=mod(tn+b.sd,12);b.mn=mn;b.e=eng(b.sn)});
const seed=hash(title)+cfg.seed*977,R=rng(seed),g=melody(bars,R,64,81,0),k=melody(bars,rng(seed+7),72,88,-1),l=lhBars(bars),b=bassLine(bars);
if(cfg.fill)bars.forEach((x,i)=>{const nx=bars[i+1];if(!nx||nx.sec===x.sec)return;const R2=rng(seed+i*31);
g[i]=lickCells('g',LK.g[Math.floor(R2()*LK.g.length)][1],x.tn,x.mn);const bl=lickCells('b',LK.b[Math.floor(R2()*LK.b.length)][1],x.tn,x.mn);for(let j=4;j<8;j++)b[i][j]=bl[j];x.fill=1});
place(g,GO);place(b,BO);
M={s,title,bars,g,k,l,b,tn,mn,bpm:cfg.bpm||(s&&s.b)||90};return M}

/* Tampilan tab */
const pad=t=>(t+'----').slice(0,W);
const nameOf=m=>NM[m%12]+(Math.floor(m/12)-1);
const numOf=(m,tn)=>{const d=m-(60+tn),o=Math.floor(d/12);return DG[mod(d,12)]+(o>0?"'".repeat(o):o<0?','.repeat(-o):'')};
const tabRows=(cs,n)=>{const r=Array(n).fill('');cs.forEach(c=>{for(let i=0;i<n;i++)r[i]+=c&&c.i===i?pad((c.a||'')+c.f+(c.z||'')):'----'});return r};
const keyRow=(cs,b,lh)=>cs.map(c=>!c?'----':pad(lh&&c.ch?c.ch:cfg.num?numOf(c.n?c.n[0]:c.m,b.tn):nameOf(c.n?c.n[0]:c.m))).join('');
const lab=l=>l.padEnd(2)+'|';
function sysRows(i0,n){const bs=M.bars.slice(i0,i0+n),bw=8*W+1,rows=['   '+bs.map(b=>b.nm.padEnd(bw)).join('')],J=(l,f)=>lab(l)+bs.map((b,j)=>f(b,i0+j)+'|').join('');
if(cfg.ins.g)GL.forEach((l,i)=>rows.push(J(l,(b,x)=>tabRows(M.g[x],6)[i])));
if(cfg.ins.k){if(cfg.ins.g)rows.push('');rows.push(J('RH',(b,x)=>keyRow(M.k[x],b)),J('LH',(b,x)=>keyRow(M.l[x],b,1)))}
if(cfg.ins.b){if(cfg.ins.g||cfg.ins.k)rows.push('');BL.forEach((l,i)=>rows.push(J(l,(b,x)=>tabRows(M.b[x],4)[i])))}
return rows}
const per=()=>innerWidth<640?2:4;
function view(){if(!M.bars.length)return'<div class="empty">Belum ada chord. Tambahkan chord di Perpustakaan (tombol Edit), atau pilih “Progresi manual”.</div>';
const n=per(),o=[];for(let i=0;i<M.bars.length;i+=n){const b=M.bars[i],ly=M.bars.slice(i,i+n).map(x=>x.ly).find(Boolean)||'';
o.push('<div class="tgsys" data-b="'+i+'"><div class="tgh">'+esc(b.sn)+' <small>· birama '+(i+1)+'–'+Math.min(i+n,M.bars.length)+(M.bars.slice(i,i+n).some(x=>x.fill)?' · ada lick fill':'')+'</small>'+(ly?'<small class="tgly"> ♪ '+esc(ly)+'</small>':'')+'</div><div class="tgw"><pre>'+esc(sysRows(i,n).join('\n'))+'</pre><i class="tgcur"></i></div></div>')}return o.join('')}
function text(){const n=4,o=[M.title+' — Tab Studio','Nada '+KL[M.tn]+(M.mn?'m':'')+' · '+M.bpm+' BPM · gaya '+cfg.sty,'Notasi: angka = fret; h=hammer p=pull /=slide b=bend',''];
for(let i=0;i<M.bars.length;i+=n){o.push('['+M.bars[i].sn+'] birama '+(i+1));o.push(...sysRows(i,n),'')}return o.join('\n')}
function licksView(){const k=cfg.lt,O=k==='g'?GO:BO;return LK[k].map((l,i)=>{const c=lickCells(k,l[1],M.tn,M.mn);place([c],O);
return'<div class="tgl"><div class="tgh"><b>'+l[0]+'</b> <small>· '+KL[M.tn]+(M.mn?' minor':' mayor')+' pentatonik</small><button class="btn sm" type="button" data-a="lp" data-i="'+i+'">▶ Dengar</button></div><pre>'+esc(tabRows(c,O.length).map((r,j)=>lab((k==='g'?GL:BL)[j])+r+'|').join('\n'))+'</pre></div>'}).join('')}

/* Suara & pemutar */
const mf=m=>440*Math.pow(2,(m-69)/12);
function note(t,m,len,k,vol){const o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();f.type='lowpass';
if(k==='g'){o.type='sawtooth';f.frequency.setValueAtTime(3200,t);f.frequency.exponentialRampToValueAtTime(700,t+.35);vol*=.14;len=Math.max(len,.5)}
else if(k==='b'){o.type='triangle';f.frequency.value=650;vol*=.5;len=Math.max(len,.28)}
else{o.type='sine';f.frequency.value=3000;vol*=.2;len=Math.max(len,.45)}
o.frequency.value=mf(m);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(f).connect(g).connect(ctx.destination);o.start(t);o.stop(t+len+.05)}
function addEv(ev,k,cs,base){cs.forEach((c,st)=>{if(!c)return;let d=1;while(st+d<8&&!cs[st+d])d++;ev.push({s:base+st,k,n:c.n||[c.m],d:k==='b'?Math.min(d,3):d})})}
function songEv(){const ev=[];M.bars.forEach((b,i)=>{if(cfg.ins.g)addEv(ev,'g',M.g[i],i*8);if(cfg.ins.k){addEv(ev,'k',M.k[i],i*8);addEv(ev,'k',M.l[i],i*8)}if(cfg.ins.b)addEv(ev,'b',M.b[i],i*8)});return ev.sort((a,b)=>a.s-b.s)}
let P=null,sysEl=[];
function stop(){if(!P)return;clearInterval(P.iv);cancelAnimationFrame(P.raf);const c=document.querySelector('.tgcur[style*="block"]');if(c)c.style.display='none';P=null;const b=$('tgplay');if(b)b.textContent='▶ Putar'}
function play(ev,total,from,cur){stop();audio();const sd=60/M.bpm/2;
P={ev,total,from,cur,sd,t0:ctx.currentTime+.12,ns:from,i:Math.max(0,ev.findIndex(e=>e.s>=from)),q:[],lastSys:-1,loop:cur&&cfg.loop,endT:0};if(P.i<0)P.i=ev.length;
const pump=()=>{while(P){const t=P.t0+(P.ns-P.from)*sd;if(t>ctx.currentTime+.15)break;
if(P.ns>=P.total){if(P.loop){P.t0=t;P.from=0;P.ns=0;P.i=0;continue}P.endT=t;break}
const sw=cfg.sty==='funk'&&P.ns%2?sd*.18:0;if(cfg.clk&&cur&&P.ns%2===0)beep(t,P.ns%8===0?1400:900,.04,.4);
while(P.i<ev.length&&ev[P.i].s===P.ns){const e=ev[P.i++];e.n.forEach(m=>note(t+sw,m,e.d*sd*.95,e.k,e.n.length>1?.7:1))}P.q.push({t,s:P.ns});P.ns++}};
pump();P.iv=setInterval(pump,25);const tick=()=>{if(!P)return;while(P.q.length>1&&P.q[1].t<=ctx.currentTime)P.q.shift();const c=P.q[0];if(c&&c.t<=ctx.currentTime&&P.cur)mark(c.s);
if(P.endT&&ctx.currentTime>P.endT){stop();return}P.raf=requestAnimationFrame(tick)};P.raf=requestAnimationFrame(tick);if(cur)$('tgplay').textContent='■ Berhenti'}
function mark(s){const bar=s>>3,st=s&7,n=per(),si=Math.floor(bar/n),el=document.querySelectorAll('.tgsys')[si];if(!el)return;
document.querySelectorAll('.tgcur').forEach(c=>c.style.display='none');const c=el.querySelector('.tgcur');c.style.display='block';c.style.left=(3+(bar%n)*(8*W+1)+st*W)+'ch';
if(P.lastSys!==si){P.lastSys=si;el.scrollIntoView({block:'center',behavior:'smooth'})}}
function playLick(i){const k=cfg.lt,c=lickCells(k,LK[k][i][1],M.tn,M.mn),ev=[];addEv(ev,k,c,0);addEv(ev,k,c,8);play(ev,16,0,false)}

/* UI */
function ui(){const s=songs.filter(hasCh),P=(a,t,on,x)=>'<button class="btn sm" type="button" data-a="'+a+'" aria-pressed="'+!!on+'"'+(x||'')+'>'+t+'</button>',
O=(a,v)=>a.map(x=>'<option value="'+x[0]+'"'+(x[0]==v?' selected':'')+'>'+x[1]+'</option>').join('');
$('tgui').innerHTML='<div class="tgc"><select id="tgs" aria-label="Lagu">'+O(s.map(x=>[x.id,esc(x.t)]).concat([[0,'✎ Progresi manual']]),cfg.sid)+'</select>'
+'<select id="tgk" aria-label="Nada">'+O([[-1,'Nada asli']].concat(KL.map((n,i)=>[i,'Nada '+n])),cfg.key)+'</select>'
+'<select id="tgst" aria-label="Gaya">'+O([['pop','Pop'],['rock','Rock'],['balada','Balada'],['funk','Funk']],cfg.sty)+'</select>'
+'<select id="tglv" aria-label="Tingkat">'+O([[0,'Mudah'],[1,'Sedang'],[2,'Susah']],cfg.lv)+'</select></div>'
+(cfg.sid?'':'<div class="tgc"><textarea id="tgm" rows="2" aria-label="Progresi chord" placeholder="mis. Am F C G">'+esc(cfg.man)+'</textarea></div>')
+'<div class="tgc">'+P('i:g','Gitar',cfg.ins.g)+P('i:k','Keyboard',cfg.ins.k)+P('i:b','Bass',cfg.ins.b)+P('fill','Lick fill',cfg.fill)+P('num','Not angka',cfg.num)+P('clk','Klik',cfg.clk)+P('loop','Ulang',cfg.loop)+'</div>'
+'<div class="tgc"><button class="btn sm" type="button" data-a="bp" data-d="-5">−5</button><input id="tgb" type="number" min="40" max="220" aria-label="Tempo" style="width:68px" value="'+M.bpm+'"><button class="btn sm" type="button" data-a="bp" data-d="5">+5</button>'
+'<button class="btn main" id="tgplay" type="button" data-a="pl">▶ Putar</button><button class="btn sm" type="button" data-a="sd">🎲 Variasi baru</button><button class="btn sm" type="button" data-a="cp">Salin</button><button class="btn sm" type="button" data-a="dl">Unduh .txt</button></div>'
+'<div class="sub" id="tgst2"></div><div id="tgout"></div>'
+'<h3 class="tgh2">Lick '+P('lt:g','Gitar',cfg.lt==='g')+P('lt:b','Bass',cfg.lt==='b')+'</h3><div id="tgl"></div>'}
function render(){stop();build();$('tgout').innerHTML=view();$('tgl').innerHTML=licksView();const n=M.bars.length;
$('tgst2').textContent=n?n+' birama · ±'+Math.round(n*4*60/M.bpm)+' dtk · nada '+KL[M.tn]+(M.mn?' minor':' mayor')+' · ketuk blok tab untuk memutar dari sana':''}
function full(){const s=songs.filter(hasCh);if(cfg.sid<0||(cfg.sid>0&&!songs.find(x=>x.id===cfg.sid)))cfg.sid=s.length?s[0].id:0;build();ui();render()}
const U=$('tgui');
U.onclick=e=>{const sy=e.target.closest('.tgsys');if(sy&&!e.target.closest('button')){build();play(songEv(),M.bars.length*8,+sy.dataset.b*8,true);return}
const b=e.target.closest('button');if(!b)return;const a=b.dataset.a,[k,v]=a.split(':');
if(k==='i'){cfg.ins[v]=cfg.ins[v]?0:1;if(!cfg.ins.g&&!cfg.ins.k&&!cfg.ins.b)cfg.ins[v]=1}
else if(k==='lt')cfg.lt=v;
else if(a==='fill'||a==='num'||a==='clk'||a==='loop')cfg[a]=cfg[a]?0:1;
else if(a==='sd')cfg.seed++;
else if(a==='bp'){cfg.bpm=Math.max(40,Math.min(220,M.bpm+ +b.dataset.d))}
else if(a==='lp'){playLick(+b.dataset.i);return}
else if(a==='pl'){if(P)stop();else{build();play(songEv(),M.bars.length*8,0,true)}return}
else if(a==='cp'){const t=text();(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{b.textContent='Tersalin ✓'}).catch(()=>{const x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();try{document.execCommand('copy');b.textContent='Tersalin ✓'}catch(_){}x.remove()});setTimeout(()=>b.textContent='Salin',1600);return}
else if(a==='dl'){const u=URL.createObjectURL(new Blob([text()],{type:'text/plain'})),l=document.createElement('a');l.href=u;l.download=M.title.replace(/[^\w-]+/g,'_')+'-tab.txt';l.click();setTimeout(()=>URL.revokeObjectURL(u),500);return}
save();ui();render()};
U.onchange=e=>{const t=e.target;if(t.id==='tgs'){cfg.sid=+t.value;cfg.key=-1;cfg.bpm=0}else if(t.id==='tgk')cfg.key=+t.value;else if(t.id==='tgst')cfg.sty=t.value;else if(t.id==='tglv')cfg.lv=+t.value;
else if(t.id==='tgb')cfg.bpm=Math.max(40,Math.min(220,+t.value||90));else if(t.id==='tgm')cfg.man=t.value||'Am F C G';else return;save();ui();render()};
const css=document.createElement('style');css.textContent='#tabgen{padding:4px 2px 24px}.tgc{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}.tgc select,.tgc input,.tgc textarea{font:inherit;padding:7px 9px;border-radius:10px;border:1px solid rgba(127,127,127,.35);background:rgba(127,127,127,.1);color:inherit;max-width:100%}.tgc textarea{width:100%}'
+'.tgsys,.tgl{position:relative;margin:10px 0;padding:8px 10px;border-radius:14px;background:rgba(127,127,127,.12);overflow-x:auto}.tgsys{cursor:pointer}.tgh{font-size:13px;margin-bottom:4px;display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center}.tgh small{opacity:.7}.tgh .btn{margin-left:auto}.tgh2{display:flex;gap:8px;align-items:center;margin:18px 0 6px}'
+'.tgw{position:relative;font:12px/1.35 ui-monospace,Menlo,Consolas,monospace;width:max-content}.tgw pre,.tgl pre{margin:0;font:12px/1.35 ui-monospace,Menlo,Consolas,monospace;white-space:pre}.tgcur{position:absolute;top:0;bottom:0;width:4ch;background:rgba(91,75,232,.3);border-radius:4px;pointer-events:none;display:none;transition:left .06s}';
document.head.appendChild(css);
window.tgShow=()=>{if(!M||!$('tgout').innerHTML)full();else render()};window.tgStop=stop;
addEventListener('resize',()=>{if(M&&curTab==='tabgen'&&!P)$('tgout').innerHTML=view()});
})();
