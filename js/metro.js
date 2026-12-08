/* Extraordinário: a Metrópole. Um mapa gigante e contínuo (230 x 165 blocos) desenhado em pedaços (chunks),
   com trânsito de verdade (carros que freiam, batem e atropelam), pedestres que decidem sozinhos o que fazer,
   lixo na rua, pegadas na lama, chuva, polícia atrás de bandidos e eventos que surgem do nada.
   Pessoas e carros só existem perto do jogador: aparecem e somem conforme você anda, como os chunks. */
(function (EX) {
  "use strict";
  const C = EX.core, art = EX.art;
  const S0 = () => C.st;
  const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ID = "metropole";
  let seed = 4242; const sr = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const spick = a => a[Math.floor(sr() * a.length)];
  const DV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

  /* ================= Blocos novos ================= */
  const SIGN = { roupas: "Ճ", eletro: "Մ", mercado: "Յ", burger: "Ն", sorvete: "Շ", pet: "Ո", bike: "Չ", livros: "Պ", pizza: "Ռ", banco: "Ց" };
  const SIGN_ART = { "Ճ": ["#e05a9a", "shirt"], "Մ": ["#2a3a7a", "phone"], "Յ": ["#2f9a4a", "cart"], "Ն": ["#e08a2a", "burger"], "Շ": ["#f0a0c8", "cone"], "Ո": ["#8a5ac0", "paw"], "Չ": ["#2a8ad0", "wheel"], "Պ": ["#7a4a2a", "book"], "Ռ": ["#c0303a", "slice"], "Ց": ["#1e4a3a", "coin"] };
  const SOLIDS = "ԵԶԷԸԻԾԿՁՂՎՏՔՖՓ" + Object.values(SIGN).join("");
  SOLIDS.split("").forEach(c => C.SOLID.add(c));
  "ԾԿՎՏՔՖՓ".split("").forEach(c => art.PROPS.add(c));
  ("ԵԷՁՂ" + Object.values(SIGN).join("")).split("").forEach(c => C.WALLISH.add(c));
  EX.ROOFS = new Set(["Զ", "Ի", "%"]);
  EX.MINI_EXTRA = { "Բ": "#e8e8e0", "Ջ": "#e8e8e0", "Գ": "#6a4a2e", "Դ": "#e8d49a", "Ե": "#6a8aa8", "Զ": "#8a8e96", "Է": "#a8a090", "Ը": "#c05a3a", "Ի": "#9aa4a8", "Լ": "#55585f", "Ս": "#b08050", "Щ": "#4a4d55" };
  Object.values(SIGN).forEach(c => { EX.MINI_EXTRA[c] = SIGN_ART[c][0]; });

  const prevTile = art.extra;
  art.extra = function (ch, r, px, v) {
    if (SIGN_ART[ch]) {
      const [bg, icon] = SIGN_ART[ch], fg = "#fff8e8";
      r(0, 0, 16, 16, "#9a9ca6"); r(0, 0, 16, 1, "#b8bac2"); r(0, 3, 16, 9, bg); r(0, 3, 16, 1, "rgba(255,255,255,.35)"); r(0, 11, 16, 1, "rgba(0,0,0,.3)");
      r(0, 13, 16, 3, "#7a7c86"); px([[2, 14], [6, 14], [10, 14], [14, 14]], "#f2e28a");
      if (icon === "shirt") { r(5, 5, 6, 5, fg); r(3, 5, 2, 2, fg); r(11, 5, 2, 2, fg); }
      if (icon === "phone") { r(6, 4, 4, 7, fg); r(7, 5, 2, 4, bg); }
      if (icon === "cart") { r(4, 5, 8, 3, fg); r(5, 8, 6, 1, fg); px([[5, 10], [10, 10]], fg); }
      if (icon === "burger") { r(4, 5, 8, 2, "#f2c070"); r(4, 7, 8, 1, "#5aa04a"); r(4, 8, 8, 1, "#6a3a22"); r(4, 9, 8, 2, "#f2c070"); }
      if (icon === "cone") { r(6, 4, 4, 3, fg); r(7, 7, 2, 4, "#d8a050"); }
      if (icon === "paw") { r(6, 7, 4, 3, fg); px([[5, 5], [7, 4], [9, 4], [11, 5]], fg); }
      if (icon === "wheel") { r(4, 6, 3, 3, fg); r(9, 6, 3, 3, fg); r(6, 5, 4, 1, fg); }
      if (icon === "book") { r(4, 5, 8, 5, fg); r(7, 5, 2, 5, bg); }
      if (icon === "slice") { r(5, 5, 6, 2, "#f2c048"); r(6, 7, 4, 2, "#f2c048"); r(7, 9, 2, 1, "#f2c048"); px([[7, 6]], "#c03a2a"); }
      if (icon === "coin") { r(5, 4, 6, 7, "#f2d43a"); r(7, 5, 2, 5, "#b08a1a"); }
      return true;
    }
    switch (ch) {
      case "Բ": r(0, 0, 16, 16, "#4a4d55"); [1, 6, 11].forEach(y => r(1, y, 14, 3, "#e8e8e0")); return true;
      case "Ջ": r(0, 0, 16, 16, "#4a4d55"); [1, 6, 11].forEach(x => r(x, 1, 3, 14, "#e8e8e0")); return true;
      case "Գ": r(0, 0, 16, 16, "#6a4a2e"); r(2 + v, 3, 5, 3, "#553a22"); r(9, 9 - v, 5, 4, "#553a22"); r(4, 11, 3, 2, "#7e5a38"); r(11, 3, 2, 2, "#7e5a38"); if (v === 2) r(5, 6, 6, 3, "rgba(150,170,190,.45)"); return true;
      case "Դ": r(0, 0, 16, 16, "#e8d49a"); px([[2 + v, 3], [9, 5 + v], [13, 12], [5, 11], [11, 1]], "#d4bc80"); px([[7, 8], [1, 14]], "#f4e6b8"); return true;
      case "Ս": r(0, 0, 16, 16, "#b08050"); [0, 5, 10, 15].forEach(y => r(0, y, 16, 1, "#8a603a")); px([[3, 2], [12, 7], [6, 12]], "#6a4a2a"); return true;
      case "Ե": r(0, 0, 16, 16, "#4a5a6a"); for (let y = 1; y < 16; y += 5) for (let x = 1; x < 16; x += 5) { r(x, y, 4, 4, v === 3 && (x + y) % 3 === 0 ? "#f2e28a" : "#8ab8d8"); r(x, y, 2, 1, "#cfe6f2"); } return true;
      case "Զ": r(0, 0, 16, 16, "#8a8e96"); r(0, 0, 16, 1, "#a8acb4"); r(0, 15, 16, 1, "#6a6e76");
        if (v === 1) { r(3, 4, 9, 7, "#c8ccd4"); r(4, 5, 7, 5, "#9aa0a8"); r(6, 6, 3, 3, "#5a5e66"); }
        else if (v === 2) { r(5, 5, 3, 3, "#5a5e66"); r(10, 9, 2, 4, "#6a6e76"); }
        else if (v === 3) { r(4, 4, 8, 8, "#6a98b8"); r(4, 4, 8, 2, "#8ab8d8"); }
        else px([[4, 6], [11, 10]], "#7a7e86");
        return true;
      case "Ի": r(0, 0, 16, 16, "#9aa4a8"); for (let y = 1; y < 16; y += 3) r(0, y, 16, 1, "#7a8488"); return true;
      case "Է": r(0, 0, 16, 16, "#a8a090"); for (let x = 1; x < 16; x += 3) r(x, 0, 1, 16, "#8a8270"); r(0, 14, 16, 2, "#6a6458"); return true;
      case "Ը": { const c = ["#c05a3a", "#2a6ad0", "#3a8a4a", "#e08a2a"][v]; r(0, 1, 16, 14, c); for (let x = 1; x < 16; x += 2) r(x, 2, 1, 12, "rgba(0,0,0,.18)"); r(0, 1, 16, 1, "rgba(255,255,255,.3)"); r(0, 14, 16, 1, "rgba(0,0,0,.35)"); return true; }
      case "Լ": r(0, 0, 16, 16, "#55585f"); r(0, 0, 1, 16, "#e8e8e0"); px([[6, 5], [11, 12]], "#4a4d55"); return true;
      case "Ծ": r(2, 7, 12, 7, "#c8ccd4"); r(2, 7, 12, 2, "#e8eaf0"); r(3, 14, 3, 2, "#2a2a30"); r(10, 14, 3, 2, "#2a2a30"); r(7, 0, 2, 8, "#7a8490"); r(1, 0, 14, 4, "#d0303a"); [2, 6, 10].forEach(x => r(x, 0, 2, 4, "#f4f4f4")); r(4, 9, 8, 2, "#c86a3a"); return true;
      case "Կ": r(3, 1, 10, 15, "#3a4a6a"); r(3, 1, 10, 2, "#5a6a8a"); r(5, 4, 6, 4, "#1a4a32"); r(6, 5, 3, 1, "#7ae07a"); r(5, 10, 6, 1, "#141820"); r(5, 12, 2, 2, "#c8ccd4"); r(8, 12, 2, 2, "#c8ccd4"); return true;
      case "Ձ": r(0, 0, 16, 16, "#9a9ca6"); r(3, 1, 10, 15, "#3a3a42"); r(4, 2, 8, 14, "#6a4428"); r(4, 2, 8, 1, "#8a5a38"); r(10, 9, 1, 2, "#f2d43a"); return true;
      case "Ղ": r(0, 0, 16, 16, "#3a3a42"); r(1, 1, 14, 12, "#a8d0e8"); r(1, 1, 14, 3, "#cfe6f2"); { const c = ["#e05a6a", "#f2d43a", "#5aa04a", "#4a8ad0"][v]; r(3, 8, 3, 5, c); r(9, 7, 4, 6, ["#7a5aa0", "#e08a2a", "#f4f4f4", "#c03a2a"][v]); } r(0, 13, 16, 3, "#6a6c76"); return true;
      case "Վ": r(7, 5, 2, 11, "#8a603a"); px([[7, 8], [8, 11], [7, 14]], "#6a4a2a"); r(2, 2, 12, 3, "#3a9a4a"); r(0, 4, 5, 2, "#3a9a4a"); r(11, 4, 5, 2, "#3a9a4a"); r(5, 0, 6, 2, "#5aba5a"); r(6, 4, 4, 2, "#7a4a2a"); return true;
      case "Տ": r(7, 8, 2, 8, "#c8ccd4"); r(1, 1, 14, 9, "#e05a4a"); [3, 9].forEach(x => r(x, 1, 3, 9, "#f4f4f4")); r(1, 9, 14, 1, "rgba(0,0,0,.2)"); return true;
      case "Ք": r(7, 6, 2, 10, "#4a4d55"); r(5, 0, 6, 8, "#2a2a30"); r(6, 1, 4, 2, "#d0303a"); r(6, 3, 4, 2, "#5a5a20"); r(6, 5, 4, 2, "#205a2a"); return true;
      case "Ֆ": r(1, 7, 14, 7, "#8a5a38"); r(1, 7, 14, 1, "#a87a50"); r(4, 2, 8, 6, "#e8eaf0"); r(10, 3, 2, 6, "#c8ccd4"); r(5, 4, 4, 2, "#d0303a"); r(2, 14, 2, 2, "#5a3a22"); r(12, 14, 2, 2, "#5a3a22"); return true;
      case "Փ": r(3, 11, 10, 4, "#5a3a22"); r(5, 4, 6, 8, "#e05a2a"); r(6, 2, 4, 6, "#f2a43a"); r(7, 6, 2, 4, "#f8e070"); r(2, 13, 12, 2, "#8a8e96"); return true;
    }
    return prevTile ? prevTile(ch, r, px, v) : false;
  };

  /* ================= Geração da Metrópole ================= */
  const MW = 230, MH = 165, RY = [6, 32, 58, 84, 110, 136], VX = [6, 36, 66, 96, 126, 156, 186, 216];
  const VEND = RY[RY.length - 1] + 4;
  const G = Array.from({ length: MH }, () => new Array(MW).fill("g"));
  const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < MW && y < MH) G[y][x] = c; };
  const get = (x, y) => (x >= 0 && y >= 0 && x < MW && y < MH) ? G[y][x] : null;
  const rect = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(x, y, c); };
  const warps = [], POIS = [], SHOPMAPS = [], RESIDENTS = [], BENCHES = [];
  const hLane = {}, vLane = {};

  // bordas: floresta ao norte, portal a oeste, praia ao sul, mata a leste
  for (let x = 0; x < MW; x++) { set(x, 0, "t"); if (x % 3 === 0) set(x, 2 + (x % 2), "t"); if (x % 7 === 2) set(x, 4, "Գ"); }
  rect(0, 1, 5, 31, "_"); for (let y = 32; y < MH; y++) set(0, y, "t");
  for (let y = 0; y < MH; y++) { set(MW - 1, y, "t"); if (y % 4 === 0) set(MW - 4, y, "t"); }
  rect(1, 143, MW - 2, 144, "_"); rect(1, 145, MW - 2, 145, "Ս"); rect(1, 146, MW - 2, 152, "Դ"); rect(0, 153, MW - 1, MH - 1, "@");
  for (let x = 6; x < MW - 4; x += 9) { set(x, 147, "Վ"); set(x + 4, 149, "Տ"); }
  for (let x = 20; x < MW - 10; x += 47) set(x, 151, "Փ");

  // ruas: calçada dupla, faixa, canteiro, faixa, calçada dupla
  RY.forEach(ry => {
    for (let x = 0; x < MW; x++) { set(x, ry, "_"); set(x, ry + 1, "_"); set(x, ry + 2, "="); set(x, ry + 3, "-"); set(x, ry + 4, "="); set(x, ry + 5, "_"); set(x, ry + 6, "_"); }
    hLane[ry + 2] = "left"; hLane[ry + 4] = "right";
  });
  VX.forEach(v => {
    for (let y = 1; y <= VEND; y++) {
      const inH = RY.some(ry => y >= ry + 2 && y <= ry + 4);
      set(v, y, inH ? "=" : "_"); set(v + 1, y, inH ? "Բ" : "_"); set(v + 5, y, inH ? "Բ" : "_"); set(v + 6, y, inH ? "=" : "_");
      const zebra = RY.some(ry => y === ry + 1 || y === ry + 5);
      set(v + 2, y, zebra ? "Ջ" : "="); set(v + 4, y, zebra ? "Ջ" : "="); set(v + 3, y, inH ? "=" : zebra ? "Ջ" : "Щ");
    }
    vLane[v + 2] = "down"; vLane[v + 4] = "up";
  });
  // semáforos nas esquinas
  VX.forEach(v => RY.forEach(ry => { set(v, ry, "Ք"); set(v + 6, ry + 6, "Ք"); }));

  const isLane = (x, y, dir) => (dir === "left" || dir === "right") ? hLane[y] === dir && x >= 0 && x < MW : vLane[x] === dir && y >= 1 && y <= VEND;
  const laneAt = (x, y) => !!(hLane[y] || (vLane[x] && y >= 1 && y <= VEND));

  // tipos de loja e seus estoques
  const F = (id, name, price, hunger, mood, food, mg) => ({ kind: "food", id, name, price, hunger, mood, food, mg });
  const GD = id => ({ kind: "gadget", id, name: EX.GADGETS[id].name, price: EX.GADGETS[id].price || 15 });
  const IT = id => ({ kind: "item", id, name: EX.ITEM[id].name, price: EX.ITEM[id].price });
  const inst = (id, name, price, apply, msg) => ({ kind: "instant", id, name, price, apply, msg });
  Object.assign(EX.GADGETS, {
    lanterna: { name: "Lanterna de bolso", desc: "À noite você enxerga bem mais longe.", price: 12 },
    guarda_chuva: { name: "Guarda-chuva", desc: "A chuva não estraga seu humor.", price: 9 },
    fone: { name: "Fone de ouvido", desc: "Música no caminho: o humor sobe enquanto você anda.", price: 25 },
    capa_celular: { name: "Capinha de celular galáctica", desc: "Deixa o celular com cara de nave.", price: 8 }
  });
  const SHOP_TYPES = {
    roupas: { names: ["Moda Urbana", "Estilo Jovem", "Vista-se Bem", "Armário da Moda"], hello: "Oi! Temos peças novas e um ateliê pra você criar a sua roupa.", stock: () => EX.ITEMS.filter(i => i.price > 0 && i.slot !== "costume" && !i.custom && !i.online).map(i => IT(i.id)), fx: "R", fx2: "M" },
    eletro: { names: ["Eletro Byte", "TecnoMundo", "Planeta Digital"], hello: "Bem-vindo! Tudo em até dez vezes. Brincadeira, aqui é só à vista.", stock: () => [GD("lanterna"), GD("fone"), GD("capa_celular"), GD("suipe")], fx: "ψ", fx2: "?" },
    mercado: { names: ["Supermercado Bom Preço", "Mercado da Esquina", "Atacadão Popular"], hello: "Pode pegar uma cestinha ali na entrada!", stock: () => [F("apple", "Maçã", 1, 10, 3, "pancake"), F("banana", "Banana", 1, 12, 3, "pancake"), F("juice", "Suco de caixinha", 1, 8, 4, "pancake", "sip"), F("sandwich", "Sanduíche natural", 4, 30, 5, "pancake"), F("cookies", "Biscoito recheado", 2, 12, 8, "pancake"), inst("soap2", "Sabonete esportivo", 2, s => { s.stats.hygiene = Math.min(100, s.stats.hygiene + 25); }, "Cheirinho de banho tomado.")], fx: "z", fx2: "F" },
    burger: { names: ["Burger Bros", "Lanchonete do Zé", "Hamburgueria Asteroide"], hello: "Saindo um lanche caprichado!", stock: () => [F("xburger", "X-Burguer", 6, 45, 10, "burger", "stack"), F("xsalada", "X-Salada", 7, 50, 10, "burger", "stack"), F("refri", "Refrigerante", 2, 5, 6, "burger", "sip"), F("milkshake", "Milk-shake", 4, 15, 12, "icecream", "sip")], fx: "σ", fx2: "T" },
    sorvete: { names: ["Gelato Polar", "Sorveteria Iglu"], hello: "Quer provar um sabor antes?", stock: () => [F("ice1", "Casquinha de morango", 3, 10, 12, "icecream", "lick"), F("ice2", "Taça de chocolate", 5, 18, 15, "icecream", "lick"), F("acai", "Açaí com banana", 6, 30, 14, "icecream", "lick")], fx: "σ", fx2: "F" },
    pet: { names: ["Pet Feliz", "Mundo Animal"], hello: "Olha esses filhotinhos na vitrine! (Eles não estão à venda, só pra olhar.)", stock: () => [GD("dog_treat"), GD("dog_toy"), inst("collar", "Coleira nova para a " + EX.NAMES.dog, 10, s => { s.rel.dog = Math.min(100, (s.rel.dog || 50) + 10); }, EX.NAMES.dog + " vai amar!")], fx: "z", fx2: "p" },
    bike: { names: ["Pedal Radical", "Bike & Cia"], hello: "Bicicleta boa é bicicleta revisada!", stock: () => [GD("bike"), GD("skate"), IT("cap_blue"), inst("revisao", "Revisão completa da bike", 6, s => { s.flags.bikeFast = true; }, "A bike ficou mais rápida!")], fx: "?", fx2: "K" },
    livros: { names: ["Livraria Página Mágica", "Sebo do Saber"], hello: "Shh... aqui o silêncio também é à venda. De graça.", stock: () => [GD("book_space"), GD("comic"), inst("atlas", "Atlas do Universo", 9, s => { if (s.hobbies) s.hobbies.astro += 2; s.stats.mood = Math.min(100, s.stats.mood + 6); }, "Você folheia: nebulosas, galáxias, buracos negros!")], fx: "B", fx2: "T" },
    pizza: { names: ["Pizzaria Bella Napoli", "Forno a Lenha 24h"], hello: "Saindo do forno! Quer uma fatia?", stock: () => [F("slice2", "Fatia de calabresa", 3, 30, 8, "pizza", "pizza"), F("slice3", "Fatia de quatro queijos", 4, 32, 10, "pizza", "pizza"), F("refri2", "Guaraná", 2, 5, 6, "burger", "sip")], fx: "σ", fx2: "T" }
  };
  const CLERKS = ["Bia", "Rogério", "Tati", "Jorge", "Lu", "Marcão", "Dani", "Akira", "Fátima", "Igor", "Renata", "Zeca", "Nanda", "Hugo", "Paty", "Otávio"];
  const shopCount = {};

  function shopInterior(type, mapId, title, bx, by) {
    const t = SHOP_TYPES[type], A = t.fx, B = t.fx2;
    const top = type === "livros" ? "#BBBBwwBBBBBB#" : type === "mercado" ? "#FFFFwwFFFFFF#" : "#ww" + A + A + "www" + A + A + "wwp#";
    const rows = ["##############", top, "#............#", `#.${A}${A}.${A}${A}..ccc.#`, "#............#", `#.${A}${A}.${A}${A}......#`, `#......${B}${B}${type === "roupas" ? "Ֆ" : "."}...#`, "#p..........p#", "######D#######"];
    EX.MAPS[mapId] = { name: title, interior: true, floor: ",", shopId: mapId, rows: rows.map(r => r.replace(/\./g, ",")), warps: [{ x: 6, y: 8, to: ID, tx: bx, ty: by, dir: "down", sfx: "door" }] };
  }
  function houseInterior(mapId, title, bx, by) {
    const rs = ["##############", spick(["#GwwBB#wwFKjO#", "#BBwGw#wwFKjO#", "#7wwPB#wwFKjO#"]), "#.....#,,,,,,#", "#.CCC.#,,TT,,#", "#......,,TT,,#", "#.rrr.#,,,,,,#", "#.pVp.#,,,,p,#", "#............#", "######D#######"];
    EX.MAPS[mapId] = { name: title, interior: true, floor: ".", rows: rs, warps: [{ x: 6, y: 8, to: ID, tx: bx, ty: by, dir: "down", sfx: "door" }] };
  }

  // prédio com telhado em cima e fachada embaixo; a porta fica no último andar da fachada
  function building(x0, yTop, w, h, kind, opt) {
    const roof = kind === "house" ? "%" : kind === "warehouse" ? "Ի" : "Զ";
    for (let y = yTop; y < yTop + h; y++) for (let x = x0; x < x0 + w; x++) {
      const lx = x - x0, fy = y - yTop;
      if (fy < h - 2) set(x, y, roof);
      else if (fy === h - 2) set(x, y, kind === "house" ? (lx % 3 === 1 ? "I" : "H") : kind === "shop" ? SIGN[opt.type] : kind === "warehouse" ? "Է" : "Ե");
      else set(x, y, kind === "house" ? (lx % 3 === 1 ? "I" : "H") : kind === "shop" ? "Ղ" : kind === "warehouse" ? "Է" : "Ե");
    }
    const dx = x0 + Math.floor(w / 2), dy = yTop + h - 1;
    if (kind === "shop") {
      const type = opt.type, n = (shopCount[type] = (shopCount[type] || 0) + 1);
      const mapId = `metro_${type}_${n}`, title = SHOP_TYPES[type].names[(n - 1) % SHOP_TYPES[type].names.length] + (n > SHOP_TYPES[type].names.length ? " " + n : "");
      set(dx, dy, "s");
      shopInterior(type, mapId, title, dx, dy + 1);
      EX.SHOPS[mapId] = { title, clerk: CLERKS[SHOPMAPS.length % CLERKS.length], hello: SHOP_TYPES[type].hello, stock: SHOP_TYPES[type].stock };
      warps.push({ x: dx, y: dy, to: mapId, tx: 6, ty: 7, dir: "up", sfx: "door", shop: true });
      SHOPMAPS.push({ mapId, type, title, x: dx, y: dy });
      POIS.push({ x: dx, y: dy, name: title, type });
    } else if (kind === "house" && opt.open) {
      const mapId = `metro_casa_${RESIDENTS.length + 1}`;
      const name = spick(["Sr.", "Sra.", "Dona", "Seu"]) + " " + spick(["Ferreira", "Lopes", "Yamamoto", "Okafor", "Ribeiro", "Andrade", "Weiss", "Barros", "Cohen", "Sato", "Pires", "Lima"]);
      set(dx, dy, "0");
      houseInterior(mapId, "Casa de " + name, dx, dy + 1);
      warps.push({ x: dx, y: dy, to: mapId, tx: 6, ty: 7, dir: "up", sfx: "door", resident: "res_" + mapId });
      RESIDENTS.push({ id: "res_" + mapId, name, map: mapId });
    } else set(dx, dy, "Ձ");
  }

  const ZONES = ["RRPDCII", "RRCDDCI", "RCDXCPR", "RPCDCRR", "CRCPCRC"];
  const STYPES = ["roupas", "burger", "mercado", "eletro", "sorvete", "pizza", "pet", "livros", "bike", "roupas", "mercado", "burger"];
  let shopIx = 0, houseIx = 0;
  const nextShop = () => STYPES[shopIx++ % STYPES.length];

  for (let by = 0; by < RY.length - 1; by++) for (let bx = 0; bx < VX.length - 1; bx++) {
    const x0 = VX[bx] + 7, y0 = RY[by] + 7, x1 = VX[bx + 1] - 1, y1 = RY[by + 1] - 1, z = ZONES[by][bx];
    rect(x0, y0, x1, y1, "g");
    // mobília das calçadas que encostam no quarteirão
    for (let x = x0 + 2; x < x1; x += 6) { set(x, y0 - 1, (x / 6) % 3 < 1 ? "t" : "l"); set(x, y1 + 1, (x / 6) % 4 < 1 ? "x" : (x / 6) % 5 < 1 ? "y" : "l"); }
    if (z === "P") {
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const k = sr(); if (k < .07) set(x, y, "t"); else if (k < .1) set(x, y, "*"); }
      const lx = x0 + 3 + Math.floor(sr() * 6), ly = y0 + 3;
      rect(lx, ly, lx + 6, ly + 3, "@"); set(lx, ly, "g"); set(lx + 6, ly + 3, "g");
      for (let x = x0; x <= x1; x++) set(x, y0 + 9, "Գ");
      for (let y = y0; y <= y1; y++) set(x0 + 15, y, "Գ");
      for (let x = x0 + 2; x <= x1 - 2; x += 5) { set(x, y0 + 8, "q"); BENCHES.push([x, y0 + 8]); }
      set(x0 + 17, y0 + 12, "3"); set(x0 + 19, y0 + 12, "4"); set(x0 + 3, y0 + 14, "Ծ"); set(x0 + 9, y0 + 14, "x"); set(x0 + 12, y0 + 16, "x");
      continue;
    }
    if (z === "X") {
      rect(x0, y0, x1, y1, "_");
      const cx = x0 + 11, cy = y0 + 9;
      set(cx, cy, "{"); set(cx, cy - 4, "Ц");
      [[-6, -5], [6, -5], [-6, 5], [6, 5], [-9, 0], [9, 0]].forEach(([dx, dy]) => set(cx + dx, cy + dy, "t"));
      [[-3, -2], [3, -2], [-3, 2], [3, 2]].forEach(([dx, dy]) => { set(cx + dx, cy + dy, "q"); BENCHES.push([cx + dx, cy + dy]); });
      [[-8, 6], [8, -6], [0, 7]].forEach(([dx, dy]) => set(cx + dx, cy + dy, "*"));
      set(x0 + 2, y0 + 2, "Ծ"); set(x1 - 2, y1 - 2, "Ծ"); set(x0 + 2, y1 - 1, "Կ"); set(x1 - 3, y0 + 1, "x"); set(x0 + 5, y1 - 3, "y"); set(cx + 4, cy + 6, "x");
      POIS.push({ x: cx, y: cy + 1, name: "Praça da Liberdade", type: "praca" });
      continue;
    }
    // faixa de cima (porta para a passagem do meio), passagem, quintais e faixa de baixo (porta para a rua)
    rect(x0, y0 + 7, x1, y0 + 8, "_");
    if (z === "R") {
      [0, 8, 16].forEach(dx => building(x0 + dx, y0, 7, 7, "house", { open: (houseIx++ % 5) === 2 }));
      [0, 8, 16].forEach(dx => building(x0 + dx, y0 + 11, 7, 8, "house", { open: (houseIx++ % 5) === 2 }));
      for (let x = x0; x <= x1; x++) set(x, y0 + 9, x % 8 === 7 ? "t" : "(");
      for (let x = x0 + 1; x <= x1; x += 4) set(x, y0 + 10, sr() < .5 ? "*" : "g");
      [7, 15].forEach(dx => { for (let y = y0; y <= y0 + 6; y++) set(x0 + dx, y, y % 3 === 0 ? "t" : "g"); });
      if (sr() < .5) rect(x0 + 9, y0 + 9, x0 + 12, y0 + 10, "1");
    } else if (z === "C") {
      [0, 8, 16].forEach(dx => building(x0 + dx, y0 + 11, 7, 8, "shop", { type: nextShop() }));
      rect(x0, y0, x1, y0 + 6, "Լ");
      for (let x = x0; x <= x1; x += 4) set(x, y0 + 3, "_");
      set(x0 + 1, y0 + 9, "Ծ"); set(x0 + 5, y0 + 9, "Կ"); set(x0 + 9, y0 + 9, "x"); set(x0 + 14, y0 + 10, "t"); set(x0 + 19, y0 + 9, "q"); BENCHES.push([x0 + 19, y0 + 9]);
      for (let x = x0; x <= x1; x++) if (get(x, y0 + 10) === "g" && x % 3) set(x, y0 + 10, "_");
    } else if (z === "D") {
      building(x0, y0, 11, 7, "office"); building(x0 + 12, y0, 11, 7, "office");
      building(x0, y0 + 11, 7, 8, "shop", { type: nextShop() }); building(x0 + 8, y0 + 11, 8, 8, "office"); building(x0 + 17, y0 + 11, 6, 8, "shop", { type: nextShop() });
      rect(x0, y0 + 9, x1, y0 + 10, "_");
      set(x0 + 3, y0 + 9, "t"); set(x0 + 11, y0 + 9, "q"); BENCHES.push([x0 + 11, y0 + 9]); set(x0 + 19, y0 + 9, "t"); set(x0 + 7, y0 + 10, "Կ"); set(x0 + 15, y0 + 10, "x");
      // um banco com caixa eletrônico na frente
      if (bx === 3 && by === 1) { for (let x = x0 + 8; x < x0 + 16; x++) set(x, y0 + 17, SIGN.banco); set(x0 + 10, y0 + 19 > y1 ? y1 : y0 + 19, "Կ"); }
    } else if (z === "I") {
      building(x0, y0, 11, 7, "warehouse"); building(x0 + 12, y0, 11, 7, "warehouse");
      building(x0 + 4, y0 + 11, 15, 8, "warehouse");
      for (let x = x0; x <= x1; x += 2) if (sr() < .5) set(x, y0 + 9 + (x % 2), "Ը");
      for (let y = y0 + 11; y <= y1; y++) { set(x0, y, sr() < .3 ? "Ը" : "Գ"); set(x0 + 1, y, "Գ"); set(x1, y, sr() < .4 ? "Ը" : "g"); }
    }
  }
  POIS.push({ x: 20, y: 150, name: "Praia do Farol", type: "praia" });
  // nada de poste ou lixeira bloqueando porta
  for (let y = 1; y < MH; y++) for (let x = 0; x < MW; x++) if ("ltxy".includes(G[y][x]) && "s0Ձ".includes(G[y - 1][x])) G[y][x] = "_";
  // ponto de ônibus da Metrópole, perto do portal de entrada
  set(4, 12, "Б");
  const def = { name: "Metrópole", interior: false, floor: "_", rows: G.map(r => r.join("")), warps, edges: { left: { to: "centro", tx: 63, dy: -2 } }, metro: true };
  EX.MAPS[ID] = def;
  EX.MAPS.centro.edges = Object.assign({}, EX.MAPS.centro.edges, { right: { to: ID, tx: 0, dy: 2 } });
  if (EX.STOPS) EX.STOPS.push({ name: "Metrópole (Praça da Liberdade)", map: ID, x: 4, y: 12 });
  EX.METRO = { ID, POIS, SHOPMAPS, MW, MH, hLane, vLane };

  /* ---------- balconistas e moradores ---------- */
  const prevNPC = EX.EXTRA_NPCS;
  EX.EXTRA_NPCS = function (h) {
    const list = prevNPC ? prevNPC(h) : [];
    const skins = ["light", "tan", "brown", "dark"], hairs = ["dark", "black", "blond", "red", "gray", "auburn"], styles = ["short", "long", "curly", "bun", "ponytail", "bald"];
    const tops = ["#5a7ab0", "#a05a5a", "#5a9a6a", "#c0a050", "#7a5aa0", "#4a8a9a", "#b06a3a", "#e05a9a"];
    SHOPMAPS.forEach((sh, i) => {
      list.push(h.mkNPC({ id: "clerk_" + sh.mapId, name: EX.SHOPS[sh.mapId].clerk, staticNPC: true, shopKey: sh.mapId,
        look: h.L({ skin: skins[i % 4], hairColor: hairs[(i + 1) % 6], styles: [styles[i % 6]], glasses: i % 5 === 3 ? "#2b1d16" : undefined, top: { R: tops[i % 8], r: tops[(i + 3) % 8], G: "#f4f4f4", logo: i % 2 ? "#f4f4f4" : undefined }, tall: 1 + (i % 2) }),
        pers: { gentil: .8, energia: .5, social: .7, rigor: .5, humor: .6 }, schedule: () => h.at(sh.mapId, 10, 2, "work", "down") }));
    });
    RESIDENTS.forEach((r, i) => list.push(h.mkNPC({ id: r.id, name: r.name, resident: true,
      look: h.L({ skin: skins[(i + 2) % 4], hairColor: hairs[(i + 3) % 6], styles: [styles[(i + 2) % 6]].concat(i % 3 === 0 ? ["beard"] : []), top: { R: tops[(i + 4) % 8], r: tops[(i + 1) % 8], G: "#f4f4f4" }, tall: 1 + (i % 2) }),
      pers: { gentil: .3 + (i % 7) * .1, energia: .4, social: .5, rigor: .5, humor: .3 + (i % 4) * .17 },
      schedule: () => h.at(r.map, i % 2 ? 3 : 11, 4, "home", "down") })));
    return list;
  };

  /* ================= Estado da cidade (salvo junto com o jogo) ================= */
  function M() {
    const s = S0();
    if (!s.metro) s.metro = { rep: 50, carry: 0, trash: [], news: [], tasks: {}, copSkill: 0, banditSkill: 0, savings: 0, quest: null, littered: 0 };
    return s.metro;
  }
  function news(text) { const s = S0(); M().news.unshift({ d: s.time.day, h: C.clock(), text }); if (M().news.length > 25) M().news.pop(); }
  EX.metroNews = news;
  function cityTask(label) {
    const s = S0(), t = M().tasks, d = s.time.day;
    t[d] = (t[d] || 0) + 1;
    C.toast(`Tarefa da cidade: ${label} (${Math.min(t[d], 8)}/8)`);
    if (t[d] === 8) { s.money += 20; C.sfx("heart"); C.toast("Todas as tarefas da cidade de hoje! Bônus de $20."); news(`${s.hero} foi eleito "cidadão mirim do dia" pela prefeitura.`); }
  }
  function rep(v) { const m = M(); m.rep = clamp(m.rep + v, 0, 100); }
  EX.metroRep = rep;

  /* ================= Trânsito: carros de verdade ================= */
  const cars = [];
  const CAR_COLORS = ["#c0303a", "#2f6ad0", "#e8e8e8", "#2a2a30", "#5a9a6a", "#8a8e96", "#e08a2a", "#7a3a8a", "#3a5a8a", "#a8a070"];
  const sprCache = new Map();
  function carSprite(kind, color, dir) {
    const key = kind + color + dir;
    if (sprCache.has(key)) return sprCache.get(key);
    const L = kind === "van" || kind === "icecream" ? 26 : 22, Wd = 13;
    const base = document.createElement("canvas"); base.width = L; base.height = Wd;
    const g = base.getContext("2d"), r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const body = kind === "taxi" ? "#f2c43a" : kind === "police" ? "#f4f4f4" : kind === "icecream" ? "#f8f4f0" : color;
    r(3, 0, 4, 1, "#1a1a20"); r(L - 7, 0, 4, 1, "#1a1a20"); r(3, Wd - 1, 4, 1, "#1a1a20"); r(L - 7, Wd - 1, 4, 1, "#1a1a20");
    r(1, 1, L - 2, Wd - 2, "#1e1e26"); r(2, 1, L - 4, Wd - 2, body);
    r(2, 1, L - 4, 1, "rgba(255,255,255,.35)"); r(2, Wd - 2, L - 4, 1, "rgba(0,0,0,.25)");
    if (kind === "police") { r(2, 1, 5, Wd - 2, "#1e2a4a"); r(L - 7, 1, 5, Wd - 2, "#1e2a4a"); }
    if (kind === "van" || kind === "icecream") { r(4, 2, L - 11, Wd - 4, kind === "icecream" ? "#f8e0ec" : "rgba(255,255,255,.18)"); r(L - 7, 2, 3, Wd - 4, "#8ab8d8"); if (kind === "icecream") { r(8, 4, 4, 3, "#f0a0c8"); r(9, 7, 2, 2, "#d8a050"); r(4, Wd - 3, L - 11, 1, "#e05a9a"); } }
    else { r(7, 2, 8, Wd - 4, "rgba(255,255,255,.22)"); r(15, 2, 3, Wd - 4, "#8ab8d8"); r(15, 2, 1, Wd - 4, "#cfe6f2"); r(5, 2, 2, Wd - 4, "#6a98b8"); }
    if (kind === "taxi") { r(9, 5, 4, 3, "#f4f4f4"); r(10, 5, 1, 1, "#2a2a30"); r(12, 6, 1, 1, "#2a2a30"); }
    r(L - 2, 2, 1, 2, "#f8f0b0"); r(L - 2, Wd - 4, 1, 2, "#f8f0b0"); r(1, 2, 1, 2, "#e04040"); r(1, Wd - 4, 1, 2, "#e04040");
    const c = document.createElement("canvas"), vert = dir === "up" || dir === "down";
    c.width = vert ? Wd : L; c.height = vert ? L : Wd;
    const g2 = c.getContext("2d");
    g2.translate(c.width / 2, c.height / 2);
    g2.rotate({ right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[dir]);
    g2.drawImage(base, -L / 2, -Wd / 2);
    sprCache.set(key, c);
    return c;
  }
  const carPos = c => { const [dx, dy] = DV[c.dir]; return { x: c.cx + dx * c.p, y: c.cy + dy * c.p }; };
  function carCells(c) { const [dx, dy] = DV[c.dir]; const a = [[c.cx, c.cy]]; if (c.p > 0.1) a.push([c.cx + dx, c.cy + dy]); return a; }
  function carAt(x, y, self) { for (const c of cars) { if (c === self || c.dead) continue; for (const [a, b] of carCells(c)) if (a === x && b === y) return c; } return null; }
  function entAt(x, y) {
    const P = C.player;
    if (P.x === x && P.y === y) return P;
    return C.npcs.find(n => n.map === ID && !n.isDog && n.x === x && n.y === y) || null;
  }
  function spawnCar(kind, near) {
    const P = C.player;
    for (let k = 0; k < 30; k++) {
      let x, y, dir;
      const horiz = rnd() < 0.5;
      if (horiz) { const rows = Object.keys(hLane).map(Number).filter(r => Math.abs(r - P.y) < 26); if (!rows.length) continue; y = pick(rows); dir = hLane[y]; x = clamp(Math.round(P.x + (rnd() < .5 ? -1 : 1) * (16 + rnd() * 10)), 0, MW - 1); }
      else { const cols = Object.keys(vLane).map(Number).filter(c => Math.abs(c - P.x) < 26); if (!cols.length) continue; x = pick(cols); dir = vLane[x]; y = clamp(Math.round(P.y + (rnd() < .5 ? -1 : 1) * (14 + rnd() * 10)), 1, VEND); }
      if (near && Math.abs(x - P.x) + Math.abs(y - P.y) > 22) continue;
      if (carAt(x, y) || entAt(x, y)) continue;
      const careless = rnd() < 0.12 + Math.min(0.08, S0().time.day * 0.006);
      const vmax = kind === "icecream" ? 1.6 : kind === "police" ? 6 : 3.2 + rnd() * 2.2 + (careless ? 1.2 : 0);
      const c = { id: rnd(), kind, color: pick(CAR_COLORS), dir, cx: x, cy: y, p: 0, v: vmax * 0.6, vmax, careless, stopT: 0, crashT: 0, turnCd: 2, waitT: 0, siren: kind === "police" && !!near };
      cars.push(c);
      return c;
    }
    return null;
  }
  function arrive(c) {
    const [dx, dy] = DV[c.dir];
    const cont = isLane(c.cx + dx, c.cy + dy, c.dir);
    const perp = (c.dir === "left" || c.dir === "right") ? (c.cy >= 1 && c.cy <= VEND ? vLane[c.cx] : null) : hLane[c.cy];
    const perpOk = perp && isLane(c.cx + DV[perp][0], c.cy + DV[perp][1], perp);
    c.turnCd--;
    if (!cont && !perpOk) { c.dead = true; return; }
    if (perpOk && (!cont || (c.turnCd <= 0 && rnd() < (c.target ? 0.5 : 0.25)))) {
      if (c.target) { const want = Math.abs(c.target.x - c.cx) > Math.abs(c.target.y - c.cy) ? (c.target.x > c.cx ? "right" : "left") : (c.target.y > c.cy ? "down" : "up"); if (want !== perp && cont) return; }
      c.dir = perp; c.turnCd = 3; c.v *= 0.6;
    }
  }
  const incidents = [];
  function crash(a, b) {
    a.crashT = b.crashT = 16 + rnd() * 8; a.v = b.v = 0;
    C.sfx("crash");
    const P = C.player, d = Math.abs(a.cx - P.x) + Math.abs(a.cy - P.y);
    if (d < 12) C.shakeIt(0.35);
    incidents.push({ x: a.cx, y: a.cy, t: 30, kind: "crash" });
    smoke.push({ x: a.cx, y: a.cy, t: 14 });
    // quem bateu aprende: depois disso dirige com mais cuidado
    a.careless = false; b.careless = false;
    news(pick(["Batida entre dois carros", "Engavetamento leve", "Colisão no cruzamento"]) + ` perto da rua ${Math.floor(a.cy / 26) + 1}. Ninguém se feriu.`);
    if (d < 20) C.toast("CRASH! Dois carros bateram ali perto.");
    setTimeout(() => { if (S0() && S0().map === ID && rnd() < .8) { const pc = spawnCar("police", true); if (pc) { pc.target = { x: a.cx, y: a.cy }; pc.siren = true; } } }, 3000);
  }
  function hitPlayer(c) {
    const s = S0(), P = C.player, m = C.getMap(ID);
    c.stopT = 3; c.v = 0;
    C.sfx("punch"); C.sfx("honk"); C.shakeIt(0.5);
    const [dx, dy] = DV[c.dir], side = [[dy, dx], [-dy, -dx], [dx, dy]];
    push: for (const [ox, oy] of side) for (let k = 1; k <= 3; k++) {
      const x = P.x + ox * k, y = P.y + oy * k;
      if (C.walkable(m, x, y, P) && !laneAt(x, y)) { Object.assign(P, { x, y, fx: x, fy: y, t: 0, moving: false }); break push; }
    }
    C.addStat("energy", -12); C.addStat("mood", -10); C.addStat("hygiene", -6);
    if (s.riding) { s.riding = null; C.toast("Você caiu da bicicleta! Olhe antes de atravessar."); }
    else C.toast(pick(["Ai! Um carro te derrubou. Atravesse na faixa!", "BIIIP! O carro te acertou de raspão. Doeu!", "Você foi atropelado de leve. Olhe para os dois lados!"]));
    C.log("Foi atropelado de leve na Metrópole");
    news(`Motorista distraído derruba criança na Metrópole. ${s.hero} passa bem.`);
  }
  function hitPed(c, n) {
    c.stopT = 2.5; c.v = 0; C.sfx("honk");
    C.bubble(n, "angry", 2); n.path = null;
    const m = C.getMap(ID), t = C.freeTiles(m, n.x, n.y, 2, n).find(t2 => !laneAt(t2.x, t2.y));
    if (t) Object.assign(n, { x: t.x, y: t.y, fx: t.x, fy: t.y, moving: false });
  }
  function updateCar(c, dt) {
    if (c.crashT > 0) { c.crashT -= dt; if (c.crashT <= 0) c.dead = true; return; }
    if (c.stopT > 0) { c.stopT -= dt; return; }
    if (c.kind === "icecream" && c.parked > 0) { c.parked -= dt; c.v = 0; if (Math.floor(c.parked * 3) !== Math.floor((c.parked + dt) * 3) && near(c, 9)) C.sfx("note"); return; }
    const [dx, dy] = DV[c.dir], nx = c.cx + dx, ny = c.cy + dy;
    const occ = carAt(nx, ny, c) || entAt(nx, ny);
    const occ2 = c.v > 2.5 ? (carAt(nx + dx, ny + dy, c) || entAt(nx + dx, ny + dy)) : null;
    let target = c.vmax * (c.turnCd >= 2 ? 0.7 : 1) * (rain.t > 0 ? 0.8 : 1);
    if (occ || occ2) {
      if (c.decided == null) { const isP = (occ || occ2) === C.player; c.decided = rnd() < (c.careless ? (isP ? 0.6 : 0.7) : (isP ? 0.985 : 0.985)); }
      if (c.decided) target = occ ? 0 : Math.min(target, 1.2);
    } else c.decided = null;
    if (c.kind === "icecream" && near(c, 7) && !c.parkedOnce) { c.parked = 25; c.parkedOnce = true; C.toast("O caminhão de sorvete parou ali! ♪"); return; }
    c.v += (target - c.v) * Math.min(1, dt * (target < c.v ? 7 : 1.6));
    if (c.v < 0.05 && occ) {
      c.waitT += dt;
      if (occ === C.player && c.waitT > 1.6 && !c.honked) { c.honked = true; C.sfx("honk"); C.toast("BIIIP! O motorista quer passar."); }
      return;
    }
    c.waitT = 0; c.honked = false;
    c.p += c.v * dt;
    if (c.p >= 1) {
      const o = carAt(nx, ny, c) || entAt(nx, ny);
      if (o) {
        if (c.v > 1.4) {
          if (o === C.player) hitPlayer(c);
          else if (o.cx != null) crash(c, o);
          else hitPed(c, o);
        }
        c.p = 0.92; c.v = 0;
        return;
      }
      c.cx = nx; c.cy = ny; c.p -= 1;
      arrive(c);
    }
  }
  const near = (c, r) => Math.abs(c.cx - C.player.x) + Math.abs(c.cy - C.player.y) <= r;
  // carros bloqueiam a passagem de quem anda a pé
  C.hooks.block.push((m, x, y, self) => m.id === ID && !!carAt(x, y));

  /* ================= Pedestres que pensam sozinhos ================= */
  const peds = [];
  let pedN = 0;
  const SKINS = ["light", "tan", "brown", "dark"], HAIRS = ["dark", "black", "blond", "red", "gray", "auburn"], STYLES = ["short", "long", "curly", "bun", "ponytail", "bald", "shaggy"];
  const TOPS = [["#5a7ab0", "#3a5a90"], ["#a05a5a", "#7a3a3a"], ["#5a9a6a", "#3a7a4a"], ["#c0a050", "#9a8030"], ["#7a5aa0", "#5a3a80"], ["#e8e8e8", "#b8b8c0"], ["#2a2a32", "#1a1a20"], ["#e05a9a", "#b03a7a"], ["#e08a2a", "#b06a1a"], ["#4a8a9a", "#2a6a7a"]];
  const FIRST = ["Ana", "Bruno", "Carla", "Diego", "Elisa", "Fábio", "Gabi", "Heitor", "Íris", "João", "Kátia", "Léo", "Marta", "Nico", "Olga", "Pedro", "Quézia", "Raul", "Sofia", "Tiago", "Ursula", "Vítor", "Wesley", "Ximena", "Yuri", "Zuleica", "Dona Cida", "Seu Arlindo", "Tia Neide", "Vó Lurdes"];
  function makePed(role) {
    const i = pedN++, top = role === "bandit" ? ["#2a2a32", "#16161c"] : role === "cop" ? ["#2a3a6a", "#1a2648"] : role === "gari" ? ["#e8742a", "#b85410"] : pick(TOPS);
    const old = rnd() < .15;
    const look = C.L({ skin: pick(SKINS), hairColor: old ? "gray" : pick(HAIRS), styles: [pick(STYLES)].concat(rnd() < .15 ? ["beard"] : []), glasses: rnd() < .2 ? "#2b1d16" : undefined,
      top: { R: top[0], r: top[1], G: rnd() < .5 ? "#f4f4f4" : top[0], logo: role === "cop" ? "#f2d43a" : role === "gari" ? "#f2f24a" : rnd() < .2 ? "#f4f4f4" : undefined, pattern: rnd() < .1 ? "stripes" : undefined },
      pants: { B: role === "cop" ? "#1e2a4a" : role === "gari" ? "#e8742a" : pick(["#3d5488", "#2a2a32", "#7a808c", "#b89a64", "#5a3a2a"]) }, shoes: { W: pick(["#f4f4f4", "#2a2a2a", "#6a4428", "#d0343a"]) },
      hat: role === "bandit" ? { overlay: "beanie", C: "#1a1a20", c: "#2a2a32" } : role === "cop" ? { overlay: "cap", C: "#1e2a4a", c: "#f2d43a" } : role === "gari" ? { overlay: "cap", C: "#e8742a", c: "#f2f24a" } : rnd() < .12 ? { overlay: pick(["cap", "bucket", "beanie"]), C: pick(["#c0303a", "#2f5fb3", "#c8b07a"]), c: "#2a2a30" } : null,
      tall: rnd() < .25 ? 0 : 1 + Math.floor(rnd() * 2) });
    const name = role === "cop" ? pick(["Policial Ramos", "Policial Teixeira", "Policial Moura", "Policial Kaur"]) : role === "gari" ? "Gari " + pick(["Severino", "Josefa", "Antônio", "Rosa"]) : role === "bandit" ? "Sujeito suspeito" : pick(FIRST);
    const n = C.mkNPC({ id: "ped_" + i, name, look, ped: true, role: role || "civil", step: role === "cop" ? 0.17 : 0.26 + rnd() * 0.12,
      pers: { gentil: rnd(), energia: rnd(), social: rnd(), rigor: rnd(), humor: rnd() },
      tr: { limpo: role === "gari" ? 1 : rnd(), pressa: rnd(), curioso: rnd(), medo: rnd(), social: rnd() },
      need: { fome: rnd() * .6, cans: rnd() * .5, soc: rnd() * .7 }, stT: 0, state: "idle",
      schedule: () => null, special: brain });
    n.map = ID;
    return n;
  }
  function addPed(n, x, y) {
    C.placeNear(n, ID, x, y);
    C.npcs.push(n); peds.push(n);
    C.TALK[n.id] = pedTalk;
    n.thinkT = rnd();
    return n;
  }
  function removePed(n) {
    const i = C.npcs.indexOf(n); if (i >= 0) C.npcs.splice(i, 1);
    const j = peds.indexOf(n); if (j >= 0) peds.splice(j, 1);
    delete C.TALK[n.id];
  }
  const PROBE = { x: -9, y: -9 };
  function spawnSpot(minD, maxD, nearXY) {
    const P = nearXY || C.player, m = C.getMap(ID), vis = C.vis;
    for (let k = 0; k < 40; k++) {
      const a = rnd() * Math.PI * 2, d = minD + rnd() * (maxD - minD);
      const x = Math.round(P.x + Math.cos(a) * d), y = Math.round(P.y + Math.sin(a) * d);
      const ch = C.tileAt(m, x, y);
      if (ch == null || C.SOLID.has(ch) || laneAt(x, y) || C.warpAt(m, x, y)) continue;
      if (!nearXY && vis && vis.grid[y * vis.w + x] && d < 16) continue;
      if (!C.walkable(m, x, y, PROBE, true)) continue;
      return { x, y };
    }
    return null;
  }
  const busy = n => n.state === "chat" || n.state === "sit" || n.state === "shock" || n.state === "down" || n.role !== "civil" && n.role !== "gari";
  function nearestTile(n, chars, r) {
    const m = C.getMap(ID); let best = null, bd = 1e9;
    for (let y = n.y - r; y <= n.y + r; y++) for (let x = n.x - r; x <= n.x + r; x++) {
      const ch = C.tileAt(m, x, y);
      if (ch && chars.includes(ch)) { const d = Math.abs(x - n.x) + Math.abs(y - n.y); if (d < bd) { bd = d; best = { x, y }; } }
    }
    return best;
  }
  function trashNear(x, y, r) { return M().trash.filter(t => Math.abs(t.x - x) <= r && Math.abs(t.y - y) <= r); }
  function goAdj(n, t, cb) { const a = C.freeAdjacent(t, n); if (!a) return false; C.goTo(n, a.x, a.y, { onArrive: () => { C.faceTo(n, t); cb && cb(); } }); return !!n.path; }

  function brain(n) {
    n.thinkT = 1.2 + rnd() * 2;
    if (n.map !== ID || n.talking) return true;
    if (n.role === "bandit") return banditBrain(n);
    if (n.role === "cop") return copBrain(n);
    if (n.role === "musician" || n.keep === "stay") { n.dir = "down"; return true; }
    if (n.stT > 0 && (n.state === "sit" || n.state === "chat" || n.state === "shock" || n.state === "watch")) return true;
    n.state = "idle";
    const P = C.player, m = C.getMap(ID), mm = M();
    const danger = incidents.find(i => (i.kind === "shots" || i.kind === "robbery") && Math.abs(i.x - n.x) + Math.abs(i.y - n.y) < 10);
    const scene = incidents.find(i => i.kind === "crash" && Math.abs(i.x - n.x) + Math.abs(i.y - n.y) < 14 && !n.saw);
    const opts = [];
    if (danger) opts.push({ k: "flee", s: 0.8 + n.tr.medo * 1.4 });
    if (scene) opts.push({ k: "watch", s: n.tr.curioso * 1.3 });
    if (n.trash) opts.push({ k: "trash", s: 1.6 });
    const tn = trashNear(n.x, n.y, 7);
    if (tn.length && (n.tr.limpo > 0.82 || n.role === "gari")) opts.push({ k: "pickup", s: n.tr.limpo + (n.role === "gari" ? 1 : 0) });
    if (n.need.fome > 0.6) opts.push({ k: "eat", s: n.need.fome });
    if (n.need.cans > 0.55) opts.push({ k: "bench", s: n.need.cans * 0.9 });
    if (n.need.soc > 0.5) opts.push({ k: "chat", s: n.need.soc * n.tr.social });
    const dP = C.dist(n, P);
    if (dP < 7 && n.greetCd <= 0) opts.push({ k: "react", s: 0.3 + n.pers.social * 0.5 });
    opts.push({ k: "walk", s: 0.45 + n.tr.pressa * 0.35 });
    opts.push({ k: "phone", s: 0.18 });
    opts.forEach(o => { o.s += rnd() * 0.35; });
    opts.sort((a, b) => b.s - a.s);
    const k = opts[0].k;
    if (k !== n.lastChoice && k !== "walk") C.thought(n, { flee: "!", watch: "!", trash: "think", pickup: "think", eat: "food", bench: "zzz", chat: "heart", react: null, phone: "phone" }[k]);
    n.lastChoice = k;
    if (k === "flee") {
      const d = danger, t = spawnSpot(8, 14, { x: n.x + Math.sign(n.x - d.x) * 10, y: n.y + Math.sign(n.y - d.y) * 10 });
      if (t) { C.goTo(n, t.x, t.y); n.step = 0.17; }
      C.bubble(n, "!", 1.5);
    } else if (k === "watch") {
      n.saw = true;
      const t = spawnSpot(2, 4, scene);
      if (t) C.goTo(n, t.x, t.y, { onArrive: () => { C.faceTo(n, scene); n.state = "watch"; n.stT = 8; C.bubble(n, pick(["!", "sad", "think"]), 2); } });
    } else if (k === "trash") {
      // aprendizado social: quanto mais lixo em volta, mais gente joga no chão também
      const around = tn.length, pLit = (1 - n.tr.limpo) * (0.2 + 0.14 * around) * (mm.rep < 40 ? 1.3 : 1);
      if (rnd() < pLit) { dropTrash(n.x, n.y, n.trash); n.trash = null; if (C.dist(n, P) < 8) C.bubble(n, "note", 1); }
      else {
        const bin = nearestTile(n, "x", 14);
        if (bin) goAdj(n, bin, () => { n.trash = null; C.bubble(n, "heart", 1); });
        else { dropTrash(n.x, n.y, n.trash); n.trash = null; }
      }
    } else if (k === "pickup") {
      const t = tn.sort((a, b) => (Math.abs(a.x - n.x) + Math.abs(a.y - n.y)) - (Math.abs(b.x - n.x) + Math.abs(b.y - n.y)))[0];
      C.goTo(n, t.x, t.y, { onArrive: () => { const i = mm.trash.indexOf(t); if (i >= 0) { mm.trash.splice(i, 1); n.picked = (n.picked || 0) + 1; if (n.picked >= 3 && n.role !== "gari") { n.trash = "bag"; n.picked = 0; } } } });
    } else if (k === "eat") {
      const cart = nearestTile(n, "Ծ", 18);
      if (cart) goAdj(n, cart, () => { n.need.fome = 0; C.bubble(n, "food", 2); n.trash = pick(["paper", "can", "cup"]); });
      else n.need.fome *= .7;
    } else if (k === "bench") {
      const b = nearestTile(n, "q", 14);
      if (b) goAdj(n, b, () => { n.state = "sit"; n.stT = 8 + rnd() * 14; n.need.cans = 0; });
      else n.need.cans *= .7;
    } else if (k === "chat") {
      const q = peds.find(o => o !== n && !busy(o) && o.map === ID && C.dist(o, n) < 8 && !o.path);
      if (q) { q.state = "chat"; q.stT = 9; q.path = null; n.chatWith = q; q.chatWith = n; goAdj(n, q, () => { n.state = "chat"; n.stT = 8; C.faceTo(q, n); n.need.soc = 0; q.need.soc = 0; }); }
      else n.need.soc *= .8;
    } else if (k === "react") {
      n.greetCd = 25;
      C.faceTo(n, P);
      C.bubble(n, mm.rep > 65 ? "heart" : mm.rep < 35 ? "angry" : pick(["note", "laugh", null]) || "note", 1.6);
      if (mm.rep > 75 && rnd() < .3) C.toast(n.name + ": " + pick(["Ei, é você que ajuda todo mundo, né?", "Valeu por cuidar da cidade, garoto!", "Olha o herói do bairro!"]));
      if (mm.rep < 30 && rnd() < .3) C.toast(n.name + ": " + pick(["Hmpf. Lá vem o sujismundo.", "Esse aí joga lixo no chão...", "Cuidado com a bolsa, gente."]));
    } else if (k === "walk") {
      const t = spawnSpot(6, 20, n);
      if (t) C.goTo(n, t.x, t.y);
      n.step = 0.24 + n.tr.pressa * 0.1 - (rain.t > 0 ? 0.05 : 0);
    } else C.bubble(n, "phone", 2.5);
    return true;
  }

  /* ---------- lixo na rua ---------- */
  function dropTrash(x, y, k) {
    const mm = M(), m = C.getMap(ID), ch = C.tileAt(m, x, y);
    if (!ch || C.SOLID.has(ch) || mm.trash.some(t => t.x === x && t.y === y)) return;
    mm.trash.push({ x, y, k: k || pick(["paper", "can", "cup", "bag"]), r: Math.floor(rnd() * 4) });
    if (mm.trash.length > 260) mm.trash.shift();
  }
  function drawTrash(g, t, T, S) {
    const x = t.x * T + (4 + t.r * 2) * S, y = t.y * T + (8 + (t.r % 2) * 3) * S;
    const R = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(x + a * S, y + b * S, w * S, h * S); };
    if (t.k === "can") { R(0, 1, 4, 2, "#c0303a"); R(0, 1, 1, 2, "#e8e8e8"); }
    else if (t.k === "cup") { R(0, 0, 3, 4, "#f4f4f4"); R(0, 0, 3, 1, "#d0303a"); }
    else if (t.k === "bag") { R(0, 0, 5, 4, "#1e1e26"); R(1, -1, 2, 1, "#3a3a42"); }
    else { R(0, 1, 4, 3, "#f0ece0"); R(1, 1, 2, 1, "#c8c0b0"); }
  }

  /* ---------- pegadas na lama ---------- */
  const prints = {};
  const MUD = "Գ";
  C.hooks.step.push((e, m) => {
    if (e.isDog && !e.ped) return;
    const ch = m.grid[e.y] && m.grid[e.y][e.x];
    if (ch === MUD) e.mud = 7;
    else if (rain.t > 0 && !m.def.interior && ch === "g") e.mud = Math.max(e.mud || 0, 2);
    if (!e.mud) return;
    const a = (prints[m.id] = prints[m.id] || []);
    a.push({ x: e.x, y: e.y, dir: e.dir, t: performance.now(), a: Math.min(1, e.mud / 6), f: e.n % 2 });
    if (a.length > 500) a.shift();
    if (ch !== MUD) e.mud--;
  });

  /* ---------- chuva, hidrante e fumaça ---------- */
  const rain = { t: 0, drops: [], mudLeft: 0 };
  const smoke = [], tracers = [], sprays = [];

  /* ================= Bandidos e polícia ================= */
  const chase = { bandit: null, cop: null, victim: null, copT: 0, t: 0, shots: 0, shotCd: 0, tripped: false, playerVictim: false };
  function lineClear(a, b) {
    const m = C.getMap(ID), n = Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
    for (let i = 1; i < n; i++) { const x = Math.round(a.x + (b.x - a.x) * i / n), y = Math.round(a.y + (b.y - a.y) * i / n), ch = C.tileAt(m, x, y); if (ch == null || (C.SOLID.has(ch) && !art.PROPS.has(ch))) return false; }
    return true;
  }
  function startRobbery(victimIsPlayer) {
    if (chase.bandit) return;
    const P = C.player;
    let victim = null;
    if (!victimIsPlayer) {
      victim = peds.filter(n => n.role === "civil" && !busy(n) && C.dist(n, P) >= 4 && C.dist(n, P) <= 14).sort((a, b) => C.dist(a, P) - C.dist(b, P))[0];
      if (!victim) return;
      victim.path = null; victim.goal = null; victim.state = "shock"; victim.stT = 30; // parado, distraído no celular
      C.bubble(victim, "phone", 4);
    }
    const tgt = victimIsPlayer ? P : victim;
    const sp = spawnSpot(4, 6, tgt) || spawnSpot(6, 12);
    if (!sp) return;
    const b = addPed(makePed("bandit"), sp.x, sp.y);
    b.bandit = true; b.step = 0.2; b.state = "approach";
    Object.assign(chase, { bandit: b, cop: null, victim, copT: 0, t: 0, shots: 0, shotCd: 0, tripped: false, playerVictim: !!victimIsPlayer, pickT: 0 });
  }
  function banditBrain(n) {
    n.thinkT = 0.4;
    const P = C.player;
    if (n.state === "down" || n.state === "cuffed") return true;
    if (n.state === "approach") {
      const tgt = chase.playerVictim ? P : chase.victim;
      if (!tgt || tgt.map !== ID && tgt !== P) { n.state = "flee"; return true; }
      if (C.dist(n, tgt) <= 1) {
        C.faceTo(n, tgt);
        if (chase.playerVictim) { pickpocketStart(n); return true; }
        robbed(n, tgt);
      } else goAdj(n, tgt);
      return true;
    }
    if (n.state === "flee") {
      if (!n.path || !n.path.length) {
        const away = chase.cop || P;
        const t = spawnSpot(14, 24, { x: n.x + Math.sign(n.x - away.x || 1) * 18, y: n.y + Math.sign(n.y - away.y || 1) * 12 });
        if (t) C.goTo(n, t.x, t.y); else C.goTo(n, clamp(n.x + 10, 1, MW - 2), n.y);
      }
      n.step = 0.21 - Math.min(0.04, M().banditSkill * 0.006);
    }
    return true;
  }
  function robbed(b, victim) {
    C.sfx("punch");
    victim.state = "shock"; victim.stT = 8; victim.path = null;
    C.bubble(victim, "!", 3); C.bubble(b, "laugh", 1.5);
    b.state = "flee"; b.path = null;
    incidents.push({ x: b.x, y: b.y, t: 25, kind: "robbery" });
    if (C.dist(b, C.player) < 18) C.toast(`${victim.name}: "Pega ladrão! Ele levou minha bolsa!"`);
    chase.copT = Math.max(1.5, 5 - M().copSkill * 0.5);
  }
  let pickHandler = null;
  function pickpocketStart(b) {
    const s = S0();
    b.state = "picking";
    C.toast("Alguém está mexendo no seu bolso! Aperte E rápido!");
    C.sfx("blip");
    const until = performance.now() + Math.max(700, 1500 - M().banditSkill * 80);
    pickHandler = e => {
      if (e.code !== "KeyE" && e.code !== "Space" && e.code !== "Enter") return;
      e.stopPropagation(); e.preventDefault();
      endPick(true);
    };
    addEventListener("keydown", pickHandler, true);
    chase.pickT = (until - performance.now()) / 1000;
    function endPick(caught) {
      if (pickHandler) removeEventListener("keydown", pickHandler, true);
      pickHandler = null; chase.pickEnd = null;
      if (caught) { C.sfx("punch"); C.toast("Você segurou a mão dele! O ladrão fugiu sem nada."); rep(4); C.bubble(b, "!", 1.5); news(`${s.hero} impede furto na Metrópole.`); }
      else { const v = Math.min(s.money, 5 + M().banditSkill); s.money -= v; C.toast(`O ladrão levou $${v}! Ele está fugindo!`); C.sfx("bump"); C.log(`Foi furtado em $${v}`); }
      b.state = "flee"; b.path = null;
      incidents.push({ x: b.x, y: b.y, t: 20, kind: "robbery" });
      chase.copT = Math.max(1.5, 7 - M().copSkill * 0.7);
    }
    chase.pickEnd = endPick;
  }
  function copBrain(n) {
    n.thinkT = 0.35;
    const b = chase.bandit;
    if (!b || n !== chase.cop) { if (!n.path || !n.path.length) { const t = spawnSpot(10, 18, n); if (t) C.goTo(n, t.x, t.y); } return true; }
    if (b.state === "down") { if (C.dist(n, b) <= 1) arrest(); else goAdj(n, b); return true; }
    goAdj(n, b);
    return true;
  }
  function shoot(cop, b) {
    chase.shots++; chase.shotCd = 0.75;
    C.sfx("shot"); C.faceTo(cop, b);
    tracers.push({ x1: cop.x, y1: cop.y, x2: b.x + (rnd() - .5) * .6, y2: b.y + (rnd() - .5) * .6, t: 0.15 });
    incidents.push({ x: cop.x, y: cop.y, t: 10, kind: "shots" });
    if (C.dist(cop, C.player) < 16 && chase.shots === 1) C.toast(`${cop.name}: "Parado! Polícia!" (disparos de bala de borracha)`);
    if (rnd() < 0.45 + M().copSkill * 0.05 || chase.shots >= 4) takeDown(b);
  }
  function takeDown(b) {
    b.state = "down"; b.path = null; b.moving = false; C.bubble(b, "sad", 6);
    C.sfx("punch");
  }
  function arrest() {
    const b = chase.bandit, cop = chase.cop, s = S0();
    b.state = "cuffed"; C.bubble(cop, "!", 2);
    C.toast(chase.tripped ? `${cop.name}: "Valeu pela ajuda, garoto! Toma aqui uma recompensa."` : `${cop.name}: "Detido. A cidade agradece."`);
    M().copSkill++;
    if (chase.tripped) { s.money += 15; C.sfx("coin"); rep(10); cityTask("ajudou a polícia"); news(`Ladrão é preso graças a ${s.hero}, que passou a perna no fugitivo.`); }
    else news(pick(["Polícia prende suspeito de roubo", "Ladrão de bolsas é detido", "Fugitivo é alcançado pela polícia"]) + " na Metrópole.");
    const pc = spawnCar("police", true); if (pc) { pc.target = { x: b.x, y: b.y }; pc.siren = true; }
    setTimeout(() => { removePed(b); if (cop) removePed(cop); }, 3500);
    chase.bandit = null; chase.cop = null;
  }
  function chaseTick(dt) {
    const b = chase.bandit;
    if (!b) return;
    if (b.map !== ID) { chase.bandit = null; return; }
    chase.t += dt;
    if (chase.pickEnd) { chase.pickT -= dt; if (chase.pickT <= 0) chase.pickEnd(false); }
    if (b.state === "flee" || b.state === "down") {
      if (chase.copT > 0) {
        chase.copT -= dt;
        if (chase.copT <= 0) {
          const sp = spawnSpot(3, 6, b);
          if (sp) { chase.cop = addPed(makePed("cop"), sp.x, sp.y); chase.cop.cop = true; chase.cop.step = Math.max(0.12, 0.15 - M().copSkill * 0.004); C.bubble(chase.cop, "!", 2); }
          const pc = spawnCar("police", true); if (pc) { pc.siren = true; pc.target = { x: b.x, y: b.y }; }
          C.sfx("siren");
        }
      }
      const cop = chase.cop;
      if (cop && b.state === "flee") {
        chase.shotCd -= dt;
        if (C.dist(cop, b) <= 8 && chase.shotCd <= 0 && lineClear(cop, b)) shoot(cop, b);
      }
      if (b.state === "flee" && (chase.t > 80 || (!chase.cop && chase.copT <= 0 && C.dist(b, C.player) > 46))) {
        news("Ladrão escapa da polícia pelas vielas da Metrópole. Os bandidos estão ficando mais espertos.");
        M().banditSkill++;
        removePed(b); if (chase.cop) { const c2 = chase.cop; setTimeout(() => removePed(c2), 4000); }
        chase.bandit = null; chase.cop = null;
      }
    }
  }

  /* ================= Eventos aleatórios ================= */
  let evT = 18, lastSpawn = 0;
  const quest = () => M().quest;
  function pickEvent() {
    const s = S0(), h = C.hour(), night = h >= 19 || h < 6, mm = M();
    const list = [
      ["robbery", night ? 4 : 2 + Math.min(3, s.time.day * 0.2)],
      ["pickpocket", s.money > 10 ? 1 + mm.banditSkill * 0.2 : 0],
      ["musician", night ? 0.3 : 2],
      ["hydrant", night ? 0 : 1],
      ["rain", rain.t > 0 ? 0 : 1.2],
      ["icecream", night ? 0 : 1.5],
      ["lostdog", mm.quest ? 0 : 1.5],
      ["delivery", mm.quest ? 0 : 1.5],
      ["careless", 1]
    ];
    let tot = list.reduce((a, b) => a + b[1], 0), r = rnd() * tot;
    for (const [k, w] of list) { r -= w; if (r <= 0) return k; }
    return "careless";
  }
  function runEvent(k) {
    const P = C.player, m = C.getMap(ID);
    if (k === "robbery") startRobbery(false);
    else if (k === "pickpocket") startRobbery(true);
    else if (k === "musician") {
      const sp = spawnSpot(4, 8); if (!sp) return;
      const n = addPed(makePed("civil"), sp.x, sp.y);
      n.role = "musician"; n.name = pick(["Violeiro Juca", "Saxofonista Bebel", "Rapper MC Tampinha", "Sanfoneiro Zé"]); n.life = 100;
      C.toast("Tem música tocando ali perto ♪");
    } else if (k === "hydrant") {
      const y = nearestTile(P, "y", 16); if (!y) return;
      sprays.push({ x: y.x, y: y.y, t: 45 }); incidents.push({ x: y.x, y: y.y, t: 45, kind: "fun" });
      C.toast("Um hidrante estourou! A criançada correu pra se molhar.");
      news("Hidrante estoura e vira chuveirão no calor da Metrópole.");
    } else if (k === "rain") {
      rain.t = 90 + rnd() * 120; rain.mudLeft = 30;
      C.toast("Começou a chover! " + (S0().gadgets.includes("guarda_chuva") ? "Ainda bem que você tem guarda-chuva." : "Sem guarda-chuva, hein..."));
    } else if (k === "icecream") { const c = spawnCar("icecream", true); if (c) c.siren = false; }
    else if (k === "careless") { const c = spawnCar("car", true); if (c) { c.careless = true; c.vmax += 1.5; } }
    else if (k === "lostdog") {
      const sp = spawnSpot(3, 6), dsp = spawnSpot(18, 30); if (!sp || !dsp) return;
      const owner = addPed(makePed("civil"), sp.x, sp.y);
      owner.keep = "stay"; owner.life = 600; C.bubble(owner, "sad", 4);
      const dogName = pick(["Thor", "Mel", "Biscoito", "Paçoca", "Luna", "Fred"]);
      const dog = C.mkNPC({ id: "lostdog_" + pedN++, name: dogName, isDog: true, dogTint: true, ped: true, step: 0.22, pers: { gentil: 1, energia: .9, social: .9, rigor: .2, humor: 1 },
        schedule: () => C.at(ID, dsp.x, dsp.y, "idle"), follow: () => dog.found ? C.player : null });
      C.placeNear(dog, ID, dsp.x, dsp.y); C.npcs.push(dog); peds.push(dog);
      C.TALK[dog.id] = async d => { if (!d.found) { d.found = true; C.sfx("bark"); return C.say(null, `É o ${d.name}! Tem uma plaquinha na coleira. Ele abana o rabo e começa a te seguir.`); } C.sfx("bark"); return C.say(null, `${d.name} lambe sua mão. Vamos achar o dono!`); };
      M().quest = { kind: "lostdog", owner: owner.id, dog: dog.id, dogName, x: dsp.x, y: dsp.y, reward: 10 + Math.floor(rnd() * 8) };
      owner.questOffer = true;
      C.toast(`${owner.name} parece desesperado procurando alguma coisa...`);
    } else if (k === "delivery") {
      const sp = spawnSpot(3, 6); if (!sp) return;
      const n = addPed(makePed("civil"), sp.x, sp.y);
      n.keep = "stay"; n.life = 300; n.questOffer = "delivery"; C.bubble(n, "!", 3);
    }
  }

  /* ================= Conversas com pedestres (geradas na hora, nada fixo) ================= */
  async function pedTalk(n) {
    const s = S0(), mm = M(), h = C.hour();
    if (n.role === "bandit") {
      if (n.state === "flee" && !chase.tripped) {
        const c = await C.choose(null, "O ladrão está passando bem do seu lado!", ["Passar a perna nele!", "Deixar pra lá (é perigoso)"]);
        if (c === 0) { chase.tripped = true; takeDown(n); C.sfx("punch"); C.toast("Você passou a perna no ladrão! Ele caiu de cara no chão."); if (!chase.cop) chase.copT = 0.5; }
        return;
      }
      return C.say(n.name, n.state === "down" ? "Ai... tá bom, tá bom, eu me rendo!" : "Que foi, moleque? Some daqui.");
    }
    if (n.role === "cop") return C.say(n.name, chase.bandit ? "Agora não, garoto! Estou atrás de um suspeito." : pick(["Tudo certo por aqui. Circulando!", "Ande sempre pela calçada, combinado?", "Viu algo estranho? Liga 190 no celular."]));
    if (n.role === "gari") { C.addRel("gari", 2); return C.say(n.name, pick([`Se cada um jogasse o seu lixo no lixo, eu ia poder ir pra casa mais cedo!`, "Obrigado por não sujar a rua, viu?", mm.rep > 60 ? "Você é o garoto que recolhe lixo! Gente boa demais." : "Essa rua tava limpinha de manhã..."])); }
    if (n.role === "musician") {
      const c = await C.choose(n.name, pick(["♪ Essa aqui é pra você, garoto! ♪", "♪ Lá lá lá... quer pedir uma música? ♪"]), ["Dar $1 de gorjeta", "Pedir uma música animada", "Só ouvir um pouco", "Tchau"]);
      if (c === 0) { if (s.money < 1) return C.say(null, "Você procura no bolso... nada."); s.money--; C.sfx("coin"); C.addStat("mood", 8); rep(2); cityTask("apoiou um artista de rua"); return C.say(n.name, "Valeu, meu fã número um! ♪"); }
      if (c === 1) { for (let i = 0; i < 6; i++) setTimeout(() => C.sfx("note"), i * 220); C.addStat("mood", 6); return C.say(null, "Ele toca uma música tão animada que você começa a dançar sem querer."); }
      if (c === 2) { await C.fade(() => C.passTime(15)); C.addStat("mood", 5); return; }
      return;
    }
    // pedidos de ajuda que surgem do nada
    const q = mm.quest;
    if (q && q.kind === "lostdog" && q.owner === n.id) {
      const dog = C.npcs.find(d => d.id === q.dog);
      if (dog && dog.found && C.dist(dog, n) <= 3) {
        s.money += q.reward; C.sfx("heart"); rep(8); cityTask("devolveu um cachorro perdido");
        news(`${n.name} reencontra o cachorro ${q.dogName} graças a uma criança.`);
        mm.quest = null; n.keep = null; n.life = 20; removePed(dog);
        return C.say(n.name, `${q.dogName}!!! Ai, que alívio! Muito obrigado! Toma $${q.reward}, você merece.`);
      }
      if (n.questOffer) { n.questOffer = false; return C.say(n.name, `Você viu um cachorro caramelo? O ${q.dogName} fugiu! Da última vez ele estava indo pra lá... (o celular marca a área no mapa)`); }
      return C.say(n.name, `Achou o ${q.dogName}? Por favor, me ajuda...`);
    }
    if (n.questOffer === "delivery" && !mm.quest) {
      const dest = pick(SHOPMAPS.filter(sh => Math.abs(sh.x - n.x) + Math.abs(sh.y - n.y) > 18));
      if (!dest) return C.say(n.name, "Deixa pra lá, obrigado.");
      const pay = 6 + Math.floor((Math.abs(dest.x - n.x) + Math.abs(dest.y - n.y)) / 8);
      const c = await C.choose(n.name, `Ei, você aí! Pode levar esse pacote até a loja ${dest.title}? Eu pago $${pay}.`, ["Claro!", "Agora não"]);
      n.questOffer = false; n.keep = null; n.life = 30;
      if (c === 0) { mm.quest = { kind: "delivery", x: dest.x, y: dest.y + 1, title: dest.title, reward: pay, until: s.time.day * 1440 + s.time.min + 180 }; C.sfx("select"); return C.say(n.name, "Valeu! Tá marcado no seu celular. Tem até três horas!"); }
      return;
    }
    // conversa comum, montada a partir do que está acontecendo
    const greet = h < 12 ? "Bom dia!" : h < 18 ? "Boa tarde!" : "Boa noite!";
    const recent = mm.news[0];
    const bits = [];
    if (n.pers.gentil > .6) bits.push(pick([greet + " Tudo bem com você?", greet + " Que dia bonito, né?", "Oi, querido! Tá passeando sozinho?"]));
    else if (n.pers.gentil < .3) bits.push(pick(["Hm? Que foi?", "Tô com pressa, fala rápido.", "...Oi."]));
    else bits.push(pick([greet, "E aí?", "Opa!"]));
    if (rain.t > 0) bits.push(pick(["Essa chuva não para!", "Esqueci meu guarda-chuva, acredita?"]));
    if (recent && recent.d === s.time.day && rnd() < .6) bits.push("Você viu? " + recent.text);
    else if (n.pers.humor > .7) bits.push(pick(["Sabe por que o livro de matemática é triste? Porque tem muitos problemas!", "Meu cachorro sabe contar. Ele late uma vez pra cada biscoito. Quase sempre late três.", "Dizem que nessa cidade tem um garoto astronauta. Será que é você?"]));
    else if (n.tr.limpo > .8 && trashNear(n.x, n.y, 6).length > 3) bits.push("Olha essa sujeira... a gente precisa cuidar mais da cidade.");
    if (mm.rep > 70) bits.push("Ei, você é aquele garoto que ajuda todo mundo!");
    else if (mm.rep < 30) bits.push("Ouvi dizer que você anda sujando a rua... feio, hein.");
    const c = await C.choose(n.name, bits.join(" "), ["Conversar mais", "Onde fica uma loja?", "Tchau"]);
    if (c === 0) { C.addStat("mood", 3); n.need.soc = 0; return C.say(n.name, pick(["Eu trabalho num escritório ali do centro. Vinte andares de elevador todo dia!", "Moro aqui faz trinta anos. A cidade cresceu demais.", "Tô indo pra praia. A água tá geladíssima, mas vale a pena.", "Meu sonho era ser astronauta. Virei dentista. Também vejo muitas estrelas: as dos meus pacientes de olho fechado.", "Você já foi ao Parque Galáxia? A montanha-russa é demais!"])); }
    if (c === 1) {
      const types = { roupas: "roupas", eletro: "eletrônicos", mercado: "mercado", burger: "lanche", sorvete: "sorvete", pizza: "pizza", pet: "pet shop", livros: "livros", bike: "bicicletas" };
      const tk = Object.keys(types);
      const w = await C.choose(n.name, "Que tipo de loja?", tk.map(k2 => types[k2]));
      const best = SHOPMAPS.filter(sh => sh.type === tk[w]).sort((a, b) => (Math.abs(a.x - n.x) + Math.abs(a.y - n.y)) - (Math.abs(b.x - n.x) + Math.abs(b.y - n.y)))[0];
      if (!best) return C.say(n.name, "Hmm, acho que não tem uma por aqui.");
      const dx = best.x - n.x, dy = best.y - n.y;
      const dir = (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "pro leste (direita)" : "pro oeste (esquerda)") : (dy > 0 ? "pro sul (pra baixo)" : "pro norte (pra cima)"));
      M().hint = { x: best.x, y: best.y + 1, title: best.title, until: s.time.day * 1440 + s.time.min + 60 };
      return C.say(n.name, `A ${best.title}? Fica uns ${Math.round((Math.abs(dx) + Math.abs(dy)) / 3) * 3} passos ${dir}. Marquei no seu mapa!`);
    }
  }

  /* ================= Interações com objetos da cidade ================= */
  Object.assign(C.TILE_LABEL, {
    "Ծ": "Carrinho de cachorro-quente ($3)", "Կ": "Caixa eletrônico", "Ձ": "Bater na porta", "Ղ": "Vitrine", "Ք": "Semáforo", "Ը": "Contêiner",
    "Վ": "Coqueiro", "Տ": "Deitar na sombra do guarda-sol", "Ֆ": "Ateliê: criar roupa personalizada", "Փ": "Fogueira: assar marshmallow", "Ե": "Prédio de escritórios"
  });
  Object.values(SIGN).forEach(c => { C.TILE_LABEL[c] = "Letreiro da loja"; });
  async function wrapperChoice() {
    const c = await C.choose(null, "Sobrou o papel do lanche na sua mão.", ["Guardar e jogar no lixo depois", "Jogar no chão mesmo"]);
    const mm = M();
    if (c === 0) { mm.carry = Math.min(8, mm.carry + 1); return; }
    dropTrash(C.player.x, C.player.y, "paper"); mm.littered++;
    const seen = peds.filter(p => p.role === "civil" && C.dist(p, C.player) < 8);
    if (seen.length) { rep(-4 * Math.min(2, seen.length)); seen.forEach(p => C.bubble(p, "angry", 2)); C.toast(`${seen[0].name}: "Ei! Lixo no lixo!"`); }
  }
  Object.assign(C.TILE_ACT, {
    "Ծ": async () => {
      const s = S0();
      const c = await C.choose("Seu Chico do dogão", pick(["Olha o dogão quentinho!", "Hot dog completo, com purê e batata palha!", "Dogão pra viagem ou pra comer aqui?"]), ["Comprar cachorro-quente ($3)", "Comprar refri ($2)", "Tchau"]);
      if (c === 2) return;
      const price = c === 0 ? 3 : 2;
      if (s.money < price) return C.say("Seu Chico do dogão", "Ih, tá faltando dinheiro. Volta depois!");
      s.money -= price; C.sfx("coin");
      const sc = await EX.mini.play(c === 0 ? "sauce" : "sip");
      C.addStat("hunger", c === 0 ? 30 : 6); C.addStat("mood", 6 + Math.round(sc * 6)); C.passTime(10);
      C.log(c === 0 ? "Comeu um dogão na rua" : "Tomou um refri na rua");
      await wrapperChoice();
    },
    "Կ": async () => {
      const s = S0(), mm = M();
      const c = await C.choose(null, `Caixa eletrônico 24h. Poupança: $${mm.savings} (rende 3% por dia). Carteira: $${s.money}.`, ["Depositar $10 na poupança", "Sacar $10 da poupança", "Ver saldo e sair"]);
      if (c === 2) return;
      const sc = await EX.mini.play("atm");
      if (sc < 0.2) return C.say(null, "O caixa engoliu o cartão... e devolveu. Tente de novo.");
      if (c === 0) { if (s.money < 10) return C.say(null, "Você não tem $10 na carteira."); s.money -= 10; mm.savings += 10; C.sfx("coin"); return C.say(null, "Depósito feito! Dinheiro guardado rende."); }
      if (mm.savings < 10) return C.say(null, "Saldo insuficiente na poupança.");
      mm.savings -= 10; s.money += 10; C.sfx("coin"); return C.say(null, "Plim! Saíram $10.");
    },
    "Ձ": async () => {
      const h = C.hour(), mm = M();
      if (h < 8 || h >= 21) return C.say(null, "Ninguém atende. Melhor não incomodar a essa hora.");
      const r = rnd();
      if (r < .4) return C.say(null, pick(["Toc, toc... ninguém atende.", "Você ouve um cachorro latindo lá dentro, mas ninguém abre.", "Uma voz grita lá de dentro: \"Não queremos nada, obrigado!\""]));
      if (r < .7) { C.addStat("mood", 3); return C.say(pick(["Senhora", "Moço", "Vigia"]), pick(["Oi! Tá perdido, garoto? A praça fica pra lá.", "Área restrita, garoto. Mas toma uma bala!", "Olá! Você vende rifa? Não? Ufa."])); }
      if (mm.rep > 55) { S0().money += 2; C.sfx("coin"); return C.say("Vizinha", "Você é o menino que recolhe lixo da rua! Toma $2 pro sorvete."); }
      return C.say("Vizinho", "Hmm. Você não é aquele que joga lixo no chão? Tchau.");
    },
    "Ղ": () => C.say(null, pick(["Na vitrine tem manequins com roupas da moda.", "Uma placa: \"PROMOÇÃO! Tudo com 10% de desconto pra quem sorrir pra atendente\".", "Você vê seu reflexo no vidro. Ajeita o cabelo."])),
    "Ք": () => C.say(null, pick(["Você aperta o botão de pedestre. O bonequinho fica verde! Atravessar na faixa é mais seguro.", "O semáforo pisca. Os carros param na faixa... quase todos."])),
    "Ը": () => C.say(null, pick(["Um contêiner enorme. Está escrito: \"FRÁGIL - ESTE LADO PARA CIMA\".", "O contêiner está trancado com um cadeado do tamanho da sua mão."])),
    "Վ": () => C.say(null, "Um coqueiro. Lá no alto tem um coco, mas você não alcança."),
    "Ե": () => C.say(null, pick(["Um prédio espelhado de vinte andares. Você conta as janelas e desiste no 43.", "Na portaria, um segurança acena pra você."])),
    "Տ": async () => { await C.fade(() => C.passTime(30)); C.addStat("energy", 12); C.addStat("mood", 8); C.log("Descansou na praia"); return C.say(null, "Você deita na sombra e escuta as ondas. Que paz."); },
    "Փ": async () => {
      const h = C.hour();
      if (h >= 6 && h < 17) return C.say(null, "A fogueira só é acesa no fim da tarde. Volte mais tarde!");
      const sc = await EX.mini.play("roast");
      C.addStat("hunger", 8); C.addStat("mood", 8 + Math.round(sc * 8)); C.passTime(15); C.log("Assou marshmallow na praia");
      return C.say(null, sc > .7 ? "Dourado por fora, derretido por dentro. Perfeito!" : sc > .3 ? "Meio queimadinho, mas gostoso." : "Virou carvão... mas você come assim mesmo.");
    },
    "Ֆ": () => EX.customClothes ? EX.customClothes() : C.say(null, "O ateliê está fechado.")
  });
  // lixo: pegar do chão e jogar na lixeira; carros: caminhão de sorvete
  function carInFront() { const f = C.frontTile(); return cars.find(c => !c.dead && carCells(c).some(([a, b]) => a === f.x && b === f.y)); }
  function trashInFront() { const f = C.frontTile(), P = C.player; return M().trash.find(t => (t.x === f.x && t.y === f.y) || (t.x === P.x && t.y === P.y)); }
  C.hooks.label.push((x, y, ch) => {
    const s = S0(); if (!s) return null;
    if (s.map === ID) {
      const car = carInFront();
      if (car) return car.kind === "icecream" ? "Comprar sorvete no caminhão ($3)" : car.crashT > 0 ? "Carro batido" : "Carro";
      if (trashInFront()) return `Pegar lixo do chão (${M().carry}/8)`;
    }
    if (ch === "x" && M().carry > 0) return `Jogar ${M().carry} lixo(s) na lixeira`;
    return null;
  });
  C.hooks.interact.push((x, y, ch) => {
    const s = S0(), mm = M();
    if (s.map === ID) {
      const car = carInFront();
      if (car && car.kind === "icecream") return async () => {
        if (s.money < 3) return C.say("Sorveteiro", "Três pratas o picolé, campeão!");
        s.money -= 3; C.sfx("coin");
        const sc = await EX.mini.play("lick");
        C.addStat("hunger", 10); C.addStat("mood", 10 + Math.round(sc * 6)); C.passTime(10); C.log("Tomou sorvete do caminhão");
        await wrapperChoice();
      };
      if (car) return () => C.say(null, car.crashT > 0 ? "O carro está amassado e soltando fumaça. Os motoristas discutem quem tem culpa." : pick(["O motorista acena pra você sair da frente.", "Tem um cachorro com a cabeça pra fora da janela!", "O rádio do carro está tocando bem alto."]));
      const t = trashInFront();
      if (t) return async () => {
        if (mm.carry >= 8) return C.say(null, "Suas mãos estão cheias de lixo. Procure uma lixeira!");
        mm.trash.splice(mm.trash.indexOf(t), 1); mm.carry++; C.sfx("pop");
        const seen = peds.filter(p => p.role === "civil" && C.dist(p, C.player) < 7);
        if (seen.length) { rep(1); C.bubble(seen[0], "heart", 1.5); }
        if (mm.carry === 1) C.toast("Leve o lixo até uma lixeira (os latões cinza na calçada).");
      };
    }
    if (ch === "x" && mm.carry > 0) return async () => {
      const n = mm.carry;
      const sc = await EX.mini.play("trash", { bags: Math.min(4, n) });
      mm.carry = 0; s.money += n; C.sfx("coin"); rep(2 + n);
      C.toast(`+$${n}: a prefeitura paga $1 por lixo recolhido.`);
      if (n >= 3) cityTask("limpou a rua");
      if (mm.rep > 70 && !s.flags.cleanNews) { s.flags.cleanNews = true; news(`Criança faz mutirão sozinha e deixa ruas da Metrópole mais limpas.`); }
      C.log(`Jogou ${n} lixos na lixeira`);
      if (sc < 0.5) C.toast("A alavanca emperrou um pouco, mas deu certo.");
    };
    return null;
  });

  /* ================= Loop da cidade ================= */
  let pedClock = 0, carClock = 0;
  C.hooks.frame.push(dt => {
    const s = S0();
    if (!s) return;
    if (s.map !== ID) {
      if (peds.length) peds.slice().forEach(removePed);
      cars.length = 0; incidents.length = 0;
      if (pickHandler) { removeEventListener("keydown", pickHandler, true); pickHandler = null; }
      chase.bandit = null; chase.cop = null; chase.pickEnd = null;
      return;
    }
    const P = C.player, nA = C.nightAmount(), paused = C.ui.busy || C.ui.dialog || C.ui.panel;
    const sdt = paused ? 0 : dt;
    // pessoas: aparecem fora da vista e somem longe
    pedClock -= dt;
    if (pedClock <= 0) {
      pedClock = 0.4;
      const want = Math.round((22 - 14 * nA) * (rain.t > 0 ? 0.6 : 1));
      const civ = peds.filter(n => n.role === "civil" || n.role === "gari").length;
      if (civ < want) { const sp = spawnSpot(13, 24); if (sp) addPed(makePed(rnd() < .04 ? "gari" : "civil"), sp.x, sp.y); }
      peds.slice().forEach(n => {
        if (n === chase.bandit || n === chase.cop) return;
        if (n.map !== ID || (C.dist(n, P) > 32 && !n.keep && !(quest() && (quest().dog === n.id || quest().owner === n.id)))) removePed(n);
        else if (n.life != null && !n.keep && (n.life -= 0.4) <= 0 && C.dist(n, P) > 10) removePed(n);
      });
      if (trashNear(P.x, P.y, 18).length > 16 && !peds.some(n => n.role === "gari")) { const sp = spawnSpot(12, 18); if (sp) addPed(makePed("gari"), sp.x, sp.y); }
    }
    // carros
    carClock -= dt;
    if (carClock <= 0) {
      carClock = 0.5;
      const want = Math.round(16 - 9 * nA);
      if (cars.filter(c => !c.dead).length < want) spawnCar(rnd() < .12 ? "taxi" : rnd() < .1 ? "van" : rnd() < .05 ? "police" : "car");
    }
    for (let i = cars.length - 1; i >= 0; i--) {
      const c = cars[i];
      if (!c.dead && sdt) updateCar(c, sdt);
      if (c.dead || Math.abs(c.cx - P.x) + Math.abs(c.cy - P.y) > 40) cars.splice(i, 1);
    }
    if (!sdt) return;
    // necessidades e estados dos pedestres
    peds.forEach(n => {
      if (!n.need) return;
      n.need.fome += sdt * 0.006; n.need.cans += sdt * 0.005; n.need.soc += sdt * 0.008;
      if (n.stT > 0) {
        n.stT -= sdt;
        if (n.state === "chat" && Math.floor(n.stT * 0.7) !== Math.floor((n.stT + sdt) * 0.7)) C.bubble(n, pick(["laugh", "heart", "note", "think", "!"]), 1.1);
        if (n.state === "sit" && rnd() < sdt * 0.1) C.bubble(n, pick(["zzz", "phone", "note"]), 1.5);
        if (n.stT <= 0) { n.state = "idle"; n.thinkT = 0; }
      }
      if (n.role === "musician" && rnd() < sdt * 1.2) { C.bubble(n, "note", 0.8); if (C.dist(n, P) < 8 && rnd() < .5) C.sfx("note"); }
    });
    for (let i = incidents.length - 1; i >= 0; i--) if ((incidents[i].t -= sdt) <= 0) incidents.splice(i, 1);
    for (let i = smoke.length - 1; i >= 0; i--) if ((smoke[i].t -= sdt) <= 0) smoke.splice(i, 1);
    for (let i = tracers.length - 1; i >= 0; i--) if ((tracers[i].t -= sdt) <= 0) tracers.splice(i, 1);
    for (let i = sprays.length - 1; i >= 0; i--) {
      const sp = sprays[i];
      if ((sp.t -= sdt) <= 0) { sprays.splice(i, 1); continue; }
      if (Math.abs(sp.x - P.x) + Math.abs(sp.y - P.y) <= 2 && !sp.wet) { sp.wet = true; C.addStat("hygiene", 10); C.addStat("mood", 8); C.sfx("splash"); C.toast("Que refrescante! Você ficou ensopado."); }
    }
    chaseTick(sdt);
    // chuva: transforma grama em lama aos pouquinhos
    if (rain.t > 0) {
      rain.t -= sdt;
      if (rain.mudLeft > 0 && rnd() < sdt * 0.6) {
        const m = C.getMap(ID), x = P.x + Math.round((rnd() - .5) * 24), y = P.y + Math.round((rnd() - .5) * 18);
        if (C.tileAt(m, x, y) === "g") { C.setTile(m, x, y, MUD); rain.mudLeft--; }
      }
      if (!S0().gadgets.includes("guarda_chuva") && rnd() < sdt * 0.05) { C.addStat("mood", -1); C.addStat("hygiene", -1); }
      if (rain.t <= 0) C.toast("A chuva parou. O cheiro de terra molhada toma conta da cidade.");
    }
    // fone de ouvido: música no caminho
    if (S0().gadgets.includes("fone") && P.moving && rnd() < sdt * 0.05) C.addStat("mood", 1);
    // eventos aleatórios
    evT -= sdt;
    if (evT <= 0) { evT = 22 + rnd() * 30; runEvent(pickEvent()); }
    // entrega: chegou no destino?
    const q = quest();
    if (q && q.kind === "delivery") {
      if (Math.abs(P.x - q.x) + Math.abs(P.y - q.y) <= 1) { s.money += q.reward; C.sfx("coin"); M().quest = null; cityTask("fez uma entrega"); C.toast(`Pacote entregue na ${q.title}! +$${q.reward}`); news(`Entregador mirim agita o comércio da Metrópole.`); }
      else if (s.time.day * 1440 + s.time.min > q.until) { M().quest = null; rep(-3); C.toast("Você demorou demais e a entrega foi cancelada."); }
    }
  });

  /* ================= Desenho ================= */
  C.hooks.decor.push((g, m, T) => {
    const S = C.S, now = performance.now();
    const fp = prints[m.id];
    if (fp && fp.length) {
      for (let i = fp.length - 1; i >= 0; i--) {
        const p = fp[i], age = (now - p.t) / 1000;
        if (age > 150) { fp.splice(i, 1); continue; }
        const a = p.a * (1 - age / 150) * 0.55;
        g.fillStyle = `rgba(60,38,20,${a.toFixed(3)})`;
        const vert = p.dir === "up" || p.dir === "down", off = p.f ? 1 : -1;
        const x = p.x * T + T / 2 + (vert ? off * 2.5 * S : 0), y = p.y * T + T / 2 + (vert ? 0 : off * 2.5 * S) + 3 * S;
        g.fillRect(x - (vert ? 1.5 : 2.5) * S, y - (vert ? 2.5 : 1.5) * S, (vert ? 3 : 5) * S, (vert ? 5 : 3) * S);
      }
    }
    if (m.id !== ID) return;
    const vis = C.vis, P = C.player;
    const seen = (x, y) => !vis || vis.grid[clamp(Math.round(y), 0, MH - 1) * vis.w + clamp(Math.round(x), 0, MW - 1)];
    M().trash.forEach(t => { if (Math.abs(t.x - P.x) < 30 && Math.abs(t.y - P.y) < 20 && seen(t.x, t.y)) drawTrash(g, t, T, S); });
    // marcadores de missão e de dica no chão
    const q = quest(), hint = M().hint;
    [q && q.kind === "delivery" ? q : null, hint && hint.until > S0().time.day * 1440 + S0().time.min ? hint : null].forEach(mk => {
      if (!mk) return;
      const pulse = 0.5 + Math.sin(now / 200) * 0.5;
      g.strokeStyle = `rgba(122,224,122,${0.5 + pulse * 0.5})`; g.lineWidth = 2 * S;
      g.strokeRect(mk.x * T + S, mk.y * T + S, T - 2 * S, T - 2 * S);
    });
    // carros (com sombra) e fumaça das batidas
    cars.forEach(c => {
      const p = carPos(c);
      if (!seen(p.x, p.y)) return;
      const spr = carSprite(c.kind, c.color, c.dir), w = spr.width * S, h = spr.height * S;
      const X = Math.round((p.x + 0.5) * T - w / 2), Y = Math.round((p.y + 0.5) * T - h / 2);
      g.fillStyle = "rgba(20,24,48,.28)"; g.fillRect(X + 2 * S, Y + 3 * S, w, h);
      g.drawImage(spr, X, Y, w, h);
      if (c.crashT > 0) { g.fillStyle = "rgba(30,30,30,.25)"; g.fillRect(X, Y, w, h); }
      if (c.kind === "police" && c.siren) { const on = Math.floor(now / 160) % 2; g.fillStyle = on ? "#ff3a3a" : "#3a6aff"; g.fillRect(Math.round(X + w / 2 - 2 * S), Math.round(Y + h / 2 - 2 * S), 4 * S, 4 * S); }
    });
  });
  C.hooks.top.push((g, m, T) => {
    if (m.id !== ID) return;
    const S = C.S, now = performance.now(), nA = C.nightAmount(), vis = C.vis;
    const seen = (x, y) => !vis || vis.grid[clamp(Math.round(y), 0, MH - 1) * vis.w + clamp(Math.round(x), 0, MW - 1)];
    smoke.forEach(sm => {
      for (let i = 0; i < 6; i++) {
        const k = ((now / 1000 + i * 0.37) % 2) / 2, x = (sm.x + 0.5) * T + Math.sin(i * 2 + now / 600) * 4 * S, y = (sm.y + 0.3) * T - k * 26 * S;
        g.fillStyle = `rgba(90,90,96,${(0.5 * (1 - k)).toFixed(3)})`; g.beginPath(); g.arc(x, y, (3 + k * 6) * S, 0, Math.PI * 2); g.fill();
      }
    });
    tracers.forEach(t => { g.strokeStyle = "rgba(255,240,150,.95)"; g.lineWidth = S; g.beginPath(); g.moveTo((t.x1 + .5) * T, (t.y1 + .2) * T); g.lineTo((t.x2 + .5) * T, (t.y2 + .3) * T); g.stroke(); g.fillStyle = "#fff4a0"; g.fillRect((t.x1 + .5) * T - S, (t.y1 + .2) * T - S, 3 * S, 3 * S); });
    sprays.forEach(sp => {
      for (let i = 0; i < 14; i++) {
        const k = ((now / 700 + i / 14) % 1), a = -Math.PI / 2 + (i % 2 ? .5 : -.5) * k + Math.sin(i) * .2;
        g.fillStyle = "rgba(170,210,255,.8)"; g.fillRect((sp.x + .5) * T + Math.cos(a) * k * 30 * S, (sp.y + .2) * T + Math.sin(a) * k * 30 * S + k * k * 30 * S, 2 * S, 2 * S);
      }
    });
    // guarda-chuvas dos pedestres na chuva e o ladrão rendido
    peds.forEach(n => {
      if (!n._top || !seen(n.x, n.y)) return;
      if (rain.t > 0 && n.role === "civil" && (n.pers.rigor > .4)) { g.fillStyle = ["#d0303a", "#2f5fb3", "#2a2a30", "#e8b422"][n.pedU = n.pedU != null ? n.pedU : Math.floor(rnd() * 4)]; g.fillRect(n._top.x - 8 * S, n._top.y - 3 * S, 16 * S, 3 * S); g.fillRect(n._top.x - 5 * S, n._top.y - 5 * S, 10 * S, 2 * S); g.fillStyle = "#2a2a30"; g.fillRect(n._top.x, n._top.y, S, 6 * S); }
      if (n.state === "down" || n.state === "cuffed") { const k = now / 150; for (let i = 0; i < 3; i++) { g.fillStyle = "#f2d43a"; g.fillRect(n._top.x + Math.cos(k + i * 2.1) * 6 * S, n._top.y + 2 * S + Math.sin(k + i * 2.1) * 2 * S, 2 * S, 2 * S); } }
    });
    if (nA > 0.2) {
      g.save(); g.globalCompositeOperation = "lighter";
      cars.forEach(c => {
        const p = carPos(c); if (!seen(p.x, p.y)) return;
        const [dx, dy] = DV[c.dir], x = (p.x + 0.5 + dx * 0.6) * T, y = (p.y + 0.5 + dy * 0.6) * T;
        const gr = g.createRadialGradient(x + dx * T, y + dy * T, 0, x + dx * T, y + dy * T, T * 1.8);
        gr.addColorStop(0, `rgba(255,240,180,${0.35 * nA})`); gr.addColorStop(1, "rgba(255,240,180,0)");
        g.fillStyle = gr; g.fillRect(x + dx * T - T * 2, y + dy * T - T * 2, T * 4, T * 4);
        if (c.kind === "police" && c.siren) { const on = Math.floor(now / 160) % 2, gs = g.createRadialGradient(x, y, 0, x, y, T * 2.5); gs.addColorStop(0, on ? "rgba(255,60,60,.4)" : "rgba(60,100,255,.4)"); gs.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gs; g.fillRect(x - T * 2.5, y - T * 2.5, T * 5, T * 5); }
      });
      g.restore();
    }
  });
  C.hooks.sky.push((g, cx, cy, W, H, T, m) => {
    if (m.id !== ID || rain.t <= 0) return;
    const S = C.S, now = performance.now() / 1000;
    g.fillStyle = "rgba(40,50,80,.22)"; g.fillRect(cx, cy, W, H);
    g.strokeStyle = "rgba(190,210,255,.5)"; g.lineWidth = Math.max(1, S / 2);
    g.beginPath();
    for (let i = 0; i < 160; i++) {
      const x = cx + ((i * 97.3 + now * 60) % W), y = cy + ((i * 53.7 + now * 700 + i * i) % H);
      g.moveTo(x, y); g.lineTo(x - 3 * S, y + 9 * S);
    }
    g.stroke();
  });
  C.hooks.minimap.push((g, ox, oy, k, m) => {
    if (m.id !== ID) return;
    cars.forEach(c => { g.fillStyle = c.kind === "police" ? "#1e2a4a" : "#9aa0aa"; g.fillRect((c.cx - ox) * k, (c.cy - oy) * k, k, k); });
    const q = quest();
    if (q) { g.fillStyle = Math.floor(performance.now() / 300) % 2 ? "#7ae07a" : "#2f9a4a"; g.fillRect((q.x - ox) * k - 1, (q.y - oy) * k - 1, k + 2, k + 2); }
  });

  // lanterna: enxerga mais longe à noite
  EX.visionBoost = (m, nA) => (S0() && S0().gadgets.includes("lanterna") && !m.def.interior ? 4 * nA : 0);

  /* ---------- HUD de tarefas da cidade e poupança ---------- */
  const bar = () => document.getElementById("cityTasks");
  let hudT = 0;
  C.hooks.frame.push(dt => {
    hudT -= dt; if (hudT > 0) return; hudT = 0.5;
    const s = S0(), el = bar(); if (!el || !s) return;
    const on = s.map === ID;
    el.classList.toggle("on", on);
    if (!on) return;
    const n = Math.min(8, M().tasks[s.time.day] || 0);
    el.querySelector("span").textContent = `TAREFAS DA CIDADE ${n}/8 · reputação ${Math.round(M().rep)}${M().carry ? " · lixo na mão: " + M().carry : ""}`;
    el.querySelector("b").style.width = (n / 8 * 100) + "%";
  });
  C.hooks.sleep.push(() => {
    const mm = M();
    if (mm.savings > 0) { const j = Math.max(1, Math.round(mm.savings * 0.03)); mm.savings += j; }
    mm.trash = mm.trash.filter(() => rnd() < 0.5); // os garis passam de madrugada
    if (mm.quest && mm.quest.kind === "lostdog") mm.quest = null;
  });
  C.hooks.enter.push(map => {
    if (map === ID && !S0().flags.metroIntro) {
      S0().flags.metroIntro = true;
      setTimeout(() => C.scene(async () => {
        await C.say(null, "Bem-vindo à Metrópole! Prédios enormes, trânsito, praia, lojas pra todo lado.");
        await C.say(null, "Olhe para os dois lados antes de atravessar. Pegue lixo do chão (E) e jogue nas lixeiras. Aperte C para usar o celular.");
      }), 600);
    }
    return false;
  });
  EX.metroDebug = { cars, peds, chase, rain, runEvent, M };
})(window.EX);
