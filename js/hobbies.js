/* Extraordinário: hobbies (maquete de astronomia com cola, montar computador, jogar) e consertar coisas. */
(function (EX) {
  "use strict";
  const C = EX.core, N = EX.NAMES, art = EX.art, U = EX.mini.util;
  const S0 = () => C.st;
  const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const { W, H } = U;
  const R = U.R, circle = U.circle;
  const g = () => U.g;

  /* ---------- Bancada de hobbies no quarto ---------- */
  C.SOLID.add("ç"); art.PROPS.add("ç");
  const prevTile = art.extra;
  art.extra = function (ch, r, px, v) {
    if (ch === "ç") {
      r(0, 5, 16, 8, "#8a5a34"); r(0, 5, 16, 2, "#a8743e"); r(1, 13, 2, 3, "#6b4628"); r(13, 13, 2, 3, "#6b4628");
      r(2, 1, 5, 5, "#f2d43a"); r(3, 2, 3, 3, "#e8a030"); r(9, 2, 2, 4, "#3a7ad0"); r(12, 3, 3, 2, "#d04040"); px([[4, 8], [9, 9], [12, 8]], "#c8ccd4");
      return true;
    }
    return prevTile ? prevTile(ch, r, px, v) : false;
  };
  const cima = EX.MAPS.casa_cima.rows;
  cima[3] = cima[3].slice(0, 5) + "ç" + cima[3].slice(6);

  Object.assign(EX.GADGETS, {
    astro_kit: { name: "Kit de maquete do Sistema Solar", desc: "Planetas de isopor, cola e um tabuleiro.", consumable: true },
    pc_parts: { name: "Peças de computador", desc: "Processador, memória, placa de vídeo e SSD.", consumable: true },
    toolbox: { name: "Caixa de ferramentas", desc: "Chaves de fenda, alicate e fita isolante." }
  });
  const addStock = (key, item) => { const sh = EX.SHOPS[key]; if (!sh) return; const orig = sh.stock; sh.stock = () => orig().concat([item]); };
  addStock("brinquedos", { kind: "gadget", id: "astro_kit", name: EX.GADGETS.astro_kit.name, price: 15 });
  addStock("gamezone", { kind: "gadget", id: "pc_parts", name: EX.GADGETS.pc_parts.name, price: 25 });

  const hob = () => { const s = S0(); s.hobbies = s.hobbies || { games: 0, hardware: 0, astro: 0, fix: 0, models: 0, pc: 1 }; return s.hobbies; };
  const LEVELS = ["Iniciante", "Aprendiz", "Bom nisso", "Expert", "Mestre"];
  const levelOf = xp => Math.min(4, Math.floor(xp / 2));

  C.hooks.setup.push(() => {
    const s = S0(); hob();
    if (!s.flags.hobbyStart) { s.flags.hobbyStart = true; s.gadgets.push("astro_kit"); setTimeout(() => C.toast("Tem um kit de maquete do Sistema Solar na bancada do seu quarto!"), 6500); }
    if (!s.broken) s.broken = ["faucet"];
  });
  // jogar videogame conta como hobby
  const play = EX.mini.play;
  EX.mini.play = async (k, o) => {
    const r = await play(k, o);
    if (k === "runner" && C.st) { const h = hob(); h.games += 1; if (h.pc > 1) C.addStat("mood", h.pc); }
    return r;
  };

  C.TILE_LABEL["ç"] = () => `Bancada de hobbies (${hob().models} maquete(s))`;
  C.TILE_ACT["ç"] = async () => {
    const s = S0(), h = hob();
    const opts = [
      s.gadgets.includes("astro_kit") ? "Montar maquete do Sistema Solar" : "Montar maquete (precisa do kit, Planeta Brinquedo)",
      s.gadgets.includes("pc_parts") ? "Montar o computador com peças novas" : "Montar computador (precisa de peças, GameZone)",
      "Ver meus hobbies", "Sair"
    ];
    const c = await C.choose(null, "Sua bancada: cola, parafusos, tinta e muita bagunça organizada.", opts);
    if (c === 0) {
      if (!s.gadgets.includes("astro_kit")) return C.say(null, "Você precisa de um kit de maquete. Tem no Planeta Brinquedo, na avenida.");
      s.gadgets.splice(s.gadgets.indexOf("astro_kit"), 1);
      const sc = await EX.mini.play("glue");
      C.passTime(40); h.astro += 1 + (sc > .7 ? 1 : 0); h.models++;
      C.addStat("mood", 8 + Math.round(sc * 10)); C.log(`Montou uma maquete do Sistema Solar (${Math.round(sc * 10)}/10)`);
      return C.say(null, sc > .8 ? "Ficou perfeita! Cada planeta no lugar certo. Você coloca na estante com orgulho." : sc > .5 ? "Ficou bonita. Saturno está meio torto, mas dá charme." : "Ficou... criativa. Júpiter está grudado no seu dedo.");
    }
    if (c === 1) {
      if (!s.gadgets.includes("pc_parts")) return C.say(null, "Você precisa de peças. A GameZone, no shopping, vende o kit.");
      s.gadgets.splice(s.gadgets.indexOf("pc_parts"), 1);
      const sc = await EX.mini.play("hardware");
      C.passTime(45); h.hardware += 1 + (sc > .7 ? 1 : 0); h.pc++;
      C.addStat("mood", 10); C.log("Montou um computador novo (nível " + h.pc + ")");
      return C.say(null, `O computador ligou! Agora ele é nível ${h.pc}. Os jogos rodam mais lisinhos e te deixam mais feliz.`);
    }
    if (c === 2) return hobbiesPanel();
  };
  async function hobbiesPanel() {
    const h = hob();
    const row = (name, xp, extra) => ({ label: `${name}: ${LEVELS[levelOf(xp)]}`, side: extra || `${xp} pts`, dim: true });
    await C.openPanel({
      title: "Meus hobbies",
      note: "Cada vez que você pratica um hobby, ganha pontos. Pontos sobem o nível.",
      groups: [{ label: "", items: [row("Jogos", h.games), row("Hardware", h.hardware, "PC nível " + h.pc), row("Astronomia (maquetes)", h.astro, h.models + " maquete(s)"), row("Consertos", h.fix)] }],
      onPick: () => null
    });
  }
  C.hooks.pause.push(() => [{ label: "Hobbies", k: "hobbies", run: hobbiesPanel }]);

  /* ---------- Minigame: maquete do Sistema Solar (cola) ---------- */
  const PLANETS = [["Mercúrio", "#a8a8a8", 3], ["Vênus", "#e8c070", 4], ["Terra", "#3a8ad0", 4], ["Marte", "#d06a3a", 3], ["Júpiter", "#e0a070", 8], ["Saturno", "#e8d090", 6], ["Urano", "#8ad0e0", 5], ["Netuno", "#3a5ad0", 5]];
  EX.mini.register("glue", function (st) {
    const spots = PLANETS.map((p, i) => ({ x: 44 + i * 23, y: 62 + Math.sin(i * 1.3) * 10 }));
    const tray = PLANETS.map((p, i) => ({ i, x: 0, y: 128, placed: false })).sort(() => rnd() - .5);
    tray.forEach((t, k) => { t.x = 24 + k * 26; t.hx = t.x; });
    let next = 0, drag = null, glue = 0, gluing = false, results = [], mistakes = 0, timer = 80, blobs = [];
    st.skipScore = 0.3;
    const hint = () => U.hint(`Maquete do Sistema Solar (${next}/8)`, next < 8 ? (gluing || glue > 0 ? `Segure para passar cola em ${PLANETS[next][0]} e solte na faixa verde.` : `Arraste ${PLANETS[next][0]} até o ponto piscando. Teclado: Espaço coloca e segurar Espaço passa cola.`) : "Pronto!");
    hint();
    const cur = () => tray.find(t => t.i === next);
    const startGlue = () => { gluing = true; hint(); };
    const endGlue = () => {
      if (!gluing) return;
      gluing = false;
      const q = glue < 0.45 ? 0.45 : glue > 0.85 ? 0.6 : 1;
      if (glue > 0.85) blobs.push({ x: spots[next].x, y: spots[next].y + 6 });
      results.push(q); U.sfx(q === 1 ? "coin" : "bump");
      const t = cur(); t.placed = true; t.x = spots[next].x; t.y = spots[next].y;
      glue = 0; next++; hint();
      if (next >= 8) setTimeout(() => st.finish(clamp(results.reduce((a, b) => a + b, 0) / 8 - mistakes * 0.04, 0, 1)), 700);
    };
    st.onDown = p => {
      if (next >= 8) return;
      const t = cur();
      if (t.atSpot) { startGlue(); return; }
      const hit = tray.find(k => !k.placed && Math.hypot(k.x - p.x, k.y - p.y) < 10);
      if (hit) drag = hit;
    };
    st.onUp = () => {
      if (gluing) { endGlue(); return; }
      if (!drag) return;
      const sp = spots[next];
      if (drag.i === next && Math.hypot(drag.x - sp.x, drag.y - sp.y) < 12) { drag.x = sp.x; drag.y = sp.y; drag.atSpot = true; U.sfx("pop"); hint(); }
      else { if (Math.hypot(drag.x - sp.x, drag.y - sp.y) < 12) { mistakes++; U.sfx("bump"); } drag.x = drag.hx; drag.y = 128; }
      drag = null;
    };
    st.onKey = c => { if (c === "Space" && next < 8) { const t = cur(); if (!t.atSpot) { t.x = spots[next].x; t.y = spots[next].y; t.atSpot = true; U.sfx("pop"); hint(); } else startGlue(); } };
    st.update = dt => {
      timer -= dt;
      if (drag) { drag.x = st.ptr.x; drag.y = st.ptr.y; }
      if (gluing) { glue += dt * 0.55; if (!st.ptr.down && !st.keys.Space) endGlue(); }
      const G = g();
      R(0, 0, W, H, "#8a5a34"); R(6, 6, 228, 104, "#141c40");
      for (let i = 0; i < 40; i++) R(8 + (i * 47) % 224, 8 + (i * 29) % 98, 1, 1, "#ffffff");
      circle(12, 60, 22, "#f2b030"); circle(12, 60, 16, "#f8d050");
      G.strokeStyle = "rgba(255,255,255,.18)"; G.lineWidth = 1;
      spots.forEach(sp => { G.beginPath(); G.arc(12, 60, sp.x - 12, -0.5, 0.5); G.stroke(); });
      blobs.forEach(b => { circle(b.x + 3, b.y, 4, "rgba(240,240,240,.85)"); });
      if (next < 8 && Math.floor(st.t * 3) % 2) { const sp = spots[next]; G.strokeStyle = "#7ae07a"; G.beginPath(); G.arc(sp.x, sp.y, PLANETS[next][2] + 4, 0, Math.PI * 2); G.stroke(); }
      R(0, 112, W, 38, "#a8743e"); R(0, 112, W, 3, "#c08a50");
      tray.forEach(t => { const [, col, rad] = PLANETS[t.i]; circle(t.x, t.y, rad, col); if (t.i === 5) { R(t.x - rad - 3, t.y, rad * 2 + 6, 1, "#c8a050"); } circle(t.x - rad / 3, t.y - rad / 3, Math.max(1, rad / 3), "rgba(255,255,255,.35)"); });
      if (gluing || (next < 8 && cur().atSpot)) {
        R(150, 118, 80, 8, "#e8e8e8"); R(150 + 80 * .45, 118, 80 * .4, 8, "#7ae07a"); R(150 + Math.min(1, glue) * 80 - 1, 116, 3, 12, "#1f2b4d");
        R(130, 116, 14, 12, "#f4f4f4"); R(134, 112, 6, 4, "#e04848");
      }
      R(8, 140, 100 * Math.max(0, timer / 80), 4, timer < 15 ? "#d0343a" : "#1f2b4d");
      if (timer <= 0) st.finish(clamp(results.reduce((a, b) => a + b, 0) / 8, 0, 1));
    };
  });

  /* ---------- Minigame: montar o computador ---------- */
  EX.mini.register("hardware", function (st) {
    const slots = [
      { id: "cpu", name: "Processador", x: 92, y: 34, w: 22, h: 22, col: "#c8ccd4" },
      { id: "ram", name: "Memória", x: 126, y: 26, w: 7, h: 40, col: "#3a9a5a" },
      { id: "gpu", name: "Placa de vídeo", x: 60, y: 84, w: 74, h: 12, col: "#3a3a44" },
      { id: "ssd", name: "SSD", x: 140, y: 90, w: 26, h: 9, col: "#2a5ad0" }
    ];
    const parts = slots.map((s2, i) => ({ id: s2.id, x: 196, y: 22 + i * 30, hx: 196, hy: 22 + i * 30, w: s2.w, h: s2.h, col: s2.col, done: false }));
    const screws = [[34, 20], [176, 20], [34, 116], [176, 116]].map(([x, y]) => ({ x, y, turn: 0 }));
    let phase = "parts", drag = null, mistakes = 0, lastA = null, sel = 0, boot = 0;
    st.skipScore = 0.3;
    const hint = () => U.hint("Montando o computador", phase === "parts" ? "Arraste cada peça até o encaixe certo na placa-mãe." : phase === "screws" ? "Aparafuse: segure o botão perto de um parafuso e faça círculos. Teclado: ← e → alternados." : "Aperte o botão vermelho de ligar (ou Espaço).");
    hint();
    st.onDown = p => {
      if (phase === "parts") drag = parts.find(k => !k.done && p.x >= k.x - 2 && p.x <= k.x + Math.max(k.w, 10) + 2 && p.y >= k.y - 2 && p.y <= k.y + Math.max(k.h, 10) + 2) || null;
      if (phase === "power" && Math.hypot(p.x - 204, p.y - 128) < 12) powerOn();
    };
    st.onUp = () => {
      if (!drag) return;
      const sl = slots.find(s2 => Math.abs(drag.x - s2.x) < 12 && Math.abs(drag.y - s2.y) < 12);
      if (sl && sl.id === drag.id) { drag.x = sl.x; drag.y = sl.y; drag.done = true; U.sfx("pop"); if (parts.every(k => k.done)) { phase = "screws"; hint(); } }
      else { if (sl) { mistakes++; U.sfx("bump"); } drag.x = drag.hx; drag.y = drag.hy; }
      drag = null;
    };
    const powerOn = () => { if (phase !== "power") return; phase = "boot"; U.sfx("select"); };
    st.onKey = c => {
      if (phase === "screws" && (c === "ArrowLeft" || c === "ArrowRight")) { const sc = screws.find(k => k.turn < 1); if (sc && c !== lastA) { sc.turn += 0.12; lastA = c; U.sfx("blip"); } }
      if (phase === "power" && c === "Space") powerOn();
      if (phase === "parts" && c === "Space") { const k = parts.find(q => !q.done); if (k) { const sl = slots.find(s2 => s2.id === k.id); k.x = sl.x; k.y = sl.y; k.done = true; U.sfx("pop"); if (parts.every(q => q.done)) { phase = "screws"; hint(); } } }
    };
    st.update = dt => {
      if (drag) { drag.x = st.ptr.x - 4; drag.y = st.ptr.y - 4; }
      if (phase === "screws" && st.ptr.down) {
        const sc = screws.find(k => k.turn < 1 && Math.hypot(st.ptr.x - k.x, st.ptr.y - k.y) < 26);
        if (sc) { const a = Math.atan2(st.ptr.y - sc.y, st.ptr.x - sc.x); if (sc.la != null) { let d = a - sc.la; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; sc.turn += Math.abs(d) / (Math.PI * 4); } sc.la = a; }
      } else screws.forEach(k => { k.la = null; });
      if (phase === "screws" && screws.every(k => k.turn >= 1)) { phase = "power"; U.sfx("coin"); hint(); }
      if (phase === "boot") { boot += dt; if (boot > 1.6) st.finish(clamp(1 - mistakes * 0.12, 0.3, 1)); }
      R(0, 0, W, H, "#2a2a30"); R(24, 10, 162, 116, "#1e5a3a"); R(26, 12, 158, 112, "#246a44");
      for (let i = 0; i < 9; i++) R(30 + i * 17, 14 + (i % 3) * 30, 12, 1, "#3a8a5a");
      slots.forEach(s2 => { R(s2.x - 1, s2.y - 1, s2.w + 2, s2.h + 2, "#122a1e"); });
      parts.forEach(k => { R(k.x, k.y, k.w, k.h, k.col); R(k.x, k.y, k.w, 2, "rgba(255,255,255,.25)"); if (k.id === "gpu") { circle(k.x + 18, k.y + 6, 4, "#1e1e24"); circle(k.x + 50, k.y + 6, 4, "#1e1e24"); } });
      screws.forEach(k => { circle(k.x, k.y, 5, k.turn >= 1 ? "#e8e8e8" : "#9aa0aa"); const a = k.turn * Math.PI * 4; const G = g(); G.strokeStyle = "#2a2a30"; G.lineWidth = 1.5; G.beginPath(); G.moveTo(k.x - Math.cos(a) * 4, k.y - Math.sin(a) * 4); G.lineTo(k.x + Math.cos(a) * 4, k.y + Math.sin(a) * 4); G.stroke(); });
      circle(204, 128, 9, phase === "power" && Math.floor(st.t * 3) % 2 ? "#ff6060" : "#c0303a");
      if (phase === "boot") { R(24, 10, 162, 116, `rgba(20,30,60,${Math.min(1, boot)})`); const G = g(); G.fillStyle = "#7ae0ff"; G.font = "10px 'Pixelify Sans', monospace"; G.textAlign = "center"; G.fillText("ExtraOS iniciando...", 105, 70); R(65, 80, 80 * Math.min(1, boot / 1.5), 4, "#7ae0ff"); }
    };
  });

  /* ---------- Minigame: consertar (parafusos e fios) ---------- */
  EX.mini.register("fix", function (st, opts) {
    const cols = ["#e04848", "#3a7ad0", "#f2d43a", "#5aa04a"];
    const left = cols.slice().sort(() => rnd() - .5), right = cols.slice().sort(() => rnd() - .5);
    const done = {};
    const screws = [[40, 24], [200, 24]].map(([x, y]) => ({ x, y, turn: 0 }));
    let phase = "open", drag = null, lastA = null, mistakes = 0;
    st.skipScore = 0.4;
    const title = "Consertando: " + (opts.label || "objeto");
    const hint = () => U.hint(title, phase === "open" || phase === "close" ? "Gire os parafusos: segure o botão perto deles e faça círculos (ou ← → alternados)." : "Ligue cada fio na cor certa: arraste da esquerda para a direita. Teclado: Espaço liga o próximo.");
    hint();
    const yL = i => 52 + i * 22, yR = i => 52 + i * 22;
    st.onDown = p => { if (phase === "wires") { const i = left.findIndex((c, k) => !done[c] && Math.hypot(p.x - 36, p.y - yL(k)) < 12); if (i >= 0) drag = { c: left[i], k: i }; } };
    st.onUp = p => {
      if (!drag) return;
      const j = right.findIndex((c, k) => Math.hypot(p.x - 204, p.y - yR(k)) < 14);
      if (j >= 0 && right[j] === drag.c) { done[drag.c] = true; U.sfx("pop"); if (Object.keys(done).length === 4) { phase = "close"; screws.forEach(s2 => { s2.turn = 0; }); U.sfx("coin"); hint(); } }
      else if (j >= 0) { mistakes++; U.sfx("bump"); }
      drag = null;
    };
    st.onKey = c => {
      if ((phase === "open" || phase === "close") && (c === "ArrowLeft" || c === "ArrowRight") && c !== lastA) { const sc = screws.find(k => k.turn < 1); if (sc) { sc.turn += 0.14; lastA = c; U.sfx("blip"); } }
      if (phase === "wires" && c === "Space") { const c2 = left.find(x => !done[x]); if (c2) { done[c2] = true; U.sfx("pop"); if (Object.keys(done).length === 4) { phase = "close"; screws.forEach(s2 => { s2.turn = 0; }); hint(); } } }
    };
    st.update = dt => {
      if ((phase === "open" || phase === "close") && st.ptr.down) {
        const sc = screws.find(k => k.turn < 1 && Math.hypot(st.ptr.x - k.x, st.ptr.y - k.y) < 28);
        if (sc) { const a = Math.atan2(st.ptr.y - sc.y, st.ptr.x - sc.x); if (sc.la != null) { let d = a - sc.la; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; sc.turn += Math.abs(d) / (Math.PI * 3); } sc.la = a; }
      } else screws.forEach(k => { k.la = null; });
      if (phase === "open" && screws.every(k => k.turn >= 1)) { phase = "wires"; U.sfx("select"); hint(); }
      if (phase === "close" && screws.every(k => k.turn >= 1)) { phase = "done"; U.sfx("coin"); setTimeout(() => st.finish(clamp(1 - mistakes * 0.15, 0.3, 1)), 500); }
      const G = g();
      R(0, 0, W, H, "#5a5e6a"); R(14, 12, 212, 126, "#3a3e48"); R(18, 16, 204, 118, phase === "open" ? "#8a909a" : "#2a2e38");
      if (phase !== "open") {
        left.forEach((c, k) => { R(24, yL(k) - 4, 14, 8, c); R(20, yL(k) - 2, 6, 4, "#c8a050"); });
        right.forEach((c, k) => { R(202, yR(k) - 4, 14, 8, c); R(214, yR(k) - 2, 6, 4, "#c8a050"); });
        G.lineWidth = 4;
        left.forEach((c, k) => { if (done[c]) { const j = right.indexOf(c); G.strokeStyle = c; G.beginPath(); G.moveTo(38, yL(k)); G.lineTo(202, yR(j)); G.stroke(); } });
        if (drag) { G.strokeStyle = drag.c; G.beginPath(); G.moveTo(38, yL(drag.k)); G.lineTo(st.ptr.x, st.ptr.y); G.stroke(); }
      } else { G.fillStyle = "#2a2e38"; G.font = "10px 'Pixelify Sans', monospace"; G.textAlign = "center"; G.fillText("Tampa", 120, 80); }
      if (phase === "close" || phase === "done") { R(18, 16, 204, 30, "#8a909a"); }
      screws.forEach(k => { circle(k.x, k.y, 6, k.turn >= 1 ? "#e8e8e8" : "#c8ccd4"); const a = k.turn * Math.PI * 3; G.strokeStyle = "#2a2a30"; G.lineWidth = 2; G.beginPath(); G.moveTo(k.x - Math.cos(a) * 5, k.y - Math.sin(a) * 5); G.lineTo(k.x + Math.cos(a) * 5, k.y + Math.sin(a) * 5); G.stroke(); });
    };
  });

  /* ---------- Coisas quebradas pela casa e pelo bairro ---------- */
  const FIXABLE = [
    { id: "faucet", map: "casa_cima", x: 8, y: 1, name: "torneira do banheiro pingando", owner: "mom" },
    { id: "tv", map: "casa_terreo", x: 3, y: 7, name: "TV com chiado", owner: "dad" },
    { id: "fridge", map: "casa_terreo", x: 10, y: 1, name: "geladeira fazendo barulho", owner: "mom" },
    { id: "pc", map: "casa_cima", x: 4, y: 3, name: "computador que não liga", owner: null },
    { id: "sislamp", map: "casa_cima", x: 15, y: 1, name: "luminária da " + N.sis, owner: "sis" },
    { id: "radio", map: "casa_henderson", x: 2, y: 1, name: "rádio do Sr. Henderson", owner: "henderson", pay: 4 },
    { id: "kowtv", map: "casa_kowalski", x: 3, y: 6, name: "TV da Sra. Kowalski", owner: "kowalski", pay: 5 },
    { id: "toy", map: "casa_ramirez", x: 3, y: 6, name: "robô de brinquedo da Maya", owner: "maya", pay: 2 },
    { id: "lamp", map: "rua", x: 15, y: 6, name: "poste piscando", owner: null },
    { id: "locker", map: "escola_dentro", x: 3, y: 7, name: "armário emperrado da Sofia", owner: "sofia" },
    { id: "register", map: "loja", x: 9, y: 4, name: "caixa registradora do " + N.clerk, owner: "rafa", pay: 6 }
  ];
  const brokenHere = (x, y) => (S0().broken || []).map(id => FIXABLE.find(f => f.id === id)).find(f => f && f.map === S0().map && f.x === x && f.y === y);
  C.hooks.sleep.push(() => {
    const s = S0();
    const pool = FIXABLE.filter(f => !(s.broken || []).includes(f.id));
    const n = 1 + (rnd() < .5 ? 1 : 0);
    s.broken = (s.broken || []).slice(-1).concat(pool.sort(() => rnd() - .5).slice(0, n).map(f => f.id));
  });
  C.hooks.label.push((x, y) => { const f = brokenHere(x, y); return f ? "Consertar: " + f.name : null; });
  C.hooks.interact.push((x, y) => {
    const f = brokenHere(x, y);
    if (!f) return null;
    return async () => {
      const s = S0();
      if (!s.gadgets.includes("toolbox")) {
        s.gadgets.push("toolbox");
        await C.say(N.dad, "Vai consertar isso? Toma, pode ficar com a minha caixa de ferramentas. Só não perde a chave de fenda amarela!");
      }
      const c = await C.choose(null, `A ${f.name}. Quer tentar consertar?`, ["Consertar", "Deixar pra lá"]);
      if (c !== 0) return;
      const sc = await EX.mini.play("fix", { label: f.name });
      C.passTime(20);
      s.broken = s.broken.filter(id => id !== f.id);
      const h = hob(); h.fix += 1 + (sc > .8 ? 1 : 0);
      C.addStat("mood", 8); s.story.helped = (s.story.helped || 0) + 1;
      C.log("Consertou: " + f.name);
      if (f.owner) {
        C.addRel(f.owner, 6);
        const who = C.npcs.find(n => n.id === f.owner);
        if (f.pay) { s.money += f.pay; C.sfx("coin"); }
        const thanks = { mom: "Você consertou? Meu engenheiro preferido!", dad: "Olha só! Melhor que o técnico. E de graça!", sis: "Sério que você arrumou? ...Valeu, de verdade.", henderson: "Meu jazz voltou! Tome, quatro dólares e minha eterna gratidão.", kowalski: "Ah, querido! Agora consigo ver minha novela. Tome, cinco dólares.", maya: "Meu robô! Ele dança de novo! Toma, minha mesada de hoje.", sofia: "Meu armário abriu! Você é demais!", rafa: "Opa! Caixa funcionando. Toma seis pratas, mestre." }[f.owner];
        if (thanks) await C.say(who ? who.name : f.owner, thanks);
      } else await C.say(null, f.id === "lamp" ? "O poste parou de piscar. A rua inteira ficou um pouquinho melhor." : "Funcionando de novo!");
    };
  });
  // ícone de chave inglesa em cima do que está quebrado
  C.hooks.decor.push((G, m, T) => {
    const list = (S0().broken || []).map(id => FIXABLE.find(f => f.id === id)).filter(f => f && f.map === m.id);
    const t = performance.now() / 1000, S = C.S;
    list.forEach(f => {
      const x = f.x * T + T / 2, y = f.y * T - 2 * S + Math.sin(t * 4) * S;
      G.fillStyle = "#2b1d16"; G.fillRect(x - 5 * S, y - 9 * S, 10 * S, 9 * S);
      G.fillStyle = "#f2d43a"; G.fillRect(x - 4 * S, y - 8 * S, 8 * S, 7 * S);
      G.fillStyle = "#2b1d16"; G.fillRect(x - S, y - 7 * S, 2 * S, 5 * S); G.fillRect(x - 3 * S, y - 7 * S, 6 * S, 2 * S);
    });
  });
  C.hooks.enter.push(map => {
    const list = (S0().broken || []).map(id => FIXABLE.find(f => f.id === id)).filter(f => f && f.map === map);
    if (list.length) setTimeout(() => C.toast("Tem coisa quebrada aqui: " + list.map(f => f.name).join(", ") + ". Procure a chave inglesa."), 400);
    return false;
  });
})(window.EX);
