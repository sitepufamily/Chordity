/* Chordity — menu samping: tombol di kiri atas memunculkan panel navigasi yang meluncur dari kiri */
(function(){
const g=id=>document.getElementById(id),side=g('side'),btn=g('menuBtn'),scrim=g('scrim'),crumb=g('crumb'),close=g('sclose');
if(!side||!btn||!scrim)return;
const items=[...side.querySelectorAll('nav button')];
let open=false;
const typing=t=>t&&t.closest&&t.closest('input,textarea,select,[contenteditable]');
const modalOpen=()=>!!document.querySelector('#auth:not([hidden]),#pv:not([hidden]),#md:not([hidden]),#ed:not([hidden])');

function setOpen(v,back){
 if(v===open||(v&&modalOpen()))return;
 open=v;
 if(!v&&(back||side.contains(document.activeElement)))btn.focus({preventScroll:true});
 side.style.transform='';side.style.transition='';
 side.classList.toggle('open',v);scrim.classList.toggle('on',v);
 btn.setAttribute('aria-expanded',v);btn.setAttribute('aria-label',v?'Tutup menu':'Buka menu');
 side.setAttribute('aria-hidden',!v);
 if(v){const a=side.querySelector('[aria-selected="true"]')||close;setTimeout(()=>{if(open)a.focus({preventScroll:true})},90)}
}
btn.addEventListener('click',()=>setOpen(!open));
scrim.addEventListener('click',()=>setOpen(false));
close.addEventListener('click',()=>setOpen(false,true));
/* pilih menu: pill sempat meluncur dulu, lalu panel menutup sendiri */
items.forEach(b=>b.addEventListener('click',()=>setTimeout(()=>setOpen(false,true),170)));

/* keyboard: M buka/tutup, Esc tutup, Tab berputar di dalam panel, panah atas/bawah pindah item */
addEventListener('keydown',e=>{
 if(e.key==='Escape'&&open){e.preventDefault();setOpen(false,true);return}
 if(open&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.stopPropagation();return}
 if(e.key==='Tab'&&open){const f=[close,...items],i=f.indexOf(document.activeElement);
  if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}
  else if(!e.shiftKey&&(i<0||i===f.length-1)){e.preventDefault();f[0].focus()}return}
 if(open&&(e.key==='ArrowDown'||e.key==='ArrowUp')){const i=items.indexOf(document.activeElement);
  if(i>=0||document.activeElement===close){e.preventDefault();const d=e.key==='ArrowDown'?1:-1;items[i<0?0:(i+d+items.length)%items.length].focus()}return}
 if((e.key==='m'||e.key==='M')&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!typing(e.target)&&!modalOpen()){e.preventDefault();setOpen(!open)}
},true);

/* geser panel ke kiri untuk menutup: panel mengikuti jari */
let sx=0,sy=0,dx=0,drag=-1,st=0;
side.addEventListener('touchstart',e=>{if(!open||e.touches.length!==1){drag=-1;return}const t=e.touches[0];sx=t.clientX;sy=t.clientY;dx=0;drag=0;st=performance.now()},{passive:true});
side.addEventListener('touchmove',e=>{if(drag<0)return;const t=e.touches[0],mx=t.clientX-sx,my=t.clientY-sy;
 if(drag===0){if(mx<-10&&Math.abs(mx)>Math.abs(my)*1.4){drag=1;side.style.transition='none'}else if(Math.abs(my)>10){drag=-1;return}else return}
 dx=Math.min(0,mx);side.style.transform='translateX('+dx+'px)';scrim.style.opacity=String(Math.max(0,1+dx/side.offsetWidth))},{passive:true});
function endDrag(){if(drag!==1){drag=-1;return}
 const v=dx/Math.max(performance.now()-st,1),go=dx<-side.offsetWidth*.3||v<-.5;
 side.style.transition='';scrim.style.opacity='';
 if(go)setOpen(false,true);else side.style.transform='';
 drag=-1;dx=0}
side.addEventListener('touchend',endDrag,{passive:true});side.addEventListener('touchcancel',endDrag,{passive:true});

/* penanda tab aktif di header */
function sync(n){const b=side.querySelector('nav button[data-t="'+n+'"]');if(!b||!crumb)return;
 crumb.innerHTML=b.querySelector('svg').outerHTML+'<b>'+b.querySelector('span').textContent+'</b>';
 crumb.classList.remove('pop');void crumb.offsetWidth;crumb.classList.add('pop')}
window.menuSync=sync;
if(typeof curTab!=='undefined'&&curTab)sync(curTab);
})();
