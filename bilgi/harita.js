/* Studora · Bilgi haritası. Tek tuval; yalnızca bir şey değişince çizer, dururken işlemci kullanmaz. */
window.BilgiHarita=(R0,sayfa)=>{
const V=window.BILGI_VERI,$=s=>R0.querySelector(s),kok=$('#bilgi'),tuval=$('#tv'),x=tuval.getContext('2d'),pan=$('#pan');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const AZ=matchMedia('(prefers-reduced-motion:reduce)'),sure=t=>AZ.matches?1:t;
const I={bol:'<path d="M9 4 3 6.5v13L9 17l6 3 6-2.5V4.5L15 7z"/><path d="M9 4v13M15 7v13"/>',ikl:'<circle cx="8.5" cy="8.5" r="3.5"/><path d="M8.5 1.800v1M1.800 8.5h1M3.800 3.800l.7.7M13.200 3.800l-.7.7"/><path d="M9.5 20h8a3.700 3.700 0 0 0 .5-7.400 5 5 0 0 0-9.5 1.200A3.200 3.200 0 0 0 9.5 20z"/>',dag:'<path d="m2 19 7-12 4.5 7.5L16 11l6 8z"/><path d="m7 10.5 2 1.5 2-1.5"/>',ova:'<path d="M3 9h5l2-3h5l2 3h4M3 14c3-2 6-2 9 0s6 2 9 0M3 19c3-2 6-2 9 0s6 2 9 0"/>',aka:'<path d="M8 3c-4 4 5 6 1 10s1 5-1 8M16 3c-4 4 5 6 1 10s1 5-1 8"/>',gol:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',mad:'<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 9l3 11 3-11"/>',ene:'<path d="M13 2 5 13.5h6L10 22l9-12h-6.5z"/>',tar:'<path d="M12 21V9M12 13c-5 0-7-2.5-7-7 4.5 0 7 2.5 7 7zM12 10c0-4 2-6 6.5-6 0 4-2 6-6.5 6z"/>',fay:'<path d="M3 12h4l2-7 4 14 2.5-9 1.5 2h4"/>'};
const ikon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const R={mar:'#5b8fc4',ege:'#38a3a0',akd:'#d98a3a',ica:'#c9a23a',kar:'#4a9d68',dog:'#a9789c',gdo:'#cf6a55'},IR={kdz:'#4a9d68',akz:'#d98a3a',mrm:'#5b8fc4',ksl:'#c9a23a',srt:'#7d9ccf'};
const kume=(f,c)=>V.il.flatMap((q,i)=>q[f]===c?[i]:[]);
const alan=(g,a,c,i,n)=>({g,a,c,i,n,alan:1});
const KT={
bol:{ad:'Bölgeler',m:'Bir ile dokun, o ilde ne var gör. Renkler il sınırlarına göre yaklaşıktır.',o:[
 ['mar',"Nüfus yoğunluğunda ve sanayide ilk sıradadır. Ortalama yükseltisi en az bölgedir."],['ege',"Dağlar kıyıya dik uzanır. Bu yüzden deniz etkisi içeri girer, kıyı çok girintilidir."],['akd',"Toroslar kıyıya paraleldir. Karstik şekiller, turunçgil ve seracılık öne çıkar."],['ica',"Karasal iklim ve bozkır görülür. Tahıl ve şeker pancarı yetişir, kapalı havzalar yaygındır."],['kar',"Dağlar kıyıya paralel uzanır. Yağış fazla, heyelan sıktır. Kırsal yerleşme dağınıktır."],['dog',"Ortalama yükseltisi en fazla bölgedir. Büyükbaş hayvancılık önemlidir, nüfus yoğunluğu azdır."],['gdo',"Yaz sıcaklığı ve buharlaşma en fazladır. GAP, petrol ve kırmızı mercimekle öne çıkar."]].map(([k,n])=>alan(k,V.B[k],R[k],kume(1,k),n))},
ikl:{ad:'İklim',m:'İller tek iklime konduğu için sınırlar yaklaşıktır. Geçişler gerçekte yavaş yavaş olur.',o:[
 ['kdz','Karadeniz iklimi','Her mevsim yağışlıdır, en çok yağış sonbaharda düşer. Yıllık sıcaklık farkı azdır, doğal bitki örtüsü ormandır.'],['akz','Akdeniz iklimi','Yazlar sıcak ve kurak, kışlar ılık ve yağışlıdır. Bitki örtüsü makidir, yağış cephesel oluşur.'],['mrm','Marmara (geçiş) iklimi','Akdeniz, Karadeniz ve karasal iklim arasında geçiş özelliği taşır.'],['ksl','Karasal iklim','Yazlar sıcak ve kurak, kışlar soğuktur. İç Anadolu’da en çok yağış ilkbaharda düşer (kırkikindi). Bitki örtüsü bozkırdır.'],['srt','Sert karasal (Erzurum-Kars)','Kışlar çok soğuk ve uzundur. En çok yağış yazın düşer, bu yüzden çayırlar gürdür.']].map(([k,a,n])=>alan(k,a,IR[k],kume(2,k),n))},
dag:{ad:'Dağlar',m:"Kıvrım dağları kuzeyde ve güneyde kıyıya paralel, Ege'nin kırık dağları kıyıya diktir."},
ova:{ad:'Ova ve plato',m:'Delta ovaları kıyıda, karstik ovalar Batı Toroslar’da toplanır.'},
aka:{ad:'Akarsular',m:'Renkler döküldüğü denizi gösterir. Akarsularımızın çoğunun rejimi düzensizdir.'},
gol:{ad:'Göller',m:'Renkler oluşumu gösterir. Göller en çok Göller Yöresi, Güney Marmara ve Van çevresindedir.'},
mad:{ad:'Madenler',m:'Bir maden seç, çıkarıldığı yerler haritada kalsın.'},
ene:{ad:'Enerji',m:'Santraller enerji kaynağının yakınına kurulur.'},
tar:{ad:'Tarım',m:'Bir ürün seç, öne çıkan iller renklensin.',o:Object.entries(V.U).map(([k,u])=>alan(k,u[0],u[1],u[2],u[3]))},
fay:{ad:'Fay hatları',m:'Türkiye’deki depremler tektonik kökenlidir.'}};
for(const k in V.K){const g=V.G[k];KT[k].o=V.K[k].map(o=>({...o,c:g[o.g][1]}))}
for(const k in KT)for(const o of KT[k].o){o.k=k;if(o.l){o.y=o.l.map(l=>{const p=new Path2D();let u=0;p.moveTo(l[0],l[1]);for(let i=2;i<l.length;i+=2){p.lineTo(l[i],l[i+1]);u+=Math.hypot(l[i]-l[i-2],l[i+1]-l[i-1])}return[p,u]});
 const b=o.l.reduce((a,c)=>c.length>a.length?c:a),m=(b.length>>2)*2;o.e=[b[m],b[m+1]]}else if(o.p)o.e=o.p;else if(o.i.length)o.e=[0,1].map(j=>o.i.reduce((t,i)=>t+V.il[i][3][j],0)/o.i.length)}
const yol=s=>{const p=new Path2D();p.addPath(new Path2D(s),new DOMMatrix([.1,0,0,.1,0,0]));return p},iller=V.il.map(q=>yol(q[4])),sinir=yol(V.il.map(q=>q[4]).join('')),dis=yol(V.dis),kom=yol(V.kom),su=yol(V.su);
const kol=new Path2D();V.kol.forEach(l=>{kol.moveTo(l[0],l[1]);for(let i=2;i<l.length;i+=2)kol.lineTo(l[i],l[i+1])});
const hx=document.createElement('canvas').getContext('2d');

/* ---- renkler ---- */
const T={light:{deniz:'#cfdde6',halka:'#ffffff',kom:'#e3e6e8',kara:'#f1f1ef',yan:'#a9adb2',golge:'rgba(35,50,62,.16)',cz:'rgba(50,56,64,.3)',su:'#8dbbdc',yazi:'#1a1e24',hale:'rgba(255,255,255,.92)',notr:'#5f666f',kar:.5,gu:.9},
dark:{deniz:'#0f1922',halka:'#4f7f9f',kom:'#28313a',kara:'#f0f1f2',yan:'#9299a1',golge:'rgba(0,0,0,.5)',cz:'rgba(40,48,58,.34)',su:'#6fb1dd',yazi:'#161b21',hale:'rgba(255,255,255,.94)',notr:'#4d555f',kar:.5,gu:.7}};
let C=T.light;const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),kar=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),rgb=a=>`rgb(${a.map(Math.round)})`;

