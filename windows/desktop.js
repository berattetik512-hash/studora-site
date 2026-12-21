(() => {
'use strict';
const local = location.pathname === '/local.html';
window.studoraLocal = local;
if (local) document.documentElement.classList.add('desktop-local');
const send = command => window.chrome?.webview?.postMessage(command);
const panels = new Map();
const get = k => { const w = panels.get(k); return w && !w.closed ? w : null; };
window.studoraWindowsPanels = {
  get,
  async requestWindow({kind, width, height}) {
    if (!['timer','room'].includes(kind)) throw Error('Unknown panel');
    if (get(kind)) return get(kind);
    const w = window.open('panel.html','Studora_'+kind,
        'popup,width='+Math.round(width)+',height='+Math.round(height));
    if (!w) throw Error('No window');
    for(let n=0;n<120 && !w.closed && !w.document.getElementById('desk-panel');n++)
      await new Promise(resolve=>setTimeout(resolve,50));
    if(w.closed || !w.document.getElementById('desk-panel')) { w.close(); throw Error('Panel timeout'); }
    panels.set(kind,w);
    if (kind === 'timer') {
      w.addEventListener('pointerdown', e => {
        if (!e.isTrusted || e.button !== 0 || e.target.closest('button,input,select,textarea,a,label,[role=button],.tf-tools,.tf-menu,.tf-brk,.tf-bp,.tf-chips')) return;
        const view = e.target.closest('.tf-view');
        if (!view) return;
        e.preventDefault();
        const rect = view.getBoundingClientRect();
        send(rect.right-e.clientX < 24 && rect.bottom-e.clientY < 24 ? 'size-timer' : 'move-timer');
      },true);
    }
    w.addEventListener('pagehide', () => panels.delete(kind), {once:true});
    w.addEventListener('keydown', e => { if (e.key === 'Escape') w.close(); });
    return w;
  },
  detach(kind) {
    const w = get(kind);
    if (w) w.dispatchEvent(new w.Event('pagehide'));
    panels.delete(kind);
  }
};
window.addEventListener('pagehide', () => {
  for(const w of panels.values()) { try { w.close(); } catch {} }
  panels.clear();
});
window.addEventListener('keydown', e => {
  if (e.key === 'F11') { e.preventDefault(); e.stopImmediatePropagation(); send('toggle'); }
  if (e.key === 'Escape' && !document.fullscreenElement && !document.querySelector('.sheet.open,.sh.open,.tf-menu:not([hidden]),.tr-full,.shade.on,.popup.open')) send('window');
  if (e.ctrlKey && e.shiftKey && e.code==='KeyM') {
    e.preventDefault(); if (typeof S !== 'undefined' && S) window.tPip?.();
  }
}, true);
addEventListener('DOMContentLoaded', () => {
  const box = document.createElement('div');
  box.id = 'desk-controls';
  for (const [cmd,title,d] of [
      ['min','Simge durumuna küçült','M3 8h10'],
      ['toggle','Tam ekranı değiştir (F11)','M2 6V2h4m4 0h4v4m0 4v4h-4m-4 0H2v-4'],
      ['close','Studora’yı kapat','M3 3l10 10M13 3 3 13']]) {
    const b=document.createElement('button');
    b.type='button'; b.title=title; b.setAttribute('aria-label',title);
    b.innerHTML='<svg width="15" height="15" viewBox="0 0 16 16" stroke="currentColor" stroke-width="1.6" fill="none"><path d="'+d+'"/></svg>';
    b.onclick=()=>send(cmd); box.append(b);
  }
  document.body.append(box);
  if (!local) return;
  if (location.hash !== '#calisma') history.replaceState(null,'','#calisma');
  const raw=localStorage.getItem('studora.windows.local.v1');
  S = raw ? full(JSON.parse(raw)) : fresh('Çevrimdışı');
  S.tour=3; S.dv='p'; U='offline';
  document.documentElement.classList.remove('boot');
  enter();
  document.getElementById('desk-account').onclick=e=>{
    if (S.run) { e.preventDefault(); toast('Hesabına dönmeden önce çalışmanı bitirip kaydet.'); return; }
    if(dirty) { write(); if(dirty)e.preventDefault(); }
  };
});
})();
