"""Prepare the desktop client from the pinned checkout without changing the site."""
from pathlib import Path
import re
import shutil
import sys
import urllib.request

HERE = Path(__file__).resolve().parent
SRC = HERE.parent / 'client'
WEB = HERE / 'ui'
preview = '--preview' in sys.argv

def put(path, data):
    dest = WEB / path
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(data, encoding='utf-8')

def edit(path, old, new):
    src = (WEB / path).read_text('utf-8')
    if old not in src:
        raise ValueError('Missing desktop integration point in ' + path + ': ' + old[:60])
    put(path, src.replace(old, new))

def allowed(p):
    if p.name in ('sw.js','air-frame-check.html'): return False
    if len(p.parts)==1:
        return p.name in ('index.html','manifest.webmanifest') or p.suffix in ('.png','.js','.css','.svg')
    if p.parts[0] == 'yilbasi-2027':
        return len(p.parts)==2 and (p.name=='index.html' or p.suffix in ('.js','.css','.woff2','.mp3','.webp'))
    if p.parts[0] not in ('air','bilgi','fonts','snd','themes','img','fc'): return False
    if 'mobile' in p.parts or ('kutuphane' in p.parts and p.stem != 'pc'): return False
    return p.suffix in ('.js','.css','.txt','.woff2','.mp3','.mp4','.part0','.part1','.webp','.png','.jpg','.svg','.wav','.bin')

if WEB.exists(): shutil.rmtree(WEB)
for source in SRC.rglob('*'):
    relative = source.relative_to(SRC)
    if source.is_file() and not source.is_symlink() and allowed(relative):
        (WEB/relative).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, WEB / relative)
for name in ('index.html','ozet.js','ozet.css','ozet.mp3','dm.woff2','dm-ext.woff2',
             'candy.webp','tree.webp','disco.webp','star.webp','phone.webp','heart.webp','peony.webp','ball.webp'):
    asset = WEB / 'yilbasi-2027' / name
    if not asset.is_file() or not asset.stat().st_size:
        raise ValueError('Missing year-end summary asset: ' + name)
for path in ('desktop.js','desktop.css','pc.js'):
    shutil.copyfile(HERE / path, WEB / path)

page = (WEB/'index.html').read_text('utf-8')
page = re.sub(r'<link rel="(?:preconnect|dns-prefetch|manifest)"[^>]*>', '', page)
sdk = re.findall(r'https://www\.gstatic\.com/firebasejs/[0-9.]+/firebase-[a-z-]+\.js',page)
if len(sdk)!=3: raise ValueError('Firebase SDK list changed')
for url in sdk:
    name = 'sdk/' + url.rsplit('/', 1)[-1]
    if not preview:
        with urllib.request.urlopen(url, timeout=50) as response:
            data = response.read()
        if len(data)<5000 or b'firebase' not in data or b'<html' in data[:1000].lower():
            raise ValueError('Unexpected SDK response for ' + name)
        (WEB / 'sdk').mkdir(exist_ok=True)
        (WEB / name).write_bytes(data)
    page=page.replace(url,name)

# The WebView2 profile survives updates. Refresh the desktop variants of changed scripts.
page=re.sub(r'((?:src=")(?:app|profile|ses|mola|timer|timerthemes|sayacsade|tpip|tfloat|air/connect)\.js\?v=\d+)"',
            r'\1&desktop=4"', page)
page=page.replace('</head>', '<link rel="stylesheet" href="desktop.css?v=3"><script src="desktop.js?v=5"></script><script src="pc.js?v=4"></script></head>')
page=page.replace('<div id="dots"', '<a id="desk-local" href="local.html#calisma">Çevrimdışı çalış</a><div id="dots"')
page=page.replace('href="Studora.apk" download="Studora.apk"','hidden')
put('index.html',page)
put('panel.html','<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>Studora</title></head><body id="desk-panel"></body></html>')
edit('config.js','authDomain: "studora.com.tr"', 'authDomain: "yks-takip-sistemi-2bdc8.firebaseapp.com"')
edit('app.js', "if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));",'')
edit('app.js', "function write(){const run=", """function write(){
  if (window.studoraLocal) {
    if (S && dirty) {
      try { localStorage.setItem('studora.windows.local.v1', JSON.stringify(S)); dirty=false }
      catch { toast('Bu bilgisayara kayıt yapılamadı. Depolama alanını kontrol et.') }
    }
    return Promise.resolve()
  }
  const run=""")
edit('app.js','function save(){dirty=true;', 'function save(){dirty=true;if(window.studoraLocal){write();return}')
edit('app.js',"const c=window.firebaseConfig;", "if(window.studoraLocal)return; const c=window.firebaseConfig;")
edit('app.js','function route(first){',"""function route(first){
  if(window.studoraLocal && location.hash!=='#calisma') history.replaceState(null,'','#calisma');""")
