/* Chordity — Pemisah track AI (ONNX, offline setelah model terpasang). Model: waveform stereo 44,1 kHz [1,2,T] -> [1,S,2,T] (mis. Demucs v4 versi waveform-only) */
(()=>{
const ORT='https://cdn.jsdelivr.net/npm/onnxruntime-web@1.17.3/dist/ort.min.js';let ses=null,key=null;
const lo=()=>window.ort?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=ORT;s.onload=ok;s.onerror=()=>no(new Error('onnxruntime-web belum bisa dimuat (butuh internet sekali)'));document.head.appendChild(s)});
const NM={4:['Drum','Bass','Instrumen lain','Vokal'],6:['Drum','Bass','Instrumen lain','Vokal','Gitar','Piano']};
window.stemAI=async(buf,blob,prog)=>{await lo();ort.env.wasm.numThreads=1;if(!ses||key!==blob){ses=await ort.InferenceSession.create(new Uint8Array(await blob.arrayBuffer()),{executionProviders:['wasm']});key=blob}
const sr=44100,n=Math.ceil(buf.duration*sr),oc=new OfflineAudioContext(2,n,sr),s=oc.createBufferSource();s.buffer=buf;s.connect(oc.destination);s.start();const x=await oc.startRendering(),L=x.getChannelData(0),R=x.getChannelData(1);
const nm=ses.inputNames[0],md=ses.inputMetadata&&ses.inputMetadata[nm],dm=(md&&(md.dimensions||md.shape))||[],seg=+dm[dm.length-1]>0?+dm[dm.length-1]:343980,hop=Math.floor(seg*.75),fade=seg-hop,total=Math.max(1,Math.ceil((n-seg)/hop)+1);
let acc=null,S=0;const wt=new Float32Array(n);
for(let i=0,st=0;i<total;i++,st=i*hop){const len=Math.min(seg,n-st),inp=new Float32Array(2*seg);inp.set(L.subarray(st,st+len),0);inp.set(R.subarray(st,st+len),seg);
let m=0,v=0;for(let k=0;k<seg;k++)m+=inp[k]+inp[seg+k];m/=2*seg;for(let k=0;k<seg;k++){const a=(inp[k]+inp[seg+k])/2-m;v+=a*a}const sd=Math.sqrt(v/seg)||1;for(let k=0;k<2*seg;k++)inp[k]=(inp[k]-m)/sd;
const res=await ses.run({[nm]:new ort.Tensor('float32',inp,[1,2,seg])}),o=res[ses.outputNames[0]],d=o.data,dd=o.dims;if(dd.length!==4)throw new Error('Format output model tidak dikenali');S=dd[1];
if(!acc)acc=Array.from({length:S},()=>[new Float32Array(n),new Float32Array(n)]);
for(let k=0;k<len;k++){const w=Math.min(st>0&&k<fade?(k+1)/fade:1,st+len<n&&k>=len-fade?(len-k)/fade:1);wt[st+k]+=w;for(let q=0;q<S;q++)for(let c=0;c<2;c++)acc[q][c][st+k]+=(d[(q*2+c)*seg+k]*sd+m)*w}
prog((i+1)/total);await new Promise(r=>setTimeout(r))}
const names=NM[S]||Array.from({length:S},(_,q)=>'Stem '+(q+1));
return acc.map((ch,q)=>{const b=new AudioContext().createBuffer(2,n,sr);for(let c=0;c<2;c++){const a=ch[c];for(let k=0;k<n;k++)a[k]/=wt[k]||1;b.copyToChannel(a,c)}return{name:names[q],buf:b}})};
})();
