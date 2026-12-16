/* Studora: odak modu. Açıkken mesaj bildirimleri, rozet sayıları ve ödül/seviye uyarıları susar. Ayar bu cihazda tutulur. */
(()=>{
const cb=h('input',{type:'checkbox'});
const row=h('label',{class:'row fr'},[h('span',{},[roomIcon('goal'),' Odak modu',h('small',{class:'mut',style:'display:block;font-size:13px',text:'Bildirim ve uyarıları sustur'})]),h('span',{class:'sw'},[cb,h('i')])]);
$('#pomo').closest('.row').after(row);
const set=v=>{window.ODAK=v;cb.checked=v;document.documentElement.classList.toggle('odak',v);if(v)document.title='Studora'};
try{set(localStorage.getItem('odak')==='1')}catch(e){set(false)}
cb.onchange=()=>{set(cb.checked);try{localStorage.setItem('odak',cb.checked?'1':'0')}catch(e){}toast(cb.checked?'Odak modu açık':'Odak modu kapalı')};
const t0=toast;toast=function(m){if(window.ODAK&&/^(🎁|🎉)/.test(m))return;t0(m)};
})();
