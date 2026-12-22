/* Chordity — impor lagu dari PDF, DOCX, DOC (juga TXT). Semua diproses di perangkat; file tidak diunggah.
   PDF: pdf.js (Mozilla) dimuat saat pertama dipakai. DOCX & DOC: dibaca langsung tanpa library.
   Setiap pembaca menghasilkan baris {t:teks, x:[posisi tiap huruf], w:lebar spasi, p:halaman};
   posisi itu dipakai untuk menaruh chord tepat di atas suku kata liriknya. */
(()=>{
const PDFJS='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/legacy/build/';
const MAXB=15*1048576;
const cv=document.createElement('canvas').getContext('2d');
let measureMono=false;

/* Lebar tiap posisi huruf (0..n) menurut font */
function offsets(t,font){cv.font=font;const o=[0];for(let i=1;i<=t.length;i++)o.push(cv.measureText(t.slice(0,i)).width);return o}

/* ---------- PDF ---------- */
let pdfLib=null;
async function loadPdfJs(){if(window.CHORDITY_PDFJS)return window.CHORDITY_PDFJS;
if(!pdfLib){try{pdfLib=await import(PDFJS+'pdf.min.mjs');pdfLib.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.mjs'}
catch(e){pdfLib=null;throw new Error('Pembaca PDF belum bisa dimuat. Sambungkan internet untuk pemakaian pertama, lalu coba lagi.')}}
return pdfLib}

async function readPdf(buf){const lib=await loadPdfJs();let doc;
try{doc=await lib.getDocument({data:new Uint8Array(buf),isEvalSupported:false}).promise}
catch(e){throw new Error(e&&e.name==='PasswordException'?'PDF ini dikunci password. Simpan ulang tanpa password.':'PDF tidak bisa dibuka (rusak atau bukan PDF).')}
if(doc.numPages>60)throw new Error('PDF lebih dari 60 halaman. Pecah dulu jadi file yang lebih kecil.');
const out=[];
for(let p=1;p<=doc.numPages;p++){const pg=await doc.getPage(p),W=pg.getViewport({scale:1}).width,tc=await pg.getTextContent();
const it=tc.items.filter(i=>i.str&&i.str.trim()).map(i=>({s:i.str,x:i.transform[4],y:i.transform[5],w:i.width,h:Math.hypot(i.transform[2],i.transform[3])||i.height||10}));
columns(it,W).forEach((col,ci)=>{if(ci&&out.length)out.push(blank(p));pdfLines(col,p,out)});
if(p<doc.numPages)out.push(blank(p))}
return out}

/* Dua kolom: cari celah kosong di tengah halaman; judul yang membentang di atas tetap di urutan pertama */
function columns(it,W){if(it.length<12)return[it];let best=null;
for(let g=W*.38;g<=W*.64;g+=4){const cross=it.filter(i=>i.x<g&&i.x+i.w>g),L=it.filter(i=>i.x+i.w<=g),R=it.filter(i=>i.x>=g);
const rows=a=>new Set(a.map(i=>Math.round(i.y/6))).size;
if(cross.length<=2&&rows(L)>=5&&rows(R)>=5&&R.filter(i=>i.x<g+W*.14).length>=R.length*.4&&(!best||cross.length<best.cross.length))best={g,cross,L,R}}
if(!best)return[it];
const top=Math.max(...best.R.map(i=>i.y),...best.L.map(i=>i.y))-2,head=best.cross.filter(i=>i.y>=top);
if(head.length!==best.cross.length)return[it];
return[[...head,...best.L],best.R]}

const blank=p=>({t:'',x:[],w:5,p});
function pdfLines(it,p,out){it.sort((a,b)=>b.y-a.y||a.x-b.x);const rows=[];
it.forEach(i=>{const r=rows[rows.length-1];if(r&&Math.abs(r.y-i.y)<=Math.min(r.h,i.h)*.4){r.a.push(i);r.h=Math.max(r.h,i.h)}else rows.push({y:i.y,h:i.h,a:[i]})});
const gaps=rows.slice(1).map((r,k)=>rows[k].y-r.y).filter(g=>g>0).sort((a,b)=>a-b),norm=gaps.length?gaps[Math.floor(gaps.length*.35)]:0;
rows.forEach((r,k)=>{if(k&&norm&&rows[k-1].y-r.y>norm*1.75)out.push(blank(p));
r.a.sort((a,b)=>a.x-b.x);let t='',x=[],end=null,sw=r.h*.28;
r.a.forEach(i=>{const o=offsets(i.s,'100px sans-serif'),total=o[o.length-1]||1;
if(end!==null){const gap=i.x-end;if(gap>sw*.45&&!/\s$/.test(t)&&!/^\s/.test(i.s)){const n=Math.max(1,Math.round(gap/sw));for(let j=0;j<n;j++){x.push(end+gap*j/n);t+=' '}}}
/* dua chord yang nyaris berdempetan jangan sampai tersambung */
if(end!==null&&!/\s$/.test(t)&&CK.test(i.s.trim())&&CK.test((t.match(/\S+$/)||[''])[0])){x.push(end);t+=' '}
for(let j=0;j<i.s.length;j++){x.push(i.x+i.w*o[j]/total);t+=i.s[j]}end=i.x+i.w});
out.push({t,x,w:sw,p,end})})}

/* ---------- DOCX ---------- */
async function unzip(buf){const u=new Uint8Array(buf),d=new DataView(buf);let e=u.length-22;
while(e>=0&&d.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw new Error('File DOCX rusak.');
const files={};let p=d.getUint32(e+16,true);
for(let n=d.getUint16(e+10,true);n>0;n--){const m=d.getUint16(p+10,true),cs=d.getUint32(p+20,true),nl=d.getUint16(p+28,true),xl=d.getUint16(p+30,true),cl=d.getUint16(p+32,true),lo=d.getUint32(p+42,true);
files[new TextDecoder().decode(u.subarray(p+46,p+46+nl))]={m,cs,lo};p+=46+nl+xl+cl}
return async name=>{const f=files[name];if(!f)return null;const s=f.lo+30+d.getUint16(f.lo+26,true)+d.getUint16(f.lo+28,true),raw=u.subarray(s,s+f.cs);
if(f.m===0)return new TextDecoder().decode(raw);
if(f.m!==8||!window.DecompressionStream)throw new Error('Browser ini belum bisa membuka DOCX. Perbarui browser atau simpan sebagai PDF.');
const txt=await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
if(txt.length>20*1048576)throw new Error('Isi dokumen terlalu besar.');return txt}}

async function readDocx(buf){const get=await unzip(buf),xml=await get('word/document.xml');
if(!xml)throw new Error('Ini bukan dokumen Word (.docx).');
const P=s=>new DOMParser().parseFromString(s,'application/xml'),doc=P(xml),sx=await get('word/styles.xml');
const tags=(el,n)=>[...el.getElementsByTagName('w:'+n)],one=(el,n)=>el&&el.getElementsByTagName('w:'+n)[0],val=(el,a)=>el?el.getAttribute('w:'+(a||'val')):null;
[...doc.getElementsByTagName('mc:Fallback')].forEach(n=>n.remove());
const styles={};let def={f:'Calibri',s:11};
const rp=(r,base)=>{const o=Object.assign({},base);if(r){const f=val(one(r,'rFonts'),'ascii'),s=val(one(r,'sz'));if(f)o.f=f;if(s)o.s=+s/2}return o};
if(sx){const s=P(sx);def=rp(one(one(s,'docDefaults'),'rPr'),def);
tags(s,'style').forEach(st=>{styles[val(st,'styleId')]={based:val(one(st,'basedOn')),rPr:one(st,'rPr'),def:val(st,'default')==='1'&&val(st,'type')==='paragraph'}})}
const dflt=Object.keys(styles).find(k=>styles[k].def);
const styleFont=(id,seen=0)=>{const s=styles[id];if(!s||seen>8)return def;return rp(s.rPr,s.based?styleFont(s.based,seen+1):def)};
const out=[];let page=1;
tags(doc,'p').forEach(para=>{const pPr=one(para,'pPr'),base=styleFont(val(one(pPr,'pStyle'))||dflt);
if(one(pPr,'pageBreakBefore')&&out.length)page++;
const stops=pPr?tags(pPr,'tab').filter(t=>val(t)!=='clear').map(t=>+val(t,'pos')/20).sort((a,b)=>a-b):[];
let t='',x=[],cur=0,sw=3;
const flush=()=>{out.push({t,x,w:sw,p:page,end:cur});t='';x=[];cur=0};
const add=(s,font)=>{const o=offsets(s,font);for(let i=0;i<s.length;i++){t+=s[i];x.push(cur+o[i])}cur+=o[s.length]};
tags(para,'r').forEach(run=>{const f=rp(one(run,'rPr'),base),fam=measureMono?'monospace':'"'+f.f.replace(/"/g,'')+'",'+(/courier|consol|mono/i.test(f.f)?'monospace':/times|cambria|georgia|garamond/i.test(f.f)?'serif':'Carlito,sans-serif'),font=f.s+'px '+fam;
cv.font=font;sw=cv.measureText(' ').width||sw;
[...run.childNodes].forEach(n=>{const k=n.nodeName;
if(k==='w:t')add(n.textContent,font);
else if(k==='w:noBreakHyphen')add('-',font);
else if(k==='w:tab'){const to=measureMono?cur+sw*(8-t.length%8):(stops.find(s=>s>cur+.5)||(Math.floor(cur/36+1e-6)+1)*36),nsp=Math.max(1,Math.round((to-cur)/sw));for(let i=0;i<nsp;i++){x.push(cur+(to-cur)*i/nsp);t+=' '}cur=to}
else if(k==='w:br'){if(val(n,'type')==='page'){if(t)flush();page++}else flush()}
else if(k==='w:cr')flush()})});
flush()});
return out}

/* ---------- DOC (Word 97–2003): spesifikasi [MS-CFB] dan [MS-DOC] ---------- */
function readCfb(buf){const d=new DataView(buf),u=new Uint8Array(buf),u32=o=>d.getUint32(o,true),ss=1<<d.getUint16(30,true),ms=1<<d.getUint16(32,true);
if(ss!==512&&ss!==4096)throw new Error('File DOC rusak.');
const sec=n=>u.subarray((n+1)*ss,(n+2)*ss),difat=[];
for(let i=0;i<109;i++){const v=u32(76+i*4);if(v<0xFFFFFFFA)difat.push(v)}
for(let n=u32(68),g=0;n<0xFFFFFFFA&&g<10000;g++){const o=(n+1)*ss;for(let i=0;i<ss/4-1;i++){const v=u32(o+i*4);if(v<0xFFFFFFFA)difat.push(v)}n=u32(o+ss-4)}
const fat=[];difat.forEach(s=>{const o=(s+1)*ss;for(let i=0;i<ss/4;i++)fat.push(u32(o+i*4))});
const join=a=>{const r=new Uint8Array(a.reduce((n,c)=>n+c.length,0));let o=0;a.forEach(c=>{r.set(c,o);o+=c.length});return r};
const chain=(start,table,get)=>{const a=[];for(let n=start,g=0;n<0xFFFFFFFA&&g<=table.length;n=table[n],g++)a.push(get(n));return join(a)};
const dir=chain(u32(48),fat,sec),dd=new DataView(dir.buffer),ent={};let root=null;
for(let o=0;o+128<=dir.length;o+=128){const nl=dd.getUint16(o+64,true),type=dir[o+66];if(!type)continue;
const name=new TextDecoder('utf-16le').decode(dir.subarray(o,o+Math.max(0,nl-2))),e={start:dd.getUint32(o+116,true),size:dd.getUint32(o+120,true)};if(type===5)root=e;else ent[name]=e}
const mfb=chain(u32(60),fat,sec),mf=[],mv=new DataView(mfb.buffer);for(let i=0;i+4<=mfb.length;i+=4)mf.push(mv.getUint32(i,true));
const mini=root?chain(root.start,fat,sec):new Uint8Array(0),cut=u32(56);
return name=>{const e=ent[name];if(!e)return null;return(e.size<cut?chain(e.start,mf,n=>mini.subarray(n*ms,(n+1)*ms)):chain(e.start,fat,sec)).subarray(0,e.size)}}

function readDoc(buf){const get=readCfb(buf),w=get('WordDocument');
if(!w)throw new Error('File ini bukan dokumen Word (.doc). Bisa jadi file Office lain atau DOCX berpassword.');
const view=a=>new DataView(a.buffer,a.byteOffset,a.byteLength),d=view(w);
if(d.getUint16(0,true)!==0xA5EC)throw new Error('Format DOC terlalu lama (sebelum Word 97). Simpan ulang sebagai DOCX.');
const flags=d.getUint16(10,true);if(flags&0x100)throw new Error('DOC ini dikunci password.');
const tb=get(flags&0x200?'1Table':'0Table');if(!tb)throw new Error('File DOC rusak (tabel teks tidak ada).');
const ccp=d.getUint32(0x4C,true),t=view(tb);let p=d.getUint32(0x1A2,true);const stop=p+d.getUint32(0x1A6,true);
while(p<stop&&tb[p]===1)p+=3+t.getInt16(p+1,true);
if(tb[p]!==2)throw new Error('File DOC rusak (daftar potongan teks tidak ada).');
const n=(t.getUint32(p+1,true)-4)/12,plc=p+5,c1=new TextDecoder('windows-1252'),c2=new TextDecoder('utf-16le');let s='';
for(let i=0;i<n;i++){const a=t.getUint32(plc+i*4,true),b=Math.min(ccp,t.getUint32(plc+(i+1)*4,true));if(b<=a)continue;
const fc=t.getUint32(plc+(n+1)*4+i*8+2,true),small=fc&0x40000000,off=small?(fc&0x3FFFFFFF)/2:fc;
s+=(small?c1:c2).decode(w.subarray(off,off+(b-a)*(small?1:2)))}
/* buang kode field, pertahankan hasilnya */
let clean='',st=[];for(const ch of s){if(ch==='\x13')st.push(1);else if(ch==='\x14'){if(st.length)st[st.length-1]=0}else if(ch==='\x15')st.pop();else if(!st.includes(1))clean+=ch}
return textLines(clean.replace(/\x07/g,'\t'),measureMono?null:'12px "Times New Roman",Tinos,serif')}

/* Teks polos → baris berposisi. font=null berarti huruf sama lebar (tab = 8 kolom). */
function textLines(s,font){const out=[];let page=1;
s.split(/\r\n|[\r\n\x0B]|(\x0C)/).forEach(raw=>{if(raw===undefined)return;if(raw==='\x0C'){page++;return}
raw=raw.replace(/[\x00-\x08\x0E-\x1F]/g,'');
let t='',x=[],cur=0,sw=1;if(font){cv.font=font;sw=cv.measureText(' ').width}
raw.split('\t').forEach((part,i)=>{if(i){const to=font?(Math.floor(cur/36+1e-6)+1)*36:(Math.floor(cur/8)+1)*8,k=Math.max(1,Math.round((to-cur)/sw));for(let j=0;j<k;j++){x.push(cur+(to-cur)*j/k);t+=' '}cur=to}
const o=font?offsets(part,font):null;for(let j=0;j<part.length;j++){t+=part[j];x.push(cur+(o?o[j]:j))}cur+=o?o[part.length]:part.length});
out.push({t,x,w:sw,p:page,end:cur})});return out}

/* ---------- Menyusun menjadi format Chordity ---------- */
const NAMES={intro:'Intro',verse:'Verse',bait:'Bait',ayat:'Bait',chorus:'Chorus',reff:'Reff',ref:'Reff',refrain:'Reff',refrein:'Reff',prechorus:'Pre-Chorus',bridge:'Bridge',interlude:'Interlude',musik:'Interlude',outro:'Outro',ending:'Ending',coda:'Coda',tag:'Tag'};
const SECR=/^\s*(\[)?\s*(intro|verse|bait|ayat|chorus|refrein|refrain|reff|ref|pre[- ]?chorus|bridge|interlude|musik|outro|ending|coda|tag)\b\.?\s*(\d{1,2}|I{1,3}\b)?\s*(\(?\s*(?:\d\s*[x×]|[x×]\s*\d)\s*\)?)?\s*(\])?\s*([:=|])?\s*/i;
const norm=s=>s.replace(/♯/g,'#').replace(/♭/g,'b').replace(/[\u00A0\u2000-\u200A]/g,' ').replace(/[\u200B-\u200D\uFEFF]/g,'');
const isSec=t=>SEC.test(t.trim());
const sub=(l,a,b)=>({t:l.t.slice(a,b),x:l.x.slice(a,b),w:l.w,p:l.p,end:b!==undefined&&b<l.x.length?l.x[b]:l.end});

function prep(lines){const out=[];
lines.forEach(l=>{l=Object.assign({},l,{t:norm(l.t)});if(l.t.length!==l.x.length){l.x=l.x.slice(0,l.t.length)}
const m=l.t.match(SECR);
if(m){const rest=l.t.slice(m[0].length);
if(!rest.trim()||m[5]||m[6]||isCh(rest)){const k=m[2].toLowerCase().replace(/[- ]/g,'');
out.push({t:'['+[NAMES[k],m[3],m[4]&&m[4].replace(/[()\s]/g,'').replace('×','x')].filter(Boolean).join(' ')+']',x:[],w:l.w,p:l.p});
if(rest.trim())out.push(sub(l,m[0].length));return}}
/* gaya ChordPro: [G]lirik */
const re=/\[([^\]\s]{1,12})\]/g;let mm,found=[];while((mm=re.exec(l.t)))if(CK.test(mm[1]))found.push(mm);
if(found.length){let ch='',ly='',last=0;found.forEach(f=>{ly+=l.t.slice(last,f.index);last=f.index+f[0].length;const col=Math.max(ly.length,ch.length?ch.length+1:0);ch=ch.padEnd(col)+f[1]});ly+=l.t.slice(last);
out.push(mono(ch,l.p));if(ly.trim())out.push(mono(ly,l.p));return}
out.push(l)});
return out}
const mono=(t,p)=>({t,x:Array.from(t,(_,i)=>i),w:1,p,end:t.length,mono:true});

/* Kolom huruf pada baris lirik yang posisinya paling dekat dengan px */
function colAt(ly,px){const x=ly.x;if(!x.length)return 0;
if(px>=(ly.end||x[x.length-1]))return x.length+Math.round((px-(ly.end||x[x.length-1]))/ly.w);
let k=0;while(k+1<x.length&&Math.abs(x[k+1]-px)<=Math.abs(x[k]-px))k++;return k}

function compose(lines){const out=[];const left={};
lines.forEach(l=>{if(l.x.length&&!l.mono){const f=l.x[l.t.search(/\S|$/)];if(f!==undefined&&(left[l.p]===undefined||f<left[l.p]))left[l.p]=f}});
for(let i=0;i<lines.length;i++){const l=lines[i],tt=l.t.trim();
if(!tt){if(out.length&&out[out.length-1]!=='')out.push('');continue}
if(isSec(tt)){if(out.length&&out[out.length-1]!=='')out.push('');out.push(tt);continue}
if(isCh(l.t)){const nx=lines[i+1],ly=nx&&nx.t.trim()&&!isCh(nx.t)&&!isSec(nx.t)?nx:null;
const lead=ly?ly.t.length-ly.t.trimStart().length:0;
const base=ly?sub(ly,lead,ly.t.trimEnd().length):null;
let row='';l.t.replace(/\S+/g,(w,at)=>{const px=l.x[at];let col=base?colAt(base,px):Math.round((px-(left[l.p]||0))/(l.w||1));
col=Math.max(0,col,row.length?row.length+1:0);row=row.padEnd(col)+w});
out.push(row);if(base){out.push(base.t);i++}continue}
out.push(tt.replace(/ {2,}/g,' '))}
while(out.length&&!out[out.length-1])out.pop();return out.join('\n')}

const KEYR=/(?:^|[\s(|,;])(?:do|1|nada\s*dasar|nada|key|kunci|original\s*key)\s*[:=]\s*(?:do\s*=\s*)?([A-G](?:#|b)?m?)(?![A-Za-z])/i;
const BPMR=/(?:(?:tempo|bpm)\s*[:=]?\s*(\d{2,3})(?!\d))|(?:(?<![\d\/])(\d{2,3})\s*bpm)/i;
const COMPR=/^(?:cipt(?:aan)?\.?|pencipta|composer|karya|words?\s*(?:&|and)\s*music(?:\s*by)?|written\s*by|oleh|by|penyanyi|artis|artist)\s*[:.]?\s+(.+)$/i;

/* Ambil judul, komposer, nada, tempo dari bagian kepala */
function meta(lines,name){const m={t:'',c:'',k:'',b:0},body=[];let head=true,seen=0;
lines.forEach(l=>{let t=norm(l.t).trim();
if(head&&t){if(isCh(t)||isSec(t)||SECR.test(t)&&/^\s*\[|:/.test(t)||seen>10)head=false;else{seen++;let used=false;
const k=t.match(KEYR);if(k&&!m.k){m.k=k[1][0].toUpperCase()+k[1].slice(1);used=true}
const b=t.match(BPMR);if(b&&!m.b){const v=+(b[1]||b[2]);if(v>=30&&v<=240){m.b=v;used=true}}
const c=t.match(COMPR);if(c&&!m.c){m.c=c[1].trim().slice(0,80);used=true}
const ti=t.match(/^(?:judul|title)\s*[:=]\s*(.+)$/i);if(ti){m.t=ti[1].trim();used=true}
if(!used&&!m.t&&seen===1&&t.length<=70){m.t=t.replace(/\s{2,}/g,' ');used=true}
if(used)return}}
body.push(l)});
if(!m.t)m.t=name.replace(/\.[^.]+$/,'').replace(/[_]+/g,' ').trim();
return{m,body}}

function toSong(lines,name){const{m,body}=meta(lines,name),x=compose(prep(body));return Object.assign(m,{x})}
function split(lines,name,perPage){if(!perPage)return[toSong(lines,name)];
const pages=new Map();lines.forEach(l=>{if(!pages.has(l.p))pages.set(l.p,[]);pages.get(l.p).push(l)});
return[...pages.values()].filter(a=>a.some(l=>l.t.trim())).map((a,i)=>toSong(a,name.replace(/\.[^.]+$/,'')+' '+(i+1)))}

async function readFile(file){if(file.size>MAXB)throw new Error('Ukuran file lebih dari 15 MB.');
const buf=await file.arrayBuffer(),h=new Uint8Array(buf,0,Math.min(1024,buf.byteLength)),head=String.fromCharCode(...h);
let lines;
if(head.includes('%PDF-'))lines=await readPdf(buf);
else if(head.startsWith('PK'))lines=await readDocx(buf);
else if(head.startsWith('\xD0\xCF\x11\xE0'))lines=readDoc(buf);
else if(/^\s*\{\\rtf|<html|<\?xml/i.test(head))throw new Error('File ini sebenarnya RTF/HTML/XML yang diberi nama .doc. Buka di Word lalu simpan sebagai DOCX.');
else if(/\.(txt|cho|crd|pro|chopro)$/i.test(file.name))lines=textLines(new TextDecoder().decode(buf).replace(/^\{(?:title|t):\s*(.*)\}$/gim,'Judul: $1').replace(/^\{.*\}$/gm,''),null);
else throw new Error('Format tidak didukung. Gunakan PDF, DOCX, DOC, atau TXT.');
if(!lines.some(l=>l.t.trim()))throw new Error('Tidak ada teks yang bisa dibaca. PDF hasil scan atau foto belum didukung (butuh OCR).');
return lines}

/* Baris yang tampaknya chord tetapi tidak seluruhnya dikenali */
const suspects=x=>x.split('\n').filter(l=>{if(isCh(l)||isSec(l))return false;const w=l.trim().split(/\s+/).filter(Boolean),c=w.filter(v=>CK.test(v)).length;return w.length>1&&c>=2&&c/w.length>=.6});

window.ChordityImport={readFile,toSong,split,compose,prep,setMono:v=>measureMono=v};

/* ---------- Antarmuka ---------- */
const tab=$('tambah');if(!tab||!$('f'))return;
const box=document.createElement('div');box.className='imp';box.id='imp';
box.innerHTML='<b>Impor dari file</b><small>PDF, DOCX, DOC, atau TXT. Judul, nada, tempo, bagian lagu, dan chord disusun otomatis, lalu kamu periksa sebelum disimpan. File diproses di perangkat ini.</small>'
+'<div class="row"><button class="btn main" id="impb" type="button">Pilih file</button><label class="chk"><input type="checkbox" id="imppg"> Tiap halaman = satu lagu</label></div>'
+'<input type="file" id="impf" multiple hidden accept=".pdf,.doc,.docx,.txt,.cho,.crd,.pro,.chopro,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain">'
+'<small id="impm" role="status"></small>';
$('bak').before(box);
const dlg=document.createElement('div');dlg.id='impd';dlg.hidden=true;dlg.setAttribute('role','dialog');dlg.setAttribute('aria-label','Periksa hasil impor');document.body.appendChild(dlg);

let queue=[],pos=0,saved=[],toEv=false;
const msg=t=>{$('impm').textContent=t};
async function take(files){files=[...files];if(!files.length)return;const items=[],errs=[],per=$('imppg').checked;msg('Membaca file…');
for(const f of files){try{setM(false);const lines=await readFile(f);split(lines,f.name,per).forEach(song=>items.push({f,per,idx:items.length,song}));
const last=items.filter(i=>i.f===f);last.forEach((it,k)=>it.idx=k)}catch(e){errs.push(f.name+': '+(e&&e.message||'gagal dibaca'))}}
msg(errs.join(' · '));if(!items.length)return;queue=items;pos=0;saved=[];draw()}
const setM=v=>{measureMono=v};

function draw(){const it=queue[pos],s=it.song;dlg.hidden=false;document.body.style.overflow='hidden';
const F=(id,l,v,x)=>'<label class="impl"><span>'+l+'</span><input id="'+id+'" value="'+esc(v||'')+'"'+(x||'')+'></label>';
const word=/\.docx?$/i.test(it.f.name);
dlg.innerHTML='<div class="impbox"><div class="edtop"><button class="btn sm" data-a="x" type="button">‹ Batal</button><div class="ttl"><b>Periksa hasil impor</b><small>'+esc(it.f.name)+(queue.length>1?' · lagu '+(pos+1)+' dari '+queue.length:'')+'</small></div>'
+(queue.length>1?'<button class="btn sm" data-a="skip" type="button">Lewati</button>':'')+'<button class="btn sm main" data-a="ok" type="button">Simpan</button></div>'
+'<div class="impmeta">'+F('it','Judul',s.t)+F('ic','Komposer',s.c)+F('ik','Nada dasar',s.k,' placeholder="mis. G"')+F('ib','Tempo BPM',s.b||'',' type="number" min="30" max="240"')+'</div>'
+'<div class="impwarn" id="iw" role="status"></div>'
+'<div class="impcols"><textarea id="ix" wrap="off" spellcheck="false" aria-label="Chord dan lirik">'+esc(s.x)+'</textarea><pre class="chart" id="ip"></pre></div>'
+'<div class="row"><label class="chk"><input type="checkbox" id="iev"'+(toEv?' checked':'')+'> Masukkan juga ke draf acara aktif</label>'
+(word?'<label class="chk"><input type="checkbox" id="imono"'+(it.mono?' checked':'')+'> Chord bergeser? Hitung sebagai font mono (mis. Courier)</label>':'')+'</div></div>';
preview()}

function preview(){const x=$('ix').value,k=$('ik').value.trim(),keep=trans,f0=flat;trans=0;
const tmp={id:-1,x,k};flat=FLATK.includes(baseKey(tmp));
$('ip').innerHTML=x?sheetHtml(tmp):'';trans=keep;flat=f0;
const ls=x.split('\n'),ch=ls.filter(isCh).length,se=ls.filter(isSec).length,sp=suspects(x),title=$('it').value.trim().toLowerCase(),w=[];
w.push(ch+' baris chord, '+se+' penanda bagian terbaca.');
if(!ch)w.push('Tidak ada chord yang dikenali. Not angka dan diagram gambar belum didukung.');
if(sp.length)w.push('Periksa, mungkin baris chord yang salah ketik: “'+sp.slice(0,2).join('” , “')+'”.');
if(!se)w.push('Tambahkan [Verse] atau [Chorus] agar navigasi dan modulasi per bagian aktif.');
if(!k)w.push('Nada dasar tidak tertulis; dipakai chord pertama.');
if(songs.some(y=>y.t.trim().toLowerCase()===title))w.push('Sudah ada lagu berjudul sama di perpustakaan.');
$('iw').textContent=w.join(' ')}

function next(){pos++;if(pos<queue.length){draw();return}close();
if(!saved.length)return;openSong=saved.length===1?saved[0]:0;trans=0;editSong=0;renderSongs();
msg(saved.length+' lagu disimpan.');location.hash=toEv?'acara':'perpustakaan';if(toEv)renderEv()}
function close(){dlg.hidden=true;dlg.innerHTML='';document.body.style.overflow=''}
function save(){const t=$('it').value.trim();if(!t){$('it').focus();return}
const id=Date.now()+pos,b=+$('ib').value||0;
songs.unshift({id,t,c:$('ic').value.trim(),k:$('ik').value.trim(),b:b>=30&&b<=240?b:0,x:$('ix').value,s:'belajar'});
saved.push(id);toEv=$('iev').checked;renderSongs();
if(toEv){if(!cur())renderEv();cur().s.push(id);renderEv()}
next()}

dlg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;
if(a==='ok')save();else if(a==='skip')next();
else if(a==='x'){if(!confirm('Batalkan impor? Lagu yang sudah disimpan tetap ada.'))return;pos=queue.length-1;next()}});
dlg.addEventListener('input',e=>{if(e.target.id==='ix'||e.target.id==='ik'||e.target.id==='it'){clearTimeout(dlg._t);dlg._t=setTimeout(()=>{if(!dlg.hidden)preview()},150)}});
dlg.addEventListener('change',async e=>{if(e.target.id!=='imono')return;const it=queue[pos];
if(!confirm('Susun ulang dari file? Editan di kotak teks akan diganti.')){e.target.checked=!e.target.checked;return}
it.mono=e.target.checked;try{setM(it.mono);const all=split(await readFile(it.f),it.f.name,it.per);it.song=all[it.idx]||it.song;draw()}catch(err){alert(err.message)}finally{setM(false)}});
dlg.addEventListener('keydown',e=>e.stopPropagation());

$('impb').onclick=()=>$('impf').click();
$('impf').onchange=e=>{const f=[...e.target.files];e.target.value='';take(f)};
tab.addEventListener('dragover',e=>{if([...e.dataTransfer.types].includes('Files')){e.preventDefault();box.classList.add('drag')}});
tab.addEventListener('dragleave',e=>{if(!tab.contains(e.relatedTarget))box.classList.remove('drag')});
tab.addEventListener('drop',e=>{e.preventDefault();box.classList.remove('drag');take(e.dataTransfer.files)});
})();
