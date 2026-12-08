/* Extraordinário: história e sistemas extras (escola, carona do pai, chácara, lojas, mochila, bicicleta,
   minigames nas ações, cutscenes, feriado com fogos, finais diferentes e códigos secretos). */
(function (EX) {
  "use strict";
  const C = EX.core, N = EX.NAMES, art = EX.art;
  const S0 = () => C.st;
  const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mini = (k, o) => EX.mini.play(k, o);
  const HOLIDAY = 10;
  const byId = id => C.npcs.find(n => n.id === id);
  const dayMin = () => Math.floor(S0().time.min) % 1440;
  const dayBase = () => S0().time.min - (S0().time.min % 1440);
  const schoolDay = () => { const s = S0(); return s.time.wd >= 1 && s.time.wd <= 5 && s.time.day !== HOLIDAY; };
  const local = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const HERO = () => S0().hero;

  /* ================= Preparação do estado ================= */
  C.hooks.setup.push(() => {
    const s = S0();
    s.gadgets = s.gadgets || [];
    s.school = s.school || { grades: [], attended: 0, missed: 0, done: {} };
    s.story = s.story || { fights: 0, helped: 0, family: 0 };
    s.flags.holidayToday = s.time.day === HOLIDAY;
    overrideSchedules();
    C.npcs.filter(n => n.shopKey).forEach(n => { C.TALK[n.id] = c => shopTalk(c.shopKey, c); });
    ["sofia", "davi", "nina", "theo"].forEach(id => { C.TALK[id] = kidTalk; });
    [0, 1, 2].forEach(i => { C.TALK["chicken" + i] = chickenTalk; });
  });

  /* ================= Agendas especiais (escola, chácara, feriado, vizinhos em casa) ================= */
  function overrideSchedules() {
    const wrap = (id, fn) => { const n = byId(id); if (!n) return; const orig = n.schedule; n.schedule = (h, wd, s) => { const r = fn(h, wd, s, n); return r === undefined ? orig(h, wd, s) : r; }; };
    const school = (cls, rec, lun) => (h, wd, s) => {
      if (!(wd >= 1 && wd <= 5) || s.time.day === HOLIDAY) return undefined;
      const m = s.time.min % 1440;
      if (m < 470 || m >= 900) return undefined;
      if (m < 570) return C.at("escola_dentro", cls[0], cls[1], "class", "up");
      if (m < 600) return C.at("escola", rec[0], rec[1], "play", "down");
      if (m < 690) return C.at("escola_dentro", cls[0], cls[1], "class", "up");
      if (m < 750) return C.at("escola_dentro", lun[0], lun[1], "eat", "up");
      return C.at("escola_dentro", cls[0], cls[1], "class", "up");
    };
    wrap("friend", school([4, 6], [12, 8], [9, 15]));
    wrap("bully", school([8, 6], [8, 10], [3, 15]));
    wrap("maya", school([6, 6], [6, 9], [8, 13]));
    // vizinhos: quando não estão na rua, estão em casa
    [["henderson", "casa_henderson"], ["kowalski", "casa_kowalski"], ["maya", "casa_ramirez"]].forEach(([id, map]) => {
      const n = byId(id); const orig = n.schedule;
      n.schedule = (h, wd, s) => { const a = orig(h, wd, s); if (a) return a; if (holidayParty(s, h)) return null; return C.at(map, id === "maya" ? 11 : 3, 4, "tv", "down"); };
    });
    // família: carona da escola, viagem para a chácara e festa do feriado
    const fam = { mom: [[13, 12], "picnic"], dad: [[21, 14], "fish"], sis: [[10, 15], "phone"] };
    ["mom", "dad", "sis"].forEach(id => wrap(id, (h, wd, s) => {
      if (s.trip === s.time.day && h < 18 && s.tripPlace !== "parque") return C.at("chacara", fam[id][0][0], fam[id][0][1], fam[id][1], "down");
      if (holidayParty(s, h)) return C.at("rua", { mom: 12, dad: 13, sis: 16 }[id], 13, "party", "down");
      if (id === "dad" && wd >= 1 && wd <= 5 && s.time.day !== HOLIDAY && s.time.min % 1440 >= 450 && s.time.min % 1440 < 480) return C.at("casa_terreo", 6, 9, "car", "down");
      return undefined;
    }));
    wrap("dog", (h, wd, s) => {
      if (s.trip === s.time.day && h < 18 && s.tripPlace !== "parque") return C.at("chacara", 16, 18, "idle");
      if (holidayParty(s, h)) return C.at("rua", 14, 15, "idle");
      return undefined;
    });
    ["henderson", "kowalski", "jamal", "kyle", "friend"].forEach((id, i) => wrap(id, (h, wd, s) => holidayParty(s, h) ? C.at("rua", 18 + i * 3, 15, "party", "down") : undefined));
    // Bruno só implica na escola durante o recreio e o almoço
    const b = byId("bully"), orig = b.special;
    b.special = n => {
      const m = dayMin();
      if (S0().map.startsWith("escola") && !((m >= 570 && m < 600) || (m >= 690 && m < 750))) return false;
      return orig(n);
    };
  }
  function holidayParty(s, h) { return s.time.day === HOLIDAY && h >= 18 && h < 23; }

  /* ================= Cutscenes curtas para as ações ================= */
  const R = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const spr = (g, look, dir, f, x, y, s = 2) => { const c = art.sprite(look, dir, f); g.drawImage(c, Math.round(x), Math.round(y), 16 * s, c.height * s); };
  const look = id => (byId(id) || {}).look;
  function vignette(lines, draw) { return C.playCutscene([{ text: Array.isArray(lines) ? lines : [lines], draw }]); }
  const SCENES = {
    shower(g, t) {
      R(g, 0, 0, 200, 112, "#cfe3ec"); for (let i = 0; i < 200; i += 12) R(g, i, 0, 1, 112, "#b6d0dc"); for (let j = 0; j < 112; j += 12) R(g, 0, j, 200, 1, "#b6d0dc");
      R(g, 90, 6, 20, 6, "#9aa0aa"); R(g, 98, 0, 4, 8, "#9aa0aa");
      spr(g, C.heroLook(), "down", 0, 84, 30);
      for (let i = 0; i < 26; i++) { const x = 82 + (i * 17) % 40, y = ((t * 120 + i * 23) % 100) + 10; R(g, x, y, 1, 4, "#7ab0e8"); }
      for (let i = 0; i < 5; i++) { g.globalAlpha = .35; g.fillStyle = "#ffffff"; g.beginPath(); g.arc(60 + i * 20 + Math.sin(t + i) * 6, 40 - (t * 8 + i * 10) % 40, 10, 0, 7); g.fill(); g.globalAlpha = 1; }
      R(g, 0, 0, 40, 112, "#7ab0d8"); R(g, 6, 0, 2, 112, "#5a90b8");
    },
    sleep(g, t) {
      R(g, 0, 0, 200, 112, "#141c40"); R(g, 0, 84, 200, 28, "#2a2440");
      R(g, 120, 14, 50, 40, "#2a3a6a"); R(g, 122, 16, 46, 36, "#0e1430"); R(g, 144, 16, 2, 36, "#2a3a6a");
      g.fillStyle = "#f4f0c8"; g.beginPath(); g.arc(156, 28, 7, 0, 7); g.fill(); g.fillStyle = "#0e1430"; g.beginPath(); g.arc(159, 26, 6, 0, 7); g.fill();
      [[128, 22], [134, 40], [162, 44], [126, 46]].forEach(([x, y], i) => { if ((Math.floor(t * 2) + i) % 3) R(g, x, y, 1, 1, "#ffffff"); });
      R(g, 30, 60, 80, 30, "#5a3a20"); R(g, 32, 58, 22, 10, "#f4f4f4");
      spr(g, C.heroLook(), "down", 0, 30, 40, 1.4);
      R(g, 32, 66, 76, 22, "#2f4f8a"); [[50, 72], [80, 78], [64, 82]].forEach(([x, y]) => R(g, x, y, 2, 2, "#f2d43a"));
      g.fillStyle = "#ffffff"; g.font = "10px 'Pixelify Sans', monospace"; g.fillText("z", 60 + Math.sin(t) * 3, 40 - (t * 6) % 20); g.fillText("Z", 70 + Math.sin(t + 1) * 3, 30 - (t * 6 + 8) % 20);
    },
    tv(g, t) {
      R(g, 0, 0, 200, 112, "#2a2238"); R(g, 0, 80, 200, 32, "#3a2a24");
      R(g, 60, 14, 80, 50, "#1a1a20"); const fl = 0.6 + Math.sin(t * 9) * 0.1; R(g, 64, 18, 72, 42, `rgba(90,150,230,${fl})`);
      R(g, 80, 30, 16, 16, "#f2d43a"); R(g, 104, 34 + Math.sin(t * 3) * 4, 14, 14, "#e04848");
      g.globalAlpha = .18; R(g, 40, 60, 120, 52, "#7ab0f0"); g.globalAlpha = 1;
      R(g, 50, 74, 100, 22, "#4f7a5a"); spr(g, C.heroLook(), "up", 0, 84, 48);
    },
    car(dest) {
      return (g, t) => {
        R(g, 0, 0, 200, 70, dest === "farm" ? "#9ccbe8" : dest === "home" ? "#f0b878" : "#bfe0f2");
        for (let i = 0; i < 8; i++) { const x = ((i * 40 - t * 60) % 240 + 240) % 240 - 20; if (dest === "farm") { R(g, x, 46, 10, 24, "#6a4428"); R(g, x - 10, 30, 30, 22, "#3f8a3f"); } else { R(g, x, 30 + (i % 3) * 6, 30, 40 - (i % 3) * 6, ["#8a5844", "#c06a50", "#7a8490"][i % 3]); R(g, x + 6, 38 + (i % 3) * 6, 6, 6, "#f2d48a"); } }
        R(g, 0, 70, 200, 42, "#4a4d55"); for (let i = 0; i < 10; i++) R(g, ((i * 30 - t * 120) % 300 + 300) % 300 - 20, 90, 14, 3, "#e8e2c0");
        const by = 66 + Math.sin(t * 12) * 1;
        R(g, 64, by - 18, 72, 20, "#c0303a"); R(g, 78, by - 30, 44, 14, "#c0303a"); R(g, 82, by - 28, 16, 10, "#8ab8d8"); R(g, 102, by - 28, 16, 10, "#8ab8d8");
        R(g, 74, by + 2, 14, 14, "#2a2a30"); R(g, 112, by + 2, 14, 14, "#2a2a30");
        const sp = Math.floor(t * 10) % 2; R(g, 79 + sp * 2, by + 7, 4, 4, "#9aa0aa"); R(g, 117 + sp * 2, by + 7, 4, 4, "#9aa0aa");
        R(g, 134, by - 12, 4, 4, "#f2d43a");
      };
    },
    cinema(g, t) {
      R(g, 0, 0, 200, 112, "#120e18"); R(g, 20, 8, 160, 60, "#0e1430");
      for (let i = 0; i < 30; i++) R(g, 20 + (i * 37) % 160, 8 + (i * 17) % 60, 1, 1, "#ffffff");
      const x = 40 + (t * 30) % 120; R(g, x, 34, 14, 4, "#c8ccd4"); R(g, x + 4, 30, 6, 12, "#c8ccd4");
      if (Math.floor(t * 4) % 2) { R(g, x + 14, 35, 40, 1, "#e04848"); R(g, 150, 20, 20, 1, "#48a0e0"); }
      for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { R(g, 14 + i * 20, 78 + r * 12, 14, 10, "#2a1e2e"); R(g, 17 + i * 20, 72 + r * 12, 8, 8, "#1a141e"); }
      spr(g, C.heroLook(), "up", 0, 92, 70, 1.2);
    },
    fireworks(g, t) {
      ["#0a0e26", "#10163a", "#161e4a"].forEach((c, i) => R(g, 0, i * 30, 200, 30, c)); R(g, 0, 90, 200, 22, "#1a2a1a");
      for (let k = 0; k < 4; k++) {
        const ph = (t * 0.8 + k * 0.27) % 1, cx = 30 + k * 46, cy = 30 + (k % 2) * 14, col = ["#f2d43a", "#e05a8a", "#5ad0f0", "#7ae07a"][k];
        if (ph < 0.25) R(g, cx, 90 - ph * 4 * (90 - cy), 1, 4, "#ffffff");
        else { const r = (ph - 0.25) * 40; g.globalAlpha = 1 - (ph - .25) / .75; for (let a = 0; a < 12; a++) R(g, cx + Math.cos(a / 12 * 6.28) * r, cy + Math.sin(a / 12 * 6.28) * r, 2, 2, col); g.globalAlpha = 1; }
      }
      const fam = [look("mom"), look("dad"), look("sis"), C.heroLook()];
      fam.forEach((l, i) => l && spr(g, l, "up", 0, 50 + i * 26, 60, 1.6));
    },
    picnic(g, t) {
      R(g, 0, 0, 200, 50, "#9ccbe8"); R(g, 0, 50, 200, 62, "#7ab05a");
      for (let y = 0; y < 30; y += 6) for (let x = 0; x < 90; x += 6) R(g, 55 + x, 66 + y, 6, 6, ((x + y) / 6) % 2 ? "#e04848" : "#f4f4f4");
      [look("mom"), look("dad"), look("sis")].forEach((l, i) => l && spr(g, l, "down", 0, 46 + i * 34, 34, 1.6));
      spr(g, C.heroLook(), "up", 0, 120, 56, 1.6);
      R(g, 96, 84, 10, 6, "#e8b060"); R(g, 108, 84, 8, 8, "#e04848");
      const d = art.dog(Math.floor(t * 6) % 2, false); g.drawImage(d, 20 + Math.sin(t) * 10, 80, 32, 24);
    },
    stars(g, t) {
      R(g, 0, 0, 200, 112, "#0a0e26");
      for (let i = 0; i < 90; i++) { const x = (i * 53) % 200, y = (i * 29) % 100; if ((i + Math.floor(t * 3)) % 9) R(g, x, y, 1, 1, i % 7 ? "#ffffff" : "#f2d48a"); }
      g.fillStyle = "#e8c070"; g.beginPath(); g.arc(150, 34, 12, 0, 7); g.fill(); R(g, 132, 33, 36, 2, "#c8a050");
      R(g, 70, 70, 40, 6, "#c8ccd4"); R(g, 86, 76, 4, 30, "#7a8490");
      spr(g, C.heroLook(), "right", 0, 46, 60, 1.6);
    }
  };

  /* ================= Rotina com minigames ================= */
  C.TILE_ACT.Y = async () => {
    const h = C.hour();
    if (h < 12 || h >= 18) {
      const score = await mini("brush");
      C.addStat("hygiene", 5 + Math.round(score * 20));
      C.passTime(6);
      if (h < 12) C.complete("teethAM"); else C.complete("teethPM");
      return C.say(null, score > .85 ? "Dentes brilhando! O dentista ia ficar orgulhoso." : score > .5 ? "Escovou direitinho. Dava pra caprichar mais um pouquinho." : "Hmm... ficou um pouco de sujeira. Amanhã você capricha.");
    }
    await C.fade(() => C.passTime(3));
    return C.say(null, "Você lavou o rosto na pia.");
  };
  C.TILE_ACT.Q = async () => {
    await vignette("Água quentinha caindo... você cantou uma música inteira debaixo do chuveiro.", SCENES.shower);
    C.passTime(20); S0().stats.hygiene = 100; C.addStat("mood", 5); C.complete("shower"); C.sfx("splash");
  };
  const MEAL_FOOD = { "café da manhã": ["pancake", "Panquecas"], "almoço": ["pasta", "Macarrão"], "jantar": ["soup", "Sopa"] };
  C.TILE_ACT.T = async () => {
    const s = S0(), meal = C.isMealTime();
    if (!meal) return C.say(null, "Não é hora de refeição agora. Café: 6h a 10h. Almoço: 11h a 14h. Jantar: 18h a 21h.");
    if (s.flags["meal_" + meal + s.time.day]) return C.say(null, "Você já comeu o " + meal + " hoje.");
    const fam = C.npcs.filter(n => ["mom", "dad", "sis"].includes(n.id) && n.map === s.map && (n.act === "eat" || n.act === "cook"));
    const [food, label] = MEAL_FOOD[meal];
    const score = await mini("eat", { food, label, bites: 4 });
    C.passTime(25);
    s.flags["meal_" + meal + s.time.day] = true; s.flags.dishesDirty = true;
    C.addStat("hunger", (fam.length ? 45 : 30) + Math.round(score * 15));
    if (meal === "café da manhã") C.complete("breakfast");
    if (fam.length) {
      fam.forEach(n => C.addRel(n.id, 2)); C.addStat("mood", 6); s.story.family++;
      C.log("Comeu o " + meal + " com a família");
      const n = pick(fam);
      return C.say(n.name, pick({ mom: ["Come tudo, hein? Tem mais.", "Você comeu tão bonitinho!"], dad: ["Por que o astronauta terminou o namoro? Ele precisava de espaço!", "Mastiga devagar, campeão."], sis: ["Não fala de boca cheia!", "Passa o suco?"] }[n.id] || ["Que bom comer junto."]));
    }
    C.log("Comeu o " + meal + " sozinho");
    return C.say(null, "Você esquentou umas sobras e comeu sozinho.");
  };
  C.TILE_ACT.j = async () => {
    const s = S0();
    if (!s.flags.dishesDirty) return C.say(null, "A pia está limpa. Ninguém sujou nada ainda.");
    const score = await mini("dishes");
    C.passTime(15); s.flags.dishesDirty = false; C.complete("dishes");
    const mom = C.npcs.find(n => n.id === "mom" && n.map === s.map);
    if (mom) { C.addRel("mom", 2 + Math.round(score * 3)); return C.say(mom.name, score > .7 ? "Brilhando! Obrigada, filho." : "Obrigada, filho! Ajudou muito."); }
  };
  C.TILE_ACT.X = async () => {
    const s = S0();
    const opts = ["Jogar Astro Salto no computador (20 min)", "Ler sobre o espaço (30 min)", "Deixar pra lá"];
    const c = await C.choose(null, "O computador do seu quarto.", opts);
    if (c === 0) { const sc = await mini("runner"); C.passTime(20); C.addStat("mood", 6 + Math.round(sc * 10)); C.log("Jogou videogame"); }
    if (c === 1) { await C.fade(() => C.passTime(30)); C.addStat("mood", 6); C.log("Leu sobre o espaço"); return C.say(null, pick(["Um dia em Vênus dura mais que um ano em Vênus.", "Os anéis de Saturno são feitos de gelo e poeira.", "As pegadas na Lua podem durar milhões de anos."])); }
  };
  C.TILE_ACT.V = async () => {
    const s = S0();
    const dad = C.npcs.find(n => n.id === "dad" && n.map === s.map && n.act === "tv");
    const c = await C.choose(null, dad ? N.dad + " está vendo um jogo na TV." : "A TV da sala.", dad ? ["Assistir junto com o pai (30 min)", "Deixar pra lá"] : ["Assistir desenho (30 min)", "Deixar pra lá"]);
    if (c !== 0) return;
    await vignette(dad ? "Vocês dois gritaram juntos no gol. O sofá quase quebrou." : "Um desenho sobre um robô que queria ser jardineiro. Você riu alto.", SCENES.tv);
    C.passTime(30); C.addStat("mood", 6);
    if (dad) { C.addRel("dad", 4); S0().story.family++; C.log("Viu TV com o pai"); } else C.log("Assistiu desenho");
  };

  // Antes de dormir: cena da noite (e, no feriado, o final do jogo)
  C.hooks.beforeSleep.push(async forced => {
    const s = S0();
    if (s.time.day >= HOLIDAY && !s.flags.endingDone) { await C.scene(playEnding); return false; }
    if (!forced) await vignette(pick(["O dia acabou. Lá fora, a rua fica quieta.", "Você fecha os olhos e pensa no espaço.", "Boa noite, " + HERO() + "."]), SCENES.sleep);
    return false;
  });
  C.hooks.sleep.push(() => {
    const s = S0();
    s.flags.holidayToday = s.time.day === HOLIDAY;
    s.trip = null; s.riding = null;
    setTimeout(() => {
      if (s.time.day === HOLIDAY) C.toast("Hoje é feriado da Independência! Não tem aula. À noite tem festa e fogos no parque.");
      else if (s.time.day === 3) C.toast("Hoje é o primeiro dia de aula! Seu pai te leva de carro às 7h40.");
      else if (schoolDay()) C.toast("Dia de escola. A carona do seu pai sai às 7h40.");
    }, 3200);
  });

  /* ================= Escola ================= */
  const PERIODS = [
    { from: 480, to: 570, kind: "class", subj: "Matemática" },
    { from: 570, to: 600, kind: "recess" },
    { from: 600, to: 690, kind: "class", subj: "Ciências" },
    { from: 690, to: 750, kind: "lunch" },
    { from: 750, to: 840, kind: "class", subj: wd => (wd % 2 ? "Educação Física" : "Arte") },
    { from: 840, to: 900, kind: "class", subj: "Leitura" }
  ];
  const periodNow = () => { const m = dayMin(); return PERIODS.findIndex(p => m >= p.from && m < p.to); };
  const subjOf = p => typeof p.subj === "function" ? p.subj(S0().time.wd) : p.subj;
  let lastMin = -1;
  C.hooks.frame.push(() => {
    const s = S0(), m = Math.floor(s.time.min);
    if (m === lastMin) return;
    lastMin = m;
    const dm = m % 1440;
    schoolTick(dm); tripTick(dm); holidayTick(dm); swimTick();
  });
  function schoolTick(m) {
    const s = S0(), d = s.time.day;
    if (!schoolDay()) return;
    const atSchool = s.map.startsWith("escola");
    if (!s.flags["ride" + d] && m >= 460 && m < 510 && (s.map === "casa_cima" || s.map === "casa_terreo") && !C.ui.busy) { s.flags["ride" + d] = true; C.scene(rideToSchool); return; }
    if (m === 510 && !atSchool && !s.flags["atschool" + d]) { s.school.missed++; C.toast("Você perdeu a carona e faltou à escola hoje."); C.log("Faltou à escola"); }
    if (!atSchool) return;
    const msgs = { 480: "Aula de Matemática na sala de aula!", 570: "Recreio! Todo mundo pro pátio.", 600: "Aula de Ciências na sala de aula.", 690: "Hora do almoço no refeitório.", 750: s.time.wd % 2 ? "Educação Física no ginásio! Fale com o Treinador Rocha." : "Aula de Arte na sala de aula.", 840: "Última aula: Leitura, na sala.", 900: "Fim da aula! Sua mãe está esperando no carro, na frente da escola." };
    if (msgs[m]) { C.toast(msgs[m]); C.sfx("select"); }
    if (m === 900) { const missed = PERIODS.filter((p, i) => p.kind === "class" && !s.school.done[d + "-" + i]).length; if (missed) { s.school.missed += missed; C.log(`Perdeu ${missed} aula(s)`); } }
    if (m >= 1080 && !C.ui.busy) { C.scene(async () => { await C.say("Mamãe (no celular)", "Filho, onde você está? Estou na frente da escola!"); await rideHome(); }); }
  }
  async function rideToSchool() {
    const s = S0(), first = !s.flags.firstSchoolDone;
    const dad = byId("dad");
    if (dad) { const t = C.freeAdjacent(C.player, dad); if (t) C.placeNear(dad, s.map, t.x, t.y); C.faceTo(dad, C.player); C.faceTo(C.player, dad); }
    await C.say(N.dad, first ? "Primeiro dia de aula, campeão! Pega a mochila que eu te levo." : pick(["Bora pra escola! Eu deixo você e sigo pro trabalho.", "Carona saindo! Pega a mochila.", "Vamos, que hoje eu tenho reunião cedo!"]));
    const c = await C.choose(HERO(), null, ["Vamos!", "Espera, ainda não tomei café..."]);
    if (c === 1 && !s.tasks.breakfast) { await C.say(N.dad, "Pega uma torrada e come no carro!"); C.addStat("hunger", 20); }
    await vignette(first ? ["Seu pai liga o rádio e canta desafinado o caminho inteiro.", "\"Vai dar tudo certo\", ele diz, olhando pelo retrovisor."] : pick(["Seu pai te deixa na escola e segue para o trabalho.", "No caminho, vocês contam quantos carros vermelhos passaram: onze."]), SCENES.car("school"));
    s.flags["atschool" + s.time.day] = true;
    C.changeMap("escola", 15, 13, "up");
    s.time.min = dayBase() + 475;
    if (first) {
      s.flags.firstSchoolDone = true;
      await C.say("Sr. Oliveira", `Você deve ser o ${HERO()}! Eu sou o diretor Oliveira. Seja muito bem-vindo à Escola Estrela do Norte.`);
      const r = await C.choose(HERO(), null, ["Obrigado. Tô meio nervoso.", "Oi. (Olhar pro chão)", "Essa escola tem aula de astronomia?"]);
      if (r === 0) await C.say("Sr. Oliveira", "Nervoso no primeiro dia é sinal de que é importante pra você. Isso é bom.");
      else if (r === 1) await C.say("Sr. Oliveira", "Tudo bem. Ninguém precisa falar muito no primeiro dia.");
      else { C.addStat("mood", 4); await C.say("Sr. Oliveira", "Não tem uma matéria só disso, mas a Profª Martins adora o espaço. Você vai se dar bem com ela."); }
      await C.say("Sr. Oliveira", "Sua sala é a primeira à esquerda, lá dentro. A aula começa às 8h. Sente-se numa carteira livre e fale comigo se precisar de qualquer coisa.");
    }
  }
  async function rideHome() {
    const s = S0();
    await vignette(pick([`Sua mãe pergunta como foi o dia. Você conta tudo, de ${pick(["matemática", "recreio", "almoço"])} em diante.`, "No carro, sua mãe aumenta o volume da música que vocês dois gostam."]), SCENES.car("home"));
    C.changeMap("casa_terreo", 7, 9, "up");
    if (s.time.min % 1440 < 920) s.time.min = dayBase() + 920;
    C.addRel("mom", 2);
  }
  C.TILE_LABEL["9"] = () => { const p = periodNow(); const P = PERIODS[p]; return (S0().map === "escola_dentro" && P && P.kind === "class" && schoolDay()) ? "Sentar e assistir à aula de " + subjOf(P) : "Carteira"; };
  C.TILE_ACT["9"] = async () => {
    const s = S0(), p = periodNow(), P = PERIODS[p];
    if (!schoolDay() || !P || P.kind !== "class") return C.say(null, "Não está tendo aula agora.");
    const key = s.time.day + "-" + p;
    if (s.school.done[key]) return C.say(null, "Você já fez essa aula.");
    const subj = subjOf(P);
    if (subj === "Educação Física") return C.say(null, "Hoje tem Educação Física no ginásio! Fale com o Treinador Rocha.");
    if (!s.flags.introDone) await classIntro();
    await C.say("Profª Martins", { "Matemática": "Turma, cadernos abertos! Hoje é dia de contas.", "Ciências": "Hoje vamos falar sobre o universo e a natureza!", "Arte": "Hora de pintar! Usem a imaginação.", "Leitura": "Vamos ler um trecho juntos e depois eu faço perguntas." }[subj]);
    let score;
    if (subj === "Arte") score = await mini("paint", { title: "Arte: pinte o foguete", shape: "rocket" });
    else score = await quiz(subj);
    finishClass(key, P, score, subj);
  };
  function finishClass(key, P, score, subj) {
    const s = S0();
    s.school.done[key] = true; s.school.grades.push(score); s.school.attended++;
    const nota = Math.round(score * 10);
    C.passTime(Math.max(0, dayBase() + P.to - s.time.min));
    C.addStat("mood", nota >= 7 ? 6 : nota >= 5 ? 1 : -4);
    C.log(`Aula de ${subj}: nota ${nota}`);
    C.toast(`Nota em ${subj}: ${nota}`);
    return C.say("Profª Martins", nota >= 8 ? "Excelente trabalho hoje!" : nota >= 5 ? "Muito bem! Continue assim." : "Não desanime, a gente revê isso amanhã.");
  }
  const SCIENCE = [
    ["Qual é o maior planeta do Sistema Solar?", ["Júpiter", "Saturno", "Terra"]],
    ["O que as plantas usam para produzir seu alimento?", ["A luz do Sol", "Areia", "Leite"]],
    ["Quantas pernas tem uma aranha?", ["Oito", "Seis", "Dez"]],
    ["Por que a Lua brilha à noite?", ["Ela reflete a luz do Sol", "Ela tem luz própria", "Ela é feita de queijo"]],
    ["Qual é o \"planeta vermelho\"?", ["Marte", "Vênus", "Netuno"]],
    ["A água ferve a quantos graus Celsius, ao nível do mar?", ["100", "50", "200"]],
    ["Qual é a estrela mais próxima da Terra?", ["O Sol", "Sirius", "A Estrela Polar"]],
    ["Os dinossauros viveram...", ["Há milhões de anos", "Há duzentos anos", "Nunca existiram"]]
  ];
  const READING = [
    ["\"Lia plantou uma semente. Choveu por três dias e nasceu um broto.\" Quantos dias choveu?", ["Três", "Um", "Sete"]],
    ["\"O gato de Tomás dorme na janela todas as tardes.\" Onde o gato dorme?", ["Na janela", "Na cama", "No telhado"]],
    ["\"Marina perdeu o ônibus, então foi de bicicleta.\" Como Marina foi?", ["De bicicleta", "De ônibus", "A pé"]],
    ["\"O farol acendia toda noite para guiar os barcos.\" Para que servia o farol?", ["Guiar os barcos", "Assustar as gaivotas", "Esquentar a praia"]]
  ];
  async function quiz(subj) {
    let right = 0;
    for (let i = 0; i < 3; i++) {
      let q, opts, correct;
      if (subj === "Matemática") {
        const a = 2 + Math.floor(rnd() * 9), b = 2 + Math.floor(rnd() * 9), mul = rnd() < .5;
        const ans = mul ? a * b : a + b;
        q = `Quanto é ${a} ${mul ? "×" : "+"} ${b}?`;
        const set = new Set([ans]); while (set.size < 3) set.add(ans + (Math.floor(rnd() * 7) - 3) || ans + 5);
        opts = [...set].map(String); correct = String(ans);
      } else {
        const pool = subj === "Ciências" ? SCIENCE : READING;
        const item = pool[Math.floor(rnd() * pool.length)];
        q = item[0]; opts = item[1].slice(); correct = item[1][0];
      }
      opts.sort(() => rnd() - .5);
      const c = await C.choose("Profª Martins", `Pergunta ${i + 1}: ${q}`, opts);
      if (opts[c] === correct) { right++; C.sfx("coin"); await C.say("Profª Martins", pick(["Isso mesmo!", "Correto!", "Muito bem!"])); }
      else { C.sfx("bump"); await C.say("Profª Martins", `Quase! A resposta era ${correct}.`); }
    }
    return right / 3;
  }
  async function classIntro() {
    const s = S0();
    s.flags.introDone = true;
    await C.say("Profª Martins", `Turma, hoje temos um aluno novo: ${HERO()}! Quer contar um pouco sobre você?`);
    const c = await C.choose(HERO(), null, ["Falar sobre o espaço e astronautas", "Só dizer o nome, baixinho", "Fazer uma piada sobre o próprio rosto", "Não dizer nada"]);
    if (c === 0) {
      await C.me("Eu gosto muito do espaço. Quando crescer, quero ser astronauta. Ou cientista. Ou os dois.");
      ["sofia", "davi", "nina"].forEach(id => C.addRel(id, 8)); C.addStat("mood", 6);
      await C.say("Davi", "(sussurrando) ...eu também gosto de espaço.");
    } else if (c === 1) {
      await C.me(`...Oi. Eu sou o ${HERO()}.`); C.addRel("sofia", 4);
      await C.say("Sofia", "(sorrindo) Oi, " + HERO() + "!");
    } else if (c === 2) {
      await C.me("Eu sei, eu sei: meu rosto é diferente. Mas relaxa, não é contagioso. Eu já perguntei pro médico.");
      const ok = rnd() < 0.7;
      if (ok) { ["nina", "theo", "sofia"].forEach(id => C.addRel(id, 10)); C.addStat("mood", 8); await C.say(null, "A turma inteira ri. Não de você: com você. Dá pra sentir a diferença."); }
      else { C.addStat("mood", -3); await C.say(null, "Silêncio. Alguém tosse lá no fundo. Bom... valeu a tentativa."); }
    } else { C.addStat("mood", -5); await C.say("Profª Martins", "Tudo bem, tem tempo. Seja bem-vindo!"); }
    if (C.bullyState() === "hostile" || C.bullyState() === "new") await C.say(N.bully, "(lá do fundo) Pfff...");
  }
  // Educação Física com o treinador; almoço com a Dona Cida
  C.TALK.coach = async n => {
    const s = S0(), p = periodNow(), P = PERIODS[p];
    if (schoolDay() && P && P.kind === "class" && subjOf(P) === "Educação Física") {
      const key = s.time.day + "-" + p;
      if (s.school.done[key]) return C.say(n.name, "Já correu hoje! Vai beber água.");
      await C.say(n.name, "Atenção, turma! Corrida de 60 metros. Em suas marcas!");
      const sc = await mini("sprint");
      C.addStat("energy", -12);
      return finishClass(key, P, sc, "Educação Física");
    }
    return C.say(n.name, pick(["Postura, garoto! Postura!", "Beber água é tão importante quanto treinar.", "Quem chega por último arruma os cones!"]));
  };
  C.TALK.lunchlady = async n => {
    const s = S0(), P = PERIODS[periodNow()];
    if (schoolDay() && P && P.kind === "lunch") return schoolLunch(n);
    return C.say(n.name, "O almoço é das 11h30 às 12h30, meu bem.");
  };
  async function schoolLunch(n) {
    const s = S0();
    if (s.flags["schoolLunch" + s.time.day]) return C.say(n.name, "Já pegou seu prato hoje, meu bem!");
    await C.say(n.name, pick(["Hoje tem macarrão com almôndega!", "Arroz, feijão e um bolinho de sobremesa!", "Sopa de legumes, quentinha!"]));
    const sc = await mini("eat", { food: "pasta", label: "Almoço da escola", bites: 3 });
    s.flags["schoolLunch" + s.time.day] = true;
    C.addStat("hunger", 45 + Math.round(sc * 10)); C.passTime(20);
    const nearKid = C.npcs.find(k => k.classmate && k.map === s.map && C.dist(k, C.player) < 5);
    if (nearKid) { C.addRel(nearKid.id, 3); return C.say(nearKid.name, pick(["Posso sentar com você?", "Você vai comer a sobremesa? Brincadeira!", "O que você achou da aula?"])); }
  }
  const origK = C.TILE_ACT.K;
  C.TILE_ACT.K = () => { if (S0().map === "escola_dentro") { const n = byId("lunchlady"); return n && n.map === "escola_dentro" ? C.talkTo(n) : C.say(null, "O balcão do refeitório está vazio."); } return origK(); };
  C.TILE_LABEL.K = () => S0().map === "escola_dentro" ? "Pegar almoço" : "Bancada";
  C.TALK.teacher = async n => {
    const P = PERIODS[periodNow()];
    if (P && P.kind === "class" && schoolDay()) return C.say(n.name, `Agora é ${subjOf(P)}. Sente-se numa carteira e vamos começar!`);
    return C.say(n.name, pick(["Sabia que a luz de algumas estrelas que vemos saiu delas antes dos dinossauros?", "Se tiver qualquer dúvida, é só perguntar. Pergunta nunca é boba.", "Que bom ter você na turma, " + HERO() + "."]));
  };
  C.TALK.principal = async n => {
    const c = await C.choose(n.name, "Olá! Como está sendo a escola?", ["Está sendo boa!", "Alguém está me incomodando.", "Tchau, diretor"]);
    if (c === 0) { C.addStat("mood", 3); return C.say(n.name, "Fico muito feliz. A porta da minha sala está sempre aberta."); }
    if (c === 1) {
      const s = S0();
      if (C.bullyState() === "hostile" || C.bullyState() === "new") { s.flags.bullyState = "reported"; s.flags.reportPending = false; C.addStat("mood", 8); C.log("Contou ao diretor sobre o " + N.bully); return C.say(n.name, `Obrigado por me contar. Vou conversar com o ${N.bully} e com os pais dele. Ninguém merece passar por isso.`); }
      return C.say(n.name, "Se acontecer qualquer coisa, venha direto aqui. Combinado?");
    }
  };
  const KID_LINES = {
    sofia: { first: ["Oi! Eu sou a Sofia. Quer sentar comigo no almoço?", ["Quero!", "Talvez outro dia"]], ok: "Oba! Vou guardar um lugar pra você.", warm: ["Guardei um lugar pra você no almoço!", "Você é muito legal, sabia?"], lines: ["Oi, " + "!", "Tudo bem?"] },
    davi: { first: ["...oi.", ["Você gosta de videogame?", "Tchau"]], ok: "Gosto! Você já jogou Astro Salto? Eu cheguei no nível 40.", warm: ["Ei! Descobri um atalho no Astro Salto!", "Quer trocar figurinhas de planetas?"], lines: ["...oi.", "(Ele acena timidamente.)"] },
    nina: { first: ["Oi! Posso te desenhar um dia? Você tem um rosto interessante.", ["Pode sim!", "Prefiro que não"]], ok: "Sério?! Vou fazer você de astronauta!", warm: ["Olha meu caderno! Desenhei você pilotando um foguete.", "Você tem as melhores ideias."], lines: ["Tô desenhando nuvens.", "Que cor você acha que é o vento?"] },
    theo: { first: ["E aí! Bora jogar basquete no recreio?", ["Bora!", "Não sou bom nisso"]], ok: "Fechou! Eu te ensino o arremesso.", warm: ["Parceiro! Hoje a gente ganha!", "Treinei aquele arremesso que você me mostrou."], lines: ["Tô treinando drible.", "Viu o jogo ontem?"] }
  };
  async function kidTalk(n) {
    const s = S0(), L = KID_LINES[n.id], met = s.flags["met_" + n.id];
    s.flags["met_" + n.id] = true;
    if (!met) {
      const c = await C.choose(n.name, L.first[0], L.first[1]);
      C.thought(n, "think"); await C.wait(600);
      if (c === 0) { C.addRel(n.id, 12); C.addStat("mood", 5); C.log("Fez amizade com " + n.name); return C.say(n.name, n.id === "nina" ? L.ok : L.ok); }
      if (n.id === "nina") { C.addRel(n.id, 4); return C.say(n.name, "Tudo bem! Respeito total."); }
      return C.say(n.name, "Beleza, outra hora então!");
    }
    const rel = s.rel[n.id] || 50;
    if (n.id === "theo" && periodNow() === 1 && rnd() < .6) {
      const c = await C.choose(n.name, "Vamos ver quem acerta a cesta primeiro?", ["Vamos!", "Agora não"]);
      if (c === 0) { const hit = rnd() < .55; C.addRel("theo", 3); C.addStat("mood", hit ? 8 : 2); return C.say(null, hit ? "Swish! Cesta! O Theo fica de boca aberta." : "A bola bate no aro e sai. O Theo ri e te dá um toca-aqui mesmo assim."); }
    }
    C.addRel(n.id, 2);
    return C.say(n.name, pick(rel > 65 ? L.warm : L.lines).replace("Oi, !", "Oi, " + HERO() + "!"));
  }
  // Caio na escola: se ainda não se conheceram, ele se apresenta
  const origFriend = C.TALK.friend;
  C.TALK.friend = async n => { const s = S0(); if (!s.flags.caioMet && !s.flags.caioSeek) s.flags.caioSeek = true; return origFriend(n); };

  /* ================= Carro (volta da escola, chácara) ================= */
  C.TILE_LABEL["}"] = () => { const s = S0(); return s.map === "escola" ? "Carro da sua mãe" : s.map === "chacara" ? "Carro da família" : "Carro estacionado"; };
  C.TILE_ACT["}"] = async () => {
    const s = S0();
    if (s.map === "escola") {
      if (schoolDay() && dayMin() < 900) return C.say(null, "Ainda não acabou a aula. Sua mãe vem te buscar às 15h.");
      return rideHome();
    }
    if (s.map === "chacara") {
      const c = await C.choose(null, "Voltar pra casa agora?", ["Voltar pra casa", "Ficar mais um pouco"]);
      if (c === 0) return endTrip();
      return;
    }
    return C.say(null, "Não é o seu carro. Melhor não encostar.");
  };

  /* ================= Chácara ================= */
  const origDad = C.TALK.dad;
  C.TALK.dad = async n => {
    const s = S0(), h = C.hour();
    if (n.act === "sleep") return origDad(n);
    if (s.map === "chacara" && s.trip === s.time.day) {
      const c = await C.choose(n.name, "Tá pegando peixe? Eu ainda não peguei nenhum...", ["Pescar junto com o pai", "Voltar pra casa", "Nada não"]);
      if (c === 0) { const sc = await mini("fish"); C.passTime(30); C.addRel("dad", 5); s.story.family++; return C.say(n.name, sc > .6 ? "Uau! Você pescou mais que eu. De novo." : "Peixe esperto esse. A gente pega da próxima vez."); }
      if (c === 1) return endTrip();
      return;
    }
    if (C.weekend(s.time.wd) && h >= 8 && h < 13 && !s.flags["trip" + s.time.day] && s.time.day !== HOLIDAY) {
      const c = await C.choose(n.name, "Que tal um passeio na chácara hoje? A família toda!", ["Vamos!", "Hoje não, pai", "Outra coisa..."]);
      if (c === 0) return startTrip();
      if (c === 1) { s.flags["trip" + s.time.day] = true; return C.say(n.name, "Tudo bem. Fica pra próxima!"); }
    }
    return origDad(n);
  };
  async function startTrip() {
    const s = S0();
    s.flags["trip" + s.time.day] = true; s.trip = s.time.day; s.tripPlace = "chacara";
    await vignette(["Todo mundo no carro! A " + N.dog + " vai com a cabeça pra fora da janela.", N.sis + " escolhe as músicas. Ninguém reclama. Muito."], SCENES.car("farm"));
    C.changeMap("chacara", 17, 20, "up");
    C.npcs.forEach(n => { n.thinkT = 0; if (["mom", "dad", "sis", "dog"].includes(n.id)) { n.map = null; } });
    C.log("Passeio em família na chácara");
    C.toast("Chácara! Pesque no lago com o pai, colha na horta, faça um piquenique e veja as galinhas.");
  }
  async function endTrip() {
    const s = S0();
    await vignette("Na volta, todo mundo dorme no carro. Menos o seu pai, ainda bem.", SCENES.car("home"));
    s.trip = null;
    C.changeMap("casa_terreo", 7, 9, "up");
    if (s.time.min % 1440 < 1080) s.time.min = dayBase() + 1080;
    C.npcs.forEach(n => { n.thinkT = 0; if (["mom", "dad", "sis", "dog"].includes(n.id)) n.map = null; });
  }
  function tripTick(m) {
    const s = S0();
    if (s.trip === s.time.day && m >= 1080 && (s.map === "chacara" || s.map === "casa_chacara") && !C.ui.busy) C.scene(async () => { await C.say(N.dad, "Pessoal, hora de voltar! Amanhã tem compromisso."); await endTrip(); });
  }
  const origWater = C.TILE_ACT["@"];
  C.TILE_ACT["@"] = async () => {
    const s = S0();
    if (s.map === "chacara") {
      if (s.flags["fishHour" + Math.floor(s.time.min / 60)]) return C.say(null, "Os peixes estão desconfiados. Tenta daqui a pouco.");
      s.flags["fishHour" + Math.floor(s.time.min / 60)] = true;
      const sc = await mini("fish"); C.passTime(20); C.addStat("mood", 4 + Math.round(sc * 8));
      if (sc > 0) C.log("Pescou na chácara");
      return;
    }
    return origWater();
  };
  C.TILE_LABEL["@"] = () => S0().map === "chacara" ? "Pescar no lago" : "Lago";
  C.TILE_LABEL["+"] = "Colher na horta";
  C.TILE_ACT["+"] = async () => {
    const s = S0();
    if (s.flags["harvest" + s.time.day]) return C.say(null, "Você já colheu tudo que estava maduro hoje.");
    s.flags["harvest" + s.time.day] = true; await C.fade(() => C.passTime(20));
    C.addStat("mood", 6); s.story.helped++; C.log("Colheu tomates e cenouras na horta");
    return C.say(null, "Você colheu tomates vermelhinhos e três cenouras tortas. Sua mãe vai amar.");
  };
  C.TILE_LABEL["8"] = "Fazer piquenique";
  C.TILE_ACT["8"] = async () => {
    const s = S0();
    const fam = C.npcs.filter(n => ["mom", "dad", "sis"].includes(n.id) && n.map === s.map);
    if (s.flags["picnic" + s.time.day]) return C.say(null, "A toalha ainda está cheia de migalhas do piquenique.");
    if (!fam.length) return C.say(null, "Uma toalha de piquenique. Falta a família e falta comida.");
    s.flags["picnic" + s.time.day] = true;
    await vignette(["Sanduíche de queijo, suco de uva e bolo de cenoura.", "Seu pai conta uma piada, a " + N.sis + " ri sem querer, e a " + N.dog + " rouba um pedaço de bolo."], SCENES.picnic);
    C.passTime(45); C.addStat("hunger", 40); C.addStat("mood", 14); fam.forEach(n => C.addRel(n.id, 5)); s.story.family += 2;
    C.log("Fez piquenique com a família");
  };
  async function chickenTalk(n) {
    const s = S0();
    if (!s.flags["chickfeed" + s.time.day]) { s.flags["chickfeed" + s.time.day] = true; C.addStat("mood", 5); C.bubble(n, "heart", 2); return C.say(null, "Você jogou um punhado de milho. As galinhas fizeram a festa: cocoricó!"); }
    return C.say(null, "Có, có, có! (Ela te olha de lado, desconfiada.)");
  }
  Object.assign(C.TILE_LABEL, { "¡": "Porta do celeiro", "$": "Fardo de feno", "(": "Cerca de madeira" });
  Object.assign(C.TILE_ACT, {
    "¡": () => C.say(null, "O celeiro está trancado. Pela fresta, dá pra ver um trator velho e uma coruja dormindo."),
    "$": () => C.say(null, "Feno cheiroso. Seu nariz coça só de chegar perto."),
    "(": () => C.say(null, "Uma cerca de madeira, cheia de farpas. Cuidado.")
  });

  /* ================= Lojas, shopping e fast food ================= */
  async function shopTalk(key, n) {
    const shop = EX.SHOPS[key];
    if (!shop) return C.say(n.name, "Olá!");
    await C.say(n.name, shop.hello);
    return openShop(key);
  }
  async function openShop(key) {
    const s = S0(), shop = EX.SHOPS[key];
    let after = null;
    const owned = it => (it.kind === "item" && s.wardrobe.owned.includes(it.id)) || (it.kind === "gadget" && !EX.GADGETS[it.id].consumable && s.gadgets.includes(it.id));
    await C.openPanel({
      title: shop.title,
      right: () => "$" + s.money,
      note: "Roupas vão para o guarda-roupa. Objetos vão para a mochila (Esc > Mochila). Comida é na hora.",
      groups: () => [{ label: "", items: shop.stock().map(it => ({ label: it.name, side: owned(it) ? "já tem" : "$" + it.price, it, dim: owned(it) || s.money < it.price })) }],
      preview: row => {
        if (!row || row.it.kind !== "item") return C.heroLook();
        const tmp = JSON.parse(JSON.stringify(s.wardrobe)); const I = EX.ITEM[row.it.id];
        tmp.equip[I.slot] = I.id; if (I.slot !== "costume") tmp.equip.costume = null;
        return art.heroLook(tmp);
      },
      onPick: row => {
        const it = row.it;
        if (owned(it)) { C.sfx("bump"); return; }
        if (s.money < it.price) { C.sfx("bump"); C.toast("Falta dinheiro. Tarefas em casa, a mesada e os bicos no mercadinho ajudam."); return; }
        s.money -= it.price; C.sfx("coin");
        if (it.kind === "item") { s.wardrobe.owned.push(it.id); C.toast(it.name + " foi para o guarda-roupa."); C.log("Comprou: " + it.name); return; }
        if (it.kind === "gadget") { s.gadgets.push(it.id); C.toast(it.name + " foi para a mochila."); C.log("Comprou: " + it.name); if (it.id === "bike" || it.id === "skate") C.toast("Aperte B na rua para subir ou descer."); return; }
        if (it.kind === "instant") { it.apply(s); C.toast(it.msg); C.log("Comprou: " + it.name); return; }
        if (it.kind === "food") { after = () => eatFood(it); return "close"; }
        if (it.kind === "service") { after = movie; return "close"; }
      }
    });
    if (after) await after();
  }
  async function eatFood(it) {
    const sc = await mini(EX.mgForFood ? EX.mgForFood(it) : "eat", { food: it.food, label: it.name, bites: 3 });
    C.addStat("hunger", it.hunger); C.addStat("mood", it.mood + Math.round(sc * 4)); C.passTime(10);
    C.log("Comeu: " + it.name);
  }
  async function movie() {
    await vignette(["As luzes apagam. A nave do herói entra na tela fazendo um barulhão.", "Você nem pisca até os créditos. Melhor filme de todos."], SCENES.cinema);
    C.passTime(120); C.addStat("mood", 20); C.log("Viu \"Saga Estelar\" no cinema");
  }
  const origC = C.TILE_ACT.c;
  C.TILE_ACT.c = () => {
    const def = C.getMap(S0().map).def;
    if (def.shopId) { const n = C.npcs.find(x => x.shopKey === def.shopId && x.map === S0().map); return n ? C.talkTo(n) : openShop(def.shopId); }
    return origC();
  };
  const origCLabel = C.TILE_LABEL.c;
  C.TILE_LABEL.c = () => { const def = C.getMap(S0().map).def; return def.shopId ? "Balcão: " + EX.SHOPS[def.shopId].title : (typeof origCLabel === "function" ? origCLabel() : origCLabel); };
  const counterShop = x => { const s = S0(); if (s.map === "shopping") return x <= 8 ? "food_burger" : x <= 19 ? "food_pizza" : "food_sushi"; return C.getMap(s.map).def.shopId; };
  C.TILE_LABEL["<"] = () => { const f = C.frontTile(), k = counterShop(f.x); return k ? "Pedir: " + EX.SHOPS[k].title : "Balcão"; };
  C.TILE_ACT["<"] = x => { const k = counterShop(x); const n = C.npcs.find(c => c.shopKey === k && c.map === S0().map); return n ? C.talkTo(n) : openShop(k); };
  Object.assign(C.TILE_LABEL, { "{": "Jogar uma moeda na fonte ($1)", "φ": "Cardápio", "ψ": "Vitrine de games", "?": "Vitrine", "σ": "Mesa da praça de alimentação", "χ": "Poltronas", ")": "Deitar na espreguiçadeira", ":": "Armários", "/": "Quadro-negro", ";": "Mesa do refeitório", "ρ": "Arremessar na cesta", "ξ": "Mastro da bandeira", "3": "Balanço", "4": "Escorregador" });
  Object.assign(C.TILE_ACT, {
    "{": async () => {
      const s = S0();
      if (s.money < 1) return C.say(null, "Você não tem nem uma moedinha.");
      s.money -= 1; C.sfx("coin"); C.addStat("mood", 4);
      const w = await C.choose(null, "Você joga a moeda na fonte. O que você deseja?", ["Ser astronauta", "Ter muitos amigos", "Que a família seja feliz pra sempre", "Uma bicicleta voadora"]);
      C.log("Fez um pedido na fonte do shopping");
      return C.say(null, ["A moeda brilha no fundo da água, como uma estrela.", "Uma moeda, um desejo. Quem sabe?", "Plim. Desejo anotado pelo universo.", "...talvez peça demais. Mas vale tentar."][w]);
    },
    "φ": () => { const k = C.getMap(S0().map).def.shopId; return k ? openShop(k) : C.say(null, "Um cardápio cheio de fotos de comida."); },
    "ψ": () => C.say(null, "Na tela da vitrine, alguém está jogando Astro Salto no Nipendo Suipe. Parece incrível."),
    "?": () => C.say(null, pick(["Uma vitrine com manequins vestindo roupas de inverno.", "Na vitrine, um foguete de brinquedo gira devagar.", "Pôsteres de filmes novos: \"Saga Estelar\" em cartaz!"])),
    "σ": () => C.say(null, "Uma mesa com ketchup grudado. Clássico."),
    "χ": () => C.say(null, "Poltronas macias. Dá até sono."),
    ")": async () => { await C.fade(() => C.passTime(20)); C.addStat("energy", 8); return C.say(null, "Você tomou um solzinho na espreguiçadeira."); },
    ":": () => C.say(null, S0().map === "escola_dentro" ? pick(["Seu armário tem um adesivo de foguete que você colou no primeiro dia.", "Armário de outra pessoa. Tem um cadeado em forma de coração."]) : "Armários."),
    "/": () => C.say(null, "No quadro: \"O Sistema Solar tem oito planetas.\" E um desenho de Saturno feito pela professora."),
    ";": () => C.say(null, "A mesa do refeitório. Tem um feijão grudado debaixo dela desde 1998."),
    "ρ": async () => { const hit = rnd() < .45; C.addStat("mood", hit ? 6 : 1); return C.say(null, hit ? "Cesta! Ninguém viu, mas você sabe que foi linda." : "Aro, aro... fora. Quase!"); },
    "ξ": () => C.say(null, "A bandeira da escola tremula com o vento.")
  });
  // portas: shopping tem horário, casas dos vizinhos só com alguém em casa
  C.hooks.canWarp.push(wp => {
    const s = S0(), h = C.hour();
    if (wp.mall && (h < 10 || h >= 22)) return "O shopping abre das 10h às 22h.";
    if (wp.home) {
      if (h < 7 || h >= 22) return "Já é tarde para visitar os vizinhos.";
      const who = { okafor: "okafor", henderson: "henderson", kowalski: "kowalski", ramirez: "maya" }[wp.home];
      const n = byId(who);
      if (!n || n.map !== wp.to) return "Toc, toc... ninguém atende. Devem estar na rua.";
    }
    return null;
  });
  C.TALK.okafor = async n => {
    const s = S0();
    if (!s.flags["okaforJuice" + s.time.day]) { s.flags["okaforJuice" + s.time.day] = true; C.addStat("hunger", 10); C.addStat("mood", 5); C.addRel("okafor", 4); return C.say(n.name, "Entre, entre! Senta aí. Quer um suco de manga? Acabei de fazer."); }
    return C.say(n.name, pick(["Diga à sua mãe que o bolo dela é o melhor da rua.", "Você está crescendo tão rápido!", "Quando quiser conversar, a porta está aberta."]));
  };
  const origKow = C.TALK.kowalski;
  C.TALK.kowalski = async n => {
    const s = S0();
    if (s.flags.deliveryDay === s.time.day && !s.flags.deliveryDone) {
      s.flags.deliveryDone = true; s.money += 5; C.sfx("coin"); C.addRel("kowalski", 6); s.story.helped++; C.log("Entregou compras para a Sra. Kowalski");
      return C.say(n.name, "Oh, as minhas compras! Obrigada, querido. Aqui estão os seus cinco dólares. E leve um biscoito!");
    }
    return origKow ? origKow(n) : C.TALK.neighbor(n);
  };

  /* ================= Mochila, bicicleta e códigos ================= */
  const outdoor = () => !C.getMap(S0().map).def.interior;
  C.hooks.key.push(e => {
    if (e.code !== "KeyB") return;
    const s = S0();
    const ride = s.gadgets.includes("bike") ? "bike" : s.gadgets.includes("skate") ? "skate" : null;
    if (!ride) return C.toast("Você não tem bicicleta nem skate. A Bicicletaria Pedal Livre fica na avenida.");
    if (!outdoor()) return C.toast("Só dá pra andar de " + (ride === "bike" ? "bicicleta" : "skate") + " ao ar livre.");
    s.riding = s.riding ? null : ride;
    C.sfx(s.riding ? "select" : "back");
  });
  C.hooks.enter.push(map => { const s = S0(); if (s.riding && C.getMap(map).def.interior) s.riding = null; return false; });
  C.hooks.pause.push(() => {
    const items = [];
    if (S0().gadgets.length) items.push({ label: "Mochila", k: "bag", run: backpack });
    if (local.get("extra.cheats", false)) items.push({ label: "Códigos secretos", k: "codes", run: cheatPrompt });
    if (local.get("extra.endings", []).length) items.push({ label: "Finais descobertos", k: "ends", run: endingsList });
    return items;
  });
  async function backpack() {
    const s = S0();
    let chosen = null;
    const counts = {};
    s.gadgets.forEach(g => { counts[g] = (counts[g] || 0) + 1; });
    await C.openPanel({
      title: "Mochila",
      note: "Escolha um objeto para usar.",
      groups: [{ label: "", items: Object.keys(counts).map(id => ({ label: EX.GADGETS[id].name + (counts[id] > 1 ? " x" + counts[id] : ""), side: "", id })) }],
      onPick: row => { chosen = row.id; return "close"; }
    });
    if (chosen) await useGadget(chosen);
  }
  async function useGadget(id) {
    const s = S0(), dog = C.npcs.find(n => n.id === "dog" && n.map === s.map);
    switch (id) {
      case "suipe": { const sc = await mini("runner"); C.passTime(20); C.addStat("mood", 8 + Math.round(sc * 12)); C.log("Jogou Nipendo Suipe"); const caio = C.npcs.find(n => n.id === "friend" && n.map === s.map && C.dist(n, C.player) < 4); if (caio) { C.addRel("friend", 6); await C.say(caio.name, "Me empresta depois? Por favoooor?"); } return; }
      case "sketch": { const sc = await mini("paint", { title: "Desenho livre: uma estrela", shape: "star" }); C.passTime(20); C.addStat("mood", 6 + Math.round(sc * 8)); C.log("Desenhou no caderno"); return; }
      case "telescope":
        if (!outdoor() || C.hour() < 19 && C.hour() >= 5) return C.say(null, "Precisa estar ao ar livre e de noite para usar o telescópio.");
        await vignette(["Pelo telescópio, Saturno aparece pequenininho, com anel e tudo.", "Você fica um tempão olhando. O universo é grande, e você faz parte dele."], SCENES.stars);
        C.passTime(30); C.addStat("mood", 15); C.log("Viu Saturno pelo telescópio"); return;
      case "ball": case "kite":
        if (!outdoor()) return C.say(null, "Aqui dentro não! Sua mãe ia ficar brava.");
        await C.fade(() => C.passTime(30)); C.addStat("mood", 10); C.addStat("energy", -6);
        return C.say(null, id === "ball" ? "Você chutou a bola no muro umas cem vezes. Gol em todas." : "A pipa subiu bem alto, dançando com o vento.");
      case "book_space": case "comic": await C.fade(() => C.passTime(30)); C.addStat("mood", 8); return C.say(null, id === "comic" ? "O Capitão Cometa salvou a galáxia de novo. Ufa." : "Você leu sobre buracos negros até os olhos arderem.");
      case "dog_treat":
        if (!dog) return C.say(null, "A " + N.dog + " não está por perto.");
        s.gadgets.splice(s.gadgets.indexOf("dog_treat"), 1); C.addRel("dog", 10); C.bubble(dog, "heart", 2.5); C.sfx("bark");
        return C.say(null, N.dog + " pegou o petisco no ar e saiu correndo em círculos.");
      case "dog_toy":
        if (!dog) return C.say(null, "A " + N.dog + " não está por perto.");
        C.addRel("dog", 4); C.addStat("mood", 6); C.bubble(dog, "heart", 2); return C.say(null, "Squeak! Squeak! " + N.dog + " está no paraíso.");
      case "bike": case "skate":
        if (!outdoor()) return C.say(null, "Só ao ar livre. Aperte B na rua.");
        s.riding = s.riding ? null : id; return;
    }
  }
  const CHEATS = {
    ALLOWANCE: ["+$250 na carteira", s => { s.money += 250; }],
    NIPENDO: ["Ganha um Nipendo Suipe", s => { s.gadgets.push("suipe"); }],
    ROCKETBIKE: ["Ganha bicicleta e skate", s => { ["bike", "skate"].forEach(g => { if (!s.gadgets.includes(g)) s.gadgets.push(g); }); }],
    FASHION: ["Todas as roupas e fantasias", s => { EX.ITEMS.forEach(i => { if (!s.wardrobe.owned.includes(i.id)) s.wardrobe.owned.push(i.id); }); }],
    FULLTANK: ["Barriga, higiene, energia e humor no máximo", s => { Object.keys(s.stats).forEach(k => { s.stats[k] = 100; }); }],
    BESTFRIENDS: ["Todo mundo vira seu amigo", s => { Object.keys(s.rel).forEach(k => { s.rel[k] = 100; }); ["sofia", "davi", "nina", "theo", "okafor"].forEach(k => { s.rel[k] = 100; }); s.flags.bullyState = "friendly"; }],
    SUNRISE: ["Pula para as 7h da manhã", s => { s.time.min = s.time.min - (s.time.min % 1440) + 420; }],
    MOONLIGHT: ["Pula para as 21h", s => { s.time.min = s.time.min - (s.time.min % 1440) + 1260; }],
    FIREWORKS: ["Fogos de artifício agora (ao ar livre)", () => { fw.forced = 60; }]
  };
  async function cheatPrompt() {
    const code = await textInput("Códigos secretos", "Digite um código e aperte Enter.");
    if (!code) return;
    const c = CHEATS[code.trim().toUpperCase()];
    if (!c) { C.sfx("bump"); return C.toast("Código inválido."); }
    c[1](S0()); C.sfx("coin"); C.toast("Código ativado: " + c[0]); C.log("Usou um código secreto");
  }
  function textInput(title, note) {
    return new Promise(res => {
      const el = document.getElementById("panel");
      el.innerHTML = "";
      const box = document.createElement("div"); box.className = "gp-box";
      const h = document.createElement("h3"); h.textContent = title;
      const p = document.createElement("p"); p.className = "gp-note"; p.textContent = note;
      const inp = document.createElement("input"); inp.className = "gp-input"; inp.maxLength = 20; inp.spellcheck = false; inp.autocomplete = "off";
      const k = document.createElement("p"); k.className = "gp-keys"; k.textContent = "Enter confirma. Esc cancela.";
      box.append(h, p, inp, k); el.append(box); el.classList.add("on");
      const done = v => { el.classList.remove("on"); el.innerHTML = ""; res(v); };
      inp.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Enter") done(inp.value); if (e.key === "Escape") done(null); });
      inp.addEventListener("keyup", e => e.stopPropagation());
      setTimeout(() => inp.focus(), 30);
    });
  }

  /* ================= Piscina ================= */
  let wasSwimming = false;
  function swimTick() {
    const s = S0(), m = C.getMap(s.map), sw = m.grid[C.player.y] && m.grid[C.player.y][C.player.x] === "1";
    if (sw && !wasSwimming) { C.sfx("splash"); if (!s.flags["swim" + s.time.day]) { s.flags["swim" + s.time.day] = true; C.addStat("mood", 10); C.log("Nadou na piscina pública"); C.toast("Tchibum! Você pulou na piscina."); } }
    if (sw) { C.addStat("energy", -0.4); C.addStat("mood", 0.3); }
    wasSwimming = sw;
  }

  /* ================= Feriado: festa e fogos no parque ================= */
  const fw = { parts: [], t: 0, forced: 0 };
  function fireworksOn() { const s = S0(); return (s.time.day === HOLIDAY && C.hour() >= 21 && C.hour() < 23) || fw.forced > 0; }
  C.hooks.frame.push(dt => {
    if (fw.forced > 0) fw.forced -= dt;
    if (!fireworksOn() || !outdoor()) { fw.parts.length = 0; return; }
    fw.t -= dt;
    if (fw.t <= 0) {
      fw.t = 0.5 + rnd() * 0.8;
      const col = pick(["#f2d43a", "#e05a8a", "#5ad0f0", "#7ae07a", "#f28a3a", "#ffffff"]);
      const x = 0.15 + rnd() * 0.7, y = 0.12 + rnd() * 0.25;
      for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, sp = 60 + rnd() * 50; fw.parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1.4, col }); }
      C.sfx("pop");
    }
    fw.parts.forEach(p => { p.life -= dt; p.vy += 30 * dt; p.ox = (p.ox || 0) + p.vx * dt; p.oy = (p.oy || 0) + p.vy * dt; });
    fw.parts = fw.parts.filter(p => p.life > 0);
  });
  C.hooks.sky.push((g, cx, cy, W, H) => {
    if (!fw.parts.length) return;
    g.save(); g.globalCompositeOperation = "lighter";
    fw.parts.forEach(p => { g.globalAlpha = Math.max(0, Math.min(1, p.life)); g.fillStyle = p.col; g.fillRect(cx + p.x * W + p.ox, cy + p.y * H + p.oy, 3, 3); });
    g.restore();
  });
  function holidayTick(m) {
    const s = S0();
    if (s.time.day !== HOLIDAY) return;
    if (m === 1080) C.toast("A festa da Independência começou no parque da rua!");
    if (m >= 1260 && !s.flags.fireworksSeen && s.map === "rua" && !C.ui.busy) C.scene(fireworksScene);
    if (m === 1260 && s.map !== "rua") C.toast("Os fogos começaram no parque!");
  }
  async function fireworksScene() {
    const s = S0();
    s.flags.fireworksSeen = true;
    await vignette(["BUM! O céu inteiro se acende em cores.", "Toda a rua para pra olhar pra cima. Ninguém está olhando pro seu rosto. Todo mundo está olhando pras estrelas."], SCENES.fireworks);
    const fam = (s.rel.mom + s.rel.dad + s.rel.sis) / 3;
    await C.say(N.mom, fam > 65 ? "Sabe o que eu vejo quando olho pra você? Coragem. Todo dia." : "Que bom estarmos todos juntos aqui.");
    if (s.flags.caioFriend) await C.say(N.friend, "Eu falei que esse bairro era legal!");
    await C.scene(playEnding);
  }

  /* ================= Finais ================= */
  const ENDINGS = {
    extraordinary: { title: "Extraordinário", scene: "fireworks" },
    fists: { title: "Punhos Fechados", scene: "alone" },
    helmet: { title: "Dentro do Capacete", scene: "stars" },
    heart: { title: "Coração do Bairro", scene: "picnic" },
    scholar: { title: "O Primeiro da Turma", scene: "school" },
    ordinary: { title: "Um Verão Comum", scene: "sleep" }
  };
  function computeEnding() {
    const s = S0();
    const fam = (s.rel.mom + s.rel.dad + s.rel.sis) / 3;
    const friendIds = ["friend", "sofia", "davi", "nina", "theo", "maya", "kyle"];
    const friends = friendIds.filter(id => (s.rel[id] || 0) >= 65).length + (C.bullyState() === "friendly" ? 1 : 0);
    const fights = s.flags.fights || 0;
    const grades = s.school.grades.length ? s.school.grades.reduce((a, b) => a + b, 0) / s.school.grades.length : 0;
    const helped = (s.story.helped || 0) + Object.keys(s.flags).filter(k => k.startsWith("met_")).length / 3;
    let id = "ordinary";
    if (fights >= 2) id = "fists";
    else if (fam >= 70 && friends >= 2 && fights === 0 && s.stats.mood >= 50) id = "extraordinary";
    else if (friends === 0 && s.stats.mood < 55) id = "helmet";
    else if (helped >= 4) id = "heart";
    else if (grades >= 0.8 && s.school.grades.length >= 4) id = "scholar";
    return { id, fam, friends, fights, grades, helped };
  }
  async function playEnding() {
    const s = S0();
    const r = computeEnding(), E = ENDINGS[r.id];
    s.flags.endingDone = true; s.flags.ending = r.id;
    const hero = HERO();
    const TEXT = {
      extraordinary: [`Naquele verão, ${hero} aprendeu uma coisa que nenhum livro de astronomia ensina:`, "não dá pra mudar o rosto com que a gente nasce. Mas dá pra escolher o que fazer com cada dia.", `Ele escolheu a família, os amigos, a coragem. E, sem perceber, virou o garoto mais extraordinário da rua.`],
      fists: [`${hero} descobriu que bater era fácil. Difícil era o que vinha depois.`, "As brigas deixaram marcas que não aparecem no espelho, e alguns amigos ficaram pelo caminho.", "Mas a história não acaba aqui. Amanhã é sempre uma chance de abrir as mãos."],
      helmet: [`${hero} passou muitos dias quieto, olhando o mundo de longe, como quem usa um capacete invisível.`, "Lá dentro era seguro. Mas também era muito silencioso.", "Um dia, quem sabe, ele tira o capacete. O mundo lá fora está esperando."],
      heart: [`${hero} entregou compras, colheu tomates, ouviu histórias de vizinhos e fez a rua inteira sorrir.`, "Ele nem percebeu, mas virou o coração do bairro.", "Quando passa, a Sra. Kowalski acena da janela. Sempre."],
      scholar: [`${hero} tirou as melhores notas da turma.`, "A Profª Martins colou o desenho de foguete dele na parede da sala.", "O espaço que se cuide: tem um futuro astronauta chegando."],
      ordinary: [`O verão de ${hero} foi... um verão.`, "Teve dias bons, dias chatos, sorvete, chuva e muita TV.", "E tudo bem. Nem todo dia precisa ser grande. A vida também mora nos dias comuns."]
    }[r.id];
    const sceneMap = { fireworks: SCENES.fireworks, stars: SCENES.stars, picnic: SCENES.picnic, sleep: SCENES.sleep, alone: SCENES.sleep, school: SCENES.tv };
    await C.playCutscene([{ text: TEXT, draw: sceneMap[E.scene] || SCENES.fireworks }]);
    const found = local.get("extra.endings", []);
    if (!found.includes(r.id)) found.push(r.id);
    local.set("extra.endings", found);
    local.set("extra.cheats", true);
    if (!s.gadgets.includes("bike")) s.gadgets.push("bike");
    await C.openPanel({
      title: "Fim: " + E.title,
      note: `Final ${found.length} de ${Object.keys(ENDINGS).length} descobertos. Família: ${Math.round(r.fam)}. Amigos: ${r.friends}. Brigas: ${r.fights}. Média escolar: ${Math.round(r.grades * 10)}.`,
      groups: [
        { label: "Presente dos seus pais", items: [{ label: "Uma bicicleta! Aperte B na rua para andar.", dim: true }] },
        { label: "Códigos secretos desbloqueados (Esc > Códigos secretos)", items: Object.entries(CHEATS).map(([k, v]) => ({ label: k, side: v[0], dim: true })) },
        { label: "", items: [{ label: "Continuar vivendo: o mundo agora é livre", go: true }] }
      ],
      onPick: it => it.go ? "close" : null
    });
    C.log("Terminou a história: " + E.title);
    C.toast("Mundo livre! Explore a avenida, o shopping, a escola e a chácara quando quiser.");
    C.save();
  }
  async function endingsList() {
    const found = local.get("extra.endings", []);
    await C.openPanel({
      title: "Finais descobertos",
      note: "Suas escolhas mudam o final. Tente de novo com outro jeito de viver.",
      groups: [{ label: "", items: Object.entries(ENDINGS).map(([id, e]) => ({ label: found.includes(id) ? e.title : "???", dim: !found.includes(id) })) }],
      onPick: () => null
    });
  }

  EX.story = { startTrip, endTrip, vignette, SCENES, openShop, fireworks: sec => { fw.forced = sec; }, ENDINGS, origDad };

  // contadores usados nos finais
  C.hooks.frame.push(() => {
    const s = S0();
    if (s.flags.fightPending && !s.flags._fightCounted) { s.flags.fights = (s.flags.fights || 0) + 1; s.flags._fightCounted = true; }
    if (!s.flags.fightPending && s.flags._fightCounted) s.flags._fightCounted = false;
  });
})(window.EX);