/* ---- durum ---- */
let w=0,h=0,d=1,k0=1,cam={x:490,y:270,k:1},kt='bol',eski=null,sec=null,suz=null,test=null,urun=null;
let gz=1,giris=0,renk=V.il.map(()=>hex(C.kara)),bas0=renk,hedef=renk,kalk=0,ilSec=-1,istek=0,ucus=null,akis=null,gecT=0,girT=0,kalkT=0,kf=null,kabart=[];
const kup=t=>1-(1-t)**3,yum=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
const ciz=()=>{if(!istek)istek=requestAnimationFrame(kare)};
const D={x0:0,x1:930,y0:30,y1:440};
{const b=V.il.map(q=>q[3]);D.x0=Math.min(...b.map(p=>p[0]))-32;D.x1=Math.max(...b.map(p=>p[0]))+26;D.y0=Math.min(...b.map(p=>p[1]))-26;D.y1=Math.max(...b.map(p=>p[1]))+34}
const evi=()=>({x:(D.x0+D.x1)/2,y:(D.y0+D.y1)/2-(test?Math.min(44,Math.max(0,(h-(D.y1-D.y0)*k0)/2))/k0:0),k:k0});
function boy(){const r=tuval.getBoundingClientRect();if(!r.width)return;const ev=cam.k<=k0*1.02;w=r.width;h=r.height;d=Math.min(devicePixelRatio||1,2);tuval.width=w*d;tuval.height=h*d;const e=k0;k0=Math.min(w/(D.x1-D.x0+14),h/(D.y1-D.y0+24));cam=ev?evi():{...cam,k:cam.k*k0/e};ciz()}
function sinirla(){cam.k=Math.max(k0,Math.min(k0*11,cam.k));const px=Math.max(0,(D.x1-D.x0)/2-w/cam.k/2+30),py=Math.max(0,(D.y1-D.y0)/2-h/cam.k/2+30),e=evi();cam.x=Math.max(e.x-px,Math.min(e.x+px,cam.x));cam.y=Math.max(e.y-py,Math.min(e.y+py,cam.y))}
const ek=(X,Y)=>[(X-cam.x)*cam.k+w/2,(Y-cam.y)*cam.k+h/2],dn=(X,Y)=>[(X-w/2)/cam.k+cam.x,(Y-h/2)/cam.k+cam.y];
function uc(b,t=760){akis=null;const a={...cam};const s={...cam};cam=b;sinirla();b={...cam};cam=s;ucus={a,b,t0:0,t:sure(t)};ciz()}
function sigdir(o){let q=[];if(o.alan)q=o.i.map(i=>V.il[i][3]);else if(o.l)o.l.forEach(l=>{for(let i=0;i<l.length;i+=2)q.push([l[i],l[i+1]])});else return uc({x:o.p[0],y:o.p[1],k:Math.max(cam.k,k0*2.6)});
 const X=q.map(p=>p[0]),Y=q.map(p=>p[1]),a=Math.min(...X),b=Math.max(...X),c=Math.min(...Y),e=Math.max(...Y);uc({x:(a+b)/2,y:(c+e)/2,k:Math.min(w/(b-a+110),h/(e-c+100),k0*3.2)})}
