/* Chordity — Chord Lengkap: 26 jenis akor × 12 nada × gitar, ukulele, mandolin, bass, keyboard */
(()=>{
const T=[['mayor','Mayor','',[0,4,7]],['m','Minor (m)','m',[0,3,7]],['5','Power (5)','5',[0,7]],['6','6','6',[0,4,7,9]],['m6','m6','m6',[0,3,7,9]],['7','Dominan 7','7',[0,4,7,10]],['maj7','Mayor 7','maj7',[0,4,7,11]],['m7','Minor 7','m7',[0,3,7,10]],['m7b5','Half-dim (m7♭5)','m7b5',[0,3,6,10]],['dim','Diminished','dim',[0,3,6]],['dim7','Dim 7','dim7',[0,3,6,9]],['aug','Augmented','aug',[0,4,8]],['sus2','sus2','sus2',[0,2,7]],['sus4','sus4','sus4',[0,5,7]],['7sus4','7sus4','7sus4',[0,5,7,10]],['add9','add9','add9',[0,4,7,14]],['madd9','m(add9)','madd9',[0,3,7,14]],['9','9','9',[0,4,7,10,14]],['maj9','maj9','maj9',[0,4,7,11,14]],['m9','m9','m9',[0,3,7,10,14]],['11','11','11',[0,4,7,10,14,17]],['13','13','13',[0,4,7,10,14,21]],['69','6/9','6/9',[0,4,7,9,14]],['7#9','7♯9','7#9',[0,4,7,10,15]],['7b9','7♭9','7b9',[0,4,7,10,13]],['7#5','7♯5','7#5',[0,4,8,10]],['mmaj7','m(maj7)','mmaj7',[0,3,7,11]]];
const INS=[['gitar','Gitar',[40,45,50,55,59,64],'E A D G B E'],['ukulele','Ukulele',[67,60,64,69],'G C E A'],['mandolin','Mandolin',[55,62,69,76],'G D A E'],['bass','Bass',[28,33,38,43],'E A D G'],['keys','Keyboard']];
const IVN={0:'1',2:'2',3:'♭3',4:'3',5:'4',6:'♭5',7:'5',8:'♯5',9:'6',10:'♭7',11:'7',13:'♭9',14:'9',15:'♯9',17:'11',21:'13'};
const AL={'':'mayor',maj:'mayor',major:'mayor',min:'m',minor:'m','-':'m',M7:'maj7','Δ':'maj7',maj7:'maj7',dom7:'7','°':'dim','ø':'m7b5','+':'aug',sus:'sus4',add:'add9','6/9':'69'};
const st=Object.assign({i:'gitar',p:0},store.get('rl-chd',{}));
const sv=()=>store.set('rl-chd',st),md=(a,n)=>((a%n)+n)%n;
let cur=null,V=[];
const tp=()=>T.find(t=>t[0]===$('ct').value)||T[0],ro=()=>+$('cr').value;
const fl=r=>FLATK.includes(r),nm=(p,r)=>fl(r)?FLN[p]:SH[p],lab=(t,x)=>t[0]==='dim7'&&x===9?'𝄫7':IVN[x]||'';

/* Cari posisi jari (gitar, ukulele, mandolin) */
function voicings(open,t,r){const iv=t[3],pcs=iv.map(x=>(r+x)%12),n=open.length,full=n>4,cands=[];let c=new Set(iv.map(x=>x%12));cands.push(new Set(c));
for(const d of[7,2,5])if(c.has(d)&&(d===7||c.size>4)){c=new Set(c);c.delete(d);cands.push(new Set(c))}
const need=cands.filter(s=>s.size<=n),set=new Set(pcs);
for(const req of need){const R=new Set([...req].map(x=>(r+x)%12)),out=[];
for(let b=0;b<=12;b++){const lo=Math.max(1,b),opts=open.map(o=>{const a=b===0&&set.has(o%12)?[0]:[];for(let f=lo;f<=lo+3;f++)if(set.has((o+f)%12))a.push(f);if(full)a.push(-1);return a}),cur=[];
(function go(s,started,ended){if(s===n){const pl=cur.map((f,i)=>f<0?-1:open[i]+f).filter(x=>x>=0),pp=new Set(pl.map(x=>x%12));if(![...R].every(x=>pp.has(x)))return;
if(full&&Math.min(...pl)%12!==r)return;const fr=cur.filter(f=>f>0);if(!fr.length&&b>0)return;const mf=fr.length?Math.min(...fr):0,cm=fr.filter(f=>f===mf).length,fing=fr.length-(cm>1?cm-1:0);if(fing>4)return;
const mu=cur.filter(f=>f<0).length,op=cur.filter(f=>f===0).length,sc=mu*1.5+(mf?(mf-1)*.35:0)+(fr.length?(Math.max(...fr)-mf)*.4:0)+fing*.2-op*.25;out.push({fr:cur.slice(),sc,mf,key:cur.join(',')});return}
for(const f of opts[s]){if(f<0){if(started&&!ended)ended=true}else if(ended)continue;cur[s]=f;go(s+1,started||f>=0,ended||(f<0&&started))}})(0,false,false)}
out.sort((a,b)=>a.sc-b.sc);const pick=[];for(const v of out){if(pick.length>=4)break;if(pick.some(p=>p.key===v.key||Math.abs(p.mf-v.mf)<2&&p.mf+v.mf>0&&pick.length&&Math.abs(p.mf-v.mf)<2))continue;pick.push(v)}
if(pick.length)return pick.sort((a,b)=>a.mf-b.mf)}return[]}
/* Bass: semua nada akor di jendela 5 fret, berpusat pada nada dasar tiap senar */
function bassPos(open,t,r){const set=new Map(t[3].map(x=>[(r+x)%12,x])),L=[];
open.forEach((o,s)=>{const rf=md(r-o,12),lo=Math.max(0,rf-1),dots=[];open.forEach((o2,s2)=>{for(let f=lo;f<=lo+4;f++){const x=set.get((o2+f)%12);if(x!==undefined)dots.push({s:s2,f,l:lab(t,x),r:x===0})}});L.push({mf:rf,lo,dots})});return L.sort((a,b)=>a.mf-b.mf)}

/* Gambar */
function fb(n,dots,top,b){const sp=n>4?26:36,x0=20,W=x0*2+(n-1)*sp+14,y0=30,rh=28;let s='';
for(let i=0;i<n;i++){const x=x0+i*sp;s+='<line x1="'+x+'" y1="'+y0+'" x2="'+x+'" y2="'+(y0+5*rh)+'" stroke="currentColor" stroke-width="1.5"/>';
if(top[i]==='x')s+='<text x="'+x+'" y="22" text-anchor="middle" font-size="14" fill="currentColor">×</text>';else if(top[i]==='o')s+='<circle cx="'+x+'" cy="17" r="5" fill="none" stroke="currentColor"/>'}
for(let r=0;r<=5;r++)s+='<line x1="'+x0+'" y1="'+(y0+r*rh)+'" x2="'+(x0+(n-1)*sp)+'" y2="'+(y0+r*rh)+'" stroke="currentColor" stroke-width="'+(r===0&&b===1?4:1)+'"/>';
dots.forEach(d=>{const x=x0+d.s*sp,y=d.f===0?17:y0+(d.f-b)*rh+rh/2;if(d.f>=0&&d.f!==0&&(d.f<b||d.f>b+4))return;
s+='<circle cx="'+x+'" cy="'+y+'" r="'+(d.f===0?7:9)+'" fill="'+(d.f===0?'none':d.r?'#fff':'var(--brass)')+'"'+(d.f===0?' stroke="currentColor"':'')+'/>';
if(d.l)s+='<text x="'+x+'" y="'+(y+3.5)+'" text-anchor="middle" font-size="10" font-weight="700" fill="'+(d.f===0?'currentColor':'#1b1633')+'">'+d.l+'</text>'});
if(b>1)s+='<text x="'+(x0+(n-1)*sp+14)+'" y="'+(y0+rh/2+4)+'" font-size="12" fill="currentColor">'+b+'</text>';return[s,W,190]}
function piano(notes,r){const on=new Set(notes),lo=48,hi=83,WK=[0,2,4,5,7,9,11],kw=14;let wi=0,w='',bl='',tx='';
for(let m=lo;m<=hi;m++){const p=m%12,a=on.has(m);if(WK.includes(p)){w+='<rect x="'+wi*kw+'" y="0" width="'+kw+'" height="100" fill="'+(a?'var(--brass)':'#f4f3fb')+'" stroke="#222"/>';if(a)tx+='<text x="'+(wi*kw+kw/2)+'" y="94" text-anchor="middle" font-size="8" font-weight="700" fill="#1b1633">'+nm(p,r)+'</text>';wi++}
else{bl+='<rect x="'+(wi*kw-4.5)+'" y="0" width="9" height="60" rx="1.5" fill="'+(a?'var(--brass)':'#222')+'" stroke="#000"/>';if(a)tx+='<text x="'+(wi*kw)+'" y="52" text-anchor="middle" font-size="7" font-weight="700" fill="#1b1633">'+nm(p,r)+'</text>'}}
return[w+bl+tx,wi*kw,104]}

/* Render */
function draw(){const t=tp(),r=ro(),name=nm(r,r)+t[2],I=INS.find(x=>x[0]===st.i),svg=$('cd'),iv=t[3];cur=null;V=[];
$('cn').textContent=name;$('cnotes').textContent='Nada: '+iv.map(x=>nm((r+x)%12,r)).join(', ')+'  ·  Rumus: '+iv.map(x=>lab(t,x)).join(' ');
let g,msg,pos=[];
if(st.i==='keys'){const base=iv.map(x=>48+r+x).sort((a,b)=>a-b);for(let k=0;k<Math.min(4,base.length);k++){let v=base.map((m,j)=>j<k?m+12:m).sort((a,b)=>a-b);while(Math.max(...v)>83)v=v.map(m=>m-12);V.push(v);pos.push(k?'Inversi '+k:'Dasar')}
if(st.p>=V.length)st.p=0;cur=V[st.p];g=piano(cur,r);msg='Keyboard · posisi tangan kanan (C3–B5)'}
else if(st.i==='bass'){V=bassPos(I[2],t,r);pos=V.map((v,i)=>'Fret '+v.mf);if(st.p>=V.length)st.p=0;const v=V[st.p],b=v.lo<=1?1:v.lo;g=fb(4,v.dots,['','','',''],b);cur=v.dots.filter(d=>d.r).concat(v.dots.filter(d=>!d.r)).map(d=>I[2][d.s]+d.f);
msg='Bass 4 senar ('+I[3]+') · bulat putih = nada dasar, angka = fungsi nada'}
else{V=voicings(I[2],t,r);pos=V.map((v,i)=>v.mf?'Fret '+v.mf:'Terbuka');if(st.p>=V.length)st.p=0;const v=V[st.p];
if(v){const n=I[2].length,fr=v.fr.filter(f=>f>0),b=fr.length&&Math.max(...fr)>4?Math.min(...fr):1,dots=[],top=[];
v.fr.forEach((f,s)=>{if(f<0)top[s]='x';else if(f===0)top[s]='o';else dots.push({s,f,l:lab(t,iv.find(x=>(I[2][s]+f)%12===(r+x)%12)),r:(I[2][s]+f)%12===r})});g=fb(n,dots,top,b);cur=v.fr.map((f,s)=>f<0?-1:I[2][s]+f).filter(x=>x>=0)}
else{g=['',170,60]}
msg=v?I[1]+' '+I[2].length+' senar ('+I[3]+') · × tidak dimainkan, ○ senar kosong, putih = nada dasar':'Belum ada bentuk jari yang nyaman untuk akor ini di '+I[1]+'. Coba alat lain atau akor yang lebih sederhana.'}
svg.setAttribute('viewBox','0 0 '+g[1]+' '+g[2]);svg.setAttribute('width',st.i==='keys'?Math.min(420,g[1]*1.45):g[1]);svg.setAttribute('height',st.i==='keys'?g[2]*1.45:g[2]);svg.style.maxWidth='100%';svg.innerHTML=g[0];$('cmsg').textContent=msg;
$('cins').innerHTML=INS.map(x=>'<button class="btn sm" type="button" data-i="'+x[0]+'" aria-pressed="'+(x[0]===st.i)+'">'+x[1]+'</button>').join('');
$('cpos').innerHTML=pos.length>1?'<span class="sub" style="margin:0 4px 0 0">Posisi</span>'+pos.map((p,i)=>'<button class="btn sm" type="button" data-p="'+i+'" aria-pressed="'+(i===st.p)+'">'+p+'</button>').join(''):'';
$('cplay').textContent=st.i==='keys'?'Dengarkan':'Dengarkan (strum)'}

/* Suara */
function snd(m,t,len,k){const o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();f.type='lowpass';let v=.2;
if(k==='keys'){o.type='triangle';f.frequency.value=2600;v=.22;len=Math.max(len,1.4)}else if(k==='bass'){o.type='triangle';f.frequency.value=650;v=.5}else{o.type='sawtooth';f.frequency.setValueAtTime(3000,t);f.frequency.exponentialRampToValueAtTime(600,t+.5);v=.1}
o.frequency.value=440*Math.pow(2,(m-69)/12);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(f).connect(g).connect(ctx.destination);o.start(t);o.stop(t+len+.05)}
function hear(gap){if(!cur||!cur.length)return;audio();const t=ctx.currentTime+.05,n=[...cur];if(st.i!=='bass')n.sort((a,b)=>a-b);
if(st.i==='bass'){const u=[...new Set(n)].slice(0,4);u.forEach((m,j)=>snd(m,t+j*.28,.9,'bass'))}
else n.forEach((m,j)=>snd(m,t+j*(st.i==='keys'&&gap<.1?0:gap),st.i==='keys'?1.6:1.8,st.i==='keys'?'keys':'str'))}

/* Pasang UI */
const ct=$('ct');ct.innerHTML='';T.forEach(t=>ct.add(new Option(t[1],t[0])));
const sel=$('cr');[...sel.options].forEach((o,i)=>{o.textContent=SH[i]});
$('cd').insertAdjacentHTML('beforebegin','<div class="row" id="cins" style="flex-wrap:wrap;justify-content:center"></div>');
$('cmsg').insertAdjacentHTML('afterend','<div class="row" id="cpos" style="flex-wrap:wrap;justify-content:center"></div>');
$('cn').insertAdjacentHTML('beforebegin','<div class="row"><input id="cq" placeholder="Cari akor: F#m7b5, Bbmaj9, C6/9…" aria-label="Cari akor" style="min-width:0;flex:1"></div>');
$('cplay').insertAdjacentHTML('afterend','<button class="btn" id="carp" type="button">Arpeggio</button>');
sel.onchange=ct.onchange=()=>{st.p=0;sv();draw()};
$('cins').onclick=e=>{const b=e.target.closest('button');if(!b)return;st.i=b.dataset.i;st.p=0;sv();draw()};
$('cpos').onclick=e=>{const b=e.target.closest('button');if(!b)return;st.p=+b.dataset.p;sv();draw()};
$('cplay').onclick=()=>hear(.05);$('carp').onclick=()=>hear(.24);
$('cq').oninput=e=>{const q=e.target.value.trim();if(!q)return;const m=q.replace(/[♯]/g,'#').replace(/[♭]/g,'b').match(/^([A-Ga-g][#b]?)([^/]*)/);if(!m)return;
const rn=m[1][0].toUpperCase()+m[1].slice(1),r=SH.indexOf(FL[rn]||rn);let sfx=m[2].replace(/\s/g,'');const t=T.find(x=>x[2]===sfx)||T.find(x=>x[0]===AL[sfx]);
if(r<0||!t){$('cmsg').textContent='Akor “'+q+'” belum dikenali. Contoh: Am7, Dsus4, G7b9, Ebmaj7.';return}sel.value=r;ct.value=t[0];st.p=0;sv();draw()};
draw();
})();
