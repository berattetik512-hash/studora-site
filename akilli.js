/* Studora: ana ekrandaki "Bugün senin için" kartına ek akıllı öneriler.
   plus.js'teki tips() bu dizideki işlevleri çağırır; her biri {ic,c,w,t,s,go} döner (w: öncelik, büyük olan üstte).
   Bilgisayarda (window.KIS) metinler kısadır ve a düğme yazısı vardır: K(telefondaki hâli, bilgisayarda değişenler). */
(()=>{
const X=window.fyExtra=window.fyExtra||[];
const K=(o,n)=>window.KIS?{...o,...n}:o;
const dAgo=d=>Math.round((new Date(today()+'T12:00')-new Date(d+'T12:00'))/864e5);
const todayMin=()=>((S.days||{})[today()]||0)+(window.runLiveMin?runLiveMin():0);

/* 1) Pekiştir: zamanı gelen kartlar */
X.push(()=>{const n=typeof window.flashWrong==='function'?flashWrong():0;if(!n)return null;
  return K({ic:'spark',c:'#7048e8',w:n>=15?7.6:5.6,t:'Kartlık’ta '+n+' kartı tekrar et',s:'Yanlış ve boş bıraktığın kartları bir tur daha çalış; 5 dakika sürer.',go:()=>go('flashcard')},{t:n+' kart seni bekliyor',s:'Kartlık’ta 5 dakika yeter',a:'Kartları aç'})});

/* 2) seri tehlikede: akşam saatleri, bugün hiç çalışılmamış, seri 2+ gün */
X.push(()=>{const hr=new Date().getHours();if(hr<19||todayMin()>0||S.run)return null;let s=0;try{s=streakCalc(S.days,S.fzd,new Date(addD(today(),-1)+'T12:00:00'))}catch(e){return null}
  if(s<2)return null;return K({ic:'clock',c:'#e03131',w:9.5,t:s+' günlük serin tehlikede',s:'Gün bitmeden 25 dakikalık tek bir oturum seriyi korur.',go:()=>go('calisma')},{s:'Bugün 25 dakika seriyi korur',a:'Başla'})});

/* 3) sınava yakınlık */
X.push(()=>{const g=S.goal;if(!g)return null;const d=-dAgo(g);if(d<0||d>120)return null;
  if(S.exam==='genel')return K({ic:'target',c:'#7950f2',w:3,t:d?'Hedefine '+d+' gün kaldı':'Bugün hedef günün',s:'Planını gözden geçir ve sıradaki çalışmanı seç.',go:()=>go('hafta')},{s:'Planını gözden geçir',a:'Programı aç'});
  if(d<=7)return K({ic:'target',c:'#c2255c',w:6.5,t:'Sınava '+(d?d+' gün':'bugün')+' kaldı',s:'Bu hafta yeni konu yerine tekrar ve deneme analizine ağırlık ver; uykunu düzenli tut.',go:()=>go('tekrar')},{t:d?'Sınava '+d+' gün kaldı':'Sınav bugün, başarılar',s:d?'Tekrar yap, uykunu aksatma':'Kimliğini ve giriş belgeni al',a:'Tekrar et'});
  if(d<=30)return K({ic:'target',c:'#c2255c',w:5.5,t:'Sınava '+d+' gün',s:'Son ay: haftada en az 2 deneme ve her denemenin yanlış analizi. Hata defterini Pekiştir’e ekle.',go:()=>go('analiz')},{t:'Sınava '+d+' gün kaldı',s:'Haftada iki deneme ve analiz',a:'Ekle'});
  if(d<=120&&new Date().getDay()===1)return K({ic:'target',c:'#c2255c',w:2.5,t:'Sınava '+d+' gün var',s:'Yeni haftaya plan yaparak başla: her gün hangi ders, kaç soru?',go:null},{s:'Haftanı bugünden planla',a:'Plan yap',go:()=>go('hafta')});
  return null});

/* 4) haftalık özet hedefi */
X.push(()=>{const g=Math.round((S.dg||0)*60*7);if(!g)return null;const dow=(new Date().getDay()+6)%7;let m=0;for(let i=0;i<=dow;i++)m+=(S.days||{})[addD(today(),-i)]||0;
  if(m>=g)return null;const left=g-m,days=7-dow;if(dow<2)return null;
  return K({ic:'chart',c:'#2b8a3e',w:3.2,t:'Haftalık hedefin %'+Math.round(m/g*100),s:'Kalan '+fmtT(left)+' için '+days+' gün var; günde yaklaşık '+fmtT(Math.ceil(left/days))+'.',go:()=>go('calisma')},{s:days>1?'Günde '+fmtT(Math.ceil(left/days))+' yeter':'Bugün '+fmtT(left)+' kaldı',a:'Başla'})});

/* 5) tekrarda "Zordu" dediğin ve henüz yeniden açmadığın konu */
X.push(()=>{const L=(S.rpl||[]).filter(e=>e&&e.d&&dAgo(e.d)<=10);if(!L.length)return null;const last={};L.forEach(e=>{last[e.id]=e});
  const hard=Object.values(last).filter(e=>e.g==='z');if(!hard.length)return null;let n='';try{n=tname(hard[hard.length-1].id)}catch(e){}if(!n||n==='?')return null;
  return K({ic:'bulb',c:'#f08c00',w:4.4,t:n+' zorlamıştı',s:'Son tekrarında zor geçti. Konu özetinden 5 kart çıkar ya da 10 soru çöz.',go:()=>go('flashcard')},{s:'Kart çıkar ya da 10 soru çöz',a:'Kart çıkar'})});

/* kart, Pekiştir'de değişiklik olunca tazelensin */
addEventListener('hashchange',()=>{if(location.hash==='#home'||location.hash===''){try{window.fyRefresh&&fyRefresh()}catch(e){}}});
})();
