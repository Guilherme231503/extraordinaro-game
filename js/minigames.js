/* Extraordinário: minigames (escovar os dentes, comer, lavar louça, pescar, correr, pintar e o Nipendo Suipe).
   EX.mini.play(tipo, opções) devolve uma Promise com a nota de 0 a 1. */
(function (EX) {
  "use strict";
  const W = 240, H = 150;
  const mini = EX.mini = {};
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = Math.random;
  const sfx = n => { if (EX.sfx && EX.sfx[n]) EX.sfx[n](); };

  let root, cv, g, hint, active = null;
  function ensureDom() {
    if (root) return;
    root = document.getElementById("mg");
    cv = root.querySelector("canvas");
    hint = root.querySelector(".mg-hint");
    g = cv.getContext("2d");
    cv.width = W; cv.height = H;
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
    cv.addEventListener("pointerdown", e => { if (!active) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); const p = pos(e); active.ptr = Object.assign(active.ptr, p, { down: true }); active.onDown && active.onDown(p); });
    cv.addEventListener("pointermove", e => { if (!active) return; const p = pos(e); const ptr = active.ptr; ptr.dx = p.x - ptr.x; ptr.dy = p.y - ptr.y; ptr.x = p.x; ptr.y = p.y; ptr.moved = true; active.onMove && active.onMove(p, ptr); });
    const up = e => { if (!active) return; active.ptr.down = false; active.onUp && active.onUp(pos(e)); };
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    root.querySelector(".mg-skip").addEventListener("click", () => { if (active) active.finish(active.skipScore != null ? active.skipScore : 0.3); });
  }
  function fit() {
    const k = Math.max(1, Math.floor(Math.min((innerWidth - 32) / W, (innerHeight - 140) / H)));
    cv.style.width = W * k + "px"; cv.style.height = H * k + "px";
  }
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const circle = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  function setHint(title, text) { hint.innerHTML = ""; const b = document.createElement("strong"); b.textContent = title; const s = document.createElement("span"); s.textContent = text; hint.append(b, s); }

  // outros arquivos podem registrar minigames novos usando estas ferramentas de desenho
  mini.register = (k, fn) => { GAMES[k] = fn; };
  mini.util = { R: (...a) => R(...a), circle: (...a) => circle(...a), hint: (a, b) => setHint(a, b), get g() { return g; }, W, H, sfx: n => sfx(n) };

  mini.play = function (kind, opts) {
    ensureDom(); fit();
    const make = GAMES[kind];
    if (!make) return Promise.resolve(0.5);
    // treino: cada vez que você joga o mesmo minigame, ele fica um pouco mais rápido e exigente
    let plays = {};
    try { plays = JSON.parse(localStorage.getItem("extra.mgplays") || "{}"); } catch (e) {}
    const level = plays[kind] || 0;
    plays[kind] = level + 1;
    try { localStorage.setItem("extra.mgplays", JSON.stringify(plays)); } catch (e) {}
    opts = Object.assign({ level }, opts || {});
    const pace = 1 + Math.min(level, 8) * 0.07;
    return new Promise(res => {
      const st = { t: 0, ptr: { x: W / 2, y: H / 2, down: false, dx: 0, dy: 0 }, keys: {}, done: false, level };
      st.finish = score => {
        if (st.done) return;
        st.done = true; active = null;
        removeEventListener("keydown", kd, true); removeEventListener("keyup", ku, true); removeEventListener("resize", fit);
        root.classList.remove("on");
        res(clamp(score, 0, 1));
      };
      const kd = e => { e.stopPropagation(); if (e.code === "Escape") { st.finish(st.skipScore != null ? st.skipScore : 0.3); return; } if (!st.keys[e.code]) { st.keys[e.code] = true; st.onKey && st.onKey(e.code); } if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) e.preventDefault(); };
      const ku = e => { e.stopPropagation(); st.keys[e.code] = false; };
      addEventListener("keydown", kd, true); addEventListener("keyup", ku, true); addEventListener("resize", fit);
      make(st, opts);
      active = st;
      root.classList.add("on");
      const lv = root.querySelector(".mg-level");
      if (lv) lv.textContent = level ? "Treino nível " + (level + 1) + (level >= 8 ? " (máximo)" : "") : "Primeira vez";
      let last = performance.now();
      const loop = now => {
        if (st.done) return;
        const dt = Math.min(0.05, (now - last) / 1000) * pace; last = now;
        st.t += dt;
        g.imageSmoothingEnabled = false;
        st.update(dt);
        st.ptr.dx = 0; st.ptr.dy = 0;
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    });
  };

  /* ---------- peças de desenho ---------- */
  function face(eyes) {
    const look = EX.core && EX.core.st ? EX.core.heroLook() : null;
    const hc = (look && EX.HAIR_COLORS.find(h => h.id === look.hairColor)) || EX.HAIR_COLORS[0];
    const hi = EX.art.mix(hc.H, "#ffffff", .3);
    R(0, 0, W, H, "#f2c9b0");
    R(0, 0, 26, H, "#e8b89e"); R(214, 0, 26, H, "#e8b89e"); R(26, 0, 8, H, "#edc1a7"); R(206, 0, 8, H, "#edc1a7");
    R(0, 0, W, 12, hc.H);
    for (let x = 0; x < W; x += 10) { const d = 8 + ((x / 10) % 3) * 4; R(x, 10, 8, d, hc.H); R(x + 2, 0, 2, d + 6, hc.h); R(x + 5, 2, 2, 6, hi); }
    R(30, 30, 8, 14, "#e2a890"); R(202, 30, 8, 14, "#e2a890");
    if (eyes) {
      R(62, 26, 26, 3, hc.h); R(152, 26, 26, 3, hc.h);
      R(64, 31, 20, 8, "#ffffff"); R(156, 31, 20, 8, "#ffffff");
      R(70, 32, 8, 7, "#3a2a1e"); R(162, 32, 8, 7, "#3a2a1e"); R(72, 33, 2, 2, "#ffffff"); R(164, 33, 2, 2, "#ffffff");
      R(62, 39, 24, 2, "#d99d8a"); R(154, 39, 24, 2, "#d99d8a"); R(60, 41, 6, 2, "#d99d8a"); R(174, 41, 6, 2, "#d99d8a");
    }
    R(114, 34, 12, 10, "#ebb59c"); R(112, 42, 16, 3, "#d99d8a"); R(115, 43, 3, 2, "#c08070"); R(122, 43, 3, 2, "#c08070");
    g.globalAlpha = .35; circle(48, 52, 11, "#e88a80"); circle(192, 52, 11, "#e88a80"); g.globalAlpha = 1;
  }
  function brushSprite(x, y, paste, angle) {
    g.save(); g.translate(x, y); g.rotate(angle || 0);
    R(0, -3, 46, 6, "#3a7ad0"); R(0, -3, 46, 2, "#5a9af0"); R(-14, -6, 16, 7, "#f4f4f4"); for (let i = -13; i < 2; i += 3) R(i, -9, 2, 4, "#e8e8e8");
    if (paste > 0) { R(-13, -12, 14 * Math.min(1, paste), 4, "#f4f4f4"); R(-13, -12, 14 * Math.min(1, paste), 2, "#7ad0e0"); }
    g.restore();
  }

  const GAMES = {
    /* ---------------- Escovar os dentes ---------------- */
    brush(st) {
      const teeth = [];
      for (let i = 0; i < 8; i++) { teeth.push({ x: 52 + i * 17, y: 62, dirt: rnd() < .75 ? .5 + rnd() * .5 : 0.05 }); teeth.push({ x: 52 + i * 17, y: 84, dirt: rnd() < .75 ? .5 + rnd() * .5 : 0.05 }); }
      let phase = "paste", paste = 0, foam = [], rinse = 0, timer = 22, sel = 0, cupFull = false, spat = false, score = 0;
      const tube = { x: 60, y: 110, held: false };
      st.skipScore = 0.3;
      setHint("Passo 1 de 3: a pasta", "Arraste o tubo de pasta até a cabeça da escova e segure. No teclado: segure Espaço.");
      st.onDown = p => {
        if (phase === "paste" && Math.abs(p.x - tube.x) < 22 && Math.abs(p.y - tube.y) < 14) tube.held = true;
        if (phase === "rinse") {
          if (!cupFull && p.x > 170 && p.y > 70) { cupFull = true; sfx("splash"); setHint("Passo 3 de 3: enxaguar", "Bochecha! Clique ou aperte Espaço 6 vezes."); }
          else if (cupFull && rinse < 6) { rinse++; sfx("pop"); if (rinse >= 6) setHint("Passo 3 de 3: enxaguar", "Agora clique na pia para cuspir."); }
          else if (rinse >= 6 && p.y > 100 && p.x < 140) { spat = true; sfx("splash"); setTimeout(() => st.finish(score), 600); }
        }
      };
      st.onUp = () => { tube.held = false; };
      st.onKey = code => {
        if (phase === "scrub") { if (code === "ArrowRight") sel = Math.min(15, sel + 2); if (code === "ArrowLeft") sel = Math.max(0, sel - 2); if (code === "ArrowUp") sel -= sel % 2; if (code === "ArrowDown") sel += (sel % 2 ? 0 : 1); }
        if (phase === "rinse" && code === "Space") {
          if (!cupFull) { cupFull = true; sfx("splash"); setHint("Passo 3 de 3: enxaguar", "Bochecha! Aperte Espaço 6 vezes."); }
          else if (rinse < 6) { rinse++; sfx("pop"); if (rinse >= 6) setHint("Passo 3 de 3: enxaguar", "Aperte Espaço de novo para cuspir na pia."); }
          else if (!spat) { spat = true; sfx("splash"); setTimeout(() => st.finish(score), 600); }
        }
      };
      st.update = dt => {
        if (phase === "paste") {
          R(0, 0, W, H, "#cfe3ec"); for (let i = 0; i < W; i += 20) R(i, 0, 1, H, "#b6d0dc"); for (let j = 0; j < H; j += 20) R(0, j, W, 1, "#b6d0dc");
          R(0, 120, W, 30, "#f4f4f4"); R(0, 120, W, 3, "#d8dde4");
          brushSprite(150, 104, paste, 0);
          if (tube.held) { tube.x = st.ptr.x; tube.y = st.ptr.y; }
          const over = Math.abs(tube.x - 140) < 16 && Math.abs(tube.y - 92) < 14;
          if ((tube.held && over) || st.keys.Space) { paste += dt * 0.7; if (st.keys.Space) { tube.x += (140 - tube.x) * .2; tube.y += (92 - tube.y) * .2; } if (Math.floor(st.t * 10) % 3 === 0) sfx("blip"); }
          R(tube.x - 20, tube.y - 7, 32, 14, "#f4f4f4"); R(tube.x - 20, tube.y - 7, 32, 4, "#e04848"); R(tube.x + 12, tube.y - 3, 8, 6, "#3a7ad0");
          R(30, 20, 180 * Math.min(1, paste), 6, "#7ad0e0"); g.strokeStyle = "#1f2b4d"; g.strokeRect(30, 20, 180, 6);
          if (paste >= 1) { phase = "scrub"; setHint("Passo 2 de 3: escovar", "Segure o botão e esfregue para os lados em cima de cada dente sujo. No teclado: setas escolhem o dente, Espaço esfrega."); }
        } else if (phase === "scrub") {
          timer -= dt;
          face(true);
          R(40, 50, 160, 56, "#7a2a34"); R(36, 46, 168, 6, "#c0606a"); R(36, 104, 168, 6, "#c0606a");
          teeth.forEach((t, i) => {
            R(t.x, t.y, 15, 15, "#fbfbf4"); R(t.x, t.y + (t.y < 70 ? 12 : 0), 15, 3, "#e8e4d4");
            if (t.dirt > 0.08) { g.globalAlpha = t.dirt; R(t.x + 2, t.y + 3, 11, 9, "#c8b050"); R(t.x + 4, t.y + 5, 5, 4, "#8aa040"); g.globalAlpha = 1; }
            if (i === sel && !st.ptr.down) { g.strokeStyle = "rgba(179,40,58,.6)"; g.strokeRect(t.x - .5, t.y - .5, 16, 16); }
          });
          let tx = st.ptr.x, ty = st.ptr.y, scrubbing = st.ptr.down && Math.abs(st.ptr.dx) + Math.abs(st.ptr.dy) > 0;
          if (st.keys.Space) { const t = teeth[sel]; tx = t.x + 8 + Math.sin(st.t * 30) * 6; ty = t.y + 8; scrubbing = true; }
          if (scrubbing) {
            teeth.forEach(t => { if (tx > t.x - 4 && tx < t.x + 19 && ty > t.y - 4 && ty < t.y + 19) t.dirt = Math.max(0, t.dirt - (Math.abs(st.ptr.dx) * 0.012 + (st.keys.Space ? dt * 1.4 : 0) + Math.abs(st.ptr.dy) * 0.004)); });
            if (rnd() < .5) foam.push({ x: tx + (rnd() - .5) * 16, y: ty + (rnd() - .5) * 12, r: 2 + rnd() * 3, life: 1 });
            if (Math.floor(st.t * 12) % 4 === 0) sfx("brush");
          }
          foam = foam.filter(f => (f.life -= dt * .6) > 0);
          foam.forEach(f => { g.globalAlpha = f.life * .9; circle(f.x, f.y, f.r, "#ffffff"); g.globalAlpha = 1; });
          brushSprite(tx + 12, ty, 1, -0.15);
          const clean = 1 - teeth.reduce((a, t) => a + t.dirt, 0) / teeth.length;
          R(30, 128, 180, 6, "#e8e8e8"); R(30, 128, 180 * clean, 6, "#5aa04a"); g.strokeStyle = "#1f2b4d"; g.strokeRect(30, 128, 180, 6);
          R(214, 126, 20 * (timer / 22), 10, timer < 5 ? "#d0343a" : "#1f2b4d");
          if (clean > 0.97 || timer <= 0) { score = clean; phase = "rinse"; setHint("Passo 3 de 3: enxaguar", "Clique no copo (ou aperte Espaço) para encher a boca de água."); }
        } else {
          face(true);
          const cheeks = cupFull && rinse < 6 ? 6 + Math.sin(st.t * 18) * 3 : 0;
          if (cheeks) { circle(60, 80, 18 + cheeks, "#eab49e"); circle(180, 80, 18 + cheeks, "#eab49e"); }
          R(96, 70, 48, cupFull && !spat ? 14 : 8, "#c0606a");
          if (cupFull && rinse < 6) for (let i = 0; i < 4; i++) circle(104 + i * 10 + Math.sin(st.t * 10 + i) * 2, 76, 2, "#ffffff");
          R(0, 112, W, 38, "#f4f4f4"); R(20, 118, 110, 26, "#cfe6f2"); R(20, 118, 110, 3, "#9aa0aa");
          R(180, 84, 26, 30, cupFull ? "#cfe6f2" : "#9ad0e8"); R(180, 84, 26, 4, "#7ab0d0"); if (!cupFull) R(184, 92, 18, 18, "#4a9ad0");
          if (spat) for (let i = 0; i < 8; i++) circle(50 + i * 8, 126 + Math.sin(st.t * 20 + i) * 3, 3, "#ffffff");
        }
      };
    },

    /* ---------------- Comer ---------------- */
    eat(st, opts) {
      const FOOD = { pancake: ["#e8b060", "#c88838"], pasta: ["#f0d070", "#d04030"], burger: ["#c88838", "#6a3a1a"], soup: ["#e08040", "#f0c070"], cereal: ["#f0c050", "#ffffff"], sushi: ["#f4f4f4", "#e06a5a"], pizza: ["#f0c050", "#d04030"], icecream: ["#f4c4d8", "#8a5030"] };
      const col = FOOD[opts.food] || FOOD.pancake;
      const bites = opts.bites || 4;
      let left = bites, loaded = false, phase = "scoop", chews = 0, lastKey = null, mouthOpen = 0, timer = 0, sp = { x: 120, y: 120 };
      st.skipScore = 0.4;
      const msg = () => setHint(`Comendo: ${opts.label || "refeição"} (${bites - left}/${bites})`, phase === "scoop" ? "Clique no prato para pegar comida e leve a colher até a boca. Teclado: setas movem, Espaço pega." : "Mastigue! Aperte A e D (ou ← e →) alternando. No celular: toque nas metades da tela.");
      msg();
      const chew = side => { if (phase !== "chew" || side === lastKey) return; lastKey = side; chews++; sfx("pop"); if (chews >= 5) { phase = "scoop"; chews = 0; lastKey = null; left--; sfx("select"); if (left <= 0) { setTimeout(() => st.finish(clamp(1.2 - timer / (bites * 6), 0.3, 1)), 400); } msg(); } };
      st.onKey = code => {
        if (code === "KeyA" || code === "ArrowLeft") chew("L");
        if (code === "KeyD" || code === "ArrowRight") chew("R");
        if (code === "Space" && phase === "scoop" && !loaded && Math.abs(sp.x - 120) < 40 && sp.y > 100) { loaded = true; sfx("blip"); }
      };
      st.onDown = p => {
        if (phase === "chew") { chew(p.x < W / 2 ? "L" : "R"); return; }
        if (!loaded && p.y > 100 && Math.abs(p.x - 120) < 50) { loaded = true; sfx("blip"); }
      };
      st.update = dt => {
        timer += dt;
        if (phase === "scoop") {
          if (st.ptr.moved) { sp.x += (st.ptr.x - sp.x) * .35; sp.y += (st.ptr.y - sp.y) * .35; }
          const sp2 = 90 * dt;
          if (st.keys.ArrowLeft) sp.x -= sp2; if (st.keys.ArrowRight) sp.x += sp2; if (st.keys.ArrowUp) sp.y -= sp2; if (st.keys.ArrowDown) sp.y += sp2;
          sp.x = clamp(sp.x, 10, 230); sp.y = clamp(sp.y, 10, 145);
        }
        const near = Math.hypot(sp.x - 120, sp.y - 70) < 40;
        mouthOpen += ((phase === "scoop" && loaded && near ? 1 : 0) - mouthOpen) * .3;
        if (phase === "scoop" && loaded && Math.hypot(sp.x - 120, sp.y - 72) < 16) { loaded = false; phase = "chew"; sfx("pop"); msg(); }
        // cena
        face(true);
        const jaw = phase === "chew" ? Math.abs(Math.sin(timer * 14)) * 5 : mouthOpen * 14;
        R(96, 64, 48, 6 + jaw, "#7a2a34"); R(92, 62, 56, 4, "#c0606a"); R(92, 68 + jaw, 56, 4, "#c0606a");
        if (phase === "chew") { circle(62, 80, 12 + jaw, "#eab49e"); circle(178, 80, 12 + jaw, "#eab49e"); }
        R(0, 104, W, 46, "#a8743e"); R(0, 104, W, 3, "#c08a50");
        g.fillStyle = "#f4f4f4"; g.beginPath(); g.ellipse(120, 128, 56, 18, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#dfe4ea"; g.beginPath(); g.ellipse(120, 128, 42, 12, 0, 0, Math.PI * 2); g.fill();
        for (let i = 0; i < left * 3; i++) { const a = i * 2.1; circle(120 + Math.cos(a) * (10 + i * 2), 127 + Math.sin(a) * 6, 5, i % 2 ? col[0] : col[1]); }
        if (phase === "scoop") {
          R(sp.x - 2, sp.y, 4, 34, "#c8ccd4"); g.fillStyle = "#c8ccd4"; g.beginPath(); g.ellipse(sp.x, sp.y, 8, 5, 0, 0, Math.PI * 2); g.fill();
          if (loaded) { circle(sp.x - 2, sp.y - 2, 4, col[0]); circle(sp.x + 3, sp.y - 1, 3, col[1]); }
        }
        if (phase === "chew") { R(60, 20, 120, 6, "#e8e8e8"); R(60, 20, 120 * chews / 5, 6, "#b3283a"); }
      };
    },

    /* ---------------- Lavar a louça ---------------- */
    dishes(st) {
      let plate = 0, stains = [], timer = 25, total = 3, foam = [];
      const newPlate = () => { stains = Array.from({ length: 7 }, () => ({ x: 80 + rnd() * 80, y: 50 + rnd() * 50, r: 5 + rnd() * 7, d: 1 })); };
      newPlate();
      st.skipScore = 0.3;
      setHint("Lavar a louça", "Segure o botão e esfregue as manchas com a esponja. Teclado: setas movem, Espaço esfrega.");
      const sp = { x: 120, y: 75 };
      st.update = dt => {
        timer -= dt;
        if (st.ptr.moved) { sp.x = st.ptr.x; sp.y = st.ptr.y; }
        const k = 90 * dt; if (st.keys.ArrowLeft) sp.x -= k; if (st.keys.ArrowRight) sp.x += k; if (st.keys.ArrowUp) sp.y -= k; if (st.keys.ArrowDown) sp.y += k;
        const scrub = (st.ptr.down && (Math.abs(st.ptr.dx) + Math.abs(st.ptr.dy)) > 0) || st.keys.Space;
        R(0, 0, W, H, "#9aa4b0"); R(10, 10, 220, 130, "#c8d4e0");
        g.fillStyle = "#f8f8f4"; g.beginPath(); g.ellipse(120, 75, 70, 52, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = "#d8dde4"; g.lineWidth = 3; g.beginPath(); g.ellipse(120, 75, 54, 38, 0, 0, Math.PI * 2); g.stroke();
        stains.forEach(s => {
          if (scrub && Math.hypot(sp.x - s.x, sp.y - s.y) < s.r + 8) { s.d = Math.max(0, s.d - (Math.abs(st.ptr.dx) * .02 + (st.keys.Space ? dt * 1.5 : 0) + .004)); if (rnd() < .4) foam.push({ x: sp.x + (rnd() - .5) * 14, y: sp.y + (rnd() - .5) * 10, l: 1 }); }
          if (s.d > .05) { g.globalAlpha = s.d; circle(s.x, s.y, s.r, "#b07a38"); circle(s.x + 2, s.y - 1, s.r * .5, "#8a5a24"); g.globalAlpha = 1; }
        });
        foam = foam.filter(f => (f.l -= dt) > 0); foam.forEach(f => { g.globalAlpha = f.l; circle(f.x, f.y, 3, "#ffffff"); g.globalAlpha = 1; });
        R(sp.x - 12, sp.y - 8, 24, 16, "#f2d43a"); R(sp.x - 12, sp.y - 8, 24, 5, "#5aa04a");
        if (scrub && Math.floor(st.t * 10) % 3 === 0) sfx("brush");
        R(14, 140, 212 * (timer / 25), 4, timer < 6 ? "#d0343a" : "#1f2b4d");
        if (stains.every(s => s.d <= .05)) { plate++; sfx("select"); if (plate >= total) st.finish(1); else newPlate(); }
        if (timer <= 0) st.finish((plate + (1 - stains.reduce((a, s) => a + s.d, 0) / stains.length)) / total);
      };
    },

    /* ---------------- Pescar ---------------- */
    fish(st) {
      let cast = 0, caught = 0, state = "wait", t0 = 1.5 + rnd() * 2.5, bite = 0, msgT = 0, msg = "";
      st.skipScore = 0;
      setHint("Pescaria no lago", "Quando aparecer o ! em cima da boia, clique ou aperte Espaço rápido! (3 tentativas)");
      const hit = () => {
        if (state === "bite") { caught++; state = "caught"; msg = "Pegou um peixe!"; sfx("coin"); }
        else if (state === "wait") { state = "miss"; msg = "Cedo demais! O peixe fugiu."; sfx("bump"); }
        else return;
        msgT = 1.4;
      };
      st.onDown = hit; st.onKey = c => { if (c === "Space") hit(); };
      st.update = dt => {
        R(0, 0, W, 60, "#9ccbe8"); R(0, 60, W, 90, "#4a8ac8");
        for (let i = 0; i < 12; i++) R((i * 37 + st.t * 12) % W, 70 + (i * 13) % 70, 10, 1, "#7ab0e0");
        R(0, 48, W, 14, "#5f9a48"); R(180, 30, 8, 20, "#6a4428"); circle(184, 26, 12, "#3f8a3f");
        g.strokeStyle = "#2b1d16"; g.lineWidth = 1; g.beginPath(); g.moveTo(20, 20); g.lineTo(120, 92); g.stroke();
        R(0, 14, 30, 4, "#8a5a34");
        const bob = state === "bite" ? Math.sin(st.t * 40) * 3 : Math.sin(st.t * 3) * 1.5;
        circle(120, 92 + bob, 4, "#e04848"); R(116, 92 + bob, 8, 3, "#f4f4f4");
        if (state === "wait") { t0 -= dt; if (t0 <= 0) { state = "bite"; bite = 0.75; sfx("pop"); } }
        if (state === "bite") { bite -= dt; R(117, 70, 6, 12, "#d0343a"); R(117, 84, 6, 4, "#d0343a"); if (bite <= 0) { state = "miss"; msg = "Ele escapou..."; msgT = 1.4; } }
        if (state === "caught") { const fy = 92 - (1.4 - msgT) * 40; R(110, fy, 20, 8, "#e8a040"); R(128, fy + 1, 6, 6, "#c88020"); }
        if (msgT > 0) {
          msgT -= dt;
          g.fillStyle = "rgba(31,43,77,.8)"; g.fillRect(60, 18, 120, 16); g.fillStyle = "#fff"; g.font = "9px 'Pixelify Sans', monospace"; g.textAlign = "center"; g.fillText(msg, 120, 29);
          if (msgT <= 0) { cast++; if (cast >= 3) st.finish(caught / 3); else { state = "wait"; t0 = 1.5 + rnd() * 2.5; } }
        }
        for (let i = 0; i < 3; i++) R(200 + i * 12, 130, 9, 9, i < caught ? "#e8a040" : i < cast ? "#7a8490" : "#c8ccd4");
      };
    },

    /* ---------------- Corrida (Educação Física) ---------------- */
    sprint(st) {
      let me = 0, rivals = [0, 0, 0], speed = [0.9, 1.0, 1.08].map(s => s * (0.92 + rnd() * .16)), last = null, started = false, cd = 2.5, fin = false;
      st.skipScore = 0.3;
      setHint("Educação Física: corrida de 60 metros", "Aperte A e D (ou ← e →) alternando o mais rápido que puder! No celular: toque nas metades da tela.");
      const tap = side => { if (!started || fin || side === last) return; last = side; me += 2.2; if (Math.floor(me) % 6 === 0) sfx("step"); };
      st.onKey = c => { if (c === "KeyA" || c === "ArrowLeft") tap("L"); if (c === "KeyD" || c === "ArrowRight") tap("R"); };
      st.onDown = p => tap(p.x < W / 2 ? "L" : "R");
      st.update = dt => {
        if (!started) { cd -= dt; if (cd <= 0) { started = true; sfx("select"); } }
        else if (!fin) rivals = rivals.map((r, i) => r + speed[i] * 22 * dt);
        R(0, 0, W, 40, "#9ccbe8"); R(0, 40, W, 110, "#c86a4a");
        for (let i = 0; i < 4; i++) { R(0, 48 + i * 24, W, 1, "#f4f4f4"); }
        R(220, 44, 3, 100, "#f4f4f4");
        const lane = (pos, y, colTop) => { const x = 10 + clamp(pos, 0, 100) * 2.05; R(x, y - 12, 8, 8, "#f2c9b0"); R(x, y - 14, 8, 3, "#5a3a24"); R(x - 1, y - 4, 10, 8, colTop); const leg = Math.sin(pos * 1.3) * 3; R(x + 1 + leg, y + 4, 3, 5, "#3d5488"); R(x + 5 - leg, y + 4, 3, 5, "#3d5488"); };
        lane(rivals[0], 66, "#3a7ad0"); lane(me, 90, "#b3283a"); lane(rivals[1], 114, "#5aa04a"); lane(rivals[2], 138, "#e8b422");
        if (!started) { g.fillStyle = "#fff"; g.font = "16px 'Pixelify Sans', monospace"; g.textAlign = "center"; g.fillText(cd > 1.6 ? "3" : cd > .8 ? "2" : "1", 120, 30); }
        if (!fin && (me >= 100 || rivals.some(r => r >= 100))) {
          fin = true;
          const place = 1 + rivals.filter(r => r > me).length;
          setTimeout(() => st.finish([1, .8, .55, .35][place - 1]), 900);
          setHint("Chegada!", place === 1 ? "Você chegou em primeiro!" : `Você chegou em ${place}º lugar.`);
        }
      };
    },

    /* ---------------- Pintura (Arte e desenho com a mãe) ---------------- */
    paint(st, opts) {
      const off = document.createElement("canvas"); off.width = W; off.height = H;
      const og = off.getContext("2d");
      const mask = document.createElement("canvas"); mask.width = W; mask.height = H;
      const mg = mask.getContext("2d");
      const shape = opts.shape || "rocket";
      mg.fillStyle = "#000";
      if (shape === "rocket") { mg.fillRect(105, 40, 30, 70); mg.beginPath(); mg.moveTo(105, 40); mg.lineTo(120, 15); mg.lineTo(135, 40); mg.fill(); mg.fillRect(92, 90, 13, 22); mg.fillRect(135, 90, 13, 22); }
      else { mg.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 22 : 50; mg.lineTo(120 + Math.cos(a) * r, 72 + Math.sin(a) * r); } mg.fill(); }
      const md = mg.getImageData(0, 0, W, H).data;
      const colors = ["#e04848", "#3a7ad0", "#f2d43a", "#5aa04a", "#9a5ac0"];
      let color = colors[0], timer = 18;
      st.skipScore = 0.4;
      setHint(opts.title || "Hora de pintar", "Pinte dentro do desenho segurando o botão. Clique nas cores à esquerda para trocar.");
      const paintAt = (x, y) => { og.fillStyle = color; og.beginPath(); og.arc(x, y, 6, 0, Math.PI * 2); og.fill(); };
      st.onDown = p => { if (p.x < 22) { const i = Math.floor((p.y - 20) / 22); if (colors[i]) { color = colors[i]; sfx("move"); } return; } paintAt(p.x, p.y); };
      st.onMove = (p, ptr) => { if (ptr.down && p.x >= 22) { const steps = Math.ceil(Math.hypot(ptr.dx, ptr.dy) / 3) || 1; for (let i = 0; i <= steps; i++) paintAt(p.x - ptr.dx * i / steps, p.y - ptr.dy * i / steps); } };
      st.update = dt => {
        timer -= dt;
        R(0, 0, W, H, "#fffdf6");
        g.globalAlpha = .18; g.drawImage(mask, 0, 0); g.globalAlpha = 1;
        g.drawImage(off, 0, 0);
        colors.forEach((c, i) => { R(4, 20 + i * 22, 14, 18, c); if (c === color) { g.strokeStyle = "#1f2b4d"; g.lineWidth = 2; g.strokeRect(3, 19 + i * 22, 16, 20); } });
        R(30, 142, 200 * (timer / 18), 4, timer < 4 ? "#d0343a" : "#1f2b4d");
        if (timer <= 0) {
          const pd = og.getImageData(0, 0, W, H).data;
          let inside = 0, total = 0, outside = 0;
          for (let i = 3; i < md.length; i += 16) { const inM = md[i] > 0, painted = pd[i] > 0; if (inM) { total++; if (painted) inside++; } else if (painted) outside++; }
          st.finish(clamp(inside / total - outside / (total * 2), 0, 1));
        }
      };
    },

    /* ---------------- Argolas (parque) ---------------- */
    ringtoss(st) {
      const bottles = [70, 95, 120, 145, 170];
      let phase = "aim", ax = 120, pw = 0, rings = 5, hits = 0, fly = null, msg = "", msgT = 0;
      st.skipScore = 0;
      const hintAim = () => setHint(`Barraca das Argolas (${5 - rings}/5)`, phase === "aim" ? "Clique ou aperte Espaço para travar a mira." : "Agora trave a força: o ponto certo é a faixa verde.");
      hintAim();
      const act = () => {
        if (fly) return;
        if (phase === "aim") { phase = "power"; sfx("move"); }
        else if (phase === "power") {
          const near = bottles.reduce((a, b) => Math.abs(b - ax) < Math.abs(a - ax) ? b : a);
          const good = pw > 0.62 && pw < 0.84 && Math.abs(near - ax) < 7;
          fly = { t: 0, x: ax, endY: 60 + (0.73 - pw) * 120, good, bottle: near };
          sfx("pop");
        }
        hintAim();
      };
      st.onDown = act; st.onKey = c => { if (c === "Space") act(); };
      st.update = dt => {
        if (phase === "aim" && !fly) ax = 120 + Math.sin(st.t * 2.4) * 58;
        if (phase === "power" && !fly) pw = (Math.sin(st.t * 3.2) + 1) / 2;
        R(0, 0, W, H, "#f4f4f4"); for (let x = 0; x < W; x += 24) R(x, 0, 12, 40, "#e04848");
        R(0, 40, W, 6, "#c0303a"); R(30, 74, 180, 8, "#a8743e"); R(30, 82, 180, 4, "#7a5230");
        bottles.forEach(b => { R(b - 4, 54, 8, 20, "#3a9a5a"); R(b - 2, 48, 4, 7, "#3a9a5a"); R(b - 2, 46, 4, 2, "#c8a050"); });
        if (!fly) {
          R(ax - 1, 90, 2, 40, "rgba(179,40,58,.6)");
          R(60, 138, 120, 6, "#e8e8e8"); R(60 + 120 * .62, 138, 120 * .22, 6, "#7ae07a"); R(60 + pw * 120 - 1, 136, 3, 10, "#1f2b4d");
        } else {
          fly.t += dt * 1.6;
          const k = Math.min(1, fly.t), y = 130 + (fly.endY - 130) * k - Math.sin(k * Math.PI) * 30;
          g.strokeStyle = "#f2a43a"; g.lineWidth = 3; g.beginPath(); g.ellipse(fly.x, y, 8, 3, 0, 0, Math.PI * 2); g.stroke();
          if (k >= 1) {
            rings--; if (fly.good) { hits++; msg = "Acertou!"; sfx("coin"); } else { msg = "Errou!"; sfx("bump"); }
            msgT = .9; fly = null; phase = "aim";
            if (rings <= 0) setTimeout(() => st.finish(hits / 5), 700);
            hintAim();
          }
        }
        if (msgT > 0) { msgT -= dt; g.fillStyle = "#1f2b4d"; g.font = "12px 'Pixelify Sans', monospace"; g.textAlign = "center"; g.fillText(msg, 120, 112); }
        for (let i = 0; i < 5; i++) R(190 + i * 9, 120, 6, 6, i < hits ? "#f2a43a" : i < 5 - rings ? "#9aa0aa" : "#e8e8e8");
      };
    },

    /* ---------------- Pescaria de patinhos (parque) ---------------- */
    ducks(st) {
      const ducks = Array.from({ length: 8 }, (_, i) => ({ x: i * 34, star: false, picked: false, flip: 0 }));
      ducks[2 + Math.floor(rnd() * 3)].star = true; ducks[5 + Math.floor(rnd() * 3)].star = true;
      let picks = 3, found = 0, timer = 18;
      st.skipScore = 0;
      setHint("Pescaria de Patinhos", "Clique num patinho (ou aperte Espaço quando um passar pela seta). Ache uma estrela embaixo! 3 chances.");
      const pickDuck = d => {
        if (!d || d.picked || picks <= 0) return;
        d.picked = true; d.flip = 1; picks--;
        if (d.star) { found++; sfx("coin"); } else sfx("bump");
        if (picks <= 0) setTimeout(() => st.finish(found ? 1 : 0.2), 1100);
      };
      st.onDown = p => pickDuck(ducks.find(d => Math.abs(d.x + 10 - p.x) < 12 && Math.abs(p.y - 88) < 16));
      st.onKey = c => { if (c === "Space") pickDuck(ducks.find(d => Math.abs(d.x + 10 - 120) < 12)); };
      st.update = dt => {
        timer -= dt;
        R(0, 0, W, H, "#f2c43a"); for (let x = 0; x < W; x += 24) R(x, 0, 12, 30, "#2f6ad0");
        R(0, 70, W, 40, "#4a9ad8"); for (let i = 0; i < 10; i++) R((i * 31 + st.t * 30) % W, 80 + (i % 3) * 9, 8, 1, "#7ab8e8");
        R(0, 110, W, 40, "#c0303a");
        R(117, 58, 6, 6, "#1f2b4d"); R(119, 64, 2, 4, "#1f2b4d");
        ducks.forEach(d => {
          d.x += 32 * dt; if (d.x > W + 10) d.x -= 8 * 34;
          if (d.flip > 0) { d.flip += dt; R(d.x + 2, 84, 16, 6, "#f4f4f4"); if (d.star) R(d.x + 7, 80, 6, 6, "#e04848"); }
          else { R(d.x + 2, 82, 16, 10, "#f2d43a"); R(d.x + 12, 76, 8, 8, "#f2d43a"); R(d.x + 20, 79, 4, 2, "#f28a3a"); R(d.x + 15, 78, 2, 2, "#2b1d16"); }
        });
        for (let i = 0; i < 3; i++) R(190 + i * 12, 126, 9, 9, i < 3 - picks ? "#9aa0aa" : "#f4f4f4");
        if (timer <= 0 && picks > 0) st.finish(found ? 1 : 0.2);
      };
    },

    /* ---------------- Carrinhos de bate-bate (parque) ---------------- */
    bumper(st) {
      const me = { x: 60, y: 80, vx: 0, vy: 0, c: "#e04848" };
      const bots = ["#3a7ad0", "#5aa04a", "#f2d43a", "#9a5ac0"].map((c, i) => ({ x: 140 + i * 18, y: 40 + i * 25, vx: (rnd() - .5) * 60, vy: (rnd() - .5) * 60, c, cd: 0 }));
      let points = 0, timer = 20;
      st.skipScore = 0.3;
      setHint("Carrinhos de Bate-Bate", "Setas ou WASD dirigem (ou segure o botão e aponte). Bata rápido nos outros carrinhos! 20 segundos.");
      st.update = dt => {
        timer -= dt;
        let ax = 0, ay = 0;
        if (st.keys.ArrowLeft || st.keys.KeyA) ax -= 1; if (st.keys.ArrowRight || st.keys.KeyD) ax += 1;
        if (st.keys.ArrowUp || st.keys.KeyW) ay -= 1; if (st.keys.ArrowDown || st.keys.KeyS) ay += 1;
        if (st.ptr.down) { const dx = st.ptr.x - me.x, dy = st.ptr.y - me.y, l = Math.hypot(dx, dy) || 1; ax = dx / l; ay = dy / l; }
        me.vx = (me.vx + ax * 220 * dt) * .97; me.vy = (me.vy + ay * 220 * dt) * .97;
        const cars = [me].concat(bots);
        bots.forEach(b => { b.cd -= dt; if (rnd() < .02) { b.vx += (rnd() - .5) * 80; b.vy += (rnd() - .5) * 80; } b.vx *= .995; b.vy *= .995; });
        cars.forEach(c => {
          c.x += c.vx * dt; c.y += c.vy * dt;
          if (c.x < 30) { c.x = 30; c.vx = Math.abs(c.vx); } if (c.x > 210) { c.x = 210; c.vx = -Math.abs(c.vx); }
          if (c.y < 26) { c.y = 26; c.vy = Math.abs(c.vy); } if (c.y > 134) { c.y = 134; c.vy = -Math.abs(c.vy); }
        });
        bots.forEach(b => {
          const dx = b.x - me.x, dy = b.y - me.y, d = Math.hypot(dx, dy);
          if (d < 16 && d > 0) {
            const nx = dx / d, ny = dy / d, rel = (me.vx - b.vx) * nx + (me.vy - b.vy) * ny;
            if (rel > 0) { b.vx += nx * rel; b.vy += ny * rel; me.vx -= nx * rel * .6; me.vy -= ny * rel * .6; if (rel > 35 && b.cd <= 0) { points++; b.cd = .6; sfx("punch"); } }
          }
        });
        R(0, 0, W, H, "#2a2a30"); R(22, 18, 196, 124, "#5a5e6a");
        for (let x = 22; x < 218; x += 14) R(x, 18, 1, 124, "#6a6e7a");
        R(22, 18, 196, 3, "#f2d43a"); R(22, 139, 196, 3, "#f2d43a"); R(22, 18, 3, 124, "#f2d43a"); R(215, 18, 3, 124, "#f2d43a");
        cars.forEach(c => { R(c.x - 8, c.y - 6, 16, 12, c.c); R(c.x - 6, c.y - 4, 12, 4, "#f4f4f4"); R(c.x - 9, c.y + 4, 18, 3, "#1f1f24"); });
        R(me.x - 3, me.y - 12, 6, 6, "#f2c9b0");
        g.fillStyle = "#fff"; g.font = "9px 'Pixelify Sans', monospace"; g.textAlign = "left"; g.fillText(`Batidas: ${points}   ${Math.ceil(timer)}s`, 26, 12);
        if (timer <= 0) st.finish(Math.min(1, points / 8));
      };
    },

    /* ---------------- Nipendo Suipe: Astro Salto ---------------- */
    runner(st) {
      let y = 0, vy = 0, rocks = [], stars = [], spawn = 1, sspawn = .6, score = 0, hits = 0, timer = 30, inv = 0;
      st.skipScore = 0.2;
      setHint("Nipendo Suipe: Astro Salto", "Pule as crateras e pegue as estrelas! Espaço, ↑ ou clique para pular. 30 segundos.");
      const jump = () => { if (y === 0) { vy = 210; sfx("move"); } };
      st.onKey = c => { if (c === "Space" || c === "ArrowUp" || c === "KeyW") jump(); };
      st.onDown = jump;
      st.update = dt => {
        timer -= dt;
        vy -= 520 * dt; y = Math.max(0, y + vy * dt); if (y === 0) vy = 0;
        spawn -= dt; sspawn -= dt;
        if (spawn <= 0) { rocks.push({ x: 200, w: 10 + rnd() * 10 }); spawn = 0.9 + rnd() * 1.1; }
        if (sspawn <= 0) { stars.push({ x: 200, h: 20 + rnd() * 40 }); sspawn = 0.7 + rnd(); }
        const sp = 90 + (30 - timer) * 2.5;
        rocks.forEach(r => r.x -= sp * dt); stars.forEach(s => s.x -= sp * dt);
        inv -= dt;
        rocks = rocks.filter(r => { if (inv <= 0 && r.x < 62 && r.x + r.w > 52 && y < 8) { hits++; inv = 1; sfx("bump"); } return r.x > -30; });
        stars = stars.filter(s => { if (s.x < 64 && s.x > 48 && Math.abs((y + 10) - s.h) < 12) { score++; sfx("coin"); return false; } return s.x > -10; });
        // console (paródia, com controles laterais laranja e verde-água)
        R(0, 0, W, H, "#2a2a30");
        R(4, 10, 26, 130, "#f28a3a"); R(210, 10, 26, 130, "#3ac0b0");
        circle(17, 50, 6, "#2a2a30"); circle(223, 80, 6, "#2a2a30"); R(214, 40, 18, 4, "#2a2a30"); R(221, 33, 4, 18, "#2a2a30");
        R(30, 10, 180, 130, "#1a1a20"); R(36, 16, 168, 112, "#0e1430");
        g.save(); g.beginPath(); g.rect(36, 16, 168, 112); g.clip();
        for (let i = 0; i < 30; i++) R((i * 53 - st.t * 20) % 168 + 36 + (i * 53 - st.t * 20 < 0 ? 168 : 0), 18 + (i * 29) % 80, 1, 1, "#ffffff");
        circle(170, 40, 12, "#d06a3a");
        R(36, 108, 168, 20, "#7a7a8a"); for (let i = 0; i < 12; i++) R(36 + ((i * 20 - st.t * sp) % 168 + 168) % 168, 112, 6, 2, "#5a5a6a");
        rocks.forEach(r => { R(36 + r.x - 30, 104, r.w, 6, "#3a3a44"); R(36 + r.x - 28, 102, r.w - 4, 3, "#2a2a30"); });
        stars.forEach(s => { R(36 + s.x - 30 - 3, 108 - s.h - 3, 7, 7, "#f2d43a"); });
        const px = 36 + 52 - 30, py = 108 - y - 14;
        if (!(inv > 0 && Math.floor(st.t * 10) % 2)) { R(px, py, 10, 14, "#eef0f4"); R(px + 2, py + 2, 7, 5, "#2a3a5c"); R(px + 4, py + 3, 2, 2, "#8fb3e0"); R(px - 2, py + 5, 3, 6, "#c8ccd4"); }
        g.restore();
        g.fillStyle = "#f4f4f4"; g.font = "8px 'Pixelify Sans', monospace"; g.textAlign = "left";
        g.fillText("NIPENDO SUIPE", 40, 136); g.textAlign = "right"; g.fillText(`★ ${score}   ♥ ${Math.max(0, 3 - hits)}   ${Math.ceil(timer)}s`, 200, 136);
        if (timer <= 0 || hits >= 3) st.finish(clamp(score / 14 - hits * 0.1, 0.1, 1));
      };
    }
  };
})(window.EX);
