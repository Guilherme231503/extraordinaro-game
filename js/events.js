/* Extraordinário: eventos da semana na escola, cada um com escolhas que mudam amizades, humor e o final.
   Dia 3: mesa do almoço. Dia 4: trabalho em dupla. Dia 5: o menino que encarou.
   Dia 6: feira de ciências. Dia 7: foto da turma. */
(function (EX) {
  "use strict";
  const C = EX.core, N = EX.NAMES, art = EX.art;
  const S0 = () => C.st;
  const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)];
  const byId = id => C.npcs.find(n => n.id === id);
  const HERO = () => S0().hero;
  const vig = (lines, draw) => C.playCutscene([{ text: lines, draw }]);
  const Rr = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const spr = (g, look, dir, f, x, y, s = 2) => { const c = art.sprite(look, dir, f); g.drawImage(c, Math.round(x), Math.round(y), 16 * s, c.height * s); };
  const kind = () => { S0().story.helped = (S0().story.helped || 0) + 1; };

  const EVENTS = [
    { day: 3, at: 695, map: "escola_dentro", run: lunchTable },
    { day: 4, at: 605, map: "escola_dentro", run: projectStart },
    { day: 4, at: 845, map: "escola_dentro", run: projectPresent },
    { day: 5, at: 572, map: "escola", run: staringKid },
    { day: 6, at: 485, map: "escola_dentro", run: fairAnnounce },
    { day: 6, at: 845, map: "escola_dentro", run: fairDay },
    { day: 7, at: 605, map: "escola_dentro", run: classPhoto }
  ];
  let last = -1;
  C.hooks.frame.push(() => {
    const s = S0(), m = Math.floor(s.time.min) % 1440;
    if (m === last) return;
    last = m;
    if (C.ui.busy) { last = -1; return; }
    for (const e of EVENTS) {
      const key = "ev_" + e.day + "_" + e.at;
      if (s.time.day === e.day && m >= e.at && m < e.at + 60 && !s.flags[key] && s.map === e.map) {
        s.flags[key] = true;
        C.scene(e.run);
        return;
      }
    }
  });

  // ao sentar na carteira, eventos que estão para acontecer acontecem antes da aula
  const origDesk = C.TILE_ACT["9"];
  C.TILE_ACT["9"] = async (x, y) => {
    const s = S0(), m = Math.floor(s.time.min) % 1440;
    for (const e of EVENTS) {
      const key = "ev_" + e.day + "_" + e.at;
      if (s.time.day === e.day && m >= e.at - 20 && m < e.at + 60 && !s.flags[key] && s.map === e.map) { s.flags[key] = true; await e.run(); }
    }
    return origDesk(x, y);
  };

  /* Dia 3: com quem sentar no almoço */
  async function lunchTable() {
    const s = S0();
    await C.say(null, "Você sai da fila com a bandeja. O refeitório está lotado e barulhento. Onde sentar?");
    const opts = ["Na mesa da Sofia e da Nina, que estão acenando", "Com o Theo e o Davi, que discutem videogame", "Sozinho, perto da janela"];
    if (s.flags.caioMet) opts.push("Com o " + N.friend);
    const c = await C.choose(null, null, opts);
    if (c === 0) { C.addRel("sofia", 10); C.addRel("nina", 10); C.addStat("mood", 8); await C.say("Nina", "Senta aqui! Estamos votando qual planeta seria o melhor pra morar."); await C.me("Saturno. Ia ter anel de vista."); await C.say("Sofia", "Hahaha! Ganhou meu voto."); C.log("Almoçou com a Sofia e a Nina"); }
    else if (c === 1) { C.addRel("theo", 10); C.addRel("davi", 12); C.addStat("mood", 7); await C.say("Davi", "Você joga Astro Salto? Qual é o seu recorde?"); await C.say("Theo", "Ele nunca vai bater o meu, mas pode tentar."); C.log("Almoçou com o Theo e o Davi"); }
    else if (c === 2) { C.addStat("mood", -6); await C.say(null, "Você come olhando pela janela. Lá fora, um passarinho briga com uma migalha. Pelo menos ele tem companhia."); s.flags.ateAlone = (s.flags.ateAlone || 0) + 1; C.log("Almoçou sozinho"); }
    else { C.addRel("friend", 12); C.addStat("mood", 9); await C.say(N.friend, "Eu sabia que você ia sentar aqui! Guardei a gelatina verde pra você. Ninguém gosta da verde."); C.log("Almoçou com o " + N.friend); }
  }

  /* Dia 4: trabalho em dupla */
  async function projectStart() {
    const s = S0();
    await C.say("Profª Martins", "Turma, trabalho em dupla! Cada dupla vai montar um cartaz sobre um planeta e apresentar na última aula. Escolham seus parceiros!");
    const opts = ["Sofia", "Davi", "Nina", "Theo", N.bully];
    const c = await C.choose(HERO(), "Com quem você quer fazer dupla?", opts);
    const id = ["sofia", "davi", "nina", "theo", "bully"][c];
    s.flags.partner = id;
    if (id === "bully") {
      const st = C.bullyState();
      if (st === "friendly") { await C.say(N.bully, "...Comigo? Beleza. Mas eu escolho as cores."); C.addRel("bully", 10); }
      else { await C.say(N.bully, "Comigo?! ...Tá. Mas não conta pra ninguém."); C.addRel("bully", 8); C.addStat("mood", 2); kind(); }
    } else {
      C.addRel(id, 10);
      await C.say(byId(id).name, { sofia: "Eba! Vamos fazer Saturno? Eu desenho os anéis!", davi: "Sério? Ninguém nunca me escolhe primeiro. ...Valeu.", nina: "Vou fazer o cartaz mais bonito que essa escola já viu.", theo: "Fechou! A gente faz Marte. Marte é tipo o esporte dos planetas." }[id]);
      if (id === "davi") kind();
    }
    C.log("Fez dupla com " + (id === "bully" ? N.bully : byId(id).name));
  }
  async function projectPresent() {
    const s = S0(), id = s.flags.partner;
    if (!id) return;
    const pn = id === "bully" ? N.bully : byId(id).name;
    await C.say("Profª Martins", `Agora é a vez de ${HERO()} e ${pn}!`);
    const c = await C.choose(HERO(), "Na frente da turma, todo mundo olha pra vocês. O que você faz?", ["Apresentar com confiança", `Deixar ${pn} falar mais`, "Fazer uma piada pra quebrar o gelo"]);
    const rel = s.rel[id] || 50;
    let score = 0.55 + (rel - 50) / 200 + rnd() * 0.2;
    if (c === 0) { score += 0.15; C.addStat("mood", 6); await C.me("Saturno tem mais de cem luas! E os anéis dele são feitos de gelo e poeira."); }
    else if (c === 1) { C.addRel(id, 6); await C.say(pn, "E o meu parceiro aqui sabe tudo sobre o espaço. Fala do anel, fala!"); }
    else { const ok = rnd() < .6; score += ok ? .1 : -.05; C.addStat("mood", ok ? 8 : -3); await C.say(null, ok ? "A turma ri da piada e presta atenção no resto todo." : "A piada não pega. Mas o cartaz é bonito, então tudo bem."); }
    score = Math.max(0.3, Math.min(1, score));
    s.school.grades.push(score);
    C.toast("Nota do trabalho em dupla: " + Math.round(score * 10));
    C.log(`Apresentou o trabalho com ${pn}: nota ${Math.round(score * 10)}`);
    await C.say("Profª Martins", score > .75 ? "Que dupla! Parabéns aos dois." : "Bom trabalho, vocês dois.");
  }

  /* Dia 5: um menino mais novo encara no recreio */
  async function staringKid() {
    await C.say(null, "No recreio, um menino pequeno, de uns seis anos, para na sua frente e te encara. Os olhos dele se enchem de lágrimas, e ele corre gritando: \"Tem um monstro!\"");
    const c = await C.choose(null, "Algumas crianças olham pra você. O que você faz?", ["Ir atrás dele com calma e acenar", "Fazer uma careta engraçada pra ele rir", "Puxar o capuz e esconder o rosto", "Fingir que nada aconteceu"]);
    if (c === 0) { kind(); C.addStat("mood", 4); await C.say(null, "Você se agacha perto dele e diz: \"Oi. Eu sou o " + HERO() + ". Eu nasci assim. Não dói.\""); await C.say("Menino", "...Você gosta de dinossauro?"); await C.me("Gosto. Principalmente os que voam."); await C.say(null, "Ele sorri. A professora dele te agradece com os olhos."); C.addRel("sofia", 5); C.log("Acalmou um menino mais novo no recreio"); }
    else if (c === 1) { const ok = rnd() < .65; C.addStat("mood", ok ? 6 : -4); await C.say(null, ok ? "Você faz a careta do peixe-baiacu. O menino ri tanto que esquece de chorar." : "O menino chora mais alto. A careta não ajudou. Ops."); C.log(ok ? "Fez um menino rir com uma careta" : "Tentou animar um menino no recreio"); }
    else if (c === 2) { C.addStat("mood", -10); S0().flags.hid = (S0().flags.hid || 0) + 1; await C.say(null, "Você puxa o capuz até o nariz. Dá pra ouvir a respiração lá dentro. Fica tudo abafado, inclusive você."); C.log("Escondeu o rosto no recreio"); }
    else { C.addStat("mood", -4); await C.say(null, "Você finge que não viu. Mas viu. E dói um pouquinho, lá no fundo."); }
    const caio = byId("friend");
    if (S0().flags.caioMet && caio) await C.say(N.friend, c === 0 ? "Você é muito gente boa, sabia?" : "Ei. Ele é criança, não entende. Vem jogar bola comigo.");
  }

  /* Dia 6: feira de ciências */
  async function fairAnnounce() {
    const s = S0();
    await C.say("Profª Martins", "Lembrete: hoje à tarde é a Feira de Ciências! Cada um apresenta um experimento. O que você vai fazer?");
    const c = await C.choose(HERO(), null, ["Um modelo do Sistema Solar", "Um vulcão de bicarbonato", "Um robô de sucata que acende os olhos"]);
    s.flags.fairProject = ["solar", "volcano", "robot"][c];
    await C.say("Profª Martins", ["Clássico! Capriche nas proporções.", "Cuidado com a explosão, hein?", "Um robô? Mal posso esperar."][c]);
  }
  async function fairDay() {
    const s = S0(), proj = s.flags.fairProject || "solar";
    const name = { solar: "o modelo do Sistema Solar", volcano: "o vulcão", robot: "o robô de sucata" }[proj];
    await C.say(null, `O ginásio virou uma feira cheia de mesas. Você monta ${name} com cuidado.`);
    let bonus = 0;
    if (C.bullyState() === "hostile" || C.bullyState() === "new") {
      await C.say(null, `O ${N.bully} passa e esbarra na sua mesa de propósito. Uma peça cai no chão.`);
      const c = await C.choose(null, "O que você faz?", ["Pedir com calma pra ele parar", "Chamar a professora", "Empurrar ele de volta", "Arrumar tudo rápido e ignorar"]);
      if (c === 0) { const ok = rnd() < .5; await C.say(N.bully, ok ? "...Tá. Foi mal. Sério, foi sem querer. Mais ou menos." : "Ui, que medo."); if (ok) { s.flags.bullyState = "fled"; C.addStat("mood", 6); } }
      else if (c === 1) { await C.say("Profª Martins", `${N.bully}, comigo. Agora.`); s.flags.bullyState = "reported"; C.addStat("mood", 4); }
      else if (c === 2) { s.flags.fightPending = true; C.addStat("mood", -2); await C.say(null, "Você empurra. Ele empurra. A professora vê só a segunda parte. Os dois vão pra diretoria."); bonus -= .2; C.log("Brigou com o " + N.bully + " na feira"); }
      else { bonus += .05; await C.say(null, "Você respira fundo e arruma tudo. Ficou até melhor que antes."); }
    }
    await C.say("Sr. Oliveira", "Muito interessante! Me explique como funciona.");
    const QA = {
      solar: ["Qual planeta fica mais perto do Sol?", ["Mercúrio", "Vênus", "Marte"]],
      volcano: ["O que faz o vulcão de bicarbonato espumar?", ["O gás da reação com o vinagre", "A eletricidade", "O calor do Sol"]],
      robot: ["O que faz os olhos do robô acenderem?", ["A pilha fechando o circuito", "Um ímã", "A luz da sala"]]
    }[proj];
    const opts = QA[1].slice().sort(() => rnd() - .5);
    const a = await C.choose("Sr. Oliveira", QA[0], opts);
    const right = opts[a] === QA[1][0];
    const score = Math.max(0.3, Math.min(1, (right ? .8 : .5) + rnd() * .2 + bonus));
    await C.say("Sr. Oliveira", right ? "Excelente explicação!" : "Hmm, não é bem isso. Mas o projeto está ótimo.");
    const place = score > .9 ? 1 : score > .75 ? 2 : 0;
    s.school.grades.push(score);
    s.flags.fairPlace = place;
    await C.say("Sr. Oliveira", place === 1 ? `E o primeiro lugar da Feira de Ciências vai para... ${HERO()}!` : place === 2 ? `Segundo lugar: ${HERO()}! Parabéns!` : "Obrigado a todos os participantes! Todos os projetos estavam incríveis.");
    if (place) { C.addStat("mood", 15); s.gadgets.push("medal"); C.sfx("heart"); C.log(`Ganhou o ${place}º lugar na Feira de Ciências`); }
    else C.log("Apresentou um projeto na Feira de Ciências");
  }
  EX.GADGETS.medal = { name: "Medalha da Feira de Ciências", desc: "Com uma estrelinha gravada." };

  /* Dia 7: foto da turma */
  async function classPhoto() {
    const s = S0();
    await C.say("Profª Martins", "Hoje é dia da foto da turma! Todo mundo no pátio, em fila.");
    const opts = ["Ficar na frente e sorrir de verdade", "Fazer pose de astronauta", "Ir pro fundo, meio escondido"];
    if (s.wardrobe.owned.includes("astronaut")) opts.push("Colocar o capacete de astronauta");
    const c = await C.choose(null, "O fotógrafo ajusta a câmera. Onde você fica?", opts);
    s.flags.photo = ["smile", "pose", "hide", "helmet"][c];
    const kids = ["sofia", "davi", "nina", "theo", "friend"].map(id => byId(id)).filter(Boolean).map(n => n.look);
    const hero = c === 3 ? art.heroLook(Object.assign({}, s.wardrobe, { equip: Object.assign({}, s.wardrobe.equip, { costume: "astronaut" }) })) : C.heroLook();
    await vig([["Você sorri com o rosto inteiro. Na foto, você é o mais fácil de achar.", "Seu braço levantado sai meio borrado. Ficou incrível.", "Na foto, dá pra ver só a sua franja atrás da cabeça do Theo.", "Um capacete brilhante no meio da turma. O fotógrafo nem reclama."][c]], (g, t) => {
      Rr(g, 0, 0, 200, 112, "#bfe0f2"); Rr(g, 0, 70, 200, 42, "#c9c6c0");
      kids.forEach((l, i) => spr(g, l, "down", 0, 18 + i * 34, c === 2 ? 34 : 40, 1.6));
      spr(g, hero, "down", 0, c === 2 ? 92 : 88, c === 2 ? 26 : 56, 1.6);
      if (t > 1.4 && t < 1.7) Rr(g, 0, 0, 200, 112, "rgba(255,255,255,.85)");
    });
    if (c === 0) { C.addStat("mood", 10); ["sofia", "nina"].forEach(id => C.addRel(id, 4)); }
    else if (c === 1) { C.addStat("mood", 8); C.addRel("theo", 6); }
    else if (c === 2) { C.addStat("mood", -6); s.flags.hid = (s.flags.hid || 0) + 1; }
    else { C.addStat("mood", 4); await C.say("Nina", "Isso foi a coisa mais legal que já aconteceu numa foto de turma."); }
    C.log("Tirou a foto da turma");
  }
})(window.EX);