function kabartma(){if(!kf)return;const W=kf.naturalWidth,H=kf.naturalHeight,yap=(yol,g)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(kf,0,0);const im=q.getImageData(0,0,W,H),a=im.data;for(let i=0;i<a.length;i+=4){const v=a[i]-128,b=v>0;a[i]=b?255:40;a[i+1]=b?255:48;a[i+2]=b?255:58;a[i+3]=Math.min(255,Math.abs(v)*2*g)}q.putImageData(im,0,0);q.globalCompositeOperation='destination-in';q.scale(W/V.W,H/V.H);q.fill(yol);return c};kabart=[yap(dis,C.kar),yap(kom,C.kar*(C===T.dark?.22:.5))];ciz()}

/* il renkleri: katman değişince hepsi aynı saatle eskiden yeniye geçer */
function renkle(){const b=hex(C.kara),h2=V.il.map(()=>b),koy=(i,c,t)=>h2[i]=kar(b,hex(c),t);
 if(!test){if(kt==='bol'||kt==='ikl')KT[kt].o.forEach(o=>o.i.forEach(i=>koy(i,o.c,(suz&&suz!==o.g||sec&&sec.alan&&sec!==o)?.1:.58)));
 if(kt==='tar'&&urun)urun.i.forEach(i=>koy(i,urun.c,.74))}
 else if(test.cev){const t=test.s[test.n],alanlar=t.h[0].alan?t.h.flatMap(o=>o.i):t.il!=null?[t.il]:[];alanlar.forEach(i=>koy(i,'#2fa372',.7));if(!test.cev.d&&test.cev.il!=null)koy(test.cev.il,'#d9534f',.7)}
 bas0=renk;hedef=h2;gz=0;gecT=0;ciz()}

/* ---- çizim ---- */
const sonuk=o=>(suz&&o.g!==suz)||(sec&&!sec.alan&&sec!==o&&sec.k===o.k);
function cizgi(o,a,p,t){const c=test?tc(o):o.c,s=sec===o,fay=o.k==='fay';if(o.k==='dag')return dagSira(o,a,c,s);
 x.lineCap=x.lineJoin='round';const g=(s?4.6:fay?3.2:2.6)*Math.min(1.7,Math.pow(cam.k/k0,.3)*(k0>.9?1.1:.9))/cam.k;
 if(fay&&(s||!sec)&&o.g==='ana'){x.globalAlpha=a*.2;x.strokeStyle=c;x.lineWidth=g*3.6;for(const[y,u]of o.y){x.setLineDash([u*p,u*2]);x.stroke(y)}}
 if(s&&fay&&!AZ.matches)for(let i=0;i<2;i++){const f=(t/1700+i/2)%1;x.setLineDash([]);x.globalAlpha=a*(1-f)*.34;x.strokeStyle=c;x.lineWidth=g+f*46/cam.k;for(const[y]of o.y)x.stroke(y)}
 x.globalAlpha=a;for(const[y,u]of o.y){x.setLineDash(p<1?[u*p,u*2]:[]);x.strokeStyle=C.hale;x.lineWidth=g+2.4/cam.k;x.globalAlpha=a*.6;x.stroke(y);x.globalAlpha=a;x.strokeStyle=c;x.lineWidth=g;x.stroke(y)}
 if(s&&o.k==='aka'&&!AZ.matches){x.setLineDash([9/cam.k,17/cam.k]);x.lineDashOffset=-(t/34%26)/cam.k;x.strokeStyle='#fff';x.globalAlpha=a*.85;x.lineWidth=g*.42;for(const[y]of o.y)x.stroke(y);x.lineDashOffset=0}
 x.setLineDash([])}
function ucgen(X,Y,r,c){x.beginPath();x.moveTo(X,Y-r);x.lineTo(X+r*.98,Y+r*.72);x.lineTo(X-r*.98,Y+r*.72);x.closePath();x.lineWidth=2;x.strokeStyle=C.hale;x.stroke();x.fillStyle=c;x.fill();x.beginPath();x.moveTo(X,Y-r);x.lineTo(X+r*.98,Y+r*.72);x.lineTo(X+r*.12,Y+r*.72);x.lineTo(X-r*.1,Y-r*.1);x.closePath();x.fillStyle='rgba(20,10,50,.24)';x.fill();x.beginPath();x.moveTo(X,Y-r);x.lineTo(X+r*.36,Y-r*.36);x.lineTo(X+.02*r,Y-r*.2);x.lineTo(X-r*.36,Y-r*.36);x.closePath();x.fillStyle='rgba(255,255,255,.88)';x.fill()}
function dagSira(o,a,c,s){x.save();x.setTransform(d,0,0,d,0,0);x.globalAlpha=a;const l=o.l[0],r=(s?7.5:5.6)*Math.min(1.7,Math.pow(cam.k/k0,.36));let kal=0;for(let i=2;i<l.length;i+=2){const A=ek(l[i-2],l[i-1]),B=ek(l[i],l[i+1]),u=Math.hypot(B[0]-A[0],B[1]-A[1]);while(kal<=u){const f=kal/u;ucgen(A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f,r,c);kal+=r*1.75}kal-=u}x.restore()}
const tc=o=>{if(!test)return o.c;const q=test.cev;if(!q)return C.notr;if(test.s[test.n].h.includes(o))return'#2fa372';return q.o===o?'#d9534f':C.notr};
function isaret(o,a,t){const[X,Y]=ek(...o.p);if(X<-30||Y<-30||X>w+30||Y>h+30)return;const s=sec===o||test&&test.cev&&(test.cev.o===o||test.s[test.n].h.includes(o)),c=tc(o),b=Math.min(1.5,Math.pow(cam.k/k0,.3));
 x.globalAlpha=a;if(sec===o&&!AZ.matches){const f=t/1700%1;x.globalAlpha=a*(1-f)*.5;x.strokeStyle=c;x.lineWidth=2.5;x.beginPath();x.arc(X,Y,8+f*26,0,7);x.stroke();x.globalAlpha=a}
 const r=(s?8.5:5.6)*b;if(o.k==='dag')return ucgen(X,Y,r*1.35,c);
 x.beginPath();if(o.k==='mad')for(let i=0;i<6;i++){const q=Math.PI/3*i+.52;x.lineTo(X+Math.cos(q)*r*1.12,Y+Math.sin(q)*r*1.12)}else if(o.k==='ene'){x.moveTo(X,Y-r*1.25);x.lineTo(X+r*1.25,Y);x.lineTo(X,Y+r*1.25);x.lineTo(X-r*1.25,Y)}else if(o.k==='ova'&&o.g==='pla'){const q=r*.95;x.rect(X-q,Y-q,q*2,q*2)}else x.arc(X,Y,r,0,7);
 x.closePath();x.lineJoin='round';x.lineWidth=3.4;x.strokeStyle=C.hale;x.stroke();x.fillStyle=c;x.fill()}
