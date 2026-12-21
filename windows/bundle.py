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
    if p.parts[0] not in ('air','fonts','snd','themes','img','fc'): return False
    if 'mobile' in p.parts or ('kutuphane' in p.parts and p.stem != 'pc'): return False
    return p.suffix in ('.js','.css','.txt','.woff2','.mp3','.mp4','.part0','.part1','.webp','.png','.jpg','.svg','.wav','.bin')

if WEB.exists(): shutil.rmtree(WEB)
for source in SRC.rglob('*'):
    relative = source.relative_to(SRC)
    if source.is_file() and not source.is_symlink() and allowed(relative):
        (WEB/relative).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, WEB / relative)
for path in ('desktop.js','desktop.css'):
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

page=page.replace('</head>', '<link rel="stylesheet" href="desktop.css"><script src="desktop.js"></script></head>')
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
edit('tfloat.js', 'const s=Math.max(.2,', '''const ratio=Math.round(1000*ch/F.base);
    if(F.winRatio!==ratio){F.winRatio=ratio;window.chrome?.webview?.postMessage('timer-ratio:'+ratio)}
    const s=Math.max(.2,''')
edit('tfloat.js', 'F.pw=w;patchDoc(d);', '''F.winRatio=0;F.pw=w;patchDoc(d);
  ex.textContent+='.tf-pip .tf-scale>.tf-card{cursor:move!important}.tf-pip .tf-view::after{content:"";position:absolute;right:0;bottom:0;width:24px;height:24px;z-index:8;cursor:nwse-resize}';
  const back=F.root.querySelector('[aria-label="Sayacı ayrı pencereye çıkar"]');
  if(back){back.title='Uygulamaya geri al';back.setAttribute('aria-label',back.title)}''')
edit('tfloat.js', "f.root.classList.remove('tf-pip');", "f.root.classList.remove('tf-pip'); const back=f.root.querySelector('[aria-label=\"Uygulamaya geri al\"]');if(back){back.title='Ayrı pencereye çıkar';back.setAttribute('aria-label','Sayacı ayrı pencereye çıkar')}")
edit('tfloat.js', "[pinB,xBtn]", "[pipBtn,pinB,xBtn]")
edit('tfloat.js', "d.body.append(F.root);", "d.body.append(F.root); window.chrome?.webview?.postMessage('min');")
edit('timerthemes.js', "set:{telefon:852/1846,'tablet-dikey':852/1136,'tablet-yatay':1364/1024,pc:1536/864}", "set:{pc:1536/864}")
clip=(WEB/'timerthemes.js').read_text('utf-8')
put('timerthemes.js', re.sub('const desktop=matchMedia.*?;', 'const desktop=true;', clip, count=1, flags=re.S))
if not preview:
    for path in re.findall(r'<(?:link|script) [^>]*(?:src|href)="([^"]+)"', page):
        if not (WEB / path.split('?')[0]).is_file(): raise ValueError('Unbundled resource: '+path)
    for path in ('themes/focus/video/kar.mp4.part1','themes/focus/video/kutuphane/pc.mp4','air/map6.bin','logo.png'):
        if not (WEB / path).is_file(): raise ValueError('Missing resource '+path)
print('Desktop client:',sum(f.stat().st_size for f in WEB.rglob('*') if f.is_file()),'bytes')
