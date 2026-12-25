// Orthographic vector globe. Keep labels and the aircraft independent of terrain resolution.
(()=>{
'use strict';
const {airports:A,countries}=window.StudoraAirData;
const R=Math.PI/180,pi=Math.PI,TAU=2*pi;
const {sin,cos,min,max,atan2,hypot,sqrt}=Math;
const clamp=(v,a,b)=>max(a,min(b,v));
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const paths=new Map(Object.entries(countries).map(([k,v])=>[k,new Path2D(v)]));
function arc(a,b){
  const ll=c=>{const {lon,lat}=A[c];return[cos(lat*R)*cos(lon*R),cos(lat*R)*sin(lon*R),sin(lat*R)]};
  const s=ll(a),e=ll(b),d=Math.acos(clamp(s.reduce((v,x,i)=>v+x*e[i],0),-1,1));
  const point=t=>{
    const [x,y,z]=s.map((v,i)=>(v*sin((1-t)*d)+e[i]*sin(t*d))/sin(d));
    return [atan2(y,x),atan2(z,hypot(x,y))]
  };
  return {point,d,km:Math.round(d*6371)}
}
/* Noktalı dünya haritası: gezilen ülkeler altın, ev sahibi şehirden inilen yerlere yaylar. */
function passport(c,visited,sehirler=[]){
  const w=1800,h=880,ust=82,oran=5,g=c.getContext('2d'),m=canvas(900,440),k=m.getContext('2d',{willReadFrequently:true});
  c.width=w;c.height=h;
  const yer=(lon,lat)=>[(180+lon)*oran,(ust-lat)*oran*1.21];
  // maske: kırmızı kara, yeşil gezilen
  k.scale(.5,.5);k.fillStyle='#f00';
  for(const hucre of data[0]?.[0]||[])for(const p of hucre.items){
    k.beginPath();let son=0;
    for(let i=0;i<p.length;i+=3){
      let lon=atan2(p[i+1],p[i])/R;
      if(i){if(lon-son>180)lon-=360;else if(lon-son<-180)lon+=360}
      son=lon;const [x,y]=yer(lon,Math.asin(clamp(p[i+2],-1,1))/R);i?k.lineTo(x,y):k.moveTo(x,y)
    }
    k.fill('evenodd')
  }
  k.save();k.scale(oran/10,oran*1.21/10);k.translate(0,-(90-ust)*10);k.fillStyle='#0f0';
  for(const [code,path] of paths)if(visited.has(code))k.fill(path,'evenodd');
  k.restore();
  const v=k.getImageData(0,0,900,440).data,kara=new Path2D(),altin=new Path2D();
  const zemin=g.createRadialGradient(w*.52,h*.36,60,w*.52,h*.4,w*.62);zemin.addColorStop(0,'#23252d');zemin.addColorStop(1,'#101115');
  g.fillStyle=zemin;g.fillRect(0,0,w,h);
  for(let y=5,s=0;y<h;y+=8.6,s++)for(let x=5+(s%2)*4.9;x<w;x+=9.8){
    const i=((y>>1)*900+(x>>1))*4;
    if(v[i+1]>90){altin.moveTo(x+4,y);altin.arc(x,y,4,0,TAU)}else if(v[i]>90){kara.moveTo(x+3,y);kara.arc(x,y,3,0,TAU)}
  }
  g.fillStyle='#8a8c97';g.globalAlpha=.44;g.fill(kara);g.globalAlpha=1;
  const isi=g.createLinearGradient(0,0,0,h);isi.addColorStop(0,'#ffe0a0');isi.addColorStop(.6,'#ffb94f');isi.addColorStop(1,'#f09a2c');
  g.save();g.shadowColor='#ffab3d99';g.shadowBlur=16;g.fillStyle=isi;g.fill(altin);g.restore();
  const ev=yer(A.IST.lon,A.IST.lat);
  g.lineCap='round';
  for(const kod of sehirler){
    if(!A[kod]||kod==='IST')continue;
    const p=yer(A[kod].lon,A[kod].lat),d=hypot(p[0]-ev[0],p[1]-ev[1]),q=[(ev[0]+p[0])/2,(ev[1]+p[1])/2-d*.24-10],r=g.createLinearGradient(...ev,...p);
    r.addColorStop(0,'#ffffff30');r.addColorStop(1,'#ffffffd9');g.strokeStyle=r;g.lineWidth=2.6;g.beginPath();g.moveTo(...ev);g.quadraticCurveTo(...q,...p);g.stroke()
  }
  for(const kod of new Set(['IST',...sehirler])){
    if(!A[kod])continue;const p=yer(A[kod].lon,A[kod].lat);
    g.fillStyle='#fff';g.shadowColor='#ffcf7a';g.shadowBlur=18;g.beginPath();g.arc(...p,5.4,0,TAU);g.fill();g.shadowBlur=0
  }
}
const unit=(lon,lat)=>[cos(lat)*cos(lon),cos(lat)*sin(lon),sin(lat)];
const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2];
const tick=()=>new Promise(r=>setTimeout(r,0));
const data=[],pending=[],watchers=new Set();
const update=()=>watchers.forEach(fn=>fn());
function bucket(grid,x,y,fine=false){
 if(fine){
   // Small cells prevent a close-up from walking every road in a four-degree block.
   const u=Math.floor(x*4),v=Math.floor(y*4),id=u+v*2048;
   if(!grid.has(id))grid.set(id,{id,center:unit((u+.5)*R/4,(v+.5)*R/4),pad:.0032,items:[]});
   return grid.get(id)
 }
 const u=Math.floor(x/4),v=Math.floor(y/4),id=u+v*128;
 if(!grid.has(id))grid.set(id,{center:unit((u*4+2)*R,(v*4+2)*R),pad:.055,items:[]});
 return grid.get(id)
}
// Compressed layers are requested independently. Keep the base map available on a slow connection.
const trOutline=new Path2D('M26070 39909 26107 40004 26090 40081 26186 40230 26141 40302 26149 40360 26469 40535 26091 40535 26006 40591 25973 40727 25995 40791 26072 40814 26176 40951 26261 40992 26265 41292 26550 41423 26534 41532 26275 41672 26244 41741 26269 41819 26350 41884 26476 41894 26484 41962 26575 42033 26907 42063 27040 42155 27153 42135 27206 42167 27296 42160 27531 41994 27673 42039 27750 42031 27804 42066 28046 42038 28117 41895 28065 41821 28160 41668 28243 41601 28413 41514 28928 41336 29890 41221 30146 41219 30289 41287 30770 41163 30957 41154 31216 41165 31336 41240 31326 41312 31370 41380 32099 41665 32233 41786 32594 41909 32908 41952 33322 42091 34329 42021 34481 42047 34733 42022 34846 42068 34897 42149 34947 42171 35055 42158 35105 42099 35180 42116 35262 42079 35281 41991 35172 41943 35180 41925 35326 41783 35520 41712 35612 41705 35950 41808 36082 41763 36201 41627 36195 41503 36425 41323 36485 41327 36598 41444 36770 41437 37020 41357 37105 41237 37318 41210 37538 41112 37702 41211 37825 41181 37856 41104 37927 41057 38348 40993 38518 40997 38630 41048 38693 41025 38898 41109 39198 41150 39273 41128 39429 41184 39524 41166 39649 41082 39745 41088 39900 41030 40014 41053 40120 40994 40443 41119 40521 41112 40653 41160 40803 41265 40913 41264 41010 41297 41358 41450 41389 41504 41504 41584 41721 41559 41808 41509 41949 41578 42170 41571 42447 41507 42563 41647 42831 41644 43049 41439 43233 41352 43258 41252 43397 41258 43482 41213 43521 41152 43521 41079 43698 40971 43788 40788 43801 40673 43770 40576 43676 40461 43696 40414 43680 40359 43754 40274 43789 40144 44024 40082 44291 40115 44409 40076 44563 39993 44632 39906 44740 39847 44873 39670 44866 39598 44804 39568 44580 39683 44531 39656 44485 39540 44473 39411 44432 39358 44300 39309 44125 39334 44154 39242 44235 39199 44264 39140 44227 38980 44345 38862 44323 38724 44368 38631 44363 38442 44444 38445 44530 38348 44497 38257 44440 38210 44396 38064 44298 37949 44402 37923 44651 37763 44645 37485 44854 37342 44870 37250 44803 37080 44624 37105 44490 37013 44390 36981 44302 36898 44185 36935 44108 37084 44126 37163 44166 37201 44059 37242 44019 37241 43922 37159 43807 37128 43730 37159 43464 37173 43317 37246 43254 37238 43106 37297 42937 37248 42763 37296 42574 37076 42333 37042 42290 37083 42268 37203 42197 37221 42075 37128 41490 37004 41196 36993 40894 37050 40727 37030 39786 36673 39191 36588 39023 36629 38708 36624 38495 36769 38279 36830 38204 36833 37840 36692 37675 36663 37449 36562 37244 36586 37035 36550 36956 36600 36931 36688 36691 36746 36610 36468 36715 36334 36728 36196 36679 36159 36431 36131 36416 35951 36241 35884 36216 35784 36161 35750 35976 35803 35935 35848 35854 35874 35842 35939 35898 36018 35718 36310 35733 36365 35874 36504 36136 36659 36130 36752 36027 36846 35843 36714 35778 36701 35657 36539 35459 36521 35353 36469 35015 36628 34872 36654 34819 36717 34734 36746 34588 36702 34322 36530 34150 36373 34136 36287 34052 36244 33985 36146 33909 36149 33870 36203 33704 36067 33628 36098 33557 36056 33463 36084 33166 36061 33108 36014 32955 36029 32805 35955 32646 35979 32327 36117 31989 36479 31791 36522 31704 36577 31348 36703 31312 36739 30937 36785 30768 36778 30692 36809 30643 36765 30639 36507 30559 36407 30587 36317 30441 36148 30373 36139 30325 36204 30227 36235 30131 36171 29929 36147 29803 36071 29661 36052 29532 36135 29322 36166 29191 36265 29100 36293 29030 36363 29024 36476 28949 36518 28950 36605 28902 36542 28810 36533 28719 36629 28594 36633 28533 36717 28449 36741 28367 36723 28336 36661 28207 36613 28154 36546 28043 36493 27924 36518 27889 36588 27889 36674 27750 36686 27730 36617 27677 36586 27561 36610 27462 36580 27316 36631 27284 36717 27323 36777 27433 36824 27559 36834 27634 36878 27740 36854 27791 36878 27938 36877 27964 36959 27568 36901 27428 36937 27321 36889 27222 36904 27157 37053 27189 37157 27300 37227 27398 37222 27392 37249 27339 37280 27236 37265 27142 37304 27109 37555 26974 37604 26940 37663 26989 37751 27183 37783 27166 37853 27194 37915 27117 37918 26969 37993 26835 37975 26772 38092 26709 38139 26637 38046 26573 38035 26428 38129 26175 38234 26179 38337 26249 38426 26316 38449 26277 38632 26306 38713 26412 38751 26537 38718 26685 38566 26709 38503 26760 38496 26743 38546 26654 38622 26648 38734 26682 38782 26833 38849 26737 38932 26723 39038 26773 39093 26689 39144 26663 39197 26566 39217 26538 39265 26593 39367 26729 39430 26757 39491 26253 39394 26100 39388 26015 39433 26005 39495 26089 39691 25933 39778 25907 39842 25976 39912 26070 39909ZM26016 40278 26080 40192 26083 40131 26010 40068 25761 40025 25630 40062 25594 40108 25633 40210 25740 40276 25938 40314 26016 40278Z');
const probe=canvas(1,1).getContext('2d');
function localPlace(v){
 const x=atan2(v[1],v[0])/R,y=Math.asin(v[2])/R;
 return x>=25&&x<=45&&y>=35&&y<=43&&probe.isPointInPath(trOutline,x*1000,y*1000,'evenodd')
}
async function decode(i){
 const res=await fetch('air/map'+i+'.bin?v=1');
 if(!res.ok)throw Error('Map layer '+i+' unavailable');
 const stream=res.body.pipeThrough(new DecompressionStream('gzip'));
 const b=new Uint8Array(await new Response(stream).arrayBuffer());
 if(i===3||i===4||i===6){
   const raw=new TextDecoder().decode(b),grid=new Map();
   const add=([x,y,name,rank,district],isCountry)=>bucket(grid,x/1000,y/1000,i===6).items.push({p:unit(x*R/1000,y*R/1000),name,rank,isCountry,district});
   if(i===6){
     for(const row of JSON.parse(raw))add(row,false)
   }else if(i===3){
     const rows=JSON.parse(raw);
     rows[0].forEach(v=>add(v,true));rows[1].forEach(v=>add(v,false))
   }else{
     // map4 v1 is a compact array of coordinate tuples. Parse small batches
     // between frames instead of parsing 62,917 place names in one task.
     let start=1,until=performance.now()+1.7;
     while(start<raw.length-1){
       const split=raw.indexOf('],[',start+16384);
       const end=split<0?raw.lastIndexOf(']'):split+1;
       for(const v of JSON.parse('['+raw.slice(start,end)+']'))add(v,false);
       start=end+1;
       if(performance.now()>=until){await tick();until=performance.now()+1.7}
     }
   }
   return [...grid.values()]
 }
 let pos=0;
 function integer(){let n=0,m=1,c;do{c=b[pos++];n+=(c&127)*m;m*=128}while(c&128);return n}
 function delta(){const n=integer();return (n>>>1)^-(n&1)}
 const scale=i===5?10000:1000;
 const groups=Array.from({length:6},()=>new Map());
 let release=performance.now()+3;
 while(pos<b.length){
   const k=b[pos++],n=integer(),path=new Float64Array(3*n);
   let x=0,y=0,group,first=0;
   for(let j=0;j<n;j++){
     x+=delta();y+=delta();
     if(!j)group=bucket(groups[k],x/scale,y/scale,i===5);
     const lon=x*R/scale,lat=y*R/scale,cl=cos(lat),a=cl*cos(lon),v=cl*sin(lon),c=sin(lat);
     path[j*3]=a;path[j*3+1]=v;path[j*3+2]=c;
     const q=group.center,d2=2-2*(a*q[0]+v*q[1]+c*q[2]);
     if(d2>group.pad*group.pad)group.pad=sqrt(d2)+.00005;
     // Share the end vertex between successive road cells. A long highway
     // no longer forces an entire distant cell into a city close-up.
     if(i===5&&k>=2&&d2>.000016&&j+1<n){
       group.items.push(path.subarray(first,j*3+3));
       first=j*3;group=bucket(groups[k],x/scale,y/scale,true)
     }
   }
   group.items.push(first?path.subarray(first):path);
   if(performance.now()>release){await tick();release=performance.now()+3}
 }
 return groups.map(grid=>{
   const cells=[...grid.values()];
   return i===5?cells.sort((a,b)=>a.id-b.id):cells
 })
}
function want(i){
 return pending[i]??=decode(i).then(v=>{data[i]=v;update()}).catch(()=>{
   setTimeout(()=>{pending[i]=null;if(watchers.size)want(i)},15000)
 })
}
function load(){return Promise.all([want(0),want(3)])}
const palette={
 sea:'#1c1917',land:'#312b26',edge:'#847265',admin:'#776457',road:'#534439',minor:'#42372f',highway:'#655445',
 city:'#c6baab',country:'#b6a999',small:'#b3a596',waterText:'#968777',path:'#ffbd57',plane:'#ffd074',halo:'#ffa329',ink:'#120e0b'
};
const oceans=[['Atlas Okyanusu',-39,30],['Hint Okyanusu',76,-10],['Pasifik Okyanusu',-141,9],['Pasifik Okyanusu',160,17],['Karadeniz',34.2,43.3],['Akdeniz',20,34.8],['Ege Denizi',24.9,38.2],['Marmara Denizi',28.3,40.73],['Hazar Denizi',50.8,42],['Kızıldeniz',37.4,21],['Kuzey Denizi',3,56.4],['Manş Denizi',-2.6,50],['Arap Denizi',64,15],['Adriyatik Denizi',16.2,42.4],['Baltık Denizi',19.6,57],['Bengal Körfezi',88,14],['Meksika Körfezi',-90,25]];
const seaNames=oceans.map(([name,x,y])=>({name,p:unit(x*R,y*R)}));
// Close-up road network. Offline geometry remains available during loading and without a network.
// The IST–ESB regional view is around 7,800. Keep only province and national
// borders there. Zooming another 1.5x reveals highways, then local streets.
const MAIN_ROADS=11800,LOCAL_ROADS=15800,REGIONAL=9600;
// Extra district centers are only eligible in the last two zoom tiers.
const RETAIN_CANVAS=42000,CLOSE=135000,STREET=180000;
const districtTier=r=>r>=STREET?3:r>=CLOSE?2:1;
const tiles=new Map();
let source,tileId=0;
async function getTile(z,x,y){
 const opts={credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(9000)};
 const url=await (source??=fetch('https://tiles.openfreemap.org/planet',opts).then(r=>r.json()).then(d=>d.tiles[0]).catch(e=>{source=null;throw e}));
 if(!url.startsWith('https://tiles.openfreemap.org/planet/'))throw Error('tile host');
 const r=await fetch(url.replace('{z}',z).replace('{x}',x).replace('{y}',y),opts);
 if(!r.ok)throw Error('tile unavailable');
 const layers=window.StudoraTile(new Uint8Array(await r.arrayBuffer()));
 // Keep rail, small waterways and runways from the same tiles. They do
 // not need a higher tile zoom or another round of network requests.
 const n=2**z,lines=Array.from({length:7},()=>[]),places=[];
 for(const key of ['transportation','waterway','place','boundary','aeroway']){
  const layer=layers[key];if(!layer)continue;
  for(let i=0;i<layer.length;i++){
    if(i&&i%300===0)await tick();
    const f=layer.feature(i),a=f.properties,k=a.class;
    const rail=key==='transportation'&&k==='rail'&&z>=10&&!a.service;
    if(key==='transportation'&&(a.brunnel==='tunnel'||(!rail&&!['motorway','trunk','primary','secondary','tertiary','minor','service','residential','street','unclassified'].includes(k))))continue;
    if(key==='boundary'&&![4,5,6].includes(+a.admin_level))continue;
    if(key==='waterway'&&k!=='river'&&(z<10||!['canal','stream'].includes(k)))continue;
    if(key==='aeroway'&&(z<10||k!=='runway'))continue;
    if(key==='place'&&!['town','village','suburb','neighbourhood','quarter','city','hamlet'].includes(k))continue;
    const vec=p=>unit(((x+p.x/f.extent)/n-.5)*TAU,Math.atan(Math.sinh((1-2*(y+p.y/f.extent)/n)*pi)));
    for(const row of f.loadGeometry()){
      if(key==='place'){
       const name=a['name:tr']||a['name:latin']||a.name;
       if(name&&name.length<32){const p=vec(row[0]);if(!localPlace(p))places.push({name,p})}
      }else if(f.type===2){
       const j=key==='boundary'?3:key==='waterway'?(k==='river'?2:4):
         key==='aeroway'?6:rail?5:['primary','motorway','trunk'].includes(k)?1:0;
       const line=new Float64Array(row.length*3);
       for(let m=0;m<row.length;m++)line.set(vec(row[m]),m*3);
       lines[j].push(line)
      }
    }
  }
 }
 const center=unit(((x+.5)/n-.5)*TAU,Math.atan(Math.sinh((1-2*(y+.5)/n)*pi)));
 // Bound each road group including the vector tile's encoded buffer.
 const groups=lines.map(items=>{
   let pad=.00001;
   for(const row of items)for(let j=0;j<row.length;j+=3){
     const dist=2-2*(row[j]*center[0]+row[j+1]*center[1]+row[j+2]*center[2]);
     if(dist>pad*pad)pad=sqrt(dist)+1e-6
   }
   return {center,pad,items}
 });
 return {id:++tileId,groups,places,layers:groups.map(g=>[g])}
}
function detail(lon,lat,r,w,h,request){
 if(r<LOCAL_ROADS||Math.abs(lat)>84*R)return [];
 const s=TAU*r*cos(lat),z=clamp(Math.round(Math.log2(s/460)),6,13),n=2**z;
 const tx=(lon/TAU+.5)*n,ty=(.5-Math.asinh(Math.tan(lat))/TAU)*n;
 // Fetch a ring beyond the edges so a pan reveals tiles that are already loaded.
 const dx=w*n*(request?.85:.6)/s,dy=h*n*(request?.85:.6)/s,now=Date.now(),out=[];
 for(let v=max(0,Math.floor(ty-dy));v<=min(n-1,Math.floor(ty+dy));v++)for(let u=Math.floor(tx-dx);u<=tx+dx;u++){
   const x=(u%n+n)%n,key=[z,x,v].join('/');
   let obj=tiles.get(key);
   if(request&&obj){tiles.delete(key);tiles.set(key,obj)}
   if(request&&(!obj||obj.retry<now)&&!(z<=9&&lon>25*R&&lon<45*R&&lat>36*R&&lat<42*R)){
     obj={retry:Infinity};tiles.set(key,obj);
     getTile(z,x,v).then(t=>{obj.value=t;update()}).catch(()=>obj.retry=Date.now()+60000)
   }
   if(obj?.value&&Math.abs(u+.5-tx)<=w*n*.62/s+.5&&Math.abs(v+.5-ty)<=h*n*.62/s+.5)out.push(obj.value)
 }
 while(tiles.size>120)tiles.delete(tiles.keys().next().value);
 return out
}
const ucaklar=[];
function ucakResmi(i){
 return ucaklar[i]??=(()=>{const r=new Image();r.onload=()=>{
   // Koyu haritada seçilsin: uçağın çevresine kendi kademesinin renginde ince kontur.
   const k=canvas(280,280),f=k.getContext('2d'),t=canvas(256,256),q=t.getContext('2d');
   q.drawImage(r,0,0);q.globalCompositeOperation='source-in';q.fillStyle=['#fff3da','#ffffff','#ffd98a','#ffffff','#a9e2ff','#f2bd52'][i]||'#fff';q.fillRect(0,0,256,256);
   for(let a=0;a<16;a++)f.drawImage(t,12+cos(a*pi/8)*5,12+sin(a*pi/8)*5);
   f.drawImage(r,12,12);r.kontur=k;r.hazir=true;update()
 };r.src='air/ucak/'+i+'-ust.webp?v=1';return r})()
}
const plane=new Path2D('M0 -15Q2 -15 2 -9L2 -4L14 4V6L2 2L1.6 10L6 13V14.5L0 13L-6 14.5V13L-1.6 10L-2 2L-14 6V4L-2 -4L-2 -9Q-2 -15 0 -15Z');
// Remember a slow GPU for the lifetime of its shared renderer only.
const slowOnMobile=new WeakSet();
function make(host,a,b,getProgress,live=false,view=null){
 const {point,d}=arc(a,b),mid=point(.5);
 const routeUnits=Array.from({length:33},(_,i)=>unit(...point(i/32)));
 const bg=canvas(2,2),fg=canvas(2,2);host.append(bg,fg);
 const c=bg.getContext('2d'),g=fg.getContext('2d');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let idleFrame,wasFast=false,focusW,focusH,panel=[],w,h,ratio,cx,cy,r,base,fit,raf,timer,dirty=true,stopped=false;
 let [lon,lat]=mid,toLon=lon,toLat=lat,zoom,zoomGoal,mode=live?'route':'world';
 let east,north,front,fov,extent,anchor=null,vx=0,vy=0,prev=0,lastPaint=-1,fetchTiles=false;
 const pointers=new Map();
 const phone=matchMedia('(max-width:800px), (max-width:1000px) and (max-height:580px) and (orientation:landscape)');
 let terrainPose=null,compact=false,terrainRatio=1,overscan=0;
 const gpu=window.StudoraTerrain?.acquire(()=>{terrainPose=null;invalidate()});
 let hardware=false,checkMotion=false,slowFrames=0,lightMotion=false,lean=false,reusedTerrain=false;
 if(gpu){
   gpu.surface.hidden=true;gpu.surface.style.pointerEvents='none';
   host.insertBefore(gpu.surface,bg)
 }
 if(view&&isFinite(view.zoom)&&view.zoom>0){
   lon=view.lon;lat=view.lat;
   if(view.mode==='manual'||view.mode==='follow'){mode='manual';toLon=lon;toLat=lat}
   else mode='route'
 }else view=null;

 // Text metrics are stable for an integer font size. Keep a bounded cache per map.
 const widths=new Map();
 function measure(name,font,spacing){
   const key=font+'|'+spacing+'|'+name;
   let width=widths.get(key);
   if(width===undefined){
     if(widths.size>=1800)widths.clear();
     g.font=font;g.letterSpacing=spacing+'px';
     width=g.measureText(name).width;widths.set(key,width)
   }
   return width
 }
 function matrix(){
   r=zoom;
   east=[-sin(lon),cos(lon),0];front=unit(lon,lat);
   north=[-cos(lon)*sin(lat),-sin(lon)*sin(lat),cos(lat)];
   extent=hypot(max(cx,w-cx),max(cy,h-cy));
   fov=Math.asin(min(1,extent/r))
 }
 const project=p=>[cx+r*dot(east,p),cy-r*dot(north,p),dot(front,p)];
 const xy=ll=>project(unit(...ll));
 const onScreen=(p,pad=10)=>p[2]>0&&p[0]>-pad&&p[0]<w+pad&&p[1]>-pad&&p[1]<h+pad;
 const visible=group=>dot(group.center,front)>=cos(min(pi,fov+(group.angle??=2*Math.asin(min(1,group.pad/2)))));
 // Collapse off-screen runs only while every point stays in one common outside half-plane.
 // A run that turns a viewport corner must keep its corner vertex, otherwise the chord cuts
 // through the visible area and land polygons show dark wedges while panning at close zoom.
 let tolerance=.18;
 function append(buf,fill,path=c,pad=3+overscan){
   let pen=false,held=false,mask=0,lastX=0,lastY=0,heldX=0,heldY=0;
   const x0=east[0],x1=east[1],y0=north[0],y1=north[1],y2=north[2],n=buf.length;
   for(let j=0;j<n;j+=3){
     const x=buf[j],y=buf[j+1],z=buf[j+2];
     if(x*front[0]+y*front[1]+z*front[2]<0){if(!fill){if(held)path.lineTo(heldX,heldY);pen=held=false;mask=0}continue}
     const u=cx+r*(x*x0+y*x1),v=cy-r*(x*y0+y*y1+z*y2);
     const edge=(u< -pad?1:u>w+pad?2:0)|(v< -pad?4:v>h+pad?8:0);
     if(pen&&(mask&edge)){mask&=edge;heldX=u;heldY=v;held=true;continue}
     if(held){path.lineTo(heldX,heldY);lastX=heldX;lastY=heldY;held=false}
     if(!edge&&!mask&&pen&&j+3<n&&Math.abs(lastX-u)+Math.abs(lastY-v)<tolerance)continue;
     if(pen)path.lineTo(u,v);else path.moveTo(u,v);
     pen=true;lastX=u;lastY=v;mask=edge
   }
   if(held)path.lineTo(heldX,heldY);
   if(pen&&fill)path.closePath()
 }
 // Retain vector commands, never a scaled screenshot. A new projection is required
 // at the horizon, a detail transition, or before drift can reach a quarter pixel.
 const pathsByLayer=new Map();
 let reuse=false,cachePose=null,margin=0;
 function preparePaths(fast,rows,level){
   reuse=false;
   if(!fast||extent/r>.55){pathsByLayer.clear();cachePose=null;margin=0;return}
   const p=cachePose;
   if(p&&p.rows===rows&&p.level===level){
     const scale=r/p.r,dx=r*dot(east,p.front),dy=-r*dot(north,p.front);
     const turn=hypot(dx,dy),edge=extent/r;
     const shift=turn+extent*hypot(1-dot(east,p.east),dot(east,p.north));
     // The discarded depth component is bounded by 1-cos(view angle).
     if(scale>=.82&&scale<=1.18&&dot(front,p.front)>.9999&&
        (turn<1e-7||(edge<.65&&turn*(edge+turn/r)**2*ratio<.22))&&
        shift+extent*max(0,1-scale)+4<margin*scale){
       reuse=true;
       const a=scale*dot(east,p.east),b=-scale*dot(north,p.east);
       const e=-scale*dot(east,p.north),f=scale*dot(north,p.north);
       c.save();c.transform(a,b,e,f,cx+dx-a*cx-e*cy,cy+dy-b*cx-f*cy);
       return
     }
   }
   pathsByLayer.clear();cachePose={r,rows,front,east,north,level};
   margin=clamp(extent*.12,36,125)
 }
 // In a small cell the depth error of its tangent plane is bounded by
 // r * (1 - cos(cell radius)) * sin(view angle). Reuse only subpixel paths.
 function localLines(group,path){
   const center=group.center,dx=dot(east,center),dy=-dot(north,center);
   if(!path.addPath||group.items.length<6||group.pad>.05||hypot(dx,dy)*r*group.pad**2*ratio>.62)return false;
   if(Math.abs(cx+r*dx-w/2)>w/2+r*group.pad+margin+overscan+3||Math.abs(cy+r*dy-h/2)>h/2+r*group.pad+margin+overscan+3)return true;
   if(!group.flat){
     const [x,y,z]=center,h=hypot(x,y);
     if(!h)return false;
     const u=[-y/h,x/h,0],v=[-x*z/h,-y*z/h,h],flat=new Path2D();
     for(const buf of group.items){
       for(let j=0;j<buf.length;j+=3){
         const a=buf[j]*u[0]+buf[j+1]*u[1],b=buf[j]*v[0]+buf[j+1]*v[1]+buf[j+2]*v[2];
         if(!j)flat.moveTo(a,b);else flat.lineTo(a,b)
       }
     }
     group.flat={u,v,flat}
   }
   const {u,v,flat}=group.flat;
   path.addPath(flat,{a:r*dot(east,u),b:-r*dot(north,u),c:r*dot(east,v),d:-r*dot(north,v),e:cx+r*dx,f:cy+r*dy});
   return true
 }
 function layer(groups,color,width=0,dash=[]){
   if(hardware)return gpu.layer(groups,color,width,dash);
   // When reusing a Canvas surface, batch only geometry intersecting the
   // overscanned surface. Restore all layers on release.
   if(lean||!compact&&overscan){
     const outline=new Path2D();
     for(const group of groups)if(visible(group)){
       const u=cx+r*dot(group.center,east),v=cy-r*dot(group.center,north),pad=r*group.pad+overscan+3;
       if(u< -pad||u>w+pad||v< -pad||v>h+pad)continue;
       if(width&&localLines(group,outline))continue;
       for(const line of group.items){
         if(r<1300&&!width&&line.length<24)continue;
         append(line,!width,outline)
       }
     }
     if(width){c.strokeStyle=color;c.setLineDash(dash);c.lineWidth=width;c.stroke(outline)}
     else{c.fillStyle=color;c.fill(outline)}
     return
   }
   if(!cachePose){
     c.beginPath();
     for(const group of groups)if(visible(group))for(const line of group.items)append(line,!width);
     if(width){c.strokeStyle=color;c.setLineDash(dash);c.lineWidth=width;c.stroke()}
     else{c.fillStyle=color;c.fill()}
     return
   }
   let path=pathsByLayer.get(groups);
   if(!path){
     path=new Path2D();
     const angle=Math.asin(min(1,(extent+margin*1.42)/r));
     for(const group of groups){
       if(dot(group.center,front)<cos(min(pi,angle+(group.angle??=2*Math.asin(min(1,group.pad/2))))))continue;
       if(width&&localLines(group,path))continue;
       for(const line of group.items)append(line,!width,path,margin||3)
     }
     pathsByLayer.set(groups,path)
   }
   if(width){const scale=reuse?cachePose.r/r:1;c.strokeStyle=color;c.setLineDash(dash.length?dash.map(n=>n*scale):dash);c.lineWidth=width*scale;c.stroke(path)}
   else{c.fillStyle=color;c.fill(path)}
 }
 // Street tiles as stable pseudo-groups, so they share the vector path cache while panning.
 let tileKey='',tileSets=null;
 function tileGroups(extra){
   const key=extra.map(v=>v.id).join(',');
   if(key!==tileKey||!tileSets){
     tileKey=key;
     tileSets=extra.length?extra[0].groups.map((_,j)=>extra.map(v=>v.groups[j])):[]
   }
   return tileSets
 }
 // Keep geographic identity across frames, independent of the order of the candidates.
 // The foreground animates without rerendering the vector map.
 const names=new Map();
 let labelPose=null;
 let nextLabel=0;
 let transitioning=false;
 const smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)};
 function airportLabel([x,y],other){
   const dir=x<=other[0]?-1:1,dy=r>3000||y<other[1]?-1:1;
   const ty=clamp(y+dy*16,13,h-13);
   let tx=clamp(x+dir*(min(w,h)<345?21:25),21,w-21);
   if(compact&&live&&panel.some(([u,v,dx,dy])=>Math.abs(u-tx)<dx+18&&Math.abs(v-ty)<dy+9)){
     tx=clamp(x-dir*22,21,w-21)
   }
   return [tx,ty]
 }
 function labels(extra,fast){
   // Between nearby layout passes, move every name with the camera. Do not
   // rescan and sort the entire set of visible towns on each touch sample.
   const tier=districtTier(r),prev=labelPose;
   if(compact&&fast&&prev&&prev.tier===tier&&prev.districts===data[6]&&prev.near===data[4]&&prev.places===data[3]&&
      Math.abs(r/prev.r-1)<.035&&r*(Math.abs(lat-prev.lat)+Math.abs(lon-prev.lon)*cos(lat))<18){
     for(const item of names.values()){
       const p=project(item.p);item.x=p[0]+item.ox;item.y=p[1]+item.oy;item.depth=p[2]
     }
     return
   }
   labelPose=compact&&fast?{lon,lat,r,tier,districts:data[6],near:data[4],places:data[3]}:null;
   const guard=[],all=[],endpoints=[project(routeUnits[0]),project(routeUnits[32])];
   if(live){
     guard.push([w/2,34,w/2,34]);
     if(!compact)guard.push([w/2,h-54,202,42],[w-36,h/2,32,104]);
     guard.push(...panel)
   }else guard.push([w-29,h*(w<550?.5:.76),28,94]);
   const routeSamples=routeUnits.map(project);
   function intersects(x,y,dx,dy){
     for(let j=1;j<routeSamples.length;j++){
       const p=routeSamples[j-1],q=routeSamples[j];if(p[2]<0&&q[2]<0)continue;
       if(x+dx<min(p[0],q[0])||x-dx>max(p[0],q[0])||y+dy<min(p[1],q[1])||y-dy>max(p[1],q[1]))continue;
       const u=q[0]-p[0],v=q[1]-p[1];
       if(Math.abs((x-p[0])*v-(y-p[1])*u)<=dx*Math.abs(v)+dy*Math.abs(u))return true
     }
     return false
   }
   for(const [i,p] of endpoints.entries())if(onScreen(p,45)){
     const q=endpoints[1-i],side=q[0]>=p[0]?-1:1;
     const label=compact?airportLabel(p,q):[p[0]+side*21,p[1]+(r>3000?-16:0)];
     guard.push([...label,26,14],[p[0],p[1],7,7])
   }
   for(const item of names.values()){
     item.target=0;
     // Reproject disappearing names too, so they never float away from the map.
     const p=project(item.p);
     item.x=p[0]+item.ox;item.y=p[1]+item.oy;item.depth=p[2]
   }
   const canFit=(x,y,dx,dy)=>{
     for(const b of guard)if(Math.abs(b[0]-x)<b[2]+dx&&Math.abs(b[1]-y)<b[3]+dy)return false;
     return !intersects(x,y,dx,dy)
   };
   const rank=r<780?0:r<1850?1:r<4250?2:r<8000?3:r<12500?4:r<22000?5:6;
   const area=min(w*h,pi*r*r);
   const cityLimit=compact?max(4,Math.round(area/(r<780?38000:r<1850?25000:16500))):
     r<780?max(5,Math.round(area/26500)):r<1550?max(9,Math.round(area/17300)):r<2850?max(10,Math.round(area/12900)):Infinity;
   const countryLimit=compact?max(3,Math.round(area/27000)):max(6,Math.round(area/(r<850?12000:16000)));
   function candidate(f,minor=false){
     const p=project(f.p),old=names.get(f);
     if(p[2]<.025||!onScreen(p,old?48:0))return;
     const k=f.rank||0,dist=max(Math.abs(p[0]-cx)/w,Math.abs(p[1]-cy)/h);
     const order=minor?10:f.isCountry?k*.32+(r<1100?0:1.25):k+(r<1100?1.15:0);
     // Retained secondary labels must never take priority over a city on re-entry.
     const priority=f.district>1?8+(old?.kept?0:1)+dist*.5:old?.kept?-1/(1+old.serial):order+dist*1.5;
     all.push({f,p,old,minor,order:priority})
   }
   for(const sets of [data[3],rank>=3&&data[4],tier>1&&data[6]])if(sets)for(const cell of sets)if(visible(cell)){
     for(const f of cell.items){
       if(f.district>tier||f.district===1&&r<(f.rank===5?45000:67000))continue;
       if(f.isCountry?r>3850||r<260&&f.rank>4:f.rank>rank)continue;
       candidate(f)
     }
   }
   if(r>45000)for(const tile of extra)for(const f of tile.places)candidate(f,true);
   all.sort((a,b)=>a.order-b.order);
   let cities=0,countries=0,districts=0;
   const districtLimit=compact?(tier===3?5:3):(tier===3?12:7);
   const named=new Set();
   function place(f,p,old,size,color,weight,important=false,sea=false){
     // Keep the rasterized label through fractional zoom changes. Restamp it
     // at its exact display size as soon as motion ends.
     if(fast&&old?.kept&&Math.abs(size-old.size)<1.2)size=old.size;
     const font=(sea?'italic ':'')+weight+' '+Math.round(size)+'px AirSans,system-ui,sans-serif';
     const space=sea?1.25:f.isCountry&&r>1400?.35:0;
     const dx=max(8,measure(f.name,font,space)*.5)+4,dy=size*.65+1;
     let x=p[0]+(old?.ox||0),y=p[1]+(old?.oy||0);
     if(f.district>1){
       if(x<dx||x>w-dx||y<dy||y>h-dy||!canFit(x,y,dx+9,dy+6))return false
     }else if(!canFit(x,y,dx,dy)){
       if(!important||old?.kept)return false;
       let found=false;
       search:for(const side of [0,-12,12,-23,23])for(const shift of [0,dy*1.6,-dy*1.6,dy*2.3,-dy*2.3]){
         const ax=p[0]+side,ay=p[1]+shift;
         if(ax>=dx&&ax+dx<=w&&ay>=dy&&ay+dy<=h&&canFit(ax,ay,dx,dy)){
           x=ax;y=ay;found=true;break search
         }
       }
       if(!found)return false
     }
     // Fade through the viewport edge and the globe limb, without a central visibility mask.
     const edge=min(x+dx,w-x+dx,y+dy,h-y+dy);
     const target=smooth(edge/(dx+12))*smooth(p[2]/.32);
     if(!target)return false;
     guard.push([x,y,dx,dy]);
     const item=old||{alpha:0,p:f.p,serial:nextLabel++};
     Object.assign(item,{font,color,space,size,x,y,ox:x-p[0],oy:y-p[1],depth:p[2],target});
     if(!old)names.set(f,item);
     return true
   }
   for(const {f,p,old,minor} of all){
     if(compact&&cities>=cityLimit&&(r>3850||countries>=countryLimit))break;
     const k=f.rank||0;
     if(named.has(f.name))continue;
     if(f.isCountry){
       if(countries>=countryLimit&&!old?.kept)continue;
       if(place(f,p,old,clamp(11+Math.log2(r/360)*1.1-(k-3)*.23,10,15),palette.country,500,k<4)){countries++;named.add(f.name)}
     }else if(f.district>1){
       if(districts>=districtLimit||cities>=cityLimit)continue;
       if(place(f,p,old,compact?12:13,palette.small,500)){
         districts++;cities++;named.add(f.name)
       }
     }else{
       if(cities>=cityLimit&&!old?.kept)continue;
       const size=minor?11:clamp(10.4+Math.log2(r/700)*1.15-k*.6,10,16);
       if(place(f,p,old,size,k<2&&!minor?palette.city:palette.small,k===0&&r>1100?600:500,k===0&&!minor&&r>1150)){cities++;named.add(f.name)}
     }
   }
   for(const [j,f] of seaNames.entries()){
     if(named.has(f.name)||j>=4&&r<1200||j===7&&r<9900)continue;
     const p=project(f.p);
     if(onScreen(p,20)&&place(f,p,names.get(f),clamp(11+Math.log2(r/660),9,18),palette.waterText,500,false,true))named.add(f.name)
   }
   for(const item of names.values())item.kept=item.target>0
 }
 // Rasterize each distinct label at the display pixel ratio once. A bounded
 // pair of sheets also avoids a separate canvas allocation per place.
 let sheet=null,previousSheet=null;
 function stamp(f,item){
   let mark=item.mark;
   if(mark&&(mark.sheet===sheet||mark.sheet===previousSheet)&&mark.font===item.font&&mark.space===item.space)return mark;
   const sw=Math.ceil((measure(f.name,item.font,item.space)+12)*ratio),sh=Math.ceil((item.size*1.65+6)*ratio);
   if(sheet&&sheet.x+sw>sheet.cv.width){sheet.y+=sheet.row;sheet.x=0;sheet.row=0}
   if(!sheet||sheet.y+sh>sheet.cv.height){
     const cv=compact?canvas(1024,768):canvas(1536,ratio>1.6?1536:1024);
     previousSheet=sheet;sheet={cv,ctx:cv.getContext('2d'),x:0,y:0,row:0}
   }
   const {x,y,ctx}=sheet;
   ctx.setTransform(ratio,0,0,ratio,x+sw/2,y+sh/2);
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
   ctx.font=item.font;ctx.letterSpacing=item.space+'px';ctx.lineWidth=2.15;
   ctx.strokeStyle=palette.ink+'cc';ctx.fillStyle=item.color;
   ctx.strokeText(f.name,0,0);ctx.fillText(f.name,0,0);
   sheet.x+=sw+2;sheet.row=max(sheet.row,sh+2);
   return item.mark={sheet,x,y,sw,sh,font:item.font,space:item.space}
 }
 function paintNames(now){
   transitioning=false;
   // Finish atlas writes before sampling it, avoiding GPU read/write stalls.
   for(const [f,item] of names)stamp(f,item);
   g.setTransform(1,0,0,1,0,0);
   for(const [f,item] of names){
     const dt=clamp(now-(item.last??now-16),0,32);
     item.last=now;
     const delta=item.target-item.alpha;
     if(reduced||Math.abs(delta)<.012)item.alpha=item.target;
     else{
       item.alpha+=delta*(1-Math.exp(-dt/(delta>0?48:108)));
       transitioning=true
     }
     if(!item.alpha&&!item.target){names.delete(f);continue}
     if(item.depth<-.12||item.alpha<.006)continue;
     g.globalAlpha=item.alpha;
     const {sheet,x,y,sw,sh}=item.mark;
     g.drawImage(sheet.cv,x,y,sw,sh,Math.round(item.x*ratio-sw/2),Math.round(item.y*ratio-sh/2),sw,sh)
   }
   g.globalAlpha=1;g.setTransform(ratio,0,0,ratio,0,0)
 }
 function vectors(t,rows,tr,extra,fast){
   if(!hardware){
     // Avoid tessellating thousands of round road joins during a wheel gesture.
     const movingCanvas=!compact&&fast&&r>RETAIN_CANVAS;
     c.lineJoin=movingCanvas?'bevel':'round';c.lineCap=movingCanvas?'butt':'round'
   }
   layer(rows[0],t.land);layer(rows[1],t.sea);
   const fine=!fast||!compact;
   const detail=fast&&!hardware?0:clamp((r-CLOSE)/(STREET-CLOSE),0,1);
   if(tr){
     if(!lean||r>36000){layer(tr[0],t.land);layer(tr[1],t.sea)}
     if(r>MAIN_ROADS&&fine)layer(tr[2],t.sea,1.1);
     if(r>LOCAL_ROADS&&fine&&(hardware||!fast))layer(tr[3],t.admin+'77',.58+.22*detail,[3,4])
   }
   if(r>MAIN_ROADS){
     if(r>LOCAL_ROADS&&fine&&(hardware||!fast))layer(rows[5],t.minor,.65);
     if(!tr||fine||lean&&r<=36000)layer(rows[4],tr?t.minor:t.road,.82);
     if(tr){
       if(r>LOCAL_ROADS&&fine)layer(tr[4],t.road+'cf',.95+.10*detail);
       if(!lean||r>36000)layer(tr[5],t.highway,r>18000?1.32+.25*detail:.85)
     }
     if(extra.length){
       const inks=[t.minor,t.road,t.sea,t.admin+'9a',t.sea,t.admin+'a8',t.edge];
       const widths=[.75,1.35+.18*detail,1.3,.65+.15*detail,1.05,.9,2.2];
       // Keep the fine overlay off the gesture path and restore it on settle.
       const count=!fast&&r>=CLOSE?7:4;
       for(let j=!fine||!hardware&&fast&&r<18000?1:0;j<count;j++){
         const dash=j===3?[4,5]:j===5?[3,3]:[];
         if(hardware){
           for(const v of extra)if(v.groups[j].items.length&&gpu.prepare(v.layers,0))layer(v.layers[j],inks[j],widths[j],dash)
         }else if(tileSets[j].some(group=>group.items.length))layer(tileSets[j],inks[j],widths[j],dash)
       }
     }
   }
   if(!hardware)c.setLineDash([]);
   if(r>1220)layer(rows[3],t.admin+'99',r<1900?.54:.68);
   layer(rows[2],t.edge+'ce',r<1000?.58:.83)
 }
 // Reuse an overscanned terrain surface for short camera moves. Labels and
 // aircraft are always projected independently. Repaint on a layer switch,
 // before any edge is exposed, and at full resolution when motion ends.
 function positionTerrain(surface,rows,tr,extra,fast){
   const mobileMotion=compact&&fast;
   const following=compact&&!fast&&mode==='follow'&&r>MAIN_ROADS;
   let pad=0;
   if(mobileMotion){
     if(extent/r<.3)pad=clamp(Math.round(min(w,h)*.21),56,108)
   }else if(following)pad=32;
   else if(fast&&!hardware&&r>RETAIN_CANVAS)pad=clamp(Math.round(min(w,h)*.15),64,140);
   else if(hardware&&r>MAIN_ROADS)pad=clamp(Math.round(min(w,h)*.10),44,88);
   const view=surface.style;
   const key=[r>MAIN_ROADS,r>LOCAL_ROADS,r>18000,lean&&r>36000,districtTier(r),...extra.map(v=>v.id)].join('/');
   const p=terrainPose;
   if((fast||following)&&pad&&p&&p.surface===surface&&p.pad===pad&&
      p.rows===rows&&p.tr===tr&&p.key===key&&p.ratio===terrainRatio){
     const scale=r/p.r,tx=r*dot(east,p.front),ty=-r*dot(north,p.front);
     const a=scale*dot(east,p.east),b=-scale*dot(north,p.east);
     const e=-scale*dot(east,p.north),f=scale*dot(north,p.north);
     const shift=hypot(tx,ty),edge=(extent+shift)/r;
     const drift=shift*edge*edge*terrainRatio;
     const travel=shift+extent*hypot(1-a,b)+3;
     if(Math.abs(scale-1)<(mobileMotion?.13:!hardware?.085:.035)&&dot(front,p.front)>.9999&&
        drift<(mobileMotion?.85:.24)&&travel<pad*scale){
       const x=cx+tx-a*(cx+pad)-e*(cy+pad),y=cy+ty-b*(cx+pad)-f*(cy+pad);
       reusedTerrain=true;
       view.transform='matrix('+[a,b,e,f,x,y].join(',')+')';
       return true
     }
   }
   overscan=pad;
   const width=w+2*pad,height=h+2*pad;
   if(view.width!==width+'px'||view.height!==height+'px'){
     view.width=width+'px';view.height=height+'px';view.transformOrigin='0 0'
   }
   view.transform=pad?'translate3d('+(-pad)+'px,'+(-pad)+'px,0)':'none';
   if(pad)fov=Math.asin(min(1,(extent+1.42*pad)/r));
   terrainPose=pad?{surface,pad,rows,tr,key,east,north,front,r,ratio:terrainRatio}:null;
   return false
 }
 function paintTerrain(t,rows,tr,extra,fast){
   if(positionTerrain(gpu.surface,rows,tr,extra,fast))return;
   const pad=overscan;
   gpu.begin(w+2*pad,h+2*pad,cx+pad,cy+pad,r,terrainRatio,east,north,front,fov,t.sea);
   vectors(t,rows,tr,extra,fast);
   gpu.finish(r<max(w,h)*2)
 }
 function baseMap(fast=false){
   reusedTerrain=false;
   lean=compact&&fast&&lightMotion;
   tolerance=lean?2:fast?1.12:.26;
   if(!fast&&host.dataset.scale!==String(Math.round(r)))host.dataset.scale=Math.round(r);
   const mobileMotion=compact&&fast;
   terrainRatio=lean?1:mobileMotion?min(ratio,1.25):ratio;
   const t=palette,lod=mobileMotion?(r>4500?2:r>1050?1:0):(r>2100?2:r>510?1:0);
   // Request the next level before it is needed so zooming never waits on a download.
   want(1);
   if(r>1250)want(2);
   if(r>2300)want(4);
   if(r>5500&&Math.abs(wrap(lon-35*R))<.5&&Math.abs(lat-39*R)<.35)want(5);
   if(r>100000&&Math.abs(wrap(lon-35*R))<12*R&&lat>34*R&&lat<44*R)want(6);
   const extra=detail(lon,lat,r,w,h,!fast&&fetchTiles);
   const local=r>REGIONAL&&data[5]&&Math.abs(wrap(lon-35*R))<.5&&Math.abs(lat-39*R)<.35;
   const detailMode=extra.length?'online':local?'regional':'basic';
   if(host.dataset.detail!==detailMode)host.dataset.detail=detailMode;
   labels(extra,fast);
   hardware=false;
   if(gpu&&!gpu.failed&&!(compact&&slowOnMobile.has(gpu))){
     try{
       let rows;
       // Keep a complete lower level on screen during asynchronous uploads.
       for(let i=0;i<=2;i++)if(data[i]&&gpu.prepare(data[i])&&i<=lod)rows=data[i];
       const tr=data[5]&&gpu.prepare(data[5])&&local&&data[5];
       if(rows){
         hardware=true;
         paintTerrain(t,rows,tr,extra,fast);
         if(gpu.surface.hidden){
           gpu.surface.hidden=false;bg.hidden=true;
           bg.width=bg.height=1
         }
         return
       }
     }catch(e){hardware=false;gpu.fail()}
   }
   if(gpu&&bg.hidden){
     gpu.surface.hidden=true;bg.hidden=false;
     overscan=0;terrainPose=null
   }
   const level=!compact&&fast&&r>2100&&r<4300?1:lod;
   const rows=data[level]||data[min(level,1)]||data[0],tr=local&&data[5];
   // At high zoom reuse the full-resolution Canvas surface between wheel
   // events. The first still frame redraws all vectors at the exact scale.
   const retained=compact||fast&&r>RETAIN_CANVAS;
   if(retained){
     if(positionTerrain(bg,rows,tr,extra,fast))return
   }else if(bg.style.width){
     overscan=0;terrainPose=null;
     bg.style.width=bg.style.height=bg.style.transform=bg.style.transformOrigin=''
   }
   const pw=Math.round((w+2*overscan)*terrainRatio),ph=Math.round((h+2*overscan)*terrainRatio);
   if(bg.width!==pw)bg.width=pw;
   if(bg.height!==ph)bg.height=ph;
   c.setTransform(terrainRatio,0,0,terrainRatio,overscan*terrainRatio,overscan*terrainRatio);
   if(!fast||r<extent+1)c.clearRect(0,0,w,h);
   c.save();
   if(r<extent+1){c.beginPath();c.arc(cx,cy,r,0,TAU);c.clip()}
   c.fillStyle=t.sea;c.fillRect(-overscan,-overscan,w+2*overscan,h+2*overscan);
   if(rows){
     if(extra.length)tileGroups(extra);
     const level=[!!tr,r>1220,r>MAIN_ROADS,r>LOCAL_ROADS,extra.length?tileKey:''].join('|');
     preparePaths(fast&&!retained,rows,level);
     vectors(t,rows,tr,extra,fast);
     if(reuse)c.restore()
   }
   if(r<max(w,h)*2){
     const shade=c.createRadialGradient(cx-r*.12,cy-r*.15,r*.3,cx,cy,r);
     shade.addColorStop(0,'#ffdfbc03');shade.addColorStop(.65,'#0805020c');shade.addColorStop(.92,'#06040148');shade.addColorStop(1,'#040302a3');
     c.fillStyle=shade;c.fillRect(0,0,w,h)
   }
   c.restore();
   if(r<max(w,h)){c.strokeStyle='#dbc3a612';c.beginPath();c.arc(cx,cy,r-.5,0,TAU);c.lineWidth=1;c.stroke()}
 }
 const progress=()=>getProgress?getProgress():.54;
 function route(now){
   const t=palette,u=progress(),P=xy(point(u)),Q=xy(point(u+.00007));
   const start=xy(point(0)),end=xy(point(1)),small=min(w,h)<345;
   g.clearRect(0,0,w,h);g.save();
   paintNames(now);
   if(r<extent+1){g.beginPath();g.arc(cx,cy,r,0,TAU);g.clip()}
   g.lineCap='round';
   function line(first,last,dashed){
     if(first===last)return;
     const steps=Math.ceil((last-first)*d*110)+5;
     // Only issue visible segments. At street scale a transcontinental
     // route can put hundreds of thousands of dashed pixels off screen.
     g.beginPath();let on=false,px,py,mask,drawn=false,skip=0;
     for(let i=0;i<=steps;i++){
       const [x,y,v]=xy(point(first+(last-first)*i/steps));
       if(v<0){on=false;px=undefined;continue}
       const edge=(x< -20?1:x>w+20?2:0)|(y< -20?4:y>h+20?8:0);
       if(px!==undefined){
         if(mask&edge){
           if(dashed&&!drawn)skip+=hypot(x-px,y-py);
           on=false
         }else{
           if(!on)g.moveTo(px,py);
           g.lineTo(x,y);drawn=on=true
         }
       }
       px=x;py=y;mask=edge
     }
     if(!drawn)return;
     g.lineDashOffset=dashed?skip%8:0;
     g.setLineDash(dashed?[3,5]:[]);g.strokeStyle=t.path+(dashed?'c9':'ff');
     g.lineWidth=dashed?1.55:2.3;g.shadowColor=t.halo+'91';g.shadowBlur=dashed?0:6;g.stroke()
   }
   line(u,1,true);line(0,u,false);g.restore();
   for(const [code,p,q] of [[a,start,end],[b,end,start]]){
    if(!onScreen(p,35))continue;
    const [x,y]=p,[tx,ty]=airportLabel(p,q);
    g.save();g.fillStyle=t.path;g.strokeStyle=t.ink;g.lineWidth=2;
    g.beginPath();g.arc(x,y,4.7,0,TAU);g.fill();g.stroke();
    g.font='700 '+(small?11:13)+'px AirSans, system-ui, sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.lineWidth=3.5;g.strokeText(code,tx,ty);g.fillText(code,tx,ty);g.restore()
   }
   if(onScreen(P,30)){
    const size=min(small?.69:1,live?1:clamp(hypot(start[0]-end[0],start[1]-end[1])/90,.63,1)),resim=ucakResmi(t.mark||0);
    g.save();g.translate(P[0],P[1]);g.rotate(atan2(Q[1]-P[1],Q[0]-P[0])+pi/2);
    g.scale(size,size);
    if(resim.hazir){
     // Üyelik seviyesinin üstten çekilmiş uçağı. Gölgesi zemine, kanadın altına düşer.
     const b=live?68:50,cizim=resim.kontur;
     g.imageSmoothingQuality='high';
     g.save();g.shadowColor='#000b';g.shadowBlur=7*ratio;g.shadowOffsetX=5*size*ratio;g.shadowOffsetY=8*size*ratio;g.drawImage(cizim,-b/2,-b/2,b,b);
     g.shadowColor=t.halo+'80';g.shadowBlur=9*ratio;g.shadowOffsetX=g.shadowOffsetY=0;g.drawImage(cizim,-b/2,-b/2,b,b);g.restore();
    }else{
     g.shadowColor=t.halo;g.shadowBlur=10;
     g.fillStyle=t.plane;g.strokeStyle=t.ink+'88';g.lineWidth=.9;g.stroke(plane);g.fill(plane)
    }
    g.restore()
   }
 }
 function invalidate(){
   dirty=true;
   if(!stopped&&!raf){clearTimeout(idleFrame);raf=requestAnimationFrame(frame)}
 }
 function settle(){
   fetchTiles=false;clearTimeout(timer);
   timer=setTimeout(()=>{
     fetchTiles=true;
     if(!stopped&&zoom>=LOCAL_ROADS&&!pointers.size&&!wasFast)detail(lon,lat,zoom,w,h,true)
   },150)
 }
 const wrap=val=>atan2(sin(val),cos(val));
 const limit=v=>clamp(v,-pi*.499,pi*.499);
 function resize(){
   bounds=null;overscan=0;sheet=previousSheet=null;labelPose=cachePose=terrainPose=null;pathsByLayer.clear();
   w=host.clientWidth;h=host.clientHeight;if(!w||!h)return;
   // Bound both backing stores on high-DPI tablets. Reserve the actual timer rectangles.
   compact=phone.matches;
   ratio=max(1,min(window.devicePixelRatio||1,compact?2:2.5,sqrt((compact?1800000:3600000)/(w*h))));
   cx=w/2;cy=h/2;
   const side=live&&(w>1080||w>h&&(w>800||h<=580));
   panel=[];
   let left=0,top=0,bottom=h,right=live?52:0;
   if(live){
     for(const node of host.parentNode.querySelectorAll('.sa-display,.sa-instruments,#sa-messages')){
       const {x,y,width,height}=node.getBoundingClientRect();
       if(!width)continue;
       panel.push([x+width/2,y+height/2,width/2+8,height/2+8]);
       if(side)left=max(left,x+width);
       else if(node.id==='sa-messages')bottom=min(bottom,y);
       else if(y<h/2)top=max(top,y+height);
       else bottom=min(bottom,y)
     }
     if(compact){
       for(const node of host.parentNode.querySelectorAll('.sa-controls,.sa-dock')){
         const {x,y,width,height}=node.getBoundingClientRect();
         if(!width)continue;
         panel.push([x+width/2,y+height/2,width/2+6,height/2+6]);
         if(node.classList.contains('sa-dock')){if(!side)bottom=min(bottom,y)}
         else right=w-x+4
       }
     }
     if(side)cx=(left+w-(compact?right:54))/2;
     else cy=(top+bottom)/2
   }
   const spanX=max(48,min(cx-left,w-cx-right)),spanY=max(48,min(cy-top,bottom-cy)-(side?min(86,h*.21):0));
   focusW=spanX;focusH=spanY;
   base=live?min(spanX*.96,spanY*.94):min(w-cx,cx,h*.483)*.987;
   const fitX=live?(compact&&side?max(32,min(spanX*.78,spanX-47)):spanX*.78):min(cx,w-cx)*.71;
   const fitY=live?spanY*.74:h*.33;
   fit=max(base,min(42000,fitX/max(.001,Math.abs(xyEast())),fitY/max(.001,Math.abs(xyNorth()))));
   function xyEast(){return dot(unit(...point(0)),[-sin(mid[0]),cos(mid[0]),0])}
   function xyNorth(){return dot(unit(...point(0)),[-cos(mid[0])*sin(mid[1]),-sin(mid[0])*sin(mid[1]),cos(mid[1])])}
   if(view){
     // A new route keeps the previous camera. An untouched view glides to the new route.
     zoom=clamp(view.zoom,base*.68,210000);
     if(mode==='manual')zoomGoal=zoom;else zoomGoal=fit;
     view=null
   }
   else if(!zoom||mode==='route'||mode==='world')zoom=zoomGoal=mode==='world'?base:fit;
   const pw=Math.round(w*ratio),ph=Math.round(h*ratio);
   if(fg.width!==pw)fg.width=pw;
   if(fg.height!==ph)fg.height=ph;
   g.setTransform(ratio,0,0,ratio,0,0);
   invalidate();settle()
 }
 function inverse(x,y,radius){
   const u=(x-cx)/radius,v=(cy-y)/radius;
   if(u*u+v*v>.975)return null;
   const z=sqrt(1-u*u-v*v);
   return [lon+atan2(u,z*cos(lat)-v*sin(lat)),Math.asin(clamp(v*cos(lat)+z*sin(lat),-1,1))]
 }
 function anchorTo(x,y,before){
   if(!before)return;
   for(let j=0;j<2;j++){
     const after=inverse(x,y,zoom);if(!after)break;
     lon+=wrap(before[0]-after[0]);lat=limit(lat+before[1]-after[1])
   }
   toLon=lon;toLat=lat
 }
 function manual(){
   mode='manual';vx=vy=0;toLon=lon;toLat=lat;if(host.dataset.mode!==mode)host.dataset.mode=mode;settle();invalidate()
 }
 function magnify(f,x=cx,y=cy){
   const follow=mode==='follow';
   manual();if(follow){mode='follow';host.dataset.mode=mode;x=cx;y=cy}
   zoomGoal=clamp(zoomGoal*f,base*.68,210000);anchor=[x,y,inverse(x,y,zoom)]
 }
 function change(cmd){
   if(typeof cmd==='number'&&cmd)return magnify(cmd);
   manual();anchor=null;mode=cmd==='world'?'world':cmd==='follow'?'follow':'route';
   host.dataset.mode=mode;
   [toLon,toLat]=mode==='follow'?point(progress()):mid;
   zoomGoal=mode==='follow'?max(18000,zoom):mode==='world'?base:fit
 }
 function frame(now){
   raf=null;bounds=null;if(stopped||!w||!h)return;
   flushPinch();
   const elapsed=now-prev,dt=clamp(elapsed,1,42);prev=now;
   // Only measure a frame explicitly requested after a moving draw.
   // A pause between touch events is not evidence of slow rendering.
   if(checkMotion&&!document.hidden){
     slowFrames=elapsed>24&&elapsed<500?slowFrames+1:max(0,slowFrames-1);
     if(slowFrames>=3){
       if(hardware)slowOnMobile.add(gpu);
       else lightMotion=true;
       slowFrames=0;terrainPose=null;dirty=true
     }
   }
   checkMotion=false;
   const fraction=reduced?1:1-Math.exp(-dt/74);
   let moving=false;
   if(!pointers.size&&(Math.abs(vx)+Math.abs(vy))>.04){
     const drift=Math.exp(-dt/158);vx*=drift;vy*=drift;
     lon=toLon=lon-vx*dt/16/(zoom*max(.25,cos(lat)));lat=toLat=limit(lat+vy*dt/16/zoom);moving=dirty=true
   }
   if(mode==='follow')[toLon,toLat]=point(progress());
   const da=wrap(toLon-lon),db=toLat-lat;
   if((Math.abs(da)+Math.abs(db))*zoom>(mode==='follow'?.55:.12)){
     lon+=da*fraction;lat+=db*fraction;moving=dirty=true
   }
   if(Math.abs(zoom-zoomGoal)>max(.08,zoom*.00015)){
     zoom*=Math.pow(zoomGoal/zoom,fraction);
     if(anchor)anchorTo(...anchor);
     dirty=moving=true
   }
   const fast=pointers.size>0||(!reduced&&moving&&(mode!=='follow'||(Math.abs(da)+Math.abs(db))*zoom>3||Math.abs(zoom-zoomGoal)>1));
   if(dirty||wasFast!==fast){
     matrix();baseMap(fast);dirty=false;lastPaint=-1;wasFast=fast;
     checkMotion=compact&&fast&&!reusedTerrain&&(hardware||!lightMotion);
     if(!fast)slowFrames=0
   }
   if(transitioning||lastPaint===-1||Math.abs(progress()-lastPaint)*r*d>.16){
     lastPaint=progress();route(now)
   }
   if(fast&&fetchTiles)settle();
   if(moving||transitioning||checkMotion)raf=requestAnimationFrame(frame);
   else if(live)idleFrame=setTimeout(()=>{if(!stopped&&!raf)raf=requestAnimationFrame(frame)},mode==='follow'?32:90)
 }
 // All input samples within a display frame share the same layout.
 let bounds;
 const local=e=>{const b=bounds??=fg.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]};
 fg.addEventListener('wheel',e=>{
   e.preventDefault();e.stopPropagation();
   const dy=e.deltaY*(e.deltaMode===1?20:e.deltaMode===2?350:1);
   magnify(Math.exp(-clamp(dy*(e.ctrlKey?.009:.00285),-1.25,1.25)),...local(e))
 },{passive:false});
 fg.ondblclick=e=>magnify(2,...local(e));
 let lastPointer=0;
 fg.onpointerdown=e=>{
   if(e.button>1||pointers.size>=2)return;e.preventDefault();fg.setPointerCapture(e.pointerId);
   pointers.set(e.pointerId,local(e));manual();zoomGoal=zoom;anchor=null;lastPointer=e.timeStamp
 };
 // Apply both fingers together once per animation frame, around their geographic midpoint.
 let pinchStart=null;
 function flushPinch(){
   if(!pinchStart)return;
   const [x,y,size]=pinch(),[px,py,oldSize]=pinchStart;
   pinchStart=null;
   if(size<1||oldSize<1)return;
   const at=inverse(px,py,zoom);
   zoom=zoomGoal=clamp(zoom*size/oldSize,base*.68,210000);
   anchorTo(x,y,at);vx=vy=0
 }
 function pinch(){
   const [a,b]=[...pointers.values()];
   return [(a[0]+b[0])/2,(a[1]+b[1])/2,hypot(a[0]-b[0],a[1]-b[1])]
 }
 fg.onpointermove=e=>{
   const old=pointers.get(e.pointerId);if(!old)return;
   const p=local(e),multi=pointers.size===2;
   if(multi&&!pinchStart)pinchStart=pinch();
   pointers.set(e.pointerId,p);
   if(!multi){
     const dx=p[0]-old[0],dy=p[1]-old[1],dt=max(8,e.timeStamp-lastPointer);
     lon=toLon=lon-dx/(zoom*max(.25,cos(lat)));lat=toLat=limit(lat+dy/zoom);
     vx=.6*vx+.4*dx*16/dt;vy=.6*vy+.4*dy*16/dt
   }
   lastPointer=e.timeStamp;invalidate()
 };
 fg.onlostpointercapture=fg.onpointercancel=fg.onpointerup=e=>{
   flushPinch();if(!pointers.delete(e.pointerId))return;
   if(!pointers.size)settle();
   if(reduced||e.timeStamp-lastPointer>80||pointers.size)vx=vy=0;invalidate()
 };
 const observer=new ResizeObserver(resize);observer.observe(host);
 if(live)for(const node of host.parentNode.querySelectorAll('.sa-display,.sa-instruments,.sa-controls,.sa-dock,#sa-messages'))observer.observe(node);
 host.dataset.mode=mode;
 watchers.add(invalidate);resize();
 // Paint once immediately so a re-created map never shows an empty frame.
 if(w&&h&&data[0]){cancelAnimationFrame(raf);raf=null;prev=performance.now();frame(prev)}
 load().then(invalidate);
 document.fonts.ready.then(()=>{sheet=previousSheet=null;widths.clear();invalidate()});
 return {change,paint(mark){palette.mark=mark;invalidate()},view:()=>({lon,lat,zoom,mode}),stop(){if(stopped)return;stopped=true;window.StudoraTerrain?.release(gpu);sheet=previousSheet=null;names.clear();pathsByLayer.clear();watchers.delete(invalidate);clearTimeout(timer);clearTimeout(idleFrame);cancelAnimationFrame(raf);observer.disconnect()}}
}
window.StudoraAirMap={make,arc,passport,load};
// Start the compact world and place layers while the flight UI initializes.
load();
})();