const olc=new Map(),gen=(s,f)=>{const q=f+s;let v=olc.get(q);if(v==null){x.font=f;v=x.measureText(s).width;olc.set(q,v)}return v};
function yazilar(a){const kutu=[],carp=b=>kutu.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1]);x.textBaseline='middle';x.textAlign='center';x.lineJoin='round';x.globalAlpha=a;const yaz=(s,X,Y,f,zor,yer)=>{const g=gen(s,f)/2,yr=yer||[[0,0]];for(const[dx,dy]of yr){const cx=X+dx*(g+11),cy=Y+dy*15,b=[cx-g-3,cy-8,cx+g+3,cy+8];if(b[0]<2||b[2]>w-2||b[1]<2||b[3]>h-2)continue;if(carp(b)&&!zor)continue;kutu.push(b);x.font=f;x.strokeStyle=C.hale;x.lineWidth=3.6;x.strokeText(s,cx,cy);x.fillStyle=C.yazi;x.fillText(s,cx,cy);return 1}};
 const F='600 12.5px "Instrument Sans Variable",system-ui',FB='700 14.5px "Instrument Sans Variable",system-ui',Y=[[0,-1],[0,1],[1,0],[-1,0],[0,-1.6],[0,1.6],[.8,-1],[-.8,-1],[.8,1],[-.8,1]],z=cam.k/k0,l=KT[kt].o;
 if(!l[0].alan&&!test)for(const o of l)if(o.p&&!sonuk(o)){const[X,Y]=ek(...o.p);kutu.push([X-6,Y-6,X+6,Y+6])}else if(o.k==='dag'&&!sonuk(o)){const c=o.l[0];for(let i=2;i<c.length;i+=2)for(let j=0;j<=4;j++){const[X,Y]=ek(c[i-2]+(c[i]-c[i-2])*j/4,c[i-1]+(c[i+1]-c[i-1])*j/4);kutu.push([X-4,Y-5,X+4,Y+4])}}
 if(ilSec>=0){const q=V.il[ilSec],[X,YY]=ek(...q[3]);yaz(q[0],X,YY-7*kalk,FB,1)}
 if(test){const q=test.cev;if(q){const t=test.s[test.n];if(t.il!=null)yaz(V.il[t.il][0],...ek(...V.il[t.il][3]),FB,1);if(q.il!=null&&!q.d)yaz(V.il[q.il][0],...ek(...V.il[q.il][3]),FB,1);[...(t.h[0].alan?[]:t.h),q.o].forEach((o,i)=>o&&!o.alan&&yaz(o.a,...ek(...o.e),FB,!i||o===q.o,Y))}return}
 if(sec&&!sec.alan)yaz(sec.k==='mad'?ma(sec):sec.a,...ek(...sec.e),FB,1,Y);
 if((kt==='bol')&&z<1.7&&ilSec<0)l.forEach(o=>yaz(o.a,...ek(...o.e),FB,0));
 if(l[0]&&!l[0].alan){for(const o of l){if(o===sec||sonuk(o))continue;const uz=w>800||o.k==='fay'?1:o.l?(o.l[0].length>20?1:1.25):o.k==='mad'?1:1.4;if(z>=uz||suz)yaz(o.k==='mad'&&z<1.8&&!suz?V.G.mad[o.g][0]:o.k==='mad'?ma(o):o.a,...ek(...o.e),F,0,Y)}}
 if(z>1.5||l[0].alan&&w>800&&kt!=='bol'||kt==='tar'&&z>=1)V.il.forEach((q,i)=>{if(i===ilSec)return;if(kt==='tar'&&z<1.6&&!(urun&&urun.i.includes(i)))return;if(!l[0].alan&&z<2.6)return;yaz(q[0],...ek(...q[3]),kt==='tar'&&urun&&urun.i.includes(i)?'700 12.5px "Instrument Sans Variable",system-ui':F,0)})}
