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
  const path = (d, c, alpha = 1) => `<path d="${d}" fill="${c}"${alpha < 1 ? ` opacity="${alpha}"` : ""}/>`;
  const line = (d, c, w, alpha = 1) =>
    `<path d="${d}" stroke="${c}" stroke-width="${w}" opacity="${alpha}" stroke-linecap="round" fill="none"/>`;
  const at = (x, y, s, body) =>
    `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
  const colors = {
    mese: ["#175642", "#258259", "#4aaf59", "#90d94d", "#d8f77d"],
    cam: ["#103e41", "#15615c", "#248572", "#4aba8c", "#a6efae"],
    elma: ["#174b38", "#297447", "#55a641", "#90cd50", "#daed80"],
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
  function orchardApple() {
    return '<g class="bh-apple">' +
      oval(.5, 1.3, 3.9, 3.6, "#214323", .42) +
      line("M0-1Q0-4-1.4-5", "#623725", 1) +
      path("M0-3Q1-6 4-5Q3-2 0-3", "#244b31") +
      path("M0-2.5C-6-5-4 4-1 3.3L0 3L1 3.3C4.3 4 5.8-5 0-2.5Z", "#a0263a") +
      path("M0-2.5C-5-5-5 2.5-1 2.2Q2 2.8 2.7-1Q3-4 0-2.5", "#f64233") +
      oval(-1.7, -1.4, .8, .9, "#ffdeb1") + "</g>";
  }

  // Çalı, fidan ve meyve veren ağacın silüetleri ayrı.
  function appleTree(stage, variant) {
    const p = colors.elma;
    if (stage === 2)
      return crown(-7, -8, 8, p) + crown(7, -7, 8, p) + crown(0, -13, 9, p);
    if (stage === 3)
      return line("M0 0Q-2-11 0-23M-1-10L-9-17M0-13L8-21", "#825031", 2.4)
        + crown(-8, -19, 6.5, p) + crown(7, -21, 7, p) + crown(-1, -27, 8.2, p);

    const wood = path(
      "M-9 0Q-2-5-4-15L-15-26L-5-22L-5-33L0-20L6-29L15-27L5-17Q1-4 9 0L2-1L-1 1L-3-2Z",
      "#623b2b",
    ) + path("M-6-1Q0-6-2-18L-10-25L-2-21L1-15Q-2-7 0-2Z", "#b47941");
    const canopy = path(
      "M-19-22Q-27-29-20-38Q-18-48-9-48Q4-59 14-47Q22-46 22-34Q28-21 13-20Q4-15-3-21Q-13-16-19-22Z",
      p[0],
    ) + path(
      "M-22-31Q-25-39-17-42Q-18-49-10-48Q-5-56 3-53Q12-55 14-47Q24-45 21-37Q27-30 18-27Q15-22 4-25Q-3-20-9-25Q-19-21-22-31Z",
      p[1],
    ) + path(
      "M-22-33Q-24-40-16-42Q-18-49-10-48Q-6-55 2-53Q9-55 13-47Q21-46 19-38Q15-31 8-34Q2-27-4-32Q-7-26-14-30Q-18-27-22-33Z",
      p[2],
    ) + path(
      "M-22-35Q-22-41-15-43Q-14-49-9-48Q-5-54 1-52Q9-54 12-47Q6-49 3-44Q-4-46-6-40Q-11-42-14-37Q-18-38-22-35Z",
      p[3],
    ) + repeat(11, i => at(
      [-17,-8,0,14,-2,8,-12,16,-5,7,-17][i],
      [-36,-46,-50,-42,-38,-35,-27,-28,-30,-25,-32][i],
      i % 2 ? .85 : .65, path("M-3 1Q-2-3 3-2Q2 1-3 1", i<3 ? p[4] : p[3]),
    ));
    const apples = at(-12, -33, .97, orchardApple())
      + at(12, -29, 1, orchardApple())
      + (stage === 5 ? at(variant % 2 ? -1 : 4, -43, .92, orchardApple()) : "");
    return at(0, 0, stage === 4 ? .83 : 1, wood + canopy + apples);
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
    else if (id === "elma") s += appleTree(st, v);
    else {
      let top = "";
      if (st > 2)
        top +=
          path(
            "M-8 0Q-2-4-3-16L-13-28L-3-22L0-40L3-23L14-30L4-17Q2-5 8-1L3-2L1 1L-2-2Z",
            tr,
          ) + path("M-4-2Q0-7-2-21L0-24L0-7Z", "#bc8250")
            + line("M-2-8Q0-13-7-19M2-9Q0-14 8-20",tr,1.45)
            + at(-6,-1,.67,path("M0 0Q-9 0-10-7Q-1-7 0 0M0 0Q-4-7 2-10Q5-6 0 0",p[2]));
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
        const silhouette = {
          mese: [1.09,.94], sakura: [1.11,.91],
          akcaagac: [.87,1.03], sogut: [1,.94], gece: [.92,1.02], altin: [1.04,1],
        };
        const [sx,sy] = st === 2 ? [1,1] : silhouette[id];
        top += `<g transform="scale(${sx} ${sy})">` + clusters.map(([x,y,r],i) =>
          crown(x + (i%2 ? 1 : -1)*(v%3),y + (v+i)%3,r,p)).join("") + "</g>";
        if (st>2) top += repeat(9, i => at((i*13%37-18)*sx,(-32-i*7%16)*sy, .62+(i%3)*.18,
          path("M-2 0Q0-4 4-3Q3 1-2 0",p[4],.85)));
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
        if (id === "sakura")
          top += repeat(st === 2 ? 4 : 10, (i) => {
            let x = [-12, 1, 10, -5, 15, -15, 4, -6, 11, 0][i],
              y = (st === 2 ? -9 : -25) - ((i * 7) % (st === 2 ? 10 : 23));
            return bloom(x, y, "#fff3f3", 0.85);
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
  const star = path("M0-5L1-1L5 0L1 1L0 5L-1 1L-5 0L-1-1Z", "#fff7b9");
  // Süslerin yer noktası (0, 0). Envanter ve bahçe aynı çizimleri kullanır.
  function marbleFountain() {
    function jet(d, width, delay) {
      return line(d, "#1589b6", width + 1, .8)
        + line(d, "#53e7ff", width)
        + `<path d="${d}" class="bh-stream" stroke="#f4ffff" stroke-linecap="round"
            fill="none" stroke-width="${width*.66}" stroke-dasharray="4 8"
            style="animation-delay:${delay}s"/>`;
    }
    const base =
      oval(0, -1, 21, 7, "#747e92") + oval(0, -2.7, 21, 7, "#c2cac9")
      + oval(0, -5, 22, 7, "#fff8df") + oval(0, -5, 19, 5.6, "#14759b")
      + oval(0, -4.2, 18.7, 4.7, "#36cadd") + oval(-4,-4,11,3,"#94fbff")
      + path("M-6-4Q-2-8-4-20H4Q2-8 6-4Q1-2-6-4", "#9da9b6")
      + path("M-6-4Q-2-8-4-20H0V-4Z","#fff5de")
      + oval(0,-6,5,1.7,"#dbe2de") + oval(0,-7,4.8,1.35,"#fff9de");
    const bowl = path("M-12-21Q-10-14 0-14Q10-14 12-21Z","#919eb0")
      + path("M-12-21Q-10-15 1-15L4-20Z","#d8ded6")
      + oval(0,-21,12.5,4,"#fffae6") + oval(0,-21,11,2.8,"#209eca")
      + oval(0,-20.5,10.6,2.3,"#74f4ff")
      + path("M-4-21L-2-28H2L4-21Q0-19-4-21","#8597a5")
      + path("M-3-21L-2-28H0V-21Z","#fffde4") + oval(0,-28,3.3,1.8,"#edead5");
    const water = repeat(2, i => {
      const stream = jet("M0-29C5-46 17-42 15-5", 2.1, -.12*i)
        + jet("M0-28C1-38 6-35 7-21", 1.65, -.07-.17*i)
        + jet("M8-20Q11-19 10-4", 2, -.25-.13*i)
        + at(14,-5,1,
          '<g class="bh-ripple"><ellipse rx="4" ry="1.3" fill="none" stroke="#eaffff" stroke-width="1"/></g>'
          + '<g class="bh-splash">' + oval(2,-2.8,.95,1.45,"#edffff")
          + oval(-2,-1.5,.85,.95,"#fff") + oval(0,-1,1.8,1,"#fff") + "</g>");
      return `<g transform="scale(${i ? -1 : 1} 1)">${stream}</g>`;
    });
    return base + bowl + water + jet("M0-29Q-1-37 0-44", 2.5, -.2)
      + '<g class="bh-splash">' + oval(-3,-44,1,1.5,"#bdfcff")
      + oval(2,-46,1,1.5,"#77efff") + oval(.3,-42,1.4,1.6,"#f5ffff") + "</g>";
  }

  const lit = content => `<g style="--bh-dim:0%" opacity="var(--bh-lamps,0)" pointer-events="none">${content}</g>`;

  function lanternPavilion() {
    const lantern = line("M0-7V8", "#c47c23", 1)
      + oval(0,0,3.3,4.3,"#a4242c") + oval(-.4,-.3,2.7,3.7,"#ed563a")
      + line("M-1.6-2Q-2.2 0-1.6 2","#ff9870",.85)
      + lit(oval(0,0,6.3,7.1,"#ffae36",.25)
        + oval(0,0,3,4,"#ff8523") + oval(-.2,-.3,2.2,3.5,"#ffe374")
        + oval(-.4,-.6,1.35,2.7,"#fffdeb"))
      + line("M-1.6-4H1.6M-1.6 4H1.6","#753030",1.35);
    function eaves() {
      return path("M-23-3Q-10-1 0-14Q10-1 23-3L18 2Q0 6-18 2Z","#182843")
        + path("M-23-3Q-9-4 0-14Q9-4 23-3Q1 3-23-3Z","#28727b")
        + path("M-23-3Q-10-4 0-14L-7-4L-3 0Z","#499e99")
        + line("M0-13Q-6-4-16-2M0-12Q-1-6-6-1M0-12Q2-5 6-1M0-13Q6-4 16-2","#183e59",1)
        + line("M-23-4Q0 3 23-4","#ffcf6f",1.3)
        + line("M-23-5L-22-3M23-5L22-3","#fff2a1",1.7);
    }
    const windows = path("M-14 0V-14H14V0Z","#772938")
      + path("M-11 0V-12H11V0Z","#a2bebe")
      + path("M-4 0V-8Q0-12 4-8V0Z","#556580")
      + lit(path("M-11 0V-12H11V0Z","#ffbd3d")
        + path("M-4 0V-8Q0-12 4-8V0Z","#fff8af"))
      + line("M-10-5H-5M5-5H10M0 0V-10M-8 0V-12M8 0V-12","#b53e22",.9)
      + line("M-13 0V-14M-5 0V-14M5 0V-14M13 0V-14","#982833",2.5)
      + line("M-14 0V-12M-6 0V-12M4 0V-12M12 0V-12","#fe7544",.85);
    return path("M-21 0L-17-5H17L21 0L16 2H-16Z","#4e4957")
      + path("M-21 0L-16-5H16L21 0Z","#afa49b")
      + at(0,-5,1,windows)
      + line("M-18-5H18M-17-8H-6M6-8H17","#862334",2)
      + line("M-18-9H-6M6-9H18M-18-5H18","#ffb949",1)
      + path("M-5-5H5L8 2H-8Z","#f5d9a3")
      + line("M-6-3H6M-7 0H7","#9b7361",1.35)
      + at(0,-17,1,eaves())
      + at(0,-25,.68,windows)
      + at(0,-33,.74,eaves())
      + line("M0-42V-48","#602c30",1.7) + oval(0,-45,2,1.4,"#f9ad31")
      + oval(0,-48,1.5,1.5,"#fff2ac")
      + repeat(2, i => at(i ? -18 : 18,-11,1,lantern)
        + at(i ? -13 : 13,-28,.68,lantern));
  }

  function observatory() {
    const windowPane = path("M-2.6 0V-6A2.6 2.6 0 0 1 2.6-6V0Z","#413464")
      + path("M-1.7-1V-6Q0-9 1.7-6V-1Z","#ffbe50")
      + line("M-1.8-4H1.8","#fff9a5",1)
      + line("M-3 0H3","#8b6882",1.2);
    const tower = oval(0,-1,19,5,"#31345b") + oval(0,-3,19,5,"#625882")
      + path("M-17-4V-22H17V-4Q0 2-17-4","#a997bb")
      + path("M-17-4V-22H8V-2Q-5 0-17-4","#f6dcae")
      + path("M-14-3V-20H-7V-2Z","#fff2d0")
      + line("M-17-6Q0-1 17-6","#ad7659",1.6)
      + repeat(4,i=>at(-12+i*8,i===0||i===3?-8:-7,1,windowPane))
      + path("M-19-22H19V-18Q0-12-19-18Z","#393867")
      + line("M-19-19Q0-13 19-19","#d79443",1.8);
    const dome = path("M-18-22A18 18 0 0 1 18-22Q0-16-18-22Z","#1b214a")
      + path("M-17-22Q-16-39 0-40Q12-39 15-22Q-2-17-17-22Z","#344795")
      + path("M-16-24Q-15-39 0-40Q6-39 7-21Q-6-20-16-24Z","#5a75ce")
      + path("M-15-28Q-12-38-2-39L-8-32Z","#a4d8ff")
      + line("M-9-21Q-10-34 0-40M0-40Q-2-34-1-20M1-40Q8-36 9-22","#2a386d",1.25)
      + line("M-19-22Q0-16 19-22","#ffd280",1.8)
      + oval(0,-40,3,1.6,"#ffca73") + oval(8,-31,6,5.8,"#141739");
    const telescope = '<g transform="translate(5 -29) rotate(-40)">'
      + path("M0-3.5L18-5.5V5.5L0 3.5Z","#844a3c")
      + path("M0-3L18-5V2L0 2Z","#efa443")
      + line("M1-2L17-3.6","#fff2b3",1.7)
      + line("M5-4V4M14-5V5","#53395a",2)
      + oval(18,0,3.7,6.1,"#fff0af") + oval(18,0,3,5,"#30365f")
      + oval(18.5,0,2.1,4,"#28bdd4") + oval(18,-1.4,1,1.9,"#b2ffff") + "</g>";
    return tower + dome + telescope
      + '<g class="bh-spark">' + at(-13,-40,1.15,star) + at(-6,-46,.6,star)
      + at(-20,-33,.52,star) + "</g>";
  }

  const DEC = {
    tas: {
      n: "Yosunlu kaya",
      svg: at(-3, 0, 0.84, stone) + at(8, 1, 0.45, stone),
    },
    cicek: {
      n: "Çiçek tarhı",
      metric: "plants", goal: 5, repeat: true,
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
      metric: "streak", goal: 14,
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
      metric: "hours", goal: 50,
      svg:
        oval(0, -1, 7, 3, "#31344c") +
        line("M0-2V-23", "#41435b", 4) +
        path("M-7-30H7L5-18H-5Z", "#47334b") +
        path("M-5-29H5L3-20H-3Z", "#9fb7c3") +
        path("M-5-29H0L-3-21Z","#e3f5f8") +
        lit(oval(0,-25,10,10,"#ffb93e",.26)
          + path("M-5-29H5L3-20H-3Z", "#ffb22d")
          + oval(0,-25,3.4,4.3,"#fff8a9") + oval(0,-25,1.7,3.2,"#fffef3")) +
        path("M-10-29L0-37L10-29Z", "#31394f") +
        line("M-7-30L0-36", "#a39182", 1.4),
    },
    cesme: {
      n: "Mermer çeşme",
      metric: "streak", goal: 7,
      svg: marbleFountain(),
    },
    golet: {
      n: "Nilüfer göleti",
      metric: "streak", goal: 30,
      svg:
        pond +
        at(-10, -6, 0.55, stone) +
        oval(6, -4, 6, 2.8, "#419c55") +
        oval(-7, 0, 4, 2, "#92d84e") +
        bloom(6, -7, "#ff96bd", 1.3) +
        line("M-14-4L-16-18M-12-4V-14", "#589042", 1.6),
    },
    yuva: {
      n: "Kuş evi", metric: "days", goal: 3,
      svg: line("M0 0V-24", "#603e54", 4) + line("M-1-2V-19", "#efa768", 1.5)
        + path("M-10-17V-30L0-40L10-30V-17Z", "#ffbd68")
        + path("M0-40L10-30V-17L14-20V-31Z", "#bd5440")
        + line("M-13-29L0-41L13-29", "#734375", 5)
        + line("M-13-31L0-43L13-31", "#ff7884", 3)
        + oval(0,-27,4,4,"#563356") + line("M0-21l-3 2","#fff3bc",2)
        + oval(9,-18,5,4,"#318994") + oval(6,-21,3.6,3.6,"#6ce3ed")
        + path("M3-22L-1-21L3-20M12-19l6-3-4 6","#ffef93") + oval(5,-22,.9,.9,"#392c5c")
        + bloom(-5,-3,"#fc9ec5") + bloom(4,-2,"#fff5da",.8),
    },
    kemer: {
      n: "Gül kemeri", metric: "trees", goal: 15,
      svg: line("M-16 0V-21A16 16 0 0 1 16-21V0","#603b56",5)
        + line("M-17-1V-21A16 16 0 0 1 15-21V-1","#ffe5bb",3)
        + repeat(19,i=>{
          const a=Math.PI*i/18, x=-16*Math.cos(a), y=-21-16*Math.sin(a);
          return oval(x,y,4.8,5,i%2?"#276956":"#509753");
        }) + repeat(9,i=>{
          const a = Math.PI*(i+.5)/9;
          return bloom(-16*Math.cos(a),-22-16*Math.sin(a),i%2?"#ff6e92":"#ffe4d9",1.22);
        }) + repeat(8,i=>at(i<4?-16:16,-18+5*(i%4),1,
          path("M0 0q-8 0-6-5q5 0 6 5q2-6 7-6q0 6-7 6","#5fb961")
          + bloom(i%2?-1:1,0,"#ff9abb",.95))),
    },
    degirmen: {
      n: "Yel değirmeni", metric: "hours", goal: 170,
      svg: path("M-13 0L-8-31H8L14 0Z","#efac86")
        + path("M-13 0L-8-31H2L4 0Z","#ffedc7")
        + path("M-4 0V-7a4 4 0 0 1 8 0V0Z","#6f4150")
        + path("M-14-28L0-43L14-28Z","#aa3b59")
        + path("M-14-28L0-43L4-28Z","#ff7558")
        + line("M-12-27H12","#6c4348",2)
        + at(0,-26,1,'<g class="bh-rotor">'+repeat(4,i=>
          `<g transform="rotate(${i*90+28})">${line("M0 0V-22","#623b50",2)}${path("M1-7L7-9V-22H1Z","#fff8d3")}${line("M1-13h5M1-18h5","#e5ac74",1)}</g>`)
          +'</g>') + oval(0,-26,3,3,"#ffe388") + bloom(-12,-2,"#ff778a"),
    },
    kosk: {
      n: "Fener köşkü", metric: "ancient", goal: 30, rare: true,
      svg: lanternPavilion(),
    },
    gozlemevi: {
      n: "Gözlemevi", metric: "hours", goal: 300, rare: true,
      svg: observatory(),
    },
    ay: {
      n: "Ay kapısı", metric: "streak", goal: 60, rare: true,
      svg: oval(0,-2,20,5,"#523d94") + oval(0,-4,17,3,"#bda5ff")
        + oval(0,-23,20,20,"#ffe995") + oval(0,-23,18,18,"#704fca")
        + oval(0,-23,16,16,"#392d83") + oval(0,-23,14,14,"#8364e1")
        + path("M2-35A12 12 0 1 0 11-19Q-5-14 2-35","#fff4bd")
        + repeat(6,i=>at(i<3?-16+i*4:16-(i-3)*4,-4,i%3===1 ? 1.35 : .8,
          path("M-4 0L-5-8L0-14L4-8L3 0Z","#48c4e3")+path("M-5-8L0-14V0Z","#c0fffe")))
        + '<g class="bh-spark">'+at(4,-25,1.4,star)+at(0,-44,1.4,star)+at(-19,-36,.75,star)+at(17,-40,.85,star)+'</g>',
    },
  };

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
      zenith: color("#81cedd","#8865be","#10173d"),
      horizon: color("#d1efcf","#ffaea2","#354783"),
      haze: color("#fff9c4","#fff196","#758cba"),
      hill: color("#92c9a1","#bd8496","#4c6191"),
      ridge: color("#71b295","#945e7c","#344b79"),
      far: color("#6eae8e","#905570","#2c416e"),
      mid: color("#478e76","#714665","#1c3658"),
      near: color("#287463","#4a4455","#132947"),
      grass: color("#bbe279","#edbd70","#427471"),
      grassAlt: color("#aad96d","#deb067","#366669"),
      planted: color("#9cd166","#cfa366","#2c5a5e"),
      line: color("#f3ffd3","#fff7d1","#a3ded2"),
      shade: (.61*night+.16*dusk).toFixed(3),
      warmth: (.18*dusk).toFixed(3),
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
  function scenery(w, height, N, oy, id) {
    const x = w/2, y = oy-16, dx = N*32, dy = N*16;
    const fill = name => `url(#${id}-${name})`;
    const gradient = (name, colors) =>
      `<linearGradient id="${id}-${name}" x2="0" y2="1">${colors.map((color,i) =>
        `<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join("")}</linearGradient>`;
    const symbol = (name, body) => `<g id="${id}-${name}">${body}</g>`;
    const use = (name, px, py, scale, color) =>
      `<use href="#${id}-${name}" transform="translate(${px} ${py}) scale(${scale})"${color ? ' color="'+color+'"' : ""}/>`;
    const spruce = "M0-89L-5-71L-3-72L-10-61L-5-63L-13-49L-7-52L-17-38L-11-40L-20-28L-12-31L-23-17L-14-20L-24-9L-6-13L-2-11V0H2V-11L8-14L23-9L15-20L22-17L11-31L19-27L10-41L17-37L7-52L13-49L5-64L10-61L3-73L5-71Z";
    const crownShape = "M-28 1Q-35-8-24-12Q-26-21-15-21Q-13-30-4-27Q4-33 11-25Q24-26 22-16Q38-14 29-3Q32 7 19 7Q13 15 5 10Q-7 17-13 9Q-27 12-28 1Z";
    const leaves = path(crownShape, "#105a47") + at(-2,-3,.93,path(crownShape,"#247746"))
      + path("M-30-9Q-32-16-24-16Q-27-24-16-24Q-13-31-6-28Q4-34 10-26Q19-28 19-20Q27-20 26-13Q21-10 14-12Q10-5 2-10Q-3-3-10-6Q-17-1-23-8Z","#449846")
      + path("M-24-17Q-27-24-16-24Q-11-32-6-28Q3-35 11-25Q18-28 19-19Q12-22 8-17Q4-22-1-16Q-10-20-14-14Q-20-17-24-17","#87c14b")
      + path("M-12-23q3-5 9-4q-2 5-9 4M0-26q3-5 8 0q-5 2-8 0M-23-18q1-4 5-4q-1 4-5 4M10-16q2-4 6-2q-2 4-6 2","#c7e864")
      + path("M-18-8q3-6 9-4q-2 5-9 4M-1-2q3-5 9-4q-4 4-9 4M15-8q1-4 7-3q-3 4-7 3","#6cb744");
    const fern = repeat(7, i =>
      `<g transform="rotate(${i*22-66}) scale(${i%2 ? .78 : 1})">` +
      path("M0 0Q-8-10-1-24Q6-14 0 0",i%2?"#156646":"#29854d") +
      path("M0 0Q-8-10-1-24Q-2-9 0 0",i%2?"#44a44e":"#75bc4a") + "</g>");
    const mushroom = path("M-2 0L-1-8H2L3 0Z","#fff4cc")
      + oval(0,-6,7,2,"#e6b277")
      + path("M-7-6C-6-16 6-17 7-6Q0-8-7-6","#d7522e")
      + path("M-7-6Q-4-16 3-12Q-1-11-1-7Z","#ff7c37")
      + oval(-2,-11,1.5,1.1,"#fff5da") + oval(3,-9,1.25,1,"#fff5da");
    const defs = `<defs>
      <radialGradient id="${id}-halo">
        <stop stop-color="#effbff" stop-opacity=".75"/><stop offset=".42" stop-color="#91d9ff" stop-opacity=".27"/>
        <stop offset="1" stop-color="#5b98ff" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id}-reflected">
        <stop stop-color="#fff397" stop-opacity=".94"/>
        <stop offset=".26" stop-color="#ffbd32" stop-opacity=".74"/>
        <stop offset=".57" stop-color="#ff850a" stop-opacity=".44"/>
        <stop offset=".83" stop-color="#ff831e" stop-opacity=".12"/>
        <stop offset="1" stop-color="#ff831e" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="${id}-glow">
        <stop stop-color="#ffec98" stop-opacity=".85"/><stop offset=".34" stop-color="#ffc344" stop-opacity=".55"/>
        <stop offset=".7" stop-color="#ffa62d" stop-opacity=".2"/><stop offset="1" stop-color="#ff9a23" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="${id}-shadow" x2="0" y2="1" gradientUnits="userSpaceOnUse" gradientTransform="scale(1 108)">
        <stop stop-color="#10163c" stop-opacity=".18"/><stop offset=".48" stop-color="#14204a" stop-opacity=".4"/>
        <stop offset="1" stop-color="#11143e"/>
      </linearGradient>` + gradient("sky",["var(--bh-zenith)","var(--bh-horizon)","var(--bh-haze)"])
      + gradient("floor",["#9ecd54","#69b24d","#459548","#266944"])
      + symbol("pine",path(spruce,"currentColor"))
      + symbol("evergreen",path(spruce,"#125847")
        + path("M0-89L-5-71L-2-73L-10-61L-4-65L-13-49L-6-54L-17-38L-8-42L-20-28L-8-33L-23-17L-6-21L0-26L10-21L5-29L11-26L3-43L10-40L3-55L7-52Z","#278051")
        + path("M0-88L-4-71L0-76L-8-62L0-68L-12-50L-3-56L-1-54L-15-40L-4-45L-1-42L-17-29L-5-33L1-38L-2-49L2-46Z","#61a94e"))
      + symbol("leaf",leaves) + symbol("fern",fern) + symbol("mushroom",mushroom)
      + symbol("daisy",bloom(0,0,"#fff7d1",1)) + symbol("rock",stone) + "</defs>";
    const sky = `<rect width="${w}" height="118" fill="${fill("sky")}"/>`
      + '<g opacity="var(--bh-stars)">' + repeat(Math.round(w*.19), i => {
        const px = Math.round(w * ((.17 + i*.618034) % 1));
        const py = Math.round(2 + 66 * ((.25 + i*.414214) % 1));
        return i%11 === 0 ? at(px,py,.38,star)
          : oval(px,py,.42+i%4*.15,.42+i%4*.15,"#e0f3ff",.62+(i%3)*.18);
      }) + '</g>'
      + '<g class="bh-sun" opacity="var(--bh-sun)">'
      + oval(0,0,46,46,"#fffac4",.18) + oval(0,0,29,29,"#fff9cb",.38)
      + oval(0,0,16,16,"#fffde1") + '</g>'
      + '<g class="bh-moon" opacity="var(--bh-stars)">'
      + oval(0,0,47,47,fill("halo")) + oval(0,0,14,14,"#daedff")
      + path("M6-12A14 14 0 1 0 12 7Q-5 8 6-12","#fffde2")
      + oval(-7,-5,2,2,"#cbd9db",.5) + oval(-4,-7,1,1,"#cbd9db",.56)
      + oval(2,9,1.8,1.8,"#c8d6dc",.45) + '</g>'
      + '<g opacity="var(--bh-clouds)">'
      + repeat(4,i=>at(w*(.19+i*.21),[32,16,38,23][i],i%2 ? .74 : .9,
        path("M-41 0Q-39-6-29-5Q-25-14-14-10Q-3-28 13-9Q26-13 30-5Q37-6 44 0Z","#fffeea",.75)))
      + at(w*.43,33,.82,line("M-12 1Q-6-1-3 4Q0-2 6-2M8 6Q11 5 14 8Q16 4 21 4","#528887",1.4)) + '</g>';
    // Uzaktaki üç sıra, öndeki çamlardan daha soluk görünür.
    const hills = `<g transform="scale(${w/400} 1)">`
      + path("M0 27Q42 15 114 43Q177 72 232 53Q339 19 400 34V116H0Z","var(--bh-hill)")
      + path("M0 38Q56 23 173 67Q224 84 301 50Q365 21 400 28V116H0Z","var(--bh-ridge)") + "</g>";
    const grove = [0,1,2].map(layer=>{
      const count = Math.ceil(w/[8,13,19][layer]);
      return repeat(count+1,i=>{
        const px = Math.round(i*w/count), edge = Math.abs(px/x-1);
        const variation = (hash(layer+"-"+i+"pine")%57)/100;
        const scale = [.14,.23,.31][layer] + (.17+layer*.18)*edge + variation*(.18+layer*.16);
        return use("pine",px,77+layer*16-(i*7%6),scale.toFixed(2),["var(--bh-far)","var(--bh-mid)","var(--bh-near)"][layer]);
      });
    }).join("");
    const meadow = `<path d="M0 97Q${w*.3} 110 ${w*.6} 95T${w} 95V${height}H0Z" fill="${fill("floor")}"/>`
      + path(`M0 125Q${w*.5} 70 ${w} 125V${y+dy+24}Q${x} ${height+30} 0 ${y+dy+30}Z`,"#c3df69",.15)
      + repeat(55,i=>{
        const px=(i*137)%w, py=104+(i*61)%(height-104);
        return oval(px,py,3+i%14,1+i%3,i%3?"#edf999":"#074b36",.18);
      });
    const sides = repeat(2,i=>{
      const trunk = path("M10-10L34-5Q22 41 31 67L65 34L38 77Q30 104 38 120L55 133L29 129L12 139L13 129L0 130L6 111L14 57Z","#534831")
        + path("M23 35L34-5Q22 41 31 67L65 34L37 74Q31 92 34 112L25 103Z","#906037")
        + path("M17 49L23 59L24 115L35 130L19 120L11 127L17 108Z","#77512d")
        + path("M31 80L36 72L32 94L34 110L29 104Z","#bd894a");
      const trees = use("evergreen",w*.265,109,.83-i*.1)
        + use("evergreen",w*.183,128,1.19+i*.1)
        + use("evergreen",w*.119,131,.97)
        + trunk
        + use("leaf",0,14,1.82) + use("leaf",44,19,1.45) + use("leaf",83,1,1.15)
        + use("leaf",18,44-i*13,1.18) + use("leaf",61,7+i*6,.93)
        + use("leaf",4,7,1.22);
      const bushes = repeat(8,j=>{
        const px = Math.round(j*w*.036);
        return use("leaf",px,151-j*4.7+(j*3+i*11)%7,.8-(j*.044));
      }) + repeat(7,j=>use("fern",j*w*.043,160-j*5.2,.55+(j%3)*.23))
        + (i ? use("rock",26,155,1.21) + use("rock",43,157,.61)
          + repeat(5,j=>use("daisy",18+8*j,155-(j*7%15),.7+j*.1))
          : use("rock",36,155,1.01)+use("rock",20,158,.54)
          + use("mushroom",11,161,.86)+use("mushroom",19,163,.55));
      const front = at(0,height,w/400,
        path("M0-112Q15-67 43-66Q84-44 94-35Q132-25 176 0H0Z","#1d6644")
        + use("leaf",1,-65,1.29) + use("leaf",34,-31,1.13) + use("leaf",55,-12,.83)
        + use("rock",76-i*17,-36-i*7,1.1) + use("rock",91-i*17,-29-i*7,.68)
        + use("fern",17,-25,1.45) + use("fern",50,-13,.87)
        + (i ? use("mushroom",101,-26,1.06)+use("mushroom",110,-22,.72)
          : use("leaf",29,-45,.93)+use("fern",102,-20,.77))
        + use("fern",86,-12,1.1) + use("fern",119,-8,.72)
        + path("M0-32Q52-10 87-18Q130-20 175 0H0Z","#0f513d")
        + repeat(14,j=>use("fern",j*12,-15+j*1.65,.45+(j*7%5)*.16))
        + repeat(20,j=>use("daisy",(j*(43+8*i))%145,-29+j*1.15+(j*7)%8,.6+(j%4)*.2)));
      return `<g transform="translate(${i*w} 0) scale(${i?-1:1} 1)">${trees+bushes+front}</g>`;
    });
    const sunbeams = `<g opacity="var(--bh-daylight)" transform="scale(${w/400} 1)">`
      + path("M226 0H241L153 155H101Z","#fffbd3",.12)
      + path("M245 0H249L213 136H187Z","#fffbd3",.16)
      + path("M253 0H261L298 134H254Z","#fffbd3",.08) + "</g>";
    const border = path(`M${x} ${y-2}l${dx+4} ${dy+2}-${dx+4} ${dy+13}-${dx+4}-${dy+13}Z`,"#245e36",.53)
      + repeat(2*N,i=>{
        const side=i<N?1:-1, a=i%N;
        return at(x+side*a*32,y+dy*2-a*16,1,`<g transform="scale(${side} 1)">`
          + path("M0-2L32-18V-7L20-2L10 5L0 9Z",side===1?"#426033":"#617139")
          + path("M0-2L32-18V-12L24-7L21-3L16-4L5 2L0 6Z",side===1?"#598d35":"#76a542")
          + line("M1 0L31-15","#c7e472",1.65)
          + (i%2 ? use("daisy",12,1,.7) : "") + "</g>");
      });
    return '<g aria-hidden="true" pointer-events="none">' + defs + sky + hills + grove
      + meadow + sides + sunbeams + border
      + `<rect width="${w}" height="${height}" fill="#fe9566" opacity="var(--bh-warmth)"/>
        <rect width="${w}" height="${height}" fill="${fill("shadow")}" opacity="var(--bh-shade)"/></g>`;
  }
  function texture(v) {
    return repeat(4, (i) => {
      const a = ((v * (i + 3) + i*11) % 31) - 15,
        b = ((v * (i + 9)) % 11) - 5;
      return at(
        a,
        b,
        0.7 + i * 0.12,
        i === 1 && v % 3 === 0
          ? bloom(0, 0, v % 2 ? "#fffbe3" : "#ff94b7", 0.73)
          : path(
              "M-3-3L0-1L1-5L2-1L5-3L2 1H0Z",
              i % 2 ? "#367950" : "#fffac6", i % 2 ? .29 : .5,
            ),
      );
    });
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
    if (!item.metric) return { total: 12, rule: "Başlangıç süsü" };
    const value = stats[item.metric], goal = item.goal;
    const total = item.repeat ? Math.floor(value / goal) : Number(value >= goal);
    const rule = item.repeat ? "Her 5 bitkide bir" : goal + " " + units[item.metric];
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
    return Math.min(3, Math.max(1, Math.ceil((n*64+12)*44/32/width*4)/4));
  }
  const viewport = $("#bh-land");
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
    const cell = e.target.closest("[data-k]");
    if (cell) tap(cell.dataset.k);
  });
  viewport.addEventListener("keydown", e => {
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
      }else if(it.startsWith("o:"))cells[pos]={decor:it.split(":")[1]};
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
        (_,prop,paint) => `${prop}="color-mix(in srgb, ${paint}, #102352 var(--bh-dim))"`)
    : art;

  // Mesafeyi bahçe karelerinde, ışığın geliş yönünü izometrik görünümde hesapla.
  function treeLighting(tree, stage, row, col, sources, sceneId, scale) {
    const base = moonlit(tree);
    if (stage < 1 || !sources.length) return base;
    const key = sceneId+"-tree-"+row+"-"+col;
    const height = [0,21,24,34,46,56][stage];
    let light = "";
    for (const source of sources) {
      const dr = source.r-row, dc = source.c-col;
      const distance = Math.hypot(dr,dc);
      const porch = source.type === "kosk";
      const range = porch ? 2.7 : 2.35;
      if (!distance || distance >= range) continue;
      const power = Math.pow((range-distance)/(range-1),1.35);
      const x = (dc-dr)*32/scale;
      const y = ((dc+dr)*16-(porch ? 21 : 25))/scale;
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

  function ornament(type, id) {
    const item = moonlit(DEC[type].svg);
    if (type !== "kosk" && type !== "fener") return item;
    const glow = (x,y,rx,ry) => oval(x,y,rx,ry,`url(#${id}-glow)`);
    const porch = type === "kosk";
    const spill = porch ? glow(0,1,34,12) : glow(0,0,27,10);
    const lights = porch
      ? repeat(2, i => glow(i?18:-18,-11,13,13) + glow(i?13:-13,-28,9,9))
        + glow(0,-10,14,10) + glow(0,-29,10,6)
      : glow(0,-25,24,24);
    return lit(spill + lights) + item + lit('<g opacity=".28">'+lights+'</g>');
  }
  function renderLand(land,data,guest){
    const N=[6,8,10].includes(data.size)?data.size:6,W=64,H=32,ox=N*W/2+6,oy=104,P=data.cells||{};
    /* bahçe */
    const id = "woodland-" + ++sceneNumber;
    let s = scenery(ox * 2, oy + N * H + 32, N, oy, id);
    const cells = [], sources = [];
    let targets = "";
    for (let r = 0; r < N; r++)
      for (let c = 0; c < N; c++) {
        const cell = P[r+","+c];
        cells.push({ r, c });
        if (!Number.isInteger(cell?.stage) && (cell?.decor === "fener" || cell?.decor === "kosk"))
          sources.push({ r, c, type:cell.decor });
      }
    cells.sort((a, b) => a.r + a.c - (b.r + b.c) || a.c - b.c);
    cells.forEach(({ r, c }) => {
      const cx = ox + ((c - r) * W) / 2,
        cy = oy + ((c + r) * H) / 2,
        key = r + "," + c,
        it = P[key],
        v = hash(key);
      const shade = (r + c) % 2 ? "var(--bh-grass)" : "var(--bh-grassAlt)",
        tile = it ? "var(--bh-planted)" : shade;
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
          ? `<g class="bh-breeze" style="animation-delay:${(-6 + (c-r)*.17 + (v%7)*.06).toFixed(2)}s;animation-duration:${(5.6+(variant%5)*.23).toFixed(2)}s">${tree}</g>`
          : tree;
        obj = at(cx,cy+2,scale,breeze);
      }else if(typeof it?.decor==="string"&&Object.hasOwn(DEC,it.decor)){
        const item=DEC[it.decor];label=item.n;
        obj=`<g transform="translate(${cx} ${cy+2})">${oval(1,0,18,5,"#163346",.22)}${ornament(it.decor,id)}</g>`;
      }
      const detail=obj?label+" · "+(Number.isInteger(it.stage)&&ST[it.stage]?ST[it.stage]+" ("+(it.stage+1)+"/"+ST.length+")":"Bahçe süsü"):"";
      const attrs=guest?(detail?`role="button" tabindex="0" aria-label="${detail}" data-inspect="${detail}"`:""):`role="button" tabindex="0" aria-label="${r+1}. sıra, ${c+1}. kare, ${label}" data-k="${key}"`;
      // Üst katman sayesinde, öndeki ağacın kapattığı kare de seçilebilir.
      if (sel && !guest) {
        const marker = it ? "" : `<circle r="7" fill="#125348" stroke="#e6ffc8" stroke-width="1"/>
          <path d="M-3 0H3M0-3V3" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/>`;
        targets += `<g class="bh-target" data-k="${key}" aria-hidden="true" transform="translate(${cx} ${cy})">
          <path d="M0-16L32 0 0 16-32 0Z" fill="transparent"/>${marker}</g>`;
      }
      s+=`<g class="bh-c${it?" has":""}${!guest&&sel?.from===key?" mv":""}" ${attrs}><path class="bh-t" d="M${cx} ${cy-H/2}l32 16-32 16-32-16z" fill="${tile}" stroke="var(--bh-line)" stroke-opacity=".58" stroke-width=".85"/>${at(cx,cy,1,texture(v))}${obj}</g>`;
    });
    land.innerHTML=`<svg viewBox="0 0 ${Math.round(ox*2)} ${Math.round(oy+N*H+32)}" role="group" aria-label="Odak bahçesi">${s}${targets}</svg>`;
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
            lab + (sel.from ? " · Taşımak için bir kare seç." : " · Artı işaretli bir kare seç."),
        }),
        ...(sel.from
          ? [
              h("button", {
                type: "button",
                text: "Envantere al",
                onclick: () => {
                  // Önceden kazanılıp yerleştirilmiş bank geri alındığında kaybolmasın.
                  if (sel.id.startsWith("o:bank:")) B().keptBench = true;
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
        d.innerHTML = `<svg aria-hidden="true" viewBox="-26 -51 52 59">${item.svg}</svg>`;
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
    const placed = Object.values(P).filter((x) => x.startsWith("d:")).length;
    $("#bh-st").replaceChildren(
      ...[
        [all.length, "bitki"],
        [stats.trees, "ağaç"],
        [stats.ancient, "ulu ağaç"],
        [stats.streak + " gün", "en uzun seri"],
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
        return toast("Bu kare dolu. Artı işaretli bir kare seç.");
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
    } else {
      $("#bh-invt").scrollIntoView({block:"center",behavior: RM ? "instant" : "smooth"});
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
            el.innerHTML = `<svg viewBox="-30 -58 60 62">${plant(4, "#f06595", 4, false, SPC[x.id])}</svg>`;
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
        el.innerHTML=`<svg aria-hidden="true" viewBox="-31 -61 62 68">${plant(i+1,null,4,false,ls)}</svg>`;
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
