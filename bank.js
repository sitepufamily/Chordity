/* Chordity — Bank Chord: kerangka chord (tanpa lirik) lagu domain publik + pola progresi ibadah */
(()=>{
const H=[ /* [judul, asal, nada, bpm, bagian] — bagian: "Nama:baris/baris" dipisah ; */
['Amazing Grace (Kasih Karunia)','Tradisional','G',80,'Verse:G G7 C G/G Em D D/G G7 C G/Em D G G'],
['Silent Night (Malam Kudus)','Gruber','C',60,'Verse:C C G7 C/F F C C/F F C C/G7 G7 C C'],
['Joy to the World','Handel/Mason','D',110,'Chorus:D G D A7/D G A7 D'],
['O Come All Ye Faithful','Tradisional','G',90,'Verse:G D G D/G C G D/G C G D G'],
['Away in a Manger','Tradisional','G',70,'Verse:G G D G/G C G D/G C G D G'],
['Holy, Holy, Holy','Dykes','D',80,'Verse:D G D A/D G D A/D G D Bm/A D G D'],
['Be Thou My Vision','Tradisional Irlandia','D',70,'Verse:D G D A/D G D A/Bm A G D/G D A D'],
['It Is Well with My Soul','Bliss','C',70,'Verse:C F C G/C F C G7/C F C G/C F C C'],
['Just As I Am','Bradbury','D',70,'Verse:D G D A/D G D A7/D G D A/D G A D'],
['What a Friend We Have in Jesus','Converse','C',76,'Verse:C C F C/C G7 C C/C C F C/C G7 C C']];
const P=[['Pop Worship I–V–vi–IV','G','G D Em C',76],['Worship Ballad vi–IV–I–V','G','Em C G D',68],['Hymne I–IV–V–I','C','C F G C',80],['Balada I–vi–IV–V','C','C Am F G',72],['Minor Worship i–VI–III–VII','Am','Am F C G',74],['Gospel Soul I–IV–ii–V','C','C F Dm G',90],['Slow Praise I–V–IV','D','D A G D',60],['Gospel Blues 12 birama','E','E E E E/A A E E/B A E B',96]];
const rep=(l,n)=>Array(n).fill(l).join('\n');
const sec=(n,b)=>'['+n+']\n'+b.split(';')[0].split('/').join('\n');
const bank=H.map(h=>({t:h[0],c:h[1],k:h[2],b:h[3],x:h[4].split(';').map(s=>{const[n,b]=s.split(':');return'['+n+']\n'+b.split('/').join('\n')}).join('\n\n')})).concat(P.map(p=>{const L=p[2].split('/').join('\n'),R=n=>rep(L,n);
return{t:'Pola · '+p[0],c:'Pola progresi',k:p[1],b:p[3],x:'[Intro]\n'+R(1)+'\n\n[Verse 1]\n'+R(2)+'\n\n[Chorus]\n'+R(2)+'\n\n[Bridge]\n'+R(1)+'\n\n[Chorus 2]\n'+R(2)+'\n\n[Outro]\n'+R(1)}}));
const box=document.createElement('div');box.className='bak';box.innerHTML='<b>Bank chord ('+bank.length+' lagu & pola)</b><small>Kerangka chord tanpa lirik: lagu domain publik dan pola progresi ibadah. Impor hanya menambah, tidak menimpa lagu yang sudah ada.</small><div class="row"><button class="btn sm" id="bkgo" type="button">Impor bank chord</button></div><small id="bkmsg" role="status"></small>';
document.getElementById('bak').after(box);
document.getElementById('bkgo').onclick=()=>{const have=new Set(songs.map(s=>s.t.toLowerCase()));let n=0;
bank.forEach((s,i)=>{if(have.has(s.t.toLowerCase()))return;songs.push(Object.assign({id:Date.now()+i,s:'belajar'},s));n++});
renderSongs();document.getElementById('bkmsg').textContent=n?n+' lagu ditambahkan ke Perpustakaan.':'Semua sudah ada di Perpustakaan.'};
})();