const ma=o=>V.G.mad[o.g][0]+(V.G.mad[o.g][0]===o.a?'':' · '+o.a);
function kare(t){istek=0;let surer=false;
 const ilerle=(t0,u)=>Math.min(1,(t-t0)/u);
 if(!girT)girT=t;giris=kup(ilerle(girT,sure(1100)));if(giris<1)surer=true;
 if(gz<1){if(!gecT)gecT=t;const p=ilerle(gecT,sure(720));gz=p;const e=yum(p);renk=hedef.map((c,i)=>kar(bas0[i],c,e));if(p<1)surer=true;else eski=null}
 if(ucus){if(!ucus.t0)ucus.t0=t;const p=ilerle(ucus.t0,ucus.t),e=yum(p),{a,b}=ucus;const lk=Math.exp(Math.log(a.k)+(Math.log(b.k)-Math.log(a.k))*e),f=Math.abs(a.k-b.k)<1e-3?e:(1/a.k-1/lk)/(1/a.k-1/b.k);cam={x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,k:lk};if(p>=1){cam={...b};ucus=null}else surer=true}
 if(akis){cam.x-=akis.x/cam.k;cam.y-=akis.y/cam.k;akis.x*=.93;akis.y*=.93;sinirla();if(Math.hypot(akis.x,akis.y)<.2)akis=null;else surer=true}
 if(ilSec>=0&&kalk<1){if(!kalkT)kalkT=t;kalk=kup(ilerle(kalkT,sure(420)));if(kalk<1)surer=true}
 const K=cam.k*(.94+.06*giris),ox=w/2-cam.x*K,oy=h/2-cam.y*K,dunya=(dy=0)=>x.setTransform(d*K,0,0,d*K,d*ox,d*(oy+dy));
 x.setTransform(d,0,0,d,0,0);x.globalAlpha=1;x.fillStyle=C.deniz;x.fillRect(0,0,w,h);dunya();x.lineJoin='round';x.strokeStyle=C.halka;
 for(const[g,a]of[[40,.16],[24,.2],[11,.26]]){x.globalAlpha=a*giris*C.gu;x.lineWidth=g*giris;x.stroke(dis)}
 x.globalAlpha=1;x.fillStyle=C.kom;x.fill(kom);if(kabart[1])x.drawImage(kabart[1],0,0,V.W,V.H);
 const kn=(a,b,c,e,X,Y,G,H)=>{const g=x.createLinearGradient(a,b,c,e);g.addColorStop(0,C.deniz);g.addColorStop(1,C.deniz+'00');x.fillStyle=g;x.fillRect(X,Y,G,H)};kn(0,0,0,46,-2,-2,V.W+4,48);kn(0,V.H,0,V.H-46,-2,V.H-46,V.W+4,48);kn(0,0,40,0,-2,-2,42,V.H+4);kn(V.W,0,V.W-40,0,V.W-40,-2,42,V.H+4);
 const yk=Math.min(12,2.6+K*4.6)*giris;x.fillStyle=C.golge;dunya(yk*1.9);x.fill(dis);x.fillStyle=C.yan;for(let i=yk;i>0;i-=1.5){dunya(i);x.fill(dis)}
 dunya();x.fillStyle=C.kara;x.fill(dis);const duz=rgb(hex(C.kara));renk.forEach((c,i)=>{const s=rgb(c);if(s!==duz){x.fillStyle=s;x.fill(iller[i])}});
 if(kabart[0]){x.globalAlpha=giris;x.drawImage(kabart[0],0,0,V.W,V.H);x.globalAlpha=1}
 x.strokeStyle=C.cz;x.lineWidth=.9/K;x.stroke(sinir);x.fillStyle=C.su;x.fill(su);
 const e=yum(gz);const susl=[kt,gz<1&&eski].map((q,i)=>q==='aka'||q==='gol'||q==='ova'?(i?1-e:e):0).reduce((a,b)=>Math.max(a,b));if(susl){x.globalAlpha=susl*.8;x.strokeStyle=C.su;x.lineWidth=1.3/K;x.stroke(kol);if(kt!=='aka')V.K.aka&&KT.aka.o.forEach(o=>o.y.forEach(([y])=>x.stroke(y)))}
 if(ilSec>=0){const q=Math.min(9,2.5+K*4)*kalk;x.fillStyle=C.golge;dunya(3);x.globalAlpha=kalk;x.fill(iller[ilSec]);x.globalAlpha=1;const c=renk[ilSec];x.fillStyle=rgb(kar(c,[14,18,24],.45));for(let i=0;i<q;i+=1.5){dunya(-i);x.fill(iller[ilSec])}dunya(-q);x.fillStyle=rgb(c);x.fill(iller[ilSec]);if(kabart[0]){x.save();x.clip(iller[ilSec]);x.drawImage(kabart[0],0,0,V.W,V.H);x.restore()}x.strokeStyle=C.yazi;x.lineWidth=1.8/K;x.stroke(iller[ilSec])}
 const kat=(q,a,p)=>{if(a<=.01||KT[q].o[0].alan)return;const l=KT[q].o;dunya();for(const o of l)if(o.l&&o!==sec){dunya();cizgi(o,a*(sonuk(o)?.16:1),p,t)}if(sec&&sec.l&&sec.k===q){dunya();cizgi(sec,a,p,t)}x.setTransform(d,0,0,d,0,0);for(const o of l)if(o.p&&o!==sec)isaret(o,a*(sonuk(o)?.16:1),t);if(sec&&sec.p&&sec.k===q)isaret(sec,a,t)};
 if(eski&&gz<1)kat(eski,(1-e)*giris,1);kat(kt,(eski?e:1)*giris,eski?e:1);
 x.setTransform(d,0,0,d,0,0);yazilar(giris*(eski?e:1));x.globalAlpha=1;
 if(sec&&!sec.alan&&!AZ.matches&&!document.hidden&&kok.dataset.s==='harita'&&!sayfa.classList.contains('hide')&&(sec.p||sec.k==='aka'||sec.k==='fay'))surer=true;if(surer)ciz()}