# Use the existing timer, not another timer implementation or a test account.
local=re.sub(r'<script defer src="(?:sdk/[^"]+|(?:tour|errlog|auth|airintro|air/connect|davet|config|winter|verified|inv|msgpop|giphy)\.js[^"]*)"></script>', '', page)
local=local.replace('<head>', '''<head><meta http-equiv="Content-Security-Policy" content="default-src 'self' blob: data:; connect-src 'self' blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline' blob:; frame-src 'none'; form-action 'none'; object-src 'none'">''')
local=local.replace('<body>', '<body><div id="local-head"><a href="index.html" id="desk-account">Hesabıma dön</a><span>Çevrimdışı · Kayıtlar yalnızca bu bilgisayarda</span></div>')
local=local.replace('if(localStorage.getItem("studora_sess")==="1")','if(false)')
put('local.html',local)
for file in ['tfloat.js','tpip.js','rooms.js']:
    edit(file,'documentPictureInPicture','studoraWindowsPanels')
    edit(file,'studoraWindowsPanels.requestWindow({',"studoraWindowsPanels.requestWindow({kind:'"+('room' if file=='rooms.js' else 'timer')+"',")
    if file != "tfloat.js": edit(file,'Chrome veya Edge’i güncel tut','Studora’yı yeniden açıp tekrar dene')
for file in ['tfloat.js','tpip.js','rooms.js','sayacsade.js']:
    edit(file,'Site dışına çıkar' if file in ['rooms.js','sayacsade.js'] else 'Sayacı site dışına çıkar',
              'Ayrı pencereye çıkar' if file in ['rooms.js','sayacsade.js'] else 'Sayacı ayrı pencereye çıkar')
# The desktop panel owns the clock only while it is visible.
edit('app.js', "if(S){clock();cd()}else pillUpd()", "if(S){if(!window.tfOwnsClock?.())clock();if(!document.hidden)cd()}else pillUpd()")
edit('profile.js', '  pubCs();pubRec();', '  if(!window.studoraLocal){pubCs();pubRec()}')
edit('tpip.js', """async function open(){
  if(act||!S||!CAN)return;""", """let opening=false;
async function open(){
  if(act||opening||!S||!CAN)return;
  opening=true;""")
edit('tpip.js', "console.warn('PiP',e);toast(", "console.warn('PiP',e);if(e.name!=='AbortError')toast(")
edit('tpip.js', """}
function go(){if(act)""", """  finally{opening=false}
}
function go(){if(act)""")

# Read the selected type even when its card has moved out of #p-calisma.
edit('sayacsade.js', """  function choose(type){
    card.classList.toggle('tr-wide',type===2);""", """  let selected=1;
  function applyType(){
    card.classList.toggle('tr-wide',selected===2);
    if(card.dataset.timerType!==String(selected))card.dataset.timerType=String(selected);
  }
  window.studoraTimerType={get wide(){return selected===2},apply:applyType};
  function choose(type){
    selected=type;applyType();""")
edit('air/connect.js', "!!document.querySelector('#p-calisma .tr-wide')",
     "window.studoraTimerType?.wide??!!document.querySelector('.tcard.tr-wide')")
edit('timer.js', "paintRing(svgA,st);trackSegs(svgA,st.mode==='p');",
     "if(!card.classList.contains('tr-wide')){paintRing(svgA,st);trackSegs(svgA,st.mode==='p')}")

# Keep the site's in-app controls and the same .tf node. Substitute only window
# management, measurement and drag handling for WebView2.
floating=(WEB/'tfloat.js').read_text('utf-8')
start=floating.index('function layout(){')
move=floating.index('function startMove(e)',start)
sync=floating.index('function syncPip(){',move)
end=floating.index('openBtn.onclick=open;',sync)
panel=(HERE/'timer-panel.js').read_text('utf-8')
put('tfloat.js',floating[:start]+panel+floating[move:sync]+floating[end:])
edit('tfloat.js', "[pinB,xBtn]", "[pipBtn,pinB,xBtn]")
edit('tfloat.js', "const paintBrk=()=>{if(!S)return;const on=!!S.brk;", """let lastBreak='';
  const paintBrk=()=>{if(!S)return;const on=!!S.brk;
    const key=[!!S.run,on,bmin()].join('/');
    if(lastBreak===key)return;
    lastBreak=key;
    """)
edit('tfloat.js', "const brkT=setInterval(paintBrk,1000);paintBrk();","paintBrk();")
edit('tfloat.js', """rowsHome,brkT};
  card.before(hold);scale.append(card);openBtn.hidden=true;
  document.body.append(root);""","""rowsHome,paintBrk};
  scale.style.width=base+'px';
  card.before(hold);document.body.append(root);
  moveCard(scale);openBtn.hidden=true;""")
