// Destination artwork and the stamp share no timer or reward state.
(()=>{
'use strict';
const A=window.StudoraAirData.airports;
const postcards={IST:'air/istanbul.webp?v=1',FCO:'air/rome.webp?v=1'};
/* City illustrations, generated locally from the destination and its existing passport engraving. */
function panorama(c){
 const {lat,lon,iso}=A[c];
 let seed=Math.abs(Math.round(lat*10537+lon*3331))|0;
 function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 const monument='CDG HND JFK CAI LHR AMS ATH GIG SYD DXB BCN CPH VIE GMP KEF BUD KUL SOF PRG SIN TLL TBS ZAG HEL RIX BKK CPT'.split(' ').includes(c);
 const high='DXB BOS LAX JFK SYD MEL GRU JNB YUL YYZ HND ITM KUL SIN GMP BKK'.split(' ').includes(c);
 const port='LAX HEL SKG ATH JTR JMK VAR ADB AYT BJV BCN SYD MEL CPH CPT GIG LHR TLL RIX SIN DXB AMS'.split(' ').includes(c);
 const midnight=lat>54,desert=['CAI','DXB','NAV','KYA','EZS'].includes(c);
 const palette=midnight?['#282727','#695344','#d98b63','#ffbb81']:desert?['#332c28','#a75534','#ff9853','#ffdf95']:['#292827','#765342','#f07c59','#ffce85'];
 const colors=palette.map((s,i)=>'<stop offset="'+[0,.36,.74,1][i]+'" stop-color="'+s+'"/>').join('');
 let out='<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="920" viewBox="0 0 1600 920"><defs><linearGradient id="sky" x2="0" y2="1">'+colors+'</linearGradient><radialGradient id="sun"><stop stop-color="#fff19c" stop-opacity=".84"/><stop offset=".31" stop-color="#ffaf4d" stop-opacity=".36"/><stop offset="1" stop-color="#ffbd81" stop-opacity="0"/></radialGradient><linearGradient id="sea" x2="0" y2="1"><stop stop-color="#876142"/><stop offset="1" stop-color="#1c1b1b"/></linearGradient></defs><path fill="url(#sky)" d="M0 0H1600V610H0Z"/>';
 const circ=(x,y,r,fill)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
 for(let i=0;i<135;i++)out+=circ(Math.floor(rnd()*1600),Math.floor(rnd()*245),rnd()>.7?1:.55,'#ffeac7');
 const sunX=946+Math.round(rnd()*76);
 out+=circ(sunX,325,312,'url(#sun)')+circ(sunX,325,56,'#ffedac');
 for(let i=0;i<42;i++){
  const x=Math.floor(rnd()*1700)-100,y=Math.floor(rnd()*345)+40,w=24+Math.floor(rnd()*203);
  out+='<path fill="#ffd5a7" opacity="'+(.03+.14*rnd()).toFixed(2)+'" d="M'+x+' '+y+'q'+(w>>1)+' -'+Math.floor(3+rnd()*25)+' '+w+' 0Z"/>'
 }
 for(let j=0;j<4;j++){
  let d='M-20 590';
  const m=30+rnd()*60,phase=rnd()*6;
  for(let x=-20;x<1660;x+=17)d+='L'+x+' '+Math.round(384+j*49-m*Math.sin(phase+x/141)*(port?.52:1)-Math.sin(x/49+phase)*21-rnd()*14);
  out+='<path fill="'+['#b46b51','#925744','#714535','#4b352d'][j]+'" d="'+d+'V630H-20Z"/>'
 }
 const town=(floor,tall,shade,step)=>{
  let x=-3,t='';
  while(x<1600){
   const w=Math.round(9+rnd()*step),h=12+Math.round(tall*(.1+rnd()*.9)*(high?1.6:.82)),y=floor-h;
   const roof=high?'h'+w:'l'+(w>>1)+' -'+(w>>2)+'L'+(x+w)+' '+y;
   t+='<path fill="'+shade+'" d="M'+x+' '+floor+'V'+y+roof+'V'+floor+'Z"/>';
   if(high&&rnd()>.5)t+='<path stroke="'+shade+'" stroke-width="2" d="M'+(x+6)+' '+y+'v-18"/>';
   for(let v=y+6;v<floor-4;v+=9)for(let z=x+4;z<x+w-3;z+=7)if(rnd()>.85)t+='<path stroke="'+(rnd()>.47?'#e28058':'#ffd27e')+'" stroke-width="2.5" d="M'+z+' '+v+'v3"/>';
   x+=w-1
  }
  return t
 };
 out+=town(588,132,'#50382e',19);
 if(monument){
  out+='<g transform="translate(862 125) scale(4.15)" color="#362822" stroke-linecap="round" stroke-linejoin="round">'+(window.StudoraAirStamps.silhouette?.(iso)||'')+'</g>'
 }else if(c==='YYZ'){
  out+='<path fill="#272220" d="M1136 550l18-266-27-18v-10l27-7 5-149 6 149 28 7v10l-29 18 19 266Z"/>'
 }else if(c==='NAV'){
  for(let i=0;i<7;i++){
   const x=Math.round(710+rnd()*700),y=Math.round(100+rnd()*250);
   out+='<g transform="translate('+x+' '+y+') scale('+(rnd()+.36).toFixed(2)+')"><path fill="#562e1e" d="M-7 40C-12 28-39 3-31-18Q-24-39 0-39T31-18C39 3 12 28 7 40ZM-7 46H7V55H-7Z"/><path fill="#cf5943" d="M0 40Q-40-21 0-39Q40-21 0 40"/></g>'
  }
 }
 out+=town(600,102,'#302622',25)+town(621,65,'#201e1d',33);
 if(port){
  out+='<path fill="url(#sea)" d="M0 620H1600V920H0Z"/>';
  for(let i=0;i<510;i++){
   const x=Math.floor(rnd()*1600),y=Math.floor(rnd()*306)+620;
   out+='<path stroke="'+(Math.abs(x-sunX)<85?'#ffc777':'#f9a47e')+'" stroke-width="2" opacity="'+(rnd()*.61).toFixed(2)+'" d="M'+x+' '+y+'h'+Math.floor(4+rnd()*48)+'"/>'
  }
 }else out+='<path fill="#201e1d" d="M0 614H1600V920H0Z"/>'+town(778,170,'#1c1b19',43)+town(940,246,'#141413',80);
 out+='</svg>';return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(out)
}


const image=c=>postcards[c]||panorama(c);
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
let context,clip,loading,source,frame,scene,audible=true;
function prepare(){
 // Fetch only on landing. Decoding and audio activation don't block the UI.
 loading??=fetch('air/stamp.wav?v=1').then(r=>{
   if(r.ok)return r.arrayBuffer()
 }).catch(()=>null);
}
function prime(){
 try{
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   context??=new Audio({latencyHint:'interactive'});
   if(context.state!=='running')context.resume().catch(()=>{});
   if(!clip)loading.then(bytes=>{
     if(bytes&&!clip)context.decodeAudioData(bytes.slice(0),buffer=>clip=buffer,()=>{})
   })
 }catch{}
}
function silence(){
 if(!source)return;
 source.stop();source.disconnect();source=null
}
function sound(on){
 audible=on;
 if(!on)silence();
 else if(scene)prime()
}
function stop(){
 cancelAnimationFrame(frame);
 document.removeEventListener('visibilitychange',visibility);
 silence();scene=null;
 if(context?.state==='running')context.suspend().catch(()=>{})
}
function visibility(){
 if(!scene)return;
 if(document.hidden){
   cancelAnimationFrame(frame);silence()
 }else{
   if(audible&&!scene.struck)prime();
   scene.last=performance.now();frame=requestAnimationFrame(draw)
 }
}
function schedule(remaining){
 if(source||!audible||context?.state!=='running'||remaining<0||remaining>440)return;
 if(!clip&&remaining>180)return;
 // Align audible output with the first frame of contact, including device latency.
 const delay=(context.baseLatency||0)+(context.outputLatency||0);
 const at=context.currentTime+Math.max(0,remaining/1000-delay);
 if(clip){
   source=context.createBufferSource();source.buffer=clip;source.connect(context.destination);
   source.start(at)
 }else{
   // A slow or offline fetch must never cause a second, late strike.
   const gain=context.createGain();
   gain.gain.setValueAtTime(.44,at);gain.gain.exponentialRampToValueAtTime(.001,at+.12);
   source=context.createOscillator();source.type='triangle';
   source.frequency.setValueAtTime(210,at);source.frequency.exponentialRampToValueAtTime(49,at+.075);
   source.connect(gain).connect(context.destination);source.start(at);source.stop(at+.13)
 }
}
const clamp=n=>Math.min(1,Math.max(0,n));
const smooth=x=>x*x*(3-2*x);
function draw(now){
 if(!scene||document.hidden)return;
 const s=scene;
 if(!s.paper.isConnected)return stop();
 s.time+=Math.max(0,now-s.last);s.last=now;
 const t=s.time,delta=t-s.strike;
 if(!s.struck)schedule(-delta);
 if(!s.simple){
   const turn=smooth(clamp((t-160)/850));
   s.paper.style.setProperty('--opened',turn);
   const down=clamp((delta+370)/370),up=clamp((delta-88)/395);
   const height=1-down*down+up*(2-up);
   const pressure=Math.sin(Math.PI*clamp(delta/100));
   // The handle foreshortens as the die meets the paper, then lifts away.
   s.press.style.opacity=clamp(down*3)*(1-smooth(up));
   s.press.style.transform='translate('+(height*16)+'%,'+(-height*49)+'%) rotate('+(-9+height*13)+'deg) scale('+(1+height*.46-pressure*.025)+')';
   s.press.style.setProperty('--lift',height);
   s.press.style.setProperty('--pressure',pressure)
 }
 if(delta>=0&&!s.struck){
   s.struck=true;
   s.paper.classList.add('pressed');
   s.box.classList.add('rewarded');
   s.box.querySelector('.seal-ink').inert=false;
   if(document.activeElement===s.root)s.box.querySelector('h2').focus({preventScroll:true})
 }
 if(delta<(s.simple?400:500)){frame=requestAnimationFrame(draw);return}
 s.press.hidden=true;
 stop()
}
function open(root,on){
 const box=root.querySelector('.collector');
 if(!box?.hidden)return;
 const simple=reduced.matches;
 const blurb=root.querySelector('.blurb');
 if(blurb.contains(document.activeElement))root.focus({preventScroll:true});
 blurb.inert=true;
 box.hidden=false;
 box.querySelector('h2').tabIndex=-1;
 root.querySelector('main').classList.add('show-book');
 root.scrollTop=0;
 scene={root,box,simple,time:0,last:performance.now(),strike:simple?330:1420,struck:false,
        paper:box.querySelector('.folio'),press:box.querySelector('.seal-press')};
 sound(on);
 document.addEventListener('visibilitychange',visibility);
 frame=requestAnimationFrame(draw)
}
window.StudoraArrival={image,panorama,isPhoto:c=>!!postcards[c],open,prepare,sound,stop};
})();