/* ---- dokunma ---- */
const mes=(X,Y,l)=>{let m=1e9;for(let i=2;i<l.length;i+=2){const a=l[i-2],b=l[i-1],c=l[i]-a,e=l[i+1]-b,t=Math.max(0,Math.min(1,((X-a)*c+(Y-b)*e)/(c*c+e*e||1)));m=Math.min(m,Math.hypot(X-a-t*c,Y-b-t*e))}return m};
function bul(X,Y){const[a,b]=dn(X,Y);let en=null,m=24;for(const o of KT[kt].o){if(o.alan||(suz&&o.g!==suz&&!test))continue;const u=o.p?Math.hypot(a-o.p[0],b-o.p[1])*cam.k-5:Math.min(...o.l.map(l=>mes(a,b,l)))*cam.k;if(u<m){m=u;en=o}}return en}
const ilBul=(X,Y)=>{const p=dn(X,Y);return iller.findIndex(y=>hx.isPointInPath(y,...p))};
function dokun(X,Y){if(test)return cevapla(X,Y);const o=bul(X,Y);if(o)return secOge(o);const i=ilBul(X,Y);if(i>=0)secIl(i);else if(sec||ilSec>=0)birak()}
const pt=new Map();let oy=null,cok=false;
tuval.addEventListener('pointerdown',e=>{tuval.setPointerCapture(e.pointerId);const r=tuval.getBoundingClientRect();pt.set(e.pointerId,[e.clientX-r.left,e.clientY-r.top]);ucus=akis=null;if(pt.size===1){oy={x:e.clientX,y:e.clientY,git:0,hx:0,hy:0,t:e.timeStamp};cok=false}else cok=true;tuval.classList.add('tut')});
tuval.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId);if(!o)return;const r=tuval.getBoundingClientRect(),n=[e.clientX-r.left,e.clientY-r.top];
 if(pt.size===1){oy.git=Math.max(oy.git,Math.hypot(e.clientX-oy.x,e.clientY-oy.y));if(oy.git>6||cok){const dx=n[0]-o[0],dy=n[1]-o[1];cam.x-=dx/cam.k;cam.y-=dy/cam.k;oy.hx=oy.hx*.6+dx*.4;oy.hy=oy.hy*.6+dy*.4;oy.t=e.timeStamp;pt.set(e.pointerId,n)}}
 else{const b=[...pt].find(q=>q[0]!==e.pointerId)[1],u0=Math.hypot(o[0]-b[0],o[1]-b[1]),u1=Math.hypot(n[0]-b[0],n[1]-b[1]),q=dn((o[0]+b[0])/2,(o[1]+b[1])/2);cam.k=Math.max(k0,Math.min(k0*11,cam.k*u1/(u0||1)));cam.x=q[0]-((n[0]+b[0])/2-w/2)/cam.k;cam.y=q[1]-((n[1]+b[1])/2-h/2)/cam.k;pt.set(e.pointerId,n)}
 sinirla();ciz()});
const birakP=e=>{const p=pt.get(e.pointerId);if(!p)return;pt.delete(e.pointerId);if(pt.size)return;tuval.classList.remove('tut');if(e.type==='pointerup'&&oy.git<=6&&!cok)dokun(...p);else if(!cok&&e.timeStamp-oy.t<60&&!AZ.matches){akis={x:oy.hx,y:oy.hy};ciz()}};
tuval.addEventListener('pointerup',birakP);tuval.addEventListener('pointercancel',birakP);
tuval.addEventListener('wheel',e=>{e.preventDefault();ucus=akis=null;const r=tuval.getBoundingClientRect(),X=e.clientX-r.left,Y=e.clientY-r.top,q=dn(X,Y);cam.k=Math.max(k0,Math.min(k0*11,cam.k*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016))));cam.x=q[0]-(X-w/2)/cam.k;cam.y=q[1]-(Y-h/2)/cam.k;sinirla();ciz()},{passive:false});
$('.yak').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const z=b.dataset.z;uc(z==='0'?evi():{...cam,k:cam.k*(z==='+'?1.8:1/1.8)},480)});

/* ---- panel ---- */
function koy(html){pan.innerHTML='<div class="pic gir">'+html+'</div>';pan.scrollTop=0}
const no=o=>o.k+':'+KT[o.k].o.indexOf(o),sat=(o,a)=>`<button data-o="${no(o)}" style="--c:${o.c}"><i></i>${esc(a||o.a)}</button>`;
const KAY='<p class="kay">İl sınırları: © OpenStreetMap katkıcıları (ODbL). Akarsu ve göller: Natural Earth. Kabartma: NASA.</p>';
function liste(){const q=KT[kt],a=q.o[0].alan,g=V.G[kt],l=q.o.filter(o=>!suz||o.g===suz);koy(`<div class="pbas"><div><h2>${q.ad}</h2></div><button class="bir" data-test>Kendini dene</button></div><p>${q.m}</p>`+(a?'':`<div class="lej${suz?' tek':''}">${Object.entries(g).map(([i,[n,c]])=>`<button data-g="${i}" aria-pressed="${suz===i}" style="--c:${c}"><i></i>${n}</button>`).join('')}</div>`)+`<div class="lis">${l.map(o=>sat(o,kt==='mad'&&!suz?ma(o):o.a)).join('')}</div>`+KAY)}
const GERI='<button class="ik" data-geri aria-label="Listeye dön"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
const ilad=l=>l.map(i=>V.il[i][0]).join(', ');
function secOge(o,gel){if(test)return;ilSec=-1;kalk=0;const ks=kt!==o.k;if(ks)katman(o.k,1);if(suz&&suz!==o.g)suz=null;sec=o;if(o.k==='tar')urun=o;renkle();if(gel||ks||cam.k>k0*1.05||o.alan)sigdir(o);
 const g=V.G[o.k];koy(`<div class="pbas"><div><h2>${esc(o.a)}</h2><div class="tip" style="--c:${o.c}"><i></i><span>${g?g[o.g][0]+(o.k==='aka'&&o.g!=='haz'?' dökülür':''):KT[o.k].ad}${o.i.length&&!o.alan?' · '+ilad(o.i):''}</span></div></div>${GERI}</div><p class="not">${esc(o.n)}</p>`+(o.alan?`<div class="ilde"><h3>${o.k==='tar'?'Öne çıkan iller':'İller'}</h3><p>${ilad(o.i)}</p></div>`:'')+(g?`<div class="ilde"><h3>Aynı gruptakiler</h3><div class="lis">${KT[o.k].o.filter(q=>q.g===o.g&&q!==o).map(q=>sat(q)).join('')||'<p>Haritada başka örneği yok.</p>'}</div></div>`:''));ciz()}