edit('tfloat.js', "if(window.ResizeObserver){F.ro=new ResizeObserver(()=>layout());F.ro.observe(card)}",
     "watchSize(F,window);")
edit('tfloat.js', "F=null;clearInterval(f.brkT);","F=null;")
edit('tfloat.js', "f.hold.replaceWith(card);","moveCard(f.hold.parentNode,f.hold);f.hold.remove();")
edit('tfloat.js', "if(F){if(F.base>innerWidth-16)", "if(F&&!F.pw&&innerWidth>16){if(F.base>innerWidth-16)")
edit('tfloat.js', "!(window.auth&&auth.currentUser)", "!auth?.currentUser")
edit('tfloat.js', "window.auth&&auth.currentUser&&card.isConnected",
     "(window.studoraLocal||auth?.currentUser)&&card.isConnected")

# Preserve the playing scene on same-document moves. Give the other document
# time to reuse the two-part MP4 before the last reference is released.
edit('timerthemes.js', " connectedCallback(){", " connectedMoveCallback(){}\n connectedCallback(){")
edit('timerthemes.js', " item.users++;", " clearTimeout(item.expire);item.users++;")
edit('timerthemes.js', """  clips.delete(url);
  item.request.abort();
  if(item.src)URL.revokeObjectURL(item.src)""", """  item.expire=setTimeout(()=>{
   if(item.users||clips.get(url)!==item)return;
   clips.delete(url);
   item.request.abort();
   if(item.src)URL.revokeObjectURL(item.src)
  },1000)""")
edit('timerthemes.js', "set:{telefon:852/1846,'tablet-dikey':852/1136,'tablet-yatay':1364/1024,pc:1536/864}", "set:{pc:1536/864}")
clip=(WEB/'timerthemes.js').read_text('utf-8')
put('timerthemes.js', re.sub('const desktop=matchMedia.*?;', 'const desktop=true;', clip, count=1, flags=re.S))
if not preview:
    for path in re.findall(r'<(?:link|script) [^>]*(?:src|href)="([^"]+)"', page):
        if not (WEB / path.split('?')[0]).is_file(): raise ValueError('Unbundled resource: '+path)
    for path in ('themes/focus/video/kar.mp4.part1','themes/focus/video/kutuphane/pc.mp4','air/map6.bin','logo.png'):
        if not (WEB / path).is_file(): raise ValueError('Missing resource '+path)
print('Desktop client:',sum(f.stat().st_size for f in WEB.rglob('*') if f.is_file()),'bytes')

# Windows controls use the same handlers as the timer. Save a small local checkpoint
# between commits without adding extra remote writes on each tick.
edit('app.js','function enter(){','function enter(){window.studoraPC.recover();')
edit('app.js','function clock(){pillUpd();','function clock(){window.studoraPC.sync();pillUpd();')
edit('app.js','function save(){dirty=true;', 'function save(){dirty=true;window.studoraPC.checkpoint(true);')
edit('app.js','ver=base+1;frPub()', 'ver=base+1;window.studoraPC.checkpoint(true);frPub()')
edit('app.js','await auth.signOut();try{localStorage.removeItem(\'studora_sess\')',
              'await auth.signOut();window.studoraPC.cleanExit();try{localStorage.removeItem(\'studora_sess\')')
edit('app.js',"if(S&&S.run){const s=Math.floor(runMs()/1000);$('#pt').textContent=",
              "if(on&&!document.hidden){const s=Math.floor(runMs()/1000);$('#pt').textContent=")
edit('mola.js',"if(!window.ODAK&&typeof notify==='function')notify('Mola zamanı',",
               "if(window.studoraPC)window.studoraPC.notify('break-ready');else if(!window.ODAK&&typeof notify==='function')notify('Mola zamanı',")
edit('mola.js','end(onTime);toast(', "end(onTime);window.studoraPC.notify('break-ended');toast(")
edit('timer.js',"if(typeof notify==='function'&&document.hidden)notify(", "if(!window.studoraPC&&typeof notify==='function'&&document.hidden)notify(")
edit('ses.js','painters.add(draw);draw();tools.prepend(b)',
              'painters.add(draw);b.release=()=>painters.delete(draw);draw();tools.prepend(b)')
edit('tfloat.js','f.root.remove();openBtn.hidden=false',
                 "f.root.querySelector('.tf-amb')?.release?.();f.root.remove();openBtn.hidden=false")
edit('timerthemes.js',"document.querySelectorAll('#sw-chips button').forEach(",
                      "if(mounted!==t)document.querySelectorAll('#sw-chips button').forEach(")
