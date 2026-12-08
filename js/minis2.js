/* Extraordinário: minigames únicos da cidade grande (cada atividade tem o seu, nenhum é reaproveitado).
   Todos ficam mais difíceis conforme o nível de treino (opts.level, contado em minigames.js). */
(function (EX) {
  "use strict";
  const U = EX.mini.util, R = U.R, circle = U.circle, g = () => U.g, W = U.W, H = U.H;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = Math.random;
  const lv = o => Math.min(8, (o && o.level) || 0);
  function frame(bg, inner) { R(0, 0, W, H, bg); R(4, 4, W - 8, H - 8, inner); }
  function txt(s, x, y, col, size) { const G = g(); G.fillStyle = col || "#1f2b4d"; G.font = (size || 8) + "px monospace"; G.textAlign = "center"; G.fillText(s, x, y); G.textAlign = "left"; }
  function meter(x, y, w, v, col) { R(x, y, w, 6, "#1f2b4d"); R(x + 1, y + 1, (w - 2) * clamp(v, 0, 1), 4, col || "#7ae07a"); }

  // qual minigame cada comida usa
  const BY_ID = { soda: "sip", juice: "sip", refri: "sip", hotdog: "sauce", combo: "stack", nuggets: "stack", fries: "stack" };
  const BY_FOOD = { burger: "stack", pizza: "pizza", icecream: "lick", hotdog: "sauce", soda: "sip" };
  EX.mgForFood = it => it.mg || BY_ID[it.id] || BY_FOOD[it.food] || "eat";

  /* ---------- Lixeira: puxe a alavanca até embaixo e segure (estilo tarefa de nave) ---------- */
  EX.mini.register("trash", function (st, o) {
    let lever = 0, held = 0, dumped = false, bagY = 0, bags = (o.bags || 1);
    const need = 1.2 + lv(o) * 0.12;
    st.skipScore = 0.4;
    U.hint("Esvaziar o lixo", "Arraste a alavanca até embaixo e segure até o lixo cair. Teclado: segure ↓ ou Espaço.");
    st.update = dt => {
      const pull = st.ptr.down && st.ptr.x > 170 ? clamp((st.ptr.y - 30) / 90, 0, 1) : (st.keys.ArrowDown || st.keys.Space) ? Math.min(1, lever + dt * 3) : Math.max(0, lever - dt * 2.5);
      lever = pull;
      if (lever > 0.92 && !dumped) { held += dt; if (rnd() < .3) U.sfx("step"); } else if (!dumped) held = Math.max(0, held - dt * 2);
      if (held >= need && !dumped) { dumped = true; U.sfx("door"); setTimeout(() => st.finish(1), 900); }
      if (dumped) bagY += dt * 140;
      frame("#3a4250", "#59616e");
      R(30, 10, 120, 130, "#2a6ad0"); R(36, 16, 108, 118, "#3a7ae0"); R(30, 10, 120, 8, "#1e4fa0");
      R(56, 50, 68, 50, "#1e4fa0"); R(72, 60, 36, 4, "#cfe6f2"); R(70, 66, 4, 28, "#cfe6f2"); R(106, 66, 4, 28, "#cfe6f2"); R(78, 70, 3, 20, "#cfe6f2"); R(89, 70, 3, 20, "#cfe6f2"); R(99, 70, 3, 20, "#cfe6f2");
      for (let i = 0; i < bags; i++) { const y = 22 + bagY + i * 6; if (y < 140) { circle(90 + i * 8, y + 10, 14, "#dfe4ea"); R(84 + i * 8, y - 6, 4, 8, "#c0303a"); R(92 + i * 8, y - 6, 4, 8, "#c0303a"); } }
      R(180, 24, 10, 106, "#2a2a30"); R(182, 26, 6, 102, "#4a4d55");
      const ly = 30 + lever * 90;
      R(176, ly - 6, 18, 12, "#c0303a"); R(178, ly - 4, 14, 3, "#e05a4a");
      meter(160, 136, 60, held / need, dumped ? "#7ae07a" : "#f2d43a");
      if (dumped) txt("Feito!", 90, 140, "#ffffff", 10);
    };
  });

  /* ---------- Caixa eletrônico: passe o cartão na velocidade certa ---------- */
  EX.mini.register("atm", function (st, o) {
    let card = null, msg = "Passe o cartão", tries = 0, ok = false, startT = 0, startX = 0;
    const lo = 0.35 + lv(o) * 0.02, hi = 0.75 - lv(o) * 0.02;
    st.skipScore = 0.5;
    U.hint("Caixa eletrônico", "Arraste o cartão da esquerda para a direita pela fenda, nem rápido nem devagar demais.");
    st.onDown = p => { if (!ok && p.y > 70 && p.y < 120 && p.x < 80) { card = { x: p.x, y: p.y }; startT = st.t; startX = p.x; } };
    st.onUp = () => {
      if (!card) return;
      const dx = card.x - startX, dt = st.t - startT;
      if (dx < 120) msg = "Passe até o fim";
      else if (dt < lo) msg = "Rápido demais. Tente de novo.";
      else if (dt > hi) msg = "Devagar demais. Tente de novo.";
      else { msg = "Aceito!"; ok = true; U.sfx("coin"); setTimeout(() => st.finish(clamp(1 - tries * 0.15, 0.3, 1)), 700); }
      if (!ok) { tries++; U.sfx("bump"); }
      card = null;
    };
    st.update = () => {
      if (card) { card.x = clamp(st.ptr.x, 20, 220); }
      frame("#2a3a5a", "#3a4a6a");
      R(20, 10, 200, 52, "#0e2a1e"); R(24, 14, 192, 44, "#1a4a32");
      txt(msg, 120, 40, ok ? "#7ae07a" : "#cfeedd", 11);
      R(10, 92, 220, 8, "#141820"); R(10, 94, 220, 3, "#2a2a30");
      R(12, 104, 216, 2, "#7ae07a");
      const cx = card ? card.x : 40;
      R(cx - 18, 82, 36, 24, "#e8b422"); R(cx - 18, 86, 36, 4, "#2a2a30"); R(cx - 14, 96, 8, 6, "#d0a040"); txt("BANCO", cx + 6, 102, "#7a5a10", 6);
      txt(`velocidade ideal`, 120, 128, "#cfd8e8", 7);
      R(70, 132, 100, 4, "#1f2b4d"); R(70 + 100 * (lo / 1.1), 132, 100 * ((hi - lo) / 1.1), 4, "#7ae07a");
    };
  });

  /* ---------- Marshmallow na fogueira: segure no fogo e tire quando estiver dourado ---------- */
  EX.mini.register("roast", function (st, o) {
    let cook = 0, inFire = false, done = 0, score = [], burnt = false, flare = 0;
    const speed = 0.22 + lv(o) * 0.04, rounds = 3;
    st.skipScore = 0.4;
    U.hint("Marshmallow na fogueira", "Segure o clique (ou Espaço) para pôr no fogo. Solte quando ficar dourado. Cuidado com as labaredas!");
    st.update = dt => {
      inFire = st.ptr.down || st.keys.Space;
      flare -= dt; if (flare <= 0 && rnd() < dt * (0.25 + lv(o) * 0.05)) flare = 0.8;
      if (inFire) { cook += dt * speed * (flare > 0 ? 3 : 1); if (rnd() < .2) U.sfx("step"); }
      if (cook > 1.15 && !burnt) { burnt = true; U.sfx("bump"); }
      if (!inFire && cook > 0.08) {
        const q = cook > 1.15 ? 0 : 1 - Math.abs(cook - 0.8) * 2.2;
        score.push(clamp(q, 0, 1)); done++; cook = 0; burnt = false; U.sfx(q > .7 ? "coin" : "pop");
        if (done >= rounds) setTimeout(() => st.finish(score.reduce((a, b) => a + b, 0) / rounds), 500);
      }
      const t = st.t;
      R(0, 0, W, H, "#2a1e48"); for (let i = 0; i < 30; i++) R((i * 53) % W, (i * 31) % 70, 1, 1, "#ffffff");
      R(0, 110, W, 40, "#3a2a1e");
      for (let i = 0; i < 7; i++) { const fh = 26 + Math.sin(t * 9 + i) * 8 + (flare > 0 ? 22 : 0); R(96 + i * 7, 112 - fh, 6, fh, i % 2 ? "#f2a43a" : "#e05a2a"); R(98 + i * 7, 112 - fh * .6, 3, fh * .6, "#f8e070"); }
      R(84, 110, 72, 8, "#5a3a22"); R(90, 114, 60, 6, "#4a2e1a");
      const mx = inFire ? 120 : 170, my = inFire ? 72 : 52;
      const G = g(); G.strokeStyle = "#7a5230"; G.lineWidth = 2; G.beginPath(); G.moveTo(236, 120); G.lineTo(mx + 6, my + 4); G.stroke();
      const c = cook < 0.5 ? "#f4f0e8" : cook < 0.95 ? (cook < 0.75 ? "#ecc890" : "#d89a50") : cook < 1.15 ? "#8a5a2a" : "#2a2018";
      R(mx - 8, my - 7, 16, 14, c); R(mx - 6, my - 7, 12, 3, "rgba(255,255,255,.4)");
      meter(10, 10, 80, cook / 1.15, cook > 0.95 ? "#e05a2a" : cook > 0.65 ? "#7ae07a" : "#f2d43a");
      R(10 + 78 * (0.65 / 1.15), 8, 2, 10, "#ffffff"); R(10 + 78 * (0.95 / 1.15), 8, 2, 10, "#ffffff");
      txt(`${done}/${rounds}`, 220, 16, "#ffffff", 9);
    };
  });

  /* ---------- Sorvete: lamba as gotas antes que caiam na mão ---------- */
  EX.mini.register("lick", function (st, o) {
    const drips = [], spawnRate = 0.9 + lv(o) * 0.25;
    let licked = 0, fell = 0, melt = 0, time = 14;
    st.skipScore = 0.4;
    U.hint("Sorvete derretendo", "Passe o mouse (a língua) sobre as gotas antes que elas escorram até a casquinha.");
    st.update = dt => {
      time -= dt; melt += dt;
      if (rnd() < dt * spawnRate) drips.push({ x: 92 + rnd() * 56, y: 58, v: 8 + rnd() * 6 + lv(o) * 2 });
      drips.forEach(d => { d.y += d.v * dt; if (Math.hypot(st.ptr.x - d.x, st.ptr.y - d.y) < 9) { d.dead = true; licked++; U.sfx("pop"); } if (d.y > 104) { d.dead = true; fell++; U.sfx("bump"); } });
      for (let i = drips.length - 1; i >= 0; i--) if (drips[i].dead) drips.splice(i, 1);
      if (time <= 0) st.finish(clamp(licked / Math.max(1, licked + fell * 1.5), 0, 1));
      R(0, 0, W, H, "#f8d8e8"); R(0, 120, W, 30, "#f0b8d0");
      circle(120, 48, 30, "#f4e0b0"); circle(104, 40, 16, "#f8ead0"); circle(138, 36, 14, "#e8a0c0"); circle(120, 26, 14, "#a0d8a0");
      R(96, 64, 48, 4, "#f4e0b0");
      const G = g(); G.fillStyle = "#d8a050"; G.beginPath(); G.moveTo(96, 70); G.lineTo(144, 70); G.lineTo(120, 140); G.fill();
      G.strokeStyle = "#b07830"; for (let i = 0; i < 5; i++) { G.beginPath(); G.moveTo(100 + i * 10, 70); G.lineTo(116 + i * 3, 130); G.stroke(); }
      drips.forEach(d => { R(d.x - 2, d.y - 5, 4, 7, "#f4e0b0"); R(d.x - 1, d.y - 8, 2, 3, "#f4e0b0"); });
      R(st.ptr.x - 5, st.ptr.y - 3, 10, 7, "#e0607a"); R(st.ptr.x - 1, st.ptr.y - 2, 2, 5, "#c0405a");
      txt(`gotas: ${licked}   caíram: ${fell}`, 120, 146, "#7a3a5a", 8);
      meter(10, 10, 60, time / 14, "#e05a9a");
    };
  });

  /* ---------- Pizza: puxe a fatia devagar sem arrebentar o queijo ---------- */
  EX.mini.register("pizza", function (st, o) {
    let dist = 0, strain = 0, broke = 0, done = false, prevY = 0;
    const tough = 0.9 + lv(o) * 0.12;
    st.skipScore = 0.4;
    U.hint("Fatia de pizza", "Segure a fatia e puxe para cima devagar. Se o queijo esticar demais, ele arrebenta!");
    st.onDown = p => { prevY = p.y; };
    st.update = dt => {
      if (!done) {
        const up = st.ptr.down ? Math.max(0, prevY - st.ptr.y) : 0; prevY = st.ptr.y;
        const kb = st.keys.ArrowUp || st.keys.Space ? 40 * dt : 0;
        const pull = up + kb;
        dist += pull * 0.012; strain += pull * 0.02 * tough - dt * 0.6; strain = Math.max(0, strain);
        if (strain > 1) { broke++; strain = 0; dist = Math.max(0, dist - 0.3); U.sfx("bump"); }
        if (dist >= 1) { done = true; U.sfx("coin"); setTimeout(() => st.finish(clamp(1 - broke * 0.25, 0.2, 1)), 600); }
      }
      R(0, 0, W, H, "#e8d8c0"); R(0, 100, W, 50, "#a8683a");
      circle(120, 118, 70, "#d8a050"); circle(120, 118, 62, "#e8c048"); for (let i = 0; i < 9; i++) circle(78 + (i * 37) % 86, 104 + (i * 13) % 26, 5, "#c03a2a");
      const sy = 104 - dist * 70;
      const G = g(); G.fillStyle = "#e8c048"; G.beginPath(); G.moveTo(104, sy); G.lineTo(136, sy); G.lineTo(120, sy - 34); G.fill();
      R(103, sy - 2, 34, 4, "#d8a050"); circle(116, sy - 12, 3, "#c03a2a"); circle(124, sy - 20, 3, "#c03a2a");
      for (let i = 0; i < 4; i++) { const w = 3 * (1 - strain * 0.7); R(108 + i * 7, sy, Math.max(1, w), 104 - sy + 2, "#f4e070"); }
      meter(10, 10, 70, strain, strain > .75 ? "#e05a2a" : "#f2d43a"); txt("queijo", 45, 26, "#5a3a22", 7);
      meter(160, 10, 70, dist, "#7ae07a"); txt("fatia", 195, 26, "#5a3a22", 7);
    };
  });

  /* ---------- Cachorro-quente: desenhe o zigue-zague de mostarda seguindo o guia ---------- */
  EX.mini.register("sauce", function (st, o) {
    const pts = [], guide = [];
    const zig = 6 + Math.floor(lv(o) / 2);
    for (let i = 0; i <= zig * 4; i++) { const t = i / (zig * 4); guide.push({ x: 50 + t * 140, y: 76 + Math.sin(t * Math.PI * zig) * (10 + lv(o)) }); }
    let covered = new Set(), off = 0, time = 9;
    st.skipScore = 0.4;
    U.hint("Cachorro-quente", "Segure e passe a mostarda pelo caminho pontilhado, da esquerda para a direita.");
    st.update = dt => {
      time -= dt;
      if (st.ptr.down) {
        pts.push({ x: st.ptr.x, y: st.ptr.y });
        let hit = false;
        guide.forEach((p, i) => { if (Math.hypot(p.x - st.ptr.x, p.y - st.ptr.y) < 7) { covered.add(i); hit = true; } });
        if (!hit && st.ptr.moved) off += dt;
        if (rnd() < .2) U.sfx("cloth");
      }
      const cov = covered.size / guide.length;
      if (cov > 0.95 || time <= 0) { st.finish(clamp(cov - off * 0.15, 0, 1)); time = 999; }
      R(0, 0, W, H, "#cfe6f2"); R(0, 110, W, 40, "#e8e0c8");
      R(36, 66, 168, 26, "#d8a050"); R(36, 62, 168, 6, "#e8b868"); R(44, 70, 152, 14, "#b0503a"); R(46, 72, 148, 4, "#c8705a");
      guide.forEach((p, i) => { if (!covered.has(i) && i % 2 === 0) R(p.x - 1, p.y - 1, 2, 2, "#5a4a3a"); });
      pts.forEach(p => R(p.x - 2, p.y - 2, 4, 4, "#f2c43a"));
      R(st.ptr.x - 3, st.ptr.y - 20, 6, 16, "#f2d43a"); R(st.ptr.x - 1, st.ptr.y - 4, 2, 4, "#c09a20");
      meter(10, 10, 80, cov, "#f2c43a"); meter(150, 10, 80, time / 9, "#4a8ad0");
    };
  });

  /* ---------- Refrigerante: beba pelo canudo sem congelar o cérebro ---------- */
  EX.mini.register("sip", function (st, o) {
    let level = 1, freeze = 0, frozen = 0;
    const cold = 0.55 + lv(o) * 0.08;
    st.skipScore = 0.4;
    U.hint("Refri gelado", "Segure o clique (ou Espaço) para beber. Solte antes do cérebro congelar! Beba tudo.");
    st.update = dt => {
      const drink = (st.ptr.down || st.keys.Space) && frozen <= 0;
      if (frozen > 0) frozen -= dt;
      if (drink) { level -= dt * 0.16; freeze += dt * cold; if (rnd() < .25) U.sfx("blip"); } else freeze = Math.max(0, freeze - dt * 0.5);
      if (freeze >= 1) { frozen = 1.6; freeze = 0.4; U.sfx("bump"); st.mistakes = (st.mistakes || 0) + 1; }
      if (level <= 0) { level = 0; st.finish(clamp(1 - (st.mistakes || 0) * 0.2, 0.2, 1)); }
      R(0, 0, W, H, "#e8f0f8");
      R(90, 30, 60, 100, "#d0303a"); R(94, 30 + (1 - level) * 96, 52, level * 96, "#6a2a1a"); R(90, 30, 60, 8, "#f4f4f4"); txt("REFRI", 120, 90, "#ffffff", 9);
      R(126, 6, 4, 34, "#f4f4f4"); R(126, 6, 4, 3, "#e05a6a");
      const fz = frozen > 0;
      circle(190, 50, 22, fz ? "#a8d8f8" : "#f4d0b0"); R(180, 44, 4, 4, "#2b1d16"); R(196, 44, 4, 4, "#2b1d16");
      if (fz) { R(178, 58, 24, 3, "#2b1d16"); txt("BRRR!", 190, 86, "#2a6ad0", 9); for (let i = 0; i < 5; i++) R(172 + i * 9, 26 + (i % 2) * 4, 3, 3, "#ffffff"); } else R(184, 58, 12, 3, "#2b1d16");
      meter(10, 10, 70, freeze, freeze > .7 ? "#4a8ad0" : "#a8d8f8"); txt("gelo no cérebro", 45, 26, "#1f2b4d", 7);
    };
  });

  /* ---------- Hambúrguer: solte cada ingrediente na hora certa para montar a torre ---------- */
  EX.mini.register("stack", function (st, o) {
    const ING = [["Pão", "#d8a050", 6], ["Alface", "#5aa04a", 3], ["Carne", "#6a3a22", 5], ["Queijo", "#f2c43a", 2], ["Tomate", "#d03a2a", 3], ["Pão", "#e0b060", 7]];
    let i = 0, x = 40, dir = 1, dropping = null, stack = [], score = 0;
    const speed = 70 + lv(o) * 14;
    st.skipScore = 0.4;
    U.hint("Monte o hambúrguer", "Clique (ou Espaço) para soltar o ingrediente bem em cima do lanche.");
    const drop = () => { if (!dropping && i < ING.length) { dropping = { x, y: 20, ing: ING[i] }; U.sfx("pop"); } };
    st.onDown = drop; st.onKey = c => { if (c === "Space") drop(); };
    st.update = dt => {
      if (!dropping) { x += dir * speed * dt; if (x > 200 || x < 40) dir *= -1; }
      const topY = 120 - stack.reduce((a, s) => a + s.ing[2], 0);
      if (dropping) {
        dropping.y += 160 * dt;
        if (dropping.y >= topY - dropping.ing[2]) {
          const off = Math.abs(dropping.x - 120), q = clamp(1 - off / 34, 0, 1);
          stack.push({ x: q > 0 ? dropping.x : 120 + (dropping.x > 120 ? 40 : -40), ing: dropping.ing, q });
          score += q; i++; dropping = null; U.sfx(q > .6 ? "coin" : "bump");
          if (i >= ING.length) setTimeout(() => st.finish(score / ING.length), 600);
        }
      }
      R(0, 0, W, H, "#f8e8c8"); R(0, 120, W, 30, "#c8a070"); R(80, 120, 80, 4, "#f4f4f4");
      let y = 120;
      stack.forEach(s => { y -= s.ing[2]; R(s.x - 22, y, 44, s.ing[2], s.ing[1]); });
      const show = dropping || (i < ING.length ? { x, y: 20, ing: ING[i] } : null);
      if (show) { R(show.x - 22, show.y, 44, show.ing[2], show.ing[1]); txt(show.ing[0], show.x, show.y - 3, "#5a3a22", 7); }
      R(119, 24, 2, 4, "#c03a2a");
    };
  });
})(window.EX);
