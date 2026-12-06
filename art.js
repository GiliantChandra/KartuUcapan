/* Data acara dan ilustrasi kartu.
   Setiap ilustrasi adalah fungsi (palet) -> string SVG dengan viewBox 0 0 900 630.
   Palet: bg (latar kartu), ink (teks), a/b/c (warna ilustrasi), field (warna meja).
   Bagian yang bergerak diberi class (flame, lantern, burst, ring1, bloom, ...) yang dianimasikan di style.css.
   Gambar statis (unduhan PNG) selalu menampilkan keadaan akhir: lilin menyala, cincin menyatu, bunga mekar. */
(function () {
  'use strict';

  function hex(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(c1, c2, t) {
    const a = hex(c1), b = hex(c2);
    return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }
  function lum(h) { const [r, g, b] = hex(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
  function rng(seed) { let s = seed; return () => (s = s * 16807 % 2147483647) / 2147483647; }
  const d2 = n => n.toFixed(2);

  // Tepi krim yang meleleh di atas lapisan kue
  function drips(x0, x1, y, depth, r) {
    let d = `M${x0} ${y - 30} H${x1} V${y}`;
    for (let x = x1; x > x0; x -= 50) {
      const deep = y + depth * (0.4 + r() * 0.8);
      d += ` C${x - 10} ${y} ${x - 8} ${deep} ${x - 25} ${deep} S${x - 40} ${y} ${x - 50} ${y}`;
    }
    return d + ' Z';
  }

  function star4(x, y, s, fill, cls, delay) {
    return `<path class="${cls || ''}" style="--d:${d2(delay || 0)}s" d="M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z" fill="${fill}"/>`;
  }

  function heart(x, y, s, fill, rot, delay) {
    return `<g class="heart" style="--d:${d2(delay || 0)}s"><path transform="translate(${x} ${y}) rotate(${rot || 0}) scale(${s})" d="M0 6C-4-2-14-2-14 6c0 7 9 12 14 17 5-5 14-10 14-17 0-8-10-8-14 0Z" fill="${fill}"/></g>`;
  }

  const ART = {
    ultah(p) {
      const r = rng(7), cream = mix(p.bg, '#ffffff', 0.75), shade = mix(p.a, p.ink, 0.25), smoke = mix(p.bg, p.ink, 0.35);
      let s = '';
      // untaian bendera
      s += `<path d="M20 34Q450 150 880 34" fill="none" stroke="${mix(p.bg, p.ink, 0.35)}" stroke-width="3"/>`;
      for (let i = 0; i < 11; i++) {
        const t = (i + 0.5) / 11, x = 20 + 860 * t, y = 34 + 116 * 4 * t * (1 - t) * 0.5;
        const col = [p.a, p.b, p.c][i % 3];
        s += `<path class="flag" style="--d:${d2(i * 0.17)}s;transform-origin:${x}px ${y - 2}px" d="M${x - 26} ${y - 2}L${x + 26} ${y - 2}L${x} ${y + 52}Z" fill="${col}"/>`;
      }
      // piring
      s += `<ellipse cx="450" cy="596" rx="300" ry="26" fill="${mix(p.bg, p.ink, 0.18)}"/>`;
      s += `<ellipse cx="450" cy="586" rx="300" ry="24" fill="${mix(p.bg, '#ffffff', 0.55)}"/>`;
      // lapisan bawah
      s += `<rect x="240" y="410" width="420" height="176" rx="20" fill="${p.a}"/>`;
      s += `<rect x="520" y="410" width="140" height="176" rx="20" fill="${shade}" opacity=".45"/>`;
      s += `<path d="${drips(240, 660, 470, 40, r)}" fill="${cream}"/>`;
      for (let i = 0; i < 7; i++) s += `<circle cx="${275 + i * 58}" cy="${540}" r="9" fill="${i % 2 ? p.b : p.c}"/>`;
      // lapisan atas
      s += `<rect x="320" y="286" width="260" height="140" rx="18" fill="${p.b}"/>`;
      s += `<rect x="490" y="286" width="90" height="140" rx="18" fill="${mix(p.b, p.ink, 0.3)}" opacity=".4"/>`;
      s += `<path d="${drips(320, 580, 336, 34, r)}" fill="${cream}"/>`;
      // lilin, api dan asap
      [380, 450, 520].forEach((x, i) => {
        s += `<rect x="${x - 9}" y="${206 - (i === 1 ? 14 : 0)}" width="18" height="${84 + (i === 1 ? 14 : 0)}" rx="4" fill="${p.c}"/>`;
        s += `<path d="M${x - 9} ${226}l18 -10M${x - 9} ${252}l18 -10M${x - 9} ${278}l18 -10" stroke="${cream}" stroke-width="5"/>`;
        const fy = 196 - (i === 1 ? 14 : 0);
        s += `<path class="smoke" style="--d:${d2(i * 0.12)}s" d="M${x} ${fy - 4}c-12 -16 12 -28 0 -44c-12 -16 12 -28 0 -44" stroke="${smoke}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0"/>`;
        s += `<g class="flame" style="--d:${d2(i * 0.13)}s">`;
        s += `<path d="M${x} ${fy - 46}C${x + 18} ${fy - 20} ${x + 14} ${fy} ${x} ${fy}S${x - 18} ${fy - 20} ${x} ${fy - 46}Z" fill="${p.b}"/>`;
        s += `<path d="M${x} ${fy - 26}C${x + 8} ${fy - 12} ${x + 6} ${fy - 2} ${x} ${fy - 2}S${x - 8} ${fy - 12} ${x} ${fy - 26}Z" fill="${cream}"/></g>`;
      });
      // konfeti
      for (let i = 0; i < 26; i++) {
        const x = 40 + r() * 820, y = 170 + r() * 380;
        if (x > 220 && x < 680 && y > 180) continue;
        s += `<rect class="deco" style="--d:${d2(r() * 2)}s" x="${x}" y="${y}" width="${10 + r() * 8}" height="6" rx="2" transform="rotate(${r() * 180} ${x} ${y})" fill="${[p.a, p.b, p.c][i % 3]}"/>`;
      }
      return s;
    },

    lebaran(p) {
      const r = rng(11), dome = mix(p.c, p.ink, lum(p.bg) > 0.5 ? 0.15 : 0);
      let s = '';
      // bulan sabit
      s += `<circle class="moon" cx="650" cy="190" r="118" fill="${p.a}"/>`;
      s += `<circle cx="702" cy="158" r="104" fill="${p.bg}"/>`;
      for (let i = 0; i < 14; i++) {
        const x = 40 + r() * 820, y = 30 + r() * 330;
        if (Math.hypot(x - 650, y - 190) < 150) continue;
        s += star4(x, y, 6 + r() * 10, i % 3 ? p.a : mix(p.a, '#ffffff', 0.5), 'twinkle', r() * 2.4);
      }
      // lentera gantung
      [[150, 150, 1], [262, 96, 0.78], [372, 176, 0.62]].forEach(([x, y, k], i) => {
        const w = 56 * k, h = 96 * k;
        s += `<g class="lantern" style="--d:${d2(-i * 0.9)}s;--o:${d2(i * 0.35)}s;transform-origin:${x}px 0px">`;
        s += `<line x1="${x}" y1="0" x2="${x}" y2="${y - h / 2 - 22 * k}" stroke="${mix(p.bg, p.ink, 0.4)}" stroke-width="3"/>`;
        s += `<circle class="glow" cx="${x}" cy="${y}" r="${70 * k}" fill="${mix(p.a, '#ffffff', 0.4)}" opacity="0"/>`;
        s += `<path d="M${x - w * 0.55} ${y - h / 2}L${x} ${y - h / 2 - 26 * k}L${x + w * 0.55} ${y - h / 2}Z" fill="${p.a}"/>`;
        s += `<path d="M${x - w / 2} ${y - h / 2}H${x + w / 2}L${x + w * 0.62} ${y}L${x + w / 2} ${y + h / 2}H${x - w / 2}L${x - w * 0.62} ${y}Z" fill="${p.a}"/>`;
        s += `<path class="glass" d="M${x - w * 0.3} ${y - h * 0.36}H${x + w * 0.3}L${x + w * 0.38} ${y}L${x + w * 0.3} ${y + h * 0.36}H${x - w * 0.3}L${x - w * 0.38} ${y}Z" fill="${mix(p.a, '#ffffff', 0.6)}"/>`;
        s += `<line x1="${x}" y1="${y - h * 0.36}" x2="${x}" y2="${y + h * 0.36}" stroke="${p.a}" stroke-width="${4 * k}"/>`;
        s += `<path d="M${x - w * 0.35} ${y + h / 2}H${x + w * 0.35}L${x} ${y + h / 2 + 24 * k}Z" fill="${p.a}"/></g>`;
      });
      // masjid
      const m = dome;
      s += `<rect x="250" y="470" width="400" height="160" fill="${m}"/>`;
      s += `<path d="M330 470C330 380 400 360 450 300C500 360 570 380 570 470Z" fill="${m}"/>`;
      s += `<path d="M450 300v-40" stroke="${m}" stroke-width="6"/>`;
      s += `<path d="M446 262a10 10 0 1 0 12 -10a8 8 0 1 1 -12 10Z" fill="${p.a}"/>`;
      [220, 680].forEach(x => {
        s += `<rect x="${x - 16}" y="330" width="32" height="300" fill="${m}"/>`;
        s += `<path d="M${x - 22} 336C${x - 22} 300 ${x} 290 ${x} 270C${x} 290 ${x + 22} 300 ${x + 22} 336Z" fill="${m}"/>`;
        s += `<rect x="${x - 22}" y="400" width="44" height="10" fill="${mix(m, p.ink, 0.25)}"/>`;
      });
      [300, 360, 540, 600].forEach((x, i) => s += `<path class="window" style="--o:${d2(0.9 + i * 0.12)}s" d="M${x - 16} 630V560a16 16 0 0 1 32 0V630Z" fill="${mix(p.a, p.bg, 0.25)}"/>`);
      s += `<path class="window" style="--o:1.4s" d="M420 630V530a30 30 0 0 1 60 0V630Z" fill="${mix(p.a, p.bg, 0.25)}"/>`;
      // ketupat
      [[120, 520, 0], [210, 556, 18], [790, 540, -10]].forEach(([x, y, rot]) => {
        const g = `translate(${x} ${y}) rotate(${45 + rot})`, w = mix(p.b, p.ink, 0.35);
        s += `<path d="M0 -60C30 -90 40 -110 70 -120" transform="translate(${x} ${y}) rotate(${rot})" stroke="${mix(p.c, p.ink, 0.2)}" stroke-width="7" fill="none"/>`;
        s += `<g transform="${g}"><rect x="-38" y="-38" width="76" height="76" rx="6" fill="${p.b}"/>` +
          [-19, 0, 19].map(v => `<path d="M${v} -38V38M-38 ${v}H38" stroke="${w}" stroke-width="3"/>`).join('') + '</g>';
      });
      return s;
    },

    natal(p) {
      const r = rng(5), snow = mix(p.bg, '#ffffff', lum(p.bg) > 0.6 ? 0.9 : 0.85), tree = p.b, treeD = mix(p.b, p.ink, lum(p.bg) > 0.5 ? 0.3 : 0.0);
      let s = '';
      for (let i = 0; i < 40; i++) s += `<circle class="snowdot" style="--d:${d2(-r() * 6)}s" cx="${r() * 900}" cy="${r() * 480}" r="${2 + r() * 5}" fill="${snow}" opacity="${0.5 + r() * 0.5}"/>`;
      s += `<path d="M0 560Q220 500 460 548T900 520V630H0Z" fill="${mix(snow, p.bg, 0.3)}"/>`;
      // pohon
      [[300, 420, 230], [230, 330, 180], [160, 250, 130]].forEach(([top, bot, half], i) => {
        const y0 = top - 120, yb = bot + 160 - i * 10;
        s += `<path d="M450 ${y0}L${450 + half} ${yb}Q450 ${yb + 30} ${450 - half} ${yb}Z" fill="${tree}"/>`;
        s += `<path d="M450 ${y0}L${450 + half} ${yb}Q520 ${yb + 22} 450 ${yb + 22}Z" fill="${treeD}" opacity=".35"/>`;
      });
      s += `<rect x="428" y="586" width="44" height="34" fill="${mix(p.c, p.ink, 0.5)}"/>`;
      // untaian lampu
      s += `<path class="garland" d="M360 300Q450 330 545 290M330 440Q450 470 600 420" stroke="${p.c}" stroke-width="6" fill="none" stroke-dasharray="2 14" stroke-linecap="round"/>`;
      // hiasan bola
      [[400, 240, p.a], [500, 300, p.c], [380, 360, p.c], [520, 410, p.a], [430, 470, p.a], [580, 500, p.c], [320, 500, p.a], [470, 160, p.a]].forEach(([x, y, c], i) => {
        s += `<g class="bauble" style="--o:${d2(0.15 + i * 0.1)}s"><circle cx="${x}" cy="${y}" r="15" fill="${c}"/><circle cx="${x - 5}" cy="${y - 5}" r="4" fill="#ffffff" opacity=".7"/></g>`;
      });
      // bintang
      const st = [];
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 18 : 42; st.push(`${d2(450 + rr * Math.cos(a))},${d2(44 + rr * Math.sin(a))}`); }
      s += `<circle class="starglow" cx="450" cy="44" r="60" fill="${mix(p.c, '#ffffff', 0.5)}" opacity="0"/>`;
      s += `<polygon class="star" points="${st.join(' ')}" fill="${p.c}"/>`;
      // kado
      [[200, 540, 90, 70, p.a, p.c], [292, 560, 64, 50, p.c, p.a], [620, 530, 100, 84, p.c, p.a], [720, 556, 70, 58, p.a, p.c]].forEach(([x, y, w, h, f, rb]) => {
        s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${f}"/>`;
        s += `<rect x="${x + w / 2 - 6}" y="${y}" width="12" height="${h}" fill="${rb}"/><rect x="${x}" y="${y + h * 0.35}" width="${w}" height="10" fill="${rb}"/>`;
        s += `<path d="M${x + w / 2} ${y}c-18 -22 -34 -4 0 0c18 -22 34 -4 0 0" stroke="${rb}" stroke-width="6" fill="none"/>`;
      });
      return s;
    },

    tahunbaru(p) {
      const r = rng(3), far = mix(p.bg, p.ink, lum(p.bg) > 0.5 ? 0.25 : 0.12), near = mix(p.bg, p.ink, lum(p.bg) > 0.5 ? 0.55 : 0.22);
      let s = '';
      function burst(cx, cy, R, col, n, delay) {
        let o = `<g class="burst" style="--d:${d2(delay)}s;transform-origin:${cx}px ${cy}px">`;
        for (let i = 0; i < n; i++) {
          const a = i / n * Math.PI * 2, x1 = cx + Math.cos(a) * R * 0.3, y1 = cy + Math.sin(a) * R * 0.3, x2 = cx + Math.cos(a) * R, y2 = cy + Math.sin(a) * R;
          o += `<line x1="${d2(x1)}" y1="${d2(y1)}" x2="${d2(x2)}" y2="${d2(y2)}" stroke="${col}" stroke-width="5" stroke-linecap="round"/><circle cx="${d2(cx + Math.cos(a) * (R + 16))}" cy="${d2(cy + Math.sin(a) * (R + 16))}" r="5" fill="${col}"/>`;
        }
        return o + `<circle cx="${cx}" cy="${cy}" r="8" fill="${col}"/></g>`;
      }
      s += burst(240, 170, 110, p.a, 18, 0) + burst(620, 140, 120, p.b, 22, 0.45) + burst(780, 330, 70, p.c, 14, 0.9) + burst(110, 360, 56, p.b, 12, 1.3);
      // gedung belakang
      let x = 0;
      while (x < 900) { const w = 50 + r() * 60, h = 90 + r() * 140; s += `<rect x="${d2(x)}" y="${d2(630 - h - 40)}" width="${d2(w)}" height="${d2(h + 40)}" fill="${far}"/>`; x += w; }
      // gedung depan + jendela
      x = -10;
      while (x < 900) {
        const w = 70 + r() * 70, h = 80 + r() * 110, y = 630 - h;
        s += `<rect x="${d2(x)}" y="${d2(y)}" width="${d2(w)}" height="${d2(h)}" fill="${near}"/>`;
        for (let wy = y + 16; wy < 610; wy += 26) for (let wx = x + 12; wx < x + w - 16; wx += 22) if (r() > 0.55) s += `<rect class="win" style="--d:${d2(-r() * 5)}s" x="${d2(wx)}" y="${d2(wy)}" width="10" height="12" fill="${p.b}" opacity="${d2(0.6 + r() * 0.4)}"/>`;
        x += w + 6;
      }
      s += `<path d="M450 630V380L462 330L474 380V630Z" fill="${near}"/><circle class="beacon" cx="462" cy="324" r="10" fill="${p.a}"/>`;
      return s;
    },

    imlek(p) {
      const r = rng(9), branch = mix(p.ink, p.bg, 0.35);
      let s = '';
      function cloud(x, y, k, col, cls) {
        return `<g class="${cls}"><g transform="translate(${x} ${y}) scale(${k})" fill="${col}"><circle cx="0" cy="0" r="34"/><circle cx="44" cy="-14" r="40"/><circle cx="92" cy="2" r="30"/><rect x="-10" y="0" width="112" height="32" rx="16"/></g></g>`;
      }
      s += cloud(70, 520, 1.3, mix(p.bg, p.b, 0.35), 'cloud') + cloud(640, 560, 1.6, mix(p.bg, p.b, 0.3), 'cloud slow') + cloud(560, 90, 0.9, mix(p.bg, p.b, 0.25), 'cloud');
      // cabang bunga plum
      s += `<path d="M900 40C760 70 700 140 640 230M760 82C740 40 700 30 680 30M700 150C760 170 800 210 820 260" stroke="${branch}" stroke-width="9" fill="none" stroke-linecap="round"/>`;
      [[640, 230], [680, 30], [820, 260], [740, 100], [700, 160], [790, 210], [850, 70]].forEach(([x, y], i) => {
        const k = 0.7 + r() * 0.5;
        s += `<g class="blossom" style="--d:${d2(-i * 0.7)}s"><g transform="translate(${x} ${y}) scale(${d2(k)}) rotate(${i * 23})">` + [0, 72, 144, 216, 288].map(a => `<circle cx="${d2(Math.cos(a * Math.PI / 180) * 13)}" cy="${d2(Math.sin(a * Math.PI / 180) * 13)}" r="11" fill="${p.c}"/>`).join('') + `<circle r="6" fill="${p.b}"/></g></g>`;
      });
      // lampion
      function lantern(x, y, k, i) {
        const rx = 110 * k, ry = 92 * k, rib = mix(p.a, p.ink, 0.35);
        let o = `<g class="lantern" style="--d:${d2(-i * 1.1)}s;--o:${d2(i * 0.3)}s;transform-origin:${x}px 0px">`;
        o += `<line x1="${x}" y1="0" x2="${x}" y2="${y - ry - 18 * k}" stroke="${branch}" stroke-width="3"/>`;
        o += `<ellipse class="glow" cx="${x}" cy="${y}" rx="${rx * 1.35}" ry="${ry * 1.35}" fill="${mix(p.b, '#ffffff', 0.3)}" opacity="0"/>`;
        o += `<rect x="${x - rx * 0.45}" y="${y - ry - 20 * k}" width="${rx * 0.9}" height="${24 * k}" rx="${5 * k}" fill="${p.b}"/>`;
        o += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${p.a}"/>`;
        [0.35, 0.7].forEach(t => { o += `<ellipse cx="${x}" cy="${y}" rx="${rx * t}" ry="${ry}" fill="none" stroke="${rib}" stroke-width="${3 * k}"/>`; });
        o += `<line x1="${x}" y1="${y - ry}" x2="${x}" y2="${y + ry}" stroke="${rib}" stroke-width="${3 * k}"/>`;
        o += `<ellipse cx="${x - rx * 0.45}" cy="${y - ry * 0.35}" rx="${rx * 0.16}" ry="${ry * 0.28}" fill="#ffffff" opacity=".2"/>`;
        o += `<rect x="${x - rx * 0.45}" y="${y + ry - 4 * k}" width="${rx * 0.9}" height="${24 * k}" rx="${5 * k}" fill="${p.b}"/>`;
        o += `<g class="tassel" style="transform-origin:${x}px ${y + ry + 20 * k}px">`;
        for (let j = -3; j <= 3; j++) o += `<line x1="${x + j * 6 * k}" y1="${y + ry + 20 * k}" x2="${x + j * 7 * k}" y2="${y + ry + 90 * k}" stroke="${p.b}" stroke-width="${3 * k}"/>`;
        return o + '</g></g>';
      }
      s += lantern(250, 250, 1, 0) + lantern(470, 360, 0.7, 1);
      // koin emas
      for (let i = 0; i < 4; i++) { const x = 80 + i * 40, y = 470 - i * 12; s += `<g class="coin" style="--o:${d2(0.2 + i * 0.12)}s"><circle cx="${x + 520}" cy="${y + 60}" r="18" fill="${p.b}"/><rect x="${x + 513}" y="${y + 53}" width="14" height="14" fill="${mix(p.b, p.ink, 0.35)}"/></g>`; }
      return s;
    },

    wisuda(p) {
      const light = lum(p.bg) > 0.5, cap = light ? mix(p.ink, p.bg, 0.05) : p.b, capD = mix(cap, '#000000', 0.25), leaf = light ? p.b : mix(p.b, p.bg, 0.1);
      const paper = light ? '#ffffff' : mix(p.bg, '#ffffff', 0.88);
      let s = '';
      // ranting daun salam di kiri-kanan
      function laurel(x, y, flip) {
        let o = `<g transform="translate(${x} ${y}) scale(${flip} 1)"><path d="M0 0C-60 -40 -80 -140 -40 -240" stroke="${leaf}" stroke-width="6" fill="none"/>`;
        for (let i = 0; i < 7; i++) {
          const t = i / 7, px = -60 * Math.sin(t * 2.4) - 4, py = -t * 240;
          o += `<ellipse cx="${d2(px - 18)}" cy="${d2(py)}" rx="22" ry="9" transform="rotate(-30 ${d2(px - 18)} ${d2(py)})" fill="${leaf}"/><ellipse cx="${d2(px + 16)}" cy="${d2(py - 8)}" rx="20" ry="8" transform="rotate(30 ${d2(px + 16)} ${d2(py - 8)})" fill="${leaf}"/>`;
        }
        return o + '</g>';
      }
      s += laurel(160, 560, 1) + laurel(740, 560, -1);
      // topi kecil yang ikut dilempar
      [[130, 90, -20, 0.35], [760, 70, 25, 0.3], [690, 210, -10, 0.22]].forEach(([x, y, rot, k], i) => {
        s += `<g class="minicap" style="--d:${d2(-i * 0.8)}s"><g transform="translate(${x} ${y}) rotate(${rot}) scale(${k})" fill="${mix(p.bg, cap, 0.5)}"><path d="M-170 0L0 -70L170 0L0 70Z"/><rect x="-90" y="20" width="180" height="70" rx="10"/></g></g>`;
      });
      // ijazah
      s += `<g transform="rotate(-12 450 520)"><rect x="250" y="490" width="400" height="66" rx="8" fill="${paper}" stroke="${mix(paper, p.ink, 0.2)}" stroke-width="3"/>`;
      s += `<ellipse cx="650" cy="523" rx="16" ry="33" fill="${mix(paper, p.ink, 0.12)}"/><ellipse cx="250" cy="523" rx="16" ry="33" fill="${mix(paper, p.ink, 0.08)}"/>`;
      s += `<rect x="430" y="490" width="34" height="66" fill="${p.a}"/><path d="M447 556l-26 52 18-6 8 18 8-62Zm0 0l26 52-18-6-8 18" fill="${p.a}"/></g>`;
      // topi toga
      s += `<g class="cap">`;
      s += `<path d="M300 300V380C300 420 600 420 600 380V300Z" fill="${capD}"/>`;
      s += `<path d="M450 140L760 250L450 360L140 250Z" fill="${cap}"/>`;
      s += `<path d="M450 360L760 250V262L450 372L140 262V250Z" fill="${capD}"/>`;
      s += `<circle cx="450" cy="250" r="12" fill="${p.a}"/>`;
      s += `<path d="M450 250C540 260 640 280 690 300" stroke="${p.a}" stroke-width="6" fill="none"/>`;
      s += `<g class="tassel" style="transform-origin:690px 300px"><path d="M690 300V400" stroke="${p.a}" stroke-width="6"/><path d="M676 400h28l8 60h-44Z" fill="${p.a}"/></g>`;
      s += `</g>`;
      return s;
    },

    nikah(p) {
      const r = rng(21), leaf = mix(p.b, p.bg, 0.05), gold = p.c, goldD = mix(gold, p.ink, 0.25);
      let s = '';
      // lengkung bunga
      s += `<path d="M110 630V330A340 300 0 0 1 790 330V630" fill="none" stroke="${mix(p.bg, p.b, 0.35)}" stroke-width="18"/>`;
      for (let i = 0; i <= 26; i++) {
        const a = Math.PI + i / 26 * Math.PI, x = 450 + Math.cos(a) * 340, y = 330 + Math.sin(a) * 300;
        s += `<ellipse cx="${d2(x + (r() - 0.5) * 30)}" cy="${d2(y + (r() - 0.5) * 30)}" rx="22" ry="9" transform="rotate(${d2(r() * 180)} ${d2(x)} ${d2(y)})" fill="${leaf}"/>`;
      }
      function rose(x, y, k, col, i) {
        return `<g class="rose" style="--d:${d2(-i * 0.5)}s"><g transform="translate(${x} ${y}) scale(${k})"><circle r="30" fill="${col}"/><circle r="20" fill="${mix(col, '#ffffff', 0.25)}"/><path d="M-10 0a10 10 0 1 1 10 10" stroke="${mix(col, p.ink, 0.3)}" stroke-width="3" fill="none"/></g></g>`;
      }
      [[140, 300, 1.1], [190, 170, 0.8], [300, 70, 0.9], [600, 70, 0.9], [710, 170, 0.8], [760, 300, 1.1], [120, 450, 0.8], [780, 450, 0.8], [450, 34, 0.7]].forEach(([x, y, k], i) => {
        s += rose(x, y, k, i % 3 === 2 ? mix(p.a, '#ffffff', 0.45) : p.a, i);
      });
      // cincin: ring1 kiri (dengan berlian), ring2 kanan; potongan depan ring1 digambar di atas ring2 supaya terlihat bertaut
      s += `<g class="ring1"><circle cx="400" cy="380" r="100" fill="none" stroke="${goldD}" stroke-width="26"/><circle cx="400" cy="380" r="100" fill="none" stroke="${gold}" stroke-width="18"/></g>`;
      s += `<g class="ring2"><circle cx="520" cy="400" r="92" fill="none" stroke="${goldD}" stroke-width="24"/><circle cx="520" cy="400" r="92" fill="none" stroke="${gold}" stroke-width="16"/></g>`;
      s += `<g class="ring1"><path d="M400 280a100 100 0 0 1 98 80" fill="none" stroke="${gold}" stroke-width="18"/>`;
      s += `<path d="M370 252L386 226H414L430 252L400 290Z" fill="#ffffff" stroke="${mix(gold, p.ink, 0.3)}" stroke-width="3"/><path d="M370 252H430M400 290L386 252L400 226L414 252Z" stroke="${mix(gold, p.ink, 0.3)}" stroke-width="2" fill="none"/>`;
      s += `<path d="M330 330a80 80 0 0 1 40 -30" stroke="#ffffff" stroke-width="5" fill="none" opacity=".7" stroke-linecap="round"/></g>`;
      s += star4(438, 228, 16, '#ffffff', 'spark', 0) + star4(360, 232, 10, '#ffffff', 'spark', 0.4);
      return s;
    },

    terima(p) {
      const r = rng(13), stem = mix(p.b, p.ink, 0.15), wrap = mix(p.bg, p.ink, 0.1), wrapD = mix(p.bg, p.ink, 0.2);
      let s = '';
      for (let i = 0; i < 9; i++) {
        const x = 60 + r() * 780, y = 40 + r() * 500;
        if (x > 230 && x < 680) continue;
        s += heart(d2(x), d2(y), d2(1 + r() * 1.4), i % 2 ? p.a : p.c, d2((r() - 0.5) * 40), r() * 3);
      }
      // tangkai
      [[-120, 120], [-60, 60], [0, 40], [70, 80], [130, 140], [-20, 170], [40, 160]].forEach(([dx, h]) => s += `<path d="M450 470Q${450 + dx * 0.5} ${470 - h} ${450 + dx} ${300 - h * 0.6}" stroke="${stem}" stroke-width="7" fill="none"/>`);
      // daun
      [[350, 330, -40], [560, 320, 40], [420, 260, -10], [500, 280, 20]].forEach(([x, y, a]) => s += `<ellipse cx="${x}" cy="${y}" rx="40" ry="14" transform="rotate(${a} ${x} ${y})" fill="${p.b}"/>`);
      // tulip
      [[330, 228], [450, 118], [580, 200]].forEach(([x, y], i) => {
        s += `<g class="bloom" style="--o:${d2(0.1 + i * 0.18)}s;transform-origin:${x}px ${y + 36}px">`;
        s += `<path d="M${x - 32} ${y - 30}L${x - 16} ${y - 6}L${x} ${y - 36}L${x + 16} ${y - 6}L${x + 32} ${y - 30}C${x + 36} ${y + 20} ${x + 20} ${y + 36} ${x} ${y + 36}S${x - 36} ${y + 20} ${x - 32} ${y - 30}Z" fill="${p.a}"/>`;
        s += `<path d="M${x} ${y - 36}L${x + 16} ${y - 6}L${x + 32} ${y - 30}C${x + 36} ${y + 20} ${x + 20} ${y + 36} ${x} ${y + 36}Z" fill="${mix(p.a, p.ink, 0.2)}" opacity=".5"/></g>`;
      });
      // bunga bulat
      [[390, 180, 1], [520, 150, 1.1], [270, 300, 0.85], [640, 290, 0.9], [460, 230, 0.8]].forEach(([x, y, k], i) => {
        s += `<g class="bloom" style="--o:${d2(0.25 + i * 0.16)}s;transform-origin:${x}px ${y}px"><g transform="translate(${x} ${y}) scale(${k})">` + [0, 60, 120, 180, 240, 300].map(a => { const cx = d2(Math.cos(a * Math.PI / 180) * 24), cy = d2(Math.sin(a * Math.PI / 180) * 24); return `<ellipse cx="${cx}" cy="${cy}" rx="18" ry="14" transform="rotate(${a} ${cx} ${cy})" fill="${p.c}"/>`; }).join('') + `<circle r="14" fill="${mix(p.b, '#ffd34d', 0.6)}"/></g></g>`;
      });
      // kertas pembungkus
      s += `<path d="M250 330L450 620L650 330L560 360L450 330L340 360Z" fill="${wrap}"/>`;
      s += `<path d="M450 330L450 620L650 330L560 360Z" fill="${wrapD}"/>`;
      // pita
      s += `<path d="M450 470c-60 -50 -110 -10 -70 20c20 14 50 0 70 -20c60 -50 110 -10 70 20c-20 14 -50 0 -70 -20Z" fill="${p.a}"/>`;
      s += `<path d="M450 470l-40 90 20 -6 10 20Zm0 0l40 90 -20 -6 -10 20Z" fill="${mix(p.a, p.ink, 0.15)}"/><circle cx="450" cy="470" r="14" fill="${mix(p.a, p.ink, 0.25)}"/>`;
      return s;
    }
  };

  /* Kue besar untuk adegan ulang tahun di halaman penerima: tiga tingkat di atas piring berkaki, lima lilin.
     Dua lapis SVG dengan viewBox sama: badan kue (diredupkan saat lampu mati) dan api lilin (selalu terang). */
  const CANDLES = [{ x: 228, y: 236, h: 74 }, { x: 264, y: 250, h: 64 }, { x: 300, y: 240, h: 86 }, { x: 336, y: 250, h: 64 }, { x: 372, y: 236, h: 74 }];

  function cakeSVG(p) {
    const r = rng(11), cx = 300;
    const cream = mix(p.bg, '#ffffff', 0.82), deep = mix(p.a, '#2a0010', 0.35);
    const tiers = [
      { T: 452, B: 586, rx: 212, ry: 30, col: p.a, depth: 46 },
      { T: 336, B: 458, rx: 160, ry: 24, col: p.c, depth: 40 },
      { T: 236, B: 340, rx: 106, ry: 17, col: mix(p.a, '#ffffff', 0.42), depth: 30 }
    ];
    const front = (t, x, base) => base + t.ry * Math.sqrt(Math.max(0, 1 - Math.pow((x - cx) / t.rx, 2)));
    const grad = (id, c) => `<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${mix(c, '#ffffff', 0.2)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, '#000000', 0.24)}"/></linearGradient>`;

    // krim meleleh mengikuti lengkung depan tingkat kue
    function frosting(t) {
      const n = Math.round(t.rx * 2 / 40), w = t.rx * 2 / n;
      let d = `M${cx - t.rx} ${t.T}A${t.rx} ${t.ry} 0 0 1 ${cx + t.rx} ${t.T}`;
      for (let i = 0; i < n; i++) {
        const xa = cx + t.rx - i * w, xb = xa - w, xm = (xa + xb) / 2;
        const dd = t.depth * (r() < 0.3 ? 0.22 : 0.5 + r() * 0.8);
        d += `C${d2(xa - w * 0.12)} ${d2(front(t, xa, t.T) + 3)} ${d2(xa - w * 0.18)} ${d2(front(t, xm, t.T) + dd)} ${d2(xm)} ${d2(front(t, xm, t.T) + dd)}`;
        d += `S${d2(xb + w * 0.12)} ${d2(front(t, xb, t.T) + 3)} ${d2(xb)} ${d2(front(t, xb, t.T))}`;
      }
      return `<path d="${d}Z" fill="${cream}"/>`;
    }
    function body(t, i) {
      return `<path d="M${cx - t.rx} ${t.T}V${t.B}A${t.rx} ${t.ry} 0 0 0 ${cx + t.rx} ${t.B}V${t.T}Z" fill="url(#ckT${i})"/>`;
    }
    const sprinkle = (x, y, col) => `<rect x="${d2(x - 6)}" y="${d2(y - 2)}" width="12" height="4.4" rx="2.2" transform="rotate(${Math.round(r() * 180)} ${d2(x)} ${d2(y)})" fill="${col}"/>`;

    let s = `<svg class="cake-body" viewBox="0 0 600 700" aria-hidden="true"><defs>`;
    tiers.forEach((t, i) => { s += grad('ckT' + i, t.col); });
    s += grad('ckP', '#efedf4') + `</defs>`;
    // piring berkaki
    s += `<ellipse cx="300" cy="684" rx="122" ry="14" fill="#bdb8ca"/>`;
    s += `<path d="M262 684C272 652 286 640 287 610H313C314 640 328 652 338 684Z" fill="url(#ckP)"/>`;
    s += `<ellipse cx="300" cy="608" rx="266" ry="30" fill="#c9c4d6"/><ellipse cx="300" cy="599" rx="266" ry="28" fill="url(#ckP)"/>`;

    tiers.forEach((t, i) => {
      s += body(t, i);
      if (i === 0) {
        // untaian krim berayun dan mutiara di kaki kue
        for (let x = cx - t.rx + 20; x < cx + t.rx - 40; x += 62) {
          const x2 = x + 62, xm = x + 31;
          s += `<path d="M${d2(x)} ${d2(front(t, x, 520))}Q${d2(xm)} ${d2(front(t, xm, 548))} ${d2(x2)} ${d2(front(t, x2, 520))}" fill="none" stroke="${cream}" stroke-width="6" stroke-linecap="round"/>`;
          s += `<circle cx="${d2(x)}" cy="${d2(front(t, x, 520))}" r="7" fill="${p.b}"/>`;
        }
        for (let x = cx - t.rx + 14; x <= cx + t.rx - 14; x += 23) s += `<circle cx="${d2(x)}" cy="${d2(front(t, x, t.B) - 5)}" r="8.5" fill="${cream}"/>`;
      } else if (i === 1) {
        for (let k = 0; k < 34; k++) {
          const x = cx - t.rx + 18 + r() * (t.rx * 2 - 36), y = front(t, x, t.T + 52 + r() * (t.B - t.T - 62));
          s += sprinkle(x, y, [cream, p.b, p.a, '#ffffff'][k % 4]);
        }
        for (let x = cx - t.rx + 12; x <= cx + t.rx - 12; x += 21) s += `<circle cx="${d2(x)}" cy="${d2(front(t, x, t.B) - 4)}" r="7" fill="${cream}"/>`;
      } else {
        for (let row = 0; row < 2; row++) for (let x = cx - t.rx + 24 + row * 18; x < cx + t.rx - 14; x += 36) {
          s += `<circle cx="${d2(x)}" cy="${d2(front(t, x, t.T + 50 + row * 26))}" r="6" fill="${row ? p.c : p.b}"/>`;
        }
      }
      s += frosting(t);
      s += `<ellipse cx="${cx}" cy="${t.T - 2}" rx="${t.rx * 0.9}" ry="${t.ry * 0.62}" fill="#ffffff" opacity=".28"/>`;
      // hiasan di cincin atas yang tidak tertutup tingkat berikutnya
      const up = tiers[i + 1];
      if (up) {
        [10, 30, 150, 170].forEach(deg => {
          const a = deg * Math.PI / 180, x = cx + t.rx * 0.88 * Math.cos(a), y = t.T + t.ry * 0.5 * Math.sin(a);
          if (Math.abs(x - cx) < up.rx + 8) return;
          if (i === 0) s += `<circle cx="${d2(x)}" cy="${d2(y - 6)}" r="13" fill="${cream}"/><circle cx="${d2(x)}" cy="${d2(y - 10)}" r="7.5" fill="#ffffff" opacity=".7"/>`;
          else s += `<path d="M${d2(x)} ${d2(y - 18)}q4 -14 14 -18" stroke="#3d7a3a" stroke-width="3" fill="none"/><circle cx="${d2(x)}" cy="${d2(y - 6)}" r="12" fill="${deep}"/><circle cx="${d2(x - 4)}" cy="${d2(y - 10)}" r="3.5" fill="#ffffff" opacity=".6"/>`;
        });
      } else {
        for (let k = 0; k < 16; k++) {
          const a = r() * Math.PI * 2, rr = 0.25 + r() * 0.6;
          s += sprinkle(cx + Math.cos(a) * t.rx * rr * 0.9, t.T + Math.sin(a) * t.ry * rr * 0.8, [p.b, p.c, '#ffffff', p.a][k % 4]);
        }
      }
    });

    // lilin
    const cols = [p.b, p.c, '#ffffff', p.c, p.b];
    CANDLES.forEach((c, i) => {
      const top = c.y - c.h;
      s += `<rect x="${c.x - 8}" y="${top}" width="16" height="${c.h}" rx="4" fill="${cols[i]}"/>`;
      let st = '';
      for (let y = top + 14; y < c.y; y += 15) st += `M${c.x - 8} ${y}l16 -9`;
      s += `<path d="${st}" stroke="${i === 2 ? p.a : '#ffffff'}" stroke-width="4.5" opacity=".75"/>`;
      s += `<rect x="${c.x - 8}" y="${top}" width="5" height="${c.h}" rx="2.5" fill="#ffffff" opacity=".25"/>`;
      s += `<path d="M${c.x} ${top}v-9" stroke="#3a2a22" stroke-width="2.6" stroke-linecap="round"/>`;
    });
    s += `</svg>`;

    // api, cahaya, percikan saat menyala, dan asap setelah ditiup
    let f = `<svg class="cake-fire" viewBox="0 0 600 700" aria-hidden="true"><defs>`;
    f += `<radialGradient id="ckF" cx=".5" cy=".72" r=".7"><stop offset="0" stop-color="#fffbe6"/><stop offset=".42" stop-color="#ffd66b"/><stop offset="1" stop-color="#ff7a1f"/></radialGradient>`;
    f += `<radialGradient id="ckG"><stop offset="0" stop-color="#ffd27a" stop-opacity=".8"/><stop offset=".35" stop-color="#ffb347" stop-opacity=".32"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient></defs>`;
    CANDLES.forEach((c, i) => {
      const x = c.x, y = c.y - c.h - 3;
      f += `<g class="cand" style="--i:${i}">`;
      f += `<g class="cglow"><circle cx="${x}" cy="${y - 20}" r="78" fill="url(#ckG)"/></g>`;
      f += `<path class="csmoke" d="M${x} ${y - 4}c-11 -14 11 -26 0 -40c-11 -14 11 -26 0 -40c-9 -12 9 -22 0 -34" stroke="#d8d2e4" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
      f += `<g class="cflame"><g class="fl">`;
      f += `<path d="M${x} ${y - 46}C${x + 18} ${y - 19} ${x + 13} ${y} ${x} ${y}S${x - 18} ${y - 19} ${x} ${y - 46}Z" fill="url(#ckF)"/>`;
      f += `<path d="M${x} ${y - 22}C${x + 7} ${y - 9} ${x + 6} ${y - 1} ${x} ${y - 1}S${x - 7} ${y - 9} ${x} ${y - 22}Z" fill="#fffdf2"/>`;
      f += `<ellipse cx="${x}" cy="${y - 3}" rx="5" ry="3.5" fill="#8db6ff" opacity=".55"/></g></g>`;
      f += star4(x, y - 50, 18, '#fff3c4', 'cspark');
      f += `</g>`;
    });
    f += `</svg>`;
    return s + f;
  }

  function nextYear() { const d = new Date(); return d.getMonth() >= 9 ? d.getFullYear() + 1 : d.getFullYear(); }

  /* hint: ajakan di kartu sebelum momen dimainkan. ms: lama momen sampai partikel dan lagu dimulai. */
  const OCCASIONS = [
    { id: 'ultah', name: 'Ulang tahun', title: 'Selamat Ulang Tahun', fx: 'confetti', hint: 'Ketuk kue untuk meniup lilin', ms: 900, palettes: [
      { bg: '#ffe3ec', ink: '#3b1730', a: '#ff4f79', b: '#ffc23d', c: '#2fb3a4', field: '#8a1f4a' },
      { bg: '#e5f1ff', ink: '#10305a', a: '#2e7cf6', b: '#ffcf33', c: '#ff6b6b', field: '#13407f' },
      { bg: '#2a1747', ink: '#fff1d6', a: '#ff8a3d', b: '#ffd23f', c: '#b98cff', field: '#140a26' }],
      messages: [
        'Selamat bertambah usia! Semoga tahun ini penuh tawa, rezeki yang lancar, dan mimpi-mimpi yang satu per satu jadi nyata.',
        'Hari ini milikmu. Makan kue sebanyak yang kamu mau, tertawa sekeras yang kamu bisa. Bahagia selalu, ya!',
        'Terima kasih sudah jadi orang yang menyenangkan untuk dikenal. Semoga sehat, panjang umur, dan makin bersinar.',
        'Satu tahun lagi lebih bijak, lebih keren, dan tetap awet muda. Selamat ulang tahun!'] },
    { id: 'lebaran', name: 'Idul Fitri', title: 'Selamat Hari Raya Idul Fitri', fx: 'stars', hint: 'Ketuk untuk menyalakan lentera', ms: 1600, palettes: [
      { bg: '#0f4d3a', ink: '#f8f1dc', a: '#e7b84a', b: '#d8c48a', c: '#2f8a63', field: '#072a20' },
      { bg: '#eef6ee', ink: '#123d2e', a: '#c99a2e', b: '#7cb342', c: '#1f7a54', field: '#1f6a4a' },
      { bg: '#113f4c', ink: '#fdf4dc', a: '#f2c14e', b: '#9ccf8a', c: '#2a6f7f', field: '#062229' }],
      messages: [
        'Mohon maaf lahir dan batin. Semoga Allah menerima amal ibadah kita dan mempertemukan kita lagi dengan Ramadan berikutnya.',
        'Taqabbalallahu minna wa minkum. Selamat merayakan hari kemenangan bersama keluarga tercinta.',
        'Di hari yang fitri ini, izinkan aku memohon maaf atas segala salah kata dan perbuatan. Minal aidin wal faizin.',
        'Semoga ketupat, opor, dan kebersamaan hari ini jadi pengingat betapa hangatnya keluarga. Selamat Lebaran!'] },
    { id: 'natal', name: 'Natal', title: 'Selamat Natal', fx: 'snow', hint: 'Ketuk untuk menyalakan pohon', ms: 1400, palettes: [
      { bg: '#b4232f', ink: '#fff6ea', a: '#ffffff', b: '#1f6b45', c: '#f2c14e', field: '#5e0c14' },
      { bg: '#eef5f1', ink: '#173f2c', a: '#c8283a', b: '#2a7a52', c: '#e0a93a', field: '#1d5a3d' },
      { bg: '#0f3b2a', ink: '#f4efe2', a: '#d64545', b: '#3f9b6b', c: '#e8b84a', field: '#06211a' }],
      messages: [
        'Semoga damai dan sukacita Natal memenuhi rumah dan hatimu. Tuhan memberkati kamu dan keluarga.',
        'Selamat merayakan kelahiran Sang Juru Selamat. Semoga kasih-Nya menyertai setiap langkahmu di tahun yang akan datang.',
        'Lampu-lampu boleh redup, tapi semoga kehangatan Natal tetap menyala sepanjang tahun. Selamat Natal!',
        'Selamat Natal dan selamat berkumpul bersama orang-orang tersayang. Semoga hadiah terbaikmu tahun ini adalah kebersamaan.'] },
    { id: 'tahunbaru', name: 'Tahun Baru', title: 'Selamat Tahun Baru ' + nextYear(), fx: 'fireworks', hint: 'Ketuk untuk hitung mundur', ms: 300, countdown: true, palettes: [
      { bg: '#14123a', ink: '#ffffff', a: '#ff5fa2', b: '#ffd447', c: '#48d6ff', field: '#07061c' },
      { bg: '#ffeef6', ink: '#2b1440', a: '#ff3d8b', b: '#f2a900', c: '#2ab3a6', field: '#3a1760' },
      { bg: '#0d2c3a', ink: '#f2fbff', a: '#ffb547', b: '#5fe0c8', c: '#ff6f61', field: '#04161e' }],
      messages: [
        'Lembaran baru, semangat baru. Semoga tahun ini membawa kesehatan, rezeki, dan banyak alasan untuk tersenyum.',
        'Terima kasih sudah menemani sepanjang tahun kemarin. Ayo kita buat tahun ini lebih seru lagi!',
        'Semoga resolusimu tahun ini bertahan lebih lama dari kembang apinya. Selamat Tahun Baru!',
        'Tinggalkan yang berat di tahun lalu, bawa yang baik ke tahun ini. Selamat Tahun Baru!'] },
    { id: 'imlek', name: 'Imlek', title: 'Selamat Tahun Baru Imlek', fx: 'lanterns', hint: 'Ketuk untuk menyalakan lampion', ms: 1200, palettes: [
      { bg: '#c4161c', ink: '#fff3d6', a: '#f6c445', b: '#ffe7a8', c: '#ff9a9a', field: '#5e0a0e' },
      { bg: '#fde9df', ink: '#5a0d12', a: '#d01f2e', b: '#e0a12a', c: '#f08a9a', field: '#9a1119' },
      { bg: '#1d1a1a', ink: '#f6d98b', a: '#e33a2f', b: '#f6c445', c: '#f4a3b5', field: '#0b0a0a' }],
      messages: [
        'Gong Xi Fa Cai! Semoga tahun ini membawa kemakmuran, kesehatan, dan kebahagiaan untuk seluruh keluarga.',
        'Xin Nian Kuai Le! Semoga rezeki mengalir deras dan semua usaha diberkati keberuntungan.',
        'Semoga angpau tebal, keluarga rukun, dan hati selalu tenang. Selamat Tahun Baru Imlek!',
        'Wan Shi Ru Yi, semoga semua harapanmu tahun ini terwujud sesuai keinginan.'] },
    { id: 'wisuda', name: 'Wisuda', title: 'Selamat Wisuda', fx: 'caps', hint: 'Ketuk untuk melempar toga', ms: 1000, palettes: [
      { bg: '#10285a', ink: '#ffffff', a: '#f4c542', b: '#5b8def', c: '#ffffff', field: '#071533' },
      { bg: '#f2f4fb', ink: '#1a2246', a: '#a51d36', b: '#5c8a4a', c: '#d9a93f', field: '#5d1020' },
      { bg: '#0e4a44', ink: '#f3fff9', a: '#f2c14e', b: '#63c5a8', c: '#ffffff', field: '#052824' }],
      messages: [
        'Selamat atas kelulusanmu! Semua begadang dan revisi itu akhirnya terbayar. Aku bangga sekali padamu.',
        'Toga hari ini adalah bukti kerja kerasmu. Semoga langkah berikutnya sama hebatnya. Selamat wisuda!',
        'Satu bab selesai, petualangan baru menanti. Semoga ilmumu bermanfaat dan jalanmu dimudahkan.',
        'Dari mahasiswa jadi sarjana. Selamat, kamu sudah membuktikan bahwa kamu bisa!'] },
    { id: 'nikah', name: 'Pernikahan', title: 'Selamat Menempuh Hidup Baru', fx: 'petals', hint: 'Ketuk untuk menyatukan cincin', ms: 1300, palettes: [
      { bg: '#f7ece8', ink: '#4a2b2b', a: '#c9837a', b: '#7f9c7a', c: '#c9a14e', field: '#5f3d38' },
      { bg: '#ffffff', ink: '#1f2b3a', a: '#7d9cc0', b: '#94b08e', c: '#c9a14e', field: '#2b4155' },
      { bg: '#22332b', ink: '#f5efe1', a: '#e8b9a6', b: '#8fb39b', c: '#d8b46a', field: '#101a15' }],
      messages: [
        'Selamat menempuh hidup baru! Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.',
        'Semoga cinta kalian tumbuh makin dalam setiap hari, dan rumah kalian selalu penuh tawa.',
        'Dua hati, satu perjalanan. Selamat berbahagia, semoga langgeng sampai jadi kakek dan nenek.',
        'Selamat atas pernikahan kalian. Semoga Tuhan memberkati setiap langkah yang kalian jalani bersama.'] },
    { id: 'terima', name: 'Terima kasih', title: 'Terima Kasih', fx: 'hearts', hint: 'Ketuk untuk membuka buket', ms: 1500, palettes: [
      { bg: '#fff1c2', ink: '#3a2a10', a: '#f0563a', b: '#4f9a63', c: '#ff9ec0', field: '#9c3418' },
      { bg: '#e6f0ff', ink: '#1b2a4a', a: '#ff6f9f', b: '#3f7f5f', c: '#ffc93c', field: '#22427e' },
      { bg: '#2e1f3a', ink: '#fbefff', a: '#ff8fb3', b: '#7fd1a8', c: '#ffd36b', field: '#150c1c' }],
      messages: [
        'Terima kasih untuk semua bantuan dan kebaikanmu. Hal kecil yang kamu lakukan ternyata berarti besar untukku.',
        'Aku beruntung punya kamu. Terima kasih sudah selalu ada, bahkan di hari-hari yang berat.',
        'Terima kasih atas bimbingan dan kesabarannya. Semoga kebaikanmu kembali berlipat ganda.',
        'Kata terima kasih rasanya belum cukup, tapi semoga kartu kecil ini bisa mewakilinya.'] }
  ];

  function artSVG(id, p, w, h) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 630" width="${w || 900}" height="${h || 630}">${ART[id](p)}</svg>`;
  }

  window.Kartu = { OCCASIONS, artSVG, cakeSVG, mix, lum };
})();
