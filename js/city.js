/* Extraordinário: cidade maior (Centro e Bairro das Árvores), prédios com interior, moradores, polícia,
   ônibus, trânsito, bicicleta desde o início e a família que vai atrás quando você some. */
(function (EX) {
  "use strict";
  const C = EX.core, N = EX.NAMES, art = EX.art;
  const S0 = () => C.st;
  const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)];
  const byId = id => C.npcs.find(n => n.id === id);
  let seed = 7; const srnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const spick = a => a[Math.floor(srnd() * a.length)];

  /* ---------- Blocos novos ---------- */
  "БДЛГПФМЦЭЯ".split("").forEach(c => C.SOLID.add(c));
  "БЦЯ".split("").forEach(c => art.PROPS.add(c));
  "ДЛГПФМ".split("").forEach(c => C.WALLISH.add(c));
  const SIGNS = { "Д": ["#2a3a7a", "#f2d43a", "badge"], "Л": ["#5a3a7a", "#f4f4f4", "book"], "Г": ["#f4f4f4", "#d0303a", "cross"], "П": ["#e08a3a", "#fff4d0", "bread"], "Ф": ["#f4f4f4", "#2f9a4a", "cross"], "М": ["#e05a9a", "#fff0f8", "candy"] };
  const prevTile = art.extra;
  art.extra = function (ch, r, px, v) {
    if (SIGNS[ch]) {
      const [bg, fg, icon] = SIGNS[ch];
      r(0, 0, 16, 16, "#8a5844"); r(0, 2, 16, 11, bg); r(0, 2, 16, 1, "rgba(255,255,255,.35)"); r(0, 13, 16, 1, "#2e1e16");
      if (icon === "badge") { r(6, 4, 4, 2, fg); r(5, 6, 6, 4, fg); r(6, 10, 4, 1, fg); r(7, 7, 2, 2, bg); }
      if (icon === "book") { r(4, 5, 8, 6, fg); r(7, 5, 2, 6, bg); }
      if (icon === "cross") { r(7, 4, 2, 8, fg); r(4, 7, 8, 2, fg); }
      if (icon === "bread") { r(4, 6, 8, 4, fg); r(5, 5, 6, 1, fg); px([[6, 7], [9, 7]], bg); }
      if (icon === "candy") { r(6, 6, 4, 4, fg); r(4, 7, 2, 2, fg); r(10, 7, 2, 2, fg); }
      return true;
    }
    switch (ch) {
      case "Б": r(7, 2, 2, 14, "#7a8490"); r(3, 0, 10, 7, "#2f6ad0"); r(4, 1, 8, 5, "#f4f4f4"); r(5, 2, 6, 3, "#2f6ad0"); r(6, 3, 1, 1, "#f4f4f4"); r(9, 3, 1, 1, "#f4f4f4"); r(4, 13, 8, 3, "#9aa0aa"); return true;
      case "Ц": r(4, 11, 8, 5, "#9a9a9a"); r(3, 14, 10, 2, "#7a7a7a"); r(6, 2, 4, 9, "#7a9a8a"); r(5, 0, 6, 3, "#7a9a8a"); r(3, 4, 3, 2, "#7a9a8a"); r(10, 4, 3, 2, "#7a9a8a"); return true;
      case "Э": r(2, 0, 12, 16, "#d03a2a"); r(4, 2, 8, 7, "#cfe6f2"); [4, 7, 10].forEach((x, i) => r(x, 3 + i % 2, 2, 4, ["#f2d43a", "#3a7ad0", "#5aa04a"][i])); r(4, 11, 8, 2, "#2a2a30"); r(11, 10, 2, 2, "#f2d43a"); return true;
      case "Я": r(7, 8, 2, 8, "#5a4a3a"); r(3, 2, 10, 7, "#2f5fb3"); r(3, 2, 10, 2, "#4a7ad0"); r(12, 3, 1, 4, "#e04848"); return true;
      case "Щ": r(0, 0, 16, 16, "#4a4d55"); r(7, 2, 2, 8, "#e8e2c0"); return true;
    }
    return prevTile ? prevTile(ch, r, px, v) : false;
  };

  /* ---------- Construtor de bairros em faixas ---------- */
  function houseInterior(title, back, bx, by) {
    const rs = ["##############", spick(["#GwwBB#wwFKjO#", "#BBwGw#wwFKjO#", "#7wwPB#wwFKjO#", "#GwGwB#wwFKjO#"]), "#.....#,,,,,,#", "#.CCC.#,,TT,,#", "#......,,TT,,#", "#.rrr.#,,,,,,#", "#.pVp.#,,,,p,#", "#............#", "######D#######"];
    return { name: title, interior: true, floor: ".", rows: rs, warps: [{ x: 6, y: 8, to: back, tx: bx, ty: by, dir: "down", sfx: "door" }] };
  }
  function shopInterior(title, shopId, shelf, back, bx, by) {
    const S = shelf;
    const rs = ["############", "#" + S + S + S + "ww" + S + S + S + "RR#", "#..........#", `#.${S}${S}..${S}${S}...#`, `#.${S}${S}..${S}${S}.c.#`, "#........c.#", `#.${S}${S}.......#`, "#.........p#", "######D#####"];
    return { name: title, interior: true, floor: ",", shopId, rows: rs.map(r => r.replace(/\./g, ",")), warps: [{ x: 6, y: 8, to: back, tx: bx, ty: by, dir: "down", sfx: "door" }] };
  }
  const SPECIAL = {
    police: (back, bx, by) => ({ name: "Delegacia do bairro", interior: true, floor: ",", rows: ["############", "#GwGwwGBBGG#", "#..........#", "#.XX....XX.#", "#..........#", "#.hh....c..#", "#..........#", "#p........p#", "######D#####"].map(r => r.replace(/\./g, ",")), warps: [{ x: 6, y: 8, to: back, tx: bx, ty: by, dir: "down", sfx: "door" }] }),
    library: (back, bx, by) => ({ name: "Biblioteca Municipal", interior: true, floor: ".", rows: ["################", "#BBBBwwBBBBwwBB#", "#..............#", "#.BBBB..BBBB...#", "#..............#", "#.BBBB..BBBB.c.#", "#............c.#", "#..TT....TT....#", "#p............p#", "#######D########"], warps: [{ x: 7, y: 9, to: back, tx: bx, ty: by, dir: "down", sfx: "door" }] }),
    clinic: (back, bx, by) => ({ name: "Clínica Saúde Feliz", interior: true, floor: ",", rows: ["##############", "#GwwGwwwwGwwG#", "#............#", "#.N.N.N......#", "#.5.5.5....c.#", "#..........c.#", "#.hh.hh......#", "#p..........p#", "######D#######"].map(r => r.replace(/\./g, ",")), warps: [{ x: 6, y: 8, to: back, tx: bx, ty: by, dir: "down", sfx: "door" }] })
  };
  const FIRST = ["Sr.", "Sra.", "Dona", "Seu"], LAST = ["Almeida", "Costa", "Nakamura", "O'Brien", "Silva", "Petrov", "Haddad", "Moreau", "Kim", "Santos", "Novak", "Rossi", "Mendes", "Duarte"];
  const residents = [];

  function buildDistrict(id, title, W, strips, vroads, opts) {
    const H = strips.length * 9 + 2, g = Array.from({ length: H }, () => new Array(W).fill("g"));
    const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) g[y][x] = c; };
    const warps = [];
    for (let x = 0; x < W; x++) { set(x, 0, "t"); set(x, H - 1, "t"); }
    const inV = x => vroads.some(v => x >= v && x <= v + 4);
    strips.forEach((lots, si) => {
      const y0 = 1 + si * 9;
      for (let x = 0; x < W; x++) { set(x, y0 + 4, "_"); set(x, y0 + 5, "="); set(x, y0 + 6, "-"); set(x, y0 + 7, "="); set(x, y0 + 8, "_"); }
      let x = 1;
      lots.forEach(lot => {
        while (inV(x) || inV(x + lot.w - 1)) x++;
        if (x + lot.w > W - 1) return;
        buildLot(lot, x, y0);
        x += lot.w;
      });
      for (let xx = 4; xx < W; xx += 9) if (!inV(xx)) set(xx, y0 + 4, "l");
      for (let xx = 8; xx < W; xx += 11) if (!inV(xx) && g[y0 + 8][xx] === "_") set(xx, y0 + 8, "t");
    });
    vroads.forEach(v => {
      for (let y = 1; y < H - 1; y++) {
        const road = g[y][v + 2] === "=" || g[y][v + 2] === "-";
        set(v, y, "_"); set(v + 4, y, "_");
        if (!road) { set(v + 1, y, "="); set(v + 2, y, "Щ"); set(v + 3, y, "="); }
        else { set(v + 1, y, "="); set(v + 2, y, "="); set(v + 3, y, "="); }
      }
    });
    (opts.place || []).forEach(([x, y, c]) => set(x, y, c));
    const def = { name: title, interior: false, floor: "_", rows: g.map(r => r.join("")), warps, edges: opts.edges || {}, traffic: strips.map((_, si) => 1 + si * 9 + 5) };
    EX.MAPS[id] = def;

    function buildLot(lot, x0, y0) {
      const w = lot.w;
      const doorAt = (dx, kind) => {
        const dxAbs = x0 + dx, mid = `${id}_${lot.kind}_${x0}`;
        set(dxAbs, y0 + 3, kind);
        warps.push({ x: dxAbs, y: y0 + 3, to: mid, tx: lot.kind === "library" ? 7 : 6, ty: lot.kind === "library" ? 8 : 7, dir: "up", sfx: "door", shop: lot.shop ? true : undefined });
        return { mid, bx: dxAbs, by: y0 + 4 };
      };
      if (lot.kind === "park") {
        for (let y = y0; y <= y0 + 3; y++) for (let x = x0; x < x0 + w; x++) set(x, y, "g");
        (lot.items || []).forEach(([dx, dy, c]) => set(x0 + dx, y0 + dy, c));
        return;
      }
      for (let x = x0; x < x0 + w; x++) {
        const lx = x - x0;
        set(x, y0, "%");
        if (lot.kind === "house") { set(x, y0 + 1, lx === 1 || lx === 3 ? "I" : "H"); set(x, y0 + 2, lx === 1 || lx === 3 ? "I" : "H"); set(x, y0 + 3, lx === 3 ? "I" : "H"); }
        else { set(x, y0 + 1, lot.sign); set(x, y0 + 2, lx === 0 || lx === w - 1 ? "H" : "o"); set(x, y0 + 3, lx === 0 || lx === w - 1 ? "H" : "o"); }
      }
      if (lot.kind === "house") {
        const d = doorAt(1, "0");
        const name = spick(FIRST) + " " + spick(LAST);
        EX.MAPS[d.mid] = houseInterior("Casa de " + name, id, d.bx, d.by);
        residents.push({ id: "res_" + d.mid, name, map: d.mid });
        warps[warps.length - 1].resident = "res_" + d.mid;
      } else if (SPECIAL[lot.kind]) {
        const d = doorAt(2, "s"); EX.MAPS[d.mid] = SPECIAL[lot.kind](id, d.bx, d.by); EX.MAPS[d.mid].special = lot.kind;
      } else {
        const d = doorAt(2, "s"); EX.MAPS[d.mid] = shopInterior(EX.SHOPS[lot.shop].title, lot.shop, lot.shelf || "z", id, d.bx, d.by);
      }
    }
    return def;
  }

  /* ---------- Lojas novas ---------- */
  const inst = (id, name, price, apply, msg) => ({ kind: "instant", id, name, price, apply, msg });
  Object.assign(EX.SHOPS, {
    padaria: { title: "Padaria Pão Quente", clerk: "Seu Manoel", hello: "Saiu fornada agora! Pão quentinho!", stock: () => [{ kind: "food", id: "bread", name: "Pão de queijo", price: 2, hunger: 20, mood: 6, food: "pancake" }, { kind: "food", id: "cake", name: "Fatia de bolo de cenoura", price: 3, hunger: 25, mood: 10, food: "pancake" }, { kind: "food", id: "sonho", name: "Sonho de creme", price: 3, hunger: 20, mood: 12, food: "pancake" }] },
    farmacia: { title: "Farmácia Bem-Estar", clerk: "Dra. Lúcia", hello: "Olá! Precisa de alguma coisa?", stock: () => [inst("vitamin", "Vitamina C efervescente", 3, s => { s.stats.energy = Math.min(100, s.stats.energy + 20); }, "Você se sente mais disposto!"), inst("soap", "Sabonete cheiroso", 2, s => { s.stats.hygiene = Math.min(100, s.stats.hygiene + 25); }, "Cheirinho de lavanda."), inst("bandaid", "Curativos de astronauta", 2, s => { s.stats.mood = Math.min(100, s.stats.mood + 8); }, "Os curativos têm foguetinhos!")] },
    doces: { title: "Doceria Nuvem de Açúcar", clerk: "Bel", hello: "Bem-vindo à loja mais doce da cidade!", stock: () => [{ kind: "food", id: "candy", name: "Pirulito gigante", price: 2, hunger: 5, mood: 12, food: "icecream" }, { kind: "food", id: "brigadeiro", name: "Brigadeiro", price: 1, hunger: 6, mood: 10, food: "icecream" }, { kind: "food", id: "cupcake", name: "Cupcake de foguete", price: 3, hunger: 15, mood: 14, food: "icecream" }] }
  });

  /* ---------- Centro e Bairro das Árvores ---------- */
  const HOUSE = { kind: "house", w: 6 };
  buildDistrict("centro", "Centro da cidade", 64, [
    [{ kind: "police", w: 7, sign: "Д" }, { kind: "shop", w: 7, sign: "П", shop: "padaria", shelf: "F" }, HOUSE, HOUSE, { kind: "shop", w: 7, sign: "Ф", shop: "farmacia" }, { kind: "library", w: 8, sign: "Л" }, HOUSE],
    [{ kind: "park", w: 12, items: [[2, 1, "t"], [5, 1, "Ц"], [8, 2, "q"], [10, 0, "t"], [3, 3, "*"], [6, 3, "Я"], [9, 3, "*"]] }, HOUSE, { kind: "clinic", w: 7, sign: "Г" }, HOUSE, { kind: "shop", w: 7, sign: "М", shop: "doces" }, HOUSE],
    [HOUSE, HOUSE, { kind: "park", w: 12, items: [[1, 1, "3"], [3, 1, "4"], [5, 1, "3"], [8, 0, "t"], [10, 2, "q"], [7, 3, "*"], [2, 3, "Э"]] }, HOUSE, HOUSE, HOUSE]
  ], [26, 46], { edges: { left: { to: "avenida", tx: 48, dy: -1 } }, place: [[6, 14, "Б"]] });
  buildDistrict("bairro", "Bairro das Árvores", 56, [
    [HOUSE, HOUSE, HOUSE, { kind: "park", w: 10, items: [[2, 0, "t"], [5, 1, "t"], [8, 2, "q"], [3, 3, "*"]] }, HOUSE, HOUSE],
    [{ kind: "park", w: 16, items: [[2, 0, "t"], [4, 1, "@"], [5, 1, "@"], [6, 1, "@"], [4, 2, "@"], [5, 2, "@"], [6, 2, "@"], [9, 1, "3"], [11, 1, "4"], [13, 2, "q"], [14, 0, "t"]] }, HOUSE, HOUSE, HOUSE, HOUSE],
    [HOUSE, HOUSE, { kind: "park", w: 10, items: [[1, 1, "Ц"], [4, 0, "t"], [6, 2, "Э"], [8, 1, "t"]] }, HOUSE, HOUSE, HOUSE]
  ], [22], { edges: { right: { to: "rua", tx: 0, dy: 1 } }, place: [[30, 14, "Б"]] });
  // ligações: a ponta oeste da rua vai para o bairro e a ponta leste da avenida vai para o centro
  EX.MAPS.rua.edges = Object.assign({}, EX.MAPS.rua.edges, { left: { to: "bairro", tx: 55, dy: -1 } });
  EX.MAPS.avenida.edges = Object.assign({}, EX.MAPS.avenida.edges, { right: { to: "centro", tx: 0, dy: 1 } });
  // pontos de ônibus
  const STOPS = [
    { name: "Rua de casa", map: "rua", x: 11, y: 6 },
    { name: "Avenida Central", map: "avenida", x: 20, y: 5 },
    { name: "Centro da cidade", map: "centro", x: 6, y: 14 },
    { name: "Bairro das Árvores", map: "bairro", x: 30, y: 14 },
    { name: "Escola Estrela do Norte", map: "escola", x: 8, y: 12 }
  ];
  EX.STOPS = STOPS;
  STOPS.forEach(st => { if (st.map !== "centro" && st.map !== "bairro") { const r = EX.MAPS[st.map].rows; r[st.y] = r[st.y].slice(0, st.x) + "Б" + r[st.y].slice(st.x + 1); } });
  EX.MAPS.rua.traffic = [7, 9]; EX.MAPS.avenida.traffic = [6, 8]; EX.MAPS.escola.traffic = [14];

  /* ---------- Moradores, policiais e balconistas ---------- */
  const prevNPC = EX.EXTRA_NPCS;
  EX.EXTRA_NPCS = function (h) {
    const list = prevNPC ? prevNPC(h) : [];
    const skins = ["light", "tan", "brown", "dark"], hairs = ["dark", "black", "blond", "red", "gray", "auburn"], styles = ["short", "long", "curly", "bun", "bald", "ponytail"], tops = ["#5a7ab0", "#a05a5a", "#5a9a6a", "#c0a050", "#7a5aa0", "#4a8a9a", "#b06a3a"];
    residents.forEach((r, i) => {
      list.push(h.mkNPC({ id: r.id, name: r.name, resident: true,
        look: h.L({ skin: skins[i % 4], hairColor: hairs[i % 6], styles: [styles[i % 6]].concat(i % 5 === 0 ? ["beard"] : []), glasses: i % 4 === 1 ? "#2b1d16" : undefined, top: { R: tops[i % 7], r: tops[(i + 3) % 7], G: "#f4f4f4" }, tall: 1 + (i % 2) }),
        pers: { gentil: .3 + (i % 7) * .1, energia: .4, social: .4 + (i % 5) * .1, rigor: .5, humor: .3 + (i % 4) * .17 },
        schedule: () => h.at(r.map, i % 2 ? 3 : 11, 4, "home", "down") }));
    });
    const cop = (id, name, map, x, y, skin, hair) => h.mkNPC({ id, name, cop: true,
      look: h.L({ skin, hairColor: hair, styles: ["short"], top: { R: "#2a3a6a", r: "#1a2648", G: "#2a3a6a", logo: "#f2d43a" }, pants: { B: "#1e2a4a" }, shoes: { W: "#1e1e24" }, hat: { overlay: "cap", C: "#1e2a4a", c: "#f2d43a" }, tall: 2 }),
      pers: { gentil: .8, energia: .6, social: .7, rigor: .8, humor: .5 },
      schedule: hr => (hr >= 8 && hr < 20) ? h.at(map, x, y, "patrol", "down") : null });
    list.push(cop("cop_dias", "Policial Dias", "centro", 30, 14, "brown", "black"));
    list.push(cop("cop_nunes", "Policial Nunes", "avenida", 26, 9, "light", "blond"));
    list.push(h.mkNPC({ id: "cop_silva", name: "Delegada Silva", staticNPC: true, cop: true,
      look: h.L({ skin: "dark", hairColor: "black", styles: ["bun"], top: { R: "#2a3a6a", r: "#1a2648", G: "#2a3a6a", logo: "#f2d43a" }, pants: { B: "#1e2a4a" }, tall: 2 }),
      pers: { gentil: .85, energia: .5, social: .7, rigor: .8, humor: .6 }, schedule: () => h.at("centro_police_1", 9, 4, "work", "left") }));
    const keyOf = kind => Object.keys(EX.MAPS).find(k => k.startsWith("centro_" + kind));
    const staff = (id, name, kind, x, y, look, face) => { const map = keyOf(kind); if (map) list.push(h.mkNPC({ id, name, staticNPC: true, shopKey: EX.MAPS[map].shopId, look: h.L(look), pers: { gentil: .8, energia: .5, social: .7, rigor: .5, humor: .6 }, schedule: () => h.at(map, x, y, "work", face || "left") })); };
    staff("clerk_padaria", "Seu Manoel", "shop_8", 10, 4, { hairColor: "gray", styles: ["bald", "beard"], top: { R: "#f4f4f4", r: "#c8ccd4", G: "#f4f4f4" }, tall: 2 });
    Object.keys(EX.MAPS).filter(k => EX.MAPS[k].shopId && (k.startsWith("centro_") || k.startsWith("bairro_"))).forEach((k, i) => {
      const sid = EX.MAPS[k].shopId;
      if (list.some(n => n.shopKey === sid)) return;
      list.push(h.mkNPC({ id: "clerk_" + sid, name: EX.SHOPS[sid].clerk, staticNPC: true, shopKey: sid, look: h.L({ skin: skins[(i + 1) % 4], hairColor: hairs[(i + 2) % 6], styles: [styles[(i + 1) % 6]], top: { R: tops[(i + 2) % 7], r: tops[(i + 5) % 7], G: "#f4f4f4" }, tall: 1 }), pers: { gentil: .8, energia: .5, social: .7, rigor: .5, humor: .6 }, schedule: () => h.at(k, 10, 4, "work", "left") }));
    });
    const lib = keyOf("library"), cli = keyOf("clinic");
    if (lib) list.push(h.mkNPC({ id: "librarian", name: "Bibliotecária Iara", staticNPC: true, look: h.L({ skin: "tan", hairColor: "black", styles: ["bun"], glasses: "#7a3a5a", top: { R: "#5a3a7a", r: "#3a2a5a", G: "#f4f4f4" }, tall: 2 }), pers: { gentil: .9, energia: .4, social: .6, rigor: .7, humor: .6 }, schedule: () => h.at(lib, 14, 5, "work", "left") }));
    if (cli) list.push(h.mkNPC({ id: "nurse", name: "Enfermeiro Paulo", staticNPC: true, look: h.L({ skin: "brown", hairColor: "black", styles: ["short"], top: { R: "#f4f4f4", r: "#c8ccd4", G: "#f4f4f4", logo: "#d0303a" }, pants: { B: "#f4f4f4" }, tall: 2 }), pers: { gentil: .95, energia: .5, social: .7, rigor: .6, humor: .7 }, schedule: () => h.at(cli, 12, 4, "work", "left") }));
    return list;
  };
  // o primeiro posto da delegacia tem id previsível
  (function fixPoliceId() { const k = Object.keys(EX.MAPS).find(k2 => k2.startsWith("centro_police")); if (k && k !== "centro_police_1") { EX.MAPS.centro_police_1 = EX.MAPS[k]; EX.MAPS.centro.warps.forEach(w => { if (w.to === k) w.to = "centro_police_1"; }); } })();

  /* ---------- Conversas ---------- */
  const RES_LINES = {
    kind: ["Entre, entre! Quer um copo de suco?", "Que bom receber visita! Sente-se.", "Você é o filho da Helena, não é? Ela desenha tão bem!"],
    grumpy: ["Hm. Pois não?", "Se veio vender alguma coisa, não quero.", "...Tá bom, pode entrar. Mas limpa o pé."],
    funny: ["Sabia que eu já fui campeão de soletrar? Ca-cam-pe-ão.", "Cuidado com o gato, ele se acha o dono da casa.", "Quer ouvir uma piada? Não? Melhor ainda."]
  };
  C.hooks.setup.push(() => {
    const s = S0();
    if (!s.flags.bikeStart) { s.flags.bikeStart = true; if (!s.gadgets.includes("bike")) s.gadgets.push("bike"); }
    C.npcs.forEach(n => {
      if (n.resident) C.TALK[n.id] = async r => {
        const kindness = r.pers.gentil, first = !s.flags["met_" + r.id];
        s.flags["met_" + r.id] = true;
        if (first && kindness < .5) {
          const c = await C.choose(r.name, "(Te olha de cima a baixo.) ...O que aconteceu com o seu rosto?", ["Eu nasci assim.", "Uma longa história. Quer ouvir?", "(Ir embora)"]);
          if (c === 2) { C.addStat("mood", -4); return; }
          C.thought(r, "think"); await C.wait(600);
          C.addRel(r.id, 10); C.addStat("mood", 2);
          return C.say(r.name, c === 0 ? "Ah. Desculpe a grosseria, menino. Entre, se quiser." : "Hm. Tenho tempo. Senta aí, conta.");
        }
        C.addRel(r.id, 2);
        if (first && kindness >= .7) { C.addStat("hunger", 8); C.addStat("mood", 4); }
        return C.say(r.name, pick(kindness >= .7 ? RES_LINES.kind : r.pers.humor > .6 ? RES_LINES.funny : RES_LINES.grumpy));
      };
      if (n.cop) C.TALK[n.id] = async cop => {
        const c = await C.choose(cop.name, pick(["Tudo tranquilo por aqui, garoto?", "Olá! Precisa de ajuda?", "Bom dia, cidadão mirim!"]), ["Tudo certo!", "Alguém está me incomodando", "Pode me dar uma dica de segurança?", "Tchau"]);
        if (c === 1) {
          if (C.bullyState() === "hostile" || C.bullyState() === "new") { s.flags.bullyState = "reported"; C.addStat("mood", 6); C.log("Contou à polícia sobre o " + N.bully); return C.say(cop.name, `Obrigado por contar. Vou conversar com a escola e com os pais do ${N.bully}. Você fez certo.`); }
          return C.say(cop.name, "Se acontecer, procure um adulto: seus pais, a professora ou a gente. Combinado?");
        }
        if (c === 2) return C.say(cop.name, pick(["Atravesse sempre na faixa de pedestres.", "Ande de bicicleta com capacete e nunca na contramão.", "Volte pra casa antes de escurecer e avise seus pais aonde vai.", "Nunca aceite carona de estranhos."]));
        if (c === 0) return C.say(cop.name, "Ótimo! Qualquer coisa, a delegacia fica no Centro.");
      };
    });
    C.TALK.librarian = async lib => {
      const c = await C.choose(lib.name, "Shh... bem-vindo à biblioteca! Quer pegar um livro?", ["Ler sobre astronomia (30 min)", "Ler um gibi (20 min)", "Fazer a lição de casa aqui (30 min)", "Tchau"]);
      if (c === 0) { await C.fade(() => C.passTime(30)); C.addStat("mood", 6); const hb = s.hobbies; if (hb) hb.astro++; C.log("Leu sobre astronomia na biblioteca"); return C.say(null, pick(["Você aprendeu que existem mais estrelas no universo do que grãos de areia na Terra.", "Júpiter tem uma tempestade maior que a Terra, que já dura séculos."])); }
      if (c === 1) { await C.fade(() => C.passTime(20)); C.addStat("mood", 8); return C.say(null, "O Capitão Cometa enfrentou o Barão do Buraco Negro. Que final!"); }
      if (c === 2) { await C.fade(() => C.passTime(30)); s.school.grades.push(0.8 + rnd() * 0.2); C.addStat("mood", 3); C.log("Fez a lição de casa na biblioteca"); return C.say(lib.name, "Muito bem! Estudar aqui dá sorte. É o que dizem."); }
    };
    C.TALK.nurse = async nu => {
      const c = await C.choose(nu.name, "Olá! Está tudo bem com você?", ["Tô cansado", "Só vim dar um oi", "Tchau"]);
      if (c === 0) { await C.fade(() => C.passTime(30)); C.addStat("energy", 30); return C.say(nu.name, "Descanse um pouco na maca. Pronto, novinho em folha!"); }
      if (c === 1) { C.addStat("mood", 4); return C.say(nu.name, "Que gentil! Lembre-se: muita água e boas noites de sono."); }
    };
  });

  /* ---------- Interações novas ---------- */
  Object.assign(C.TILE_LABEL, { "Б": "Ponto de ônibus ($1)", "Ц": "Estátua", "Э": "Máquina de refrigerante ($1)", "Я": "Caixa de correio", "3": "Brincar no balanço", "4": "Descer no escorregador" });
  Object.assign(C.TILE_ACT, {
    "Б": async () => {
      const s = S0(), here = C.st.map;
      const dests = STOPS.filter(d => d.map !== here);
      const c = await C.choose(null, "O ônibus passa a cada poucos minutos. Para onde?", dests.map(d => d.name).concat(["Ficar aqui"]));
      if (c >= dests.length) return;
      if (s.money < 1) return C.say(null, "A passagem custa $1 e você está sem dinheiro.");
      s.money -= 1; C.sfx("coin");
      const d = dests[c];
      await C.playCutscene([{ text: [pick(["Você senta na janela e vê a cidade passar.", "Um senhor no ônibus te oferece uma bala de hortelã.", "O motorista cumprimenta todo mundo pelo nome."])], draw: busScene }]);
      C.changeMap(d.map, d.x + 1, d.y, "down");
      C.passTime(15); s.riding = null;
      C.log("Pegou ônibus para " + d.name);
    },
    "Ц": () => C.say(null, pick(["Estátua de Ada Lovelace, \"a primeira programadora\". Alguém colocou um boné nela.", "Estátua de um astronauta com a placa: \"O céu não é o limite\"."])),
    "Э": async () => { const s = S0(); if (s.money < 1) return C.say(null, "Precisa de $1."); s.money -= 1; C.sfx("coin"); C.addStat("hunger", 5); C.addStat("mood", 6); return C.say(null, "Plunc! Um refri gelado cai na bandejinha."); },
    "Я": () => C.say(null, pick(["Uma caixa de correio azul. Alguém deixou um cartão-postal de Marte. Brincadeira, é de Minas Gerais.", "A caixa de correio está cheia de folhetos de pizzaria."])),
    "3": async () => { await C.playCutscene([{ text: ["Você balança cada vez mais alto. Por um segundo, parece que dá pra tocar as nuvens."], draw: swingScene }]); C.passTime(15); C.addStat("mood", 10); C.log("Brincou no balanço"); },
    "4": async () => { await C.fade(() => C.passTime(10)); C.addStat("mood", 8); return C.say(null, "Uhuuul! Você desceu tão rápido que quase saiu voando no final."); }
  });
  const R2 = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  function busScene(g, t) {
    R2(g, 0, 0, 200, 112, "#bfe0f2");
    for (let i = 0; i < 9; i++) { const x = ((i * 36 - t * 50) % 280 + 280) % 280 - 40; R2(g, x, 26 + (i % 3) * 8, 30, 60, ["#8a5844", "#c06a50", "#7a8490"][i % 3]); R2(g, x + 6, 34 + (i % 3) * 8, 6, 6, "#f2d48a"); R2(g, x + 18, 34 + (i % 3) * 8, 6, 6, "#f2d48a"); }
    R2(g, 0, 84, 200, 28, "#4a4d55");
    const y = 52 + Math.sin(t * 10);
    R2(g, 30, y, 140, 36, "#f2c43a"); R2(g, 30, y + 30, 140, 4, "#c09a20");
    for (let i = 0; i < 6; i++) R2(g, 38 + i * 21, y + 6, 16, 12, "#8ab8d8");
    const kid = art.sprite(C.heroLook(), "right", 0); g.drawImage(kid, 83, y + 4, 16, 14 * 1);
    R2(g, 44, y + 32, 16, 14, "#2a2a30"); R2(g, 136, y + 32, 16, 14, "#2a2a30");
  }
  function swingScene(g, t) {
    R2(g, 0, 0, 200, 112, "#9ccbe8"); R2(g, 0, 90, 200, 22, "#7ab05a");
    for (let i = 0; i < 4; i++) R2(g, ((i * 70 + t * 10) % 260) - 30, 14 + i * 6, 30, 6, "#ffffff");
    R2(g, 40, 10, 6, 82, "#a04a2a"); R2(g, 154, 10, 6, 82, "#a04a2a"); R2(g, 40, 10, 120, 6, "#c05a32");
    const a = Math.sin(t * 2.4) * 0.7, px = 100 + Math.sin(a) * 50, py = 16 + Math.cos(a) * 60;
    g.strokeStyle = "#7a8490"; g.lineWidth = 1; g.beginPath(); g.moveTo(94, 16); g.lineTo(px - 6, py); g.moveTo(106, 16); g.lineTo(px + 6, py); g.stroke();
    R2(g, px - 10, py, 20, 3, "#e8b422");
    const kid = art.sprite(C.heroLook(), "down", 0); g.drawImage(kid, px - 16, py - 38, 32, kid.height * 2);
  }

  /* ---------- Trânsito (só visual) ---------- */
  C.hooks.decor.push((g, m, T) => {
    if (!m.def.traffic || m.def.interior) return;
    const t = performance.now() / 1000, S = C.S, W = m.w * T;
    m.def.traffic.forEach((row, ri) => {
      [0, 1].forEach(lane => {
        const y = (row + (lane ? 2 : 0)) * T, dir = lane ? -1 : 1;
        for (let k = 0; k < 2; k++) {
          const speed = 70 + ri * 9 + k * 13, x0 = ((t * speed * dir + k * W / 2 + ri * 137) % (W + 200) + (W + 200)) % (W + 200) - 100;
          const col = ["#c0303a", "#2f6ad0", "#f2c43a", "#5a9a6a", "#e8e8e8"][(ri + k + lane) % 5];
          g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(x0 + 2 * S, y + 4 * S, 22 * S, 9 * S);
          g.fillStyle = col; g.fillRect(x0, y + 2 * S, 22 * S, 10 * S);
          g.fillStyle = "#8ab8d8"; g.fillRect(x0 + (dir > 0 ? 13 : 3) * S, y + 3 * S, 6 * S, 8 * S);
          g.fillStyle = "#2a2a30"; g.fillRect(x0 + 3 * S, y + S, 4 * S, 2 * S); g.fillRect(x0 + 15 * S, y + S, 4 * S, 2 * S); g.fillRect(x0 + 3 * S, y + 11 * S, 4 * S, 2 * S); g.fillRect(x0 + 15 * S, y + 11 * S, 4 * S, 2 * S);
          g.fillStyle = "#f2e28a"; g.fillRect(dir > 0 ? x0 + 21 * S : x0, y + 3 * S, S, 2 * S); g.fillRect(dir > 0 ? x0 + 21 * S : x0, y + 9 * S, S, 2 * S);
        }
      });
    });
  });

  // portas das casas: só com o morador em casa e em horário de visita
  C.hooks.canWarp.push(wp => {
    if (!wp.resident) return null;
    const h = C.hour();
    if (h < 8 || h >= 21) return "Já é tarde para bater na porta dos outros.";
    return null;
  });

  /* ---------- A família vai atrás de você (e a polícia, se for muito tarde) ---------- */
  const HOME = ["casa_cima", "casa_terreo"];
  const abs = () => S0().time.day * 1440 + S0().time.min;
  C.hooks.enter.push(map => {
    const s = S0();
    if (HOME.includes(map)) { s.awayStart = null; s.flags.calledToday = false; }
    else if (s.awayStart == null) s.awayStart = abs();
    if (!C.getMap(map).def.interior && s.gadgets.includes("bike") && !s.riding && !s.flags["bikeTip" + s.time.day]) { s.flags["bikeTip" + s.time.day] = true; setTimeout(() => C.toast("Aperte B para subir na bicicleta."), 900); }
    return false;
  });
  function excused() {
    const s = S0(), m = s.time.min % 1440;
    if (HOME.includes(s.map)) return true;
    if (s.time.day === 10 && m < 1410) return true;
    if (s.trip === s.time.day) return true;
    if (s.map.startsWith("escola") && s.time.wd >= 1 && s.time.wd <= 5 && m < 960) return true;
    return false;
  }
  let lastM = -1, seeker = null;
  C.hooks.frame.push(() => {
    const s = S0(), m = Math.floor(s.time.min);
    if (seeker) return seekStep();
    if (m === lastM || C.ui.busy) return;
    lastM = m;
    if (excused()) { s.awayStart = null; if (HOME.includes(s.map)) s.flags.calledToday = false; return; }
    if (s.awayStart == null) { s.awayStart = abs(); return; }
    const away = abs() - s.awayStart, h = (s.time.min % 1440) / 60;
    if (away >= 180 && !s.flags.calledToday) {
      s.flags.calledToday = true;
      C.scene(async () => {
        C.sfx("blip");
        const c = await C.choose("Mamãe (no celular)", "Filho, tá tudo bem? Você saiu faz tempo. Volta pra casa antes de escurecer, tá?", ["Tô voltando!", "Só mais um pouquinho, mãe"]);
        if (c === 0) C.addRel("mom", 2); else C.addRel("mom", -1);
      });
      return;
    }
    const outdoor = !C.getMap(s.map).def.interior;
    if ((h >= 23 || h < 5) && outdoor) { startSeek("cop"); return; }
    if ((away >= 360 || h >= 20.5) && !s.flags["searched" + s.time.day]) startSeek("family");
  });
  function startSeek(kind) {
    const s = S0(), P = C.player, m = C.getMap(s.map);
    let n;
    if (kind === "cop") n = byId("cop_nunes");
    else { s.flags["searched" + s.time.day] = true; n = byId("mom"); if (!n || n.act === "sleep") n = byId("dad"); }
    if (!n) return;
    const far = C.freeTiles(m, P.x, P.y, 7, n).filter(t => Math.abs(t.x - P.x) + Math.abs(t.y - P.y) >= 5);
    const t = far[0] || C.freeTiles(m, P.x, P.y, 3, n)[0];
    if (!t) return;
    C.placeNear(n, s.map, t.x, t.y);
    seeker = { n, kind, origSpecial: n.special, repath: 0 };
    n.special = () => true;
    C.thought(n, "!");
    C.toast(kind === "cop" ? "Um policial está vindo até você..." : `${n.name} está te procurando!`);
  }
  function seekStep() {
    const n = seeker.n, P = C.player;
    if (n.map !== C.st.map) { endSeek(); return; }
    if (C.dist(n, P) <= 1 && !n.moving) {
      if (C.ui.busy) return;
      const sk = seeker;
      C.scene(async () => { C.faceTo(n, P); C.faceTo(P, n); await (sk.kind === "cop" ? copTalk(n) : familyTalk(n)); });
      endSeek(true);
      return;
    }
    seeker.repath -= 1 / 60;
    if ((!n.path || !n.path.length) && seeker.repath <= 0) { const t = C.freeAdjacent(P, n); if (t) C.goTo(n, t.x, t.y); seeker.repath = 0.5; }
  }
  function endSeek() { if (!seeker) return; seeker.n.special = seeker.origSpecial; seeker = null; }
  async function familyTalk(n) {
    const s = S0();
    await C.say(n.name, n.id === "mom" ? `${s.hero}! Finalmente! Eu rodei o bairro inteiro atrás de você. Fiquei morrendo de preocupação!` : `Achei você, ${s.hero}! Sua mãe está aflita lá em casa.`);
    const c = await C.choose(s.hero, null, ["Desculpa... perdi a hora.", "Eu tava me divertindo!", "Me deixa em paz!"]);
    if (c === 0) { C.addRel(n.id, 2); await C.say(n.name, "Tudo bem. Da próxima vez, avisa, tá? Vamos pra casa."); }
    else if (c === 1) { C.addRel(n.id, -2); await C.say(n.name, "Que bom que se divertiu. Mas diversão tem horário. Vamos."); }
    else { C.addRel(n.id, -6); C.addStat("mood", -4); await C.say(n.name, "Não fala assim comigo. Pra casa. Agora."); }
    C.log(`${n.name} foi te buscar na rua`);
    await goHome(n, "Vocês voltam pra casa juntos, de mãos dadas. Ninguém fala nada, mas ninguém precisa.");
  }
  async function copTalk(n) {
    const s = S0();
    await C.say(n.name, `Ei, garoto. Já passou das 23h. ${s.hero}, né? Seus pais estão te procurando. Vou te levar pra casa.`);
    await C.choose(s.hero, null, ["Desculpa, policial.", "Eu ia voltar agora!"]);
    ["mom", "dad"].forEach(id => C.addRel(id, -3)); C.addStat("mood", -5);
    C.log("A polícia te levou pra casa de madrugada");
    await goHome(n, "A viatura para na frente de casa. Sua mãe abre a porta de pijama e te abraça forte. Depois, a bronca.");
  }
  async function goHome(n, text) {
    await C.playCutscene([{ text: [text], draw: EX.story.SCENES.car("home") }]);
    C.changeMap("casa_terreo", 7, 9, "up");
    S0().awayStart = null; S0().riding = null;
    C.passTime(15);
  }
})(window.EX);