function secIl(i){sec=null;ilSec=i;if(w<700&&cam.k<k0*2){const[X,Y]=V.il[i][3];uc({x:X,y:Y,k:k0*2.3})}kalk=kalkT=0;renkle();const q=V.il[i],ic=KT.ikl.o.find(o=>o.g===q[2]);
 const b=['dag','ova','aka','gol','mad','ene','fay','tar'].map(k=>[KT[k].ad,KT[k].o.filter(o=>o.i.includes(i))]).filter(z=>z[1].length);
 koy(`<div class="pbas"><div><h2>${q[0]}</h2><div class="tip" style="--c:${R[q[1]]}"><i></i>${V.B[q[1]]} · ${ic.a}</div></div>${GERI}</div>`+b.map(([a,l])=>`<div class="ilde"><h3>${a}</h3><div class="lis">${l.map(o=>sat(o,o.k==='mad'?ma(o):o.a)).join('')}</div></div>`).join('')+(b.length?'':'<p class="not">Bu il için katmanlarda işaretli bir yer yok.</p>'));ciz()}
function birak(){sec=null;ilSec=-1;kalk=0;renkle();liste()}
function katman(k,sessiz){if(kt!==k)eski=kt;kt=k;sec=null;suz=null;ilSec=-1;kalk=0;urun=k==='tar'?KT.tar.o[0]:null;R0.querySelectorAll('.kat button').forEach(b=>{const s=b.dataset.k===k;b.setAttribute('aria-pressed',s);if(s){const c=b.parentNode;c.scrollTo({left:b.offsetLeft-c.offsetLeft-(c.clientWidth-b.offsetWidth)/2,behavior:AZ.matches?'auto':'smooth'})}});renkle();if(!sessiz){liste();uc(evi())}}
const AYT=['tar','mad','ene'],SIRA=['bol','ikl','dag','ova','aka','gol','fay',...AYT];
$('.kat').innerHTML=SIRA.map(k=>[k,KT[k]]).map(([k,q])=>(k==='bol'?'<span>TYT</span>':k==='tar'?'<span>AYT</span>':'')+`<button data-k="${k}" aria-pressed="${k===kt}">${ikon(k)}${q.ad}</button>`).join('');
$('.kat').addEventListener('click',e=>{const b=e.target.closest('button');if(b)katman(b.dataset.k)});
pan.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset;if(s.o){const[k,i]=s.o.split(':');secOge(KT[k].o[i],1)}else if(s.g){suz=suz===s.g?null:s.g;sec=null;renkle();const y=pan.scrollTop;liste();pan.firstChild.classList.remove('gir');pan.scrollTop=y}else if('geri'in s){birak();uc(evi())}else if('test'in s)basla();else if('yan'in s)basla(test.y);else if('ileri'in s)sonraki();else if('atla'in s)atla();else if('bit'in s)bitir()});

/* ---- kendini dene ---- */
const kar2=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const GS={dag:{kiv:'Bir kıvrım dağı göster',kir:'Kırılmayla oluşmuş bir dağ göster',vol:'Volkanik bir dağ göster'},ova:{del:'Bir delta ovası göster',krs:'Karstik bir ova göster',pla:'Bir plato göster'},aka:{kdz:"Karadeniz'e dökülen bir akarsu göster",ege:"Ege'ye dökülen bir akarsu göster",akd:"Akdeniz'e dökülen bir akarsu göster",bas:"Basra Körfezi'ne ulaşan bir akarsu göster",haz:"Hazar'a ulaşan bir akarsu göster"},gol:{tek:'Tektonik bir göl göster',krs:'Karstik bir göl göster',vse:'Volkanik set gölü göster',hey:'Heyelan set gölü göster',alu:'Alüvyal set gölü göster',kiy:'Kıyı set gölü göster'},ene:{ter:'Bir termik santral göster',hid:'Bir hidroelektrik santral göster',jeo:'Bir jeotermal santral göster',ruz:'Rüzgâr santraliyle bilinen bir yer göster'},fay:{gra:'Bir graben göster',dus:'Deprem riski düşük bir yer göster'}};
function sorular(){const l=KT[kt].o;if(kt==='bol')return kar2(V.il.map((q,i)=>i)).slice(0,10).map(i=>({s:V.il[i][0]+' nerede?',il:i,h:[l.find(o=>o.i.includes(i))],n:V.B[V.il[i][1]]+' Bölgesi’nde.'}));
 if(kt==='ikl')return kar2(l).map(o=>({s:o.a+' görülen bir il göster',h:[o],n:o.n}));if(kt==='tar')return kar2(l).slice(0,10).map(o=>({s:o.a+' üretiminde öne çıkan bir il göster',h:[o],n:o.n}));
 if(kt==='mad')return kar2(Object.keys(V.G.mad)).slice(0,10).map(g=>{const h=l.filter(o=>o.g===g);return{s:V.G.mad[g][0]+' nerede çıkarılır?',h,n:h.map(o=>o.a).join(', ')}});
 const a=kar2(l).slice(0,8).map(o=>({s:o.a+' nerede?',h:[o],n:o.n})),g=kar2(Object.entries(GS[kt])).slice(0,10-a.length).map(([g,s])=>{const h=l.filter(o=>o.g===g);return{s,h,n:h.slice(0,6).map(o=>o.a).join(', ')}});return kar2([...a,...g])}
