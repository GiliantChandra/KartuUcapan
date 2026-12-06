/* Lagu kartu: kotak musik yang disintesis langsung di browser dengan Web Audio.
   Tidak ada file audio. Melodi ditulis sebagai teks: "NADA:ketukan", R = jeda, [Akor] = nada bas mulai di titik itu.
   Lagu domain publik: Happy Birthday to You, Jingle Bells (Pierpont, 1857), Auld Lang Syne (melodi rakyat Skotlandia),
   Bridal Chorus (Wagner, 1850). Lagu Lebaran, Imlek, wisuda dan terima kasih adalah melodi asli untuk situs ini. */
(function () {
  'use strict';

  const SONGS = {
    ultah: { title: 'Selamat Ulang Tahun', credit: 'Melodi Happy Birthday to You, domain publik', bpm: 108, shift: 12,
      notes: 'G4:.75 G4:.25 | [C]A4:1 G4:1 C5:1 | [G]B4:2 G4:.75 G4:.25 | A4:1 G4:1 D5:1 | [C]C5:2 G4:.75 G4:.25 | G5:1 E5:1 C5:1 | [F]B4:1 A4:1 F5:.75 F5:.25 | [C]E5:1 C5:1 [G]D5:1 | [C]C5:3' },
    lebaran: { title: 'Hari yang Fitri', credit: 'Melodi asli Kartu Ucapan', bpm: 88, shift: 0,
      notes: '[F]A4:1 C5:1 D5:1 C5:1 | [Bb]D5:1.5 C5:.5 Bb4:1 A4:1 | [C]G4:1 A4:1 Bb4:1 G4:1 | [F]A4:3 R:1 | [Dm]D5:1 F5:1 E5:1 D5:1 | [Bb]C5:1.5 Bb4:.5 A4:1 G4:1 | [C]A4:1 G4:1 E4:1 G4:1 | [F]F4:3 R:1' },
    natal: { title: 'Jingle Bells', credit: 'James Lord Pierpont, 1857, domain publik', bpm: 150, shift: 0,
      notes: '[C]E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5:.5 | E5:4 | [F]F5:1 F5:1 F5:1.5 F5:.5 | [C]F5:1 E5:1 E5:1 E5:.5 E5:.5 | [D]E5:1 D5:1 D5:1 E5:1 | [G]D5:2 G5:2 | [C]E5:1 E5:1 E5:2 | E5:1 E5:1 E5:2 | E5:1 G5:1 C5:1.5 D5:.5 | E5:4 | [F]F5:1 F5:1 F5:1 F5:1 | [C]F5:1 E5:1 E5:1 E5:.5 E5:.5 | [G]G5:1 G5:1 F5:1 D5:1 | [C]C5:4' },
    tahunbaru: { title: 'Auld Lang Syne', credit: 'Melodi rakyat Skotlandia, domain publik', bpm: 84, shift: 12,
      notes: 'C4:1 | [F]F4:1.5 F4:.5 F4:1 A4:1 | [C]G4:1.5 F4:.5 G4:1 A4:.5 G4:.5 | [F]F4:1.5 F4:.5 A4:1 C5:1 | [Bb]D5:3 D5:1 | [F]C5:1.5 A4:.5 A4:1 F4:1 | [C]G4:1.5 F4:.5 G4:1 A4:.5 G4:.5 | [Dm]F4:1.5 D4:.5 [Bb]D4:1 [C]C4:1 | [F]F4:3 R:1' },
    imlek: { title: 'Lampion Merah', credit: 'Melodi asli Kartu Ucapan', bpm: 116, shift: 0,
      notes: '[C]E5:.5 G5:.5 A5:1 G5:.5 E5:.5 D5:1 | [Am]E5:.5 D5:.5 C5:1 A4:1 C5:1 | [F]D5:.5 E5:.5 G5:1 E5:.5 D5:.5 C5:1 | [G]D5:2 R:1 G4:1 | [C]E5:.5 G5:.5 A5:1 C6:1 A5:1 | [Am]G5:.5 E5:.5 G5:1 A5:2 | [F]G5:.5 E5:.5 D5:1 E5:.5 D5:.5 C5:.5 A4:.5 | [C]C5:3 R:1' },
    wisuda: { title: 'Langkah Berikutnya', credit: 'Melodi asli Kartu Ucapan', bpm: 100, shift: 0,
      notes: '[G]D4:1 G4:1.5 A4:.5 B4:1 | [C]C5:2 B4:1 A4:1 | [G]B4:1.5 A4:.5 G4:1 B4:1 | [D]A4:3 D4:1 | [G]G4:1.5 A4:.5 B4:1 D5:1 | [C]E5:2 D5:1 C5:1 | [D]B4:1 A4:1 G4:1 A4:1 | [G]G4:3 R:1' },
    nikah: { title: 'Bridal Chorus', credit: 'Richard Wagner, 1850, domain publik', bpm: 76, shift: 12,
      notes: 'C4:1 | [F]F4:1.5 F4:.5 F4:3 | C4:1 [C]G4:1.5 E4:.5 [F]F4:3 | C4:1 F4:1.5 [Bb]Bb4:.5 Bb4:1.5 A4:.5 | [C]G4:1.5 F4:.5 E4:1.5 F4:.5 | G4:3 C4:1 | [F]F4:1.5 F4:.5 F4:3 | C4:1 [C]G4:1.5 E4:.5 [F]F4:3 | C4:1 F4:1.5 [Bb]Bb4:.5 A4:1 [C]G4:1 | [F]F4:4' },
    terima: { title: 'Untukmu', credit: 'Melodi asli Kartu Ucapan', bpm: 100, shift: 0,
      notes: '[C]E5:1 G5:1 E5:1 | [F]F5:1.5 E5:.5 D5:1 | [G]D5:1 G5:1 D5:1 | [C]E5:2 C5:1 | [Am]A4:1 C5:1 E5:1 | [F]F5:1.5 E5:.5 D5:1 | [G]D5:1 E5:1 B4:1 | [C]C5:3' }
  };

  const PITCH = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(name) {
    const m = /^([A-G])([#b]?)(\d)$/.exec(name);
    return 12 * (+m[3] + 1) + PITCH[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  }
  function parse(song) {
    const notes = [], chords = [];
    let t = 0;
    song.notes.split(/\s+/).forEach(tok => {
      if (!tok || tok === '|') return;
      let m;
      while ((m = /^\[([A-G][#b]?)(m?)\]/.exec(tok))) {
        let root = midi(m[1] + '3');
        if (root > 52) root -= 12;
        chords.push({ t, root, minor: !!m[2] });
        tok = tok.slice(m[0].length);
      }
      const [n, d] = tok.split(':');
      const dur = parseFloat(d);
      if (n !== 'R') notes.push({ t, m: midi(n) + song.shift, d: dur });
      t += dur;
    });
    return { notes, chords, beats: t };
  }

  let ctx = null, master = null, current = null, muted = false;

  function unlock() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.6;
      // gema pendek supaya terdengar seperti di ruangan
      const delay = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain();
      delay.delayTime.value = 0.23; fb.gain.value = 0.27; wet.gain.value = 0.2;
      master.connect(ctx.destination);
      master.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  // Satu nada kotak musik: nada dasar, harmonik sedikit sumbang, dan denting singkat di atas.
  function bell(out, m, t) {
    const f = hz(m), g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.2, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0006, t + 1.5);
    g.connect(out);
    [[f, 'sine', 1], [f * 2.005, 'sine', 0.28], [f * 4.02, 'triangle', 0.05]].forEach(([fr, type, amp]) => {
      const o = ctx.createOscillator(), a = ctx.createGain();
      o.type = type; o.frequency.value = fr; a.gain.value = amp;
      o.connect(a); a.connect(g);
      o.start(t); o.stop(t + 1.6);
    });
  }
  // Bas lembut: akar dan kuin akor, ditahan sampai akor berikutnya.
  function pad(out, root, minor, t, dur) {
    [root, root + (minor ? 3 : 4) + 12, root + 7].forEach((m, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = hz(m);
      const amp = i === 0 ? 0.075 : 0.03;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(amp, t + 0.06);
      g.gain.setValueAtTime(amp, t + Math.max(0.1, dur - 0.2));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.1);
      o.connect(g); g.connect(out);
      o.start(t); o.stop(t + dur + 0.15);
    });
  }

  function play(id, opts) {
    const song = SONGS[id];
    if (!song || !unlock()) return false;
    stop();
    const loop = !!(opts && opts.loop), spb = 60 / song.bpm, p = parse(song);
    const out = ctx.createGain();
    out.connect(master);
    const run = { id, out, timer: 0, onend: opts && opts.onend };
    current = run;
    let start = ctx.currentTime + 0.08;
    function schedule() {
      if (current !== run) return;
      p.notes.forEach(n => bell(out, n.m, start + n.t * spb));
      p.chords.forEach((c, i) => {
        const end = i + 1 < p.chords.length ? p.chords[i + 1].t : p.beats;
        pad(out, c.root, c.minor, start + c.t * spb, (end - c.t) * spb);
      });
      const len = (p.beats + 2) * spb;
      const next = start + len;
      run.timer = setTimeout(() => {
        if (current !== run) return;
        if (loop) { start = next; schedule(); }
        else { current = null; if (run.onend) run.onend(); }
      }, Math.max(0, (next - ctx.currentTime - 0.3) * 1000));
    }
    schedule();
    return true;
  }

  // fade: lama lagu memelan sebelum berhenti, dalam detik
  function stop(fade) {
    if (!current) return;
    const run = current, f = fade || 0.15;
    current = null;
    clearTimeout(run.timer);
    const now = ctx.currentTime;
    run.out.gain.setValueAtTime(run.out.gain.value, now);
    run.out.gain.linearRampToValueAtTime(0, now + f);
    setTimeout(() => run.out.disconnect(), f * 1000 + 300);
  }

  // Efek suara pendek untuk momen ulang tahun: denting lilin menyala, tiupan, dan "ta-da" saat lampu menyala.
  let noise = null;
  function sfx(name, i) {
    if (muted || !unlock()) return;
    const t = ctx.currentTime + 0.02;
    if (name === 'tink') {
      bell(master, [84, 86, 88, 91, 93][(i || 0) % 5], t);
    } else if (name === 'whoosh') {
      if (!noise) {
        noise = ctx.createBuffer(1, ctx.sampleRate * 1.2, ctx.sampleRate);
        const d = noise.getChannelData(0);
        for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1;
      }
      const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = noise;
      bp.type = 'bandpass'; bp.Q.value = 0.8;
      bp.frequency.setValueAtTime(380, t);
      bp.frequency.exponentialRampToValueAtTime(1500, t + 0.35);
      bp.frequency.exponentialRampToValueAtTime(320, t + 1.1);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.55, t + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      src.connect(bp); bp.connect(g); g.connect(master);
      src.start(t); src.stop(t + 1.2);
    } else if (name === 'tada') {
      [72, 76, 79, 84].forEach((m, k) => bell(master, m, t + k * 0.075));
      [72, 76, 79, 84, 88].forEach(m => bell(master, m, t + 0.42));
      pad(master, 48, false, t + 0.42, 1.6);
    }
  }

  function setMuted(v) {
    muted = !!v;
    if (master) master.gain.setTargetAtTime(muted ? 0 : 0.6, ctx.currentTime, 0.05);
  }

  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else if (current) ctx.resume().catch(() => {});
  });

  window.Music = {
    SONGS, play, stop, sfx, unlock, setMuted,
    isPlaying: () => !!current,
    playingId: () => current && current.id,
    isMuted: () => muted,
    supported: () => !!(window.AudioContext || window.webkitAudioContext)
  };
})();
