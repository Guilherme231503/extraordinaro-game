/* Extraordinário: mundo expandido (avenida de lojas, shopping, fast food, escola, chácara, piscina,
   casas dos vizinhos), novos blocos de pixel art, novas roupas e novos personagens. */
(function (EX) {
  "use strict";
  const art = EX.art;

  /* Blocos novos: sólidos, "parede" (para sombra e ângulo) e com fundo transparente. */
  EX.EXTRA_SOLID = "349!$()/:;<?{}iρξλμισφψχωηθαβγδεζκ¡";
  EX.EXTRA_WALLISH = "/:φψ?";
  "349$();}ρξσχ".split("").forEach(c => art.PROPS.add(c));

  const SIGN = { "α": ["#f07aa8", "#ffffff"], "β": ["#f2c43a", "#e04848"], "γ": ["#8a4fc0", "#f4e0ff"], "δ": ["#f08a3a", "#ffffff"], "ε": ["#2f6ad0", "#ffffff"], "ζ": ["#d0302a", "#f2d43a"], "κ": ["#2f8a4a", "#e04848"], "θ": ["#2ab0d0", "#ffffff"] };

  art.extra = function (ch, r, px, v) {
    const brickL = (base, line) => { r(0, 0, 16, 16, base); for (let y = 3; y < 16; y += 4) r(0, y, 16, 1, line); for (let y = 0; y < 16; y += 4) { const o = (y / 4 + v) % 2 ? 4 : 0; for (let x = o; x < 16; x += 8) r(x, y, 1, 3, line); } };
    const wallI = () => { r(0, 0, 16, 16, "#e6d8bc"); for (let x = 1; x < 16; x += 4) r(x, 3, 1, 10, "#d9c8a6"); r(0, 0, 16, 3, "#6b4e3a"); r(0, 3, 16, 1, "#4e3828"); r(0, 13, 16, 3, "#8a6a4e"); };
    if (SIGN[ch]) {
      const [a, b] = SIGN[ch];
      r(0, 0, 16, 16, b); for (let x = 0; x < 16; x += 4) r(x, 0, 2, 12, a);
      for (let x = 0; x < 16; x += 4) r(x, 12, 2, 2, a); r(0, 14, 16, 2, "#2e1e16");
      return true;
    }
    switch (ch) {
      case "1": r(0, 0, 16, 16, "#3fb8d4"); r(0, 0, 16, 1, "#5ccbe0"); r(0, 0, 1, 16, "#5ccbe0"); r(8, 8, 8, 1, "#5ccbe0"); r(8, 0, 1, 8, "#5ccbe0"); return true;
      case "2": r(0, 0, 16, 16, "#f0ece4"); r(0, 0, 16, 1, "#d8d2c4"); r(0, 0, 1, 16, "#d8d2c4"); r(8, 0, 1, 16, "#e2dccf"); r(0, 8, 16, 1, "#e2dccf"); return true;
      case "3": r(1, 0, 2, 16, "#a04a2a"); r(13, 0, 2, 16, "#a04a2a"); r(1, 0, 14, 2, "#c05a32"); r(5, 2, 1, 9, "#7a8490"); r(10, 2, 1, 9, "#7a8490"); r(4, 11, 8, 2, "#e8b422"); return true;
      case "4": r(2, 2, 2, 14, "#7a8490"); for (let y = 4; y < 16; y += 3) r(2, y, 4, 1, "#7a8490"); r(6, 1, 8, 15, "#e04848"); r(7, 1, 2, 15, "#f07070"); return true;
      case "8": for (let y = 0; y < 16; y += 4) for (let x = 0; x < 16; x += 4) r(x, y, 4, 4, ((x + y) / 4) % 2 ? "#e04848" : "#f4f4f4"); return true;
      case "9": r(2, 2, 12, 7, "#c8a070"); r(2, 8, 12, 2, "#a07a48"); r(3, 10, 1, 4, "#7a8490"); r(12, 10, 1, 4, "#7a8490"); r(5, 4, 4, 3, "#f4f4f4"); return true;
      case "!": r(0, 0, 16, 16, "#b03a2a"); for (let x = 3; x < 16; x += 4) r(x, 0, 1, 16, "#8a2a1e"); r(0, 0, 16, 2, "#f4f4f4"); return true;
      case "¡": r(0, 0, 16, 16, "#b03a2a"); r(2, 2, 12, 14, "#8a2a1e"); r(2, 2, 12, 1, "#f4f4f4"); r(2, 2, 1, 14, "#f4f4f4"); r(13, 2, 1, 14, "#f4f4f4"); for (let i = 0; i < 12; i++) { r(2 + i, 3 + i, 1, 1, "#f4f4f4"); r(13 - i, 3 + i, 1, 1, "#f4f4f4"); } return true;
      case "$": r(1, 4, 14, 11, "#e0c060"); for (let y = 6; y < 15; y += 3) r(1, y, 14, 1, "#c0a040"); r(1, 14, 14, 1, "#a08030"); return true;
      case "(": r(1, 4, 2, 11, "#8a5a34"); r(13, 4, 2, 11, "#8a5a34"); r(0, 6, 16, 2, "#a8743e"); r(0, 11, 16, 2, "#a8743e"); return true;
      case ")": r(3, 2, 10, 13, "#f4f4f4"); for (let y = 3; y < 15; y += 3) r(3, y, 10, 1, "#3a7ad0"); r(3, 2, 10, 3, "#c8ccd4"); return true;
      case "+": r(0, 0, 16, 16, "#7a5030"); for (let y = 2; y < 16; y += 5) { r(0, y + 2, 16, 1, "#5a3a20"); px([[2, y], [7, y], [12, y]], "#5aa04a"); px([[3, y], [8, y + 1], [13, y]], "#4f8a3f"); px([[7, y - 1]], "#e04848"); } return true;
      case "/": wallI(); r(1, 3, 14, 9, "#a8743e"); r(2, 4, 12, 7, "#2f5a3a"); r(3, 6, 5, 1, "#f4f4f4"); r(4, 8, 7, 1, "#f4f4f4"); r(9, 5, 3, 1, "#f4f4f4"); return true;
      case ":": r(0, 0, 16, 16, "#4a7ac0"); r(0, 0, 16, 2, "#2e4a80"); r(7, 2, 2, 14, "#2e4a80"); for (let y = 4; y < 8; y += 2) { r(2, y, 4, 1, "#2e4a80"); r(10, y, 4, 1, "#2e4a80"); } r(5, 9, 1, 2, "#e8e8e8"); r(10, 9, 1, 2, "#e8e8e8"); r(0, 14, 16, 2, "#2a3a60"); return true;
      case ";": r(0, 4, 16, 8, "#d8dde4"); r(0, 11, 16, 1, "#a9b0ba"); r(2, 12, 1, 3, "#7a8490"); r(13, 12, 1, 3, "#7a8490"); r(2, 5, 5, 4, "#f2d43a"); r(9, 5, 5, 4, "#e05a4a"); return true;
      case "<": r(0, 2, 16, 13, "#d03a2a"); r(0, 2, 16, 4, "#f2d43a"); r(0, 14, 16, 1, "#8a1e1a"); r(5, 0, 6, 4, "#3a3a44"); r(6, 1, 4, 2, "#7ad07a"); return true;
      case "?": r(0, 0, 16, 16, "#3a3a44"); r(1, 2, 14, 13, "#8ab8d8"); r(1, 2, 14, 3, "#a8cce4"); r(4, 7, 3, 8, "#f4f4f4"); r(4, 5, 3, 2, "#f2c9b0"); r(10, 8, 3, 7, "#e05a8a"); r(10, 6, 3, 2, "#a8704a"); return true;
      case "{": r(0, 0, 16, 16, "#b8b0a0"); r(2, 2, 12, 12, "#4a9ad8"); r(3, 3, 10, 3, "#7ab8e8"); r(7, 6, 2, 4, "#e8f4ff"); px([[5, 5], [10, 4], [6, 9], [11, 10]], "#ffffff"); return true;
      case "}": r(2, 1, 12, 14, "#c0303a"); r(3, 3, 10, 3, "#8ab8d8"); r(3, 11, 10, 2, "#8ab8d8"); r(3, 6, 10, 5, "#a8262e"); r(1, 2, 1, 3, "#2a2a30"); r(14, 2, 1, 3, "#2a2a30"); r(1, 11, 1, 3, "#2a2a30"); r(14, 11, 1, 3, "#2a2a30"); return true;
      case "d": r(0, 0, 16, 16, "#b08a5a"); px([[3, 4], [10, 2], [12, 11], [5, 13], [8, 8]], "#967448"); return true;
      case "i": r(0, 0, 16, 16, "#c89a5a"); for (let y = 3; y < 16; y += 4) r(0, y, 16, 1, "#a07a40"); r(v % 2 ? 4 : 11, 0, 1, 16, "#a07a40"); return true;
      case "m": r(0, 0, 16, 16, "#e0b070"); for (let y = 3; y < 16; y += 4) r(0, y, 16, 1, "#d0a060"); if (v === 1) r(0, 7, 16, 1, "#f4f4f4"); return true;
      case "[": r(0, 0, 16, 16, "#ecebe6"); r(0, 0, 16, 1, "#d8d6cf"); r(0, 0, 1, 16, "#d8d6cf"); px([[3, 5], [4, 6], [5, 7], [11, 10], [12, 11]], "#dcdad3"); return true;
      case "π": r(0, 0, 16, 16, "#d07a4a"); if (v % 2) r(0, 0, 16, 1, "#f4f4f4"); return true;
      case "ρ": r(7, 4, 2, 12, "#7a8490"); r(3, 0, 10, 6, "#f4f4f4"); r(6, 1, 4, 3, "#e04848"); r(4, 6, 8, 1, "#e05a2a"); return true;
      case "ξ": r(7, 0, 1, 16, "#9aa0aa"); r(8, 1, 7, 5, "#3a6ad0"); r(10, 2, 2, 2, "#ffffff"); r(6, 14, 3, 2, "#7a8490"); return true;
      case "λ": brickL("#c06a50", "#a85a42"); return true;
      case "μ": brickL("#c06a50", "#a85a42"); r(2, 1, 12, 13, "#f4f4f4"); r(3, 2, 10, 11, "#6a9ac8"); r(3, 2, 10, 3, "#8ab8e0"); r(7, 2, 2, 11, "#f4f4f4"); return true;
      case "ι": r(0, 0, 16, 16, "#2f5a3a"); r(0, 0, 16, 1, "#e8d8a0"); r(0, 15, 16, 1, "#e8d8a0"); r(0, 7, 16, 2, "#e8d8a0"); px([[7, 3], [6, 4], [7, 4], [8, 4], [7, 5], [7, 11], [6, 12], [7, 12], [8, 12], [7, 13]], "#f2d43a"); return true;
      case "ν": r(0, 0, 16, 16, "#c06a50"); r(1, 0, 14, 16, "#2f4f8a"); r(2, 1, 5, 15, "#8ab8d8"); r(9, 1, 5, 15, "#8ab8d8"); r(7, 1, 2, 15, "#2f4f8a"); r(6, 8, 1, 2, "#e8e8e8"); r(9, 8, 1, 2, "#e8e8e8"); return true;
      case "σ": r(3, 4, 10, 8, "#f4f4f4"); r(3, 11, 10, 1, "#c8ccd4"); r(7, 12, 2, 3, "#9aa0aa"); r(0, 6, 3, 4, "#e05a4a"); r(13, 6, 3, 4, "#e05a4a"); return true;
      case "φ": wallI(); r(1, 2, 14, 10, "#1e1e26"); r(2, 3, 5, 2, "#f2d43a"); r(9, 3, 5, 2, "#e05a4a"); r(2, 7, 5, 2, "#5aa04a"); r(9, 7, 5, 2, "#f2d43a"); return true;
      case "ψ": wallI(); r(1, 3, 14, 9, "#3a3a44"); ["#e04848", "#3a7ad0", "#f2d43a", "#5aa04a", "#9a5ac0", "#f28a3a"].forEach((c, i) => r(2 + i * 2, 4 + (i % 2), 2, 6, c)); return true;
      case "χ": r(0, 2, 16, 4, "#b02a2a"); r(0, 10, 16, 4, "#b02a2a"); r(3, 6, 10, 4, "#a8743e"); r(0, 13, 16, 1, "#7a1a1a"); return true;
      case "ω": r(0, 0, 16, 16, "#8a8e96"); r(0, 0, 16, 1, "#9aa0aa"); if (v === 2) { r(4, 4, 7, 6, "#c8ccd4"); r(5, 5, 5, 1, "#7a8490"); r(5, 7, 5, 1, "#7a8490"); } return true;
      case "η": r(0, 0, 16, 16, "#8a8e96"); r(0, 3, 16, 10, "#2aa0a0"); r(0, 3, 16, 1, "#7ae0e0"); px([[3, 6], [3, 7], [3, 8], [3, 9], [4, 7], [5, 8], [6, 7], [7, 6], [7, 7], [7, 8], [7, 9], [10, 6], [11, 6], [12, 6], [10, 7], [10, 8], [11, 8], [12, 8], [12, 9], [10, 10], [11, 10], [12, 10]], "#ffffff"); return true;
    }
    return false;
  };

  /* Bichos da chácara (galinha), desenhados como o cachorro. */
  const CHICK = [
    ["................", "................", "........KK......", ".......KRRK.....", "......KWWWEK....", "......KWWWWOO...", "..KK..KWWWWK....", "..KWWKWWWWWK....", "...KWWWWWWWK....", "....KWWWWWK.....", ".....KOKKOK.....", ".....OO..OO....."],
    ["................", "................", "........KK......", ".......KRRK.....", "......KWWWEK....", "......KWWWWOO...", "..KK..KWWWWK....", "..KWWKWWWWWK....", "...KWWWWWWWK....", "....KWWWWWK.....", "......KOKOK.....", "......OO.OO....."]
  ];
  const CPAL = { K: "#4a3a2a", W: "#f8f4ea", R: "#e04848", E: "#2b1d16", O: "#f2a43a" };
  const critCache = {};
  art.critter = function (kind, frame, flip) {
    const k = kind + frame + (flip ? "f" : "");
    if (critCache[k]) return critCache[k];
    const rows = CHICK[frame % 2], c = document.createElement("canvas");
    c.width = 16; c.height = rows.length;
    const g = c.getContext("2d");
    rows.forEach((row, y) => { for (let x = 0; x < 16; x++) { const ch = row[x]; if (ch !== ".") { g.fillStyle = CPAL[ch]; g.fillRect(flip ? 15 - x : x, y, 1, 1); } } });
    return (critCache[k] = c);
  };

  /* ---------- Roupas novas ---------- */
  EX.ITEMS.push(
    { id: "tee_astro", slot: "top", name: "Camiseta do Astronauta", price: 14, R: "#f0f0f0", r: "#c8ccd4", G: "#f0f0f0", logo: "#2f5fb3" },
    { id: "hoodie_purple", slot: "top", name: "Moletom roxo", price: 16, R: "#7a4aa0", r: "#56307a", G: "#f4f4f4" },
    { id: "jacket_denim", slot: "top", name: "Jaqueta jeans", price: 24, R: "#5a7ab0", r: "#3e5a8a", G: "#f4f4f4" },
    { id: "tee_basket", slot: "top", name: "Regata de basquete", price: 13, R: "#f28a3a", r: "#c0601a", G: "#f28a3a", pattern: "stripes" },
    { id: "sweater_xmas", slot: "top", name: "Suéter de inverno", price: 20, R: "#c0303a", r: "#2f8a4a", G: "#c0303a", pattern: "plaid" },
    { id: "pants_green", slot: "pants", name: "Calça verde-militar", price: 14, B: "#5a6a3a" },
    { id: "jeans_light", slot: "pants", name: "Jeans claro", price: 15, B: "#7a9ac8" },
    { id: "sneaker_blue", slot: "shoes", name: "Tênis azul", price: 16, W: "#3a7ad0" },
    { id: "boots_rain", slot: "shoes", name: "Galochas amarelas", price: 12, W: "#f2c43a" },
    { id: "cap_green", slot: "hat", name: "Boné verde", price: 8, overlay: "cap", C: "#2f8a4a", c: "#1e5a32" },
    { id: "helmet_bike", slot: "hat", name: "Capacete de bicicleta", price: 15, overlay: "beanie", C: "#2f6ad0", c: "#f4f4f4" },
    { id: "robot", slot: "costume", name: "Fantasia de robô", price: 30, overlay: "helmet", pal: { W: "#9aa0aa", V: "#2a2a30", v: "#e04848" },
      top: { R: "#9aa0aa", r: "#6a707a", G: "#c8ccd4", logo: "#f2d43a" }, pants: { B: "#7a8490" }, shoes: { W: "#4a4a52" } }
  );
  EX.ITEM = Object.fromEntries(EX.ITEMS.map(i => [i.id, i]));

  /* Objetos que vão para a mochila. */
  EX.GADGETS = {
    suipe: { name: "Nipendo Suipe", desc: "O videogame portátil mais desejado do momento." },
    bike: { name: "Bicicleta", desc: "Aperte B na rua para subir ou descer." },
    skate: { name: "Skate", desc: "Aperte B na rua para subir ou descer." },
    telescope: { name: "Telescópio", desc: "Funciona à noite, ao ar livre." },
    sketch: { name: "Kit de desenho", desc: "Para desenhar quando quiser." },
    ball: { name: "Bola de futebol", desc: "Melhor jogar ao ar livre." },
    kite: { name: "Pipa", desc: "Precisa de vento e de espaço aberto." },
    book_space: { name: "Livro: Atlas do Universo", desc: "Cheio de planetas e mapas de estrelas." },
    comic: { name: "Gibi: Capitão Cometa", desc: "Um herói que salva a galáxia toda semana." },
    dog_treat: { name: "Petisco para cachorro", desc: "A " + EX.NAMES.dog + " vai amar.", consumable: true },
    dog_toy: { name: "Brinquedo de morder", desc: "Um osso de borracha que apita." }
  };

  /* Estoques das lojas. kind: food (come na hora), item (roupa), gadget (mochila), service. */
  const F = (id, name, price, hunger, mood, food) => ({ kind: "food", id, name, price, hunger, mood, food });
  const G = (id, price) => ({ kind: "gadget", id, name: EX.GADGETS[id].name, price });
  const I = id => ({ kind: "item", id, name: EX.ITEM[id].name, price: EX.ITEM[id].price });
  const clothesAll = () => EX.ITEMS.filter(i => i.price > 0 && i.slot !== "costume" && !i.custom && !i.online).map(i => I(i.id));
  EX.SHOPS = {
    sorveteria: { title: "Sorveteria Polo Norte", clerk: "Lia", hello: "Oi! Qual sabor vai ser hoje?", stock: () => [F("ice", "Sorvete de morango", 3, 10, 12, "icecream"), F("shake", "Milkshake de chocolate", 4, 15, 14, "icecream"), F("pop", "Picolé de limão", 2, 6, 8, "icecream")] },
    brinquedos: { title: "Planeta Brinquedo", clerk: "Sr. Bento", hello: "Bem-vindo! Tudo aqui foi testado por mim. Pessoalmente.", stock: () => [G("ball", 8), G("kite", 6), G("sketch", 12), G("skate", 35), G("telescope", 45)] },
    moda: { title: "Esquina da Moda", clerk: "Valentina", hello: "Querido! Veio renovar o visual?", stock: clothesAll },
    pet: { title: "Patas & Cia", clerk: "Igor", hello: "Opa! Como vai a " + EX.NAMES.dog + "?", stock: () => [G("dog_treat", 3), G("dog_toy", 7)] },
    bike: { title: "Bicicletaria Pedal Livre", clerk: "Marcelo", hello: "E aí, ciclista! Procurando sua primeira bike?", stock: () => [G("bike", 80), I("helmet_bike")] },
    fastfood: { title: "Burguer Galáctico", clerk: "Kevin", hello: "Bem-vindo ao Burguer Galáctico! Posso anotar seu pedido?", stock: () => [F("combo", "Combo Galáctico", 7, 60, 10, "burger"), F("fries", "Batata Cometa", 3, 20, 6, "burger"), F("soda", "Refri Supernova", 2, 5, 6, "burger"), F("nuggets", "Nuggets Lunares", 4, 30, 6, "burger")] },
    pizzaria: { title: "Pizzaria do Gino", clerk: "Gino", hello: "Mamma mia! Uma fatia pra você, ragazzo?", stock: () => [F("slice", "Fatia de pizza", 3, 30, 8, "pizza"), F("pizza", "Pizza inteira (pra família)", 12, 50, 12, "pizza")] },
    gamezone: { title: "GameZone", clerk: "Duda", hello: "Fala, gamer! Chegou o Nipendo Suipe, ó!", stock: () => [G("suipe", 120)] },
    modamall: { title: "Moda Mall", clerk: "Bianca", hello: "Temos fantasias novas na vitrine!", stock: () => EX.ITEMS.filter(i => i.slot === "costume" && i.price > 0).map(i => I(i.id)).concat(clothesAll().slice(-6)) },
    cinema: { title: "Cine Estrela", clerk: "Rui", hello: "Sessão de \"Saga Estelar: O Despertar dos Cometas\" começando!", stock: () => [{ kind: "service", id: "movie", name: "Ingresso + pipoca", price: 8 }] },
    livraria: { title: "Livraria Página Mágica", clerk: "Dona Clara", hello: "Shh... bem-vindo. Os livros de astronomia ficam ali.", stock: () => [G("book_space", 10), G("comic", 4)] },
    food_burger: { title: "Burguer Galáctico (praça de alimentação)", clerk: "Pedro", hello: "Combo do dia?", stock: () => [F("combo", "Combo Galáctico", 7, 60, 10, "burger")] },
    food_pizza: { title: "Pizza Napoli", clerk: "Enzo", hello: "Fatia quentinha!", stock: () => [F("slice", "Fatia de calabresa", 4, 30, 8, "pizza")] },
    food_sushi: { title: "Sushi Sakura", clerk: "Yuki", hello: "Irasshaimase! Bem-vindo!", stock: () => [F("sushi", "Combinado de sushi", 8, 45, 10, "sushi")] }
  };

  /* ---------- Construtores de mapas ---------- */
  function grid(w, h, fill) { return Array.from({ length: h }, () => new Array(w).fill(fill)); }
  const rows = g => g.map(r => r.join(""));
  function check(id, rs) { const w = rs[0].length; rs.forEach((r, i) => { if (r.length !== w) console.warn("mapa", id, "linha", i, "largura", r.length, "esperado", w); }); return rs; }

  function makeShop(title, o) {
    const S = o.shelf || "z", top = o.top || "#zzzwwzzzRR#", f = o.floor || ".";
    const rs = [
      "############", top,
      "#..........#", `#.${S}${S}..${S}${S}...#`, `#.${S}${S}..${S}${S}.c.#`, "#........c.#", `#.${S}${S}.......#`, "#.........p#", "######D#####"
    ].map(r => r.replace(/\./g, f));
    return { name: title, interior: true, floor: f, rows: check(title, rs), warps: [{ x: 6, y: 8, to: o.back, tx: o.bx, ty: o.by, dir: "down", sfx: "door" }], shopId: o.shopId };
  }
  function makeHouse(title, back, bx, deco) {
    const rs = [
      "##############",
      deco || "#GwwBB#wwFKjO#",
      "#.....#,,,,,,#",
      "#.CCC.#,,TT,,#",
      "#......,,TT,,#",
      "#.rrr.#,,,,,,#",
      "#.pVp.#,,,,p,#",
      "#............#",
      "######D#######"
    ];
    return { name: title, interior: true, floor: ".", rows: check(title, rs), warps: [{ x: 6, y: 8, to: back, tx: bx, ty: by(bx), dir: "down", sfx: "door" }] };
    function by() { return 4; }
  }

  // Avenida com sete lojas, o shopping e a piscina pública
  function buildAvenue() {
    const W = 49, H = 16, g = grid(W, H, "g");
    const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) g[y][x] = c; };
    const signs = ["α", "β", "γ", "δ", "ε", "ζ", "κ"];
    for (let x = 0; x < W; x++) {
      set(x, 0, "%");
      const i = Math.floor(x / 7), lx = x % 7;
      if (lx === 6) { set(x, 1, "H"); set(x, 2, "H"); set(x, 3, "H"); }
      else {
        set(x, 1, signs[i]);
        set(x, 2, lx === 0 || lx === 5 ? "H" : "o");
        set(x, 3, lx === 2 ? "s" : (lx === 0 || lx === 5) ? "H" : "o");
      }
      set(x, 4, "_"); set(x, 5, "_");
      set(x, 6, "="); set(x, 7, "-"); set(x, 8, "=");
      set(x, 9, "_");
    }
    [4, 14, 34, 44].forEach(x => set(x, 5, "l")); [9, 29, 39].forEach(x => set(x, 5, "t"));
    for (let y = 6; y <= 8; y++) { set(24, y, "Z"); set(25, y, "Z"); }
    [6, 18, 40].forEach(x => set(x, 9, "l"));
    // shopping
    for (let x = 2; x <= 20; x++) { set(x, 10, (x === 10 || x === 11) ? "ν" : (x === 2 || x === 20) ? "H" : "o"); for (let y = 11; y < H; y++) set(x, y, "ω"); }
    for (let x = 8; x <= 13; x++) set(x, 12, "η");
    // piscina pública (cercada)
    for (let x = 23; x <= 37; x++) { set(x, 10, x === 30 ? "2" : "f"); set(x, H - 1, "f"); }
    for (let y = 11; y < H - 1; y++) { set(23, y, "f"); set(37, y, "f"); for (let x = 24; x <= 36; x++) set(x, y, "2"); }
    for (let y = 12; y <= 13; y++) for (let x = 26; x <= 34; x++) set(x, y, "1");
    [[24, 11], [36, 11], [24, 13], [36, 13]].forEach(([x, y]) => set(x, y, ")"));
    // estacionamento e praça
    for (let x = 39; x < W; x++) { set(x, 10, "_"); for (let y = 11; y < 14; y++) set(x, y, "="); }
    [[40, 12], [43, 12], [46, 12]].forEach(([x, y]) => set(x, y, "}"));
    [[0, 11], [21, 11], [38, 12], [22, 14], [0, 14]].forEach(([x, y]) => set(x, y, "t"));
    return rows(g);
  }

  function buildMall() {
    const W = 36, H = 20, g = grid(W, H, "[");
    for (let x = 0; x < W; x++) { g[0][x] = "#"; g[1][x] = "#"; g[H - 1][x] = "#"; }
    for (let y = 0; y < H; y++) { g[y][0] = "#"; g[y][W - 1] = "#"; }
    [[2, 8, 5], [11, 17, 14], [20, 26, 23], [29, 34, 31]].forEach(([a, b, d]) => { for (let x = a; x <= b; x++) g[1][x] = x === d ? "s" : "?"; });
    [[17, 8], [18, 8], [17, 9], [18, 9]].forEach(([x, y]) => { g[y][x] = "{"; });
    [[8, 8], [27, 8], [8, 10], [27, 10]].forEach(([x, y]) => { g[y][x] = "q"; });
    [[2, 4], [33, 4], [2, 12], [33, 12]].forEach(([x, y]) => { g[y][x] = "p"; });
    [8, 12, 16, 20, 24, 28].forEach(x => { g[13][x] = "σ"; g[15][x] = "σ"; });
    for (let x = 3; x <= 8; x++) g[17][x] = "<";
    for (let x = 14; x <= 19; x++) g[17][x] = "<";
    for (let x = 25; x <= 30; x++) g[17][x] = "<";
    g[H - 1][11] = "D";
    return rows(g);
  }

  function buildSchoolYard() {
    const W = 30, H = 16, g = grid(W, H, "_");
    for (let x = 0; x < W; x++) {
      g[0][x] = "%";
      g[1][x] = (x >= 12 && x <= 17) ? "ι" : x % 3 === 1 ? "μ" : "λ";
      g[2][x] = x % 3 === 1 ? "μ" : "λ";
      g[3][x] = (x === 14 || x === 15) ? "ν" : x % 3 === 1 ? "μ" : "λ";
      g[4][x] = (x >= 13 && x <= 16) ? "k" : "*";
      g[13][x] = (x >= 13 && x <= 16) ? "_" : "f";
      g[14][x] = "="; g[15][x] = "-";
    }
    for (let y = 6; y <= 11; y++) for (let x = 18; x <= 27; x++) g[y][x] = "π";
    g[6][22] = "ρ"; g[11][22] = "ρ";
    g[6][6] = "ξ"; g[9][3] = "q"; g[9][9] = "q";
    [[1, 6], [1, 11], [28, 6], [28, 11]].forEach(([x, y]) => { g[y][x] = "t"; });
    g[14][15] = "}";
    return rows(g);
  }

  const SCHOOL_IN = [
    "################################",
    "#ww////ww:ww#BBBwBBBwB#GwwBMwwG#",
    "#....X......#.........#........#",
    "#.9.9.9.9...#.TT...TT.#..X.....#",
    "#...........#.........#......p.#",
    "#.9.9.9.9...#.TT...TT.#........#",
    "#...........#.........#........#",
    "#:::::::::.:#::::.::::#:::.::::#",
    "#..............................#",
    "#..............................#",
    "#::::::.:::::::D:::::::.:::::::#",
    "#..............#mmmmmmmmmmmmmmm#",
    "#.KKKKK........#mmmmmmmmmmmmmmm#",
    "#..............#mρmmmmmmmmmmmρm#",
    "#..;;;...;;;...#mmmmmmmmmmmmmmm#",
    "#..............#mmmmmmmmmmmmmmm#",
    "#..;;;...;;;...#mmmmmmmmmmmmmmm#",
    "################################"
  ];

  function buildFarm() {
    const W = 36, H = 24, g = grid(W, H, "g");
    for (let x = 0; x < W; x++) { g[0][x] = "t"; g[H - 1][x] = "t"; }
    for (let y = 0; y < H; y++) { g[y][0] = "t"; g[y][W - 1] = "t"; }
    // casa de madeira
    for (let x = 4; x <= 11; x++) { g[2][x] = "%"; g[3][x] = "i"; g[4][x] = "i"; }
    g[4][7] = "J"; g[5][7] = "d";
    // celeiro
    for (let x = 20; x <= 26; x++) { g[2][x] = "%"; g[3][x] = "!"; g[4][x] = "!"; }
    g[4][23] = "¡";
    [[27, 4], [28, 4], [19, 4]].forEach(([x, y]) => { g[y][x] = "$"; });
    // galinheiro cercado
    for (let x = 13; x <= 18; x++) { g[7][x] = "("; g[11][x] = "("; }
    for (let y = 7; y <= 11; y++) { g[y][13] = "("; g[y][18] = "("; }
    g[11][15] = "d";
    // horta, lago e piquenique
    for (let y = 14; y <= 17; y++) for (let x = 3; x <= 9; x++) g[y][x] = "+";
    for (let y = 13; y <= 18; y++) for (let x = 22; x <= 31; x++) g[y][x] = "@";
    g[13][22] = "g"; g[18][31] = "g"; g[13][31] = "g"; g[18][22] = "g";
    for (let x = 18; x <= 21; x++) g[15][x] = "(";
    g[12][14] = "8"; g[12][15] = "8";
    // caminho de terra até o carro
    for (let y = 5; y <= 21; y++) g[y][7] = "d";
    for (let x = 7; x <= 17; x++) g[20][x] = "d";
    g[21][17] = "}";
    [[3, 8], [10, 9], [30, 7], [33, 10], [12, 19], [26, 21], [2, 20]].forEach(([x, y]) => { g[y][x] = "t"; });
    [[5, 6], [9, 6], [16, 13], [20, 9]].forEach(([x, y]) => { g[y][x] = "*"; });
    return rows(g);
  }

  /* ---------- Registro dos mapas ---------- */
  const M = EX.MAPS;
  // rua: portas dos vizinhos viram entradas, e a ponta leste leva à avenida
  M.rua.edges = { right: { to: "avenida", tx: 0, dy: -1 } };
  M.rua.warps.push(
    { x: 1, y: 3, to: "casa_okafor", tx: 6, ty: 7, dir: "up", sfx: "door", home: "okafor" },
    { x: 13, y: 3, to: "casa_henderson", tx: 6, ty: 7, dir: "up", sfx: "door", home: "henderson" },
    { x: 19, y: 3, to: "casa_kowalski", tx: 6, ty: 7, dir: "up", sfx: "door", home: "kowalski" },
    { x: 25, y: 3, to: "casa_ramirez", tx: 6, ty: 7, dir: "up", sfx: "door", home: "ramirez" }
  );
  M.casa_okafor = makeHouse("Casa da família Okafor", "rua", 1, "#GwwBB#wwFKjO#");
  M.casa_henderson = makeHouse("Casa do Sr. Henderson", "rua", 13, "#BBBGw#wwFKjO#");
  M.casa_kowalski = makeHouse("Casa da Sra. Kowalski", "rua", 19, "#GwGwp#wwFKjO#".replace("p", "w"));
  M.casa_ramirez = makeHouse("Casa dos Ramírez", "rua", 25, "#7wwPB#wwFKjO#");

  M.avenida = {
    name: "Avenida Central", interior: false, floor: "_", rows: check("avenida", buildAvenue()),
    edges: { left: { to: "rua", tx: 43, dy: 1 } },
    warps: [
      { x: 2, y: 3, to: "sorveteria", tx: 6, ty: 7, dir: "up", sfx: "door", shop: true },
      { x: 9, y: 3, to: "brinquedos", tx: 6, ty: 7, dir: "up", sfx: "door", shop: true },
      { x: 16, y: 3, to: "moda", tx: 6, ty: 7, dir: "up", sfx: "door", shop: true },
      { x: 23, y: 3, to: "pet", tx: 6, ty: 7, dir: "up", sfx: "door", shop: true },
      { x: 30, y: 3, to: "bicicletaria", tx: 6, ty: 7, dir: "up", sfx: "door", shop: true },
      { x: 37, y: 3, to: "fastfood", tx: 6, ty: 8, dir: "up", sfx: "door", shop: true },
      { x: 44, y: 3, to: "pizzaria", tx: 6, ty: 8, dir: "up", sfx: "door", shop: true },
      { x: 10, y: 10, to: "shopping", tx: 11, ty: 18, dir: "up", sfx: "door", mall: true },
      { x: 11, y: 10, to: "shopping", tx: 11, ty: 18, dir: "up", sfx: "door", mall: true }
    ]
  };
  M.sorveteria = makeShop("Sorveteria Polo Norte", { shelf: "F", top: "#FFFwwFFFww#", floor: ",", back: "avenida", bx: 2, by: 4, shopId: "sorveteria" });
  M.brinquedos = makeShop("Planeta Brinquedo", { shelf: "z", top: "#zzzwwzzzzz#", back: "avenida", bx: 9, by: 4, shopId: "brinquedos" });
  M.moda = makeShop("Esquina da Moda", { shelf: "R", top: "#RRRwwRRRMM#", floor: "~", back: "avenida", bx: 16, by: 4, shopId: "moda" });
  M.pet = makeShop("Patas & Cia", { shelf: "z", top: "#zzzwwzzzGG#", floor: ",", back: "avenida", bx: 23, by: 4, shopId: "pet" });
  M.bicicletaria = makeShop("Bicicletaria Pedal Livre", { shelf: "}", top: "#BBBwwBBBww#", back: "avenida", bx: 30, by: 4, shopId: "bike" });
  const diner = (title, back, bx, shopId) => ({
    name: title, interior: true, floor: ",", shopId,
    rows: check(title, ["##############", "#φφφφwwφφφφww#", "#............#", "#<<<<<<......#", "#............#", "#..χ..χ..χ...#", "#..T..T..T...#", "#............#", "#...........p#", "######D#######"].map(r => r.replace(/\./g, ","))),
    warps: [{ x: 6, y: 9, to: back, tx: bx, ty: 4, dir: "down", sfx: "door" }]
  });
  M.fastfood = diner("Burguer Galáctico", "avenida", 37, "fastfood");
  M.pizzaria = diner("Pizzaria do Gino", "avenida", 44, "pizzaria");

  M.shopping = {
    name: "Shopping Constelação", interior: true, floor: "[", rows: check("shopping", buildMall()),
    warps: [
      { x: 11, y: 19, to: "avenida", tx: 10, ty: 9, dir: "down", sfx: "door" },
      { x: 5, y: 1, to: "gamezone", tx: 6, ty: 7, dir: "up", sfx: "door" },
      { x: 14, y: 1, to: "modamall", tx: 6, ty: 7, dir: "up", sfx: "door" },
      { x: 23, y: 1, to: "cinema", tx: 6, ty: 7, dir: "up", sfx: "door" },
      { x: 31, y: 1, to: "livraria", tx: 6, ty: 7, dir: "up", sfx: "door" }
    ]
  };
  M.gamezone = makeShop("GameZone", { shelf: "z", top: "#ψψψwwψψψψψ#", floor: "[", back: "shopping", bx: 5, by: 2, shopId: "gamezone" });
  M.modamall = makeShop("Moda Mall", { shelf: "R", top: "#RRRMMRRR??#", floor: "[", back: "shopping", bx: 14, by: 2, shopId: "modamall" });
  M.cinema = makeShop("Cine Estrela", { shelf: "χ", top: "#φφφφφφφφφφ#", floor: "~", back: "shopping", bx: 23, by: 2, shopId: "cinema" });
  M.livraria = makeShop("Livraria Página Mágica", { shelf: "B", top: "#BBBwwBBBBB#", back: "shopping", bx: 31, by: 2, shopId: "livraria" });
  // as lojas do shopping devolvem você para a frente da vitrine
  ["gamezone", "modamall", "cinema", "livraria"].forEach(id => { M[id].warps[0].ty = 2; });

  M.escola = {
    name: "Escola Estrela do Norte", interior: false, floor: "_", rows: check("escola", buildSchoolYard()),
    warps: [
      { x: 14, y: 3, to: "escola_dentro", tx: 15, ty: 9, dir: "up", sfx: "door", school: true },
      { x: 15, y: 3, to: "escola_dentro", tx: 15, ty: 9, dir: "up", sfx: "door", school: true }
    ]
  };
  M.escola_dentro = {
    name: "Escola: corredores e salas", interior: true, floor: ".", rows: check("escola_dentro", SCHOOL_IN),
    warps: [{ x: 15, y: 10, to: "escola", tx: 14, ty: 4, dir: "down", sfx: "door" }]
  };
  M.chacara = {
    name: "Chácara da família", interior: false, floor: "g", rows: check("chacara", buildFarm()),
    warps: [{ x: 7, y: 4, to: "casa_chacara", tx: 6, ty: 7, dir: "up", sfx: "door" }]
  };
  M.casa_chacara = makeHouse("Casa da chácara", "chacara", 7, "#GwwBB#wwFKjO#");
  M.casa_chacara.warps[0].ty = 5;

  /* ---------- Personagens novos ---------- */
  EX.EXTRA_NPCS = function ({ L, at, mkNPC, weekend }) {
    const schoolDay = wd => !weekend(wd);
    const clerk = (id, name, map, x, y, look, face) => mkNPC({ id: "clerk_" + id, name, staticNPC: true, shopKey: id, look: L(look), pers: { gentil: .75, energia: .5, social: .7, rigor: .5, humor: .6 }, schedule: () => at(map, x, y, "work", face || "left") });
    const kid = (id, name, look, pers, classSpot, recess, lunch) => mkNPC({
      id, name, look: L(look), pers, classmate: true,
      schedule: (h, wd, st) => {
        if (!schoolDay(wd) || st.flags.holidayToday) return null;
        const m = st.time.min % 1440;
        if (m < 7 * 60 + 50 || m >= 15 * 60) return null;
        if (m < 9 * 60 + 30) return at("escola_dentro", classSpot[0], classSpot[1], "class", "up");
        if (m < 10 * 60) return at("escola", recess[0], recess[1], "play", "down");
        if (m < 11 * 60 + 30) return at("escola_dentro", classSpot[0], classSpot[1], "class", "up");
        if (m < 12 * 60 + 30) return at("escola_dentro", lunch[0], lunch[1], "eat", "up");
        return at("escola_dentro", classSpot[0], classSpot[1], "class", "up");
      }
    });
    return [
      clerk("sorveteria", "Lia", "sorveteria", 10, 4, { skin: "tan", hairColor: "red", styles: ["long"], top: { R: "#f07aa8", r: "#c05a88", G: "#f4f4f4" }, tall: 1 }),
      clerk("brinquedos", "Sr. Bento", "brinquedos", 10, 4, { hairColor: "gray", styles: ["bald", "beard"], glasses: "#2b1d16", top: { R: "#f2c43a", r: "#c09a20", G: "#f4f4f4" }, tall: 2 }),
      clerk("moda", "Valentina", "moda", 10, 4, { skin: "brown", hairColor: "black", styles: ["long"], top: { R: "#8a4fc0", r: "#6a30a0", G: "#f4e0ff" }, tall: 2 }),
      clerk("pet", "Igor", "pet", 10, 4, { hairColor: "blond", top: { R: "#f08a3a", r: "#c0601a", G: "#f4f4f4" }, tall: 2 }),
      clerk("bike", "Marcelo", "bicicletaria", 10, 4, { skin: "dark", hairColor: "black", styles: ["curly", "beard"], top: { R: "#2f6ad0", r: "#1e4a90", G: "#f4f4f4" }, tall: 2 }),
      clerk("fastfood", "Kevin", "fastfood", 3, 2, { hairColor: "red", top: { R: "#d0302a", r: "#a01e1a", G: "#f2d43a" }, hat: { overlay: "cap", C: "#f2d43a", c: "#c09a20" }, tall: 1 }, "down"),
      clerk("pizzaria", "Gino", "pizzaria", 3, 2, { hairColor: "black", styles: ["short", "beard"], top: { R: "#f4f4f4", r: "#c8ccd4", G: "#f4f4f4" }, hat: { overlay: "beanie", C: "#f4f4f4", c: "#e04848" }, tall: 2 }, "down"),
      clerk("gamezone", "Duda", "gamezone", 10, 4, { skin: "tan", hairColor: "blue", styles: ["long"], top: { R: "#1e1e26", r: "#0e0e14", G: "#1e1e26", logo: "#3ac0b0" }, tall: 1 }),
      clerk("modamall", "Bianca", "modamall", 10, 4, { hairColor: "blond", styles: ["long"], top: { R: "#e05a8a", r: "#a83a62", G: "#f4f4f4" }, tall: 2 }),
      clerk("cinema", "Rui", "cinema", 10, 4, { skin: "brown", hairColor: "black", top: { R: "#c0303a", r: "#8a1e26", G: "#f4f4f4" }, tall: 2 }),
      clerk("livraria", "Dona Clara", "livraria", 10, 4, { hairColor: "gray", styles: ["bun"], glasses: "#7a3a5a", top: { R: "#5a7a5a", r: "#3a5a3a", G: "#e8e0d0" }, tall: 1 }),
      clerk("food_burger", "Pedro", "shopping", 5, 18, { hairColor: "dark", top: { R: "#d0302a", r: "#a01e1a", G: "#f2d43a" }, tall: 1 }, "up"),
      clerk("food_pizza", "Enzo", "shopping", 16, 18, { hairColor: "black", top: { R: "#2f8a4a", r: "#1e5a32", G: "#f4f4f4" }, tall: 1 }, "up"),
      clerk("food_sushi", "Yuki", "shopping", 27, 18, { skin: "light", hairColor: "black", styles: ["long"], top: { R: "#1e1e26", r: "#0e0e14", G: "#e04848" }, tall: 1 }, "up"),
      // escola
      mkNPC({ id: "teacher", name: "Profª Martins", staticNPC: true, look: L({ skin: "brown", hairColor: "black", styles: ["bun"], glasses: "#2b1d16", top: { R: "#3a6ad0", r: "#2a4a90", G: "#f4f4f4" }, pants: { B: "#2a2a32" }, shoes: { W: "#6a4428" }, tall: 2 }),
        pers: { gentil: .85, energia: .6, social: .7, rigor: .7, humor: .6 },
        schedule: (h, wd, st) => (schoolDay(wd) && !st.flags.holidayToday && h >= 7 && h < 16) ? at("escola_dentro", 6, 2, "work", "down") : null }),
      mkNPC({ id: "principal", name: "Sr. Oliveira", staticNPC: true, look: L({ hairColor: "gray", styles: ["short"], top: { R: "#4a4a52", r: "#2a2a32", G: "#f4f4f4", logo: "#c0303a" }, pants: { B: "#2a2a32" }, shoes: { W: "#2a2a2a" }, tall: 2 }),
        pers: { gentil: .9, energia: .4, social: .7, rigor: .6, humor: .8 },
        schedule: (h, wd, st) => (schoolDay(wd) && !st.flags.holidayToday && h >= 7 && h < 17) ? at("escola_dentro", 26, 2, "work", "down") : null }),
      mkNPC({ id: "lunchlady", name: "Dona Cida", staticNPC: true, look: L({ skin: "tan", hairColor: "gray", styles: ["long"], top: { R: "#f4f4f4", r: "#c8ccd4", G: "#f4f4f4" }, hat: { overlay: "beanie", C: "#f4f4f4", c: "#c8ccd4" }, tall: 1 }),
        pers: { gentil: .95, energia: .5, social: .8, rigor: .4, humor: .7 },
        schedule: (h, wd, st) => (schoolDay(wd) && !st.flags.holidayToday && h >= 7 && h < 15) ? at("escola_dentro", 4, 11, "work", "down") : null }),
      mkNPC({ id: "coach", name: "Treinador Rocha", staticNPC: true, look: L({ skin: "dark", hairColor: "black", styles: ["bald"], top: { R: "#e8e8e8", r: "#c0c0c0", G: "#e8e8e8", logo: "#d0343a" }, pants: { B: "#2a3a66" }, tall: 2 }),
        pers: { gentil: .7, energia: .95, social: .6, rigor: .8, humor: .5 },
        schedule: (h, wd, st) => (schoolDay(wd) && !st.flags.holidayToday && h >= 7 && h < 16) ? at("escola_dentro", 23, 12, "work", "down") : null }),
      kid("sofia", "Sofia", { skin: "light", hairColor: "blond", styles: ["ponytail"], top: { R: "#f2c43a", r: "#c09a20", G: "#f4f4f4" } }, { gentil: .95, energia: .6, social: .85, rigor: .4, humor: .7 }, [2, 4], [5, 7], [4, 13]),
      kid("davi", "Davi", { skin: "brown", hairColor: "black", glasses: "#2b1d16", top: { R: "#5aa04a", r: "#3c7432", G: "#f4f4f4" } }, { gentil: .8, energia: .3, social: .3, rigor: .6, humor: .5 }, [6, 4], [10, 8], [10, 13]),
      kid("nina", "Nina", { skin: "tan", hairColor: "dark", styles: ["curly"], top: { R: "#9a5ac0", r: "#6a30a0", G: "#f4f4f4" } }, { gentil: .7, energia: .7, social: .7, rigor: .3, humor: .8 }, [8, 4], [4, 10], [5, 15]),
      kid("theo", "Theo", { skin: "dark", hairColor: "black", styles: ["curly"], top: { R: "#2f6ad0", r: "#1e4a90", G: "#f4f4f4", logo: "#f4f4f4" } }, { gentil: .6, energia: .95, social: .8, rigor: .3, humor: .7 }, [2, 6], [20, 9], [11, 15]),
      // vizinhos e chácara
      mkNPC({ id: "okafor", name: "Sra. Okafor", look: L({ skin: "dark", hairColor: "black", styles: ["bun"], top: { R: "#e8a03a", r: "#b07a1a", G: "#2f8a4a" }, tall: 2 }),
        pers: { gentil: .9, energia: .5, social: .8, rigor: .5, humor: .7 },
        schedule: () => at("casa_okafor", 3, 4, "tv", "down") }),
      ...[0, 1, 2].map(i => mkNPC({ id: "chicken" + i, name: "Galinha", isDog: true, critter: "chicken", step: 0.35,
        pers: { gentil: .5, energia: .8, social: .2, rigor: 0, humor: .5 }, relKey: "chickens",
        schedule: () => at("chacara", 14 + i * 2, 8 + (i % 2) * 2, "idle") }))
    ];
  };
})(window.EX);
