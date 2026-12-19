/* YKS konu başına soru dağılımı: son yılların (yaklaşık 2018-2026) ortalaması.
   Diziler app.js'deki D() konu sırasıyla aynı. 0,5 = ara sıra (her yıl değil), 0 = nadir.
   Kullanıcının eklediği ya da adını değiştirdiği konularda gösterilmez. */
window.QD={
 tr:[3,1,1,4,22,1,1,2,1,1,1,0,1,0,1],
 tar:[.5,.5,0,.5,0,.5,0,.5,0,0,.5,0,0,0,0,0,0,0,0,.5,1,1],
 cog:[0,.5,.5,.5,.5,.5,0,0,.5,.5,.5,0,.5,0,0,0,0,0,.5],
 fel:[1,1,.5,.5,.5,.5,.5,.5,.5,0,0,0,0],
 din:[.5,.5,.5,.5,.5,.5,.5,.5,.5,.5],
 mat:[2,1,1,1,1,1,1,1,1,1,1,.5,10,1,.5,1,1,.5,1,1,1],
 geo:[0,.5,1,0,.5,.5,1,1,0,.5,.5,2,1,1,1,0],
 fiz:[.5,.5,.5,.5,1,1,.5,.5,1,.5,.5,1],
 kim:[.5,1,1,.5,.5,.5,1,1,.5,.5],
 biy:[.5,1,1,.5,1,.5,.5,1,.5,0],
 aed:[2,2,2,.5,1,2,2,2,2,.5,2,4,.5,1,.5],
 at1:[.5,.5,1,1,1,.5,1,1,.5,.5,1,.5,.5,.5,.5],
 ac1:[.5,.5,.5,.5,0,.5,.5,.5,.5,.5,1,1],
 at2:[1,.5,.5,.5,1,2,2,1,1,1,.5,.5],
 ac2:[1,1,.5,.5,1,.5,1,1,.5,.5,.5,.5,0,.5,.5,0,.5,.5,0],
 afe:[0,.5,0,.5,0,0,0,0,0,.5,0,.5,.5,.5],
 amn:[.5,1,.5,1],
 aps:[.5,1,1,.5],
 aso:[.5,.5,.5,.5,.5,.5],
 adi:[.5,1,.5,.5,.5,.5,.5,1,.5,.5],
 amt:[.5,0,.5,0,0,.5,.5,.5,.5,0,0,.5,1,0,0,2,2,1,.5,1,1,0,1,1,1,3,2,2,2,4,3],
 age:[0,.5,0,1,.5,.5,.5,0,.5,0,.5,1,1,2,1,1],
 afz:[.5,.5,.5,.5,1,1,.5,1,.5,1,.5,1,1,1,.5,.5,.5,1,.5,1,.5],
 akm:[0,0,.5,.5,0,0,0,0,0,0,1,1,1,1,1,1,1,.5,1,1,2,.5],
 aby:[1,1,.5,.5,.5,1,.5,.5,1,.5,.5,2,2,1,.5],
 ydt:[5,10,10,15,5,5]
};
/* konu adına göre ortalama (yalnız YKS dersleri; ad değiştiyse null) */
window.qdGet=(sub,name)=>{const a=window.QD[sub&&sub.id];if(!a||!/^(TYT|AYT|YDT)$/.test(sub.g))return null;const i=(sub.b||[]).indexOf(name);return i<0||a[i]==null?null:a[i]};
window.qdTxt=v=>v>=1?Math.round(v)+' soru':v>0?'Ara sıra':'Nadir';
/* çubuk sayısı: Nadir 0, Ara sıra 1, 1 soru 2, 2+ soru 3 */
window.qdLvl=v=>{if(!(v>0))return 0;if(v<1)return 1;return Math.round(v)>=2?3:2};
/* konu satırı rozeti: küçük üç çubuklu gösterge + metin */
/* rozet: dokununca ortalama soru miktarı kısa bir bildirimle gösterilir */
window.qdInfo=(name,v)=>{const f=String(Math.round(v*10)/10).replace('.',',');
  return v>=1?'Her yıl ortalama '+f+' soru':v>0?'Ortalama '+f+' soru · 2 yılda bir 1 soru':'Son yıllarda neredeyse hiç sorulmadı'};
window.qdEl=(v,name)=>{const l=qdLvl(v),e=document.createElement('button');e.type='button';e.className='kt-q l'+l+(v>=6?' hot':'');
  e.setAttribute('aria-label',qdInfo(name||'Bu konu',v));
  e.addEventListener('click',ev=>{ev.stopPropagation();if(typeof toast==='function')toast(qdInfo(name||'Bu konu',v))});
  const m=document.createElement('i');m.className='kt-qm';m.setAttribute('aria-hidden','true');for(let k=1;k<=3;k++){const b=document.createElement('b');if(k<=l)b.className='on';m.append(b)}
  const t=document.createElement('span');t.textContent=qdTxt(v);e.append(m,t);return e};
