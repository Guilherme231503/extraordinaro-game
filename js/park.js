/* Extraordinário: Parque Galáxia, um parque de diversões original
   (montanha-russa, roda-gigante, carrossel, bate-bate, torre, barracas, mascote e desfile com fogos). */
(function (EX) {
  "use strict";
  const C = EX.core, N = EX.NAMES, art = EX.art;
  const S0 = () => C.st;
  const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)];
  const byId = id => C.npcs.find(n => n.id === id);
  const mini = (k, o) => EX.mini.play(k, o);
  const PARK = "parque_diversoes";

  /* ---------- Blocos ---------- */
  "ъыэюжшщь".split("").forEach(c => { if (c !== "я") C.SOLID.add(c); });
  art.PROPS.add("ы"); art.PROPS.add("ю");
  const prev = art.extra;
  art.extra = function (ch, r, px, v) {
    switch (ch) {
      case "ъ": r(0, 0, 16, 16, "#7ab05a"); px([[2, 3], [3, 2], [10, 7], [11, 6], [5, 12], [13, 13]], "#5f9a48"); return true;
      case "ы": r(7, 8, 2, 8, "#6a4428"); r(1, 1, 14, 8, "#c09a20"); r(2, 2, 12, 6, "#f2d43a"); r(2, 4, 12, 2, "#e04848"); return true;
      case "э": for (let x = 0; x < 16; x += 4) { r(x, 0, 2, 7, "#e04848"); r(x + 2, 0, 2, 7, "#f4f4f4"); } r(0, 7, 16, 1, "#a02828"); r(1, 7, 1, 3, "#6a4428"); r(14, 7, 1, 3, "#6a4428"); r(0, 10, 16, 6, "#a8743e"); r(0, 10, 16, 2, "#c08a50"); px([[4, 12], [8, 13], [12, 12]], "#f2d43a"); return true;
      case "ю": r(7, 3, 2, 4, "#9aa0aa"); r(1, 0, 14, 4, "#f07aa8"); r(1, 0, 14, 1, "#f4a8c8"); r(2, 7, 12, 7, "#f4f4f4"); r(2, 9, 12, 2, "#e04848"); r(3, 13, 3, 3, "#2a2a30"); r(10, 13, 3, 3, "#2a2a30"); return true;
      case "я": r(0, 0, 16, 16, "#e8c8a0"); r(0, 7, 16, 1, "#d4b08a"); r(0, 15, 16, 1, "#d4b08a"); r(v % 2 ? 4 : 10, 0, 1, 7, "#d4b08a"); r(v % 2 ? 12 : 2, 8, 1, 7, "#d4b08a"); return true;
      case "ж": r(0, 0, 16, 16, "#f0b8c8"); for (let y = 3; y < 16; y += 4) r(0, y, 16, 1, "#d898aa"); if (v === 1 || v === 3) { r(5, 3, 6, 8, "#d898aa"); r(6, 4, 4, 7, "#7ab0e8"); r(6, 4, 4, 2, "#a8d0f0"); } return true;
      case "ш": r(0, 0, 16, 16, "#9ccbe8"); for (let i = 0; i < 8; i++) r(8 - i, 3 + i * 1.6, i * 2, 2, i % 2 ? "#3a5ac0" : "#4a6ad0"); r(8, 0, 1, 4, "#9aa0aa"); r(9, 0, 4, 2, "#f2d43a"); return true;
      case "щ": r(0, 0, 16, 16, "#f0b8c8"); r(3, 3, 10, 13, "#7a3a5a"); r(4, 2, 8, 2, "#7a3a5a"); r(4, 4, 8, 12, "#9a4a72"); r(7, 4, 2, 12, "#7a3a5a"); r(10, 10, 1, 1, "#f2d43a"); return true;
      case "ь": r(0, 0, 16, 16, "#5a5e6a"); r(0, 0, 16, 1, "#6a6e7a"); r(0, 0, 1, 16, "#6a6e7a"); return true;
    }
    return prev ? prev(ch, r, px, v) : false;
  };

  /* ---------- Mapa ---------- */
  function buildPark() {
    const W = 40, H = 28, g = Array.from({ length: H }, () => new Array(W).fill("g"));
    const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) g[y][x] = c; };
    const fill = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c); };
    fill(0, 0, W - 1, 0, "t"); fill(0, 0, 0, H - 2, "t"); fill(W - 1, 0, W - 1, H - 2, "t");
    fill(1, 26, W - 2, 26, "f"); fill(0, 27, W - 1, 27, "=");
    // caminhos
    fill(18, 7, 22, 26, "я"); fill(2, 12, 37, 13, "я"); fill(4, 21, 36, 21, "я"); fill(4, 12, 5, 21, "я"); fill(34, 12, 35, 21, "я");
    fill(14, 14, 26, 19, "я");
    // torre das estrelas
    fill(16, 1, 23, 1, "ш"); fill(16, 2, 23, 6, "ж"); set(19, 6, "щ"); set(20, 6, "щ");
    // brinquedos grandes (o desenho animado é feito por cima)
    fill(2, 2, 14, 10, "ъ"); set(8, 11, "ы");
    fill(26, 2, 36, 10, "ъ"); set(31, 11, "ы");
    fill(7, 15, 11, 19, "ъ"); set(9, 20, "ы");
    fill(26, 15, 34, 19, "ь"); set(30, 20, "ы");
    // barracas, carrinhos de comida, fonte
    set(15, 14, "э"); set(16, 14, "э"); set(23, 14, "э"); set(24, 14, "э");
    set(16, 20, "ю"); set(24, 20, "ю"); set(14, 11, "ю");
    set(19, 16, "{"); set(20, 16, "{"); set(19, 17, "{"); set(20, 17, "{");
    [[17, 12], [23, 12], [17, 21], [23, 21], [6, 13], [33, 13]].forEach(([x, y]) => set(x, y, "l"));
    [[15, 9], [24, 9], [13, 16], [25, 18], [14, 19]].forEach(([x, y]) => set(x, y, "q"));
    [[2, 15], [3, 23], [12, 24], [27, 23], [37, 15], [36, 24], [8, 23], [31, 24], [25, 3], [15, 3]].forEach(([x, y]) => set(x, y, "t"));
    [[2, 18], [6, 24], [16, 24], [24, 24], [33, 23], [37, 19]].forEach(([x, y]) => set(x, y, "*"));
    set(20, 27, "}");
    return g.map(r => r.join(""));
  }
  EX.MAPS[PARK] = { name: "Parque Galáxia", interior: false, floor: "я", rows: buildPark(), warps: [] };

  /* ---------- Brinquedos animados (desenhados por cima do mapa) ---------- */
  C.hooks.decor.push((g, m, T) => {
    if (m.id !== PARK) return;
    const t = performance.now() / 1000, S = C.S;
    const night = (() => { const h = (S0().time.min % 1440) / 60; return h >= 18.5 || h < 6; })();
    // montanha-russa: trilho oval com morros e um trem andando
    const cx = 8.5 * T, cy = 6.5 * T, rx = 5.6 * T, ry = 3.4 * T;
    const pt = a => [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry - Math.max(0, Math.sin(a * 3)) * 1.2 * T];
    g.strokeStyle = "#8a909a"; g.lineWidth = S;
    for (let a = 0; a < Math.PI * 2; a += 0.35) { const [x, y] = pt(a); g.beginPath(); g.moveTo(x, y); g.lineTo(x, cy + Math.sin(a) * ry + 1.4 * T); g.stroke(); }
    g.strokeStyle = "#c0303a"; g.lineWidth = 2 * S; g.beginPath();
    for (let a = 0; a <= Math.PI * 2 + .05; a += 0.05) { const [x, y] = pt(a); a === 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
    g.stroke();
    for (let k = 0; k < 3; k++) { const [x, y] = pt(t * 0.9 - k * 0.22); g.fillStyle = ["#f2d43a", "#3a7ad0", "#5aa04a"][k]; g.fillRect(x - 5 * S, y - 6 * S, 10 * S, 6 * S); g.fillStyle = "#f2c9b0"; g.fillRect(x - 2 * S, y - 9 * S, 4 * S, 3 * S); }
    // roda-gigante girando
    const fx = 31.5 * T, fy = 6 * T, R = 3.7 * T;
    g.strokeStyle = "#7a8490"; g.lineWidth = 2 * S;
    g.beginPath(); g.moveTo(fx - 2 * T, 10.8 * T); g.lineTo(fx, fy); g.lineTo(fx + 2 * T, 10.8 * T); g.stroke();
    g.strokeStyle = "#c8ccd4"; g.lineWidth = S; g.beginPath(); g.arc(fx, fy, R, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 8; i++) {
      const a = t * 0.35 + i * Math.PI / 4, x = fx + Math.cos(a) * R, y = fy + Math.sin(a) * R;
      g.beginPath(); g.moveTo(fx, fy); g.lineTo(x, y); g.stroke();
      g.fillStyle = ["#e04848", "#f2d43a", "#3a7ad0", "#5aa04a"][i % 4]; g.fillRect(x - 4 * S, y, 8 * S, 7 * S); g.fillStyle = "#cfe6f2"; g.fillRect(x - 3 * S, y + S, 6 * S, 3 * S);
      if (night) { g.fillStyle = "rgba(255,230,140,.9)"; g.fillRect(x - S, y - S, 2 * S, 2 * S); }
    }
    g.fillStyle = "#f2d43a"; g.fillRect(fx - 2 * S, fy - 2 * S, 4 * S, 4 * S);
    // carrossel com cavalinhos subindo e descendo
    const kx = 9.5 * T, ky = 17.6 * T;
    g.fillStyle = "#c8a070"; g.beginPath(); g.ellipse(kx, ky + T, 2.4 * T, 1.1 * T, 0, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 6; i++) {
      const a = t * 0.8 + i * Math.PI / 3, x = kx + Math.cos(a) * 1.8 * T, y = ky + T + Math.sin(a) * 0.7 * T, bob = Math.sin(t * 3 + i) * 2 * S;
      g.fillStyle = "#e8e0d0"; g.fillRect(x - S / 2, y - 2.4 * T, S, 2.4 * T);
      g.fillStyle = ["#f4f4f4", "#f2a43a", "#c8a070"][i % 3]; g.fillRect(x - 5 * S, y - 9 * S + bob, 10 * S, 5 * S); g.fillRect(x + 3 * S, y - 12 * S + bob, 3 * S, 4 * S);
    }
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#e04848" : "#f4f4f4"; g.beginPath(); g.moveTo(kx, ky - 2.6 * T); g.lineTo(kx - 2.6 * T + i * 0.65 * T, ky - 1.2 * T); g.lineTo(kx - 2.6 * T + (i + 1) * 0.65 * T, ky - 1.2 * T); g.fill(); }
    // carrinhos de bate-bate rodando na pista
    for (let i = 0; i < 4; i++) {
      const x = (30.5 + Math.cos(t * (0.6 + i * 0.13) + i * 2) * 3.6) * T, y = (17.5 + Math.sin(t * (0.8 + i * 0.1) + i) * 1.6) * T;
      g.fillStyle = ["#e04848", "#3a7ad0", "#5aa04a", "#f2d43a"][i]; g.fillRect(x - 6 * S, y - 4 * S, 12 * S, 8 * S); g.fillStyle = "#f4f4f4"; g.fillRect(x - 4 * S, y - 3 * S, 8 * S, 3 * S);
    }
  });

  /* ---------- Cutscenes dos brinquedos ---------- */
  const Rr = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const spr = (g, look, dir, f, x, y, s = 2) => { const c = art.sprite(look, dir, f); g.drawImage(c, Math.round(x), Math.round(y), 16 * s, c.height * s); };
  const vig = (lines, draw) => C.playCutscene([{ text: lines, draw }]);
  const RIDE = {
    coaster(g, t) {
      Rr(g, 0, 0, 200, 112, "#9ccbe8");
      for (let i = 0; i < 5; i++) Rr(g, ((i * 60 - t * 20) % 260 + 260) % 260 - 30, 14 + (i % 2) * 8, 26, 6, "#ffffff");
      g.strokeStyle = "#c0303a"; g.lineWidth = 3; g.beginPath();
      for (let x = 0; x <= 200; x += 4) { const y = 70 - Math.sin((x + t * 90) / 30) * 26; x === 0 ? g.moveTo(x, y) : g.lineTo(x, y); }
      g.stroke();
      const y = 70 - Math.sin((100 + t * 90) / 30) * 26;
      spr(g, C.heroLook(), "right", 0, 86, y - 36, 1.2);
      const d = byId("dad"); if (d && S0().rideWith === "dad") spr(g, d.look, "right", 0, 100, y - 40, 1.2);
      Rr(g, 82, y - 16, 38, 14, "#f2d43a"); Rr(g, 82, y - 16, 38, 3, "#c09a20"); Rr(g, 86, y - 3, 6, 4, "#2a2a30"); Rr(g, 110, y - 3, 6, 4, "#2a2a30");
      for (let i = 0; i < 6; i++) Rr(g, 20 + i * 8, y - 10 + (i % 3) * 4, 10, 1, "rgba(255,255,255,.8)");
    },
    ferris(g, t) {
      const h = (S0().time.min % 1440) / 60, night = h >= 18.5;
      Rr(g, 0, 0, 200, 112, night ? "#141c40" : "#f0b878");
      for (let i = 0; i < 14; i++) { const x = i * 15, hh = 20 + (i * 37) % 30; Rr(g, x, 112 - hh, 13, hh, night ? "#2a3050" : "#8a5844"); if (night) Rr(g, x + 4, 112 - hh + 6, 3, 3, "#f2d48a"); }
      Rr(g, 60, 26, 80, 50, "#3a7ad0"); Rr(g, 64, 30, 72, 30, "#cfe6f2");
      spr(g, C.heroLook(), "down", 0, 74, 34, 1.4);
      const m = byId("mom"); if (m && S0().rideWith === "mom") spr(g, m.look, "down", 0, 104, 30, 1.4);
      Rr(g, 98, 0, 4, 26, "#7a8490");
    },
    carousel(g, t) {
      Rr(g, 0, 0, 200, 112, "#f4e0c0");
      for (let i = 0; i < 10; i++) { Rr(g, i * 20, 0, 10, 24, "#e04848"); Rr(g, i * 20 + 10, 0, 10, 24, "#f4f4f4"); }
      Rr(g, 0, 90, 200, 22, "#c8a070");
      for (let i = 0; i < 4; i++) {
        const x = ((i * 60 - t * 40) % 240 + 240) % 240 - 20, bob = Math.sin(t * 3 + i) * 6;
        Rr(g, x + 14, 24, 2, 66, "#e8c070"); Rr(g, x, 56 + bob, 34, 16, ["#f4f4f4", "#f2a43a", "#c8a070", "#9a5ac0"][i]); Rr(g, x + 26, 46 + bob, 10, 14, ["#f4f4f4", "#f2a43a", "#c8a070", "#9a5ac0"][i]);
        if (i === 1) spr(g, C.heroLook(), "right", 0, x + 6, 22 + bob, 1.3);
      }
    },
    tower(g, t) {
      const k = Math.min(1, t / 4);
      Rr(g, 0, 0, 200, 112, "#9ccbe8");
      for (let i = 0; i < 20; i++) Rr(g, (i * 23) % 200, 112 - 30 + k * 40 + (i % 4) * 4, 8, 30, ["#3f8a3f", "#e04848", "#f2d43a", "#3a7ad0"][i % 4]);
      Rr(g, 0, 70 + k * 40, 200, 60, "#7ab05a");
      Rr(g, 80, 30, 40, 40, "#f0b8c8"); Rr(g, 84, 34, 32, 22, "#cfe6f2");
      spr(g, C.heroLook(), "down", 0, 92, 34, 1.2);
    },
    photo(g, t) {
      Rr(g, 0, 0, 200, 112, "#f0b8c8"); for (let i = 0; i < 20; i++) Rr(g, (i * 31) % 200, (i * 17) % 112, 3, 3, "#f2d43a");
      spr(g, C.heroLook(), "down", 0, 70, 30, 2);
      // mascote Cometinha: uma estrela amarela sorridente
      const bx = 110, by = 26;
      Rr(g, bx + 10, by, 12, 12, "#f2d43a"); Rr(g, bx, by + 12, 32, 12, "#f2d43a"); Rr(g, bx + 6, by + 24, 20, 14, "#f2d43a"); Rr(g, bx + 2, by + 38, 10, 10, "#f2d43a"); Rr(g, bx + 20, by + 38, 10, 10, "#f2d43a");
      Rr(g, bx + 10, by + 16, 3, 3, "#2b1d16"); Rr(g, bx + 19, by + 16, 3, 3, "#2b1d16"); Rr(g, bx + 12, by + 22, 8, 2, "#c0303a");
      if (t > 1.2 && t < 1.5) Rr(g, 0, 0, 200, 112, "rgba(255,255,255,.85)");
    }
  };

  /* ---------- Visitantes e mascote ---------- */
  const prevExtra = EX.EXTRA_NPCS;
  EX.EXTRA_NPCS = function (h) {
    const list = prevExtra ? prevExtra(h) : [];
    const skins = ["light", "tan", "brown", "dark"], hairs = ["dark", "black", "blond", "red", "auburn"], tops = ["#e04848", "#3a7ad0", "#5aa04a", "#f2d43a", "#9a5ac0", "#f28a3a", "#2aa0a0", "#e05a8a"];
    const spots = [[12, 13], [28, 12], [20, 22], [10, 21], [30, 21], [21, 9], [16, 17], [24, 16], [6, 16], [34, 16]];
    spots.forEach(([x, y], i) => {
      const top = tops[i % tops.length];
      list.push(h.mkNPC({ id: "visitor" + i, name: pick(["Visitante", "Turista", "Criança", "Família"]) + " " + (i + 1), visitor: true,
        look: h.L({ skin: skins[i % 4], hairColor: hairs[i % 5], styles: [i % 3 ? "short" : "long"], top: { R: top, r: top, G: "#f4f4f4" }, tall: i % 3 }),
        pers: { gentil: .4 + (i % 5) * .12, energia: .7, social: .3 + (i % 4) * .15, rigor: .3, humor: .5 + (i % 3) * .15 },
        schedule: hr => (hr >= 9 && hr < 22) ? h.at(PARK, x, y, "play", "down") : null }));
    });
    list.push(h.mkNPC({ id: "mascot", name: "Cometinha (a mascote)", look: h.L({ skin: "light", hairColor: "blond", styles: ["short"], top: { R: "#f2d43a", r: "#c09a20", G: "#f2d43a", logo: "#e04848" }, pants: { B: "#f2d43a" }, shoes: { W: "#c09a20" }, costume: { overlay: "dino", pal: { C: "#f2d43a", c: "#c09a20", W: "#ffffff" }, top: { R: "#f2d43a", r: "#c09a20", G: "#fff4a0" }, pants: { B: "#f2d43a" }, shoes: { W: "#c09a20" } }, tall: 2 }),
      pers: { gentil: 1, energia: .9, social: 1, rigor: 0, humor: 1 }, schedule: hr => (hr >= 9 && hr < 22) ? h.at(PARK, 22, 15, "play", "down") : null }));
    return list;
  };

  /* ---------- Interações ---------- */
  const rideAt = (x, y) => (x === 8 && y === 11) ? "coaster" : (x === 31 && y === 11) ? "ferris" : (x === 9 && y === 20) ? "carousel" : (x === 30 && y === 20) ? "bumper" : null;
  const RIDE_NAME = { coaster: "Montanha-Russa Cometa", ferris: "Roda-Gigante Lua Cheia", carousel: "Carrossel Estelar", bumper: "Carrinhos de Bate-Bate" };
  C.TILE_LABEL["ы"] = () => { const f = C.frontTile(), k = rideAt(f.x, f.y); return k ? "Entrar: " + RIDE_NAME[k] : "Placa"; };
  C.TILE_ACT["ы"] = (x, y) => ride(rideAt(x, y));
  async function ride(kind, withWho) {
    const s = S0();
    if (!kind) return;
    s.rideWith = withWho || null;
    if (kind === "coaster") {
      const c = await C.choose(null, "Montanha-Russa Cometa. Onde você quer sentar?", ["Na frente!", "No meio", "Melhor não ir"]);
      if (c === 2) return C.say(null, "Tudo bem. Ver de baixo também é divertido.");
      await vig(c === 0 ? ["Você sobe devagar... clec, clec, clec...", "E DESCE! Seu estômago fica lá em cima. Você grita e ri ao mesmo tempo."] : ["O carrinho sobe, desce e faz uma curva enorme.", "Quando para, você já quer ir de novo."], RIDE.coaster);
      C.addStat("mood", c === 0 ? 16 : 12); C.addStat("energy", -6);
    } else if (kind === "ferris") {
      await vig(["A cabine sobe devagar. Lá do alto, dá pra ver a cidade inteira.", "Daqui de cima, todo mundo parece do mesmo tamanho."], RIDE.ferris);
      C.addStat("mood", 12);
    } else if (kind === "carousel") {
      await vig(["Você escolhe o cavalinho laranja. Ele sobe e desce no ritmo da musiquinha.", "É brinquedo de criança pequena? Talvez. Mas é ótimo."], RIDE.carousel);
      C.addStat("mood", 8);
    } else if (kind === "bumper") {
      const sc = await mini("bumper");
      C.addStat("mood", 8 + Math.round(sc * 10)); C.addStat("energy", -5);
      if (withWho === "sis") await C.say(N.sis, sc > .5 ? "Tá, você ganhou. Mas só porque eu deixei!" : "Hahaha! Ninguém me vence no bate-bate!");
    }
    C.passTime(15);
    s.flags["ride_" + kind] = true;
    C.log("Foi no brinquedo: " + RIDE_NAME[kind]);
    if (withWho) { C.addRel(withWho, 6); S0().story.family++; }
  }
  C.TILE_LABEL["щ"] = "Elevador da Torre das Estrelas";
  C.TILE_ACT["щ"] = async () => {
    await vig(["O elevador sobe até o topo da Torre das Estrelas...", "...e despenca! Por um segundo, você flutua como um astronauta."], RIDE.tower);
    C.addStat("mood", 14); C.passTime(15); S0().flags.ride_tower = true; C.log("Foi no Elevador da Torre");
  };
  const stallAt = x => x <= 16 ? "ring" : "ducks";
  C.TILE_LABEL["э"] = () => S0().map === PARK ? (stallAt(C.frontTile().x) === "ring" ? "Barraca das Argolas ($2)" : "Pescaria de Patinhos ($2)") : "Barraca";
  C.TILE_ACT["э"] = async x => {
    const s = S0();
    if (s.money < 2) return C.say("Moço da barraca", "São dois dólares a ficha, campeão.");
    s.money -= 2; C.sfx("coin");
    const kind = stallAt(x);
    const sc = await mini(kind === "ring" ? "ringtoss" : "ducks");
    C.passTime(10);
    if ((kind === "ring" && sc >= .6) || (kind === "ducks" && sc >= 1)) {
      const prize = pick(["plush_star", "plush_rocket", "plush_dog"]);
      s.gadgets.push(prize); C.sfx("heart"); C.addStat("mood", 12); C.log("Ganhou um prêmio: " + EX.GADGETS[prize].name);
      return C.say("Moço da barraca", "Temos um vencedor! Escolhi este aqui pra você: " + EX.GADGETS[prize].name + ".");
    }
    C.addStat("mood", 2);
    return C.say("Moço da barraca", "Quase! Quer tentar de novo?");
  };
  EX.GADGETS.plush_star = { name: "Pelúcia de estrela", desc: "Macia. Brilha no escuro." };
  EX.GADGETS.plush_rocket = { name: "Pelúcia de foguete", desc: "Tem um astronauta de feltro na janelinha." };
  EX.GADGETS.plush_dog = { name: "Pelúcia de cachorrinho", desc: "Parece a " + N.dog + "." };
  const CART = x => x === 16 ? ["Algodão-doce", 3, 8, 12] : x === 24 ? ["Pipoca doce", 3, 12, 8] : ["Cachorro-quente", 4, 35, 6];
  C.TILE_LABEL["ю"] = () => { const f = C.frontTile(); return S0().map === PARK ? "Comprar " + CART(f.x)[0] + " ($" + CART(f.x)[1] + ")" : "Carrinho de comida"; };
  C.TILE_ACT["ю"] = async x => {
    const s = S0(), [name, price, hunger, mood] = CART(x);
    if (s.money < price) return C.say(null, "Você não tem dinheiro suficiente para " + name.toLowerCase() + ".");
    s.money -= price; C.sfx("coin");
    const sc = await mini("eat", { food: name === "Cachorro-quente" ? "burger" : "icecream", label: name, bites: 3 });
    C.addStat("hunger", hunger); C.addStat("mood", mood + Math.round(sc * 4)); C.passTime(10); C.log("Comeu " + name.toLowerCase() + " no parque");
  };
  C.TALK.mascot = async n => {
    const s = S0();
    const c = await C.choose(n.name, "(A Cometinha abre os braços e faz uma dancinha.)", ["Tirar uma foto juntos", "Dar um abraço", "Tchau, Cometinha!"]);
    if (c === 0) { await vig(["Xiiis! A Cometinha faz chifrinho em você na hora do flash.", "A foto vai direto pra geladeira de casa."], RIDE.photo); C.addStat("mood", 10); s.flags.mascotPhoto = true; C.log("Tirou foto com a Cometinha"); return; }
    if (c === 1) { C.addStat("mood", 6); C.bubble(n, "heart", 2); return C.say(null, "Ela te abraça sem nem olhar pro seu rosto. Só abraça. Do jeito certo."); }
  };
  C.hooks.setup.push(() => {
    C.npcs.filter(n => n.visitor).forEach((n, i) => {
      C.TALK[n.id] = async v => {
        const s = S0(), stare = v.pers.gentil < .55 && !s.flags["stare_" + v.id];
        if (stare) {
          s.flags["stare_" + v.id] = true;
          const c = await C.choose(null, `${v.name} fica te encarando sem disfarçar.`, ["Acenar e sorrir", "Encarar de volta, sério", "Puxar o capuz e sair"]);
          if (c === 0) { C.addStat("mood", 4); return C.say(v.name, "(Fica sem graça e acena de volta.) ...Oi! Desculpa."); }
          if (c === 1) { C.addStat("mood", 1); return C.say(v.name, "(Desvia o olhar rapidinho.)"); }
          C.addStat("mood", -4); return;
        }
        return C.say(v.name, pick(["Já foi na montanha-russa? Eu fui três vezes!", "A fila do algodão-doce tá enorme.", "Esse parque é o melhor do mundo.", "Viu a Cometinha? Ela dança muito!", "Meu irmão vomitou no carrossel. Não vai lá."]));
      };
    });
    // família no parque
    const spots = { mom: [13, 21, "ferris"], dad: [22, 12, "coaster"], sis: [27, 21, "bumper"] };
    Object.keys(spots).forEach(id => {
      const n = byId(id); if (!n) return;
      const orig = n.schedule;
      n.schedule = (h, wd, s) => (s.trip === s.time.day && s.tripPlace === "parque" && h < 22) ? C.at(PARK, spots[id][0], spots[id][1], "play", "down") : orig(h, wd, s);
    });
  });
  ["mom", "dad", "sis"].forEach(id => {
    const prevTalk = C.TALK[id];
    C.TALK[id] = async n => {
      const s = S0();
      if (s.map === PARK) {
        const kind = { mom: "ferris", dad: "coaster", sis: "bumper" }[id];
        const invite = { mom: "Vamos na roda-gigante juntos? Quero ver a cidade lá de cima com você.", dad: "Montanha-russa? Eu vou na frente. Se eu gritar, finge que não ouviu.", sis: "Bate-bate! Aposto que eu te destruo." }[id];
        const opts = ["Bora!", "Agora não"]; if (id === "dad") opts.push("Vamos voltar pra casa");
        const c = await C.choose(n.name, invite, opts);
        if (c === 0) return ride(kind, id);
        if (c === 2) return endPark();
        return;
      }
      return prevTalk(n);
    };
  });

  /* ---------- Viagem: o pai oferece o passeio no fim de semana ---------- */
  const storyDad = C.TALK.dad;
  C.TALK.dad = async n => {
    const s = S0(), h = C.hour();
    if (n.act !== "sleep" && s.map !== PARK && s.map !== "chacara" && C.weekend(s.time.wd) && h >= 8 && h < 13 && !s.flags["trip" + s.time.day] && s.time.day !== 10) {
      const c = await C.choose(n.name, "Dia de passeio! Pra onde a família vai hoje?", ["Chácara: pescar e fazer piquenique", "Parque Galáxia: brinquedos!", "Hoje não, pai", "Outra coisa..."]);
      if (c === 0) return EX.story.startTrip();
      if (c === 1) return startPark();
      if (c === 2) { s.flags["trip" + s.time.day] = true; return C.say(n.name, "Tudo bem, fica pra próxima!"); }
      return EX.story.origDad(n);
    }
    return storyDad(n);
  };
  async function startPark() {
    const s = S0();
    s.flags["trip" + s.time.day] = true; s.trip = s.time.day; s.tripPlace = "parque";
    await vig(["\"Parque Galáxia, aí vamos nós!\", grita seu pai ao volante.", "Da estrada já dá pra ver a roda-gigante girando lá longe."], EX.story.SCENES.car("farm"));
    C.changeMap(PARK, 20, 25, "up");
    if (s.time.min % 1440 < 600) s.time.min = s.time.min - (s.time.min % 1440) + 600;
    C.npcs.forEach(n => { n.thinkT = 0; if (["mom", "dad", "sis"].includes(n.id)) n.map = null; });
    await C.say(N.dad, "Pulseiras pra todo mundo! Com elas, os brinquedos são liberados. Barracas e comida são por sua conta, hein?");
    C.log("Passeio em família no Parque Galáxia");
    C.toast("Parque Galáxia! Placas amarelas = brinquedos. A torre também tem um elevador. À noite tem desfile com fogos.");
  }
  async function endPark() {
    const s = S0();
    await vig(["No carro, você abraça seu prêmio e cochila antes da primeira esquina."], EX.story.SCENES.car("home"));
    s.trip = null; s.tripPlace = null;
    C.changeMap("casa_terreo", 7, 9, "up");
    C.npcs.forEach(n => { n.thinkT = 0; if (["mom", "dad", "sis"].includes(n.id)) n.map = null; });
  }
  C.TILE_ACT["}"] = (orig => async (x, y) => {
    if (S0().map === PARK) { const c = await C.choose(null, "Voltar pra casa agora?", ["Voltar pra casa", "Ficar mais um pouco"]); if (c === 0) return endPark(); return; }
    return orig(x, y);
  })(C.TILE_ACT["}"]);
  // desfile com fogos às 20h, volta pra casa às 21h30
  let lastM = -1;
  C.hooks.frame.push(() => {
    const s = S0(), m = Math.floor(s.time.min) % 1440;
    if (m === lastM || s.map !== PARK) return;
    lastM = m;
    if (m === 1200) { C.toast("Começou o Desfile das Estrelas! Olhe pro céu."); EX.story.fireworks(90); }
    if (m >= 1290 && !C.ui.busy) C.scene(async () => { await C.say(N.dad, "Pessoal, o parque vai fechar. Hora de ir pra casa!"); await endPark(); });
  });
})(window.EX);
