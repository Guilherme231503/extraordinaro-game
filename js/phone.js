/* Extraordinário: celular (C), ateliê de roupas personalizadas e loja online.
   O celular tem mapa, mensagens que chegam conforme o que acontece, banco, loja online, ligações,
   notícias da cidade, câmera e temas. */
(function (EX) {
  "use strict";
  const C = EX.core, art = EX.art, N = EX.NAMES;
  const S0 = () => C.st;
  const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)];
  const esc = C.esc;

  /* ================= Roupas: ateliê e loja online ================= */
  const COLORS = [["Vermelho", "#c0303a"], ["Azul", "#2f5fb3"], ["Verde", "#3a8a4a"], ["Amarelo", "#e8b422"], ["Roxo", "#7a4aa0"], ["Rosa", "#e05a9a"], ["Laranja", "#e07a2a"], ["Preto", "#22222a"], ["Branco", "#f0f0f0"], ["Cinza", "#8c929e"], ["Marrom", "#7a4a2a"], ["Turquesa", "#2aa0a0"], ["Vinho", "#6a1e2e"], ["Azul-bebê", "#8ab8e8"]];
  const shade = c => art.mix(c, "#000000", 0.32);
  const PIECES = [
    { k: "tee", label: "Camiseta lisa", slot: "top", two: false, make: (a) => ({ R: a, r: shade(a), G: a }) },
    { k: "stripes", label: "Camiseta listrada", slot: "top", two: true, make: (a, b) => ({ R: a, r: b, G: a, pattern: "stripes" }) },
    { k: "logo", label: "Camiseta com estampa", slot: "top", two: true, make: (a, b) => ({ R: a, r: shade(a), G: a, logo: b }) },
    { k: "plaid", label: "Camisa xadrez", slot: "top", two: false, make: (a) => ({ R: a, r: shade(a), G: a, pattern: "plaid" }) },
    { k: "hoodie", label: "Moletom com capuz", slot: "top", two: true, make: (a, b) => ({ R: a, r: shade(a), G: b }) },
    { k: "pants", label: "Calça", slot: "pants", two: false, make: (a) => ({ B: a }) },
    { k: "shoes", label: "Tênis", slot: "shoes", two: false, make: (a) => ({ W: a }) },
    { k: "cap", label: "Boné", slot: "hat", two: true, make: (a, b) => ({ overlay: "cap", C: a, c: b }) },
    { k: "beanie", label: "Gorro", slot: "hat", two: true, make: (a, b) => ({ overlay: "beanie", C: a, c: b }) },
    { k: "bucket", label: "Chapéu-balde", slot: "hat", two: false, make: (a) => ({ overlay: "bucket", C: a, c: shade(a) }) }
  ];
  function register(it) { if (!EX.ITEM[it.id]) { EX.ITEMS.push(it); EX.ITEM[it.id] = it; } }
  C.hooks.setup.push(() => {
    const s = S0();
    s.custom = s.custom || [];
    s.custom.forEach(register);
    s.phone = s.phone || { msgs: [], theme: 0, orders: [], photos: 0 };
    if (!s.phone.msgs.length) s.phone.msgs.push({ from: "Mamãe", text: "Filho, salvei meu número aqui. Qualquer coisa me liga! ❤", d: s.time.day, h: "07:00", read: false });
  });
  function previewWith(item) {
    const s = S0(), tmp = JSON.parse(JSON.stringify(s.wardrobe));
    EX.ITEM.__preview = item;
    tmp.equip[item.slot] = "__preview";
    if (item.slot !== "costume") tmp.equip.costume = null;
    return art.heroLook(tmp);
  }
  async function pickColor(title, piece, base) {
    const it = await C.openPanel({
      title, right: () => "$" + S0().money,
      note: "Escolha a cor. A prévia mostra como fica em você.",
      groups: [{ label: "", items: COLORS.map(([name, hex]) => ({ label: name, side: "", hex })) }],
      preview: row => row ? previewWith(Object.assign({ id: "__preview", slot: piece.slot }, base(row.hex))) : C.heroLook(),
      onPick: () => "close"
    });
    return it ? it.hex : null;
  }
  EX.customClothes = async function () {
    const s = S0(), price = 15;
    const p = await C.openPanel({
      title: "Ateliê: crie sua roupa", right: () => "$" + s.money,
      note: `Cada peça personalizada custa $${price}. Ela vai direto pro guarda-roupa.`,
      groups: [{ label: "", items: PIECES.map(pc => ({ label: pc.label, side: "$" + price, pc })) }],
      onPick: () => "close"
    });
    if (!p) return;
    const pc = p.pc;
    const a = await pickColor(pc.label + ": cor principal", pc, hex => pc.make(hex, "#f4f4f4"));
    if (!a) return;
    let b = "#f4f4f4";
    if (pc.two) { b = await pickColor(pc.label + ": " + (pc.k === "hoodie" ? "camiseta de dentro" : pc.k === "logo" ? "cor da estampa" : pc.slot === "hat" ? "cor da aba" : "cor das listras"), pc, hex => pc.make(a, hex)); if (!b) return; }
    const cname = (COLORS.find(c => c[1] === a) || ["Colorida"])[0].toLowerCase();
    const item = Object.assign({ id: "cus_" + Date.now().toString(36), slot: pc.slot, name: `${pc.label} ${cname} (minha criação)`, price, custom: true }, pc.make(a, b));
    if (s.money < price) { C.sfx("bump"); return C.say(null, `Falta dinheiro: a peça custa $${price}.`); }
    s.money -= price; C.sfx("coin"); C.sfx("cloth");
    s.custom.push(item); register(item); s.wardrobe.owned.push(item.id);
    const c = await C.choose("Costureira Dona Zezé", `Ficou lindo! "${item.name}". Quer vestir agora?`, ["Vestir agora", "Guardar no guarda-roupa"]);
    if (c === 0) { s.wardrobe.equip[item.slot] = item.id; if (item.slot !== "costume") s.wardrobe.equip.costume = null; }
    C.log("Criou uma roupa: " + item.name);
  };

  // peças vendidas só pela internet (entregues em casa no dia seguinte)
  const ONLINE = [
    { id: "on_jacket_denim", slot: "top", name: "Jaqueta jeans", price: 28, R: "#4a6a9a", r: "#2f4a72", G: "#f0f0f0" },
    { id: "on_tee_neon", slot: "top", name: "Camiseta neon", price: 14, R: "#7ae04a", r: "#4ab02a", G: "#7ae04a", logo: "#22222a" },
    { id: "on_tee_galaxy", slot: "top", name: "Camiseta Galáxia", price: 16, R: "#2a1e5a", r: "#1a1240", G: "#2a1e5a", logo: "#e8b4f2" },
    { id: "on_hoodie_black", slot: "top", name: "Moletom preto oversized", price: 24, R: "#22222a", r: "#121218", G: "#c0303a" },
    { id: "on_shorts", slot: "pants", name: "Bermuda cargo", price: 15, B: "#6a7a4a" },
    { id: "on_pants_white", slot: "pants", name: "Calça branca", price: 16, B: "#e8e8e0" },
    { id: "on_led", slot: "shoes", name: "Tênis de LED", price: 30, W: "#4ae0f2" },
    { id: "on_boots_yellow", slot: "shoes", name: "Galochas amarelas", price: 18, W: "#f2c43a" },
    { id: "on_cap_nasa", slot: "hat", name: "Boné de astronauta", price: 14, overlay: "cap", C: "#f0f0f0", c: "#2f5fb3" },
    { id: "on_beanie_pink", slot: "hat", name: "Gorro rosa com pompom", price: 12, overlay: "beanie", C: "#e05a9a", c: "#f0f0f0" }
  ];
  ONLINE.forEach(i => { i.online = true; register(i); });
  const ONLINE_GADGETS = ["guarda_chuva", "lanterna", "telescope", "kite", "ball"];

  /* ================= Mensagens que chegam sozinhas ================= */
  function msg(from, text) {
    const s = S0(); if (!s || !s.phone) return;
    s.phone.msgs.unshift({ from, text, d: s.time.day, h: C.clock(), read: false });
    if (s.phone.msgs.length > 40) s.phone.msgs.pop();
    C.sfx("blip"); C.toast(`📱 Nova mensagem de ${from}`);
  }
  EX.phoneMsg = msg;
  C.hooks.hour.push(h => {
    const s = S0(); if (!s || !s.phone || rnd() > 0.45) return;
    const home = s.map.startsWith("casa"), mm = s.metro;
    const opts = [];
    if (!home && h >= 18) opts.push(["Mamãe", pick(["Já tá escurecendo, volta pra jantar!", "Onde você tá? Me manda notícia.", "A janta hoje é lasanha. Não demora!"])]);
    if (h === 8 && s.time.wd >= 1 && s.time.wd <= 5) opts.push(["Mamãe", "Bom dia, filho! Não esquece a mochila. ❤"]);
    if (s.stats.hygiene < 30) opts.push(["Mamãe", "Hoje tem banho, hein? Não adianta fugir."]);
    if (h >= 10 && h <= 20) opts.push(["Papai", pick(["Por que o astronauta terminou o namoro? Ele precisava de espaço. 😂", "Sabe qual é o cúmulo da paciência? Esperar o sinal ficar verde... pra pedestre daltônico. Tá, essa foi ruim.", "Filho, se encontrar uma loja de ferramentas, me avisa. Brincadeira. Ou não.", "Orgulho de você, campeão."])]);
    if (h >= 13) opts.push([N.sis, pick(["Se passar numa sorveteria, traz um pra mim? 🙏", "Não mexe no meu carregador!!", "Minhas amigas acharam você fofo. Que vergonha.", "Mãe tá perguntando de você."])]);
    if (s.flags.caioFriend) opts.push([N.friend, pick(["Bora jogar Nipendo mais tarde?", "Viu o vídeo do gato astronauta? KKKK", "Amanhã leva aquele gibi pra escola!"])]);
    opts.push(["Número desconhecido", pick(["PARABÉNS!!! Você ganhou um iate! Clique no link e informe seus dados. (Isso é golpe. Nunca passe seus dados!)", "Oi, sou eu, troquei de número. Me empresta R$ 500? (Golpe clássico. Ignore.)"])]);
    if (mm && mm.news && mm.news[0] && mm.news[0].d === s.time.day) opts.push(["Prefeitura", "Plantão da cidade: " + mm.news[0].text]);
    if (mm && mm.savings > 0) opts.push(["Banco Estrela", `Sua poupança tem $${mm.savings}. Dinheiro guardado rende 3% por dia!`]);
    const [from, text] = pick(opts);
    msg(from, text);
  });
  C.hooks.sleep.push(() => {
    const s = S0(); if (!s.phone || !s.phone.orders.length) return;
    s.phone.orders.forEach(o => {
      if (o.kind === "item" && !s.wardrobe.owned.includes(o.id)) s.wardrobe.owned.push(o.id);
      if (o.kind === "gadget" && !s.gadgets.includes(o.id)) s.gadgets.push(o.id);
    });
    const n = s.phone.orders.length; s.phone.orders = [];
    setTimeout(() => { C.toast(`📦 Chegaram ${n} encomenda(s) da CompraFácil!`); msg("CompraFácil", "Seu pedido foi entregue na porta de casa. Obrigado pela compra!"); }, 1500);
  });

  /* ================= O celular ================= */
  const THEMES = [["Noite estrelada", "#1a2450", "#3a4a8a"], ["Pôr do sol", "#e07a3a", "#7a3a6a"], ["Floresta", "#2a6a3a", "#1a3a24"], ["Oceano", "#1a6a9a", "#0e3a5a"], ["Chiclete", "#e05a9a", "#7a3aa0"], ["Grafite", "#3a3a42", "#16161c"]];
  const APPS = [["map", "🗺️", "Mapa"], ["msg", "💬", "Mensagens"], ["bank", "🏦", "Banco"], ["shop", "🛒", "CompraFácil"], ["call", "📞", "Ligar"], ["news", "📰", "Notícias"], ["cam", "📷", "Câmera"], ["theme", "🎨", "Tema"]];
  const photos = [];
  let open = false, app = null, sel = 0, keyH = null;
  const el = () => document.getElementById("phone");

  function render() {
    const s = S0(), th = THEMES[s.phone.theme || 0], unread = s.phone.msgs.filter(m => !m.read).length;
    const P = el();
    P.style.setProperty("--wall1", th[1]); P.style.setProperty("--wall2", th[2]);
    let body = "";
    if (!app) {
      body = `<div class="ph-grid">${APPS.map(([k, ic, name], i) => `<button class="ph-app${i === sel ? " sel" : ""}" data-app="${k}"><span class="ph-ic">${ic}${k === "msg" && unread ? `<em>${unread}</em>` : ""}</span><span>${name}</span></button>`).join("")}</div>`;
    } else body = `<div class="ph-head"><button class="ph-back" data-act="back">‹</button><b>${esc(APPS.find(a => a[0] === app)[2])}</b></div><div class="ph-body">${appBody()}</div>`;
    P.innerHTML = `<div class="ph-frame"><div class="ph-notch"></div><div class="ph-status"><span>${C.clock()}</span><span>📶 🔋${Math.max(10, 100 - Math.floor((s.time.min % 1440) / 14))}%</span></div><div class="ph-screen">${body}</div><div class="ph-home" data-act="home"></div></div><div class="ph-keys">Esc volta · setas escolhem · Enter abre · C fecha</div>`;
    if (app === "map") drawMap();
  }
  function appBody() {
    const s = S0(), mm = s.metro || { news: [], savings: 0 };
    if (app === "msg") {
      const list = s.phone.msgs.map(m => `<div class="ph-msg${m.read ? "" : " new"}"><b>${esc(m.from)}</b><small>dia ${m.d}, ${esc(m.h)}</small><p>${esc(m.text)}</p></div>`).join("");
      s.phone.msgs.forEach(m => { m.read = true; });
      return list || "<p>Nenhuma mensagem.</p>";
    }
    if (app === "bank") {
      const buys = s.log.filter(l => /^Comprou|Criou|furtado/.test(l)).slice(-6).reverse();
      return `<div class="ph-card"><small>Carteira</small><strong>$${s.money}</strong></div><div class="ph-card alt"><small>Poupança (rende 3% ao dia)</small><strong>$${mm.savings || 0}</strong></div><p class="ph-tip">Deposite e saque nos caixas eletrônicos da Metrópole.</p><h5>Últimos gastos</h5>${buys.map(b => `<div class="ph-row">${esc(b)}</div>`).join("") || "<p>Nada por aqui.</p>"}`;
    }
    if (app === "shop") {
      const items = ONLINE.map(i => ({ kind: "item", id: i.id, name: i.name, price: i.price })).concat(ONLINE_GADGETS.filter(g => EX.GADGETS[g]).map(g => ({ kind: "gadget", id: g, name: EX.GADGETS[g].name, price: EX.GADGETS[g].price || 15 })));
      const owned = it => (it.kind === "item" ? s.wardrobe.owned.includes(it.id) : s.gadgets.includes(it.id)) || s.phone.orders.some(o => o.id === it.id);
      return `<p class="ph-tip">Entrega grátis amanhã de manhã, na porta de casa.</p>${items.map(it => `<button class="ph-row btn" data-buy="${esc(it.kind)}:${esc(it.id)}" ${owned(it) ? "disabled" : ""}><span>${esc(it.name)}</span><b>${owned(it) ? "✓" : "$" + it.price}</b></button>`).join("")}`;
    }
    if (app === "call") {
      const c = [["mom", "Mamãe"], ["dad", "Papai"], ["taxi", "Táxi Cometa ($8)"], ["police", "Polícia (190)"], ["pizza", "Pizzaria (entrega $10)"]];
      if (s.flags.caioFriend) c.push(["caio", N.friend]);
      return c.map(([k, n]) => `<button class="ph-row btn" data-call="${k}"><span>📞 ${esc(n)}</span></button>`).join("");
    }
    if (app === "news") return (mm.news || []).map(n => `<div class="ph-msg"><small>dia ${n.d}, ${esc(n.h)}</small><p>${esc(n.text)}</p></div>`).join("") || "<p>Nenhuma notícia ainda. A cidade está calma... por enquanto.</p>";
    if (app === "cam") return `<button class="ph-row btn" data-act="snap"><span>📸 Tirar foto da tela</span></button><div class="ph-photos">${photos.map(p => `<img src="${p}" alt="foto">`).join("")}</div>${photos.length ? "" : "<p class='ph-tip'>As fotos ficam aqui enquanto o jogo estiver aberto.</p>"}`;
    if (app === "theme") return THEMES.map((t, i) => `<button class="ph-row btn" data-theme="${i}"><span><i class="ph-sw" style="background:linear-gradient(135deg,${t[1]},${t[2]})"></i>${esc(t[0])}</span><b>${(s.phone.theme || 0) === i ? "✓" : ""}</b></button>`).join("") + `<p class="ph-tip">${s.gadgets.includes("capa_celular") ? "Capinha galáctica instalada! 🚀" : "Compre uma capinha na Eletro Byte da Metrópole."}</p>`;
    if (app === "map") {
      const pois = (EX.METRO && s.map === EX.METRO.ID) ? EX.METRO.POIS : [];
      return `<canvas class="ph-map"></canvas><p class="ph-tip">${esc(C.getMap(s.map).def.name)}. Você é o ponto vermelho piscando.${s.metro && s.metro.quest ? " O ponto verde é sua missão." : ""}</p>${pois.slice(0, 40).map((p, i) => `<button class="ph-row btn" data-poi="${i}"><span>📍 ${esc(p.name)}</span></button>`).join("")}`;
    }
    return "";
  }
  const mapCache = {};
  function drawMap() {
    const s = S0(), m = C.getMap(s.map), cv = el().querySelector(".ph-map");
    if (!cv) return;
    if (!mapCache[m.id]) {
      const c = document.createElement("canvas"); c.width = m.w; c.height = m.h;
      const g = c.getContext("2d");
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) {
        const ch = m.grid[y][x];
        g.fillStyle = "=-ЩԲՋ".includes(ch) ? "#4a4d55" : "g*t".includes(ch) ? "#6aa04a" : "@1".includes(ch) ? "#3a7ac8" : "_Ս".includes(ch) ? "#c8c6c0" : "ԴԳ".includes(ch) ? (ch === "Գ" ? "#6a4a2e" : "#e8d49a") : EX.ROOFS && EX.ROOFS.has(ch) ? "#7a6a64" : C.SOLID.has(ch) ? "#9a8a7a" : "#d8b88a";
        g.fillRect(x, y, 1, 1);
      }
      mapCache[m.id] = c;
    }
    const base = mapCache[m.id], k = Math.max(1, Math.min(250 / m.w, 300 / m.h));
    cv.width = Math.round(m.w * k); cv.height = Math.round(m.h * k);
    const g = cv.getContext("2d"); g.imageSmoothingEnabled = false;
    g.drawImage(base, 0, 0, cv.width, cv.height);
    if (EX.METRO && m.id === EX.METRO.ID) EX.METRO.POIS.forEach(p => { g.fillStyle = "#f2d43a"; g.fillRect(p.x * k - 1, p.y * k - 1, 3, 3); });
    const q = s.metro && s.metro.quest;
    if (q && m.id === "metropole") { g.fillStyle = "#3ae07a"; g.fillRect(q.x * k - 2, q.y * k - 2, 5, 5); }
    const P = C.player;
    if (Math.floor(performance.now() / 400) % 2) { g.fillStyle = "#ff2a3a"; g.fillRect(P.x * k - 2, P.y * k - 2, 5, 5); }
  }
  let mapTimer = null;
  function openPhone() {
    if (open || C.ui.busy || C.ui.dialog || C.ui.panel) return;
    const s = S0(); if (!s) return;
    open = true; app = null; sel = 0; C.ui.busy++;
    C.sfx("select");
    el().classList.add("on"); el().setAttribute("aria-hidden", "false");
    render();
    mapTimer = setInterval(() => { if (app === "map") drawMap(); }, 400);
    keyH = e => {
      e.stopPropagation();
      if (e.code === "Escape" || e.code === "Backspace") { e.preventDefault(); if (app) { app = null; render(); } else closePhone(); return; }
      if (e.code === "KeyC") { closePhone(); return; }
      const btns = [...el().querySelectorAll(app ? ".ph-row.btn:not([disabled]), .ph-back" : ".ph-app")];
      const cols = app ? 1 : 4;
      const mv = { ArrowRight: 1, KeyD: 1, ArrowLeft: -1, KeyA: -1, ArrowDown: cols, KeyS: cols, ArrowUp: -cols, KeyW: -cols }[e.code];
      if (mv) { e.preventDefault(); sel = (sel + mv + btns.length) % btns.length; btns.forEach((b, i) => b.classList.toggle("sel", i === sel)); if (btns[sel]) btns[sel].scrollIntoView({ block: "nearest" }); C.sfx("move"); return; }
      if (["Enter", "Space", "KeyE"].includes(e.code)) { e.preventDefault(); if (btns[sel]) btns[sel].click(); }
    };
    addEventListener("keydown", keyH, true);
  }
  function closePhone() {
    if (!open) return;
    open = false; app = null;
    el().classList.remove("on"); el().setAttribute("aria-hidden", "true");
    removeEventListener("keydown", keyH, true); clearInterval(mapTimer);
    C.ui.busy--; C.sfx("back");
  }
  EX.phone = { open: openPhone, close: closePhone };
  document.addEventListener("click", async e => {
    if (!open) return;
    const t = e.target.closest("button, .ph-home");
    if (!t) return;
    const s = S0();
    if (t.dataset.app) { app = t.dataset.app; sel = 0; C.sfx("select"); render(); return; }
    if (t.dataset.act === "back" || t.dataset.act === "home") { app = null; sel = 0; C.sfx("back"); render(); return; }
    if (t.dataset.theme != null) { s.phone.theme = +t.dataset.theme; C.sfx("select"); render(); return; }
    if (t.dataset.poi != null) { const p = EX.METRO.POIS[+t.dataset.poi]; s.metro = s.metro || {}; s.metro.hint = { x: p.x, y: p.y + 1, title: p.name, until: s.time.day * 1440 + s.time.min + 90 }; C.toast("Destino marcado no chão: " + p.name); C.sfx("select"); return; }
    if (t.dataset.buy) {
      const [kind, id] = t.dataset.buy.split(":"), price = kind === "item" ? EX.ITEM[id].price : (EX.GADGETS[id].price || 15);
      if (s.money < price) { C.sfx("bump"); C.toast("Saldo insuficiente."); return; }
      s.money -= price; s.phone.orders.push({ kind, id }); C.sfx("coin");
      C.log("Comprou: " + (kind === "item" ? EX.ITEM[id].name : EX.GADGETS[id].name) + " (online)");
      C.toast("Pedido feito! Chega amanhã de manhã."); render(); return;
    }
    if (t.dataset.act === "snap") {
      const v = document.getElementById("view"), c = document.createElement("canvas");
      c.width = 320; c.height = Math.round(320 * v.height / v.width);
      c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
      photos.unshift(c.toDataURL("image/jpeg", 0.8)); if (photos.length > 6) photos.pop();
      C.sfx("snip"); s.phone.photos = (s.phone.photos || 0) + 1; render(); return;
    }
    if (t.dataset.call) { const k = t.dataset.call; closePhone(); await C.scene(() => call(k)); }
  });

  /* ---------- ligações ---------- */
  async function rideHome(text) {
    await C.playCutscene([{ text: [text], draw: EX.story.SCENES.car("home") }]);
    C.changeMap("casa_terreo", 7, 9, "up");
    S0().awayStart = null; S0().riding = null;
    C.passTime(25);
  }
  async function call(k) {
    const s = S0(), h = C.hour(), home = s.map.startsWith("casa");
    C.sfx("blip");
    if (k === "mom" || k === "dad") {
      const who = k === "mom" ? "Mamãe" : "Papai", n = C.npcs.find(x => x.id === k);
      if (n && n.act === "sleep") return C.say(null, "Chama, chama... ninguém atende. Devem estar dormindo.");
      const c = await C.choose(who + " (no celular)", k === "mom" ? "Oi, meu amor! Tá tudo bem?" : "Fala, campeão! Tudo certo?", home ? ["Só liguei pra dar um oi", "Tchau"] : ["Pode vir me buscar?", "Só liguei pra dar um oi", "Tchau"]);
      if (!home && c === 0) {
        if (k === "dad" && !C.weekend(s.time.wd) && h >= 9 && h < 17) return C.say(who, "Tô no trabalho agora, filho. Pede pra sua mãe ou pega um ônibus, tá?");
        C.addRel(k, -1);
        await C.say(who, "Tô indo! Me espera na calçada, não sai daí.");
        return rideHome(k === "mom" ? "Sua mãe chega de carro e pergunta tudo sobre o seu dia." : "Seu pai chega buzinando e cantando no rádio. Que vergonha. Que alegria.");
      }
      if ((home && c === 0) || (!home && c === 1)) { C.addRel(k, 2); C.addStat("mood", 3); return C.say(who, pick(["Que fofo! Te amo, viu?", "Ligou só pra isso? Ganhei o dia!", "Também tava com saudade."])); }
      return;
    }
    if (k === "taxi") {
      const dests = (EX.STOPS || []).filter(d => d.map !== s.map).concat([{ name: "Casa", map: "casa_terreo", x: 6, y: 9 }]);
      const c = await C.choose("Táxi Cometa", "Táxi Cometa, boa tarde! Pra onde vai? A corrida é $8.", dests.map(d => d.name).concat(["Cancelar"]));
      if (c >= dests.length) return;
      if (s.money < 8) return C.say("Táxi Cometa", "A corrida é $8 e o seu saldo não dá. Desculpa!");
      s.money -= 8; C.sfx("coin");
      const d = dests[c];
      await C.playCutscene([{ text: [pick(["O taxista conta que já levou um astronauta de verdade no banco de trás.", "O táxi corta a cidade. Prédios, praças, a praia lá no fundo.", "O rádio do táxi toca uma música antiga. O motorista canta junto, desafinado."])], draw: EX.story.SCENES.car(d.map === "casa_terreo" ? "home" : "school") }]);
      C.changeMap(d.map, d.x + (d.map === "casa_terreo" ? 1 : 1), d.y, "down");
      if (d.map === "casa_terreo") s.awayStart = null;
      s.riding = null; C.passTime(15); C.log("Pegou um táxi para " + d.name);
      return;
    }
    if (k === "police") {
      const ch = EX.metroDebug && EX.metroDebug.chase;
      if (ch && ch.bandit && s.map === "metropole") { ch.copT = Math.min(ch.copT || 0.5, 0.5) || 0.5; EX.metroRep && EX.metroRep(3); C.sfx("siren"); return C.say("Central 190", "Recebido! Uma viatura já está indo pro local. Fique em segurança!"); }
      const c = await C.choose("Central 190", "190, emergência. Qual é a ocorrência?", ["Estou perdido e é tarde", "Era só um teste...", "Desculpa, liguei errado"]);
      if (c === 0) { if (h >= 19 || h < 6) { ["mom", "dad"].forEach(id => C.addRel(id, -2)); return rideHome("Uma viatura te leva pra casa. O policial liga a sirene só um pouquinho, pra você ver."); } return C.say("Central 190", "Ainda é dia, garoto. Peça ajuda a um adulto ou use o mapa do celular. E não ligue à toa, tá?"); }
      if (EX.metroRep) EX.metroRep(-5);
      return C.say("Central 190", c === 1 ? "Trote para a polícia atrapalha quem precisa de verdade. Não faça mais isso." : "Tudo bem, acontece. Tenha um bom dia.");
    }
    if (k === "pizza") {
      if (!home) return C.say("Pizzaria", "A gente só entrega em casa, campeão. Liga quando estiver lá!");
      if (s.money < 10) return C.say("Pizzaria", "A pizza família é $10. Junta mais um pouquinho!");
      s.money -= 10; C.sfx("coin");
      await C.fade(() => C.passTime(30));
      await C.say(null, "Ding-dong! A pizza chegou quentinha. Todo mundo corre pra mesa.");
      const sc = await EX.mini.play("pizza");
      C.addStat("hunger", 40); C.addStat("mood", 10 + Math.round(sc * 6));
      ["mom", "dad", "sis"].forEach(id => C.addRel(id, 2));
      C.log("Pediu pizza pra família");
      return;
    }
    if (k === "caio") { C.addRel("friend", 3); C.addStat("mood", 5); return C.say(N.friend + " (no celular)", pick(["E aí! Bora no parque amanhã?", "Cara, zerei aquela fase do Astro Salto! Te mostro na escola.", "Minha mãe deixou eu ir na sua casa sábado!"])); }
  }

  // C abre o celular; também fica no menu de pausa
  C.hooks.key.push(e => { if (e.code === "KeyC") openPhone(); });
  C.hooks.pause.push(() => [{ label: "Celular (C)", k: "phone", run: async () => { setTimeout(openPhone, 50); } }]);
})(window.EX);
