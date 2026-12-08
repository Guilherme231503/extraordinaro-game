/* Extraordinário: pixel art gerada em código (personagens com roupas trocáveis e blocos do cenário). */
(function (EX) {
  "use strict";
  const art = EX.art = {};
  const SW = 16;
  const BLANK = "................";

  /* ================= Personagens ================= */
  function applyRows(rows, over) {
    if (!over) return rows;
    return rows.map((r, i) => (over[i] != null ? over[i] : r));
  }
  function applyPattern(rows, kind) {
    if (!kind) return rows;
    return rows.map((row, y) => row.split("").map((ch, x) => {
      if (ch !== "R") return ch;
      if (kind === "plaid") return (x % 3 === 0 || y % 3 === 0) ? "r" : "R";
      if (kind === "stripes") return (y % 2 === 0) ? "r" : "R";
      return ch;
    }).join(""));
  }
  function applyLogo(rows) {
    return rows.map((row, y) => (y === 14 || y === 15) ? row.slice(0, 7) + "YY" + row.slice(9) : row);
  }

  /* look = { skin, hairColor, styles[], top{R,r,G,pattern,logo}, pants{B}, shoes{W}, hat{overlay,C,c}|null, costume|null, tall } */
  const spriteCache = new Map();
  art.sprite = function (look, dir, frame) {
    const key = JSON.stringify(look) + "|" + dir + "|" + frame;
    let c = spriteCache.get(key);
    if (c) return c;
    c = composeSprite(look, dir, frame);
    if (spriteCache.size > 600) spriteCache.clear();
    spriteCache.set(key, c);
    return c;
  };

  function composeSprite(look, dir, frame) {
    const src = dir === "left" ? "right" : dir;
    const base = EX.BASE[src];
    const costume = look.costume || null;
    const top = costume ? costume.top : look.top;
    const pants = costume ? costume.pants : look.pants;
    const shoes = costume ? costume.shoes : look.shoes;

    let body = base.body.slice();
    (look.styles || ["shaggy"]).forEach(st => {
      const o = EX.HAIR_STYLES[st];
      if (o && o[src]) body = applyRows(body, o[src]);
    });
    body = applyPattern(body, top.pattern);
    if (top.logo && src === "down") body = applyLogo(body);

    const bob = frame === 1 || frame === 3;
    let rows = bob ? [BLANK].concat(body.slice(0, -1)) : body.slice();
    rows = rows.concat(base.legs[["idle", "a", "idle", "b"][frame]]);

    const tall = look.tall || 0;
    if (tall) {
      const torso = rows[15], leg = rows[18];
      rows.splice(15, 0, ...new Array(tall).fill(torso));
      rows.splice(18 + tall, 0, ...new Array(tall).fill(leg));
    }

    const hair = EX.HAIR_COLORS.find(h => h.id === look.hairColor) || EX.HAIR_COLORS[0];
    const skin = EX.SKINS[look.skin] || EX.SKINS.light;
    const pal = {
      K: "#2b1d16", E: "#2b1d16", H: hair.H, h: hair.h, S: skin.S, s: skin.s,
      R: top.R, r: top.r, G: top.G, Y: top.logo || top.G, B: pants.B, W: shoes.W
    };

    const H = rows.length;
    const c = document.createElement("canvas");
    c.width = SW; c.height = H;
    const g = c.getContext("2d");
    const put = (x, y, col) => { g.fillStyle = col; g.fillRect(dir === "left" ? SW - 1 - x : x, y, 1, 1); };
    const hairHi = mix(hair.H, "#ffffff", 0.32);
    rows.forEach((row, y) => {
      for (let x = 0; x < SW; x++) {
        const ch = row[x];
        if (!ch || ch === "." || !pal[ch]) continue;
        let col = pal[ch];
        if (ch === "H" && y >= 1 && y <= 4 && (x + y) % 4 === 0 && src !== "up") col = hairHi;
        if (ch === "R" && row[x + 1] === "K" && y > 11) col = pal.r;
        if (ch === "S" && row[x - 1] === "K" && y >= 8 && y <= 11 && src === "down") col = pal.s;
        put(x, y, col);
      }
    });
    if (look.glasses && !costume && EX.GLASSES && EX.GLASSES[src]) {
      const off = bob ? 1 : 0;
      Object.entries(EX.GLASSES[src]).forEach(([i, row]) => { for (let x = 0; x < SW; x++) if (row[x] === "G") put(x, +i + off, look.glasses); });
    }

    // chapéu ou capacete/máscara da fantasia
    let ov = null, ovPal = null;
    if (costume) { ov = EX.OVERLAYS[costume.overlay]; ovPal = costume.pal; }
    else if (look.hat) { ov = EX.OVERLAYS[look.hat.overlay]; ovPal = { C: look.hat.C, c: look.hat.c }; }
    if (ov && ov[src]) {
      const off = bob ? 1 : 0, mp = Object.assign({}, pal, ovPal);
      Object.entries(ov[src]).forEach(([i, row]) => {
        const y = +i + off;
        for (let x = 0; x < SW; x++) { const ch = row[x]; if (ch && ch !== "." && mp[ch]) put(x, y, mp[ch]); }
      });
    }
    shadeSprite(g, SW, H);
    return c;
  }

  // luz de cima e sombra embaixo em cada parte do corpo: dá volume ao pixel art
  function shadeSprite(g, w, h) {
    const img = g.getImageData(0, 0, w, h), d = img.data, out = new Uint8ClampedArray(d);
    const op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
    const dark = i => d[i] < 60 && d[i + 1] < 45 && d[i + 2] < 40;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (!d[i + 3] || dark(i)) continue;
      const up = (y * w - w + x) * 4, dn = (y * w + w + x) * 4;
      let k = 0;
      if (!op(x, y - 1) || dark(up)) k = 0.18;
      else if (!op(x, y + 1) || dark(dn)) k = -0.16;
      else if (!op(x + 1, y) || dark(i + 4)) k = -0.08;
      if (!k) continue;
      for (let c = 0; c < 3; c++) out[i + c] = k > 0 ? d[i + c] + (255 - d[i + c]) * k : d[i + c] * (1 + k);
    }
    img.data.set(out); g.putImageData(img, 0, 0);
  }

  function mix(a, b, k) {
    const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const A = p(a), B = p(b);
    return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join("");
  }
  art.mix = mix;

  const dogCache = {};
  art.dog = function (frame, flip) {
    const k = frame + (flip ? "f" : "");
    if (dogCache[k]) return dogCache[k];
    const rows = EX.DOG.frames[frame], c = document.createElement("canvas");
    c.width = 16; c.height = rows.length;
    const g = c.getContext("2d");
    rows.forEach((row, y) => { for (let x = 0; x < 16; x++) { const ch = row[x]; if (ch !== ".") { g.fillStyle = EX.DOG.pal[ch]; g.fillRect(flip ? 15 - x : x, y, 1, 1); } } });
    return (dogCache[k] = c);
  };

  /* Monta a aparência do protagonista a partir do guarda-roupa. */
  art.heroLook = function (w) {
    const it = id => EX.ITEM[id];
    const look = {
      skin: "light", hairColor: w.hairColor, styles: [w.hairStyle],
      top: pick(it(w.equip.top), ["R", "r", "G", "pattern", "logo"]),
      pants: { B: it(w.equip.pants).B }, shoes: { W: it(w.equip.shoes).W },
      hat: w.equip.hat ? pick(it(w.equip.hat), ["overlay", "C", "c"]) : null,
      costume: w.equip.costume ? pick(it(w.equip.costume), ["overlay", "pal", "top", "pants", "shoes"]) : null
    };
    return look;
  };
  function pick(o, keys) { const r = {}; keys.forEach(k => { if (o[k] !== undefined) r[k] = o[k]; }); return r; }

  /* ================= Blocos do cenário (16 x 16) ================= */
  // Blocos com fundo transparente: o chão do vizinho é desenhado por baixo.
  art.PROPS = new Set("hCVTpEuRUqtlxyfXcbe6n5N|".split(""));
  const tileCache = {};

  art.tile = function (ch, variant) {
    const k = ch + (variant || 0);
    if (tileCache[k]) return tileCache[k];
    const c = document.createElement("canvas");
    c.width = 16; c.height = 16;
    const g = c.getContext("2d");
    const r = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const px = (pts, col) => pts.forEach(([x, y]) => r(x, y, 1, 1, col));
    const v = variant || 0;
    paint(ch, r, px, v);
    return (tileCache[k] = c);
  };

  function wall(r) {
    r(0, 0, 16, 16, "#e6d8bc");
    for (let x = 1; x < 16; x += 4) r(x, 3, 1, 10, "#d9c8a6");
    r(0, 0, 16, 3, "#6b4e3a"); r(0, 3, 16, 1, "#4e3828");
    r(0, 13, 16, 3, "#8a6a4e"); r(0, 13, 16, 1, "#a5835f");
  }
  function bathWall(r) {
    r(0, 0, 16, 16, "#cfe3ec");
    for (let i = 0; i < 16; i += 4) { r(i, 0, 1, 16, "#b6d0dc"); r(0, i, 16, 1, "#b6d0dc"); }
    r(0, 0, 16, 2, "#6b8a9a");
  }
  function brick(r, v) {
    r(0, 0, 16, 16, "#8a5844");
    for (let y = 3; y < 16; y += 4) r(0, y, 16, 1, "#764836");
    for (let y = 0; y < 16; y += 4) { const o = (y / 4 + v) % 2 ? 4 : 0; for (let x = o; x < 16; x += 8) r(x, y, 1, 3, "#764836"); }
  }
  function road(r, v) {
    r(0, 0, 16, 16, "#4a4d55");
    [[3, 4], [11, 9], [6, 13], [13, 2]].forEach(([x, y], i) => { if ((i + v) % 2 === 0) r(x, y, 1, 1, "#5a5e67"); });
  }
  function counterTop(r) {
    r(0, 0, 16, 7, "#d8dde4"); r(0, 7, 16, 1, "#a9b0ba");
    r(0, 8, 16, 8, "#b07a48"); r(7, 8, 1, 8, "#8a5a34"); r(5, 11, 1, 2, "#e8c84a"); r(9, 11, 1, 2, "#e8c84a");
  }
  function bed(r, px, blanket, pillow, head) {
    r(1, 0, 14, 16, "#7a5230");
    if (head) { r(2, 1, 12, 15, blanket); r(3, 1, 10, 4, pillow); r(3, 4, 10, 1, "#c8c8c8"); }
    else { r(2, 0, 12, 13, blanket); r(1, 13, 14, 3, "#5a3a20"); }
    r(2, head ? 6 : 0, 12, 1, "rgba(255,255,255,.18)");
  }

  function paint(ch, r, px, v) {
    switch (ch) {
      /* ---- chão ---- */
      case ".": r(0, 0, 16, 16, "#c99a63"); for (let y = 3; y < 16; y += 4) r(0, y, 16, 1, "#b08450");
        r(v % 2 ? 5 : 11, 0, 1, 3, "#b08450"); r(v % 2 ? 12 : 3, 4, 1, 3, "#b08450"); r(7, 8, 1, 3, "#b08450"); r(v ? 2 : 13, 12, 1, 3, "#b08450"); break;
      case ",": r(0, 0, 16, 16, "#e9edf2"); r(0, 0, 8, 8, "#d7dde6"); r(8, 8, 8, 8, "#d7dde6"); break;
      case "~": r(0, 0, 16, 16, "#8fa6c8"); px([[2, 3], [9, 6], [5, 11], [13, 13], [12, 2]], "#a3b8d6"); break;
      case "r": r(0, 0, 16, 16, "#b5473f"); r(1, 1, 14, 14, "#c9645a"); r(3, 3, 10, 10, "#b5473f"); r(7, 5, 2, 6, "#e8c84a"); r(5, 7, 6, 2, "#e8c84a"); break;
      case "g": r(0, 0, 16, 16, "#7ab05a"); px([[2, 3], [3, 2], [10, 7], [11, 6], [5, 12], [13, 13], [7, v ? 1 : 9]], "#5f9a48"); px([[8, 4], [14, 10], [1, 9]], "#8fc46a"); break;
      case "*": r(0, 0, 16, 16, "#7ab05a"); px([[3, 3], [11, 5], [6, 10], [13, 12], [2, 13]], "#e05a6a"); px([[8, 2], [4, 7], [12, 9], [9, 13]], "#f2d43a"); px([[3, 4], [11, 6], [6, 11]], "#4f8a3f"); break;
      case "_": r(0, 0, 16, 16, "#c9c6c0"); r(0, 0, 16, 1, "#b0ada6"); r(0, 0, 1, 16, "#b0ada6"); px([[5, 6], [11, 11], [v ? 3 : 12, 4]], "#b8b5ae"); break;
      case "&": r(0, 0, 16, 16, "#d8c08a"); px([[3, 4], [10, 2], [12, 11], [5, 13], [8, 8]], "#c4aa74"); break;
      case "k": r(0, 0, 16, 16, "#a89584"); r(0, 4, 16, 1, "#7a6a5a"); r(0, 9, 16, 1, "#7a6a5a"); r(0, 14, 16, 1, "#7a6a5a"); r(0, 0, 1, 16, "#7a6a5a"); r(15, 0, 1, 16, "#7a6a5a"); break;
      case "=": road(r, v); break;
      case "-": road(r, v); r(2, 7, 8, 2, "#e8e2c0"); break;
      case "Z": road(r, v); r(1, 1, 14, 3, "#e8e8e8"); r(1, 7, 14, 3, "#e8e8e8"); r(1, 13, 14, 2, "#e8e8e8"); break;
      case "@": r(0, 0, 16, 16, "#4a8ac8"); r(2, 5, 5, 1, "#7ab0e0"); r(9, 11, 4, 1, "#7ab0e0"); r(v ? 10 : 4, 2, 3, 1, "#7ab0e0"); break;

      /* ---- paredes ---- */
      case "#": wall(r); break;
      case "w": wall(r); r(3, 4, 10, 8, "#f4f4f4"); r(4, 5, 8, 6, "#9ccbe8"); r(4, 5, 8, 2, "#c8e4f4"); r(7, 5, 2, 6, "#f4f4f4");
        r(2, 4, 2, 9, "#c0504d"); r(12, 4, 2, 9, "#c0504d"); break;
      case "G": wall(r); r(3, 4, 10, 8, "#7a5230"); r(4, 5, 8, 6, "#fffdf6"); r(5, 6, 3, 2, "#e05a4a"); r(8, 8, 3, 1, "#3a7ad0");
        r(5, 9, 4, 1, "#5aa04a"); r(10, 6, 1, 1, "#e8b422"); r(9, 6, 1, 1, "#e8b422"); break;
      case "P": wall(r); r(3, 3, 10, 11, "#101018"); r(4, 4, 8, 2, "#f2d43a"); px([[4, 8], [11, 7], [5, 12], [10, 12], [8, 7]], "#ffffff");
        r(7, 8, 2, 3, "#c8ccd4"); r(5, 9, 6, 1, "#c8ccd4"); r(4, 11, 1, 2, "#e04848"); r(11, 10, 1, 3, "#48a0e0"); break;
      case "7": wall(r); r(3, 3, 10, 11, "#1b2a5a"); r(9, 4, 3, 3, "#d06a3a"); px([[4, 5], [6, 4], [11, 10], [4, 11]], "#ffffff");
        r(6, 6, 2, 5, "#f4f4f4"); r(6, 5, 2, 1, "#e04848"); r(5, 9, 1, 2, "#e04848"); r(8, 9, 1, 2, "#e04848"); r(6, 11, 2, 2, "#f2a43a"); break;
      case "M": wall(r); r(4, 3, 8, 10, "#c9a46a"); r(5, 4, 6, 8, "#cfe6f2"); r(6, 5, 1, 4, "#ffffff"); break;
      case "B": r(0, 0, 16, 16, "#7a5230");
        [1, 6, 11].forEach((y, s) => { r(1, y, 14, 4, "#4a2e18"); ["#c0503a", "#3a6ad0", "#e8b422", "#5aa04a", "#9a5ac0", "#e8e0d0"].forEach((col, i) => r(2 + i * 2, y + ((i + s) % 2), 2, 4 - ((i + s) % 2), col)); });
        break;
      case "%": r(0, 0, 16, 16, "#4a3226"); r(0, 9, 16, 3, "#6b4a36"); for (let x = 0; x < 16; x += 4) r(x, 12, 2, 2, "#7a5a44"); r(0, 15, 16, 1, "#2e1e16"); break;
      case "H": brick(r, v); break;
      case "I": brick(r, v); r(2, 0, 12, 1, "#b8a890"); r(3, 1, 10, 14, "#e8e0d0"); r(4, 2, 8, 12, "#5a7a9a"); r(4, 2, 8, 3, "#7a9aba");
        r(7, 2, 2, 12, "#e8e0d0"); r(4, 8, 8, 1, "#e8e0d0"); break;
      case "J": brick(r, v); r(3, 0, 10, 16, "#3e2a20"); r(4, 2, 8, 14, "#2f5a3a"); r(4, 0, 8, 2, "#e8c86a"); r(5, 4, 6, 4, "#3a6a46"); r(5, 10, 6, 4, "#3a6a46"); r(10, 9, 1, 1, "#e8c84a"); break;
      case "0": brick(r, v); r(3, 0, 10, 16, "#3e2a20"); r(4, 2, 8, 14, "#6a3a24"); r(4, 0, 8, 2, "#c8b07a"); r(5, 4, 6, 4, "#7a4a2e"); r(5, 10, 6, 4, "#7a4a2e"); r(10, 9, 1, 1, "#e8c84a"); break;
      case "A": r(0, 0, 16, 16, "#e8e4dc"); r(0, 3, 16, 9, "#2f4f8a"); px([[3, 6], [4, 6], [3, 7], [5, 7], [3, 8], [4, 8], [7, 6], [7, 7], [7, 8], [8, 6], [9, 7], [8, 8], [12, 6], [11, 7], [12, 7], [13, 7], [12, 8]], "#ffffff"); r(0, 12, 16, 1, "#c0303a"); break;
      case "|": r(6, 0, 4, 16, "#f4f4f4"); for (let y = -4; y < 16; y += 4) { r(6, y + 0, 1, 2, "#c0303a"); r(7, y + 1, 1, 2, "#c0303a"); r(8, y + 2, 1, 2, "#2f5fb3"); r(9, y + 3, 1, 2, "#2f5fb3"); }
        r(5, 0, 6, 2, "#c8ccd4"); r(5, 14, 6, 2, "#c8ccd4"); break;
      case "a": r(0, 0, 16, 16, "#e8e4dc"); r(2, 0, 12, 16, "#2f4f8a"); r(3, 1, 10, 15, "#8ab8d8"); r(3, 1, 10, 3, "#a8cce4"); r(11, 8, 1, 3, "#e8e8e8"); break;
      case "S": r(0, 0, 16, 16, "#f4f4f4"); for (let x = 0; x < 16; x += 4) r(x, 0, 2, 13, "#2f8a4a"); for (let x = 0; x < 16; x += 4) r(x, 13, 2, 2, "#2f8a4a"); r(0, 15, 16, 1, "#1e5a32"); break;
      case "s": r(0, 0, 16, 16, "#8a5844"); r(2, 0, 12, 16, "#2f8a4a"); r(3, 1, 10, 15, "#8ab8d8"); r(3, 1, 10, 3, "#a8cce4"); r(11, 8, 1, 3, "#e8e8e8"); break;
      case "o": r(0, 0, 16, 16, "#e8e4dc"); r(1, 1, 14, 13, "#8ab8d8"); r(1, 1, 14, 3, "#a8cce4"); r(3, 9, 3, 5, "#e05a4a"); r(8, 8, 4, 6, "#e8b422"); r(12, 11, 2, 3, "#5aa04a"); r(0, 14, 16, 2, "#b8b0a0"); break;
      case "D": r(0, 0, 16, 16, "#6b4e3a"); r(3, 0, 10, 16, "#7a4a2a"); r(4, 1, 8, 6, "#8a5a34"); r(4, 9, 8, 6, "#8a5a34"); r(10, 8, 1, 1, "#e8c84a"); break;

      /* ---- escadas ---- */
      case "^": r(0, 0, 16, 16, "#9a6e42"); for (let i = 0; i < 5; i++) { r(1, i * 3, 14, 3, ["#7a5434", "#8a6038", "#9a6e42", "#aa7c4c", "#ba8a56"][i]); r(1, i * 3 + 2, 14, 1, "#5a3a22"); }
        r(0, 0, 1, 16, "#4a2e18"); r(15, 0, 1, 16, "#4a2e18"); break;
      case "v": r(0, 0, 16, 16, "#2e2018"); for (let i = 0; i < 5; i++) { r(1, i * 3 + 1, 14, 2, ["#ba8a56", "#9a6e42", "#7a5434", "#5a3e28", "#3e2a1c"][i]); }
        r(0, 0, 1, 16, "#4a2e18"); r(15, 0, 1, 16, "#4a2e18"); break;

      /* ---- móveis ---- */
      case "K": counterTop(r); break;
      case "j": counterTop(r); r(3, 1, 10, 5, "#9aa4b0"); r(4, 2, 8, 3, "#c8d4e0"); r(7, 0, 2, 2, "#7a8490"); break;
      case "O": r(0, 0, 16, 8, "#2a2a30"); r(2, 1, 4, 3, "#55555e"); r(10, 1, 4, 3, "#55555e"); r(3, 2, 2, 1, "#e05a3a");
        r(0, 8, 16, 8, "#d8dde4"); r(3, 10, 10, 4, "#2a2a30"); r(3, 9, 10, 1, "#9aa0aa"); break;
      case "F": r(1, 0, 14, 16, "#f0f2f5"); r(1, 0, 14, 1, "#c9ced6"); r(1, 6, 14, 1, "#c9ced6"); r(12, 2, 1, 3, "#9aa0aa"); r(12, 8, 1, 5, "#9aa0aa");
        r(4, 9, 2, 2, "#e05a4a"); r(5, 2, 4, 3, "#fffdf6"); r(6, 3, 2, 1, "#3a7ad0"); r(1, 0, 1, 16, "#c9ced6"); r(14, 0, 1, 16, "#c9ced6"); break;
      case "T": r(0, 2, 16, 11, "#a8743e"); r(0, 12, 16, 2, "#7a5230"); r(0, 2, 16, 1, "#c08a50"); r(5, 5, 6, 4, "#f4f4f4"); r(6, 6, 4, 2, "#e8c070"); break;
      case "h": r(4, 3, 8, 3, "#6b4628"); r(4, 6, 8, 6, "#8a5a34"); r(4, 12, 1, 3, "#6b4628"); r(11, 12, 1, 3, "#6b4628"); break;
      case "C": r(0, 3, 16, 11, "#4f7a5a"); r(0, 3, 16, 4, "#3e6448"); r(1, 8, 6, 5, "#5f8f6a"); r(9, 8, 6, 5, "#5f8f6a"); r(0, 13, 16, 1, "#2e4a36"); break;
      case "V": r(2, 10, 12, 5, "#5a3a24"); r(1, 1, 14, 9, "#1a1a20"); r(2, 2, 12, 7, "#2f4f7a"); r(3, 3, 4, 2, "#4f7aaa"); r(7, 9, 2, 1, "#1a1a20"); break;
      case "p": r(5, 10, 6, 5, "#c0603a"); r(5, 10, 6, 1, "#a04a2a"); r(3, 4, 10, 6, "#4f9a4a"); r(5, 1, 6, 4, "#5fb05a"); r(2, 6, 2, 3, "#4f9a4a"); r(12, 5, 2, 3, "#4f9a4a"); r(6, 2, 2, 2, "#7ac46a"); break;
      case "E": r(4, 4, 1, 12, "#8a5a34"); r(11, 4, 1, 12, "#8a5a34"); r(7, 8, 2, 8, "#6b4628"); r(3, 1, 10, 9, "#fffdf6"); r(3, 1, 10, 1, "#c8c0b0");
        r(5, 3, 3, 3, "#e8b422"); r(8, 5, 3, 2, "#3a7ad0"); r(4, 7, 7, 1, "#5aa04a"); r(9, 3, 1, 1, "#e05a4a"); break;
      case "u": r(2, 6, 12, 8, "#7a5aa0"); r(3, 5, 10, 1, "#7a5aa0"); r(4, 8, 8, 4, "#9a7ac0"); break;
      case "b": bed(r, px, "#2f4f8a", "#f4f4f4", true); px([[4, 9], [10, 11], [7, 13], [12, 8]], "#f2d43a"); break;
      case "e": bed(r, px, "#2f4f8a", "#f4f4f4", false); px([[4, 3], [10, 6], [6, 9], [12, 2]], "#f2d43a"); break;
      case "n": bed(r, px, "#8a4fa0", "#f4c4d8", true); px([[5, 9], [10, 12]], "#f4c4d8"); break;
      case "6": bed(r, px, "#8a4fa0", "#f4c4d8", false); px([[5, 4], [10, 8]], "#f4c4d8"); break;
      case "N": bed(r, px, "#d8c8a8", "#f4f4f4", true); break;
      case "5": bed(r, px, "#d8c8a8", "#f4f4f4", false); break;
      case "W": r(0, 0, 16, 16, "#8a5a34"); r(1, 1, 14, 14, "#9a6a3e"); r(7, 1, 2, 14, "#6b4628"); r(6, 8, 1, 2, "#e8c84a"); r(9, 8, 1, 2, "#e8c84a"); r(0, 15, 16, 1, "#4a2e18"); break;
      case "X": r(0, 5, 16, 8, "#9a6a3e"); r(0, 12, 16, 1, "#6b4628"); r(1, 13, 1, 3, "#6b4628"); r(14, 13, 1, 3, "#6b4628");
        r(4, 0, 8, 6, "#2a2a30"); r(5, 1, 6, 4, "#4a8ad0"); r(6, 2, 2, 1, "#8ac0f0"); r(4, 7, 8, 2, "#d8dde4"); break;
      case "Q": bathWall(r); r(7, 2, 2, 2, "#9aa0aa"); r(6, 4, 4, 1, "#9aa0aa"); px([[6, 6], [9, 7], [7, 9], [10, 10], [5, 11]], "#7ab0d8"); r(0, 2, 3, 14, "#7ab0d8"); r(1, 2, 1, 14, "#5a90b8"); break;
      case "Y": bathWall(r); r(4, 2, 8, 5, "#cfe6f2"); r(4, 2, 8, 1, "#9aa0aa"); r(3, 8, 10, 4, "#f4f4f4"); r(5, 9, 6, 2, "#cfe6f2"); r(7, 12, 2, 4, "#e8e8e8"); r(7, 7, 2, 1, "#9aa0aa"); break;
      case "L": bathWall(r); r(4, 1, 8, 5, "#f4f4f4"); r(4, 6, 8, 8, "#f4f4f4"); r(5, 7, 6, 5, "#dfe8ee"); r(4, 1, 8, 1, "#c8d0d8"); break;
      case "c": r(0, 3, 16, 12, "#7a5230"); r(0, 3, 16, 4, "#a8743e"); r(4, 0, 7, 5, "#3a3a44"); r(5, 1, 5, 2, "#7ad07a"); break;
      case "R": r(1, 2, 14, 1, "#7a8490"); r(2, 3, 3, 8, "#d04a3a"); r(6, 3, 3, 8, "#3a7ad0"); r(10, 3, 3, 8, "#e8b422"); r(7, 11, 2, 4, "#7a8490"); r(4, 14, 8, 1, "#7a8490"); break;
      case "z": r(0, 0, 16, 16, "#c9ced6"); [1, 6, 11].forEach((y, s) => { r(0, y + 4, 16, 1, "#8a909a"); ["#e05a4a", "#e8b422", "#3a7ad0", "#5aa04a", "#f4f4f4"].forEach((col, i) => r(1 + i * 3, y + (i + s) % 2, 2, 4 - (i + s) % 2, col)); }); break;
      case "U": r(6, 11, 4, 4, "#7a8490"); r(4, 14, 8, 1, "#7a8490"); r(3, 4, 10, 7, "#c0303a"); r(4, 1, 8, 4, "#a02830"); r(2, 6, 1, 4, "#d8dde4"); r(13, 6, 1, 4, "#d8dde4"); break;
      case "q": r(1, 6, 14, 3, "#a8743e"); r(1, 9, 14, 2, "#8a5a34"); r(1, 3, 14, 2, "#a8743e"); r(2, 11, 1, 4, "#4a4a50"); r(13, 11, 1, 4, "#4a4a50"); break;

      /* ---- rua ---- */
      case "f": r(0, 6, 16, 1, "#1e1e22"); r(0, 13, 16, 1, "#1e1e22"); for (let x = 1; x < 16; x += 3) { r(x, 6, 1, 8, "#1e1e22"); r(x, 5, 1, 1, "#3a3a40"); } break;
      case "t": r(3, 14, 10, 2, "rgba(0,0,0,.15)"); r(7, 10, 2, 6, "#6a4428"); r(2, 2, 12, 9, "#3f8a3f"); r(3, 1, 10, 1, "#3f8a3f"); r(1, 4, 14, 5, "#3f8a3f");
        r(4, 2, 4, 3, "#5aa84f"); r(9, 5, 3, 2, "#5aa84f"); r(3, 9, 10, 1, "#2f6a30"); break;
      case "l": r(7, 3, 2, 13, "#2a2a30"); r(5, 0, 6, 3, "#2a2a30"); r(6, 2, 4, 1, "#f2e28a"); r(6, 15, 4, 1, "#2a2a30"); break;
      case "x": r(4, 4, 8, 11, "#5a6a5a"); r(3, 3, 10, 2, "#4a5a4a"); r(6, 6, 1, 7, "#4a5a4a"); r(9, 6, 1, 7, "#4a5a4a"); break;
      case "y": r(6, 6, 4, 9, "#d03a3a"); r(5, 5, 6, 2, "#b02a2a"); r(4, 9, 2, 2, "#b02a2a"); r(10, 9, 2, 2, "#b02a2a"); r(7, 4, 2, 1, "#b02a2a"); break;
      default: if (!(art.extra && art.extra(ch, r, px, v))) r(0, 0, 16, 16, "#ff00ff");
    }
  }
})(window.EX);
