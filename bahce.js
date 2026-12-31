/* Studora • Odak Bahçesi */
(() => {
  const ST = ["Tohum", "Filiz", "Çalı", "Fidan", "Ağaç", "Ulu ağaç"];
  const CATS = [
    {
      id: "x1",
      n: "x1",
      t: "Bahçe",
      th: [10, 25, 50, 90, 150],
      d: "Normal hızda büyür",
      sp: [
        {
          id: "mese",
          n: "Meşe",
          sh: "round",
          g: ["#2f9e44", "#51cf66", "#8ce99a"],
          f: null,
          nf: 1,
        },
        {
          id: "cam",
          n: "Çam",
          sh: "pine",
          g: ["#1b6e3a", "#2f9e44", "#69db7c"],
          f: "#a0673a",
        },
        {
          id: "elma",
          n: "Elma ağacı",
          sh: "round",
          g: ["#2b8a3e", "#40c057", "#8ce99a"],
          f: "#e03131",
        },
      ],
    },
    {
      id: "x2",
      n: "x2",
      t: "Nadir",
      th: [20, 50, 100, 180, 300],
      d: "Daha uzun sürede büyür, daha gösterişli",
      sp: [
        {
          id: "sakura",
          n: "Sakura",
          sh: "round",
          g: ["#e64980", "#f783ac", "#ffdeeb"],
          f: "#fff0f6",
          tr: "#5c3b2e",
        },
        {
          id: "akcaagac",
          n: "Akçaağaç",
          sh: "round",
          g: ["#d9480f", "#fd7e14", "#ffc078"],
          f: "#c92a2a",
        },
        {
          id: "sogut",
          n: "Söğüt",
          sh: "droop",
          g: ["#5c940d", "#94d82d", "#d8f5a2"],
          f: null,
        },
      ],
    },
    {
      id: "x3",
      n: "x3",
      t: "Efsane",
      th: [30, 120, 240, 360, 540],
      d: "En uzun sürede büyür, en nadir",
      sp: [
        {
          id: "altin",
          n: "Ginkgo",
          sh: "round",
          g: ["#e67700", "#fcc419", "#fff3bf"],
          f: "#fff",
          tr: "#8d5a2b",
        },
        {
          id: "kristal",
          n: "Mavi ladin",
          sh: "pine",
          g: ["#0c8599", "#3bc9db", "#c5f6fa"],
          f: "#fff",
          tr: "#868e96",
        },
        {
          id: "gece",
          n: "Jakaranda",
          sh: "round",
          g: ["#4c2a9e", "#7950f2", "#b197fc"],
          f: "#ffe066",
          tr: "#3b2a5c",
        },
      ],
    },
  ];
  const SPC = {};
  CATS.forEach((c) =>
    c.sp.forEach((x) => {
      SPC[x.id] = Object.assign({ c }, x);
    }),
  );
  const hash = (s) => {
    let x = 7;
    for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0;
    return x;
  };
  let swapped = null;
  const B = () => {
    S.bh = S.bh || { p: {} };
    S.bh.p = S.bh.p || {};
    S.bh.d = S.bh.d || {};
    if (swapped !== S.bh.p) {
      swapped = S.bh.p;
      /* kaldırılan süsler: yerleştirildiği karede yerine gelen süs durur */
      for (const [pos, it] of Object.entries(swapped)) {
        const [kind, ty, n] = String(it).split(":");
        if (kind === "o" && decorOf(ty) !== ty) swapped[pos] = "o:" + decorOf(ty) + ":" + n;
      }
    }
    return S.bh;
  };
  /* bir günün türü: kayıtlıysa o; bugün kayıt yoksa seçili tohum; eski günler eski görünüm (x1) */
  const spOf = (k) => {
    const b = B(),
      id = frozen(k)?.sp || b.d[k] || (k === today() ? b.sel || "mese" : null);
    return id && SPC[id] ? SPC[id] : null;
  };
  /* günün eşikleri: türün kategorisinden (eski günler x1) */
  const thOf = (k) => {
    const x = spOf(k);
    return x ? x.c.th : CATS[0].th;
  };
  const stT = (m, th) => {
    let s = 0;
    th.forEach((t, i) => {
      if (m >= t) s = i + 1;
    });
    return s;
  };
  const stOf = (k, m) => stT(m == null ? minOf(k) : m, thOf(k));
  const firstT = (k) => thOf(k)[0];
  const spName = (k) => {
    const x = spOf(k);
    return x ? x.n : hash(k) % 3 === 0 ? "Çam" : "Meşe";
  }; /* eski günler: görünüşüne göre */
  const days = () => S.days || {};
  function dayTop(k) {
    const o = {};
    (S.log || []).forEach((e) => {
      if (e.d === k && e.s && e.m > 0) o[e.s] = (o[e.s] || 0) + e.m;
    });
    const b = Object.entries(o).sort((a, b) => b[1] - a[1])[0];
    return b ? b[0] : null;
  }
  const colOf = (sid) => {
    try {
      return sid ? col(sid) : "#f06595";
    } catch (e) {
      return "#f06595";
    }
  };
  const subName = (sid) => {
    try {
      const s = SUBJ.find((x) => x.id === sid);
      return s ? s.n : "";
    } catch (e) {
      return "";
    }
  };
  const dl = (k) =>
    new Date(k.split("~")[0] + "T12:00").toLocaleDateString("tr-TR", {
      day: "numeric",
      month: "short",
    });
  const streakBest = () => {
    let best = 0,
      cur = 0;
    Object.keys(days())
      .filter((k) => days()[k] >= 10)
      .sort()
      .forEach((k, i, a) => {
        cur = i && addD(a[i - 1], 1) === k ? cur + 1 : 1;
        best = Math.max(best, cur);
      });
    return best;
  };

  /* ---------- çizimler (yer noktası 0,0) ----------
     Her şey aynı izometrik zemine oturur: a ekseni sağ-aşağı, b ekseni sol-aşağı, z yukarı.
     Bir kare a,b = -16..16. Işık sol üstten gelir. */

  const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const r1 = (n) => Math.round(n * 10) / 10;
  const oval = (x, y, w, h, c, o = 1) =>
    `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(w)}" ry="${r1(h)}" fill="${c}"${o === 1 ? "" : ` opacity="${o}"`}/>`;
  const path = (d, c, alpha = 1) => d ? `<path d="${d}" fill="${c}"${alpha < 1 ? ` opacity="${alpha}"` : ""}/>` : "";
  const line = (d, c, w, alpha = 1) =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}"${alpha < 1 ? ` opacity="${alpha}"` : ""} stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const at = (x, y, s, body) =>
    `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s})">${body}</g>`;
  const random = (seed) => {
    let s = (seed * 2654435761 + 1013904223) >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  /* zemindeki (a,b) noktasını z yüksekliğinde ekrana taşır */
  const iso = (a, b, z = 0) => [a - b, (a + b) / 2 - z];
  const poly = (pts) => "M" + pts.map((p) => r1(p[0]) + " " + r1(p[1])).join("L") + "Z";
  const seg = (...pts) => "M" + pts.map((p) => r1(p[0]) + " " + r1(p[1])).join("L");
  const ring = (x, y, rx, ry) =>
    `M${r1(x - rx)} ${r1(y)}a${r1(rx)} ${r1(ry)} 0 1 0 ${r1(rx * 2)} 0a${r1(rx)} ${r1(ry)} 0 1 0 ${r1(-rx * 2)} 0`;
  /* kutu: renkler [üst, sol yüz, sağ yüz] */
  let mirrored = false; /* ayna görüntüsü çizilirken ışık yine sol üstten gelsin */
  const box = (a0, a1, b0, b1, z0, z1, c) =>
    path(poly([iso(a0, b1, z1), iso(a1, b1, z1), iso(a1, b1, z0), iso(a0, b1, z0)]), c[mirrored ? 2 : 1]) +
    path(poly([iso(a1, b0, z1), iso(a1, b1, z1), iso(a1, b1, z0), iso(a1, b0, z0)]), c[mirrored ? 1 : 2]) +
    path(poly([iso(a0, b0, z1), iso(a1, b0, z1), iso(a1, b1, z1), iso(a0, b1, z1)]), c[0]);
  /* silindir: x,y taban ortası */
  const cyl = (x, y, rt, rb, h, c) => {
    const k = mirrored ? -1 : 1;
    return path(`M${r1(x - rt)} ${r1(y - h)}L${r1(x - rb)} ${r1(y)}A${rb} ${r1(rb / 2)} 0 0 0 ${r1(x + rb)} ${r1(y)}L${r1(x + rt)} ${r1(y - h)}Z`, c[1]) +
      path(`M${r1(x + k * rt * .2)} ${r1(y - h + rt * .4)}L${r1(x + k * rb * .2)} ${r1(y + rb * .48)}A${rb} ${r1(rb / 2)} 0 0 ${mirrored ? 1 : 0} ${r1(x + k * rb)} ${r1(y)}L${r1(x + k * rt)} ${r1(y - h)}Z`, c[2]) +
      oval(x, y - h, rt, rt / 2, c[0]);
  };

  const WOOD = ["#c99f72", "#a87c52", "#84603f"], DARKWOOD = ["#a97f59", "#855f41", "#654731"];
  const CREAM = ["#f3ebdb", "#dfd3be", "#bfb199"];
  const STONE = ["#d3cec1", "#b4aea0", "#918b7f"];
  const CLAY = ["#dd9672", "#c4714c", "#9f5638"];
  const LEAF = ["#355a3a", "#4a7547", "#658f54", "#86ab66", "#aac77f"];
  const BOX = ["#2f5439", "#406a43", "#54814e", "#70995d", "#92b574"];
  const WATER = ["#4d8c98", "#6fafb5", "#a5d3d1"];

  /* sivri uçlu tek yaprak */
  function leaf(x, y, len, w, ang) {
    const dx = Math.cos(ang) * len / 2, dy = Math.sin(ang) * len / 2, nx = -Math.sin(ang) * w, ny = Math.cos(ang) * w;
    return `M${r1(x - dx)} ${r1(y - dy)}Q${r1(x + nx)} ${r1(y + ny)} ${r1(x + dx)} ${r1(y + dy)}Q${r1(x - nx)} ${r1(y - ny)} ${r1(x - dx)} ${r1(y - dy)}`;
  }
  /* Yaprak kümesi: her öbek kendi ışığını alır; aynı tondaki yapraklar tek path olur. */
  function foliage(blobs, pal, seed = 1, size = 4.6, flat = .9) {
    const rnd = random(seed);
    let top = Infinity, low = -Infinity;
    for (const [, y, r] of blobs) { top = Math.min(top, y - r); low = Math.max(low, y + r); }
    return blobs.map(([x, y, r]) => {
      const tone = ["", "", "", "", ""], n = Math.max(7, Math.round(3.5 * r * r / (size * size) + 6));
      let d = ring(x, y, r * .93, r * .93 * flat);
      for (let i = 0; i < n; i++) {
        const q = Math.sqrt((i + .7) / n), t = i * 2.39996 + rnd() * .5;
        const ux = Math.cos(t) * q, uy = Math.sin(t) * q, px = x + ux * r, py = y + uy * r * flat;
        const lum = (mirrored ? ux : -ux) * .55 - uy * .95 + (.5 - (py - top) / (low - top)) * .9 + (rnd() - .5) * .7;
        const k = Math.max(0, Math.min(4, Math.round(1.75 + lum * 1.55)));
        tone[k] += leaf(px, py, size * (.85 + rnd() * .4), size * .52, t + (rnd() - .5) * 1.5);
      }
      return path(d + tone[0], pal[0]) + path(ring(x - r * .16, y - r * .2, r * .7, r * .66 * flat), pal[1]) + [1, 2, 3, 4].map((k) => path(tone[k], pal[k])).join("");
    }).join("");
  }
  /* küçük çiçek başları: aynı renktekiler tek path */
  const petal = (x, y, s) => ring(x - s * .55, y - s * .3, s * .62, s * .55) + ring(x + s * .55, y - s * .3, s * .62, s * .55)
    + ring(x, y + s * .42, s * .62, s * .55) + ring(x, y - s * .75, s * .55, s * .5);
  function heads(list, s = 1.5) {
    const by = {};
    let eye = "";
    for (const [x, y, c, k = 1] of list) { by[c] = (by[c] || "") + petal(x, y, s * k); eye += ring(x, y - s * .15, s * .36 * k, s * .32 * k); }
    return Object.entries(by).map(([c, d]) => path(d, c)).join("") + path(eye, "#f0c65a");
  }
  function tufts(points, c, h = 6, w = .9) {
    return line(points.map(([x, y, k = 1]) =>
      `M${r1(x)} ${r1(y)}q${r1(-.6 * k)} ${r1(-h * .6 * k)} ${r1(-2 * k)} ${r1(-h * .85 * k)}M${r1(x)} ${r1(y)}v${r1(-h * k)}M${r1(x)} ${r1(y)}q${r1(.6 * k)} ${r1(-h * .6 * k)} ${r1(2.2 * k)} ${r1(-h * .8 * k)}`).join(""), c, w);
  }

  const colors = {
    mese: ["#36583a", "#4c7546", "#698f52", "#8bab63", "#b0c87f"],
    cam: ["#1f4433", "#2e5d40", "#44784b", "#649556", "#90b673"],
    elma: ["#3a6138", "#538045", "#729c51", "#95b864", "#b9d284"],
    sakura: ["#b8708a", "#d28fa5", "#e6adbd", "#f3ccd4", "#fcebe9"],
    akcaagac: ["#8f3a2a", "#b4502f", "#d0703a", "#e4954f", "#f3bd77"],
    sogut: ["#4c6f42", "#66894c", "#86a65a", "#a9c272", "#cbda95"],
    altin: ["#a8762a", "#c89234", "#dfb046", "#eecb68", "#f8e39c"],
    kristal: ["#3f6470", "#567f88", "#769ca1", "#9cbbbb", "#c8dcd8"],
    gece: ["#5a4a8c", "#7562a8", "#9280c2", "#b1a1d8", "#d5caec"],
  };
  /* ---------- ağaçlar ----------
     Her türün kendi dal iskeleti, taç biçimi ve yaprağı var. Taç üç katmandır: arkadaki koyu, ortadaki ve
     öndeki aydınlık öbekler. Aynı katmanda aynı tondaki yapraklar tek path olduğu için çizim hafiftir. */
  const BARK = {
    mese: ["#5a4232", "#7b5d45", "#a58463"], elma: ["#5f4536", "#83614a", "#ad8a6a"], sakura: ["#4b3735", "#6f5350", "#9b7b73"],
    akcaagac: ["#574137", "#7a5e4e", "#a58975"], sogut: ["#5c4c36", "#7f6b4d", "#a9946d"], altin: ["#6e5f4e", "#938270", "#bdad97"],
    gece: ["#5c4e46", "#806e63", "#ab998a"], cam: ["#5b4030", "#805c43", "#a98060"], kristal: ["#51443d", "#74645a", "#9c8b7e"],
  };
  /* incelen, hafif kıvrık dal */
  function limb(x0, y0, x1, y1, w0, w1, bend = 0) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
    const mx = (x0 + x1) / 2 + nx * bend, my = (y0 + y1) / 2 + ny * bend, wm = (w0 + w1) / 2;
    const p = (x, y) => r1(x) + " " + r1(y);
    return `M${p(x0 + nx * w0, y0 + ny * w0)}Q${p(mx + nx * wm, my + ny * wm)} ${p(x1 + nx * w1, y1 + ny * w1)}L${p(x1 - nx * w1, y1 - ny * w1)}Q${p(mx - nx * wm, my - ny * wm)} ${p(x0 - nx * w0, y0 - ny * w0)}Z`;
  }
  /* kök boğazı geniş gövde + dallar; [x0,y0,x1,y1,kalınlık,kıvrım] */
  function timber(id, w, h, lean, limbs) {
    const [d, m, l] = BARK[id], tx = lean, rnd = random(hash(id) % 50);
    let dark = "", light = "", scars = "";
    for (const [x0, y0, x1, y1, t, b = 0] of limbs) {
      dark += limb(x0, y0, x1, y1, t, t * .32, b);
      light += limb(x0 - t * .3, y0, x1 - t * .1, y1, t * .42, t * .12, b);
    }
    const body = `M${r1(-w * 2.3)} 1.6Q${r1(-w * 1.15)} .2 ${r1(-w)} ${r1(-h * .3)}Q${r1(-w * .8 + tx * .4)} ${r1(-h * .7)} ${r1(tx - w * .8)} ${-h}H${r1(tx + w * .8)}Q${r1(w * .75 + tx * .4)} ${r1(-h * .6)} ${r1(w)} ${r1(-h * .25)}Q${r1(w * 1.2)} .6 ${r1(w * 2.4)} 1.4Q${r1(w * 1.1)} 1.2 ${r1(w * .7)} 2.8Q${r1(w * .2)} 1.5 ${r1(-w * .3)} 2.9Q${r1(-w * .9)} 1.4 ${r1(-w * 2.3)} 1.6Z`;
    const lit = `M${r1(-w * 1.9)} 1.4Q${r1(-w * .95)} 0 ${r1(-w * .86)} ${r1(-h * .3)}Q${r1(-w * .7 + tx * .4)} ${r1(-h * .7)} ${r1(tx - w * .68)} ${-h}H${r1(tx - w * .05)}Q${r1(tx * .4 - w * .1)} ${r1(-h * .55)} ${r1(-w * .15)} ${r1(-h * .2)}Q${r1(-w * .3)} .6 ${r1(-w * .4)} 2Q${r1(-w * .9)} 1 ${r1(-w * 1.9)} 1.4Z`;
    for (let i = 0; i < 7; i++) {
      const f = .1 + i * .12, x = (rnd() - .55) * w * 1.3 + tx * f, y = -h * f;
      scars += `M${r1(x)} ${r1(y)}q${r1((rnd() - .5) * 1.2)} ${r1(-h * .07)} ${r1((rnd() - .5) * .8)} ${r1(-h * .15)}`;
    }
    return path(dark, d) + path(light, m) + path(body, d) + path(lit, m) + line(scars, d, .55, .75)
      + path(limb(-w * .82, -h * .12, tx - w * .55, -h * .9, w * .14, w * .1, .2), l, .8);
  }

  /* yaprak biçimleri: konum, boy, açı → path parçası */
  const SHAPE = {
    oval: (x, y, s, t) => leaf(x, y, s, s * .52, t),
    slim: (x, y, s, t) => leaf(x, y, s * 1.15, s * .34, t),
    bloom: (x, y, s) => ring(x, y, s * .5, s * .46) + ring(x + s * .42, y + s * .2, s * .32, s * .3),
    /* akçaağaç: beş sivri uç */
    star: (x, y, s, t) => {
      let d = "";
      for (let i = 0; i < 9; i++) {
        const a = t + (i - 4) * .56, q = s * (i % 2 ? .3 : [.62, 0, .72, 0, .8, 0, .72, 0, .62][i]);
        d += (i ? "L" : "M") + r1(x + Math.cos(a) * q) + " " + r1(y + Math.sin(a) * q);
      }
      return d + "Z";
    },
    /* ginkgo: yelpaze */
    fan: (x, y, s, t) => {
      const p = (a, q) => r1(x + Math.cos(t + a) * q) + " " + r1(y + Math.sin(t + a) * q);
      return `M${p(Math.PI, s * .45)}L${p(-.95, s * .55)}Q${p(-.5, s * .82)} ${p(0, s * .5)}Q${p(.5, s * .82)} ${p(.95, s * .55)}Z`;
    },
  };
  /* bir katman öbek: [x, y, r] */
  function canopy(puffs, pal, o) {
    const rnd = random(o.seed), tone = ["", "", "", "", ""], fn = SHAPE[o.shape || "oval"], z = o.size, flat = o.flat || .86;
    let under = "", mid = "";
    for (const [x, y, r] of puffs) {
      under += ring(x, y + r * .1, r * .9, r * .9 * flat);
      mid += ring(x - r * .12, y - r * .16, r * .74, r * .7 * flat);
      const n = Math.round((o.dens || 3.1) * r * r / (z * z) + 7);
      /* tacın tamamına göre ışık: sol üst aydınlık, sağ alt koyu */
      const far = -(x / o.w) * .22 - ((y - o.cy) / o.h) * .85;
      for (let i = 0; i < n; i++) {
        const q = Math.sqrt((i + .6) / n) * 1.07, t = i * 2.39996 + rnd() * .7, ux = Math.cos(t) * q, uy = Math.sin(t) * q;
        const lum = 1.75 + (-ux * .75 - uy * 1.25) + far + (o.lift || 0) + (rnd() - .5) * .9;
        const k = Math.max(0, Math.min(4, Math.round(lum)));
        tone[k] += fn(x + ux * r, y + uy * r * flat, z * (.8 + rnd() * .45), t * .5 + Math.PI / 4 + rnd() * 1.6);
      }
    }
    return path(under, pal[0]) + path(mid, pal[1]) + path(tone[0], pal[0]) + path(tone[1], pal[1]) + path(tone[2], pal[2]) + path(tone[3], pal[3]) + path(tone[4], pal[4]);
  }

  /* back/mid/front: öbekler; limbs: dallar; w,cy,h: tacın eni ve ışık merkezi */
  const FORMS = {
    mese: {
      size: 2.9, flat: .84, w: 26, cy: -40, h: 18, trunk: [3.5, 21, .5],
      limbs: [[0, -15, -15, -31, 2.4, -2], [1, -16, 15, -32, 2.3, 2.5], [0, -19, -6, -43, 2.3, -1.5], [1, -19, 7, -44, 2.1, 1.5], [-9, -25, -21, -29, 1.2, -1], [9, -26, 21, -29, 1.2, 1]],
      back: [[-17, -34, 7], [17, -35, 7], [-8, -45, 8], [9, -45, 8], [0, -38, 9]],
      mid: [[-21, -31, 5.6], [21, -31, 5.6], [-13, -41, 7], [14, -41, 7], [0, -51, 7.5], [-3, -32, 5]],
      front: [[-14, -31, 5.4], [12, -31, 5.6], [-5, -41, 6.6], [6, -40, 6.2], [-8, -51, 5.6], [8, -51, 5.8], [0, -54, 6], [18, -38, 4.6], [-19, -38, 4.8]],
    },
    elma: {
      size: 2.9, flat: .86, w: 23, cy: -33, h: 15, trunk: [2.6, 14, -.8],
      limbs: [[0, -11, -13, -25, 2, -2.2], [0, -11, 13, -26, 1.9, 2.5], [-1, -13, -4, -35, 1.8, -1.5], [0, -13, 7, -36, 1.6, 1.4], [-7, -19, -19, -23, 1, -1]],
      back: [[-14, -28, 6.6], [14, -28, 6.6], [-6, -38, 7.2], [8, -37, 7.2], [0, -31, 8]],
      mid: [[-18, -26, 5.2], [18, -26, 5.2], [-10, -35, 6.2], [11, -35, 6.2], [1, -43, 6.4]],
      front: [[-11, -25, 5], [10, -25, 5.2], [-3, -33, 6], [6, -32, 5.4], [-7, -42, 4.8], [7, -43, 4.6], [0, -24, 4.4]],
    },
    sakura: {
      size: 2.3, flat: .68, w: 27, cy: -40, h: 16, shape: "bloom", dens: 3.4, trunk: [2.5, 12, .4],
      limbs: [[0, -8, -17, -33, 2.1, -4], [0, -9, 17, -34, 2, 4], [0, -10, -6, -46, 1.9, -2.5], [1, -10, 8, -46, 1.7, 2.5], [-10, -24, -23, -30, 1, -1.5], [11, -25, 24, -31, 1, 1.5]],
      back: [[-19, -35, 7], [19, -36, 7], [-8, -46, 8], [9, -46, 8], [0, -39, 7.5]],
      mid: [[-23, -32, 5.8], [23, -33, 5.8], [-13, -42, 7], [14, -43, 7], [0, -53, 7.2], [-10, -32, 4.6], [10, -33, 4.6]],
      front: [[-17, -33, 5.2], [16, -34, 5.2], [-4, -42, 6.4], [6, -41, 5.6], [-10, -50, 5.6], [10, -51, 5.4], [0, -58, 4.6], [0, -33, 4]],
    },
    akcaagac: {
      size: 3.3, flat: .9, w: 20, cy: -40, h: 21, shape: "star", dens: 3.7, trunk: [2.6, 16, .3],
      limbs: [[0, -13, -11, -30, 1.8, -1.5], [0, -14, 11, -31, 1.7, 1.5], [0, -15, -5, -45, 1.8, -1], [0, -15, 5, -47, 1.6, 1], [0, -16, 0, -56, 1.5, .4]],
      back: [[-11, -31, 7], [11, -32, 7], [-7, -43, 7.6], [8, -43, 7.4], [0, -52, 7], [0, -35, 8]],
      mid: [[-15, -28, 5.4], [15, -29, 5.4], [-12, -39, 6], [12, -40, 6], [-4, -50, 6], [6, -51, 5.6], [0, -28, 5]],
      front: [[-9, -28, 5], [9, -28, 5], [-3, -37, 6], [6, -38, 5.4], [-7, -47, 5.2], [7, -47, 4.8], [0, -58, 4.6], [1, -47, 5]],
    },
    altin: {
      size: 3.1, flat: .8, w: 19, cy: -38, h: 22, shape: "fan", dens: 3.6, trunk: [2.3, 18, -.4],
      limbs: [[0, -12, -15, -25, 1.4, -1.5], [0, -14, 15, -27, 1.4, 1.5], [0, -18, -12, -38, 1.3, -1], [0, -19, 12, -40, 1.3, 1], [0, -17, 0, -57, 1.9, .5]],
      back: [[-11, -27, 6.2], [11, -29, 6.2], [-7, -40, 6.8], [8, -41, 6.6], [0, -51, 6.2], [0, -33, 7]],
      mid: [[-16, -25, 5], [16, -27, 5], [-12, -37, 5.4], [13, -39, 5.2], [-6, -49, 5.2], [6, -50, 5]],
      front: [[-9, -25, 4.8], [9, -27, 4.8], [-3, -34, 5.4], [5, -35, 5], [-6, -43, 4.8], [6, -44, 4.6], [0, -58, 4.4], [0, -50, 4.6]],
    },
    gece: {
      size: 2.4, flat: .62, w: 29, cy: -43, h: 14, shape: "bloom", dens: 3.3, trunk: [2.4, 17, .6],
      limbs: [[0, -12, -19, -38, 1.9, -3.5], [1, -13, 20, -39, 1.8, 3.5], [0, -15, -8, -47, 1.8, -2], [1, -15, 9, -48, 1.6, 2], [-11, -27, -25, -35, .9, -1.2], [12, -28, 26, -36, .9, 1.2]],
      back: [[-19, -40, 7], [20, -41, 7], [-8, -48, 8], [9, -48, 8], [0, -42, 7.4]],
      mid: [[-24, -37, 5.6], [25, -38, 5.6], [-14, -46, 6.8], [15, -47, 6.6], [0, -54, 7]],
      front: [[-17, -39, 5], [17, -40, 5], [-4, -46, 6], [6, -45, 5.4], [-9, -53, 5.4], [9, -54, 5], [0, -40, 4.4]],
    },
  };
  const wobble = (list, rnd, k = 1) => list.map(([x, y, r]) => [x + (rnd() - .5) * 3 * k, y + (rnd() - .5) * 2.4 * k, r * (.93 + rnd() * .16)]);
  function broadleaf(id, v) {
    const f = FORMS[id], rnd = random(hash(id) % 211 + v * 37), p = colors[id], side = v === 1 ? -1 : 1;
    const flip = (l) => l.map(([x, ...r]) => [x * side, ...r]);
    const o = (seed, lift) => ({ ...f, seed: seed + v * 7, lift });
    const limbs = f.limbs.map(([a, b, c, d, t, k]) => [a * side, b, c * side, d, t, k * side]);
    const back = canopy(flip(wobble(f.back, rnd)), p, o(3, -1.05)), wood = timber(id, f.trunk[0], f.trunk[1], f.trunk[2] * side, limbs);
    return [back + wood + canopy(flip(wobble(f.mid, rnd)), p, o(5, -.15)), canopy(flip(wobble(f.front, rnd, 1.2)), p, o(9, .4)), rnd, side];
  }
  function apple(x, y, s = 1) {
    return at(x, y, s, line("M0-1.6Q.2-3 .9-3.6", "#5f4536", .6) + path("M0-1.5Q-2.4-2.4-2.4.2Q-2 2.6 0 2Q2 2.6 2.4.2Q2.4-2.4 0-1.5", "#9e3230")
      + path("M0-1.4Q-2.2-2.2-2.2.1Q-1.8 2 0 1.4Q1.5 1 1.3-.6Q1-1.9 0-1.4", "#cf4f42") + oval(-1.1, -.6, .55, .6, "#f3b7a0") + path(leaf(1.7, -2.7, 2.8, 1, -.4), "#86a857"));
  }
  const fallen = (seed, c, shape = "oval", n = 11, size = 2) => {
    const rnd = random(seed), d = ["", ""];
    for (let i = 0; i < n; i++) { const t = rnd() * 6.3, q = 6 + rnd() * 13; d[i % 2] += SHAPE[shape](Math.cos(t) * q, Math.sin(t) * q * .42 + 1.5, size, rnd() * 3); }
    return path(d[0], c[0], .9) + path(d[1], c[1], .9);
  };
  const LITTER = { sakura: [["#f3cdd4", "#dc9fb0"], "bloom", 18, 1.5], akcaagac: [["#cf6f3c", "#e4954f"], "star", 10, 2.5], altin: [["#e6bd55", "#f3d987"], "fan", 15, 2.4], gece: [["#a897d3", "#c8bbe6"], "bloom", 16, 1.5], mese: [["#a08a56", "#7f7a45"], "oval", 6, 1.9] };

  /* söğüt: kubbe biçimli tepe, yere sarkan yapraklı ince dallar */
  function willow(v) {
    const p = colors.sogut, rnd = random(71 + v * 19);
    const strands = (n, wide, y0, len, stem, tones) => {
      let s = "";
      const d = tones.map(() => "");
      for (let i = 0; i < n; i++) {
        const u = (i + .5) / n * 2 - 1 + (rnd() - .5) * .08, x = u * wide * .82, y = y0 + u * u * 15 + rnd() * 3, l = len * (.72 + rnd() * .34) * (1 - Math.abs(u) * .12);
        const ex = u * wide * .3, bow = u * 5, k = Math.max(0, Math.min(tones.length - 1, Math.round((tones.length - 1) * (.5 - u * .35 + (rnd() - .5) * .7))));
        s += `M${r1(x)} ${r1(y)}q${r1(bow)} ${r1(l * .3)} ${r1(ex)} ${r1(l)}`;
        const m = Math.round(l / 2.3);
        for (let j = 1; j <= m; j++) {
          const f = j / m, g = 1 - f, qx = x + 2 * g * f * bow + f * f * ex, qy = y + 2 * g * f * l * .3 + f * f * l;
          d[k] += leaf(qx + (j % 2 ? 1 : -1) * .9, qy, 3.3 - f, .85, Math.PI / 2 + (j % 2 ? -.5 : .5));
        }
      }
      return line(s, stem, .6) + d.map((q, i) => path(q, tones[i])).join("");
    };
    const o = (seed, lift) => ({ size: 2.7, flat: .78, w: 22, cy: -46, h: 14, shape: "slim", dens: 3.3, seed: seed + v, lift });
    return canopy(wobble([[-11, -44, 7.5], [11, -44, 7.5], [0, -48, 9]], rnd), p, o(3, -1)) + strands(17, 21, -48, 31, p[0], [p[0], p[1]])
      + timber("sogut", 3, 20, .8, [[0, -16, -12, -40, 2, -3], [1, -16, 13, -40, 1.9, 3], [0, -18, -3, -48, 1.9, -1], [1, -18, 6, -48, 1.5, 1.5]])
      + canopy(wobble([[-14, -42, 5.6], [14, -42, 5.6], [-5, -50, 7], [7, -50, 6.6], [0, -43, 6]], rnd), p, o(5, 0))
      + strands(19, 24, -49, 33, p[1], [p[1], p[2], p[3]])
      + canopy(wobble([[-9, -50, 5], [8, -51, 4.8], [0, -56, 5]], rnd), p, o(9, .5)) + strands(9, 18, -52, 21, p[2], [p[2], p[3], p[4]]);
  }

  /* iğne yapraklılar: her katta tek tek dallar, dalın iki yanında iğneler */
  function conifer(id, v, h, w, tiers) {
    const p = colors[id], rnd = random(hash(id) % 90 + v * 23 + tiers), pine = id === "cam", [bd, bm] = BARK[id];
    let s = path(`M-3.6 1.8Q-1.7.6-1.7-4L-.5 ${-h}H.5L1.7-4Q1.7.6 3.6 1.8Q0 3-3.6 1.8Z`, bd) + path(`M-2.6 1.5Q-1.3 0-1.3-5L-.3 ${-h * .7}L-.1-4Q-.2 1-1 2Z`, bm);
    for (let i = 0; i < tiers; i++) {
      const f = i / (tiers - 1), y = -(pine ? 12 : 9) - f * (h - (pine ? 17 : 14)), half = (w * Math.pow(1 - f, pine ? .8 : .92) + 2.2) * (pine ? .84 + rnd() * .3 : .95 + rnd() * .1);
      const t = ["", "", "", "", ""], n = Math.max(5, Math.round(half * (pine ? .62 : .8)) | 1), order = [];
      for (let j = 0; j < n; j++) order.push((j + .5) / n * 2 - 1);
      order.sort((a, b) => Math.abs(b) - Math.abs(a));
      const base = `M0 ${r1(y - 7)}Q${r1(-half * .5)} ${r1(y - 1)} ${r1(-half * .8)} ${r1(y + 2.2)}Q0 ${r1(y + 6)} ${r1(half * .8)} ${r1(y + 2.2)}Q${r1(half * .5)} ${r1(y - 1)} 0 ${r1(y - 7)}Z`;
      for (const u of order) {
        const len = half * (.88 + rnd() * .2), tx = u * len, ty = y + 5.6 - Math.abs(u) * (pine ? 4.6 : 3.2) + (rnd() - .5) * 1.2, sx = u * 1.2, sy = y - 5;
        const bx = tx * .55, by = (sy + ty) / 2 + (pine ? 1.6 : 2.4), m = Math.max(4, Math.round(Math.hypot(tx - sx, ty - sy) / 2.1));
        for (let j = 1; j <= m; j++) {
          const q = j / m, g = 1 - q, x = g * g * sx + 2 * g * q * bx + q * q * tx, yy = g * g * sy + 2 * g * q * by + q * q * ty;
          const ang = Math.atan2(2 * g * (by - sy) + 2 * q * (ty - by), 2 * g * (bx - sx) + 2 * q * (tx - bx)), nl = (pine ? 4.6 : 3.8) * (1 - q * .3);
          const k = Math.max(0, Math.min(4, Math.round(.7 + q * 1.9 - u * .9 + f * .5 + (rnd() - .5) * .9)));
          t[k] += leaf(x + Math.cos(ang + .7) * nl * .4, yy + Math.sin(ang + .7) * nl * .4, nl, .75, ang + .7) + leaf(x + Math.cos(ang - .7) * nl * .4, yy + Math.sin(ang - .7) * nl * .4, nl, .75, ang - .7);
        }
        t[u < .2 ? 4 : 3] += leaf(tx, ty, 2.6, .8, Math.atan2(ty - by, tx - bx));
      }
      s += path(base + t[0], p[0]) + [1, 2, 3, 4].map((k) => path(t[k], p[k])).join("");
      if (i > 0 && i < tiers - 2 && (i + v) % 2) { const cx = (rnd() - .5) * half, cy = y + 4.5; s += oval(cx, cy, 1, 1.8, "#6f4d38") + oval(cx - .3, cy - .3, .5, 1.2, "#a27a58"); }
    }
    return s + path(leaf(0, -h - 1.5, 7, .8, Math.PI / 2) + leaf(-1.3, -h + 1.5, 4.5, .7, 1) + leaf(1.3, -h + 1.5, 4.5, .7, 2.1), p[3]);
  }

  const treeCache = new Map();
  function treeTop(st, id, v) {
    const key = st + id + v;
    if (treeCache.has(key)) return treeCache.get(key);
    const p = colors[id], pine = id === "cam" || id === "kristal", f = FORMS[id] || { size: 2.7, shape: "slim", flat: .8 }, seed = hash(id) % 97 + v * 13;
    const young = (seed, cy, h, w, lift) => ({ size: f.size * .92, shape: f.shape, dens: 3.3, flat: .86, w, cy, h, seed, lift });
    let s;
    if (st === 2) {
      s = pine ? at(0, 0, .8, conifer(id, v, 25, 11, 4))
        : line("M0 1Q-2-4-6-8M0 1Q1-5 6-9M0 1V-10", BARK[id][1], 1)
          + canopy([[-7, -7, 5.8], [7, -7, 5.6], [0, -11, 6.5]], p, young(seed, -9, 9, 13, -.7))
          + canopy([[-9.5, -5, 4.2], [9.5, -5, 4], [-4.5, -11.5, 4.8], [5, -11, 4.6], [0, -5.5, 4.8], [0, -15.5, 4]], p, young(seed + 4, -9, 9, 13, .2));
    } else if (st === 3) {
      s = pine ? at(0, 0, .86, conifer(id, v, 39, 13, 6))
        : box(4.5, 6, -6, -4.5, 0, 17, WOOD) + line("M9.5-10Q5-8.5 .5-11", "#e8dcc4", 1)
          + canopy([[-5, -23, 5], [5.5, -23, 5], [0, -28, 5.5]], p, young(seed, -25, 9, 10, -.8))
          + timber(id, 1.15, 14, 0, [[0, -11, -6, -22, .9, -1], [0, -12, 6, -23, .85, 1], [0, -12, 0, -29, .9, .3]])
          + canopy([[-7, -21.5, 3.7], [7, -22, 3.6], [-3, -26.5, 4.2], [3.5, -26, 4], [0, -21, 3.6], [0, -31.5, 3.6]], p, young(seed + 4, -25, 9, 10, .2));
    } else {
      if (pine) s = conifer(id, v, id === "cam" ? 59 : 55, id === "cam" ? 19 : 17.5, id === "cam" ? 8 : 11);
      else if (id === "sogut") s = willow(v);
      else {
        const [low, top, rnd, side] = broadleaf(id, v);
        s = low + top;
        if (id === "elma") s += [[-17, -23], [-6, -28], [9, -23], [3, -36], [16, -30], [-12, -37], [9, -41], [-2, -21]].slice(0, st === 5 ? 8 : 5).map(([x, y]) => apple(x * side + (rnd() - .5) * 2, y, .95)).join("");
        if (id === "gece") { let g = ["", ""]; for (let i = 0; i < 26; i++) { const t = i * 2.4, q = Math.sqrt(i / 26) * 24; g[i % 2] += leaf(Math.cos(t) * q, -44 + Math.sin(t) * q * .42, 3.2, .8, rnd() * 3); } s += path(g[0], "#6f8f5c") + path(g[1], "#93b077"); }
        if (id === "sakura") s += heads(Array.from({ length: 16 }, (_, i) => { const t = i * 2.4, q = Math.sqrt((i + .5) / 16) * 21; return [Math.cos(t) * q, -44 + Math.sin(t) * q * .55, i % 3 ? "#fff3f1" : "#f7d5da", .8 + rnd() * .4]; }), 1.15);
        const l = LITTER[id];
        if (l) s = fallen(seed, ...l) + s;
      }
      s += tufts([[-5.5, 2.6, .6], [5, 2.8, .7], [1, 3.6, .5]], "#6f9553", 5, .8);
      if (st === 4) s = at(0, 0, .8, s);
    }
    treeCache.set(key, s);
    return s;
  }
  /* Her ağaç belgede bir kez durur; bahçe, envanter ve arkadaş bahçeleri <use> ile aynı çizimi gösterir. */
  let library = null;
  function shared(st, id, v) {
    if (!library) {
      library = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      library.setAttribute("aria-hidden", "true");
      library.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
      document.body.append(library);
    }
    const key = `bh-tree-${id}-${st}-${v}`;
    if (!document.getElementById(key)) library.insertAdjacentHTML("beforeend", `<g id="${key}">${moonlit(treeTop(st, id, v))}</g>`);
    return `<use href="#${key}"/>`;
  }
  function plant(st, c, v, grow, sp) {
    const id = sp?.id || (v % 3 ? "mese" : "cam"), p = colors[id];
    let s = oval(st < 2 ? 0 : 3, 1, [7, 7, 14, 10, 17, 21][st], [2.6, 2.6, 4.4, 3.4, 5.6, 7][st], "#1d3326", .17)
      + (st < 2 ? "" : oval(1, 1.2, [0, 0, 9, 6, 9, 11][st], [0, 0, 3, 2.2, 3, 3.6][st], "#1d3326", .2));
    if (st < 2) {
      s += oval(0, .5, 8.5, 3.8, "#6d4f3b") + oval(-.6, -.4, 7.2, 2.9, "#8d6a4e")
        + path(leaf(-4, -.6, 2, .7, .4) + leaf(3.4, .4, 2, .7, 2) + leaf(1, -1.6, 1.6, .6, 0), "#a98465");
      s += !st
        ? path("M-2.6-1.4Q-3.4-6 1.6-7.4Q4.4-3.4-2.6-1.4", "#c99a63") + path("M-2-1.8Q-2.4-5.4 1-6.6Q1-3.6-2-1.8", "#e8c797")
        : line("M0-.6Q1-6-.4-11", p[1], 1.5) + path(leaf(-4.6, -11.8, 9.6, 3.2, .5), p[2]) + path(leaf(4.2, -13, 9.6, 3.2, -.65), p[3])
          + path(leaf(-.4, -15.4, 6.4, 1.9, -1.6), p[4]);
    } else s += shared(st, id, v % 3);
    return `<g${grow ? ' class="bh-grow"' : ""}>${s}</g>`;
  }

  /* ---------- süsler ---------- */
  const lit = content => `<g style="--bh-dim:0%" opacity="var(--bh-lamps,0)" pointer-events="none">${content}</g>`;

  function rock(x, y, s, moss = true) {
    return (mirrored ? (b) => `<g transform="translate(${x} ${y}) scale(${-s} ${s})">${b}</g>` : (b) => at(x, y, s, b))(
      path("M-13 0Q-14-6-9-10Q-4-15 3-14Q10-12 12-6Q15-1 11 1Q0 5-13 0", "#8a867c")
      + path("M-13 0Q-14-6-9-10Q-4-15 3-14Q1-7-3-5Q-6-2-5 2Q-10 1-13 0", "#a9a598")
      + path("M-9-10Q-4-15 3-14Q8-13 10-9Q4-9-1-6Q-6-6-9-10", "#cbc7ba")
      + (moss ? path("M-9-10Q-4-15 3-14Q8-13 9.6-10Q6-9.6 4-11Q1-8.6-1.4-10.5Q-5-8-9-10", "#86a063")
        + path(leaf(-5, -11, 4, 1, .3) + leaf(1, -12.7, 4.5, 1, .1) + leaf(6, -11.6, 3, .8, .5), "#a9bf80") : ""));
  }
  /* yassı taş, zemine yatık */
  function slab(a, b, r, seed) {
    const rnd = random(seed), n = 7, pts = [];
    for (let i = 0; i < n; i++) {
      const t = i / n * 6.283, q = r * (.84 + rnd() * .3);
      pts.push(iso(a + Math.cos(t) * q, b + Math.sin(t) * q));
    }
    const smooth = (dy) => {
      const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + dy];
      let d = "";
      pts.forEach((p, i) => {
        const e = m(p, pts[(i + 1) % n]);
        if (!i) { const s0 = m(pts[n - 1], p); d = `M${r1(s0[0])} ${r1(s0[1])}`; }
        d += `Q${r1(p[0])} ${r1(p[1] + dy)} ${r1(e[0])} ${r1(e[1])}`;
      });
      return d + "Z";
    };
    return [smooth(1), smooth(-.3)];
  }
  /* Patika, çit ve şimşir yan karedeki eşine kendiliğinden bağlanır.
     yön sırası: [sağ-aşağı a+, sol-üst a-, sol-aşağı b+, sağ-üst b-] */
  const ALONG = [1, 1, 0, 0];
  function pathway(n = ALONG) {
    const spots = [[0, 0, 6.6]];
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b], i) => {
      if (n[i]) spots.push([a * 11 + b * 1.2, b * 11 + a * 1.2, 5.2]);
    });
    spots.sort((p, q) => p[0] + p[1] - q[0] - q[1]);
    let under = "", top = "", alt = "";
    spots.forEach(([a, b, r], i) => {
      const [u, t] = slab(a, b, r, Math.round(a * 3 + b * 7 + 90));
      under += u;
      if (i % 2) alt += t; else top += t;
    });
    return path(under, "#7f8a62", .8) + path(top, "#cfc8b6") + path(alt, "#c0b8a5")
      + tufts([[-6, 4, .6], [7, -3, .5]], "#7da057", 4, .8);
  }
  function fence(n = ALONG) {
    const picket = (a, b) => {
      const [x, y] = iso(a, b);
      return path(`M${r1(x - 1.5)} ${r1(y - 11.5)}L${r1(x - .2)} ${r1(y - 14)}L${r1(x + .5)} ${r1(y - 11.2)}V${r1(y + .3)}L${r1(x - 1.5)} ${r1(y - .4)}Z`, CREAM[0])
        + path(`M${r1(x - .2)} ${r1(y - 14)}L${r1(x + 1.5)} ${r1(y - 11.7)}V${r1(y - .2)}L${r1(x + .5)} ${r1(y + .3)}V${r1(y - 11.2)}Z`, CREAM[2]);
    };
    const wing = (i) => {
      const alongA = i < 2, sign = i % 2 ? -1 : 1, lo = sign > 0 ? 0 : -16, hi = lo + 16;
      const rail = (z) => alongA ? box(lo, hi, -.7, .2, z, z + 1.6, [CREAM[1], CREAM[2], CREAM[2]]) : box(-.7, .2, lo, hi, z, z + 1.6, [CREAM[1], CREAM[1], CREAM[2]]);
      const marks = (sign > 0 ? [5.3, 10.7] : [-10.7, -5.3]).map((k) => alongA ? picket(k, 0) : picket(0, k)).join("");
      return rail(3) + rail(7.6) + marks;
    };
    const post = box(-1.5, 1.5, -1.5, 1.5, 0, 15, CREAM) + box(-2.1, 2.1, -2.1, 2.1, 15, 16.2, CREAM);
    return (n[1] ? wing(1) : "") + (n[3] ? wing(3) : "") + post + (n[0] ? wing(0) : "") + (n[2] ? wing(2) : "");
  }
  /* budanmış şimşir: üç yüz üç ayrı ton ailesi */
  function hedgeBlock(a0, a1, b0, b1, h, seed, step = 3.4) {
    const rnd = random(seed), t = ["", "", "", "", ""];
    const put = (x, y, base) => { t[Math.max(0, Math.min(4, Math.round(base + (rnd() - .5) * 1.9)))] += leaf(x, y, 3.6 + rnd() * 1.3, 1.7, rnd() * 3.14); };
    for (let a = a0 + step / 2; a < a1; a += step) for (let z = 1.2; z < h; z += step * .85) { const p = iso(a + (rnd() - .5) * 2, b1, z); put(p[0], p[1], 1.55 + z / h * .5); }
    for (let b = b0 + step / 2; b < b1; b += step) for (let z = 1.2; z < h; z += step * .85) { const p = iso(a1, b + (rnd() - .5) * 2, z); put(p[0], p[1], .55 + z / h * .5); }
    for (let a = a0 + 1; a < a1 + .5; a += step) for (let b = b0 + 1; b < b1 + .5; b += step) { const p = iso(a, b, h); put(p[0], p[1], 3.1); }
    return box(a0, a1, b0, b1, 0, h, [BOX[2], BOX[1], BOX[0]]) + t.map((d, i) => path(d, BOX[i])).join("");
  }
  function hedge(n = ALONG) {
    const w = 5.5, h = 11;
    return (n[1] ? hedgeBlock(-16, -w, -w, w, h, 3) : "") + (n[3] ? hedgeBlock(-w, w, -16, -w, h, 5) : "")
      + hedgeBlock(-w, w, -w, w, h, 7) + (n[0] ? hedgeBlock(w, 16, -w, w, h, 9) : "") + (n[2] ? hedgeBlock(-w, w, w, 16, h, 11) : "");
  }

  function flowerBed() {
    const rnd = random(21), list = [], green = [], cs = ["#e58a86", "#f4ead6", "#efb765", "#c79bc9", "#e9a9b4"];
    for (let a = -10; a <= 10; a += 5) for (let b = -10; b <= 10; b += 5) {
      const [x, y] = iso(a + (rnd() - .5) * 3, b + (rnd() - .5) * 3);
      list.push([x, y - 8.5 - rnd() * 4, cs[Math.floor(rnd() * 5)], .85 + rnd() * .35]);
      green.push([x, y - 1, .8 + rnd() * .4]);
    }
    const rim = [];
    for (let k = -11; k <= 11; k += 5.5) rim.push([k, 13], [13, k]);
    return path(poly([iso(-14, -14), iso(14, -14), iso(14, 14), iso(-14, 14)]), "#6e5340")
      + path(poly([iso(-12.5, -12.5, 1), iso(12.5, -12.5, 1), iso(12.5, 12.5, 1), iso(-12.5, 12.5, 1)]), "#846650")
      + tufts(green, "#4d7548", 9, 1.3) + tufts(green.map(([x, y, k]) => [x + 1.2, y, k * .85]), "#7d9f5b", 8, 1)
      + heads(list.sort((p, q) => p[1] - q[1]), 1.9)
      + rim.map(([a, b]) => { const [x, y] = iso(a, b); return oval(x, y - .4, 3.4, 2.3, STONE[2]) + oval(x - .3, y - 1.2, 3, 1.7, STONE[0]); }).join("");
  }
  function lavender() {
    const rnd = random(8);
    let s = "";
    for (const a of [-9, 0, 9]) for (const b of [-10.5, -3.5, 3.5, 10.5]) {
      const [x, y] = iso(a, b);
      let stem = "", dark = "", light = "";
      for (let i = 0; i < 9; i++) {
        const u = (i - 4) / 4, len = 9.5 + rnd() * 3 - Math.abs(u) * 1.8, tx = x + u * 5.2, ty = y - len;
        stem += `M${r1(x + u * 1.6)} ${r1(y)}Q${r1(x + u * 2.6)} ${r1(y - len * .5)} ${r1(tx)} ${r1(ty)}`;
        const d = leaf(tx + u * .5, ty - 1.5, 5.6, 1.4, -Math.PI / 2 + u * .35);
        if (i % 2) dark += d; else light += d;
      }
      s += oval(x + 1, y + .3, 5, 2, "#1d3326", .18) + line(stem, "#7f9a72", .9) + path(dark, "#7a68ab") + path(light, "#a493cf");
    }
    return s;
  }
  function sunflowers() {
    return [[-7, -7, 28], [7, -8, 33], [-1, -1, 36], [-9, 6, 25], [8, 5, 27]].map(([a, b, h], i) => {
      const [x, y] = iso(a, b), ty = y - h, sway = i % 2 ? 1.5 : -1.5;
      let back = "", front = "";
      for (let k = 0; k < 14; k++) {
        const t = k / 14 * 6.283;
        const d = leaf(x + sway + Math.cos(t) * 4.7, ty + Math.sin(t) * 4.5, 4.6, 1.5, t);
        if (k % 2) back += d; else front += d;
      }
      return oval(x, y, 4, 1.6, "#1d3326", .2) + line(`M${r1(x)} ${r1(y)}Q${r1(x - sway)} ${r1(y - h * .5)} ${r1(x + sway)} ${r1(ty)}`, "#5d8249", 1.7)
        + path(leaf(x - 4.2, y - h * .38, 9, 3, .45) + leaf(x + 4.2, y - h * .22, 9, 3, -.5), "#5d8a4b")
        + path(leaf(x + 4, y - h * .55, 8.5, 2.8, -.6), "#7fa65c")
        + path(back, "#d79a35") + path(front, "#f0c04f") + oval(x + sway, ty, 3.3, 3.2, "#6a4630") + oval(x + sway - .5, ty - .5, 2, 1.9, "#8a5f3f");
    }).join("");
  }
  function hydrangea() {
    const pom = (x, y, r, c) => {
      let a = "", b = "";
      const n = Math.round(r * 3.6);
      for (let i = 0; i < n; i++) {
        const q = Math.sqrt((i + .5) / n) * r * .86, t = i * 2.4, px = x + Math.cos(t) * q, py = y + Math.sin(t) * q * .9;
        if (Math.cos(t) * .5 + Math.sin(t) > .1) a += petal(px, py, .95); else b += petal(px, py, 1);
      }
      return oval(x, y, r, r * .9, c[0]) + path(a, c[1]) + path(b, c[2]);
    };
    const blue = ["#6f86b8", "#8fa5cf", "#bccbe6"], pink = ["#b9799a", "#d39bb5", "#eec6d4"], lilac = ["#8a78b4", "#a998cc", "#d0c4e4"];
    return oval(2, 1, 20, 7, "#1d3326", .22)
      + foliage([[11, -8, 9], [-12, -8, 9], [0, -14, 11], [0, -5, 10]], LEAF, 33, 5)
      + pom(-1, -22, 4.8, lilac) + pom(-12, -14.5, 5, blue) + pom(11, -15, 5, pink) + pom(-3, -11.5, 5.2, blue)
      + pom(6, -5.5, 4.8, lilac) + pom(-13.5, -4.5, 4.2, pink) + pom(16, -6.5, 4, blue);
  }
  function pots() {
    const pot = (x, y, r, h) => cyl(x, y, r, r * .72, h, CLAY) + cyl(x, y - h, r * 1.12, r * 1.12, 2, CLAY) + oval(x, y - h - 2, r * .92, r * .44, "#5e4636");
    return oval(2, 2, 21, 8, "#1d3326", .2)
      + pot(-9, -5, 6.5, 10) + foliage([[-12.5, -20, 4.5], [-5.5, -20.5, 4.5], [-9, -24.5, 5]], LEAF, 5, 3.6)
      + heads([[-13, -22, "#d9645a"], [-8, -27, "#d9645a"], [-4.5, -22.5, "#e58477"], [-9.5, -20.5, "#e58477"], [-6, -25.5, "#d9645a"]], 1.7)
      + pot(10, -2, 5.3, 7) + tufts([[8, -10, 1], [10, -9.5, 1.2], [12, -10, 1]], "#87a37a", 10, 1.5) + tufts([[9, -9.5, .9], [11.5, -9.5, .9]], "#aac194", 9, 1.1)
      + pot(-3, 4.5, 4.6, 5.5) + foliage([[-5, -4.5, 3], [-.8, -4.5, 3], [-3, -6.5, 3]], ["#51745f", "#6b8f78", "#8bab90", "#aac6aa", "#c9dcc4"], 9, 2.8);
  }
  function vegetables() {
    const W = 14, H = 6;
    const row = (b, f) => [-10, -3.4, 3.4, 10].map((a, i) => { const [x, y] = iso(a, b, H - 1); return f(x, y, i); }).join("");
    const lettuce = (x, y, i) => foliage([[x, y - 1.8, 3.6]], i % 2 ? ["#5b7f3e", "#789c4d", "#97b863", "#b6cf82", "#d6e3aa"] : ["#6b4a5b", "#86606f", "#a27c80", "#9fb06e", "#c6d295"], i + 4, 3.2);
    const carrot = (x, y) => oval(x, y, 1.8, 1, "#d98345") + tufts([[x, y - .3, 1]], "#5f8d4a", 8, 1.1) + tufts([[x + .6, y - .3, .8]], "#8ab063", 8, .9);
    const tomato = (x, y) => line(`M${r1(x)} ${r1(y)}v-19`, "#a87c52", 1.2) + foliage([[x, y - 5, 3.7], [x - .5, y - 11, 3.6], [x + .3, y - 16, 2.7]], LEAF, Math.round(x) + 50, 3.3)
      + [[-1.8, -6], [1.9, -9.5], [-1.2, -13]].map(([p, q]) => oval(x + p, y + q, 1.35, 1.3, "#cf5040") + oval(x + p - .4, y + q - .4, .45, .4, "#f0a58d")).join("");
    return box(-W - 1.5, W + 1.5, -W - 1.5, W + 1.5, 0, H, WOOD)
      + path(poly([iso(-W, -W, H), iso(W, -W, H), iso(W, W, H), iso(-W, W, H)]), "#5c4433")
      + line(seg(iso(-W - 1.5, W + 1.5, 3), iso(W + 1.5, W + 1.5, 3)), "#8b6543", .7) + line(seg(iso(W + 1.5, W + 1.5, 3), iso(W + 1.5, -W - 1.5, 3)), "#6b4c33", .7)
      + row(-10, tomato) + row(-.5, carrot) + row(9, lettuce);
  }
  function bird(x, y, s, flip) {
    return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">`
      + path("M-7-1Q-3-1-1-3L1 0Q-3 2-7-1", "#6d6257") + path("M-3 0Q-2-6 2-7Q5-7.5 5.5-4.5Q5 0 1 1Q-2 1.5-3 0", "#8a7c6d")
      + path("M1 1Q5 0 5.5-4.5Q3-4.5 2-2Q1.5 0 1 1", "#d98a5b") + path("M5.3-5.3L7.8-4.5L5.5-3.9Z", "#d9a550") + oval(4, -5.3, .55, .55, "#2e2722") + "</g>";
  }
  function birdBath() {
    return oval(2, 1, 13, 5, "#1d3326", .22) + cyl(0, 0, 6.5, 7.5, 2.5, STONE) + cyl(0, -2.5, 2.4, 3.6, 13, STONE)
      + path("M-13-19Q-10-13 0-13Q10-13 13-19Z", STONE[1]) + path("M2-13Q10-13.5 13-19H6Q5-15 2-13", STONE[2])
      + oval(0, -19, 13, 5.5, STONE[0]) + oval(0, -18.7, 10.8, 4.2, WATER[0]) + oval(-.5, -18.2, 9.8, 3.4, WATER[1]) + line("M-6-19q3-1.3 6-.6M2-17.3h4", WATER[2], .8)
      + bird(7, -22, .95, true) + tufts([[-8, 2, .7], [9, 2, .6]], "#7da057", 5, .9);
  }
  /* Akan suyun parıltısı üç hazır karedir, sırayla görünürler. Kesik çizgiyi kaydırmak tarayıcıya saniyede 60 kez bütün bahçeyi
     yeniden boyatıyordu. arcs: [çizgi, kalınlık, başlangıç kayması] */
  function flow(arcs, tube, opacity, shine, k) {
    return arcs.map(([d, w]) => line(d, tube, w, opacity)).join("") + [0, 1, 2].map((n) =>
      `<g class="bh-akis" style="animation-delay:${(-.4 * n / 3).toFixed(3)}s">${arcs.map(([d, w, o]) =>
        `<path d="${d}" stroke="${shine}" stroke-linecap="round" fill="none" stroke-width="${r1(w * k)}" stroke-dasharray="4 8" stroke-dashoffset="${-4 * n - o}"/>`).join("")}</g>`).join("");
  }
  function fountain() {
    const rip = (x, y) => at(x, y, 1, '<g class="bh-ripple"><ellipse rx="4" ry="1.7" fill="none" stroke="#e4f2ef" stroke-width=".8"/></g>');
    return oval(2, 2, 24, 10, "#1d3326", .2) + cyl(0, 0, 21, 21, 6, STONE) + oval(0, -6, 18.5, 8.7, STONE[2]) + oval(0, -5, 18, 8, WATER[0]) + oval(-1, -4.5, 16, 6.5, WATER[1])
      + line("M-12-4q4-1.5 7 0M5-1.5q4-1 7-1.5", WATER[2], .8) + rip(-9, -4) + rip(9, -4) + rip(0, -.5)
      + cyl(0, -5, 2.6, 3.8, 13, STONE)
      + path("M-9.5-22Q-7-17 0-17Q7-17 9.5-22Z", STONE[1]) + path("M1-17Q7-17 9.5-22H4Q3-18.5 1-17", STONE[2])
      + oval(0, -22, 9.5, 4, STONE[0]) + oval(0, -21.7, 7.7, 2.9, WATER[1])
      + flow([["M-8.5-21Q-10.5-13-9.5-4", 1.5, 3], ["M8.5-21Q10.5-13 9.5-4", 1.5, 7], ["M0-18.2Q.6-10 0-1", 1.5, 9],
        ["M0-22Q0-28-3-29Q-5-28-5-22", 1.1, 5], ["M0-22Q0-28 3-29Q5-28 5-22", 1.1, 9]], "#cfe6e4", .75, "#ffffff", .6);
  }
  function pond() {
    const shape = (s, dy) => `M${r1(-23 * s)} ${dy}Q${r1(-22 * s)} ${r1(-9 * s + dy)} ${r1(-7 * s)} ${r1(-9.5 * s + dy)}Q${r1(6 * s)} ${r1(-13 * s + dy)} ${r1(17 * s)} ${r1(-7 * s + dy)}Q${r1(27 * s)} ${r1(-1 * s + dy)} ${r1(17 * s)} ${r1(6 * s + dy)}Q${r1(5 * s)} ${r1(11.5 * s + dy)} ${r1(-10 * s)} ${r1(9 * s + dy)}Q${r1(-23 * s)} ${r1(8 * s + dy)} ${r1(-23 * s)} ${dy}Z`;
    const edge = [[-22, 0, 1], [-18, -6.5, .9], [-9, -9.5, 1], [1, -10.5, .8], [10, -9.5, 1], [18, -5.5, .9], [22, .5, 1], [16, 6, .85], [7, 9, 1], [-3, 9.8, .85], [-12, 8.3, 1], [-19, 5, .85]];
    const stones = (list) => list.map(([x, y, k]) => oval(x, y + .6, 4.3 * k, 2.7 * k, STONE[2]) + oval(x - .3, y - .5, 3.9 * k, 2.1 * k, k === 1 ? STONE[0] : "#c2bcae")).join("");
    const pad = (x, y, r, c) => path(`M${x} ${y}L${r1(x + r)} ${r1(y - r * .12)}A${r} ${r1(r * .5)} 0 1 0 ${r1(x + r * .75)} ${r1(y + r * .33)}Z`, c);
    const lily = (x, y) => path(leaf(x - 2, y - 1, 4.6, 1.5, .5) + leaf(x + 2, y - 1, 4.6, 1.5, -.5), "#dda0b4") + path(leaf(x, y - 2, 4.6, 1.6, -1.57) + leaf(x - 1.2, y - 1.6, 4.2, 1.3, 1) + leaf(x + 1.2, y - 1.6, 4.2, 1.3, -1), "#f6dbe0") + oval(x, y - .9, .8, .6, "#efc55c");
    return path(shape(1, .8), "#7c7a6c") + stones(edge.slice(1, 6)) + path(shape(.9, 0), WATER[0]) + path(shape(.8, 1), "#5f9fa8") + path(shape(.48, 2), "#7ab5b8")
      + line("M-12-3q4-1.3 8 0M3 4.5q4-1 7 0M7-4.5q3-.8 5 0", WATER[2], .8)
      + path("M-3 2.6Q0 .6 4 2.2L7 .8L6 3L7 4.6L4 3.8Q0 5-3 2.6", "#df8347") + path("M-1 2.2Q1 1.2 3 2.4Q1 3.3-1 2.2", "#f6e6d2")
      + pad(-11, 3, 4.6, "#5f8c4f") + pad(-5.5, -4.5, 3.6, "#7ba35f") + pad(12, 1, 4.2, "#6b9856") + lily(-11.5, 2.4) + lily(12.4, .4)
      + stones([edge[0], ...edge.slice(6)])
      + line("M-17-6Q-18-16-20-21M-15-7Q-15-17-14-24M-13-7.5Q-12-14-10-18", "#6d8f55", 1.2) + line("M-20-21v-4M-14-24v-4.5M-10-18v-4", "#7d5a40", 2.2);
  }
  function roseArch() {
    const ribs = (b) => { const p = []; for (let i = 0; i <= 14; i++) { const t = Math.PI * i / 14; p.push(iso(-13 * Math.cos(t), b, 21 + 13 * Math.sin(t))); } return p; };
    const side = (b, c) => line(seg(iso(-13, b), ...ribs(b), iso(13, b)), c, 1.8);
    const back = ribs(-4.5), front = ribs(4.5);
    const slats = line([1, 3, 5, 7, 9, 11, 13].map((i) => seg(back[i], front[i])).join(""), CREAM[1], 1.3);
    const blobs = [], roses = [], rnd = random(17), cs = ["#d9808c", "#eeb3b5", "#f7e3dc"];
    for (let i = 0; i <= 14; i++) { const x = (back[i][0] + front[i][0]) / 2, y = (back[i][1] + front[i][1]) / 2; blobs.push([x + (rnd() - .5) * 2, y, 4 + rnd() * 1.2]); }
    for (const a of [-13, 13]) for (const z of [4, 10, 16]) { const [x, y] = iso(a, 0, z); blobs.push([x + (rnd() - .5) * 2, y, 3.9 + rnd()]); }
    blobs.forEach(([x, y], i) => { roses.push([x + (rnd() - .5) * 5, y + (rnd() - .5) * 5, cs[i % 3], .9 + rnd() * .4]); if (i % 2) roses.push([x + (rnd() - .5) * 6, y + (rnd() - .5) * 6, cs[(i + 1) % 3], .8]); });
    return oval(-12, -6, 7, 3, "#1d3326", .2) + oval(14, 7, 7, 3, "#1d3326", .2)
      + side(-4.5, CREAM[2]) + slats + foliage(blobs, LEAF, 19, 3.6) + side(4.5, CREAM[0]) + heads(roses, 1.65);
  }
  function birdHouse(back) {
    const wall = ["#e9dcc3", "#dfcfb2", "#bda988"], z = 20;
    const gable = path(poly([iso(-5, 5, z + 10), iso(5, 5, z + 10), iso(0, 5, z + 17)]), wall[1]);
    return oval(1, 0, 6, 2.5, "#1d3326", .25) + box(-1.3, 1.3, -1.3, 1.3, 0, z, WOOD) + box(-6, 6, -6, 6, z, z + 1.3, WOOD)
      + box(-5, 5, -5, 5, z + 1.3, z + 10, wall) + gable
      + path(poly([iso(0, -6.5, z + 18), iso(0, 6.5, z + 18), iso(7, 6.5, z + 8.5), iso(7, -6.5, z + 8.5)]), "#7a8f86")
      + path(poly([iso(0, -6.5, z + 18), iso(0, 6.5, z + 18), iso(-7, 6.5, z + 8.5), iso(-7, -6.5, z + 8.5)]), "#9db0a5")
      + line(seg(iso(-7, 6.5, z + 8.5), iso(0, 6.5, z + 18), iso(7, 6.5, z + 8.5)), "#f1e8d6", 1.2)
      + (back ? "" : `<g transform="translate(${iso(0, 5, z + 7.5).join(" ")}) skewY(26)">${oval(0, 0, 2.1, 2.5, "#4d3b30")}</g>` + line(seg(iso(0, 5, z + 3.2), iso(0, 8, z + 3.2)), "#84603f", 1.1))
      + bird(...iso(0, -3, z + 18), .8, !!back)
      + foliage([[-3, -1, 3], [3.5, 0, 2.8]], LEAF, 3, 3) + heads([[-4, -3, "#f4ead6"], [3, -2.5, "#e9a9b4"], [5.5, 0, "#f4ead6"]], 1.2);
  }
  function lampPost() {
    const iron = ["#5b625f", "#414846", "#2d3332"];
    return oval(1, 0, 7, 3, "#1d3326", .25) + cyl(0, 0, 3.2, 4.2, 3, iron) + cyl(0, -3, 1.1, 1.7, 21, iron) + oval(0, -14, 2, 1, iron[0])
      + path("M-3-24H3L4.5-33H-4.5Z", "#dfe6da") + path("M0-24H3L4.5-33H.5Z", "#bccac3")
      + lit(oval(0, -28, 11, 11, "#ffc766", .22) + path("M-3-24H3L4.5-33H-4.5Z", "#ffce73") + oval(0, -28, 2, 3.3, "#fff4cf"))
      + line("M-3-24L-4.5-33M3-24L4.5-33M.3-24V-33", iron[2], .9) + line("M-3.4-24H3.4", iron[1], 1.6)
      + path("M-6-33Q-3-34.5-1.5-38H1.5Q3-34.5 6-33Q0-31-6-33", iron[1]) + path("M-6-33Q-3-34.5-1.5-38H0V-32Q-3-32-6-33", iron[0]) + oval(0, -38.8, 1.2, 1.3, iron[0]);
  }
  /* back: süsün arkadan görünüşü */
  function bench(back) {
    const leg = (a, b, h) => box(a - 1, a + 1, b - 1, b + 1, 0, h, DARKWOOD);
    const seat = [-3.5, -.3, 2.9].map((b) => box(-15, 15, back ? -b - 2.7 : b, back ? -b : b + 2.7, 7, 8.3, WOOD)), k = back ? -1 : 1;
    const arms = [-13, 13].map((a) => box(a - 1, a + 1, back ? -6.5 : 4.5, back ? -4.5 : 6.5, 7, 11.5, DARKWOOD) + box(a - 1.3, a + 1.3, back ? -7 : -4.5, back ? 4.5 : 7, 11.5, 12.8, WOOD)).join("");
    const rest = (b0, b1) => [11.8, 15.5].map((z) => box(-15, 15, b0, b1, z - 2.7, z, WOOD)).join("");
    const shade = path(poly([iso(-15, -5 - (back ? 3 : 0)), iso(17, -5 - (back ? 3 : 0)), iso(17, back ? 7 : 9), iso(-15, back ? 7 : 9)]), "#1d3326", .2);
    const front = leg(-13, 5.5 * k, 7) + leg(13, 5.5 * k, 7);
    return back ? shade + front + seat.reverse().join("") + arms + rest(3.6, 4.6) + leg(-13, 5.4, 18) + leg(13, 5.4, 18)
      : shade + leg(-13, -5, 18) + leg(13, -5, 18) + rest(-5.5, -4.2) + front + seat.join("") + arms;
  }
  function wheelbarrow(back) {
    if (back) return wheelbarrowBack();
    const rnd = random(4), list = [], rim = (a, b, z) => iso(a, b, z);
    for (let a = -8; a <= 6; a += 3.5) for (let b = -5; b <= 5; b += 3.3) { const [x, y] = iso(a, b, 14); list.push([x + rnd() * 2 - 1, y - 2 - rnd() * 5 + Math.abs(b) * .3, ["#e58a86", "#f4ead6", "#c79bc9", "#efb765"][Math.floor(rnd() * 4)], .9 + rnd() * .4]); }
    const tray = path(poly([rim(-10, 7, 14), rim(9, 7, 14), rim(6, 4.5, 5), rim(-7, 4.5, 5)]), WOOD[1]) + path(poly([rim(9, 7, 14), rim(9, -7, 14), rim(6, -4.5, 5), rim(6, 4.5, 5)]), WOOD[2]);
    const wx = iso(13, 0, 4.5);
    const wheel = `<g transform="translate(${wx.join(" ")}) skewY(26)">${oval(0, 0, 4.3, 5.3, "#4b3d33")}${oval(0, 0, 3, 3.9, "#b98f63")}${line("M0-3.8V3.8M-2.9 0H2.9", "#4b3d33", .9)}${oval(0, 0, 1, 1.2, "#4b3d33")}</g>`;
    return oval(1, 2, 21, 7, "#1d3326", .22) + line(seg(iso(-20, -5, 11), iso(12, -2, 5)), WOOD[2], 1.9)
      + wheel + line(seg(iso(-9, 5, 6), iso(-10, 6, 0)) + seg(iso(-9, -4, 6), iso(-10, -5, 0)), WOOD[2], 1.9)
      + tray + line(seg(rim(-9, 6.2, 11), rim(8, 6.2, 11)), "#8f6a46", .7) + path(poly([rim(-10, -7, 14), rim(9, -7, 14), rim(9, 7, 14), rim(-10, 7, 14)]), "#5c4433")
      + foliage([[-10, -20, 5], [-3, -20, 5.5], [3, -15.5, 5], [-8, -15, 5], [0, -13.5, 5], [6, -17, 4]], LEAF, 6, 3.8) + heads(list.sort((p, q) => p[1] - q[1]), 1.7)
      + line(seg(rim(-10, 7, 14), rim(9, 7, 14), rim(9, -7, 14)), WOOD[0], 1.3) + line(seg(iso(-21, 6, 12), iso(12, 2.5, 5)), WOOD[0], 1.9);
  }
  function wheelbarrowBack() {
    const rnd = random(4), list = [], wx = iso(-13, 0, 4.5), cs = ["#e58a86", "#f4ead6", "#c79bc9", "#efb765"];
    for (let a = -6; a <= 8; a += 3.5) for (let b = -5; b <= 5; b += 3.3) { const [x, y] = iso(a, b, 14); list.push([x + rnd() * 2 - 1, y - 2 - rnd() * 5 + Math.abs(b) * .3, cs[Math.floor(rnd() * 4)], .9 + rnd() * .4]); }
    const wheel = `<g transform="translate(${wx.join(" ")}) skewY(26)">${oval(0, 0, 4.3, 5.3, "#4b3d33")}${oval(0, 0, 3, 3.9, "#b98f63")}${line("M0-3.8V3.8M-2.9 0H2.9", "#4b3d33", .9)}${oval(0, 0, 1, 1.2, "#4b3d33")}</g>`;
    const c = mirrored ? [WOOD[2], WOOD[1]] : [WOOD[1], WOOD[2]];
    return oval(1, 2, 21, 7, "#1d3326", .22) + line(seg(iso(20, -5.5, 12), iso(-12, -2, 5)), WOOD[2], 1.9) + wheel
      + line(seg(iso(9, 5, 6), iso(10, 6, 0)) + seg(iso(9, -4, 6), iso(10, -5, 0)), WOOD[2], 1.9)
      + path(poly([iso(-9, 7, 14), iso(10, 7, 14), iso(7, 4.5, 5), iso(-6, 4.5, 5)]), c[0]) + path(poly([iso(10, 7, 14), iso(10, -7, 14), iso(7, -4.5, 5), iso(7, 4.5, 5)]), c[1])
      + line(seg(iso(-8, 6.2, 11), iso(9, 6.2, 11), iso(9, -6.2, 11)), "#8f6a46", .7) + path(poly([iso(-9, -7, 14), iso(10, -7, 14), iso(10, 7, 14), iso(-9, 7, 14)]), "#5c4433")
      + foliage([[-9, -21, 4.5], [-3, -20, 5.5], [3, -15.5, 5], [-8, -16, 5], [0, -13.5, 5], [7, -16, 4.5]], LEAF, 6, 3.8) + heads(list.sort((p, q) => p[1] - q[1]), 1.7)
      + line(seg(iso(-9, 7, 14), iso(10, 7, 14), iso(10, -7, 14)), WOOD[0], 1.3) + line(seg(iso(21, 6.5, 12), iso(-9, 5, 6.5)), WOOD[0], 1.9);
  }
  function swing(back) {
    const k = back ? -1 : 1, across = (b0, b1) => back ? [-b1, -b0] : [b0, b1];
    const frame = (a) => line(seg(iso(a, -10), iso(a, 0, 40)), DARKWOOD[1], 2.3) + line(seg(iso(a, 10), iso(a, 0, 40)), WOOD[0], 2.5) + line(seg(iso(a, -5.5, 18), iso(a, 5.5, 18)), WOOD[1], 1.5);
    const rope = (a) => line(seg(iso(a, -4 * k, 21), iso(a, 0, 39)) + seg(iso(a, 4.5 * k, 11), iso(a, 0, 39)), "#e6dac2", .9);
    const vine = [[-17, 5], [-9, 4], [-2, 3.5], [6, 4], [14, 4.5]].map(([a, r]) => { const [x, y] = iso(a, 0, 41); return [x, y, r]; });
    const pillow = (a, c) => at(...iso(a, -2.5 * k, 12.5), 1, path("M-3.5 0Q-4-6 0-6.5Q4-5 4-1Q3 2-3.5 0", c));
    const rest = (back ? [15, 19] : [19, 15]).map((z) => box(-11.5, 11.5, ...across(-4.5, -3.3), z, z + 2.8, WOOD)).join("")
      + (back ? [-10.5, 0, 10.5].map((a) => box(a - .8, a + .8, 4.5, 5, 10, 21.8, DARKWOOD)).join("") : "");
    const seat = box(-11.5, 11.5, ...across(-4, 5), 9, 10.6, WOOD) + box(-10.5, 10.5, ...across(-3.3, 4.3), 10.6, 12.6, ["#e9e1d2", "#d8ccb8", "#bdae97"]) + pillow(-7, "#c98a7c") + pillow(8, "#8fa58a");
    return path(poly([iso(-15, -9), iso(17, -9), iso(17, 9), iso(-15, 9)]), "#1d3326", .18)
      + frame(-17) + rope(-11) + (back ? seat + rest : rest + seat)
      + rope(11) + frame(17) + box(-19, 19, -1.2, 1.2, 39.5, 42, WOOD)
      + foliage(vine, LEAF, 12, 3.5) + heads(vine.map(([x, y], i) => [x + i % 2 * 3 - 1, y - 1, i % 2 ? "#f4ead6" : "#e9a9b4"]), 1.3);
  }
  function wisteria() {
    const z = 31, post = (a, b) => box(a - 1.3, a + 1.3, b - 1.3, b + 1.3, 0, z, WOOD), rnd = random(31);
    const bunch = (x, y, len) => {
      let d = "", m = "", l = "";
      for (let i = 0; i < 13; i++) { const f = i / 12, w = 2.9 * (1 - f * .85), q = ring(x + (rnd() - .5) * 2 * w, y + f * len, 1.35 - f * .4, 1.25 - f * .4); if (i % 3 === 0) d += q; else if (i % 3 === 1) m += q; else l += q; }
      return path(d, "#7b68ab") + path(m, "#9c8ac8") + path(l, "#c6b8e3");
    };
    const top = [];
    for (let a = -14; a <= 14; a += 7) for (const b of [-9, 0, 9]) { const [x, y] = iso(a, b, z + 3.5); top.push([x + (rnd() - .5) * 3, y, 4.7 + rnd()]); }
    top.sort((p, q) => p[1] - q[1]);
    let back = "", front = "";
    for (let a = -13; a <= 13; a += 5.2) { const [x, y] = iso(a, -9, z); back += bunch(x, y, 8 + rnd() * 3); }
    for (let k = -14; k <= 13; k += 4.5) { const p = iso(k, 11, z), q = iso(14.5, -k * .72, z); front += bunch(p[0], p[1], 9 + rnd() * 5) + bunch(q[0], q[1], 8 + rnd() * 5); }
    return path(poly([iso(-14, -11), iso(16, -11), iso(16, 12), iso(-14, 12)]), "#1d3326", .16)
      + post(-13, -9) + post(13, -9) + back + post(-13, 9) + post(13, 9)
      + box(-16, 16, -10, -8, z, z + 2.2, WOOD) + box(-16, 16, 8, 10, z, z + 2.2, WOOD)
      + [-12, -4, 4, 12].map((a) => box(a - .9, a + .9, -12, 12, z + 2.2, z + 4, WOOD)).join("") + foliage(top, LEAF, 23, 4) + front;
  }
  function waterfall() {
    const fall = (...arcs) => flow(arcs, "#8fc4c6", 1, "#f3fbf9", .45);
    return oval(1, 2, 25, 10, "#1d3326", .2) + rock(-13, -9, 1.15) + rock(12, -10, 1.2) + rock(0, -17, 1.15) + rock(-9, -21, .75) + rock(8, -23, .8) + rock(0, -28, .7)
      + oval(0, 1, 18, 7.5, STONE[2]) + oval(0, .6, 16.5, 6.5, WATER[0]) + oval(0, 1.4, 14, 4.8, WATER[1])
      + path("M-5-31Q0-34 5-31L4.5-28Q0-26-4.5-28Z", WATER[2])
      + fall(["M-2.5-30Q-3.5-22-3-15", 2.6, 3], ["M1.8-30Q2.5-22 1.8-15", 2.8, 8])
      + path("M-7-15Q0-18.5 6-15Q5-11.5 0-11.5Q-6-11.5-7-15", WATER[2]) + fall(["M-4-13.5Q-5-6-4.5 0", 2.5, 6], ["M0-13Q.5-6 0 1", 3, 2], ["M3.7-13.5Q4.5-6 4 0", 2.3, 10])
      + oval(-4.5, .8, 3.4, 1.3, "#f3fbf9", .8) + oval(.5, 1.8, 3.6, 1.4, "#f3fbf9", .8) + oval(4.3, .8, 3, 1.2, "#f3fbf9", .8)
      + at(9, 3, 1, '<g class="bh-ripple"><ellipse rx="4" ry="1.5" fill="none" stroke="#e4f2ef" stroke-width=".8"/></g>')
      + rock(-19, 2, .5) + rock(19, 1.5, .55) + rock(-11, 8, .42, false) + rock(12, 8, .4, false)
      + tufts([[-22, 4, 1], [-15, 1, .9], [22, 3, 1], [16, -1, .8], [-11, -20, .8], [10, -21, .7]], "#6d9455", 9, 1.3)
      + foliage([[-19, -8, 4.5], [20, -8, 4.5]], LEAF, 44, 3.6) + heads([[-20, -10, "#e9a9b4"], [-17, -7, "#f4ead6"], [20, -10.5, "#f4ead6"], [22, -7, "#e9a9b4"]], 1.3);
  }

  /* Bahçeye yakışmayan eski süslerin yerini aynı başarımla kazanılan yenileri alır. */
  const REPLACED = { degirmen: "elarabasi", kosk: "selale", gozlemevi: "salincak", ay: "morsalkim" };
  const decorOf = (ty) => Object.hasOwn(REPLACED, ty) ? REPLACED[ty] : ty;
  const DEC = {
    patika: { turn: 2, n: "Taş patika", stock: 16, join: pathway },
    tas: { turn: 2, n: "Yosunlu kaya", stock: 12, draw: () => rock(-4, 1, 1) + rock(10, 4, .55) + tufts([[-16, 3, .7], [3, 6, .7]], "#7da057", 6, 1) },
    yuva: { turn: 4, n: "Kuş evi", metric: "days", goal: 3, draw: birdHouse },
    cit: { turn: 2, n: "Ahşap çit", metric: "plants", goal: 2, repeat: true, join: fence },
    simsir: { turn: 2, n: "Şimşir çit", metric: "plants", goal: 3, repeat: true, join: hedge },
    cicek: { turn: 2, n: "Çiçek tarhı", metric: "plants", goal: 5, repeat: true, draw: flowerBed },
    lavanta: { n: "Lavanta", metric: "plants", goal: 6, repeat: true, draw: lavender },
    saksi: { turn: 2, n: "Toprak saksılar", metric: "days", goal: 7, draw: pots },
    cesme: { n: "Taş çeşme", metric: "streak", goal: 7, draw: fountain },
    ortanca: { turn: 2, n: "Ortanca", metric: "trees", goal: 5, draw: hydrangea },
    bank: { turn: 4, n: "Ahşap bank", metric: "streak", goal: 14, draw: bench },
    kemer: { turn: 2, n: "Gül kemeri", metric: "trees", goal: 15, draw: roseArch },
    kusbanyosu: { turn: 2, n: "Kuş banyosu", metric: "hours", goal: 20, draw: birdBath },
    sebze: { turn: 2, n: "Sebze yatağı", metric: "days", goal: 30, draw: vegetables },
    golet: { turn: 2, n: "Nilüfer göleti", metric: "streak", goal: 30, draw: pond },
    fener: { n: "Bahçe feneri", metric: "hours", goal: 50, draw: lampPost },
    aycicek: { turn: 2, n: "Ayçiçekleri", metric: "hours", goal: 100, draw: sunflowers },
    elarabasi: { turn: 4, n: "Çiçekli el arabası", metric: "hours", goal: 170, draw: wheelbarrow },
    selale: { n: "Kaya şelalesi", metric: "ancient", goal: 30, rare: true, draw: waterfall },
    morsalkim: { turn: 2, n: "Mor salkım", metric: "streak", goal: 60, rare: true, draw: wisteria },
    salincak: { turn: 4, n: "Bahçe salıncağı", metric: "hours", goal: 300, rare: true, draw: swing },
  };
  /* Süsün verilen yöndeki çizimi. 0 sol-aşağı, 1 sağ-aşağı, 2 sağ-yukarı, 3 sol-yukarı bakar.
     İki yönlülerde (çit, kemer, gölet…) 1 ayna görüntüsüdür. */
  const views = new Map();
  function view(ty, dir = 0) {
    const item = DEC[ty], turn = item.turn || 1, d = Number.isInteger(dir) ? ((dir % turn) + turn) % turn : 0, key = ty + d;
    if (views.has(key)) return views.get(key);
    let art;
    if (item.join) art = item.join(d ? [0, 0, 1, 1] : [1, 1, 0, 0]);
    else {
      mirrored = d % 2 === 1;
      try { art = item.draw(d > 1); } finally { mirrored = false; }
      if (d % 2) art = `<g transform="scale(-1 1)">${art}</g>`;
    }
    views.set(key, art);
    return art;
  }

  // Cihazın yerel saati. Boyama, çalışma kayıtlarından ve sayacın durumundan bağımsızdır.
  function gardenTime(now) {
    const hour = now.getHours(), minute = now.getMinutes(), t = hour + minute/60;
    const rise = (a,b) => {
      const f = Math.max(0, Math.min(1, (t-a)/(b-a)));
      return f*f*(3-2*f);
    };
    const day = rise(7,8) - rise(17,18);
    const night = 1 - rise(6,7) + rise(18,19);
    const dusk = 1-day-night;
    const lamps = 1 - rise(6.5,7) + rise(18,18.5);
    const phase = t < 6 || t >= 19 ? "Gece" : t < 8 ? "Şafak" : t < 17 ? "Gündüz" : "Gün batımı";
    const clock = [hour,minute].map(x => String(x).padStart(2,"0")).join(":");
    const color = (noon, twilight, midnight) => {
      const channel = (c,i) => parseInt(c.slice(i,i+2),16);
      return "#" + [1,3,5].map(i => Math.round(
        day*channel(noon,i) + dusk*channel(twilight,i) + night*channel(midnight,i)
      ).toString(16).padStart(2,"0")).join("");
    };
    const vars = {
      zenith: color("#a9cddd","#9a90b8","#141c3c"),
      horizon: color("#dfeae0","#f1c3a8","#33436a"),
      haze: color("#f3f0dc","#f8dfb4","#55688c"),
      hill: color("#b9cdbd","#c4a3a6","#3a4a6c"),
      ridge: color("#a3bfa0","#ab9088","#2f4160"),
      far: color("#8fb08a","#95836f","#273a55"),
      mid: color("#7ba176","#7f7a5f","#203149"),
      near: color("#6a9364","#6c7050","#1a2a3f"),
      grass: color("#a6c376","#c0b46c","#3d5c56"),
      grassAlt: color("#9ebd6f","#b8ac66","#385651"),
      line: color("#ffffff","#fff7dd","#cfe6dc"),
      meadow: color("#b4c98a","#c9b880","#466361"),
      field: color("#7da05f","#938b55","#27423f"),
      blade: color("#7fa35a","#978f50","#2f4d4f"),
      speck: color("#f7f2df","#f8e8c8","#8fa9a8"),
      warmth: (.16*dusk).toFixed(3),
      dim: (41*night+10*dusk).toFixed(2)+"%",
      stars: night.toFixed(3),
      sun: (1-night).toFixed(3),
      clouds: (1-night*.92).toFixed(3),
      lamps: lamps.toFixed(3),
      daylight: day.toFixed(3)
    };
    // Gün ve gece yayları gece yarısında da süreklidir.
    const arc = f => [(.315 + .37*f).toFixed(4), (49-26*Math.sin(Math.PI*f)).toFixed(2)];
    return { phase, clock, vars, sun:arc((t-6)/13), moon:arc(((t+6)%24)/13) };
  }

  function illuminate(land, light) {
    for (const [name,value] of Object.entries(light.vars))
      land.style.setProperty("--bh-"+name,value);
    const width = Number(land.dataset.sceneWidth);
    for (const name of ["sun","moon"]) {
      const [fraction,y] = light[name];
      land.querySelector(".bh-"+name)?.setAttribute("transform",`translate(${(width*fraction).toFixed(2)} ${y})`);
    }
    if (land.id === "bh-land") {
      $("#bh-daytime").textContent = light.phase + " · " + light.clock;
      $("#bh-inv").style.setProperty("--bh-lamps",light.vars.lamps);
    }
  }

  function refreshDaylight() {
    if (document.hidden) return;
    const scenes = document.querySelectorAll(".bh-land[data-scene-width]");
    if (!scenes.length) return;
    const light = gardenTime(new Date());
    scenes.forEach(land => illuminate(land, light));
  }
  let lastGardenMinute = -1;
  document.addEventListener("visibilitychange",refreshDaylight);
  addEventListener("pageshow",refreshDaylight);
  addEventListener("focus",refreshDaylight);

  // Ortak çizimler tek sahneye ait. Profil ve arkadaş bahçeleri aynı sayfada açılabilir.
  let sceneNumber = 0;
  const EDGE = 26; /* bahçenin iki yanında, bordür için kalan pay */
  const sceneCache = new Map();
  function scenery(w, height, N, oy, id) {
    const fill = name => `url(#${id}-${name})`;
    const gradient = (name, stops) =>
      `<linearGradient id="${id}-${name}" x2="0" y2="1">${stops.map((color,i) =>
        `<stop offset="${i/(stops.length-1)}" stop-color="${color}"/>`).join("")}</linearGradient>`;
    const defs = `<defs>
      <radialGradient id="${id}-halo">
        <stop stop-color="#eef6ff" stop-opacity=".55"/><stop offset=".45" stop-color="#b9d4ee" stop-opacity=".18"/>
        <stop offset="1" stop-color="#9dbde0" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id}-sunglow">
        <stop stop-color="#fff6d6" stop-opacity=".95"/><stop offset=".3" stop-color="#fff0c4" stop-opacity=".4"/>
        <stop offset="1" stop-color="#fff0c4" stop-opacity="0"/>
      </radialGradient>` + gradient("sky",["var(--bh-zenith)","var(--bh-horizon)","var(--bh-haze)"])
      + gradient("floor",["var(--bh-meadow)","var(--bh-field)","var(--bh-field)"]) + "</defs>";
    const sky = `<rect width="${w}" height="112" fill="${fill("sky")}"/>`
      + '<g opacity="var(--bh-stars)">' + repeat(Math.round(w*.13), i => {
        const px = w * ((.17 + i*.618034) % 1), py = 2 + 62 * ((.25 + i*.414214) % 1);
        return oval(px,py,.4+i%4*.14,.4+i%4*.14,"#e6eefa",.5+(i%3)*.18);
      }) + '</g>'
      + '<g class="bh-sun" opacity="var(--bh-sun)">' + oval(0,0,46,46,fill("sunglow")) + oval(0,0,9.5,9.5,"#fffbea") + '</g>'
      + '<g class="bh-moon" opacity="var(--bh-stars)">' + oval(0,0,38,38,fill("halo")) + oval(0,0,9,9,"#eef1ea")
      + oval(-3,-2.5,1.8,1.6,"#d6dcd8") + oval(2.6,1.6,2.2,2,"#d9dfda") + oval(-1.4,4,1.2,1,"#d6dcd8") + '</g>'
      + '<g opacity="var(--bh-clouds)">' + repeat(4,i=>at(w*(.12+i*.25),[30,15,36,22][i],[.8,.6,.7,.9][i],
        path("M-38 0Q-36-5-27-5Q-22-12-12-9Q-3-19 10-10Q21-13 26-5Q35-6 38 0Q0 2.5-38 0Z","#ffffff",.6))) + '</g>';
    if (!sceneCache.has(N)) sceneCache.set(N, land(w, height, N, oy));
    return '<g aria-hidden="true" pointer-events="none">' + defs + sky + sceneCache.get(N).replaceAll("@id", id) + "</g>";
  }
  /* gökyüzü dışında kalan, saate göre yalnızca rengi değişen sabit kısım */
  function land(w, height, N, oy) {
    const x = w/2, y = oy-16, L = N*32, k = w/436, rnd = random(N*7+3);
    const P = (a,b,z=0) => { const p = iso(a,b,z); return [x+p[0], y+p[1]]; };
    const quad = (a0,a1,b0,b1,z=0) => poly([P(a0,b0,z),P(a1,b0,z),P(a1,b1,z),P(a0,b1,z)]);
    /* uzak tepeler ve yumuşak ağaç sıraları */
    const wood = (base, r, step) => {
      let d = `M0 ${base+30}`, top = "";
      for (let px = -step; px < w+step; px += step*(.7+rnd()*.6)) {
        const s = r*(.7+rnd()*.6);
        top += ring(px, base-s*.35, s, s*(.8+rnd()*.25));
      }
      return d + `H${w}V${base}H0Z` + top;
    };
    const hills = path(`M0 62Q${w*.18} 40 ${w*.4} 56T${w*.78} 48T${w} 56V112H0Z`,"var(--bh-hill)")
      + path(`M0 74Q${w*.22} 66 ${w*.46} 72T${w} 66V112H0Z`,"var(--bh-ridge)")
      + path(wood(80,5.5,7),"var(--bh-far)") + path(wood(87,8,11),"var(--bh-mid)") + path(wood(94,8,13),"var(--bh-near)");
    const meadow = path(`M0 96Q${w*.25} 91 ${w*.5} 94T${w} 95V${height}H0Z`,"url(#@id-floor)")
      + repeat(26,i=>oval((i*157)%w, 104+(i*71)%(height-108), 14+i%5*7, 2+i%3, i%2 ? "#c9d99b" : "#66894f", .16));
    /* çayır çiçekleri yalnızca bahçenin dışına serpilir */
    const free = (px,py,m) => Math.abs(px-x) > (py < y+L ? py-y : y+2*L-py)+m;
    const dots = {}, grass = [[],[]];
    for (let i=0;i<N*62;i++) {
      const px = rnd()*w, py = 102+rnd()*(height-104);
      if (!free(px,py,30)) continue;
      const near = .55+py/height*.6;
      if (i%3) grass[i%2].push([px,py,near*(.6+rnd()*.5)]);
      else { const c = ["#f6efdc","#f0d27c","#dfa3ae","#b9a5d6"][i%4]; dots[c] = (dots[c]||"")+ring(px,py-2.4*near,1.15*near,.95*near); }
    }
    const wild = tufts(grass[0],"#6f9553",6,.9) + tufts(grass[1],"#bdd08e",5,.8)
      + Object.entries(dots).map(([c,d])=>path(d,c)).join("");
    /* yanlarda birkaç bahçe ağacı */
    const tree = (id,px,py,s,v) => at(px,py,r1(s*k*10)/10, plant(5,null,v,false,{id}));
    const trees = tree("mese",w*.05,128,1.15,1) + tree("altin",w*.17,113,.8,2) + tree("cam",w*.255,104,.72,1) + tree("cam",w*.295,102,.55,2)
      + tree("sakura",w*.93,127,1.1,1) + tree("cam",w*.815,109,.82,2) + tree("mese",w*.735,102,.62,0);
    const shrubs = (list) => list.map(([px,py,s,v,tone]) => at(px,py,r1(s*k*10)/10,
      foliage([[8,-6,7],[-8,-6,7],[0,-10,8.5],[0,-4,7]],tone||LEAF,v,4.4))).join("");
    /* bahçe: çakıl yol, taş bordür, arkada budanmış şimşir */
    const G = 15, HG = 13;
    const gravel = path(quad(-G-3,L+G+2,-G-3,L+G+2),"#5f8048",.35) + path(quad(-G,L+G,-G,L+G),"#d8ccae")
      + (()=>{ let a="",b=""; for(let i=0;i<N*46;i++){ const u=-G+rnd()*(L+2*G), t=rnd()*(G-4)+L+4, p=i%2?P(u,t):P(t,u); (i%3?a+=ring(p[0],p[1],.8,.45):b+=ring(p[0],p[1],.9,.5)); } return path(a,"#bdaf8d")+path(b,"#efe6cf"); })();
    let backs = "";
    const HS = 16;
    for (let u=-13; u<L+3; u+=HS) {
      const e = Math.min(u+HS,L+4);
      const [px,py] = [x,y];
      backs += at(px,py,1,hedgeBlock(-13,-4,u,e,HG,u+400)) ;
    }
    let backs2 = "";
    for (let u=-4; u<L+3; u+=HS) backs2 += at(x,y,1,hedgeBlock(u,Math.min(u+HS,L+4),-13,-4,HG,u+900));
    const knob = (a,b) => { const [px,py]=P(a,b); return at(px,py,1,hedgeBlock(-6,6,-6,6,16,a+b+70)+foliage([[0,-22,7.5]],BOX,77,3.6)); };
    const curb = repeat(2*N*2,i=>{
      const side=i%2, u=Math.floor(i/2)*16, tone=["#cbc5b6","#c3bdae","#d3cdbf"][(i*7)%3];
      const c=[tone,"#a19b8d","#87816f"];
      return at(x,y,1, side ? box(u+.5,u+15.5,L,L+4,0,2.8,c) : box(L,L+4,u+.5,u+15.5,0,2.8,c));
    });
    const ground = path(quad(-4,L+1,-4,L+1),"#7f9f59");
    /* ön köşeler */
    const corner = repeat(2,i=>{
      const X = px => i ? w-px*k : px*k, H = height;
      const lav = (px,py,s) => at(X(px),py,r1(s*k*10)/10,lavender());
      return shrubs([[X(8),H-66*k,1.5,3],[X(34),H-44*k,1.3,5],[X(6),H-30*k,1.8,7]])
        + (i ? at(X(66),H-20*k,r1(k*11)/10,hydrangea()) : at(X(64),H-22*k,r1(k*9)/10,rock(0,0,1.1)+rock(15,4,.6)))
        + lav(26,H-14*k,1) + lav(98,H-6*k,.85)
        + shrubs([[X(132),H+3*k,.9,9]]);
    });
    return hills + moonlit(meadow + trees + wild + gravel + ground + backs + backs2 + knob(L+4,-9) + knob(-9,L+4) + curb + corner)
      + `<rect width="${w}" height="${height}" fill="#f0a070" opacity="var(--bh-warmth)"/>`;
  }
  function texture(v) {
    if (v % 5 > 2) return "";
    const pts = repeat(3, i => " " + (((v*(i+3)+i*11)%27)-13) + "," + (((v*(i+9))%9)-3)).trim().split(" ").map(p => p.split(",").map(Number));
    return v % 5 === 0 ? tufts(pts.slice(0,2),"var(--bh-blade)",3.4,.7)
      : v % 5 === 1 ? tufts(pts.slice(0,1),"var(--bh-blade)",3.4,.7) + path(ring(pts[1][0],pts[1][1],1,.8)+ring(pts[2][0],pts[2][1],.9,.7),"var(--bh-speck)") : "";
  }
  // Seri, farklı tarihlerdeki kayıtlı çalışma dakikalarına dayanır.
  const units = {
    days: "çalışma günü", streak: "günlük seri", trees: "ağaç",
    ancient: "ulu ağaç", hours: "saat çalışma", plants: "bitki",
  };
  function achievements(all) {
    const minutes = Object.values(days());
    const stats = {
      days: minutes.filter(m => m >= 10).length, streak: streakBest(),
      hours: Math.floor(minutes.reduce((a,b) => a + Number(b), 0) / 60),
      plants: 0, trees: 0, ancient: 0,
    };
    for (const key of all) {
      const stage = stOf(key);
      if (stage > 0) stats.plants++;
      if (stage >= 4) stats.trees++;
      if (stage === 5) stats.ancient++;
    }
    return stats;
  }
  function reward(item, stats) {
    if (!item.metric) return { total: item.stock, rule: "Başlangıç süsü" };
    const value = stats[item.metric], goal = item.goal;
    const total = item.repeat ? Math.floor(value / goal) : Number(value >= goal);
    const rule = item.repeat ? "Her " + goal + " bitkide bir" : goal + " " + units[item.metric];
    return { total, rule, value, goal };
  }

  /* ---------- envanter ---------- */
  function inventory(all, stats) {
    const P = new Set(Object.values(B().p)),
      t = today();
    const del = B().del || {};
    const pl = all
      .filter((k) => !P.has("d:" + k) && !del[k])
      .map((k) => ({ id: "d:" + k, k }));
    const used = {};
    [...P].forEach((id) => {
      if (id.startsWith("o:")) {
        const ty = id.split(":")[1];
        used[ty] = (used[ty] || 0) + 1;
      }
    });
    const dec = Object.entries(DEC).map(([ty, item]) => {
      const grant = reward(item, stats);
      if (ty === "bank" && B().keptBench) grant.total = 1;
      // Önceki sürümde yerleştirilmiş süsleri bahçeden silme.
      const tot = Math.max(grant.total, used[ty] || 0);
      return { ty, ...grant, left: tot - (used[ty] || 0), tot };
    });
    return { pl, dec };
  }
  const liveMin = () =>
    Math.floor(liveSec() / 60); /* çalışan (ya da duraklatılmış) oturum dahil */
  const minOf = (k) => Math.floor(seconds(k) / 60);
  const size = () => {
    const n = Math.max(
      keys().filter((k) => stOf(k) > 0).length,
      Math.max(
        0,
        ...Object.keys(B().p).flatMap((x) => x.split(",").map(Number)),
      ) >= 8
        ? 80
        : Object.keys(B().p).some((x) => /[67]/.test(x))
          ? 40
          : 0,
    );
    return n >= 80 ? 10 : n >= 40 ? 8 : 6;
  };
  /* Yön, süsün kendi kimliğiyle saklanır (b.r); taşınınca korunur, envantere alınınca silinir. */
  const dirs = {}; /* aynı türden sıradaki süs son yönle yerleşir */
  let placed = null; /* az önce yerleştirilen kare: hemen çevrilebilsin */
  function joined(pos) {
    const P = B().p, ty = P[pos]?.split(":")[1], [r, c] = pos.split(",").map(Number);
    return !!DEC[ty]?.join && [[0,1],[0,-1],[1,0],[-1,0]].some(([y, x]) => P[(r+y)+","+(c+x)]?.startsWith("o:" + ty + ":"));
  }
  const canTurn = (id) => id?.startsWith("o:") && DEC[id.split(":")[1]]?.turn > 1;
  function turnItem(pos) {
    const b = B(), id = b.p[pos];
    if (!canTurn(id) || joined(pos)) return;
    const ty = id.split(":")[1], dir = ((b.r?.[id] || 0) + 1) % DEC[ty].turn;
    b.r ??= {};
    if (dir) b.r[id] = dir; else delete b.r[id];
    dirs[ty] = dir;
    save();
    draw();
  }
  const turnButton = (pos) => {
    const el = h("button", { type: "button", class: "bh-turn", onclick: () => turnItem(pos) });
    el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/></svg>Çevir';
    return el;
  };
  let sel =
    null; /* seçili envanter öğesi ya da taşınan dikili öğe: {id, from?} */

  /* ---------- sayfa ---------- */
  const back = h("button", { class: "bk", "data-g": "home" });
  back.innerHTML =
    '<i style="width:20px;height:20px;display:block">' +
    svg("back") +
    "</i>Ana Sayfa";
  const page = h("div", { class: "pg hide", id: "p-bahce" }, [
    h("div", { class: "nb" }, [
      back,
      h("span", { class: "nt", text: "Odak Bahçesi" }),
      h("span"),
    ]),
    h("div", { class: "in" }, [
      h("header", {class:"bh-head"}, [
        h("h1", { class: "lt", text: "Odak Bahçesi" }),
        h("button", {class:"bh-friends", type:"button", onclick:visitFriends,"aria-label":"Arkadaşlarımın bahçeleri"},
          [roomIcon("users"), "Arkadaşlarım"]),
      ]),
      h("div", {class:"bh-layout"}, [
        h("div",{class:"bh-column"},[
          h("section", {class:"bh-board"}, [
            h("div", {class:"bh-tools"}, [
              h("span",{id:"bh-daytime"}),
              h("div",{class:"bh-zoom",role:"group","aria-label":"Bahçe boyutu"},[
                h("button",{id:"bh-zoom-out",type:"button",text:"−","aria-label":"Uzaklaştır"}),
                h("span",{id:"bh-zoom-value","aria-live":"polite"}),
                h("button",{id:"bh-zoom-in",type:"button",text:"+","aria-label":"Yakınlaştır"}),
                h("button",{id:"bh-fit",type:"button",text:"Sığdır","aria-label":"Bahçeyi ekrana sığdır"}),
              ]),
            ]),
            h("div", {class:"bh-land", id:"bh-land"}),
            h("div", {id:"bh-pan-help",hidden:"",text:"Bahçeyi görmek için sağa veya sola kaydır."}),
            h("div", {class:"bh-bar2", id:"bh-hint", role:"status"}),
          ]),
          h("section", {class:"bh-shelf"}, [
            h("div", { class: "bh-glr" }, [
              h("h2", { id: "bh-invt", text: "Envanter" }),
              h("span", { class: "bh-seg", id: "bh-seg" }),
            ]),
            h("div", { class: "bh-inv", id: "bh-inv" }),
          ]),
        ]),
        h("div",{class:"bh-column"},[
          h("section", { class: "bh-hero", id: "bh-hero" }),
          h("section", { class: "bh-seed", id: "bh-seed", "aria-label":"Tohum seçimi" }),
          h("section", { class: "bh-leg", id: "bh-leg" }),
          h("section", {class:"bh-summary"}, [
            h("h2",{text:"Bahçen sayılarla"}),
            h("div", { class: "bh-st", id: "bh-st" }),
            h("p",{text:"Günde en az 10 dakika çalışarak serini sürdür. Bahçen 40 bitkide 8×8, 80 bitkide 10×10 olur."}),
          ]),
        ]),
      ]),
    ]),
  ]);
  $("#app .nav").before(page);
  PG.push("bahce");
  DEEP.push("bahce");
  page.addEventListener(
    "scroll",
    () => page.querySelector(".nb").classList.toggle("sc", page.scrollTop > 36),
    { passive: true },
  );
  const ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-8"/><path d="M12 13c0-4.5-3-7-7.5-7 0 4.5 3 7 7.5 7z"/><path d="M12 11c0-4 2.5-6.5 7.5-6.5 0 4-2.5 6.5-7.5 6.5z"/><path d="M6 21h12"/></svg>';
  const list =
    document.getElementById("home-list") ||
    document.querySelector("#p-home .grp.ic:not(#resume)");
  if (list && !list.querySelector('[data-g="bahce"]')) {
    const ic = h("i", { class: "ib", style: "--c:#2b8a3e" });
    ic.innerHTML = ICON;
    const ch = h("i", { class: "ch" });
    ch.innerHTML = svg("chev");
    const row = h("button", { class: "row", "data-g": "bahce" }, [
      ic,
      h("span", { class: "n" }, [
        "Odak Bahçesi",
        h("small", { text: "Bitki yetiştir, bahçeni kur" }),
      ]),
      ch,
    ]);
    const after = list.querySelector('.row[data-g="rozet"]');
    after ? after.after(row) : list.append(row);
  }
  // Telefonda bir karenin kısa köşegeni yaklaşık 44 px veya daha büyük olsun.
  function defaultScale(width, n) {
    return Math.min(3, Math.max(1, Math.ceil((n*64+2*EDGE)*44/32/width*4)/4));
  }
  const viewport = $("#bh-land");
  if (window.IntersectionObserver) new IntersectionObserver((e) => viewport.classList.toggle("uzak", !e[e.length - 1].isIntersecting),
    { rootMargin: "80px" }).observe(viewport);
  let zoom = 1, customZoom = false, lastWidth = 0, plotSize = 0;
  function resizePlot(n, requested) {
    const width = viewport.clientWidth;
    if (!width || !n) return;
    const manual = requested != null;
    if (!manual && lastWidth === width && plotSize === n) return;
    const center = lastWidth && plotSize === n
      ? (viewport.scrollLeft + lastWidth/2) / (lastWidth*zoom) : .5;
    if (manual) customZoom = true;
    if (lastWidth && (width < 700) !== (lastWidth < 700)) customZoom = false;
    const maxZoom = width < 700 ? 3 : 2;
    const target = manual ? requested : customZoom ? zoom : defaultScale(width,n);
    zoom = Math.min(maxZoom, Math.max(1,target));
    lastWidth = width;
    plotSize = n;
    viewport.style.setProperty("--bh-zoom", zoom);
    viewport.scrollLeft = Math.max(0, width * (zoom*center - .5));
    viewport.classList.toggle("bh-pannable",zoom>1);
    $("#bh-zoom-value").textContent = "%" + Math.round(zoom*100);
    $("#bh-zoom-in").disabled = zoom >= maxZoom;
    $("#bh-zoom-out").disabled = $("#bh-fit").disabled = zoom <= 1;
    $("#bh-pan-help").hidden = zoom <= 1;
  }
  $("#bh-zoom-out").onclick = () => resizePlot(plotSize, zoom-.25);
  $("#bh-zoom-in").onclick = () => resizePlot(plotSize, zoom+.25);
  $("#bh-fit").onclick = () => resizePlot(plotSize,1);
  if (typeof ResizeObserver !== "undefined")
    new ResizeObserver(() => resizePlot(plotSize)).observe(viewport);
  else addEventListener("resize", () => resizePlot(plotSize));

  // Telefonda tarayıcının doğal kaydırması, bilgisayarda fareyle sürükleme.
  let pan = null, dragged = false;
  viewport.addEventListener("pointerdown", e => {
    dragged = false;
    if (zoom > 1 && e.pointerType === "mouse" && e.button === 0)
      pan = {id:e.pointerId, start:e.clientX, left:viewport.scrollLeft};
  });
  viewport.addEventListener("pointermove", e => {
    if (!pan || e.pointerId !== pan.id) return;
    const delta = e.clientX-pan.start;
    if (!dragged && Math.abs(delta) < 5) return;
    if (!dragged) viewport.setPointerCapture(e.pointerId);
    dragged = true;
    viewport.scrollLeft = pan.left-delta;
  });
  const release = e => { if (e.pointerId === pan?.id) pan = null; };
  addEventListener("pointerup",release);
  addEventListener("pointercancel",release);
  viewport.addEventListener("click", e => {
    if (dragged && e.detail) { dragged = false; return; }
    const spin = e.target.closest("[data-spin]");
    if (spin) return turnItem(spin.dataset.spin);
    const cell = e.target.closest("[data-k]");
    if (cell) tap(cell.dataset.k);
  });
  viewport.addEventListener("keydown", e => {
    if (e.target.dataset.spin && ["Enter"," "].includes(e.key)) {
      e.preventDefault();
      turnItem(e.target.dataset.spin);
      return viewport.querySelector("[data-spin]")?.focus({ preventScroll: true });
    }
    if (e.target.dataset.k && ["Enter"," "].includes(e.key)) {
      e.preventDefault();
      tap(e.target.dataset.k);
    }
  });

  let tab = "pl";

  // Only placed items and their appearance, never study dates or session logs.
  function snapshot() {
    const cells = {};
    for (const [pos,it] of Object.entries(B().p)) {
      if (!/^\d,\d$/.test(pos) || typeof it!=="string") continue;
      if(it.startsWith("d:")){
        const k=it.slice(2);
        cells[pos]={plant:spOf(k)?.id||"",stage:stOf(k),variant:hash(k)%21};
      }else if(it.startsWith("o:")){cells[pos]={decor:it.split(":")[1]};const dir=B().r?.[it];if(dir)cells[pos].dir=dir}
    }
    return {size:size(),cells};
  }
  /* profil sekmesi için: kendi bahçen anlık, arkadaşınki paylaşılan kayıttan, salt okunur */
  window.gardenInto=async(el,u)=>{try{const own=!u||u===me();let data=own?snapshot():null;
    const ciz=d=>{if(!d||!Object.keys(d.cells||{}).length)return false;const land=h("div",{class:"bh-land"});renderLand(land,d,true);el.replaceChildren(land);return true};
    if(!own){if(!connected(u))return false;const onb=(DEPO.al("bahce")||{})[u];let son="";if(onb&&ciz(onb))son=JSON.stringify(onb);   /* önce cihazdaki son hâli */
      const d=await onde(db.collection("gardens").doc(u).get());if(!connected(u)){el.replaceChildren();return false}data=d.exists?d.data():null;DEPO.kisi("bahce",u,data,40);if(son&&JSON.stringify(data)===son)return true}
    return ciz(data)}catch(e){
      if(e.code==='permission-denied'){el.replaceChildren();DEPO.kisi("bahce",u,null,40)}
      else console.warn('Bahçe görünümü',e);
      return false}};
  let lastShared="";
  window.syncGarden=async()=>{
    if(!S || !auth.currentUser)return;
    const owner=me(), data=snapshot(), key=owner+JSON.stringify(data);
    if(key===lastShared)return;
    const prev=lastShared;
    lastShared=key;
    try{await db.collection("gardens").doc(owner).set(data)}
    catch(e){if(lastShared===key)lastShared=prev;console.warn("Bahçe paylaşımı",e.code)}
  };
  const connected=u=>!!u&&akisGorunur(u)&&FR.links.some(l=>l.ok&&!l.ending&&other(l)===u);
  function visitFriends(){
    if(!FR.blkReady)return toast("Arkadaş bilgileri yükleniyor. Biraz sonra tekrar dene.");
    openSheet(close=>{
      const view=h("div",{class:"bh-visits"}),title=h("b"),back=h("button",{class:"tb",type:"button",text:"Geri"});
      const people=friends().filter(connected),records=new Map(),sira=d=>!d?2:Object.keys(d.cells||{}).length?0:1;
      /* son görülen bahçeler hemen listelenir, arkada yenilenir */
      {const onb=DEPO.al("bahce")||{};for(const u of people)if(u in onb)records.set(u,{data:onb[u],rank:sira(onb[u])})}
      const status=["Bahçesi var","Bahçesi boş","Paylaşılmış bahçe yok","Bilgi alınamadı","Kontrol ediliyor…"];
      let active=null,cursor=0;
      function list(){
        active=null;back.hidden=true;title.textContent="Arkadaş bahçeleri";
        const rank=u=>records.get(u)?.rank??4;
        const rows=people.filter(connected).sort((a,b)=>rank(a)-rank(b)||nameOf(a).localeCompare(nameOf(b),"tr"));
        const focus=view.querySelector("button:focus")?.dataset.friend;
        view.replaceChildren(rows.length?h("div",{class:"grp"},rows.map(u=>{
          const n=rank(u),b=h("button",{type:"button",class:"row","data-friend":u,onclick:()=>visit(u)},[
            avatar(u,38,false),h("span",{class:"n"},[nameOf(u),h("small",{class:"mut",text:status[n]})]),
            ...(n<2?[roomIcon("chev")]:[])
          ]);
          b.disabled=n===2;
          if(n===0)b.querySelector(".n > small.mut").style.color="var(--grn)";
          return b;
        })):h("div",{class:"empty",text:"Arkadaş eklediğinde bahçelerini burada görebilirsin."}));
        if(focus)Array.from(view.querySelectorAll("[data-friend]")).find(b=>b.dataset.friend===focus)?.focus({preventScroll:true});
      }
      async function read(u){
        try{
          const doc=await T(onde(db.collection("gardens").doc(u).get()),8000);
          if(!connected(u))return;
          const data=doc.exists?doc.data():null;
          DEPO.kisi("bahce",u,data,40);records.set(u,{data,rank:sira(data)});
        }catch(e){
          if(e.code==='permission-denied'){DEPO.kisi("bahce",u,null,40);records.set(u,{rank:2});if(active===u)list()}
          else if(!records.has(u))records.set(u,{rank:3})
        }
        yenile();
      }
      /* satırlar geldikçe yerine oturur; hepsinin bitmesi beklenmez */
      let yt=0;const yenile=()=>{if(!yt)yt=setTimeout(()=>{yt=0;if(view.isConnected&&active===null)list()},140)};
      async function load(){
        while(cursor<people.length&&view.isConnected){
          const u=people[cursor++];
          if(connected(u))await read(u);
        }
      }
      async function visit(u){
        if(!connected(u))return list();
        active=u;back.hidden=false;title.textContent=nameOf(u);
        if(!records.has(u)||records.get(u).rank===3){
          view.replaceChildren(iskelet(1,"isk-bh"));await read(u);
          if(active!==u||!view.isConnected)return;
        }
        if(!connected(u))return list();
        const record=records.get(u);
        if(!record?.data){view.textContent=record?.rank===2?status[2]:"Bahçe yüklenemedi. Geri dönüp tekrar dene.";return}
        const land=h("div",{class:"bh-land"}),info=h("div",{class:"bh-info",role:"status",text:record.rank===1?"Bu bahçe henüz boş.":"Bitki veya süsün üzerine dokunarak incele."});
        renderLand(land,record.data,true);
        function inspect(e){
          const g=e.target.closest("[data-inspect]");
          if(!g||!connected(u))return;
          land.querySelector(".sel")?.classList.remove("sel");g.classList.add("sel");
          info.textContent=g.dataset.inspect;
        }
        land.addEventListener("click",inspect);
        land.addEventListener("keydown",e=>{
          if(e.target.dataset.inspect&&["Enter"," "].includes(e.key)){e.preventDefault();inspect(e)}
        });
        view.replaceChildren(land,info);
      }
      back.onclick=list;list();
      queueMicrotask(async()=>{
        await Promise.all(Array.from({length:Math.min(6,people.length)},load));
        if(view.isConnected&&active===null)list();
      });
      return [h("div",{class:"sh"},[back,title,h("button",{class:"tb b",text:"Kapat",onclick:close})]),view];
    });
  }
  // Yalnızca yerleştirilmiş nesnelerin boyasını gece paletine yaklaştırır.
  // Işık yayan parçalar kendi rengini korur. Envanter ve tohum çizimleri değişmez.
  const supportsMix = typeof CSS === "undefined" || CSS.supports("fill","color-mix(in srgb, red, blue 40%)");
  const moonlit = art => supportsMix
    ? art.replace(/(fill|stroke)="(#[a-f\d]{3,6})"/gi,
        (_,prop,paint) => `${prop}="color-mix(in srgb, ${paint}, #102352 var(--bh-dim,0%))"`)
    : art;

  // Mesafeyi bahçe karelerinde, ışığın geliş yönünü izometrik görünümde hesapla.
  function treeLighting(tree, stage, row, col, sources, sceneId, scale) {
    const base = moonlit(tree);
    if (stage < 1 || !sources.length) return base;
    const key = sceneId+"-tree-"+row+"-"+col, height = [0,16,20,34,50,60][stage], range = 2.35;
    let light = "";
    for (const source of sources) {
      const dr = source.r-row, dc = source.c-col, distance = Math.hypot(dr,dc);
      if (!distance || distance >= range) continue;
      const power = .8*Math.pow((range-distance)/(range-1),1.35);
      const x = (dc-dr)*32/scale, y = ((dc+dr)*16-28)/scale;
      // Aynı dikey eksendeki lambalar ağacın önünden ya da arkasından vurur.
      const dx = Math.sign(x)*Math.min(38,Math.abs(x));
      const dy = !x ? (y > 0 ? 4 : -height-4) : Math.max(-height+3,Math.min(-8,y));
      const radius = 34 + height*.32;
      light += oval(dx,dy,radius,radius,`url(#${sceneId}-reflected)`,power.toFixed(3));
    }
    if (!light) return base;
    // Maske ağaçla birlikte salınır. Aydınlık, yaprak ve gövdenin dışına taşmaz.
    return `<g id="${key}">${base}</g>
      <mask id="${key}-mask" mask-type="alpha" maskUnits="userSpaceOnUse" x="-40" y="-70" width="80" height="78">
        <use href="#${key}"/>
      </mask>
      <g style="mix-blend-mode:screen" opacity="var(--bh-lamps,0)" pointer-events="none">
        <g class="bh-reflection" mask="url(#${key}-mask)">${light}</g>
      </g>`;
  }

  function ornament(type, id, near, dir) {
    const def = DEC[type], item = moonlit(def.join && near.some(Boolean) ? def.join(near) : view(type, dir));
    if (type !== "fener") return item;
    const glow = (x,y,rx,ry) => oval(x,y,rx,ry,`url(#${id}-glow)`);
    return lit(glow(0,0,30,13) + glow(0,-28,22,22)) + item;
  }
  function renderLand(land,data,guest){
    // Aynı bahçe zaten çiziliyse binlerce şekli yeniden kurma; yalnızca günün ışığını tazele.
    const sig=JSON.stringify([data,guest,guest?null:sel,guest?null:placed]);
    if(land._sig===sig&&land.firstElementChild){illuminate(land, gardenTime(new Date()));return}
    land._sig=sig;
    const N=[6,8,10].includes(data.size)?data.size:6,W=64,H=32,ox=N*W/2+EDGE,oy=112,P=data.cells||{};
    /* bahçe */
    const id = "woodland-" + ++sceneNumber;
    const VW = ox * 2, VH = oy + N * H + 32;
    let s = `<defs><radialGradient id="${id}-reflected">
        <stop stop-color="#ffe9b0" stop-opacity=".8"/><stop offset=".3" stop-color="#ffc870" stop-opacity=".5"/>
        <stop offset=".7" stop-color="#f3a04c" stop-opacity=".16"/><stop offset="1" stop-color="#f3a04c" stop-opacity="0"/>
      </radialGradient><radialGradient id="${id}-glow">
        <stop stop-color="#ffe7a8" stop-opacity=".62"/><stop offset=".4" stop-color="#ffcf7d" stop-opacity=".3"/>
        <stop offset="1" stop-color="#ffbe62" stop-opacity="0"/>
      </radialGradient></defs>`;
    /* yan karedeki aynı tür süs: patika, çit ve şimşir birbirine bağlanır */
    const typeAt = (r,c) => { const it = P[r+","+c]; return it && !Number.isInteger(it.stage) && typeof it.decor === "string" ? decorOf(it.decor) : ""; };
    const cells = [], sources = [];
    let targets = "";
    for (let r = 0; r < N; r++)
      for (let c = 0; c < N; c++) {
        const cell = P[r+","+c];
        cells.push({ r, c });
        if (!Number.isInteger(cell?.stage) && cell?.decor === "fener")
          sources.push({ r, c });
      }
    cells.sort((a, b) => a.r + a.c - (b.r + b.c) || a.c - b.c);
    cells.forEach(({ r, c }) => {
      const cx = ox + ((c - r) * W) / 2,
        cy = oy + ((c + r) * H) / 2,
        key = r + "," + c,
        it = P[key],
        v = hash(key);
      const tile = r % 2 ? "var(--bh-grass)" : "var(--bh-grassAlt)";
      let obj = "";
      let label="boş";
      if(it && Number.isInteger(it.stage) && it.stage>=0 && it.stage<ST.length){
        const sp=typeof it.plant==="string"&&Object.hasOwn(SPC,it.plant)?SPC[it.plant]:null;
        const variant=Number.isInteger(it.variant)?Math.abs(it.variant)%21:0;
        label=sp?.n || (variant%3?"Meşe":"Çam");
        const scale = .92+(variant%7)/40;
        const tree = treeLighting(plant(it.stage,null,variant,false,sp),it.stage,r,c,sources,id,scale);
        // Toprağa değen nokta sabit kalır. Gecikme, esintiyi soldan sağa taşır.
        const breeze = it.stage >= 3
          ? `<g class="bh-breeze" style="animation-delay:${(Math.round((-6 + (c-r)*.17 + (v%7)*.06)*15)/15).toFixed(4)}s">${tree}</g>`
          : tree;
        obj = at(cx,cy+2,scale,breeze);
      }else if(typeof it?.decor==="string"&&Object.hasOwn(DEC,decorOf(it.decor))){
        const ty=decorOf(it.decor);label=DEC[ty].n;
        const near=[typeAt(r,c+1),typeAt(r,c-1),typeAt(r+1,c),typeAt(r-1,c)].map(t=>t===ty);
        obj=`<g transform="translate(${cx} ${cy})">${ornament(ty,id,near,it.dir)}</g>`;
      }
      const detail=obj?label+" · "+(Number.isInteger(it.stage)&&ST[it.stage]?ST[it.stage]+" ("+(it.stage+1)+"/"+ST.length+")":"Bahçe süsü"):"";
      const attrs=guest?(detail?`role="button" tabindex="0" aria-label="${detail}" data-inspect="${detail}"`:""):`role="button" tabindex="0" aria-label="${r+1}. sıra, ${c+1}. kare, ${label}" data-k="${key}"`;
      // Üst katman sayesinde, öndeki ağacın kapattığı kare de seçilebilir.
      if (sel && !guest) {
        const marker = it ? "" : `<ellipse rx="7" ry="4.6" fill="#fffdf2" opacity=".92"/>
          <path d="M-3 0H3M0-2V2" stroke="#4d7548" stroke-width="1.5" stroke-linecap="round"/>`;
        targets += `<g class="bh-target" data-k="${key}" aria-hidden="true" transform="translate(${cx} ${cy})">
          <path d="M0-16L32 0 0 16-32 0Z" fill="transparent"/>${marker}</g>`;
      }
      s+=`<g class="bh-c${it?" has":""}${!guest&&sel?.from===key?" mv":""}" ${attrs}><path class="bh-t" d="M${cx} ${cy-H/2}l32 16-32 16-32-16z" fill="${tile}" stroke="${tile}" stroke-width=".6"/>${it?"":at(cx,cy,1,texture(v))}${obj}</g>`;
    });
    /* Manzara ayrı katmanda: yapraklar sallanırken arka plan yeniden boyanmaz. */
    let scene=land.querySelector(":scope>.bh-scene");
    if(!scene||scene.dataset.n!==String(N)){
      land.innerHTML=`<div class="bh-scene" data-n="${N}"><svg class="bh-back" aria-hidden="true" viewBox="0 0 ${VW} ${VH}">${scenery(VW,VH,N,oy,id)}</svg><svg class="bh-plot" viewBox="0 0 ${VW} ${VH}" role="group" aria-label="Odak bahçesi"></svg></div>`;
      scene=land.firstElementChild;
    }
    /* seçili ya da az önce konan süsün üstünde çevirme düğmesi */
    const spin = guest ? null : sel ? sel.from : placed;
    if (spin && canTurn(B().p[spin]) && !joined(spin)) {
      const [r, c] = spin.split(",").map(Number), tall = ["kemer","morsalkim","salincak","yuva"].includes(P[spin]?.decor);
      targets += `<g class="bh-spin" data-spin="${spin}" role="button" tabindex="0" aria-label="Çevir" transform="translate(${ox + (c-r)*W/2} ${oy + (c+r)*H/2 - (tall ? 62 : 42)})">
        <circle r="17" fill="transparent"/><circle r="11.5" fill="#fffdf2"/><path d="M5.6 0a5.6 5.6 0 1 1-1.8-4.100M5.600-6.300v3.500H2.100" fill="none" stroke="#35523a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    }
    scene.lastElementChild.innerHTML=s+targets;
    land.dataset.sceneWidth = String(ox*2);
    illuminate(land, gardenTime(new Date()));
  }
  function draw() {
    if (!S || page.classList.contains("hide")) return;
    const t=today(),P=B().p,land=$("#bh-land"),data=snapshot(),N=data.size;
    land.classList.toggle("pick",!!sel);
    renderLand(land,data,false);
    resizePlot(N);
    /* ipucu */
    const hint = $("#bh-hint");
    if (sel) {
      const lab = sel.id.startsWith("d:")
        ? spName(sel.id.slice(2)) +
          " · " +
          ST[stOf(sel.id.slice(2))] +
          " · " +
          dl(sel.id.slice(2))
        : DEC[sel.id.split(":")[1]].n;
      hint.replaceChildren(
        h("span", {
          text:
            lab + (sel.from ? (joined(sel.from) ? " · Yanındakiyle birleşik, yönü ona uyar. Taşımak için bir kare seç." : " · Taşımak için bir kare seç.") : " · Artı işaretli bir kare seç."),
        }),
        ...(sel.from && canTurn(sel.id) && !joined(sel.from) ? [turnButton(sel.from)] : []),
        ...(sel.from
          ? [
              h("button", {
                type: "button",
                text: "Envantere al",
                onclick: () => {
                  // Önceden kazanılıp yerleştirilmiş bank geri alındığında kaybolmasın.
                  if (sel.id.startsWith("o:bank:")) B().keptBench = true;
                  if (B().r) delete B().r[sel.id];
                  delete P[sel.from];
                  sel = null;
                  save();
                  draw();
                },
              }),
            ]
          : []),
        h("button", {
          type: "button",
          text: "Vazgeç",
          onclick: () => {
            sel = null;
            draw();
          },
        }),
      );
      hint.classList.add("on");
    } else if (placed && canTurn(P[placed]) && !joined(placed)) {
      hint.replaceChildren(h("span", { text: DEC[P[placed].split(":")[1]].n + " yerleştirildi." }), turnButton(placed));
      hint.classList.add("on");
    } else {
      hint.replaceChildren(
        h("span", {
          text: "Envanterden bir öğe seçip boş bir kareye dokun. Taşımak için öğeyi seç.",
        }),
      );
      hint.classList.remove("on");
    }
    /* büyüyen bitki */
    const m = liveMin(),
      st = stOf(t, m),
      sp = spOf(t);
    heroSt = st;
    heroDay = t;
    lastState = S;
    lastIdle = waiting();
    lastSp = spOf(t).id;
    if (m >= firstT(t) && !B().d[t]) {
      B().d[t] = B().sel || "mese";
      save();
    } /* Filizin türünü kaydet. */
    const pv = h("button", {
      type:"button", class:"bh-pv", "aria-label":"Tohum seçimine git",
      onclick:()=>$("#bh-seed").scrollIntoView({behavior: RM ? "instant" : "smooth",block:"center"}),
    });
    pv.innerHTML = `<svg viewBox="-40 -70 80 80">${plant(st, colOf(dayTop(t)), hash(t), true, sp)}</svg>`;
    const live = h("em", { class: "bh-live" }, [
      h("i"),
      "Canlı",
    ]);
    $("#bh-hero").replaceChildren(
      pv,
      h("div", { class: "bh-hx" }, [
        h("small", {}, [sp.n + " · " + sp.c.n, live]),
        h("b", { text: ST[st] }),
        h("span", { class: "bh-lt" }),
        h("div", { class: "bh-bar" }, h("i")),
        h("div", { class: "bh-nx" }),
        h("button", {
          type: "button",
          class: "bh-go",
          text: S.run ? "Sayaca dön" : "Çalışmaya başla",
          onclick: () => go("calisma"),
        }),
      ]),
    );
    const hx = $("#bh-hero .bh-hx");
    if (waiting()) {
      $("#bh-hero").classList.remove("live", "paused");
      pv.innerHTML = ICON;
      hx.replaceChildren(
        h("b", { text: "Yeni tohum ek" }),
        h("span", {
          text: "Bir tohum seç. Yeni bitkin çalıştıkça büyüyecek.",
        }),
      );
    } else {
      hx.append(
        h("button", {
          type: "button",
          class: "bh-go bh-finish",
          text: "Gelişimi bitir",
          onclick: () => finish(),
        }),
      );
      heroTick();
    }
    pv.append(h("span",{text:"Tohum seç"}));
    seedDraw();
    /* envanter */
    const all = keys(), stats = achievements(all), inv = inventory(all, stats);
    $("#bh-invt").textContent = "Envanter";
    $("#bh-seg").replaceChildren(
      ...[
        ["pl", "Bitkiler · " + inv.pl.length],
        ["dec", "Süsler · " + inv.dec.filter(x=>x.tot).length + "/" + inv.dec.length],
      ].map(([k, l]) =>
        h("button", {
          type: "button",
          class: tab === k ? "on" : "",
          text: l, "aria-pressed": String(tab === k),
          onclick: () => {
            sel = null;
            tab = k;
            draw();
          },
        }),
      ),
    );
    const box = $("#bh-inv");
    if (tab === "pl") {
      box.replaceChildren(
        ...(inv.pl.length
          ? inv.pl.map((x) => {
              const m2 = minOf(x.k),
                st2 = stOf(x.k, m2),
                d = h("button", {
                  type: "button",
                  class: "bh-it" + (sel && sel.id === x.id ? " on" : ""),
                  onclick: () => {
                    sel = sel && sel.id === x.id ? null : { id: x.id };
                    draw();
                    if (sel)
                      $("#bh-land").scrollIntoView({
                        behavior: RM ? "instant" : "smooth",
                        block: "center",
                      });
                  },
                });
              d.innerHTML = `<svg viewBox="-33 -64 66 72">${plant(st2, colOf(dayTop(x.k)), hash(x.k), false, spOf(x.k))}</svg>`;
              /* envanterden silme (bugün büyüyen bitki hariç; süsler silinmez) */
              if (x.k !== today()) {
                const rm = h("span", {
                  class: "bh-rm",
                  role: "button",
                  tabindex: "0",
                  "aria-label": spName(x.k) + " bitkisini sil",
                  title: "Sil",
                });
                rm.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>';
                const kill = (e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  ask(spName(x.k) + " envanterden silinsin mi? Bu geri alınamaz.", "Sil", () => {
                    const b = B();
                    b.del = b.del || {};
                    b.del[x.k] = 1;
                    if (sel && sel.id === x.id) sel = null;
                    save();
                    draw();
                    toast("Bitki envanterden silindi");
                  });
                };
                rm.addEventListener("click", kill);
                rm.addEventListener("keydown", (e) => {
                  if (e.key === "Enter" || e.key === " ") kill(e);
                });
                d.append(rm);
              }
              d.append(
                h("b", { text: spName(x.k) }),
                h("small", { class: "bh-st2", text: ST[st2] }),
                h("small", {
                  text:
                    x.k === today()
                      ? "Büyüyor"
                      : dl(x.k) + (frozen(x.k) ? " · " + fmtT(minOf(x.k)) : ""),
                }),
              );
              return d;
            })
          : [
              h("div", {
                class: "empty",
                text: waiting()
                  ? "Yeni bir tohum seç."
                  : "İlk filiz için " + firstT(t) + " dakika çalış.",
              }),
            ]),
      );
    } else {
      const badge = (locked) => {
        const icon = h("i", {class:"bh-badge","aria-hidden":"true"});
        icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">' +
          (locked ? '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>' : '<path d="M4 12l5 5L20 6"/>') + '</svg>';
        return icon;
      };
      const cards = inv.dec.map(x => {
        const item = DEC[x.ty];
        const picked = sel?.id.startsWith("o:" + x.ty + ":");
        const status = !x.tot ? x.rule : x.left ? (x.tot > 1 ? x.left + " adet" : "Yerleştir") : "Bahçede";
        const d = h("button", {
          type: "button", "data-decor": x.ty, "aria-pressed": String(!!picked),
          class: "bh-it dec" + (x.tot ? "" : " lock") + (picked ? " on" : "") + (item.rare ? " rare" : ""),
          onclick: () => {
            if (!x.left) return toast(x.tot ? "Taşımak için bahçedeki süse dokun." :
              item.n + " için " + x.rule + " gerekiyor." + (item.metric==="streak" ? " Her gün en az 10 dakika çalış." : ""));
            let i = 1;
            while (Object.values(P).includes("o:" + x.ty + ":" + i)) i++;
            sel = picked ? null : { id: "o:" + x.ty + ":" + i };
            draw();
            if (sel) $("#bh-land").scrollIntoView({behavior: RM ? "instant" : "smooth",block:"center"});
          },
        });
        d.innerHTML = `<svg aria-hidden="true" viewBox="-33 -47 66 64">${view(x.ty, dirs[x.ty])}</svg>`;
        d.append(badge(!x.tot),h("b",{text:item.n}),h("small",{text:status}));
        if (!x.tot) {
          d.append(h("span",{class:"bh-meter"},h("i",{style:"width:" + Math.min(100,100*x.value/x.goal) + "%"})),
            h("small",{class:"bh-score",text:x.value+" / "+x.goal}));
        }
        return d;
      });
      box.replaceChildren(...cards);
    }
    /* istatistik */
    const planted = Object.values(P).filter((x) => x.startsWith("d:")).length;
    $("#bh-st").replaceChildren(
      ...[
        [all.length, "bitki"],
        [stats.trees, "ağaç"],
        [stats.ancient, "ulu ağaç"],
        [stats.streak + " gün", "en uzun seri"],
        [planted, "dikili"],
        [inv.pl.length, "envanterde"],
        [N + "×" + N, "bahçe"],
        [Object.values(P).filter((x) => x.startsWith("o:")).length, "süs"],
      ].map(([v, l]) =>
        h("div", {}, [h("b", { text: String(v) }), h("small", { text: l })]),
      ),
    );
    legDraw();
  }
  function tap(key) {
    const P = B().p,
      it = P[key];
    if (sel) {
      if (sel.from === key) {
        sel = null;
        return draw();
      }
      if (it && !sel.from)
        return toast("Bu kare dolu. Artı işaretli bir kare seç.");
      if (sel.from) {
        const mv = P[sel.from];
        delete P[sel.from];
        if (it) P[sel.from] = it;
        P[key] = mv;
      } else {
        P[key] = sel.id;
        const ty = sel.id.startsWith("o:") && sel.id.split(":")[1], b = B();
        if (ty) {
          b.r ??= {};
          if (dirs[ty]) b.r[sel.id] = dirs[ty]; else delete b.r[sel.id];
        }
      }
      placed = key;
      sel = null;
      save();
      draw();
      try {
        navigator.vibrate && navigator.vibrate(10);
      } catch (e) {}
      return;
    }
    placed = null;
    if (it) {
      sel = { id: it, from: key };
      draw();
    } else {
      $("#bh-invt").scrollIntoView({block:"center",behavior: RM ? "instant" : "smooth"});
    }
  }
  addEventListener("hashchange", () => {
    if (location.hash === "#bahce") {
      sel = placed = null;
      setTimeout(draw, 30);
    }
  });
  /* bugünün bitkisi canlı: sayaç çalışırken süre, sonraki aşamaya kalan ve çubuk her saniye güncellenir; aşama değişince bitki büyür */
  let heroSt = -1,
    heroDay = "",
    lastState,
    lastSp,
    lastIdle;
  function liveSec() {
    return seconds(today());
  }
  function heroTick() {
    const hero = $("#bh-hero");
    if (!hero || !S || waiting()) return;
    const t = today(),
      th = thOf(t),
      T = [0, ...th],
      sec = liveSec(),
      m = sec / 60,
      st = stT(Math.floor(m), th),
      nx = st < 5 ? [T[st + 1], ST[st + 1]] : null,
      run = !!(S.run && !S.pa);
    if (t !== heroDay) return draw();
    if (st !== heroSt && heroSt >= 0) {
      heroSt = st;
      heroDay = t;
      lastState = S;
      lastIdle = waiting();
      lastSp = spOf(t).id;
      draw();
      const pv = $("#bh-hero .bh-pv");
      if (pv) pv.classList.add("grow");
      toast(spName(t) + " büyüdü: " + ST[st]);
      return;
    }
    hero.classList.toggle("live", run);
    hero.classList.toggle("paused", !!(S.run && S.pa));
    const lt = hero.querySelector(".bh-lt"),
      bar = hero.querySelector(".bh-bar i"),
      nxe = hero.querySelector(".bh-nx");
    if (!lt) return;
    const fs = (x) => {
      x = Math.max(0, Math.round(x));
      const H = Math.floor(x / 3600),
        M = Math.floor((x % 3600) / 60),
        X = x % 60;
      return (
        (H ? H + " sa " : "") +
        (H || M ? M + " dk " : "") +
        (run || !H ? X + " sn" : "").trim()
      );
    };
    lt.textContent = sec ? fs(sec) + " çalıştın" : "Yeni ekildi · 0 dk";
    if (nx) {
      const left = nx[0] * 60 - sec;
      nxe.textContent = st
        ? fs(left) + " sonra " + nx[1].toLocaleLowerCase("tr") + " olacak"
        : "İlk filize " + fs(left) + " kaldı";
      bar.style.width =
        Math.max(
          0,
          Math.min(100, ((m - T[st]) / (nx[0] - T[st])) * 100),
        ).toFixed(2) + "%";
    } else {
      nxe.textContent = "Ulu ağacın hazır. Yeni bir tohum ekebilirsin.";
      bar.style.width = "100%";
    }
  }
  setInterval(() => {
    const minute = Math.floor(Date.now()/60000);
    if (minute !== lastGardenMinute && !document.hidden) {
      lastGardenMinute = minute;
      refreshDaylight();
    }
    if (location.hash === "#bahce" && S && !document.hidden) {
      if (
        heroDay !== today() ||
        lastState !== S ||
        lastIdle !== waiting() ||
        lastSp !== spOf(today()).id
      ) {
        sel = null;
        draw();
      } else if (!waiting()) heroTick();
    }
  }, 1000);
  window.bahceStage = (m) => ST[stT(m, thOf(today()))];
  /* ---------- tohum seçimi: x1 / x2 / x3 kategorileri yana kaydırılır ---------- */
  const duration = m => m % 60 ? fmtT(m) : m / 60 + " sa";
  let seedTab = null;
  function seedDraw() {
    const box = $("#bh-seed");
    if (!box || !S) return;
    const b = B(),
      t = today(),
      cur = spOf(t),
      locked = !!b.d[t] && liveMin() >= firstT(t);
    if (!seedTab) seedTab = cur.c.id;
    const tabs = h("div", { class: "bh-tabs", role: "tablist" }),
      track = h("div", { class: "bh-track" });
    const pages = CATS.map((c) => {
      const pg = h("div", { class: "bh-page" }, [
        h(
          "div",
          { class: "bh-sps" },
          c.sp.map((x) => {
            const on = !waiting() && cur.id === x.id,
              el = h("button", {
                type: "button",
                class:
                  "bh-sp" +
                  (on ? " on" : "") +
                  (viewSp === x.id && !on ? " view" : ""),
                "data-sp": x.id,
                "aria-pressed": String(on),
                onclick: () => pick(x),
              });
            el.innerHTML = `<svg viewBox="-33 -64 66 72">${plant(4, "#f06595", 4, false, SPC[x.id])}</svg>`;
            el.append(
              h("b", { text: x.n }),
              h("small", { text: on ? (locked ? "Büyüyor" : "Seçili") : c.n }),
            );
            return el;
          }),
        ),
      ]);
      pg.append(h("div",{class:"bh-ch", text: "İlk filiz " + duration(c.th[0]) + "  ·  Ulu ağaç " + duration(c.th[4])}));
      track.append(pg);
      return pg;
    });
    CATS.forEach((c, i) =>
      tabs.append(
        h(
          "button",
          {
            type: "button",
            role: "tab",
            class: "bh-tab" + (seedTab === c.id ? " on" : ""),
            "data-c": c.id,
            onclick: () =>
              track.scrollTo({
                left: pages[i].offsetLeft - track.offsetLeft,
                behavior: RM ? "instant" : "smooth",
              }),
          },
          [h("b", { text: c.n }), h("small", { text: c.t })],
        ),
      ),
    );
    const mark = () => {
      if (!track.isConnected || !track.clientWidth) return;
      const i = Math.max(
        0,
        Math.min(
          CATS.length - 1,
          Math.round(track.scrollLeft / Math.max(1, track.clientWidth)),
        ),
      );
      const ch = seedTab !== CATS[i].id;
      seedTab = CATS[i].id;
      tabs
        .querySelectorAll(".bh-tab")
        .forEach((x, j) => {
          x.classList.toggle("on", j === i);
          x.setAttribute("aria-selected", String(j===i));
          pages[j].inert = j!==i;
        });
      /* sekme değişince aşağıdaki "Nasıl büyür?" o kategorinin türünü gösterir */
      if (ch || !viewSp || SPC[viewSp].c.id !== seedTab) {
        const c = CATS[i];
        viewSp = (c.sp.find((x) => x.id === cur.id) || c.sp[0]).id;
        markView();
        legDraw();
      }
    };
    track.addEventListener("scroll", () => requestAnimationFrame(mark), {
      passive: true,
    });
    box.replaceChildren(
      h("h2",{text:"Tohum seç"}),
      tabs,
      track,
      h("div", {
        class: "bh-sn",
        text: waiting()
          ? "Yeni bir tohum ekmek için türe dokun."
          : "Tür değiştirirsen mevcut bitkinin büyümesi durur. Yeni tohum sıfırdan başlar.",
      }),
    );
    requestAnimationFrame(() => {
      if (!track.isConnected) return;
      const i = CATS.findIndex((c) => c.id === seedTab);
      track.scrollLeft = pages[i].offsetLeft - track.offsetLeft;
      mark();
    });
  }
  let viewSp = null;
  function markView() {
    document
      .querySelectorAll("#bh-seed .bh-sp")
      .forEach((e) =>
        e.classList.toggle(
          "view",
          e.dataset.sp === viewSp && !e.classList.contains("on"),
        ),
      );
  }
  /* "Nasıl büyür?": incelenen türün kategorisine göre süreler; sayılar o kategorideki günler */
  function legDraw() {
    const leg = $("#bh-leg");
    if (!leg || !S) return;
    const ls = SPC[viewSp] || spOf(today());
    const counts = ST.map(()=>0);
    keys().forEach(k=>{
      if ((spOf(k) || SPC.mese).c === ls.c) counts[stOf(k)]++;
    });
    leg.replaceChildren(
      h("div",{class:"bh-glr"},[h("h2",{text:"Büyüme aşamaları"}),h("small",{text:ls.n+" · "+ls.c.n})]),
      h("div",{class:"bh-stages"}, ST.slice(1).map((n,i)=>{
        const el=h("div",{class:"bh-step"});
        el.innerHTML=`<svg aria-hidden="true" viewBox="-33 -64 66 72">${plant(i+1,null,4,false,ls)}</svg>`;
        el.append(h("b",{text:n}),h("small",{text:duration(ls.c.th[i])}),h("span",{text:counts[i+1]+" adet"}));
        return el;
      })),
    );
  }

  // Eski günlük kayıtlar yerinde kalır. Tamamlanan her bitki tarih ve sıra numarasıyla saklanır.
  const frozen = (k) => B().trees?.[k];
  const waiting = () => B().idle === today();
  /* Çalışan oturumun henüz kayda yazılmamış saniyeleri. Ders değişince / gece yarısı
     geçince yazılan dakikalar (runSvMin) zaten S.log'da; ikinci kez sayılmaz. */
  const elapsed = () =>
    S.run
      ? Math.max(
          0,
          Math.floor(((S.pa || Date.now()) - S.run) / 1000) -
            (window.runSvMin ? runSvMin() : 0) * 60,
        )
      : 0;
  const timerTotal = (k) =>
    (S.log || []).reduce(
      (n, e) => n + (e.d === k && e.k === "t" ? e.m * 60 : 0),
      0,
    );
  function seconds(k) {
    if (frozen(k)) return frozen(k).sec;
    const b = B(),
      current = k === today(),
      extra = current ? elapsed() : 0,
      base = b.base?.[k];
    if (b.idle === k || base?.idle) return 0;
    if (!base) return Math.max(0, (days()[k] || 0) * 60 + extra);
    /* eski hatayla eksiye düşmüş başlangıçlar onarılır: bitki bugünkü kayıttan fazlasını gösteremez */
    return Math.max(0, timerTotal(k) + extra - Math.max(0, base.start || 0));
  }
  function keys() {
    return [
      ...new Set([
        ...Object.keys(days()),
        ...Object.keys(B().trees || {}),
        today(),
      ]),
    ]
      .filter((k) => frozen(k) || minOf(k) >= firstT(k))
      .sort()
      .reverse();
  }
  // Sayaç tam dakikaya yuvarlansa da yeni tohum saniye kaybetmesin.
  $("#tgo").addEventListener(
    "click",
    () => {
      if (!S || !S.run) return;
      const t = today(),
        base = S.bh?.base?.[t];
      if (!base || base.idle) return;
      const current = S,
        sec = liveSec();
      setTimeout(() => {
        if (S !== current || S.run || today() !== t || S.bh?.base?.[t] !== base)
          return;
        base.start = timerTotal(t) - sec;
        save();
      });
    },
    true,
  );
  function plantSeed(id) {
    const b = B(),
      t = today();
    b.base ??= {};
    b.base[t] = { start: timerTotal(t) + elapsed() };
    b.sel = id;
    b.d[t] = id;
    delete b.idle;
    seedTab = SPC[id].c.id;
    viewSp = id;
  }
  function finish(next) {
    const t = today(),
      b = B(),
      from = spOf(t);
    if (waiting()) return;
    const where = Object.keys(b.p).find((k) => b.p[k] === "d:" + t);
    ask(
      `${from.n} şu anki haliyle ${where ? "dikili olduğu yerde kalacak" : "envantere alınacak"}. Bu bitki artık büyümeyecek. ${next ? SPC[next].n + " tohumu sıfırdan başlasın mı?" : "Gelişimi bitirmek istiyor musun?"}`,
      next ? "Bitir ve yeni tohum ek" : "Gelişimi bitir",
      () => {
        if (!S || today() !== t || B() !== b || waiting() || spOf(t) !== from)
          return draw();
        const saved = liveSec();
        b.trees ??= {};
        let n = 1;
        while (b.trees[t + "~" + n]) n++;
        const k = t + "~" + n;
        if (saved > 0 || where) {
          b.trees[k] = { sec: saved, sp: from.id };
          if (where) b.p[where] = "d:" + k;
        }
        b.base ??= {};
        b.base[t] = { idle: true };
        b.idle = t;
        delete b.d[t];
        sel = null;
        tab = "pl";
        if (next) plantSeed(next);
        save();
        draw();
        toast(
          next
            ? SPC[next].n + " ekildi."
            : where
              ? "Bitki yerinde kaldı. Yeni tohum seç."
              : "Yeni bir tohum seçebilirsin.",
        );
      },
    );
  }
  function pick(x) {
    const b = B(),
      t = today();
    viewSp = x.id;
    if (!waiting() && spOf(t).id === x.id) {
      markView();
      legDraw();
      return;
    }
    if (!waiting() && (liveSec() > 0 || Object.values(b.p).includes("d:" + t)))
      return finish(x.id);
    plantSeed(x.id);
    save();
    draw();
    toast(x.n + " ekildi.");
  }
})();
