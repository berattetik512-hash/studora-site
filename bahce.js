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
          mese: [1.09,.94], sakura: [1.11,.91], elma: [.97,.97],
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
  const star = path("M0-5L1-1L5 0L1 1L0 5L-1 1L-5 0L-1-1Z", "#fff7b9");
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
        oval(0, -25, 16, 16, "#ffd35b", 0.24) +
        path("M-7-30H7L5-18H-5Z", "#47334b") +
        path("M-5-29H5L3-20H-3Z", "#ffc045") +
        oval(0, -25, 3, 4, "#fff9ac") +
        path("M-10-29L0-37L10-29Z", "#31394f") +
        line("M-7-30L0-36", "#a39182", 1.4),
    },
    cesme: {
      n: "Mermer çeşme",
      metric: "streak", goal: 7,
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
      n: "Yel değirmeni", metric: "hours", goal: 100,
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
      svg: path("M-19 0H19L15-5H-15Z","#644576")
        + repeat(2,i=>at(0,-4-i*17,1-i*.22,
          path("M-13 0V-15H13V0","#ffc45b")
          + line("M-13 0V-17M13 0V-17M-6 0V-14M6 0V-14M-15-1H15","#9b3247",3)
          + path("M-22-18Q-10-15 0-27Q10-15 22-18L16-12H-16Z","#333967")
          + path("M-20-18Q-10-16 0-27L-4-18Z","#7983bd")
          + line("M-21-18Q0-12 21-18","#ffe393",1.6)
          + repeat(2,j=>at(j?17:-17,-10,1,oval(0,0,3.1,4,"#ff525a")+oval(-.6,-.4,1.7,3,"#ffcb4a")))))
        + line("M0-40V-47","#ffd38c",2) + oval(0,-47,2,2,"#fff3b6"),
    },
    gozlemevi: {
      n: "Gözlemevi", metric: "hours", goal: 250, rare: true,
      svg: oval(0,-2,19,5,"#433472") + path("M-16-3V-22H16V-3Q0 2-16-3","#9386da")
        + path("M-16-3V-22H4V0Q-9 0-16-3","#eee0ff")
        + repeat(3,i=>at(i*10-10,-6,1,path("M-3 0V-7a3 3 0 0 1 6 0V0Z","#504694")+line("M0-2V-7","#ffdb82",3)))
        + path("M-18-21a18 18 0 0 1 36 0Z","#443478")
        + path("M-17-22a17 17 0 0 1 24-14Q-3-33 0-22Z","#9272ff")
        + line("M-19-21H19M-14-27Q-12-34-7-35","#ffe6a6",2)
        + line("M5-30L20-43","#392968",7)+line("M6-32L20-44","#faaa52",4)
        + oval(20,-44,4,4,"#fff3aa")+oval(21,-45,2.4,2.4,"#5af2ed")
        + at(-13,-41,1.4,star),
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

  // Aynı anda profil, ziyaret ve ana bahçe açık olabilir.
  let sceneNumber = 0;
  function scenery(w, height, N, oy) {
    const x = w/2, y = oy-16, dx = N*32, dy = N*16;
    const id = "orchard-" + ++sceneNumber;
    const gradient = (name, colors) =>
      `<linearGradient id="${id}-${name}" x2="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join("")}</linearGradient>`;
    const sky = `<defs>${gradient("sky",["#493d98","#aa81d9","#ffb6a8","#ffe29e"])}
      ${gradient("water",["#edabbb","#897ad4","#5477bf","#314c99","#242967"])}</defs>
      <rect width="${w}" height="100" fill="url(#${id}-sky)"/>
      <rect y="91" width="${w}" height="${height-91}" fill="url(#${id}-water)"/>`
      + repeat(48,i=>oval((i*107)%w, (i*31)%59, i%3 ? .55 : 1, i%3 ? .55 : 1,"#fff6dd",.72))
      + at(.72*w,40,1,repeat(4,i=>oval(0,0,24+i*6,24+i*6,"#ffd6aa",.12))
        + oval(0,0,21,21,"#fff4c9"))
      + repeat(7,i=>at((47+i*83)%w,25+i*6,.55+(i%3)*.22,
        path("M-41 0Q-22 0-14-2Q-8-8-1-5Q8-15 21-5L41-3L20-1Z","#ffe2cf",.38)))
      + at(w*.23,28,1,line("M-10 1Q-4 0 0 5Q3-1 10-2M11 7q4-1 6 2q2-4 6-4M-18 10q4 0 6 3q2-3 5-3","#56407d",1.4));
    const fir = path("M0-47L-6-31L-3-33L-10-22L-6-24L-13-14L-7-16L-15-4L-2-6V0H2V-6L15-4L7-16L13-14L6-24L10-22L3-33L6-31Z","currentColor");
    const ridge = `<g transform="scale(${w/400} 1)">`
      + path("M0 43L31 58L67 46L81 53L125 33L162 57L176 51L222 72L251 63L264 66L309 43L345 56L400 28V93H0Z","#9a69ab")
      + path("M92 48L125 33L151 50L128 41L124 45L117 42ZM280 58L309 43L329 51L310 49L305 53L301 51Z","#ffc2b6")
      + path("M0 28L41 51L64 49L133 77L164 69L213 85L269 72L296 75L347 54L361 58L400 43V94H0Z","#665999")
      + path("M0 50Q75 68 164 94H0ZM400 44Q328 84 224 94H400Z","#454780") + "</g>"
      + '<g color="#49447f">' + repeat(Math.ceil(w/6),i=>at(i*6,94,.19+(i*17%11)/50,fir)) + '</g>';
    const ripples = repeat(108,i=>line(`M${(i*97)%w} ${98+(i*37)%(height-98)}h${3+(i%17)}`,i%2?"#ffe7db":"#9ed5ff",i%3?1:2,.37))
      + repeat(15,i=>line(`M${w*.72-((i*11)%23)} ${96+i*3}h${5+(i*7)%24}`,"#ffd7a2",1.6,.6));
    const shores = repeat(2,i=>{
      const shore = (body) => `<g transform="translate(${i*w} 0) scale(${i?-1:1} 1)">${body}</g>`;
      return shore(
        path(`M0 65Q${w*.16} 85 ${w*.35} 105L0 ${height*.46}Z`,"#323d76")
        + '<g color="#30366b">' + repeat(12,j=>at(j*w*.027,127-j*1.9,1.52-j*.11+((j*11+i*3)%7)/13,fir)) + '</g>'
        + path(`M0 95Q${w*.09} 123 ${w*.23} 121Q${w*.12} 137 0 150Z`,"#222e60")
        + repeat(14,j=>at((j*17)%Math.floor(w*.19),106+j*13%22,.7+(j%4)/5,
          oval(0,0,4,4,"#ffcc88",.10)+oval(0,0,1,1,j%3?"#ffdc88":"#ff90bd")))
        + at(0,height,w/400,path("M0-80L17-64L15-54L42-45L58-31L79-33L101-17L136 0H0Z","#1c2358")
          + repeat(17,j=>at(j*6,-54+j*3+((j*23)%13),.69+(j%3)*.26,
            path("M0 8Q-13-4-6-16Q1-12 1 0Q6-14 13-13Q15-6 0 8",["#225477","#378481","#273e6a"][j%3])
            + (j%3 ? bloom(1,-10-(j*5)%9,j%2?"#fe96b8":"#ad9aff",1.33) : ""))))
        + repeat(4,j=>at(23+j*29,height-94+j*16+i*9,.6+j*.12,
          oval(0,0,11,4,"#283d72")+oval(-1,-2,10,4,"#50a895")+bloom(-2,-5,"#ffb9d9",1.55))));
    });
    const cliff = oval(x,y+dy+27,dx*.85,dy,"#1e205b",.38)
      + repeat(2*N,i=>{
        const side=i<N?1:-1, a=i%N;
        return at(x+side*a*32,y+dy*2-a*16,1,`<g transform="scale(${side} 1)">`
          + path("M0-2L32-18V3L15 12L9 12L0 19Z",side===1?"#4d3565":"#704869")
          + path("M0 4L32-12V-5L16 3L10 9L0 12Z",side===1?"#745072":"#9e616b")
          + path("M0-2L32-18V-9L26-5L24 1L20 3L17-1L7 5L4 10L0 10Z",side===1?"#276461":"#408066")
          + line("M1 0L31-15",side===1?"#89be6b":"#cee876",2)
          + oval(10,3,1.3,1.3,"#ffda87")+"</g>");
      });
    return sky + ridge + ripples + shores + cliff;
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
            h("div", {class:"bh-land", id:"bh-land"}),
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
    const N=[6,8,10].includes(data.size)?data.size:6,W=64,H=32,ox=N*W/2+6,oy=104,P=data.cells||{};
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
      const shade = (r + c) % 2 ? "#a7d97d" : "#92cc78",
        tile = it ? "#82bf72" : shade;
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
        obj=`<g transform="translate(${cx} ${cy+2})">${oval(1,0,18,5,"#163346",.22)}${item.svg}</g>`;
      }
      const detail=obj?label+" · "+(Number.isInteger(it.stage)&&ST[it.stage]?ST[it.stage]+" ("+(it.stage+1)+"/"+ST.length+")":"Bahçe süsü"):"";
      const attrs=guest?(detail?`role="button" tabindex="0" aria-label="${detail}" data-inspect="${detail}"`:""):`role="button" tabindex="0" aria-label="${r+1}. sıra, ${c+1}. kare, ${label}" data-k="${key}"`;
      s+=`<g class="bh-c${it?" has":""}${!guest&&sel?.from===key?" mv":""}" ${attrs}><path class="bh-t" d="M${cx} ${cy-H/2}l32 16-32 16-32-16z" fill="${tile}" stroke="#f3ffd3" stroke-opacity=".43" stroke-width=".75"/>${at(cx,cy,1,texture(v))}${obj}</g>`;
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
          ST[stOf(sel.id.slice(2))] +
          " · " +
          dl(sel.id.slice(2))
        : DEC[sel.id.split(":")[1]].n;
      hint.replaceChildren(
        h("span", {
          text:
            lab + (sel.from ? " · Taşımak için bir kare seç." : " · Boş bir kare seç."),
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
