/* Studora • Odak Bahçesi */
(() => {
  const ST = [
    [0, "Tohum"],
    [10, "Filiz"],
    [45, "Çalı"],
    [90, "Fidan"],
    [180, "Ağaç"],
    [300, "Ulu ağaç"],
  ];
  const CATS = [
    {
      id: "x1",
      n: "x1",
      t: "Bahçe",
      th: [10, 45, 90, 180, 300],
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
      th: [20, 90, 180, 300, 420],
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
          n: "Altın ağaç",
          sh: "round",
          g: ["#e67700", "#fcc419", "#fff3bf"],
          f: "#fff",
          fx: 1,
          tr: "#8d5a2b",
        },
        {
          id: "kristal",
          n: "Kristal ağaç",
          sh: "pine",
          g: ["#0c8599", "#3bc9db", "#c5f6fa"],
          f: "#fff",
          fx: 1,
          tr: "#868e96",
        },
        {
          id: "gece",
          n: "Gece ağacı",
          sh: "round",
          g: ["#4c2a9e", "#7950f2", "#b197fc"],
          f: "#ffe066",
          fx: 1,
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
  const B = () => {
    S.bh = S.bh || { p: {} };
    S.bh.p = S.bh.p || {};
    S.bh.d = S.bh.d || {};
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

  /* ---------- çizimler (yer noktası 0,0) ---------- */

  const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const oval = (x, y, w, h, c, o = 1) =>
    `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" opacity="${o}"/>`;
  const path = (d, c) => `<path d="${d}" fill="${c}"/>`;
  const line = (d, c, w) =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const at = (x, y, s, body) =>
    `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
  const colors = {
    mese: ["#175642", "#258259", "#4aaf59", "#90d94d", "#d8f77d"],
    cam: ["#103e41", "#15615c", "#248572", "#4aba8c", "#a6efae"],
    elma: ["#184536", "#29713f", "#5ba33e", "#9fc941", "#e2f385"],
    sakura: ["#973e74", "#cf5989", "#f889ad", "#ffb6ca", "#fff0df"],
    akcaagac: ["#8b332f", "#c23c29", "#f56326", "#ff9938", "#ffdb66"],
    sogut: ["#24634a", "#468943", "#7cba43", "#b6df55", "#e1fb96"],
    altin: ["#ac551b", "#db8019", "#ffb81d", "#ffdd42", "#fff7ae"],
    kristal: ["#32398e", "#395ac1", "#1dbbdb", "#63edfc", "#ecffff"],
    gece: ["#29215e", "#423391", "#7251d9", "#ac75fb", "#efbaff"],
  };
  function bloom(x, y, c, s = 1) {
    return at(
      x,
      y,
      s,
      repeat(
        5,
        (i) =>
          `<ellipse cy="-1.5" rx="1.15" ry="1.5" fill="${c}" transform="rotate(${i * 72})"/>`,
      ) + oval(0, 0, 1.15, 1.15, "#ffca3a"),
    );
  }
  function crown(x, y, r, p) {
    const lobes =
      "M-9 0Q-11-5-6-6Q-5-10-1-9Q3-11 5-7Q10-7 9-2Q12 2 8 5Q8 9 3 8Q0 11-4 8Q-10 8-9 4Q-12 2-9 0";
    return at(
      x,
      y,
      r / 10,
      path(lobes, p[0]) +
        at(-0.4, -1, 0.92, path(lobes, p[1])) +
        at(-1.4, -2, 0.8, path(lobes, p[2])) +
        path("M-9-2Q-10-6-6-6Q-5-10-1-9Q3-11 5-7L2-6Q1-3-2-5Q-4-2-6-4Z", p[3]) +
        path(
          "M-7-5Q-6-8-3-7Q-4-5-7-5M-1-8Q1-10 3-8Q1-7-1-8M-5 0Q-3-2-1-1Q-2 1-5 0",
          p[4],
        ) +
        path("M2 1q4-4 5-2q-1 3-5 2M-3 5q2-3 4-2q-1 3-4 2", p[1]),
    );
  }
  function plant(st, c, v, grow, sp) {
    const id = sp?.id || (v % 3 ? "mese" : "cam"),
      p = colors[id],
      tr = sp?.tr || "#64402b";
    let s = oval(2, 0, st < 2 ? 10 : 17, st < 2 ? 3 : 5, "#103821", 0.25);
    if (!st)
      s +=
        oval(0, -1, 10, 4, "#734331") +
        oval(-1, -2, 8, 3, "#bb7944") +
        path("M-3-3Q-6-10 4-11Q7-4-3-3", "#ffdb8a") +
        line("M-2-4L2-9", "#ac6c36", 1);
    else if (st === 1)
      s +=
        line("M0 0Q2-8-1-14", p[0], 2) +
        path("M0-11Q-10-9-11-21Q0-20 0-11", p[2]) +
        path("M0-7Q0-17 12-17Q10-7 0-7", p[3]) +
        line("M0-9L7-14M-1-12L-8-18", p[1], 1);
    else {
      let top = "";
      if (st > 2)
        top +=
          path(
            "M-8 0Q-2-4-3-16L-13-28L-3-22L0-40L3-23L14-30L4-17Q2-5 8-1L3-2L1 1L-2-2Z",
            tr,
          ) + path("M-4-2Q0-7-2-21L0-24L0-7Z", "#bc8250");
      if (id === "cam" && st > 2)
        top += repeat(4, (i) =>
          at(
            0,
            -9 - i * 10,
            1 - i * 0.16,
            path(
              "M0-24Q-10-8-21-4L-15-4L-18 0Q-8 3-6 0Q0 5 7 0Q17 2 20-3L16-4L21-5Q7-13 0-24",
              p[0],
            ) +
              path(
                "M0-24L-18-5L-12-6L-14-2L-6-5L-3-2L2-7L9-3L8-7L17-6Z",
                p[2],
              ) +
              path("M0-24L-15-7L-7-10L-9-6L1-12L8-8Z", p[3]) +
              line("M-3-17L-8-12", p[4], 1.6),
          ),
        );
      else if (id === "kristal" && st > 2)
        top += repeat(
          7,
          (i) =>
            `<g transform="translate(0 -14) rotate(${[-52, 50, -23, 22, 0, -34, 32][i]}) scale(${[0.62, 0.61, 0.85, 0.84, 1, 0.49, 0.45][i]})">${path("M0-43L8-31L6-6L0 0L-7-6L-8-31Z", p[1])}${path("M0-43L-8-31L-7-6L0 0Z", p[3])}${path("M0-43L8-31L0-24L-8-31Z", p[4])}${path("M0-24L8-31L6-6L0 0Z", p[2])}${line("M-6-28L-5-11", "#fff", 1.4)}</g>`,
        );
      else {
        const clusters =
          st === 2
            ? [
                [-9, -9, 10],
                [9, -9, 9],
                [0, -15, 11],
              ]
            : [
                [-10, -31, 12],
                [10, -32, 12],
                [0, -42, 14],
                [0, -27, 11],
                [-13, -38, 9],
                [11, -41, 10],
                [-2, -46, 10],
              ];
        top += clusters.map(([x, y, r]) => crown(x, y, r, p)).join("");
        if (id === "sogut" && st > 2)
          top += repeat(13, (i) =>
            at(
              (i - 6) * 3.2,
              -38 - (i % 3) * 3,
              1,
              path(
                `M0 0Q-6 10 0 ${17 + ((i * 7) % 14)}Q5 9 0 0`,
                p[1 + (i % 3)],
              ) + line("M0 2q-2 6 0 13", p[4], 0.8),
            ),
          );
        if (id === "sakura" || id === "elma")
          top += repeat(st === 2 ? 4 : 10, (i) => {
            let x = [-12, 1, 10, -5, 15, -15, 4, -6, 11, 0][i],
              y = (st === 2 ? -9 : -25) - ((i * 7) % (st === 2 ? 10 : 23));
            return id === "sakura"
              ? bloom(x, y, "#fff3f3", 0.85)
              : oval(x, y + 1, 2.9, 3, "#892d37") +
                  oval(x, y, 2.8, 2.8, "#ff4946") +
                  oval(x - 1, y - 1, 0.9, 0.8, "#ffd5ac");
          });
      }
      if (sp?.fx)
        top += `<g class="bh-spark">${repeat(6, (i) => at([-14, 9, 2, -6, 17, -18][i], -(st === 2 ? 7 : 24) - ((i * 5) % (st === 2 ? 12 : 27)), i % 2 ? 0.8 : 1.2, path("M0-4L1-1L4 0L1 1L0 4L-1 1L-4 0L-1-1Z", "#fff9bb")))}</g>`;
      s += at(0, 0, [0, 0, 0.86, 0.6, 0.82, 1][st], top);
    }
    return `<g${grow ? ' class="bh-grow"' : ""}>${s}</g>`;
  }
  const stone =
    path("M-14-2L-11-12L-3-17L7-15L13-6L9 0L-3 2Z", "#55657b") +
    path("M-14-2L-11-12L-3-17L1-9L-3 2Z", "#94a6b0") +
    path("M-11-12L-3-17L7-15L1-9Z", "#d7e2d0") +
    path("M-11-12L-4-18L7-15L3-13L-3-14Z", "#9ac949");
  const pond =
    oval(0, -1, 18, 8, "#64767b") +
    oval(0, -3, 18, 8, "#ccd8d0") +
    oval(0, -3, 15, 6, "#217fba") +
    oval(0, -2, 14, 5, "#43dbde") +
    line("M-10-3l6-1M3 0l7-1", "#e0ffff", 1);
  const DEC = {
    tas: {
      n: "Yosunlu kaya",
      d: "Her zaman",
      svg: at(-3, 0, 0.84, stone) + at(8, 1, 0.45, stone),
    },
    cicek: {
      n: "Çiçek tarhı",
      d: "Her 5 bitkiye bir",
      svg:
        oval(0, 0, 17, 5, "#76502c") +
        oval(0, -4, 17, 6, "#3f8847") +
        repeat(10, (i) =>
          bloom(
            -13 + (i % 5) * 6.5,
            -12 + Math.floor(i / 5) * 6 - ((i * 3) % 5),
            ["#ff6792", "#fff4d2", "#ffb63f", "#c5a2ff"][i % 4],
            1.25,
          ),
        ),
    },
    bank: {
      n: "Ahşap bank",
      d: "30 çalışma günü",
      svg:
        line("M-13 0V-20M11 0V-20M-8-2v-8M15-2v-8", "#483749", 3) +
        repeat(2, (i) =>
          at(
            0,
            -20 + i * 6,
            1,
            path("M-16 0H15V5H-16Z", "#ab5431") +
              line("M-15 0H15", "#ffba69", 1.6),
          ),
        ) +
        path("M-15-8H15L18-4H-18Z", "#ffc475") +
        path("M-18-4H18V-1H-18Z", "#944326"),
    },
    fener: {
      n: "Bahçe feneri",
      d: "50 saat çalışma",
      svg:
        oval(0, -1, 7, 3, "#31344c") +
        line("M0-2V-23", "#41435b", 4) +
        oval(0, -25, 16, 16, "#ffd35b", 0.24) +
        path("M-7-30H7L5-18H-5Z", "#47334b") +
        path("M-5-29H5L3-20H-3Z", "#ffc045") +
        oval(0, -25, 3, 4, "#fff9ac") +
        path("M-10-29L0-37L10-29Z", "#31394f") +
        line("M-7-30L0-36", "#a39182", 1.4),
    },
    cesme: {
      n: "Mermer çeşme",
      d: "7 günlük seri",
      svg:
        pond +
        line("M0-5V-20", "#ece8cf", 5) +
        at(0, -14, 0.55, pond) +
        line("M0-18C-4-33-13-29-12-6M0-18C4-33 13-29 12-6", "#aeffff", 1.8) +
        line("M0-20V-31", "#fff", 1.6) +
        oval(0, -32, 2, 2, "#acfaff"),
    },
    golet: {
      n: "Nilüfer göleti",
      d: "30 günlük seri",
      svg:
        pond +
        at(-10, -6, 0.55, stone) +
        oval(6, -4, 6, 2.8, "#419c55") +
        oval(-7, 0, 4, 2, "#92d84e") +
        bloom(6, -7, "#ff96bd", 1.3) +
        line("M-14-4L-16-18M-12-4V-14", "#589042", 1.6),
    },
  };

  function scenery(w, height, N, oy) {
    const x = w / 2,
      y = oy - 16,
      dx = N * 32,
      dy = N * 16;
    const cliff =
      path(
        `M${x - dx} ${y + dy}l${dx} ${dy} ${dx} -${dy}v17l-${dx} ${dy}-${dx}-${dy}Z`,
        "#975d49",
      ) +
      path(`M${x} ${y + 2 * dy}l${dx} -${dy}v17l-${dx} ${dy}Z`, "#664154") +
      repeat(2 * N, (i) => {
        const side = i < N ? 1 : -1,
          a = i % N;
        return at(
          x + side * a * 32,
          y + dy * 2 - a * 16,
          1,
          `<g transform="scale(${side} 1)">${path("M0 0L32-16V-8L23-3L19 2L10 4L0 9Z", side === 1 ? "#39704b" : "#589647")}${line("M4 12l6-3M21 2l6-3", "#ffbe78", 1.4)}</g>`,
        );
      });
    const pine = plant(5, null, 0, false, SPC.cam);
    const lily =
      oval(0, 0, 11, 4, "#237b72") +
      oval(-1, -1, 10, 4, "#8ac757") +
      oval(11, 3, 5, 2, "#5bad66") +
      bloom(-2, -5, "#ffb9d9", 1.45);
    return (
      `<defs><linearGradient id="bh-lake" x2="0" y2="1"><stop stop-color="#ffdcac"/><stop offset=".3" stop-color="#99e7d3"/><stop offset="1" stop-color="#288998"/></linearGradient></defs>
 <rect width="${w}" height="${height}" fill="url(#bh-lake)"/>` +
      oval(w * 0.72, 32, 23, 23, "#fff7cc") +
      path(`M0 46Q${w * 0.2} -8 ${w * 0.38} 40T${w} 22V85H0Z`, "#88bda0") +
      path(`M0 36Q${w * 0.2} 74 ${w * 0.4} 54T${w} 45V85H0Z`, "#559f83") +
      repeat(Math.floor(w / 14), (i) =>
        at(i * 14, 82, 0.37 + ((i * 17) % 15) / 40, pine),
      ) +
      repeat(
        2,
        (i) =>
          `<g transform="translate(${i * w} 0) scale(${i ? -1 : 1} 1)">${path(`M0 75H${w * 0.45}L0 ${height * 0.49}Z`, "#8bc65c")}${repeat(7, (j) => at(j * 21, 90 + (6 - j) * 7, 0.78 + ((j * 11) % 7) / 15, j % 3 ? pine : plant(5, null, 1, false, SPC.mese)))}${at(26, height - 29, 1.2, lily)}${at(i ? 128 : 73, height - (i ? 12 : 43), 0.81, lily)}</g>`,
      ) +
      repeat(50, (i) =>
        line(
          `M${(i * 113) % w} ${90 + ((i * 37) % (height - 90))}h${4 + (i % 17)}`,
          "#ffffff52",
          1.6,
        ),
      ) +
      oval(x, y + dy + 21, dx * 0.79, dy, "#164d623b") +
      cliff
    );
  }
  function texture(v) {
    return repeat(4, (i) => {
      const a = ((v * (i + 3)) % 29) - 14,
        b = ((v * (i + 9)) % 11) - 5;
      return at(
        a,
        b,
        0.7 + i * 0.12,
        i === 1 && v % 4 === 0
          ? bloom(0, 0, v % 3 ? "#fffbe3" : "#ffd84a", 0.73)
          : path(
              "M-3-3L0-1L1-5L2-1L5-3L2 1H0Z",
              i % 2 ? "#42794365" : "#fff6a784",
            ),
      );
    });
  }
  const style = document.createElement("style");
  style.textContent = `
#p-bahce .bh-land{padding:0;border:1px solid #a3eedb60;box-shadow:0 14px 36px -20px #0c8f76}
#p-bahce .bh-c:focus-visible .bh-t,#p-bahce .bh-c:hover .bh-t{fill:#ffe18b;stroke:#fff9bd;stroke-width:1.7}
#p-bahce .bh-hero{background:radial-gradient(ellipse at 0 100%,#488868,transparent 60%),linear-gradient(120deg,#194940,#152e38);border:1px solid #90ebbe44}
#p-bahce .bh-pv{background:radial-gradient(ellipse at 50% 80%,#a1d359 0 25%,#659448 26% 29%,transparent 30%),radial-gradient(ellipse at center,#c1fbb338,transparent 70%)}
#p-bahce .bh-hx{display:flex;flex-wrap:wrap;gap:7px}
#p-bahce .bh-hx>:not(button){width:100%;margin:0}
#p-bahce .bh-go{padding:9px 13px;border-radius:12px;color:#144037;background:#d0f9b1}
#p-bahce .bh-finish{color:#fff;background:#ffffff18;border:1px solid #ffffff55}
#p-bahce .bh-sp svg{width:min(100%,96px);height:90px}
#p-bahce .bh-sp{background:linear-gradient(#93d8b120,#86d4bf10);border-color:#83c49522}
#p-bahce .bh-sp.on{border-color:#72d797;background:#62c48c26}
#p-bahce .bh-sp.on small,#p-bahce .bh-st b,#p-bahce .bh-seg .on{color:var(--grn)}
#p-bahce .bh-it.lock svg{filter:none}
#p-bahce .bh-it svg{width:74px;height:74px}
#p-bahce .bh-it.dec svg{width:68px;height:68px}
#p-bahce .bh-it small,#p-bahce .bh-sn{font-size:13px}
#p-bahce .bh-bar2.on{background:#215f52}
@media(max-width:460px){#p-bahce .bh-pv{width:78px;height:94px}#p-bahce .bh-hero{gap:10px;padding:13px}#p-bahce .bh-sp svg{height:70px}}
`;
  document.head.append(style);

  function decAvail() {
    const pl = Object.keys(days()).filter((k) => days()[k] >= firstT(k)).length,
      tot = Object.values(days()).reduce((a, b) => a + b, 0),
      bs = streakBest();
    return {
      tas: 12,
      cicek: Math.floor(keys().filter((k) => stOf(k) > 0).length / 5),
      bank: pl >= 30 ? 1 : 0,
      fener: tot >= 3000 ? 1 : 0,
      cesme: bs >= 7 ? 1 : 0,
      golet: bs >= 30 ? 1 : 0,
    };
  }

  /* ---------- envanter ---------- */
  function inventory() {
    const P = new Set(Object.values(B().p)),
      t = today();
    const del = B().del || {};
    const pl = keys()
      .filter((k) => !P.has("d:" + k) && !del[k])
      .map((k) => ({ id: "d:" + k, k }));
    const av = decAvail(),
      used = {};
    [...P].forEach((id) => {
      if (id.startsWith("o:")) {
        const ty = id.split(":")[1];
        used[ty] = (used[ty] || 0) + 1;
      }
    });
    const dec = Object.keys(DEC).map((ty) => ({
      ty,
      left: Math.max(0, av[ty] - (used[ty] || 0)),
      tot: av[ty],
    }));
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
      h("h1", { class: "lt", text: "Odak Bahçesi" }),
      h("button", {class:"bh-friends", type:"button", onclick:visitFriends},
        [roomIcon("users"), "Arkadaşlarımın bahçeleri", roomIcon("chev")]),
      h("section", { class: "bh-hero", id: "bh-hero" }),
      h("div", { class: "gl", text: "Tohum seç" }),
      h("section", { class: "bh-seed", id: "bh-seed" }),
      h("div", { class: "bh-bar2", id: "bh-hint" }),
      h("section", { class: "bh-land", id: "bh-land" }),
      h("div", { class: "gl bh-glr" }, [
        h("span", { id: "bh-invt", text: "Envanter" }),
        h("span", { class: "bh-seg", id: "bh-seg" }),
      ]),
      h("section", { class: "bh-inv", id: "bh-inv" }),
      h("div", { class: "gl", text: "Bahçe istatistiklerin" }),
      h("section", { class: "bh-st", id: "bh-st" }),
      h("div", { class: "gl", text: "Nasıl büyür?" }),
      h("section", { class: "grp bh-leg", id: "bh-leg" }),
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
  const list = document.querySelector("#p-home .grp.ic:not(#resume)");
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
  let tab = "pl";

  // Only placed items and their appearance, never study dates or session logs.
  function snapshot() {
    const cells = {};
    for (const [pos,it] of Object.entries(B().p)) {
      if (!/^\d,\d$/.test(pos) || typeof it!=="string") continue;
      if(it.startsWith("d:")){
        const k=it.slice(2);
        cells[pos]={plant:spOf(k)?.id||"",stage:stOf(k),variant:hash(k)%21};
      }else if(it.startsWith("o:"))cells[pos]={decor:it.split(":")[1]};
    }
    return {size:size(),cells};
  }
  /* profil sekmesi için: kendi bahçen anlık, arkadaşınki paylaşılan kayıttan, salt okunur */
  window.gardenInto=async(el,u)=>{try{const own=!u||u===me();let data=own?snapshot():null;
    if(!own){const d=await db.collection("gardens").doc(u).get();data=d.exists?d.data():null}
    if(!data||!Object.keys(data.cells||{}).length)return false;
    const land=h("div",{class:"bh-land"});renderLand(land,data,true);el.replaceChildren(land);return true}catch(e){console.warn(e);return false}};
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
  const connected=u=>FR.links.some(l=>l.ok&&!l.ending&&other(l)===u)&&!FR.blk[u];
  function visitFriends(){
    openSheet(close=>{
      const view=h("div",{class:"bh-visits"}),title=h("b"),back=h("button",{class:"tb",type:"button",text:"Geri"});
      const people=friends().filter(connected),records=new Map();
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
          b.disabled=n===2||n===4;
          if(n===0)b.querySelector(".n > small.mut").style.color="var(--grn)";
          return b;
        })):h("div",{class:"empty",text:"Arkadaş eklediğinde bahçelerini burada görebilirsin."}));
        if(focus)Array.from(view.querySelectorAll("[data-friend]")).find(b=>b.dataset.friend===focus)?.focus({preventScroll:true});
      }
      async function read(u){
        try{
          const doc=await db.collection("gardens").doc(u).get({source:"server"});
          if(!connected(u))return;
          const data=doc.exists?doc.data():null;
          records.set(u,{data,rank:!data?2:Object.keys(data.cells||{}).length?0:1});
        }catch(e){records.set(u,{rank:3})}
      }
      async function load(){
        while(cursor<people.length&&view.isConnected){
          const u=people[cursor++];
          if(connected(u))await read(u);
        }
      }
      async function visit(u){
        if(!connected(u))return list();
        active=u;back.hidden=false;title.textContent=nameOf(u);
        if(records.get(u)?.rank===3){
          view.textContent="Bahçe yükleniyor…";await read(u);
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
  function renderLand(land,data,guest){
    const N=[6,8,10].includes(data.size)?data.size:6,W=64,H=32,ox=N*W/2+6,oy=84,P=data.cells||{};
    /* bahçe */
    let s = scenery(ox * 2, oy + N * H + 32, N, oy);
    const cells = [];
    for (let r = 0; r < N; r++)
      for (let c = 0; c < N; c++) cells.push({ r, c });
    cells.sort((a, b) => a.r + a.c - (b.r + b.c) || a.c - b.c);
    cells.forEach(({ r, c }) => {
      const cx = ox + ((c - r) * W) / 2,
        cy = oy + ((c + r) * H) / 2,
        key = r + "," + c,
        it = P[key],
        v = hash(key);
      const shade = (r + c) % 2 ? "#a7d565" : "#97ca59",
        tile = it ? "#8abd56" : shade;
      let obj = "";
      let label="boş";
      if(it && Number.isInteger(it.stage) && it.stage>=0 && it.stage<ST.length){
        const sp=typeof it.plant==="string"&&Object.hasOwn(SPC,it.plant)?SPC[it.plant]:null;
        const variant=Number.isInteger(it.variant)?Math.abs(it.variant)%21:0;
        label=sp?.n || (variant%3?"Meşe":"Çam");
        const grow=!guest&&B().p[key]==="d:"+today();
        obj=`<g transform="translate(${cx} ${cy+2}) scale(${0.92+(variant%7)/40})">${plant(it.stage,null,variant,grow,sp)}</g>`;
      }else if(typeof it?.decor==="string"&&Object.hasOwn(DEC,it.decor)){
        const item=DEC[it.decor];label=item.n;
        obj=`<g transform="translate(${cx} ${cy+2})">${item.svg}</g>`;
      }
      const detail=obj?label+" · "+(Number.isInteger(it.stage)&&ST[it.stage]?ST[it.stage][1]+" ("+(it.stage+1)+"/"+ST.length+")":"Bahçe süsü"):"";
      const attrs=guest?(detail?`role="button" tabindex="0" aria-label="${detail}" data-inspect="${detail}"`:""):`role="button" tabindex="0" aria-label="${r+1}. sıra, ${c+1}. kare, ${label}" data-k="${key}"`;
      s+=`<g class="bh-c${it?" has":""}${!guest&&sel?.from===key?" mv":""}" ${attrs}><path class="bh-t" d="M${cx} ${cy-H/2}l32 16-32 16-32-16z" fill="${tile}" stroke="#f1ffb5" stroke-opacity=".33" stroke-width=".75"/>${at(cx,cy,1,texture(v))}${obj}</g>`;
    });
    land.innerHTML=`<svg viewBox="0 0 ${Math.round(ox*2)} ${Math.round(oy+N*H+32)}" role="group" aria-label="Odak bahçesi">${s}</svg>`;
  }
  function draw() {
    if (!S || page.classList.contains("hide")) return;
    const t=today(),P=B().p,land=$("#bh-land"),data=snapshot(),N=data.size;
    land.classList.toggle("pick",!!sel);
    renderLand(land,data,false);
    land
      .querySelectorAll(".bh-c")
      .forEach((g) => g.addEventListener("click", () => tap(g.dataset.k)));
    land.onkeydown = (e) => {
      if (e.target.dataset.k && ["Enter", " "].includes(e.key)) {
        e.preventDefault();
        tap(e.target.dataset.k);
      }
    };
    /* ipucu */
    const hint = $("#bh-hint");
    if (sel) {
      const lab = sel.id.startsWith("d:")
        ? spName(sel.id.slice(2)) +
          " · " +
          ST[stOf(sel.id.slice(2))][1] +
          " · " +
          dl(sel.id.slice(2))
        : DEC[sel.id.split(":")[1]].n;
      hint.replaceChildren(
        h("span", {
          text:
            (sel.from ? "Taşı: " : "Dik: ") + lab + " · boş bir kareye dokun",
        }),
        ...(sel.from
          ? [
              h("button", {
                type: "button",
                text: "Envantere al",
                onclick: () => {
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
    } else {
      hint.replaceChildren(
        h("span", {
          text: "Envanterden bir bitki seç, sonra bahçede istediğin kareye dokun. Dikili bir bitkiye dokunarak taşıyabilirsin.",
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
    const pv = h("div", { class: "bh-pv" });
    pv.innerHTML = `<svg viewBox="-40 -70 80 80">${plant(st, colOf(dayTop(t)), hash(t), true, sp)}</svg>`;
    const live = h("em", { class: "bh-live" }, [
      h("i"),
      "Canlı · sayaç çalışıyor",
    ]);
    $("#bh-hero").replaceChildren(
      pv,
      h("div", { class: "bh-hx" }, [
        h("small", {}, ["Büyüyen bitki · " + sp.n + " " + sp.c.n, live]),
        h("b", { text: ST[st][1] }),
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
          text: "Aşağıdan bir tür seç. Yeni bitkin ekildiği andan itibaren büyür.",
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
    seedDraw();
    /* envanter */
    const inv = inventory();
    $("#bh-invt").textContent = "Envanter · " + inv.pl.length + " bitki";
    $("#bh-seg").replaceChildren(
      ...[
        ["pl", "Bitkiler"],
        ["dec", "Süsler"],
      ].map(([k, l]) =>
        h("button", {
          type: "button",
          class: tab === k ? "on" : "",
          text: l,
          onclick: () => {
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
              d.innerHTML = `<svg viewBox="-30 -58 60 62">${plant(st2, colOf(dayTop(x.k)), hash(x.k), false, spOf(x.k))}</svg>`;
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
                h("small", { class: "bh-st2", text: ST[st2][1] }),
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
    } else
      box.replaceChildren(
        ...inv.dec.map((x) => {
          const d = h("button", {
            type: "button",
            class:
              "bh-it dec" +
              (x.left ? "" : " lock") +
              (sel && sel.id.startsWith("o:" + x.ty + ":") ? " on" : ""),
            onclick: () => {
              if (!x.left)
                return toast(
                  x.tot
                    ? "Hepsi dikili"
                    : DEC[x.ty].n + ": " + DEC[x.ty].d + " ile açılır",
                );
              let i = 1;
              while (Object.values(P).includes("o:" + x.ty + ":" + i)) i++;
              sel = { id: "o:" + x.ty + ":" + i };
              draw();
              $("#bh-land").scrollIntoView({
                behavior: RM ? "instant" : "smooth",
                block: "center",
              });
            },
          });
          d.innerHTML = `<svg viewBox="-20 -36 40 40">${DEC[x.ty].svg}</svg>`;
          d.append(
            h("b", { text: DEC[x.ty].n }),
            h("small", {
              text: x.tot ? x.left + " / " + x.tot : "" + DEC[x.ty].d,
            }),
          );
          return d;
        }),
      );
    /* istatistik */
    const all = keys(),
      cnt = [0, 0, 0, 0, 0, 0];
    all.forEach((k) => cnt[stOf(k)]++);
    const placed = Object.values(P).filter((x) => x.startsWith("d:")).length;
    $("#bh-st").replaceChildren(
      ...[
        [all.length, "bitki"],
        [cnt[4] + cnt[5], "ağaç"],
        [cnt[5], "ulu ağaç"],
        [streakBest(), "gün en uzun seri"],
        [placed, "dikili"],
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
        return toast("Bu kare dolu; dikili bitkiye dokunup taşıyabilirsin");
      if (sel.from) {
        const mv = P[sel.from];
        delete P[sel.from];
        if (it) P[sel.from] = it;
        P[key] = mv;
      } else P[key] = sel.id;
      sel = null;
      save();
      draw();
      try {
        navigator.vibrate && navigator.vibrate(10);
      } catch (e) {}
      return;
    }
    if (it) {
      sel = { id: it, from: key };
      draw();
    }
  }
  addEventListener("hashchange", () => {
    if (location.hash === "#bahce") {
      sel = null;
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
      nx = st < 5 ? [T[st + 1], ST[st + 1][1]] : null,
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
      toast(spName(t) + " büyüdü: " + ST[st][1]);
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
    lt.textContent = sec ? "Bu bitki · " + fs(sec) : "Yeni ekildi · 0 dk";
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
  window.bahceStage = (m) => ST[stT(m, thOf(today()))][1];
  /* ---------- tohum seçimi: x1 / x2 / x3 kategorileri yana kaydırılır ---------- */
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
        h("div", { class: "bh-ch" }, [
          h("b", { text: c.n + " · " + c.t }),
          h("small", {
            text:
              c.d +
              " · ilk filiz " +
              fmtT(c.th[0]) +
              ", ulu ağaç " +
              fmtT(c.th[4]),
          }),
        ]),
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
            el.innerHTML = `<svg viewBox="-30 -58 60 62">${plant(4, "#f06595", 4, false, SPC[x.id])}</svg>`;
            el.append(
              h("b", { text: x.n }),
              h("small", { text: on ? (locked ? "Büyüyor" : "Seçili") : c.n }),
            );
            return el;
          }),
        ),
      ]);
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
        .forEach((x, j) => x.classList.toggle("on", j === i));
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
      tabs,
      track,
      h("div", {
        class: "bh-sn",
        text: waiting()
          ? "Yeni bir tohum ekmek için türe dokun."
          : "Tür değiştirdiğinde mevcut bitkin olduğu aşamada kalır. Yeni tohum sıfırdan büyür.",
      }),
    );
    requestAnimationFrame(() => {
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
    const ls = SPC[viewSp] || spOf(today()),
      th = ls.c.th,
      cnt = [0, 0, 0, 0, 0, 0];
    keys().forEach((k) => {
      if ((spOf(k) || SPC.mese).c.id === ls.c.id) cnt[stOf(k)]++;
    });
    const gr = h("div", { class: "row bh-gr" }, [
      h("span", { class: "n" }, [
        "Bahçe genişler",
        h("small", { text: "40 bitkide 8×8, 80 bitkide 10×10" }),
      ]),
    ]);
    leg.replaceChildren(
      h("div", { class: "row bh-lh" }, [
        h("span", { class: "n" }, [
          ls.n + " · " + ls.c.n + " " + ls.c.t,
          h("small", { text: ls.c.d }),
        ]),
      ]),
      ...ST.slice(1).map(([, n], i) => {
        const d = h("div", { class: "bh-li" });
        d.innerHTML = `<svg viewBox="-30 -58 60 62">${plant(i + 1, "#f06595", 4, false, ls)}</svg>`;
        return h("div", { class: "row" }, [
          d,
          h("span", { class: "n" }, [
            n,
            h("small", { text: fmtT(th[i]) + " çalışma" }),
          ]),
          h("b", { class: "mut", text: String(cnt[i + 1]) }),
        ]);
      }),
      gr,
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