function basla(s){test={s:Array.isArray(s)?kar2(s):sorular(),n:0,c:[],y:[],cev:null};sec=null;suz=null;ilSec=-1;kalk=0;kok.classList.add('test');renkle();uc(evi());sor()}
function sor(){const q=test.s[test.n];test.cev=null;$('#sr').hidden=false;$('#sr').innerHTML=`<div class="iler">${test.s.map((_,i)=>`<i class="${i<test.c.length?(test.c[i]?'d':'y'):i===test.n?'s':''}"></i>`).join('')}</div><b>${esc(q.s)}</b><small>${KT[kt].o[0].alan?'Haritada bir ile dokun':'Haritada bir işarete dokun'}</small>`;
 koy(`<div class="pbas"><div><h2>Soru ${test.n+1} / ${test.s.length}</h2><p>Zorlanırsan haritayı yakınlaştır.</p></div></div><div class="dug"><button class="iki" data-atla>Bilmiyorum</button><button class="iki" data-bit>Testi bitir</button></div>`);ciz()}
function cevapla(X,Y){if(test.cev)return;const q=test.s[test.n];if(KT[kt].o[0].alan){const i=ilBul(X,Y);if(i<0)return;const dg=q.il!=null?i===q.il:q.h[0].i.includes(i);sonuc({il:i,d:dg})}else{const o=bul(X,Y);if(o)sonuc({o,d:q.h.includes(o)})}}
const atla=()=>{if(!test.cev)sonuc({d:false,bos:1})};
function sonuc(c){test.cev=c;test.c.push(c.d);const q=test.s[test.n];if(!c.d)test.y.push(q);renkle();const el=$('#sr').querySelectorAll('.iler i')[test.n];el.className=c.d?'d':'y';$('#sr small').textContent=c.d?'Doğru':c.bos?'Yeşil olan doğru yer':'Yanlış, yeşil olan doğru yer';
 if(!c.d){const p=q.il!=null?V.il[q.il][3]:q.h[0].alan?null:q.h[0].e;if(p){const e=ek(...p);if(e[0]<30||e[0]>w-30||e[1]<90||e[1]>h-30)uc(evi())}else uc(evi())}
 koy(`<div class="pbas"><div><h2 class="${c.d?'dogru':'yanlis'}">${c.d?'Doğru':c.bos?'Cevap haritada':'Bu '+esc(c.o?c.o.a:V.il[c.il][0])}</h2></div><button class="bir" data-ileri>${test.n+1<test.s.length?'Sıradaki':'Sonucu gör'}</button></div><p class="not">${esc(q.n)}</p>`)}
function sonraki(){if(++test.n<test.s.length){renkle();return sor()}const t=test,d2=t.c.filter(Boolean).length,n=t.c.length;$('#sr').hidden=true;kok.classList.remove('test');test=null;renkle();uc(evi());
 koy(`<div class="son"><div class="hal"><svg viewBox="0 0 92 92" aria-hidden="true"><circle class="z" cx="46" cy="46" r="38"/><circle class="o" cx="46" cy="46" r="38" stroke-dashoffset="${239*(1-d2/n)}"/></svg><b>${d2}/${n}</b></div><div><h2>${d2===n?'Hepsi doğru':d2>=n*.7?'İyi gidiyorsun':'Biraz daha tekrar'}</h2><p>${KT[kt].ad} testi bitti.</p></div></div><div class="dug">${t.y.length?'<button class="bir" data-tekrar>Yanlışları tekrar çöz</button>':''}<button class="iki" data-test>Yeni test</button><button class="iki" data-geri>Haritaya dön</button></div>`+(t.y.length?`<div class="ilde"><h3>Tekrar etmen gerekenler</h3>${t.y.map(q=>`<p class="not">${esc(q.s)}<br><span class="kay">${esc(q.n)}</span></p>`).join('')}</div>`:''));const b=pan.querySelector('[data-tekrar]');if(b)b.onclick=e=>{e.stopPropagation();basla(t.y)}}
function bitir(){test=null;$('#sr').hidden=true;kok.classList.remove('test');birak();uc(evi())}

/* ---- dış arayüz ---- */
function tema(){C=T[document.documentElement.dataset.theme==='dark'?'dark':'light'];renkle();renk=hedef;gz=1;eski=null;kabartma()}
new ResizeObserver(boy).observe(tuval);document.addEventListener('visibilitychange',ciz);
const im=new Image();im.onload=()=>{kf=im;kabartma()};im.src='bilgi/kabartma.webp?v=1';
document.fonts&&document.fonts.ready.then(()=>{olc.clear();ciz()});
const arayuz={tema,ciz,katman,_:()=>({cam,k0,kt,sec,test,ek,V,KT,istek})};new MutationObserver(tema).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
/* parmak haritadayken sayfanın kendi kaydırma hareketleri karışmasın */
for(const q of['touchstart','touchmove'])tuval.addEventListener(q,e=>e.stopPropagation(),{passive:true});
tema();liste();boy();return arayuz;
};
