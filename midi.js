/* Chordity — MIDI: baca, transpose, putar (synth bawaan), unduh .mid */
(()=>{
const vlq=v=>{const a=[v&127];while(v>>=7)a.unshift(v&127|128);return a},pu=(a,b)=>{for(const x of b)a.push(x)},tx=s=>[...s].map(c=>c.charCodeAt(0));
function parse(u){const d=new Uint8Array(u),o={p:0},rv=()=>{let v=0,b;do{b=d[o.p++];v=v<<7|b&127}while(b&128);return v},s4=()=>String.fromCharCode(d[o.p++],d[o.p++],d[o.p++],d[o.p++]),u32=()=>(d[o.p++]*16777216)+(d[o.p++]<<16|d[o.p++]<<8|d[o.p++]),u16=()=>d[o.p++]<<8|d[o.p++];
if(s4()!=='MThd')throw Error('Bukan file MIDI');u32();const fmt=u16(),n=u16(),div=u16(),tr=[];if(div&32768)throw Error('Format waktu SMPTE belum didukung');
for(let i=0;i<n;i++){if(s4()!=='MTrk')throw Error('Track rusak');const end=u32()+o.p;let t=0,rs=0;const ev=[];
while(o.p<end){t+=rv();const b=d[o.p];let st;if(b&128){st=b;o.p++;if(b<0xf0)rs=b}else st=rs;let by;
if(st===0xff){const ty=d[o.p++],l=rv();by=[0xff,ty,...vlq(l)];pu(by,d.subarray(o.p,o.p+l));o.p+=l}
else if(st===0xf0||st===0xf7){const l=rv();by=[st,...vlq(l)];pu(by,d.subarray(o.p,o.p+l));o.p+=l}
else{const k=(st>>4===0xc||st>>4===0xd)?1:2;by=[st];for(let q=0;q<k;q++)by.push(d[o.p++])}ev.push({t,b:by})}o.p=end;tr.push(ev)}return{fmt,div,tr}}
const tp=(b,n)=>{const h=b[0]&0xf0;if((h===0x80||h===0x90)&&(b[0]&15)!==9){const c=b.slice();c[1]=Math.max(0,Math.min(127,c[1]+n));return c}return b};
function build(m,n){const o=tx('MThd'),w16=v=>[v>>8&255,v&255],w32=v=>[v>>>24&255,v>>16&255,v>>8&255,v&255];pu(o,w32(6));pu(o,w16(m.fmt));pu(o,w16(m.tr.length));pu(o,w16(m.div));
m.tr.forEach(ev=>{const body=[];let p=0;ev.forEach(e=>{pu(body,vlq(e.t-p));pu(body,tp(e.b,n));p=e.t});pu(o,tx('MTrk'));pu(o,w32(body.length));pu(o,body)});return new Blob([new Uint8Array(o)],{type:'audio/midi'})}
let M=null,notes=[],end=0,pl=null,nz=null;const $$=id=>document.getElementById(id);
function plan(){const tm=[[0,500000]];M.tr.forEach(ev=>ev.forEach(e=>{if(e.b[0]===0xff&&e.b[1]===0x51)tm.push([e.t,e.b[3]<<16|e.b[4]<<8|e.b[5]])}));tm.sort((a,b)=>a[0]-b[0]);
const sec=t=>{let s=0,pt=0,us=500000;for(const[tk,u]of tm){if(tk>=t)break;s+=(tk-pt)*us/1e6/M.div;pt=tk;us=u}return s+(t-pt)*us/1e6/M.div};notes=[];end=0;
M.tr.forEach(ev=>{const on={};ev.forEach(e=>{const h=e.b[0]&0xf0,c=e.b[0]&15,k=c*128+e.b[1];if(h===0x90&&e.b[2]>0)on[k]=[e.t,e.b[2]];else if(h===0x80||h===0x90){const a=on[k];if(a){const s=sec(a[0]),f=sec(e.t);notes.push({s,e:f,n:e.b[1],v:a[1],c});end=Math.max(end,f);delete on[k]}}})});notes.sort((a,b)=>a.s-b.s)}
function hit(g,t,len,n,v,dr){const f=ctx.createGain();f.connect(g);if(dr){if(!nz){nz=ctx.createBuffer(1,4410,44100);const a=nz.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=ctx.createBufferSource(),h=ctx.createBiquadFilter();s.buffer=nz;h.type=n<40?'lowpass':'highpass';h.frequency.value=n<40?160:5000;f.gain.setValueAtTime(v/127*.8,t);f.gain.exponentialRampToValueAtTime(.001,t+.1);s.connect(h).connect(f);s.start(t);return}
const o=ctx.createOscillator();o.type='triangle';o.frequency.value=440*Math.pow(2,(n-69)/12);f.gain.setValueAtTime(.0001,t);f.gain.exponentialRampToValueAtTime(v/127*.5,t+.01);f.gain.setValueAtTime(v/127*.4,t+len);f.gain.exponentialRampToValueAtTime(.0001,t+len+.25);o.connect(f);o.start(t);o.stop(t+len+.3)}
function stop(){if(pl){clearInterval(pl.iv);pl.g.disconnect();pl=null}$$('mdp').textContent='▶ Putar'}
function play(){if(pl)return stop();audio();const T=+$$('mdt').value/100,tr=+$$('mds').value,t0=ctx.currentTime+.1,g=ctx.createGain();g.gain.value=.6;g.connect(ctx.destination);let i=0;
pl={g,iv:setInterval(()=>{const now=ctx.currentTime;while(i<notes.length&&t0+notes[i].s/T<now+.3){const n=notes[i++];hit(g,t0+n.s/T,Math.max(.06,(n.e-n.s)/T),n.n+(n.c===9?0:tr),n.v,n.c===9)}if(i>=notes.length&&now>t0+end/T+1.5)stop()},40)};$$('mdp').textContent='■ Stop'}
const root=document.createElement('div');root.className='pn';root.id='stmid';
root.innerHTML='<div class="pt">MIDI · transpose & putar</div><div class="tgc"><label class="btn sm" style="cursor:pointer">Pilih file .mid<input type="file" id="mdf" accept=".mid,.midi,audio/midi" hidden></label><span class="sub l" id="mdn">Belum ada file</span></div>'
+'<div class="kn"><label>Transpose <b id="mdsv">0</b></label><input type="range" id="mds" min="-12" max="12" value="0"></div><div class="kn"><label>Tempo <b id="mdtv">100</b>%</label><input type="range" id="mdt" min="50" max="150" value="100"></div>'
+'<div class="tgc"><button class="btn main" id="mdp" type="button" disabled>▶ Putar</button><button class="btn sm" id="mdd" type="button" disabled>Unduh .mid (hasil transpose)</button></div>';
$$('stage').appendChild(root);
$$('mdf').onchange=async e=>{const f=e.target.files[0];if(!f)return;stop();try{M=parse(await f.arrayBuffer());plan();$$('mdn').textContent=f.name+' · '+M.tr.length+' track · '+notes.length+' nada · '+Math.round(end)+' dtk';$$('mdp').disabled=$$('mdd').disabled=false;root.dataset.n=f.name.replace(/\.[^.]+$/,'')}catch(x){$$('mdn').textContent='Gagal: '+x.message}};
$$('mds').oninput=e=>{$$('mdsv').textContent=(e.target.value>0?'+':'')+e.target.value;if(pl){stop()}};$$('mdt').oninput=e=>{$$('mdtv').textContent=e.target.value;if(pl)stop()};
$$('mdp').onclick=play;
$$('mdd').onclick=()=>{const n=+$$('mds').value,u=URL.createObjectURL(build(M,n)),a=document.createElement('a');a.href=u;a.download=root.dataset.n+(n?'_'+(n>0?'+':'')+n:'')+'.mid';a.click();setTimeout(()=>URL.revokeObjectURL(u),500)};
})();
