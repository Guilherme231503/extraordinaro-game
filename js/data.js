/* Extraordinário: dados do jogo (sprites, roupas, mapas, personagens).
   Para trocar nomes, edite EX.NAMES. O nome do protagonista é digitado ao iniciar um novo jogo. */
window.EX = window.EX || {};
(function (EX) {
  "use strict";

  EX.NAMES = {
    mom: "Helena", dad: "Marcos", sis: "Olívia", dog: "Pipoca",
    bully: "Bruno", friend: "Caio", barber: "Tony", clerk: "Rafa",
    sisFriend1: "Mia", sisFriend2: "Júlia"
  };

  /* ---------- Molde do corpo (16 x 22) ----------
     K contorno, H/h cabelo, S/s pele, E olho, R/r roupa de cima, G camiseta de dentro,
     B calça, W sapato. "." transparente. "left" é o espelho de "right". */
  EX.BASE = {
    down: {
      body: [
        ".....KKKKKK.....", "....KHHHHHHK....", "...KHHHHHHHHK...", "..KHHHHHHHHHHK..",
        ".KHHhHHHHHHhHHK.", ".KHHHHHHHHHHHHK.", ".KHhHHhHHhHHhHK.", ".KHSShSSSShSSHK.",
        "..KSESSSSSSESK..", "..KSsSSSSSSsSK..", "..KSSSSssSSSSK..", "...KSSSSSSSSK...",
        "....KKSSSSKK....", "...KRRRGGRRRK...", "..KRRRRGGRRRRK..", "..KRrRRGGRRrRK..",
        "..KSKRRGGRRKSK..", "...KKBBBBBBKK..."
      ],
      legs: {
        idle: ["....KBBKKBBK....", "....KBBKKBBK....", "...KWWWKKWWWK...", "...KKKKKKKKKK..."],
        a:    ["....KBBKKBBK....", "....KBBKKWWK....", "...KWWWKKKKK....", "...KKKKK........"],
        b:    ["....KBBKKBBK....", "....KWWKKBBK....", "....KKKKKWWWK...", "........KKKKK..."]
      }
    },
    up: {
      body: [
        ".....KKKKKK.....", "....KHHHHHHK....", "...KHHHHHHHHK...", "..KHHHHHHHHHHK..",
        ".KHHHHHHHHHHHHK.", ".KHHHhHHHHhHHHK.", ".KHHHhHHHHhHHHK.", ".KHHHHHHHHHHHHK.",
        "..KHhHHHHHHhHK..", "..KHhHHhHHHhHK..", "..KhHhHhhHhHhK..", "...KhSSSSSShK...",
        "....KKSSSSKK....", "...KRRRRRRRRK...", "..KRRrRRRRrRRK..", "..KRRRRRRRRRRK..",
        "..KSKRRRRRRKSK..", "...KKBBBBBBKK..."
      ],
      legs: {
        idle: ["....KBBKKBBK....", "....KBBKKBBK....", "...KWWWKKWWWK...", "...KKKKKKKKKK..."],
        a:    ["....KBBKKBBK....", "....KBBKKWWK....", "...KWWWKKKKK....", "...KKKKK........"],
        b:    ["....KBBKKBBK....", "....KWWKKBBK....", "....KKKKKWWWK...", "........KKKKK..."]
      }
    },
    right: {
      body: [
        ".....KKKKKK.....", "....KHHHHHHK....", "...KHHHHHHHHK...", "..KHHHHHHHHHHK..",
        "..KHHhHHHHHHHHK.", "..KHHHHHHHHHHHK.", "..KHhHHHHhHhHHK.", "..KHHHHHSShSSK..",
        "..KHHhHSSSSESK..", "..KHHHHSSSSsSK..", "...KHHSSSSSSSK..", "...KHSSSSssK....",
        "....KKSSSKK.....", "....KRRRRRGK....", "...KRRRRRRGK....", "...KRrRRRRGK....",
        "...KRRRSKRRK....", "....KBBBBBK....."
      ],
      legs: {
        idle: [".....KBBBK......", ".....KBBBK......", ".....KWWWWK.....", ".....KKKKKK....."],
        a:    ["....KBBKBBK.....", "...KBBK.KBBK....", "..KWWK...KWWWK..", "..KKKK...KKKKK.."],
        b:    [".....KBBBK......", "....KBBKBK......", "....KWWKWWWK....", "....KKKKKKKK...."]
      }
    }
  };

  /* Estilos de cabelo: substituem linhas do molde (índice da linha -> nova linha). */
  EX.HAIR_STYLES = {
    shaggy: { name: "Desgrenhado com franja" },
    short: {
      name: "Curtinho",
      down: { 0: "................", 1: ".....KKKKKK.....", 2: "....KHHHHHHK....", 3: "...KHHHHHHHHK...", 4: "..KHHHHHHHHHHK..", 5: "..KHHhHHHHhHHK..", 6: "..KHHHHHHHHHHK..", 7: "..KSSSSSSSSSSK.." },
      up: { 0: "................", 1: ".....KKKKKK.....", 2: "....KHHHHHHK....", 3: "...KHHHHHHHHK...", 4: "..KHHHHHHHHHHK..", 5: "..KHHhHHHHhHHK..", 6: "..KHHHHHHHHHHK..", 7: "..KHHHHHHHHHHK..", 8: "..KHHhHHHHhHHK..", 9: "..KHHHHHHHHHHK..", 10: "..KSSSSSSSSSSK..", 11: "...KSSSSSSSSK..." },
      right: { 0: "................", 1: ".....KKKKKK.....", 2: "....KHHHHHHK....", 3: "...KHHHHHHHHK...", 4: "..KHHHHHHHHHHK..", 5: "..KHHHHHHHHHHK..", 6: "..KHHHHHHSSSSK..", 7: "..KHHHHSSSSSSK..", 8: "..KHHSSSSSSESK..", 9: "..KHSSSSSSSsSK.." }
    },
    long: {
      name: "Comprido",
      down: { 8: ".KHSESSSSSSESHK.", 9: ".KHSsSSSSSSsSHK.", 10: ".KHSSSSssSSSSHK.", 11: ".KHHSSSSSSSSHHK.", 12: ".KHHKKSSSSKKHHK." },
      up: { 7: ".KHHHHHHHHHHHHK.", 8: ".KHHhHHHHHHhHHK.", 9: ".KHHHHHHHHHHHHK.", 10: ".KHhHHhHHhHHhHK.", 11: ".KHHHHHHHHHHHHK.", 12: ".KhHHhHHhHHhHHK." },
      right: { 10: "..KHHHSSSSSSSK..", 11: "..KHHHSSSSssK...", 12: "..KHHHKSSSKK...." }
    },
    beard: {
      down: { 10: "..KShSSssSShSK..", 11: "...KhhhhhhhhK...", 12: "....KKhhhhKK...." },
      right: { 11: "...KHhhhhhhK....", 12: "....KKhhhKK....." }
    }
  };

  // mais estilos para deixar cada personagem reconhecível de longe
  (function () {
    const H = EX.HAIR_STYLES, sh = H.short;
    const curlyTop = { 0: "....KKKKKKKK....", 1: "...KHHhHHhHHK...", 2: "..KHhHHHHHHhHK..", 3: ".KHHHHhHHhHHHHK.", 4: ".KHhHHHHHHHHhHK.", 5: ".KHHHhHHHHhHHHK.", 6: ".KHHHHHHHHHHHHK." };
    H.curly = {
      name: "Cacheado",
      down: Object.assign({}, curlyTop, { 7: ".KHSSSSSSSSSSHK." }),
      up: Object.assign({}, curlyTop, { 7: ".KHHhHHHHHHhHHK.", 8: "..KHHHHHHHHHHK..", 9: "..KHhHHHHHHhHK..", 10: "..KHHHHHHHHHHK.." }),
      right: Object.assign({}, curlyTop, { 7: ".KHHHHHSSSSSSK..", 8: ".KHHHHSSSSSESK..", 9: ".KHHHHSSSSSsSK..", 10: "..KHHHSSSSSSSK.." })
    };
    H.ponytail = {
      name: "Rabo de cavalo",
      down: Object.assign({}, sh.down),
      up: Object.assign({}, sh.up, { 10: "..KSSSKHHKSSSK..", 11: "...KSSKHHKSSK...", 12: "....KKKHHKKK....", 13: "...KRRKHHKRRK..." }),
      right: Object.assign({}, sh.right, { 5: "KHKHHHHHHHHHHK..", 6: "KHKHHHHHHSSSSK..", 7: ".KKHHHHSSSSSSK.." })
    };
    H.bun = {
      name: "Coque",
      down: Object.assign({}, sh.down, { 0: "......KHHK......", 1: ".....KHHHHK....." }),
      up: Object.assign({}, sh.up, { 0: "......KHHK......", 1: ".....KHHHHK....." }),
      right: Object.assign({}, sh.right, { 0: ".......KHHK.....", 1: ".....KHHHHHK...." })
    };
    H.bald = {
      name: "Careca",
      down: { 0: "................", 1: ".....KKKKKK.....", 2: "....KSSSSSSK....", 3: "...KSSSSSSSSK...", 4: "..KHSSSSSSSSHK..", 5: "..KHSSSSSSSSHK..", 6: "..KHSSSSSSSSHK..", 7: "..KSSSSSSSSSSK.." },
      up: { 0: "................", 1: ".....KKKKKK.....", 2: "....KSSSSSSK....", 3: "...KSSSSSSSSK...", 4: "..KSSSSSSSSSSK..", 5: "..KSSSSSSSSSSK..", 6: "..KSSSSSSSSSSK..", 7: "..KSSSSSSSSSSK..", 8: "..KHHHHHHHHHHK..", 9: "..KHHHHHHHHHHK..", 10: "..KSSSSSSSSSSK..", 11: "...KSSSSSSSSK..." },
      right: { 0: "................", 1: ".....KKKKKK.....", 2: "....KSSSSSSK....", 3: "...KSSSSSSSSK...", 4: "..KSSSSSSSSSSK..", 5: "..KHSSSSSSSSSK..", 6: "..KHHSSSSSSSSK..", 7: "..KHHSSSSSSSSK..", 8: "..KHHSSSSSSESK..", 9: "..KHSSSSSSSsSK.." }
    };
    EX.GLASSES = { down: { 8: "...G.GGGGGG.G..." }, right: { 7: "..........GGG...", 8: "..........G.G..." } };
  })();

  EX.HAIR_COLORS = [
    { id: "auburn", name: "Castanho-dourado", H: "#a86f3c", h: "#7a4824" },
    { id: "dark", name: "Castanho escuro", H: "#5a3a24", h: "#3a2414" },
    { id: "black", name: "Preto", H: "#2e2a2a", h: "#151212" },
    { id: "red", name: "Ruivo", H: "#c4562a", h: "#8e3518" },
    { id: "blond", name: "Loiro", H: "#e0b955", h: "#b08a30" },
    { id: "gray", name: "Grisalho", H: "#b8b8b8", h: "#8a8a8a" },
    { id: "blue", name: "Azul", H: "#3f6fc4", h: "#2a4a8a" }
  ];

  EX.SKINS = {
    light: { S: "#f2c9b0", s: "#d99d8a" },
    tan: { S: "#d9a27a", s: "#b47d58" },
    brown: { S: "#a8704a", s: "#86532f" },
    dark: { S: "#6e4a32", s: "#52341f" }
  };

  /* Sobreposições de chapéu e fantasia, desenhadas por cima da cabeça. */
  const capDown = { 0: ".....KKKKKK.....", 1: "....KCCCCCCK....", 2: "...KCCCCCCCCK...", 3: "..KCCCCCCCCCCK..", 4: ".KCCCCCCCCCCCCK." };
  const beanieDown = { 0: ".......KK.......", 1: "....KKCCCCKK....", 2: "...KCCCCCCCCK...", 3: "..KCCCCCCCCCCK..", 4: ".KCCCCCCCCCCCCK." };
  const bucket = { 1: "....KKKKKKKK....", 2: "...KCCCCCCCCK...", 3: "...KCCCCCCCCK...", 4: "..KCCCCCCCCCCK..", 5: "KccccccccccccccK" };
  const helmetFront = [
    "....KKKKKKKK....", "...KWWWWWWWWK...", "..KWWWWWWWWWWK..", ".KWWVVVVVVVVWWK.", ".KWVVVVVVVVVVWK.",
    ".KWVvVVVVVVVVWK.", ".KWVVvVVVVVVVWK.", ".KWVVVVVVVVVVWK.", ".KWWVVVVVVVVWWK.", "..KWWWWWWWWWWK..",
    "..KWWWWWWWWWWK..", "...KWWWWWWWWK...", "....KKWWWWKK...."
  ];
  const helmetBack = helmetFront.map(r => r.replace(/[Vv]/g, "W"));
  const helmetSide = [
    "....KKKKKKKK....", "...KWWWWWWWWK...", "..KWWWWWWWWWWK..", ".KWWWWWVVVVVWWK.", ".KWWWWVVVVVVVWK.",
    ".KWWWWVvVVVVVWK.", ".KWWWWVVvVVVVWK.", ".KWWWWVVVVVVVWK.", ".KWWWWWVVVVVWWK.", "..KWWWWWWWWWWK..",
    "..KWWWWWWWWWWK..", "...KWWWWWWWWK...", "....KKWWWWKK...."
  ];
  const hoodTop = [".....KKKKKK.....", "....KXXXXXXK....", "...KXXXXXXXXK...", "..KXXXXXXXXXXK.."];
  const ghostFront = hoodTop.concat([
    ".KXXXMMMMMMXXXK.", ".KXXMMMMMMMMXXK.", ".KXXMKKMMKKMXXK.", ".KXXMKKMMKKMXXK.", "..KXMMMMMMMMXK..",
    "..KXMMMKKMMMXK..", "..KXXMMMMMMXXK..", "...KXXMMMMXXK...", "....KKXXXXKK...."
  ]);
  const ghostBack = hoodTop.concat([
    ".KXXXXXXXXXXXXK.", ".KXXXXXXXXXXXXK.", ".KXXXXXXXXXXXXK.", ".KXXXXXXXXXXXXK.", "..KXXXXXXXXXXK..",
    "..KXXXXXXXXXXK..", "..KXXXXXXXXXXK..", "...KXXXXXXXXK...", "....KKXXXXKK...."
  ]);
  const ghostSide = hoodTop.concat([
    "..KXXXXXXXMMMXK.", "..KXXXXXXMMMMMK.", "..KXXXXXXMKKMMK.", "..KXXXXXXMKKMMK.", "..KXXXXXXMMMMK..",
    "..KXXXXXXMMKMK..", "...KXXXXXMMMMK..", "...KXXXXXXXK....", "....KKXXXKK....."
  ]);
  const dinoFront = [
    ".....KKKKKK.....", "....KCCCCCCK....", "...KCCcCCcCCK...", "..KCCCCCCCCCCK..", ".KCCKWCCCCWKCCK.",
    ".KCCCCCCCCCCCCK.", ".KCWCWCWCWCWCCK.", ".KCSSSSSSSSSSCK.", ".KCSESSSSSSESCK.", ".KCSsSSSSSSsSCK.",
    ".KCSSSSssSSSSCK.", "..KCSSSSSSSSCK..", "...KCKSSSSKCK..."
  ];
  const dinoBack = [
    ".....KKKKKK.....", "....KCCccCCK....", "...KCCCccCCCK...", "..KCCCCccCCCCK..", ".KCCCCCccCCCCCK.",
    ".KCCCCCccCCCCCK.", ".KCCCCCccCCCCCK.", ".KCCCCCccCCCCCK.", "..KCCCCccCCCCK..", "..KCCCCccCCCCK..",
    "..KCCCCccCCCCK..", "...KCCCccCCCK...", "....KKccccKK...."
  ];
  const dinoSide = [
    ".....KKKKKK.....", "....KCCCCCCK....", "...KCCCCCcCCK...", "..KCCCCCCCCCCK..", "..KCCCCCCKWCCCK.",
    "..KCCCCCCCCCCCK.", "..KCCCCCWCWCWK..", "..KCCCCCSSSSSK..", "..KCCCCSSSSESK..", "..KCCCCSSSSsSK..",
    "...KCCSSSSSSSK..", "...KCSSSSssK....", "....KKSSSKK....."
  ];
  const toObj = arr => Object.fromEntries(arr.map((r, i) => [i, r]));

  EX.OVERLAYS = {
    cap: {
      down: Object.assign({}, capDown, { 5: ".KccccccccccccK." }),
      up: Object.assign({}, capDown, { 5: ".KCCCCCCCCCCCCK." }),
      right: Object.assign({}, capDown, { 4: "..KCCCCCCCCCCCK.", 5: "..KCCCCCCccccccK" })
    },
    beanie: {
      down: Object.assign({}, beanieDown, { 5: ".KccccccccccccK." }),
      up: Object.assign({}, beanieDown, { 5: ".KccccccccccccK." }),
      right: Object.assign({}, beanieDown, { 4: "..KCCCCCCCCCCCK.", 5: "..KcccccccccccK." })
    },
    bucket: { down: bucket, up: bucket, right: bucket },
    helmet: { down: toObj(helmetFront), up: toObj(helmetBack), right: toObj(helmetSide), hidesHair: true },
    ghost: { down: toObj(ghostFront), up: toObj(ghostBack), right: toObj(ghostSide), hidesHair: true },
    dino: { down: toObj(dinoFront), up: toObj(dinoBack), right: toObj(dinoSide), hidesHair: true }
  };

  /* ---------- Guarda-roupa ---------- */
  EX.ITEMS = [
    // Partes de cima: R cor principal, r sombra, G camiseta de dentro (ou a mesma cor numa camiseta fechada)
    { id: "hoodie_red", slot: "top", name: "Moletom vermelho", price: 0, R: "#b3283a", r: "#7d1a29", G: "#6b8a32" },
    { id: "tee_saga", slot: "top", name: "Camiseta Saga Estelar", price: 12, R: "#1e1e26", r: "#0e0e14", G: "#1e1e26", logo: "#f2d43a" },
    { id: "plaid_blue", slot: "top", name: "Camisa xadrez azul", price: 14, R: "#4f78b8", r: "#2f4f86", G: "#4f78b8", pattern: "plaid" },
    { id: "tee_navy", slot: "top", name: "Camiseta azul-marinho", price: 8, R: "#2b3a66", r: "#1c2747", G: "#2b3a66" },
    { id: "tee_stripes", slot: "top", name: "Camiseta listrada", price: 9, R: "#f0f0f0", r: "#d04a3a", G: "#f0f0f0", pattern: "stripes" },
    { id: "track_green", slot: "top", name: "Agasalho esportivo", price: 16, R: "#2f7a4a", r: "#1e5232", G: "#f0f0f0" },
    { id: "puffer_yellow", slot: "top", name: "Jaqueta de inverno", price: 22, R: "#e8b422", r: "#b08414", G: "#e8b422" },
    { id: "hoodie_gray", slot: "top", name: "Moletom cinza", price: 15, R: "#8c929e", r: "#5e636e", G: "#2b3a66" },
    { id: "tee_rocket", slot: "top", name: "Camiseta Foguete", price: 10, R: "#f0f0f0", r: "#c8ccd4", G: "#f0f0f0", logo: "#e04848" },
    // Calças
    { id: "jeans", slot: "pants", name: "Calça jeans", price: 0, B: "#3d5488" },
    { id: "khaki", slot: "pants", name: "Calça cáqui", price: 12, B: "#b89a64" },
    { id: "sweatpants", slot: "pants", name: "Calça de moletom", price: 10, B: "#7a808c" },
    { id: "black_pants", slot: "pants", name: "Calça preta", price: 12, B: "#2a2a32" },
    { id: "red_pants", slot: "pants", name: "Calça vermelha", price: 13, B: "#a83232" },
    // Sapatos
    { id: "sneaker_white", slot: "shoes", name: "Tênis branco", price: 0, W: "#f4f4f4" },
    { id: "sneaker_red", slot: "shoes", name: "Tênis vermelho", price: 15, W: "#d0343a" },
    { id: "boots", slot: "shoes", name: "Botas marrons", price: 18, W: "#6a4428" },
    { id: "sneaker_black", slot: "shoes", name: "Tênis preto", price: 14, W: "#2a2a2a" },
    // Chapéus
    { id: "cap_red", slot: "hat", name: "Boné vermelho", price: 8, overlay: "cap", C: "#c0303a", c: "#8a1e26" },
    { id: "cap_blue", slot: "hat", name: "Boné azul", price: 8, overlay: "cap", C: "#2f5fb3", c: "#1e3f7a" },
    { id: "beanie_blue", slot: "hat", name: "Gorro de lã", price: 9, overlay: "beanie", C: "#3a6ad0", c: "#f0f0f0" },
    { id: "bucket_khaki", slot: "hat", name: "Chapéu-balde", price: 11, overlay: "bucket", C: "#c8b07a", c: "#a08850" },
    // Fantasias (substituem a roupa inteira)
    { id: "astronaut", slot: "costume", name: "Fantasia de astronauta", price: 0, overlay: "helmet",
      pal: { W: "#eef0f4", V: "#2a3a5c", v: "#8fb3e0" },
      top: { R: "#e8eaf0", r: "#b4b9c6", G: "#e8eaf0", logo: "#2f5fb3" }, pants: { B: "#e8eaf0" }, shoes: { W: "#9aa0ad" } },
    { id: "ghost", slot: "costume", name: "Fantasia de fantasma mascarado", price: 25, overlay: "ghost",
      pal: { X: "#1c1c24", M: "#f2f2ee" },
      top: { R: "#1e1e26", r: "#0f0f14", G: "#1e1e26" }, pants: { B: "#1e1e26" }, shoes: { W: "#1e1e26" } },
    { id: "dino", slot: "costume", name: "Fantasia de dinossauro", price: 20, overlay: "dino",
      pal: { C: "#5aa04a", c: "#3c7432", W: "#ffffff" },
      top: { R: "#5aa04a", r: "#3c7432", G: "#e8e09a" }, pants: { B: "#5aa04a" }, shoes: { W: "#3c7432" } }
  ];
  EX.ITEM = Object.fromEntries(EX.ITEMS.map(i => [i.id, i]));

  EX.FOOD = [
    { id: "chips", name: "Salgadinho", price: 2, hunger: 20, mood: 2 },
    { id: "juice", name: "Suco de caixinha", price: 1, hunger: 8, mood: 4 },
    { id: "choco", name: "Barra de chocolate", price: 2, hunger: 12, mood: 8 },
    { id: "sandwich", name: "Sanduíche da casa", price: 4, hunger: 40, mood: 3 }
  ];

  /* Cachorro (16 x 12), visto de lado olhando para a direita. */
  EX.DOG = {
    pal: { D: "#e2c690", d: "#c2a068", E: "#2b1d16", N: "#2b1d16", K: "#5a4030" },
    frames: [
      ["................", "..........KK.K..", ".........KDDKDK.", "..K......KDDDDDK", ".KDK.....KDDEDNK", "..KDKKKKKKDDDDK.",
       "...KDDDDDDDDDK..", "...KDDDDDDDDK...", "...KDdDDDDdDK...", "...KDK.KK.KDK...", "...KK......KK...", "................"],
      ["................", "..........KK.K..", ".........KDDKDK.", ".K.......KDDDDDK", "..KDK....KDDEDNK", "..KDKKKKKKDDDDK.",
       "...KDDDDDDDDDK..", "...KDDDDDDDDK...", "...KDdDDDDdDK...", "....KDK..KDK....", "....KK....KK....", "................"]
    ]
  };

  /* ---------- Mapas ----------
     Cada letra é um tipo de bloco (veja art.js). Portas e escadas são "warps". */
  function buildStreet() {
    const W = 44, H = 20, g = [];
    for (let y = 0; y < H; y++) g.push(new Array(W).fill("g"));
    const set = (x, y, c) => { if (x >= 0 && y >= 0 && x < W && y < H) g[y][x] = c; };
    for (let x = 0; x < W; x++) {
      set(x, 0, "%");
      if (x < 30) {
        const house = Math.floor(x / 6), lx = x % 6;
        set(x, 1, lx === 1 || lx === 3 ? "I" : "H");
        set(x, 2, lx === 1 || lx === 3 ? "I" : "H");
        set(x, 3, lx === 1 ? (house === 1 ? "J" : "0") : lx === 3 ? "I" : "H");
        set(x, 4, lx === 1 ? "k" : (lx === 3 || lx === 4) ? "*" : "f");
      } else if (x < 36) {
        set(x, 1, "A");
        set(x, 2, x === 30 || x === 35 ? "A" : "o");
        set(x, 3, x === 32 ? "a" : x === 30 ? "|" : x === 35 ? "A" : "o");
        set(x, 4, "_");
      } else {
        set(x, 1, "S");
        set(x, 2, x === 36 || x === 43 ? "H" : "o");
        set(x, 3, x === 39 ? "s" : (x === 36 || x === 43) ? "H" : "o");
        set(x, 4, "_");
      }
      set(x, 5, "_");
      set(x, 6, "_");
      set(x, 7, "="); set(x, 8, "-"); set(x, 9, "=");
      set(x, 10, "_");
      set(x, 11, "f");
    }
    [3, 15, 27, 39].forEach(x => { set(x, 6, "l"); set(x, 10, "l"); });
    [7, 19, 33].forEach(x => set(x, 6, "t"));
    set(10, 6, "x"); set(21, 6, "y");
    for (let y = 7; y <= 9; y++) { set(22, y, "Z"); set(23, y, "Z"); }
    // parque
    [10, 26].forEach(x => set(x, 11, "_"));
    for (let y = 12; y < H; y++) for (let x = 0; x < W; x++) {
      if (x === 0 || x === W - 1 || y === H - 1) set(x, y, "t");
    }
    for (let x = 1; x < W - 1; x++) set(x, 14, "&");
    for (let y = 12; y < H - 1; y++) { set(10, y, "&"); set(26, y, "&"); }
    for (let y = 16; y <= 17; y++) for (let x = 30; x <= 36; x++) set(x, y, "@");
    [[14, 13], [20, 13], [38, 13], [30, 15], [34, 15]].forEach(([x, y]) => set(x, y, "q"));
    [[3, 12], [5, 17], [7, 16], [16, 17], [18, 16], [22, 12], [40, 17], [41, 12], [29, 12]].forEach(([x, y]) => set(x, y, "t"));
    [[2, 16], [3, 17], [13, 16], [14, 17], [21, 17], [23, 16], [38, 16], [39, 15], [6, 12], [33, 12]].forEach(([x, y]) => set(x, y, "*"));
    return g.map(r => r.join(""));
  }

  EX.MAPS = {
    casa_cima: {
      name: "Casa: andar de cima", interior: true, floor: ".",
      rows: [
        "##################",
        "#Pw7WW#QYLw#wGwB##",
        "#b....#,,,,#n...##",
        "#e~~X.#,,,,#6~~.##",
        "#.~~..#,,,,#.~~.##",
        "###.####.#####.###",
        "#v...............#",
        "##########.#######",
        "#NN......~~~...p##",
        "#55......~~~....##",
        "##################"
      ],
      warps: [{ x: 1, y: 6, to: "casa_terreo", tx: 6, ty: 2, dir: "down", sfx: "stairs" }]
    },
    casa_terreo: {
      name: "Casa: térreo", interior: true, floor: ".",
      rows: [
        "##################",
        "#GwwBB^#wwFKjOKw##",
        "#......#,,,,,,,,##",
        "#.CCC..#,,,,,,,,##",
        "#.....p.,,,TTT,,##",
        "#.rrr...,,hTTTh,##",
        "#.rrr..#,,,,,,,,##",
        "#.pVp..#,,,,,u,,##",
        "#E.....#,,,,,,,,##",
        "#..............p##",
        "#######D##########"
      ],
      warps: [
        { x: 6, y: 1, to: "casa_cima", tx: 2, ty: 6, dir: "right", sfx: "stairs" },
        { x: 7, y: 10, to: "rua", tx: 7, ty: 4, dir: "down", sfx: "door" }
      ]
    },
    rua: {
      name: "Rua do bairro", interior: false, floor: "_",
      rows: buildStreet(),
      warps: [
        { x: 7, y: 3, to: "casa_terreo", tx: 7, ty: 9, dir: "up", sfx: "door" },
        { x: 32, y: 3, to: "barbearia", tx: 5, ty: 5, dir: "up", sfx: "door", shop: true },
        { x: 39, y: 3, to: "loja", tx: 6, ty: 7, dir: "up", sfx: "door", shop: true }
      ]
    },
    barbearia: {
      name: "Barbearia do " + EX.NAMES.barber, interior: true, floor: ",",
      rows: [
        "###########",
        "#MwMwGwwBB#",
        "#U.U......#",
        "#.........#",
        "#..qq..c..#",
        "#.........#",
        "#####D#####"
      ],
      warps: [{ x: 5, y: 6, to: "rua", tx: 32, ty: 4, dir: "down", sfx: "door" }]
    },
    loja: {
      name: "Mercadinho do " + EX.NAMES.clerk, interior: true, floor: ",",
      rows: [
        "############",
        "#zzzwwzzzRR#",
        "#..........#",
        "#.zz..RR...#",
        "#.zz..RR.c.#",
        "#........c.#",
        "#.FF.......#",
        "#.........p#",
        "######D#####"
      ],
      warps: [{ x: 6, y: 8, to: "rua", tx: 39, ty: 4, dir: "down", sfx: "door" }]
    }
  };

  /* Casas vizinhas na rua (porta x -> morador). */
  EX.NEIGHBOR_DOORS = {
    1: "Casa da família Okafor. Tem um capacho escrito \"Bem-vindos\".",
    13: "Casa do Sr. Henderson. Dá pra ouvir um rádio tocando jazz.",
    19: "Casa da Sra. Kowalski. Tem vasos de gerânio na janela.",
    25: "Casa dos Ramírez. Uma bicicleta está presa no corrimão."
  };
})(window.EX);
