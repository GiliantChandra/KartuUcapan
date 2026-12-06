{
  ("use strict");
  const { OCCASIONS, artSVG, mix, lum } = window.Kartu;

  const FONTS = [
    {
      id: "elegan",
      name: "Elegan",
      css: '"Cormorant Garamond", Georgia, serif',
      title: '700 {s}px "Cormorant Garamond", Georgia, serif',
      body: 'italic 500 {s}px "Cormorant Garamond", Georgia, serif',
      bodyK: 1.14,
      titleK: 1.08,
    },
    {
      id: "ceria",
      name: "Ceria",
      css: 'Fredoka, "Trebuchet MS", sans-serif',
      title: '600 {s}px Fredoka, "Trebuchet MS", sans-serif',
      body: '400 {s}px Fredoka, "Trebuchet MS", sans-serif',
      bodyK: 1,
      titleK: 0.96,
    },
    {
      id: "tangan",
      name: "Tulisan tangan",
      css: 'Caveat, "Segoe Print", cursive',
      title: '700 {s}px Caveat, "Segoe Print", cursive',
      body: '500 {s}px Caveat, "Segoe Print", cursive',
      bodyK: 1.32,
      titleK: 1.2,
    },
  ];
  const W = 1080,
    H = 1350,
    MAX_MSG = 280,
    STORE = "kartu-draft-v1";
  const $ = (id) => document.getElementById(id);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const occIndex = (id) =>
    Math.max(
      0,
      OCCASIONS.findIndex((o) => o.id === id),
    );
  const occOf = (s) => OCCASIONS[occIndex(s.o)];
  const palOf = (s) => occOf(s).palettes[s.p] || occOf(s).palettes[0];
  const font = (tpl, size) => tpl.replace("{s}", Math.round(size));

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function formatDate(str, short) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str || "");
    if (!m) return "";
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    return d.toLocaleDateString(
      "id-ID",
      short
        ? { day: "numeric", month: "short", year: "numeric" }
        : { day: "numeric", month: "long", year: "numeric" },
    );
  }

  function fresh(oi, names) {
    const o = OCCASIONS[oi || 0];
    return {
      o: o.id,
      p: 0,
      f: 0,
      to: names ? names.to : "",
      from: names ? names.from : "",
      title: o.title,
      msg: o.messages[0],
      mi: 0,
      date: "",
      music: true,
      titleEdited: false,
      msgEdited: false,
    };
  }
  function clean(raw) {
    if (!raw || typeof raw !== "object") return null;
    const oi = OCCASIONS.findIndex((o) => o.id === raw.o);
    if (oi < 0) return null;
    const str = (v, n) => (typeof v === "string" ? v : "").slice(0, n);
    const int = (v, max) => (Number.isInteger(v) && v >= 0 && v <= max ? v : 0);
    return {
      ...fresh(oi),
      p: int(raw.p, 2),
      f: int(raw.f, 2),
      to: str(raw.to, 40),
      from: str(raw.from, 40),
      title: str(raw.title, 48),
      msg: str(raw.msg, MAX_MSG),
      mi: int(raw.mi, 9),
      date: /^\d{4}-\d{2}-\d{2}$/.test(raw.date || "") ? raw.date : "",
      music: raw.music !== false && raw.music !== 0,
      titleEdited: !!raw.titleEdited,
      msgEdited: !!raw.msgEdited,
    };
  }

  // ---------- Link berbagi: isi kartu dikodekan di hash ----------
  function encode(s) {
    const bytes = new TextEncoder().encode(
      JSON.stringify({
        o: s.o,
        p: s.p,
        f: s.f,
        t: s.to,
        r: s.from,
        h: s.title,
        m: s.msg,
        d: s.date,
        l: s.music ? 1 : 0,
      }),
    );
    let bin = "";
    bytes.forEach((b) => {
      bin += String.fromCharCode(b);
    });
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function decode(str) {
    try {
      const bin = atob(str.replace(/-/g, "+").replace(/_/g, "/"));
      const o = JSON.parse(
        new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))),
      );
      return clean({
        o: o.o,
        p: o.p,
        f: o.f,
        to: o.t,
        from: o.r,
        title: o.h,
        msg: o.m,
        date: o.d,
        music: o.l,
        titleEdited: true,
        msgEdited: true,
      });
    } catch (e) {
      return null;
    }
  }
  const shareUrl = (s) =>
    location.origin + location.pathname + "#k=" + encode(s);

  // ---------- Menggambar kartu ----------
  const artCache = new Map();
  function artImage(s) {
    const key = s.o + s.p;
    if (!artCache.has(key)) {
      artCache.set(
        key,
        new Promise((res) => {
          const img = new Image();
          img.onload = () => res(img);
          img.onerror = () => res(null);
          img.src =
            "data:image/svg+xml;charset=utf-8," +
            encodeURIComponent(artSVG(s.o, palOf(s)));
        }),
      );
    }
    return artCache.get(key);
  }
  const fontReady = new Map();
  function loadFonts(f) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    if (!fontReady.has(f.id)) {
      fontReady.set(
        f.id,
        Promise.all(
          [
            font(f.title, 80),
            font(f.body, 40),
            '400 30px "Familjen Grotesk"',
          ].map((x) => document.fonts.load(x).catch(() => null)),
        ),
      );
    }
    return fontReady.get(f.id);
  }

  let grain = null;
  function grainPattern(ctx) {
    if (!grain) {
      const c = document.createElement("canvas");
      c.width = c.height = 160;
      const g = c.getContext("2d"),
        img = g.createImageData(160, 160);
      let seed = 42;
      for (let i = 0; i < img.data.length; i += 4) {
        seed = (seed * 16807) % 2147483647;
        const v = seed % 255;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v > 127 ? 255 : 0;
        img.data[i + 3] = seed % 7 === 0 ? 40 : 0;
      }
      g.putImageData(img, 0, 0);
      grain = c;
    }
    return ctx.createPattern(grain, "repeat");
  }

  function wrap(ctx, text, maxW) {
    const lines = [];
    String(text)
      .split(/\n/)
      .forEach((par) => {
        const words = par.trim().split(/\s+/).filter(Boolean);
        if (!words.length) {
          lines.push("");
          return;
        }
        let line = "";
        words.forEach((w) => {
          const test = line ? line + " " + w : w;
          if (ctx.measureText(test).width > maxW && line) {
            lines.push(line);
            line = w;
          } else line = test;
        });
        lines.push(line);
      });
    return lines;
  }

  // Judul dua baris dibuat seimbang supaya tidak ada satu kata menggantung di baris kedua.
  function balance(ctx, text, maxW) {
    if (ctx.measureText(text).width <= maxW) return [text];
    const words = text.split(/\s+/);
    let best = null,
      bestW = Infinity;
    for (let i = 1; i < words.length; i++) {
      const a = words.slice(0, i).join(" "),
        b = words.slice(i).join(" ");
      const w = Math.max(ctx.measureText(a).width, ctx.measureText(b).width);
      if (w <= maxW && w < bestW) {
        bestW = w;
        best = [a, b];
      }
    }
    return best || wrap(ctx, text, maxW);
  }

  function paint(ctx, s, img) {
    const p = palOf(s),
      F = FONTS[s.f] || FONTS[0],
      dark = lum(p.bg) < 0.45;
    ctx.save();
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = p.bg;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = grainPattern(ctx);
    ctx.globalAlpha = dark ? 0.5 : 0.8;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = mix(p.bg, p.ink, 0.22);
    ctx.lineWidth = 3;
    ctx.strokeRect(42, 42, W - 84, H - 84);
    if (img) ctx.drawImage(img, 180, 74, 720, 504);

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const soft = mix(p.ink, p.bg, 0.3),
      maxW = 900;
    const hasFrom = !!s.from.trim();
    const top = 600,
      bottom = H - (hasFrom ? 226 : s.date ? 120 : 80);
    const toSize = 36 * F.bodyK,
      toH = s.to.trim() ? toSize * 1.7 : 0;
    const GAP = 30;

    // Judul sebesar mungkin (maks. dua baris), tapi pesan tidak boleh lebih kecil dari batas nyaman.
    function fitMessage(tLinesN, tLH) {
      const room = bottom - top - toH - tLinesN * tLH - GAP;
      let size = 46 * F.bodyK,
        lines = [],
        lh = 0;
      if (!s.msg.trim()) return { size, lines, lh, ok: true };
      for (; size >= 22 * F.bodyK; size -= 2) {
        ctx.font = font(F.body, size);
        lines = wrap(ctx, s.msg, maxW - 60);
        lh = size * 1.4;
        if (lines.length * lh <= room)
          return { size, lines, lh, ok: size >= 34 * F.bodyK };
      }
      return { size, lines, lh, ok: false };
    }
    let tSize = 96 * F.titleK,
      tLines = [],
      msgFit = null;
    const title = s.title.trim();
    for (; tSize >= 54 * F.titleK; tSize -= 4) {
      if (title) {
        ctx.font = font(F.title, tSize);
        tLines = balance(ctx, title, maxW);
        if (tLines.length > 2) continue;
      }
      msgFit = fitMessage(tLines.length, tSize * 1.04);
      if (msgFit.ok) break;
    }
    if (!msgFit) msgFit = fitMessage(tLines.length, tSize * 1.04);
    const tLH = tSize * 1.04,
      mLines = msgFit.lines,
      mLH = msgFit.lh,
      mSize = msgFit.size;
    const total =
      toH +
      tLines.length * tLH +
      (mLines.length ? GAP + mLines.length * mLH : 0);
    let y = top + Math.max(0, (bottom - top - total) / 2);

    if (toH) {
      ctx.font = font(F.body, toSize);
      ctx.fillStyle = soft;
      ctx.fillText("Untuk " + s.to.trim(), W / 2, y + toSize);
      y += toH;
    }
    ctx.fillStyle = p.ink;
    ctx.font = font(F.title, tSize);
    tLines.forEach((l) => {
      y += tLH;
      ctx.fillText(l, W / 2, y - tLH * 0.18);
    });
    if (mLines.length) {
      y += GAP;
      ctx.font = font(F.body, mSize);
      ctx.fillStyle = mix(p.ink, p.bg, 0.12);
      mLines.forEach((l) => {
        y += mLH;
        ctx.fillText(l, W / 2, y - mLH * 0.28);
      });
    }
    if (hasFrom) {
      ctx.strokeStyle = mix(p.bg, p.ink, 0.25);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 50, H - 204);
      ctx.lineTo(W / 2 + 50, H - 204);
      ctx.stroke();
      ctx.font = font(F.body, 30 * F.bodyK);
      ctx.fillStyle = soft;
      ctx.fillText("from,", W / 2, H - 158);
      ctx.font = font(F.title, 56 * F.titleK);
      ctx.fillStyle = p.ink;
      ctx.fillText(s.from.trim(), W / 2, H - 100);
    }
    if (s.date) {
      ctx.font = '400 26px "Familjen Grotesk", sans-serif';
      ctx.fillStyle = soft;
      ctx.fillText(formatDate(s.date), W / 2, hasFrom ? H - 60 : H - 76);
    }
    ctx.restore();
  }

  // noArt: ilustrasi tidak digambar di canvas karena sudah tampil sebagai SVG bergerak di atasnya.
  async function renderTo(canvas, s, noArt) {
    const [img] = await Promise.all([
      noArt ? null : artImage(s),
      loadFonts(FONTS[s.f] || FONTS[0]),
    ]);
    const ctx = canvas.getContext("2d"),
      k = canvas.width / W;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    paint(ctx, s, img);
  }

  // ---------- Kartu hidup: canvas + ilustrasi SVG + momen interaktif ----------
  // hintHost: tempat tombol ajakan, di luar kartu supaya ilustrasinya tidak tertutup.
  function Face(host, onTap, hintHost) {
    const el = document.createElement("div");
    el.className = "face";
    el.innerHTML =
      '<canvas width="1080" height="1350" role="img"></canvas><div class="art" aria-hidden="true"></div><div class="count" aria-hidden="true"></div>';
    host.appendChild(el);
    const hints = document.createElement("div");
    hints.className = "hints";
    hints.hidden = true;
    hints.innerHTML = '<button type="button" class="hint"></button>';
    hintHost.prepend(hints);
    const canvas = el.querySelector("canvas"),
      art = el.querySelector(".art"),
      count = el.querySelector(".count");
    const hint = hints.querySelector(".hint");
    let artKey = "",
      occ = null,
      timers = [],
      playing = false;
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    const api = {
      el,
      canvas,
      async set(s) {
        occ = occOf(s);
        const key = s.o + s.p;
        if (key !== artKey) {
          artKey = key;
          art.innerHTML = artSVG(s.o, palOf(s));
        }
        el.dataset.o = s.o;
        hint.textContent = occ.hint;
        canvas.setAttribute(
          "aria-label",
          `Kartu ${occ.name}: ${s.title}. ${s.msg}`,
        );
        await renderTo(canvas, s, true);
      },
      arm() {
        timers.splice(0).forEach(clearTimeout);
        playing = false;
        count.textContent = "";
        el.classList.remove("done");
        if (reduceMotion.matches) {
          el.classList.remove("armed");
          hints.hidden = true;
          return;
        }
        el.classList.add("armed");
        hints.hidden = false;
      },
      isArmed: () => el.classList.contains("armed"),
      // Diam di keadaan awal tanpa ajakan (dipakai alur kue ulang tahun sebelum kartunya muncul).
      rest() {
        timers.splice(0).forEach(clearTimeout);
        playing = false;
        count.textContent = "";
        el.classList.remove("armed", "done");
        hints.hidden = true;
      },
      // Langsung ke keadaan akhir, tanpa ajakan.
      settle() {
        el.classList.remove("armed");
        el.classList.add("done");
        hints.hidden = true;
      },
      hint,
      play(onDone) {
        if (playing || !occ) return;
        playing = true;
        const o = occ;
        hints.hidden = true;
        let wait = 0;
        // Selama hitung mundur kartu tetap dalam keadaan awal (langit kosong), baru setelah itu momennya dimulai.
        if (o.countdown && !reduceMotion.matches) {
          ["3", "2", "1"].forEach((n, i) =>
            later(() => {
              count.innerHTML = `<span>${n}</span>`;
            }, i * 750),
          );
          wait = 2250;
        }
        const start = () => {
          count.textContent = "";
          el.classList.remove("armed");
          el.classList.add("done");
        };
        if (wait) later(start, wait);
        else start();
        later(
          () => {
            playing = false;
            if (onDone) onDone(o);
          },
          wait + (reduceMotion.matches ? 0 : o.ms),
        );
      },
    };
    const tap = (e) => {
      e.stopPropagation();
      if (el.classList.contains("armed")) onTap(api);
    };
    art.addEventListener("click", tap);
    hint.addEventListener("click", tap);
    return api;
  }

  // ---------- Partikel ----------
  function FX(canvas) {
    const ctx = canvas.getContext("2d");
    let parts = [],
      spawns = [],
      raf = 0,
      last = 0,
      w = 0,
      h = 0;
    function size() {
      const r = canvas.getBoundingClientRect(),
        dpr = Math.min(2, devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const rnd = (a, b) => a + Math.random() * (b - a);
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    function make(kind, p) {
      const cols = [p.a, p.b, p.c],
        k = Math.max(0.7, Math.min(1.4, w / 700));
      switch (kind) {
        case "confetti":
          return {
            x: rnd(0, w),
            y: rnd(-40, -10),
            vx: rnd(-40, 40),
            vy: rnd(120, 260),
            rot: rnd(0, 6),
            vr: rnd(-6, 6),
            s: rnd(6, 11) * k,
            c: pick(cols.concat("#ffffff")),
            life: 5,
          };
        case "snow":
          return {
            x: rnd(0, w),
            y: rnd(-30, -5),
            vx: rnd(-15, 15),
            vy: rnd(40, 90),
            s: rnd(2, 5.5) * k,
            c: "#ffffff",
            life: 9,
            sway: rnd(0, 6),
          };
        case "stars":
          return {
            x: rnd(0, w),
            y: rnd(0, h * 0.8),
            vx: 0,
            vy: 0,
            s: rnd(5, 13) * k,
            c: pick([p.a, "#ffffff"]),
            life: rnd(1.2, 2.4),
            twinkle: true,
          };
        case "lanterns":
          return {
            x: rnd(0, w),
            y: h + 30,
            vx: rnd(-10, 10),
            vy: rnd(-70, -40),
            s: rnd(10, 18) * k,
            c: pick([p.a, "#e33a2f", "#f6c445"]),
            life: 12,
            sway: rnd(0, 6),
          };
        case "caps":
          return {
            x: rnd(w * 0.2, w * 0.8),
            y: h + 20,
            vx: rnd(-90, 90),
            vy: rnd(-h * 1.1, -h * 0.75),
            g: h * 0.9,
            rot: rnd(0, 6),
            vr: rnd(-4, 4),
            s: rnd(12, 20) * k,
            c: pick([mix(p.ink, "#000000", 0.2), p.b]),
            tassel: p.a,
            life: 4,
          };
        case "petals":
          return {
            x: rnd(0, w),
            y: rnd(-30, -5),
            vx: rnd(-30, 30),
            vy: rnd(50, 110),
            rot: rnd(0, 6),
            vr: rnd(-2, 2),
            s: rnd(6, 11) * k,
            c: pick([p.a, mix(p.a, "#ffffff", 0.5), "#ffffff"]),
            life: 9,
            sway: rnd(0, 6),
          };
        case "hearts":
          return {
            x: rnd(0, w),
            y: h + 20,
            vx: rnd(-12, 12),
            vy: rnd(-110, -60),
            s: rnd(8, 15) * k,
            c: pick([p.a, p.c]),
            life: 7,
            sway: rnd(0, 6),
          };
        case "cannons": {
          const left = Math.random() < 0.5;
          return {
            kind: "confetti",
            x: left ? -10 : w + 10,
            y: h + 10,
            vx: (left ? 1 : -1) * rnd(0.15, 0.85) * w,
            vy: -rnd(1.3, 2) * h,
            g: h * 0.55,
            drag: 1.8,
            rot: rnd(0, 6),
            vr: rnd(-9, 9),
            s: rnd(6, 11) * k,
            c: pick(cols.concat("#ffffff", "#ffffff")),
            life: rnd(4.5, 6.5),
          };
        }
        case "balloons":
          return {
            x: rnd(w * 0.04, w * 0.96),
            y: h + 50,
            vx: rnd(-8, 8),
            vy: -rnd(80, 140) * k,
            s: rnd(20, 30) * k,
            c: pick([p.a, p.b, p.c, mix(p.a, "#ffffff", 0.4)]),
            life: 16,
            sway: rnd(0, 6),
          };
        default:
          return null;
      }
    }
    function firework(p) {
      const cx = rnd(w * 0.15, w * 0.85),
        cy = rnd(h * 0.12, h * 0.5),
        c = pick([p.a, p.b, p.c]),
        n = 34;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2,
          sp = rnd(110, 190) * Math.max(0.7, w / 700);
        parts.push({
          x: cx,
          y: cy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          g: 90,
          drag: 1.6,
          s: 2.6,
          c,
          life: 1.6,
          age: 0,
          spark: true,
        });
      }
    }
    function tick(t) {
      const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
      last = t;
      ctx.clearRect(0, 0, w, h);
      spawns = spawns.filter((sp) => {
        sp.t -= dt;
        if (sp.t <= 0) {
          sp.fn();
          return false;
        }
        return true;
      });
      parts = parts.filter((q) => {
        q.age += dt;
        if (q.drag) {
          q.vx *= 1 - q.drag * dt;
          q.vy *= 1 - q.drag * dt;
        }
        if (q.g) q.vy += q.g * dt;
        q.x +=
          (q.vx +
            (q.sway !== undefined ? Math.sin(q.age * 2 + q.sway) * 22 : 0)) *
          dt;
        q.y += q.vy * dt;
        if (q.rot !== undefined) q.rot += q.vr * dt;
        const fade = Math.min(1, (q.life - q.age) / 0.6);
        if (fade <= 0 || q.y > h + 60 || q.y < -80) return false;
        ctx.globalAlpha = q.twinkle
          ? Math.sin((q.age / q.life) * Math.PI)
          : fade;
        draw(q);
        return true;
      });
      ctx.globalAlpha = 1;
      if (parts.length || spawns.length) raf = requestAnimationFrame(tick);
      else {
        raf = 0;
        ctx.clearRect(0, 0, w, h);
      }
    }
    function draw(q) {
      ctx.fillStyle = q.c;
      if (q.spark) {
        ctx.beginPath();
        ctx.arc(q.x, q.y, q.s, 0, 7);
        ctx.fill();
        return;
      }
      ctx.save();
      ctx.translate(q.x, q.y);
      if (q.rot !== undefined) ctx.rotate(q.rot);
      const s = q.s;
      switch (q.kind) {
        case "confetti":
          ctx.fillRect(
            -s / 2,
            -s,
            s,
            s * 2 * Math.abs(Math.cos(q.age * 5 + q.vr)),
          );
          break;
        case "snow":
          ctx.beginPath();
          ctx.arc(0, 0, s, 0, 7);
          ctx.fill();
          break;
        case "stars":
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.quadraticCurveTo(0, 0, s, 0);
          ctx.quadraticCurveTo(0, 0, 0, s);
          ctx.quadraticCurveTo(0, 0, -s, 0);
          ctx.quadraticCurveTo(0, 0, 0, -s);
          ctx.fill();
          break;
        case "lanterns":
          ctx.shadowColor = q.c;
          ctx.shadowBlur = s;
          ctx.beginPath();
          ctx.ellipse(0, 0, s, s * 0.85, 0, 0, 7);
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = "#f6c445";
          ctx.fillRect(-s * 0.45, -s * 1.05, s * 0.9, s * 0.25);
          ctx.fillRect(-s * 0.45, s * 0.8, s * 0.9, s * 0.25);
          break;
        case "caps":
          ctx.beginPath();
          ctx.moveTo(-s, 0);
          ctx.lineTo(0, -s * 0.45);
          ctx.lineTo(s, 0);
          ctx.lineTo(0, s * 0.45);
          ctx.closePath();
          ctx.fill();
          ctx.fillRect(-s * 0.5, s * 0.1, s, s * 0.45);
          ctx.strokeStyle = q.tassel;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(s * 0.8, s * 0.25);
          ctx.lineTo(s * 0.8, s * 0.8);
          ctx.stroke();
          break;
        case "petals":
          ctx.beginPath();
          ctx.ellipse(0, 0, s, s * 0.55, 0, 0, 7);
          ctx.fill();
          break;
        case "balloons":
          ctx.strokeStyle = "rgba(255,255,255,.55)";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(0, s);
          ctx.quadraticCurveTo(
            Math.sin(q.age * 3) * s * 0.5,
            s * 2.2,
            0,
            s * 3.4,
          );
          ctx.stroke();
          ctx.beginPath();
          ctx.ellipse(0, 0, s * 0.84, s, 0, 0, 7);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(0, s * 0.92);
          ctx.lineTo(-s * 0.14, s * 1.14);
          ctx.lineTo(s * 0.14, s * 1.14);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "rgba(255,255,255,.38)";
          ctx.beginPath();
          ctx.ellipse(-s * 0.32, -s * 0.38, s * 0.16, s * 0.3, -0.5, 0, 7);
          ctx.fill();
          break;
        case "hearts":
          ctx.beginPath();
          ctx.moveTo(0, s * 0.35);
          ctx.bezierCurveTo(
            -s * 1.2,
            -s * 0.4,
            -s * 0.5,
            -s * 1.1,
            0,
            -s * 0.45,
          );
          ctx.bezierCurveTo(s * 0.5, -s * 1.1, s * 1.2, -s * 0.4, 0, s * 0.35);
          ctx.fill();
          break;
      }
      ctx.restore();
    }
    return {
      burst(kind, p, scale) {
        if (reduceMotion.matches) return;
        size();
        const n = Math.round(
          {
            confetti: 110,
            snow: 120,
            stars: 40,
            lanterns: 22,
            caps: 16,
            petals: 70,
            hearts: 34,
            fireworks: 6,
            cannons: 170,
            balloons: 16,
          }[kind] * (scale || 1),
        );
        const span = kind === "caps" ? 0.6 : kind === "cannons" ? 0.35 : 2.4;
        for (let i = 0; i < n; i++) {
          spawns.push({
            t: Math.random() * span * (kind === "fireworks" ? 1.2 : 1),
            fn: () => {
              if (kind === "fireworks") {
                firework(p);
                return;
              }
              const q = make(kind, p);
              if (q) {
                q.kind = q.kind || kind;
                q.age = 0;
                parts.push(q);
              }
            },
          });
        }
        if (!raf) {
          last = performance.now();
          raf = requestAnimationFrame(tick);
        }
      },
      stop() {
        parts = [];
        spawns = [];
      },
    };
  }

  // ---------- Pembuat kartu ----------
  const els = {
    maker: $("maker"),
    receive: $("receive"),
    stamps: $("stamps"),
    swatches: $("swatches"),
    fonts: $("fonts"),
    to: $("to"),
    from: $("from"),
    title: $("title"),
    msg: $("msg"),
    count: $("count"),
    useDate: $("useDate"),
    date: $("date"),
    wa: $("waLink"),
    toast: $("toast"),
    scene: $("scene"),
    envCard: $("envCard"),
    after: $("after"),
    open: $("open"),
    backEdit: $("backEdit"),
    songPlay: $("songPlay"),
    useMusic: $("useMusic"),
    sound: $("sound"),
  };
  const fx = FX($("fx")),
    rfx = FX($("rfx"));
  const Music = window.Music;

  // Kartu di meja pembuat: ketuk untuk mencoba momennya, lalu kembali siap setelah beberapa detik.
  let rearmTimer = 0;
  const makerFace = Face(
    $("cardWrap"),
    (face) =>
      face.play((o) => {
        fx.burst(o.fx, palOf(state), 0.8);
        clearTimeout(rearmTimer);
        rearmTimer = setTimeout(() => face.arm(), 4500);
      }),
    $("stageHints"),
  );

  const DEFAULT_NAMES = { to: "", from: "Giliant" };
  let state =
    (() => {
      try {
        const saved = clean(JSON.parse(localStorage.getItem(STORE)));
        // draf lama yang masih memakai contoh nama sebelumnya ikut diganti ke nama bawaan yang baru
        if (saved && saved.to === "Rina" && saved.from === "Dimas") Object.assign(saved, DEFAULT_NAMES);
        return saved;
      } catch (e) {
        return null;
      }
    })() || fresh(0, DEFAULT_NAMES);
  let received = null;

  function save() {
    try {
      localStorage.setItem(STORE, JSON.stringify(state));
    } catch (e) {
      /* penyimpanan tidak tersedia */
    }
  }

  const postmark =
    '<svg class="mark" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="50" cy="50" r="28" fill="none" stroke="currentColor" stroke-width="3"/><path d="M38 50l8 8 16-18" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  els.stamps.innerHTML = OCCASIONS.map(
    (o, i) =>
      `<button type="button" class="stamp-btn" role="radio" data-i="${i}" aria-checked="false" aria-label="${o.name}"><span class="stamp-wrap"><span class="stamp" style="background:${o.palettes[0].bg}">${artSVG(o.id, o.palettes[0])}</span>${postmark}</span><span class="stamp-name">${o.name}</span></button>`,
  ).join("");
  els.fonts.innerHTML = FONTS.map(
    (f, i) =>
      `<button type="button" class="font-btn" role="radio" data-i="${i}" aria-checked="false"><b style="font-family:${f.css}">Aa</b><small>${f.name}</small></button>`,
  ).join("");

  function buildSwatches() {
    els.swatches.innerHTML = occOf(state)
      .palettes.map(
        (p, i) =>
          `<button type="button" class="swatch" role="radio" data-i="${i}" aria-checked="${i === state.p}" aria-label="Palet ${i + 1}" style="background:${p.bg}"><i class="f" style="background:${p.field}"></i><span style="left:26px;background:${p.a}"></span><span style="left:42px;background:${p.b}"></span><span style="left:58px;background:${p.c}"></span></button>`,
      )
      .join("");
  }

  function syncForm() {
    els.to.value = state.to;
    els.from.value = state.from;
    els.title.value = state.title;
    els.msg.value = state.msg;
    els.useDate.checked = !!state.date;
    els.date.hidden = !state.date;
    els.date.value = state.date || todayStr();
    [...els.stamps.children].forEach((b, i) =>
      b.setAttribute("aria-checked", String(i === occIndex(state.o))),
    );
    [...els.fonts.children].forEach((b, i) =>
      b.setAttribute("aria-checked", String(i === state.f)),
    );
    els.useMusic.checked = state.music;
    const song = Music.SONGS[state.o];
    $("songTitle").textContent = song.title;
    $("songCredit").textContent = song.credit;
    els.songPlay.setAttribute(
      "aria-pressed",
      String(Music.playingId() === state.o),
    );
    buildSwatches();
    updateCount();
  }
  function updateCount() {
    els.count.textContent = `${state.msg.length} / ${MAX_MSG}`;
    els.count.classList.toggle("near", state.msg.length > MAX_MSG - 30);
  }

  let pending = 0;
  function render() {
    if (pending) return;
    pending = requestAnimationFrame(async () => {
      pending = 0;
      const snap = { ...state };
      document.documentElement.style.setProperty("--field", palOf(snap).field);
      await makerFace.set(snap);
      if (mini.classList.contains("show")) renderTo(miniCanvas, snap);
      else miniDirty = true;
      const url = shareUrl(snap);
      els.wa.href =
        "https://wa.me/?text=" +
        encodeURIComponent(
          `Ada kartu untukmu${snap.to.trim() ? ", " + snap.to.trim() : ""}! Buka di sini: ${url}`,
        );
    });
  }
  function change(patch) {
    Object.assign(state, patch);
    save();
    render();
  }

  function setOccasion(i) {
    const o = OCCASIONS[i];
    if (o.id === state.o) return;
    const patch = { o: o.id, p: 0 };
    if (!state.titleEdited) patch.title = o.title;
    if (!state.msgEdited) {
      patch.msg = o.messages[0];
      patch.mi = 0;
    }
    if (Music.isPlaying()) Music.stop();
    change(patch);
    syncForm();
    clearTimeout(rearmTimer);
    makerFace.arm();
    fx.burst(o.fx, palOf(state), 0.7);
  }

  els.useMusic.addEventListener("change", () =>
    change({ music: els.useMusic.checked }),
  );
  els.songPlay.addEventListener("click", () => {
    if (Music.playingId() === state.o) {
      Music.stop();
      els.songPlay.setAttribute("aria-pressed", "false");
      return;
    }
    const ok = Music.play(state.o, {
      onend: () => els.songPlay.setAttribute("aria-pressed", "false"),
    });
    els.songPlay.setAttribute("aria-pressed", String(ok));
    if (!ok) toast("Browser ini tidak bisa memutar lagu.");
  });

  els.stamps.addEventListener("click", (e) => {
    const b = e.target.closest(".stamp-btn");
    if (b) setOccasion(+b.dataset.i);
  });
  els.swatches.addEventListener("click", (e) => {
    const b = e.target.closest(".swatch");
    if (b) {
      change({ p: +b.dataset.i });
      buildSwatches();
    }
  });
  els.fonts.addEventListener("click", (e) => {
    const b = e.target.closest(".font-btn");
    if (b) {
      change({ f: +b.dataset.i });
      syncForm();
    }
  });
  // Panah kiri/kanan di dalam grup radio
  [els.stamps, els.swatches, els.fonts].forEach((group) =>
    group.addEventListener("keydown", (e) => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key))
        return;
      const items = [...group.children],
        i = items.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      const n =
        items[
          (i +
            (e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1) +
            items.length) %
            items.length
        ];
      n.focus();
      n.click();
    }),
  );
  els.to.addEventListener("input", () => change({ to: els.to.value }));
  els.from.addEventListener("input", () => change({ from: els.from.value }));
  els.title.addEventListener("input", () =>
    change({ title: els.title.value, titleEdited: true }),
  );
  els.msg.addEventListener("input", () => {
    change({ msg: els.msg.value, msgEdited: true });
    updateCount();
  });
  els.useDate.addEventListener("change", () => {
    els.date.hidden = !els.useDate.checked;
    change({ date: els.useDate.checked ? els.date.value || todayStr() : "" });
  });
  els.date.addEventListener("input", () => {
    if (els.useDate.checked && els.date.value) change({ date: els.date.value });
  });
  $("shuffle").addEventListener("click", () => {
    const o = occOf(state),
      mi = (state.mi + 1) % o.messages.length;
    change({ msg: o.messages[mi], mi, msgEdited: false });
    syncForm();
  });
  $("reset").addEventListener("click", () => {
    state = fresh(occIndex(state.o));
    save();
    syncForm();
    render();
    els.to.focus();
    toast("Kartu dikosongkan. Contoh pesan tetap diisi.");
  });
  $("form").addEventListener("submit", (e) => e.preventDefault());

  let toastTimer = 0;
  function toast(text) {
    els.toast.textContent = text;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2800);
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const t = document.createElement("textarea");
      t.value = text;
      t.setAttribute("readonly", "");
      t.style.position = "fixed";
      t.style.opacity = "0";
      document.body.appendChild(t);
      t.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (err) {
        ok = false;
      }
      t.remove();
      return ok;
    }
  }
  $("copyLink").addEventListener("click", async () => {
    const ok = await copy(shareUrl(state));
    toast(
      ok
        ? "Link kartu disalin. Tempel di chat untuk mengirimnya."
        : "Link tidak bisa disalin otomatis. Salin dari address bar setelah membuka pratinjau.",
    );
  });

  function fileName(s) {
    const slug =
      (s.to.trim() || "kartu")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "kartu";
    return `kartu-${s.o}-${slug}.png`;
  }
  async function downloadCard(s) {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    await renderTo(c, s);
    c.toBlob((blob) => {
      if (!blob) {
        toast("Gambar gagal dibuat. Coba lagi.");
        return;
      }
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = fileName(s);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      toast("Gambar kartu diunduh.");
    }, "image/png");
  }
  $("download").addEventListener("click", () => downloadCard({ ...state }));
  $("preview").addEventListener("click", () => openReceive({ ...state }, true));

  // Pratinjau kecil yang ikut saat mengisi di HP
  const mini = document.createElement("button");
  mini.type = "button";
  mini.className = "mini";
  mini.setAttribute("aria-label", "Lihat kartu");
  const miniCanvas = document.createElement("canvas");
  miniCanvas.width = 216;
  miniCanvas.height = 270;
  mini.appendChild(miniCanvas);
  document.body.appendChild(mini);
  mini.addEventListener("click", () =>
    $("stage").scrollIntoView({
      behavior: reduceMotion.matches ? "auto" : "smooth",
    }),
  );
  let miniDirty = true;
  const miniObserver = new IntersectionObserver(
    ([en]) => {
      const show = !en.isIntersecting && !els.maker.hidden;
      mini.classList.toggle("show", show);
      if (show && miniDirty) {
        miniDirty = false;
        renderTo(miniCanvas, { ...state });
      }
    },
    { threshold: 0.15 },
  );
  miniObserver.observe(makerFace.el);

  // ---------- Penerima ----------
  const timers = [];
  function later(fn, ms) {
    timers.push(setTimeout(fn, ms));
  }
  const recvFace = Face(
    els.envCard,
    (face) =>
      face.play((o) => {
        rfx.burst(o.fx, palOf(received), 1.2);
        startMusic();
        showAfter();
      }),
    document.querySelector(".receive-actions"),
  );
  function showAfter() {
    els.after.hidden = false;
  }
  const wantSound = () => !!(received && received.music && Music.supported());
  function startMusic() {
    if (!wantSound()) return;
    if (Music.play(received.o, { loop: true })) {
      els.sound.hidden = false;
      setSound(!Music.isMuted());
    }
  }
  const sfx = (name, i) => {
    if (wantSound()) Music.sfx(name, i);
  };
  function setSound(on) {
    Music.setMuted(!on);
    els.sound.setAttribute("aria-pressed", String(on));
    $("soundLabel").textContent = on ? "Matikan lagu" : "Nyalakan lagu";
  }
  els.sound.addEventListener("click", () =>
    setSound(els.sound.getAttribute("aria-pressed") !== "true"),
  );

  function openReceive(s, fromMaker) {
    received = s;
    timers.splice(0).forEach(clearTimeout);
    rfx.stop();
    Music.stop();
    els.sound.hidden = true;
    const o = occOf(s),
      p = palOf(s);
    document.documentElement.style.setProperty("--field", p.field);
    els.maker.hidden = true;
    els.receive.hidden = false;
    mini.classList.remove("show");
    const cakeFlow = s.o === "ultah";
    els.scene.className = cakeFlow ? "scene cakeflow" : "scene";
    els.after.hidden = true;
    els.open.hidden = cakeFlow;
    party.el.hidden = !cakeFlow;
    if (cakeFlow) setupParty(s);
    els.backEdit.hidden = !fromMaker;
    $("envTo").textContent = s.to.trim() || "Kamu";
    $("sceneNote").textContent = s.from.trim()
      ? `${s.from.trim()} mengirimimu kartu`
      : "Ada kartu untukmu";
    $("envFrom").textContent = s.from.trim() ? "dari " + s.from.trim() : "";
    $("envStamp").innerHTML =
      `<span class="stamp" style="background:${p.bg}">${artSVG(o.id, p)}</span>`;
    $("envPostDate").textContent = formatDate(s.date || todayStr(), true);
    recvFace.set(s);
    if (cakeFlow) recvFace.rest();
    else recvFace.arm();
    document.title = s.to.trim()
      ? `Kartu untuk ${s.to.trim()}`
      : "Ada kartu untukmu";
    window.scrollTo(0, 0);
    (cakeFlow ? party.light : els.open).focus({ preventScroll: true });
  }

  // ---------- Ulang tahun: kue dulu, kartu kemudian ----------
  const party = {
    el: $("party"),
    note: $("partyNote"),
    title: $("partyTitle"),
    cake: $("cake"),
    box: $("cakeBox"),
    light: $("light"),
    blow: $("blow"),
  };
  $("motes").innerHTML = Array.from(
    { length: 16 },
    (_, i) =>
      `<i class="mote" style="left:${(18 + Math.random() * 64).toFixed(1)}%;top:${(22 + Math.random() * 50).toFixed(1)}%;--s:${(2 + Math.random() * 3).toFixed(1)}px;--d:${(-i * 0.45).toFixed(2)}s"></i>`,
  ).join("");
  const P = (cls) => party.el.classList.add(cls);
  function setNote(small, big) {
    party.note.textContent = "";
    if (small) {
      const el = document.createElement("small");
      el.textContent = small;
      party.note.appendChild(el);
    }
    party.note.appendChild(document.createTextNode(big));
  }
  function setupParty(s) {
    const to = s.to.trim(),
      from = s.from.trim();
    party.el.className = "party";
    party.cake.innerHTML = window.Kartu.cakeSVG(palOf(s));
    setNote(
      to ? "Untuk " + to : "",
      from ? `${from} menyiapkan kejutan untukmu` : "Ada kejutan untukmu",
    );
    // judul dipecah per huruf supaya bisa melompat satu per satu, tapi baris tetap patah di antara kata
    const text = to ? `Selamat ulang tahun, ${to}!` : "Selamat ulang tahun!";
    party.title.textContent = "";
    party.title.setAttribute("aria-label", text);
    party.title.style.fontFamily = (FONTS[s.f] || FONTS[0]).css;
    let n = 0;
    text.split(" ").forEach((word, wi) => {
      if (wi) party.title.appendChild(document.createTextNode(" "));
      const w = document.createElement("span");
      w.className = "w";
      w.setAttribute("aria-hidden", "true");
      Array.from(word).forEach((ch) => {
        const c = document.createElement("span");
        c.className = "ch";
        c.style.setProperty("--i", n++);
        c.textContent = ch;
        w.appendChild(c);
      });
      party.title.appendChild(w);
    });
    party.title.hidden = true;
    party.light.hidden = false;
    party.blow.hidden = true;
  }
  function lightCandles() {
    if (party.el.hidden || party.el.classList.contains("on")) return;
    Music.unlock(); // ketukan ini membuka izin audio di browser HP
    party.light.hidden = true;
    const rm = reduceMotion.matches;
    P("on");
    later(
      () => {
        P("lit");
        for (let i = 0; i < 5; i++)
          later(() => sfx("tink", i), rm ? 0 : 200 + i * 350);
        later(startMusic, rm ? 0 : 1500); // lagu dinyanyikan selagi lilin menyala
      },
      rm ? 0 : 900,
    );
    later(
      () => {
        P("ready");
        setNote("", "Pejamkan mata, buat permohonan, lalu tiup lilinnya");
        party.blow.hidden = false;
        party.blow.focus({ preventScroll: true });
      },
      rm ? 0 : 3100,
    );
  }
  function blowCandles() {
    if (
      !party.el.classList.contains("ready") ||
      party.el.classList.contains("blow")
    )
      return;
    const rm = reduceMotion.matches,
      p = palOf(received);
    party.blow.hidden = true;
    P("blow");
    sfx("whoosh");
    Music.stop(1);
    later(() => P("out"), rm ? 0 : 1350);
    later(
      () => {
        P("bright");
        party.title.hidden = false;
        sfx("tada");
        rfx.burst("cannons", p);
        rfx.burst("balloons", p);
      },
      rm ? 0 : 2000,
    );
    later(
      () => {
        P("away");
        els.scene.classList.add("opening", "lifted", "rising", "done");
        recvFace.settle();
      },
      rm ? 0 : 4800,
    );
    later(
      () => {
        party.el.hidden = true;
        startMusic();
        showAfter();
        $("rDownload").focus({ preventScroll: true });
      },
      rm ? 0 : 5900,
    );
  }
  party.light.addEventListener("click", lightCandles);
  party.blow.addEventListener("click", blowCandles);
  party.box.addEventListener("click", blowCandles);
  function openEnvelope() {
    if (
      !received ||
      !party.el.hidden ||
      els.scene.classList.contains("opening")
    )
      return;
    els.open.hidden = true;
    Music.unlock(); // ketukan ini membuka izin audio di browser HP
    // Tanpa animasi: kartu langsung tampil utuh dan lagu langsung diputar.
    const finish = () => {
      if (recvFace.isArmed()) recvFace.hint.focus({ preventScroll: true });
      else {
        startMusic();
        showAfter();
        $("rDownload").focus({ preventScroll: true });
      }
    };
    if (reduceMotion.matches) {
      els.scene.classList.add("opening", "lifted", "rising", "done");
      finish();
      return;
    }
    els.scene.classList.add("opening");
    later(() => els.scene.classList.add("lifted"), 320);
    later(() => els.scene.classList.add("rising"), 600);
    later(() => els.scene.classList.add("done"), 1350);
    later(finish, 2100);
  }
  els.open.addEventListener("click", openEnvelope);
  els.scene.addEventListener("click", openEnvelope);
  $("rDownload").addEventListener("click", () => downloadCard(received));

  function showMaker() {
    timers.splice(0).forEach(clearTimeout);
    rfx.stop();
    Music.stop();
    els.sound.hidden = true;
    party.el.hidden = true;
    makerFace.arm();
    if (location.hash)
      history.replaceState(null, "", location.pathname + location.search);
    els.receive.hidden = true;
    els.maker.hidden = false;
    document.title = "Kartu Ucapan";
    syncForm();
    render();
  }
  $("backEdit").addEventListener("click", showMaker);
  $("makeOwn").addEventListener("click", showMaker);
  $("reply").addEventListener("click", () => {
    const r = received;
    state = fresh(occIndex("terima"), { to: r.from.trim(), from: r.to.trim() });
    save();
    showMaker();
    els.msg.focus();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !els.receive.hidden && !els.backEdit.hidden)
      showMaker();
  });

  function route() {
    const m = /^#k=([A-Za-z0-9_-]+)$/.exec(location.hash);
    const card = m && decode(m[1]);
    if (card) openReceive(card, false);
    else {
      if (m)
        toast(
          "Link kartu ini rusak atau terpotong. Minta pengirim menyalinnya lagi.",
        );
      showMaker();
    }
  }
  window.addEventListener("hashchange", route);
  if (document.fonts && document.fonts.ready)
    document.fonts.ready.then(() => {
      if (els.receive.hidden) render();
    });
  route();
}
