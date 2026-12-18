"""Studora kayıt anketi özeti: users/* belgelerindeki S.onb alanlarını sayar.
Yalnızca toplam sayılar yazılır; hiçbir kullanıcı adı veya kişisel veri çıktıya girmez."""
import json, os, urllib.request, urllib.parse, collections, datetime

TOKEN = os.environ["ACCESS_TOKEN"]
BASE = "https://firestore.googleapis.com/v1/projects/yks-takip-sistemi-2bdc8/databases/(default)/documents/users"

def page(tok=None):
    q = {"pageSize": "300", "mask.fieldPaths": "j"}
    if tok: q["pageToken"] = tok
    req = urllib.request.Request(BASE + "?" + urllib.parse.urlencode(q), headers={"Authorization": "Bearer " + TOKEN})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)

SRC = {"arkadas": "Arkadaşımdan", "instagram": "Instagram", "tiktok": "TikTok", "youtube": "YouTube", "google": "Google", "diger": "Diğer"}
MOOD = {"hazir": "Hazırım", "odak": "Dağınığım", "stres": "Çok stresliyim", "nereden": "Kayboldum"}
BLOCK = {"telefon": "Telefon", "erteleme": "Erteleme", "plan": "Plan yapamamak", "motivasyon": "Motivasyon", "gurultu": "Gürültü", "yalniz": "Yalnız çalışmak"}
SCN = {"l": "Kütüphane", "w": "Kar", "g": "Kamp", "p": "Paris", "s": "Sakura", "a": "Kuzey Işıkları", "k": "Klasik"}

users = withOnb = 0
src, src30, mood, block, scn = (collections.Counter() for _ in range(5))
cut = (datetime.date.today() - datetime.timedelta(days=30)).isoformat()
tok = None
while True:
    d = page(tok)
    for doc in d.get("documents", []):
        users += 1
        try:
            s = json.loads(doc["fields"]["j"]["stringValue"])
        except Exception:
            continue
        o = s.get("onb") or None
        if not isinstance(o, dict):
            continue
        withOnb += 1
        v = o.get("src") or "-"
        src[v] += 1
        if str(o.get("at") or "") >= cut:
            src30[v] += 1
        mood[o.get("mood") or "-"] += 1
        scn[o.get("scn") or "-"] += 1
        for b in o.get("block") or []:
            block[b] += 1
    tok = d.get("nextPageToken")
    if not tok:
        break

def table(title, c, names, total):
    rows = [f"### {title}", "", "| Seçenek | Kişi | Oran |", "|---|---:|---:|"]
    for k, n in sorted(c.items(), key=lambda x: (x[0] == "-", -x[1])):
        label = "Boş bıraktı" if k == "-" else names.get(k, k)
        rows.append(f"| {label} | {n} | %{round(100 * n / total) if total else 0} |")
    return "\n".join(rows) + "\n"

out = [f"## Studora kayıt anketi ({datetime.date.today():%d.%m.%Y})", "",
       f"- Toplam hesap: **{users}**",
       f"- Anketi gören (yeni kayıt akışıyla gelen) hesap: **{withOnb}**",
       f"- Son 30 günde kayıt olan: **{sum(src30.values())}**", "",
       table("Studora'yı nereden duydun?", src, SRC, withOnb),
       table("Son 30 gün: nereden duydun?", src30, SRC, sum(src30.values())),
       table("İlk sayaç teması", scn, SCN, withOnb),
       table("Bugün nasıl hissediyorsun?", mood, MOOD, withOnb),
       table("Seni en çok ne engelliyor? (birden fazla seçilebilir)", block, BLOCK, withOnb)]
text = "\n".join(out)
print(text)
# kısa özet notu (çalışmanın üst kısmında görünür)
kisa = ', '.join(f"{'Boş' if k=='-' else SRC.get(k,k)}: {n}" for k, n in src.most_common())
print(f"::notice title=Nereden duydun ({withOnb} cevap / {users} hesap)::{kisa or 'henüz cevap yok'}")
with open(os.environ.get("GITHUB_STEP_SUMMARY", "/dev/null"), "a") as f:
    f.write(text)
