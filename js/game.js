/* Extraordinário: o jogo (mundo, personagens que pensam, escolhas, rotina, roupas, lojas e cutscenes). */
(function (EX) {
  "use strict";
  const art = EX.art, N = EX.NAMES;
  const game = EX.game = {};
  const TS = 16;
  const SOLID = new Set(("#wGP7MBKjFOTCVpEbeNn56WXQYLczRUq%HIftlxy|AoS@" + (EX.EXTRA_SOLID || "")).split(""));
  const WALLISH = new Set(("#wGP7MBWQYLKjOFzR" + (EX.EXTRA_WALLISH || "")).split(""));
  const WATER = new Set(["@", "1"]);
  const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const KEYDIR = { ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right" };
  const WEEK = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  const SAVE_KEY = "extra.save2";
  const $ = id => document.getElementById(id);
  const rnd = Math.random;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const pick = a => a[Math.floor(rnd() * a.length)];
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const esc = v => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const sfx = n => { if (EX.sfx && EX.sfx[n]) EX.sfx[n](); };
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  let S = 3, st = null, npcs = [], player = null, shake = 0;
  const maps = {}, held = [];
  const ui = { busy: 0, dialog: null, panel: null, cut: null };
  const hooks = { enter: [], hour: [], sleep: [], beforeSleep: [], frame: [], setup: [], sky: [], key: [], pause: [], canWarp: [], decor: [], interact: [], label: [], passTime: [], block: [], top: [], step: [], minimap: [] };

  /* ================= Estado inicial ================= */
  function newState(name) {
    return {
      v: 2, hero: name, map: "casa_cima",
      p: { x: 2, y: 2, dir: "down" },
      time: { day: 1, wd: 6, min: 7 * 60 },
      stats: { hunger: 65, hygiene: 50, energy: 95, mood: 62 },
      money: 5, choresWeek: 0, allowanceMult: 1, tasks: {}, log: [], snacks: 0,
      wardrobe: {
        owned: ["hoodie_red", "plaid_blue", "jeans", "sneaker_white", "astronaut"],
        equip: { top: "hoodie_red", pants: "jeans", shoes: "sneaker_white", hat: null, costume: null },
        hairStyle: "shaggy", hairColor: "auburn"
      },
      rel: { mom: 70, dad: 68, sis: 58, dog: 90, bully: 30, friend: 45, henderson: 50, kowalski: 55, jamal: 50, maya: 50, kyle: 40 },
      flags: { bullyNext: 1 },
      dogWalk: null
    };
  }
  const hour = () => Math.floor(st.time.min / 60) % 24;
  const clock = () => { const m = Math.floor(st.time.min) % 1440; return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
  function log(text) { st.log.push(text); if (st.log.length > 30) st.log.shift(); }
  function addStat(k, v) { st.stats[k] = clamp(st.stats[k] + v, 0, 100); }
  function addRel(k, v) { st.rel[k] = clamp((st.rel[k] == null ? 50 : st.rel[k]) + v, 0, 100); }
  const heroLook = () => art.heroLook(st.wardrobe);
  const costume = () => st.wardrobe.equip.costume;

  /* ================= Mapas ================= */
  function getMap(id) {
    if (maps[id]) return maps[id];
    const def = EX.MAPS[id];
    const w = Math.max(...def.rows.map(r => r.length)), h = def.rows.length;
    const grid = def.rows.map(r => r.padEnd(w, "#").split(""));
    const water = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (WATER.has(grid[y][x])) water.push([x, y]);
    return (maps[id] = { id, def, w, h, grid, warps: def.warps || [], chunks: null, chunkS: 0, water });
  }
  const tileAt = (m, x, y) => (x < 0 || y < 0 || x >= m.w || y >= m.h) ? null : m.grid[y][x];
  const warpAt = (m, x, y) => m.warps.find(w => w.x === x && w.y === y);
  function underOf(m, x, y) {
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const c = tileAt(m, x + dx, y + dy);
      if (c && !art.PROPS.has(c) && !SOLID.has(c) && !warpAt(m, x + dx, y + dy)) return c;
    }
    return m.def.floor;
  }
  // o mapa é desenhado em pedaços de 16x16 blocos, criados só quando aparecem na tela (mapas gigantes cabem na memória)
  const CH = 16;
  function chunkCanvas(m, cx0, cy0) {
    if (m.chunkS !== S) { m.chunks = new Map(); m.chunkS = S; }
    const key = cx0 + "," + cy0;
    let c = m.chunks.get(key);
    if (c) { m.chunks.delete(key); m.chunks.set(key, c); return c; }
    const T = TS * S;
    c = document.createElement("canvas");
    c.width = CH * T; c.height = CH * T;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    const wallAt = (x, y) => { const c2 = tileAt(m, x, y); return c2 == null || WALLISH.has(c2); };
    const roofish = ch => ch === "%" || (EX.ROOFS && EX.ROOFS.has(ch));
    for (let y = cy0 * CH; y < Math.min(m.h, cy0 * CH + CH); y++) for (let x = cx0 * CH; x < Math.min(m.w, cx0 * CH + CH); x++) {
      const ch = m.grid[y][x], v = (x * 7 + y * 13) % 4, X = (x - cx0 * CH) * T, Y = (y - cy0 * CH) * T;
      if (ch === "#" && wallAt(x, y + 1)) {
        g.fillStyle = "#5b4434"; g.fillRect(X, Y, T, T);
        g.fillStyle = "#6e5442"; g.fillRect(X + S, Y + S, T - 2 * S, T - 2 * S);
        g.fillStyle = "#8a6c54";
        if (!wallAt(x - 1, y)) g.fillRect(X, Y, 2 * S, T);
        if (!wallAt(x + 1, y)) g.fillRect(X + T - 2 * S, Y, 2 * S, T);
        if (!wallAt(x, y - 1)) g.fillRect(X, Y, T, 2 * S);
        continue;
      }
      if (art.PROPS.has(ch)) g.drawImage(art.tile(underOf(m, x, y), v), X, Y, T, T);
      g.drawImage(art.tile(ch, v), X, Y, T, T);
      if (m.def.interior && WALLISH.has(ch)) {
        g.fillStyle = "rgba(40,24,14,.45)";
        if (!wallAt(x - 1, y)) g.fillRect(X, Y, S, T);
        if (!wallAt(x + 1, y)) g.fillRect(X + T - S, Y, S, T);
      }
      if (m.def.interior && !WALLISH.has(ch) && !SOLID.has(ch)) {
        if (wallAt(x, y - 1)) { g.fillStyle = "rgba(30,20,10,.22)"; g.fillRect(X, Y, T, 3 * S); g.fillStyle = "rgba(30,20,10,.1)"; g.fillRect(X, Y + 3 * S, T, 2 * S); }
        if (wallAt(x - 1, y)) { g.fillStyle = "rgba(30,20,10,.12)"; g.fillRect(X, Y, 2 * S, T); }
      }
      if (!m.def.interior && !SOLID.has(ch)) {
        // sombra dos prédios no chão (luz vindo do noroeste), dá profundidade à cidade
        const l = tileAt(m, x - 1, y), u = tileAt(m, x, y - 1), ul = tileAt(m, x - 1, y - 1);
        const tall = c2 => c2 && (roofish(c2) || WALLISH.has(c2));
        if (tall(l)) { g.fillStyle = "rgba(20,24,48,.22)"; g.fillRect(X, Y, 5 * S, T); }
        if (tall(u) && !roofish(u)) { g.fillStyle = "rgba(20,24,48,.14)"; g.fillRect(X, Y, T, 2 * S); }
        else if (tall(ul) && !tall(l)) { g.fillStyle = "rgba(20,24,48,.16)"; g.fillRect(X, Y, 3 * S, 3 * S); }
      }
    }
    m.chunks.set(key, c);
    if (m.chunks.size > 90) m.chunks.delete(m.chunks.keys().next().value);
    return c;
  }
  function drawChunks(g, m, cx, cy, W, H) {
    const T = TS * S, P = CH * T;
    const x0 = Math.max(0, Math.floor(cx / P)), y0 = Math.max(0, Math.floor(cy / P));
    const x1 = Math.min(Math.ceil(m.w / CH) - 1, Math.floor((cx + W) / P)), y1 = Math.min(Math.ceil(m.h / CH) - 1, Math.floor((cy + H) / P));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g.drawImage(chunkCanvas(m, x, y), x * P, y * P);
  }
  // redesenha só o pedaço onde um bloco mudou
  function setTile(m, x, y, ch) {
    m.grid[y][x] = ch;
    if (m.chunks) m.chunks.delete(Math.floor(x / CH) + "," + Math.floor(y / CH));
    if (WATER.has(ch)) m.water.push([x, y]);
  }

  /* ================= Movimento em grade ================= */
  function entitiesOn(id) {
    const a = npcs.filter(n => n.map === id);
    if (st.map === id) a.push(player);
    return a;
  }
  function walkable(m, x, y, self, forNPC) {
    if (self === player && EX.devNoclip) return tileAt(m, x, y) != null;
    const ch = tileAt(m, x, y);
    if (ch == null || SOLID.has(ch)) return false;
    if (forNPC && warpAt(m, x, y) && !(self.path && self.path.length === 1)) return false;
    for (const f of hooks.block) if (f(m, x, y, self)) return false;
    for (const e of entitiesOn(m.id)) {
      if (e === self) continue;
      if (e.isDog || self.isDog) { if (self.isDog && e === player && e.x === x && e.y === y) return false; continue; }
      if ((e.x === x && e.y === y) || (e.moving && e.fx === x && e.fy === y)) return false;
    }
    return true;
  }
  function startMove(e, dir, m, forNPC) {
    e.dir = dir;
    if (dir === "left" || dir === "right") e.hface = dir;
    const [dx, dy] = DIRV[dir], nx = e.x + dx, ny = e.y + dy;
    if (!walkable(m, nx, ny, e, forNPC)) return false;
    e.fx = e.x; e.fy = e.y; e.x = nx; e.y = ny; e.moving = true; e.t = 0; e.n++;
    for (const f of hooks.step) f(e, m);
    return true;
  }
  function advance(e, dt) {
    if (!e.moving) return false;
    e.t += dt / e.step;
    if (e.t >= 1) { e.t = 0; e.moving = false; e.fx = e.x; e.fy = e.y; return true; }
    return false;
  }
  const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  function faceTo(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    a.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up");
    if (a.dir === "left" || a.dir === "right") a.hface = a.dir;
  }
  function findPath(m, sx, sy, tx, ty) {
    if (sx === tx && sy === ty) return [];
    const key = (x, y) => y * m.w + x, prev = new Map([[key(sx, sy), null]]), q = [[sx, sy]];
    let found = false, head = 0;
    while (head < q.length) {
      const [x, y] = q[head++];
      if (x === tx && y === ty) { found = true; break; }
      for (const [d, [dx, dy]] of Object.entries(DIRV)) {
        const nx = x + dx, ny = y + dy, k = key(nx, ny);
        if (prev.has(k)) continue;
        const ch = tileAt(m, nx, ny);
        if (ch == null || SOLID.has(ch)) continue;
        if (warpAt(m, nx, ny) && !(nx === tx && ny === ty)) continue;
        prev.set(k, [x, y, d]); q.push([nx, ny]);
      }
      if (q.length > 4000) break;
    }
    if (!found) return null;
    const path = [];
    let cur = [tx, ty];
    for (;;) { const p = prev.get(key(cur[0], cur[1])); if (!p) break; path.unshift(p[2]); cur = [p[0], p[1]]; }
    return path;
  }
  function goTo(n, x, y, goal) {
    n.path = findPath(getMap(n.map), n.x, n.y, x, y);
    n.goal = n.path ? (goal || {}) : null;
  }
  function freeTiles(m, cx, cy, r, self) {
    const out = [];
    for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
      if (walkable(m, x, y, self, true) && !warpAt(m, x, y)) out.push({ x, y });
    }
    return out;
  }
  function freeAdjacent(target, from) {
    const m = getMap(from.map || st.map);
    const c = Object.values(DIRV).map(([dx, dy]) => ({ x: target.x + dx, y: target.y + dy }))
      .filter(p => walkable(m, p.x, p.y, from, true) && !warpAt(m, p.x, p.y));
    c.sort((a, b) => dist(a, from) - dist(b, from));
    return c[0] || null;
  }
  function placeNear(n, mapId, x, y) {
    const m = getMap(mapId);
    n.map = mapId;
    for (let r = 0; r < 6; r++) {
      const t = freeTiles(m, x, y, r, n).sort((a, b) => (Math.abs(a.x - x) + Math.abs(a.y - y)) - (Math.abs(b.x - x) + Math.abs(b.y - y)))[0];
      if (t) { Object.assign(n, { x: t.x, y: t.y, fx: t.x, fy: t.y, moving: false, t: 0, path: null, goal: null }); return; }
    }
    Object.assign(n, { x, y, fx: x, fy: y, moving: false, path: null, goal: null });
  }

  /* ================= Personagens ================= */
  const L = o => Object.assign({ skin: "light", hairColor: "dark", styles: ["short"], top: { R: "#777777", r: "#555555", G: "#777777" }, pants: { B: "#3d5488" }, shoes: { W: "#f4f4f4" }, hat: null, costume: null, tall: 0 }, o);
  const at = (map, x, y, act, face) => ({ map, x, y, act, face });
  const weekend = wd => wd === 0 || wd === 6;
  function mkNPC(o) {
    return Object.assign({ x: 0, y: 0, fx: 0, fy: 0, t: 0, moving: false, dir: "down", hface: "right", n: 0, step: 0.3, map: null,
      path: null, goal: null, thinkT: rnd() * 2, bubble: null, act: null, greetCd: 5, social: 0.3, blocked: 0, lastChoice: null }, o);
  }

  function buildNPCs() {
    const list = [
      mkNPC({ id: "mom", name: N.mom, look: L({ hairColor: "dark", styles: ["long"], top: { R: "#3f8f8a", r: "#2a6662", G: "#e8e0d0" }, pants: { B: "#2a2a32" }, shoes: { W: "#6a4428" }, tall: 2 }),
        pers: { gentil: .9, energia: .5, social: .75, rigor: .55, humor: .6 },
        schedule: h => (h < 7 || h >= 23) ? at("casa_cima", 3, 8, "sleep", "left") : h < 8 ? at("casa_terreo", 13, 2, "cook", "up")
          : h < 9 ? at("casa_terreo", 10, 5, "eat", "right") : h < 12 ? at("casa_terreo", 2, 8, "paint", "left")
          : h < 13 ? at("casa_terreo", 13, 2, "cook", "up") : h < 14 ? at("casa_terreo", 10, 5, "eat", "right")
          : h < 17 ? at("casa_terreo", 2, 8, "paint", "left") : h < 19 ? at("casa_terreo", 13, 2, "cook", "up")
          : h < 20 ? at("casa_terreo", 10, 5, "eat", "right") : at("casa_terreo", 3, 4, "tv", "down") }),
      mkNPC({ id: "dad", name: N.dad, look: L({ hairColor: "black", styles: ["short", "beard"], glasses: "#2b1d16", top: { R: "#5a6a7a", r: "#3e4a56", G: "#e8e0d0" }, pants: { B: "#4a4a52" }, shoes: { W: "#3a2a20" }, tall: 2 }),
        pers: { gentil: .8, energia: .45, social: .65, rigor: .45, humor: .95 },
        schedule: (h, wd) => (h < 7 || h >= 23) ? at("casa_cima", 4, 9, "sleep", "left") : h < 8 ? at("casa_terreo", 5, 4, "tv", "down")
          : h < 9 ? at("casa_terreo", 14, 5, "eat", "left") : (!weekend(wd) && h < 17) ? null
          : h < 12 ? at("casa_terreo", 5, 4, "tv", "down") : h < 13 ? at("casa_terreo", 14, 5, "eat", "left")
          : h < 19 ? at("casa_terreo", 5, 6, "read", "left") : h < 20 ? at("casa_terreo", 14, 5, "eat", "left") : at("casa_terreo", 5, 4, "tv", "down") }),
      mkNPC({ id: "sis", name: N.sis, look: L({ hairColor: "dark", styles: ["ponytail"], top: { R: "#7a4aa0", r: "#56307a", G: "#f0e0f0" }, pants: { B: "#3d5488" }, shoes: { W: "#f4f4f4" }, tall: 1 }),
        pers: { gentil: .7, energia: .6, social: .9, rigor: .4, humor: .55 },
        schedule: (h, wd) => (h < 8 || h >= 23) ? at("casa_cima", 13, 2, "sleep", "left") : h < 9 ? at("casa_terreo", 12, 6, "eat", "up")
          : (!weekend(wd) && h < 15) ? null : (wd === 6 && h >= 14 && h < 17) ? at("casa_terreo", 3, 5, "friends", "down")
          : (h >= 19 && h < 20) ? at("casa_terreo", 12, 6, "eat", "up") : at("casa_cima", 14, 4, "phone", "up") }),
      mkNPC({ id: "mia", name: N.sisFriend1, relKey: "sisfriends", look: L({ skin: "brown", hairColor: "black", styles: ["long"], top: { R: "#e8b422", r: "#b08414", G: "#f4f4f4" }, tall: 1 }),
        pers: { gentil: .85, energia: .7, social: .9, rigor: .3, humor: .7 },
        schedule: (h, wd) => (wd === 6 && h >= 14 && h < 17) ? at("casa_terreo", 2, 6, "friends", "right") : null }),
      mkNPC({ id: "julia", name: N.sisFriend2, relKey: "sisfriends", look: L({ skin: "light", hairColor: "red", styles: ["long"], top: { R: "#4fa0a0", r: "#2f7070", G: "#4fa0a0" }, pants: { B: "#2a2a32" }, tall: 1 }),
        pers: { gentil: .5, energia: .4, social: .4, rigor: .5, humor: .4 },
        schedule: (h, wd) => (wd === 6 && h >= 14 && h < 17) ? at("casa_terreo", 4, 6, "friends", "left") : null }),
      mkNPC({ id: "dog", name: N.dog, isDog: true, step: 0.2,
        pers: { gentil: 1, energia: .8, social: .95, rigor: .2, humor: 1 },
        schedule: h => (h >= 21 || h < 7) ? at("casa_terreo", 13, 7, "sleep") : at("casa_terreo", 12, 7, "idle"),
        follow: () => st.dogWalk ? player : null }),
      // vizinhos
      mkNPC({ id: "henderson", name: "Sr. Henderson", look: L({ hairColor: "gray", styles: ["bald", "beard"], glasses: "#5a4030", top: { R: "#7a5a3a", r: "#5a4028", G: "#e8e0d0" }, pants: { B: "#5a5a52" }, shoes: { W: "#3a2a20" }, tall: 2 }),
        pers: { gentil: .85, energia: .25, social: .6, rigor: .7, humor: .75 },
        schedule: h => (h >= 8 && h < 19) ? at("rua", 13, 5, "walk", "down") : null, exit: { x: 13, y: 4 } }),
      mkNPC({ id: "kowalski", name: "Sra. Kowalski", look: L({ hairColor: "gray", styles: ["bun"], glasses: "#c0a060", top: { R: "#a05a7a", r: "#7a3a5a", G: "#a05a7a" }, pants: { B: "#4a3a5a" }, shoes: { W: "#3a2a20" }, tall: 1 }),
        pers: { gentil: .95, energia: .3, social: .8, rigor: .5, humor: .5 },
        schedule: h => (h >= 9 && h < 18) ? at("rua", 19, 5, "walk", "down") : null, exit: { x: 19, y: 4 } }),
      mkNPC({ id: "jamal", name: "Jamal", look: L({ skin: "dark", hairColor: "black", styles: ["curly"], top: { R: "#e8e8e8", r: "#c0c0c0", G: "#e8e8e8" }, pants: { B: "#2a2a32" }, shoes: { W: "#d0343a" }, hat: { overlay: "cap", C: "#2f5fb3", c: "#1e3f7a" }, tall: 1 }),
        pers: { gentil: .75, energia: .9, social: .7, rigor: .3, humor: .9 },
        schedule: h => (h >= 10 && h < 20) ? at("rua", 25, 10, "walk", "down") : null, exit: { x: 43, y: 8 } }),
      mkNPC({ id: "biscoito", name: "Biscoito", isDog: true, step: 0.28, dogTint: true,
        pers: { gentil: 1, energia: .9, social: .8, rigor: 0, humor: 1 },
        schedule: h => (h >= 10 && h < 20) ? at("rua", 26, 10, "walk") : null, follow: () => npcs.find(n => n.id === "jamal" && n.map === "rua") || null }),
      mkNPC({ id: "maya", name: "Maya", reaction: "curious", look: L({ skin: "tan", hairColor: "black", styles: ["ponytail"], top: { R: "#e05a8a", r: "#a83a62", G: "#f4f4f4" }, pants: { B: "#3d5488" } }),
        pers: { gentil: .65, energia: .9, social: .95, rigor: .2, humor: .75 },
        schedule: h => (h >= 9 && h < 18) ? at("rua", 20, 15, "play", "down") : null, exit: { x: 25, y: 4 } }),
      mkNPC({ id: "kyle", name: "Kyle", reaction: "rude", look: L({ hairColor: "blond", top: { R: "#3a3a44", r: "#26262e", G: "#3a3a44" }, pants: { B: "#2a2a32" }, shoes: { W: "#2a2a2a" }, tall: 1 }),
        pers: { gentil: .2, energia: .6, social: .5, rigor: .3, humor: .6 },
        schedule: h => (h >= 12 && h < 20) ? at("rua", 35, 10, "walk", "down") : null, exit: { x: 43, y: 8 } }),
      // comércio
      mkNPC({ id: "tony", name: N.barber, staticNPC: true, look: L({ skin: "tan", hairColor: "black", top: { R: "#f4f4f4", r: "#c8ccd4", G: "#f4f4f4" }, pants: { B: "#2a2a32" }, shoes: { W: "#2a2a2a" }, styles: ["short", "beard"], tall: 2 }),
        pers: { gentil: .8, energia: .6, social: .8, rigor: .5, humor: .8 }, schedule: () => at("barbearia", 2, 2, "work", "down") }),
      mkNPC({ id: "rafa", name: N.clerk, staticNPC: true, look: L({ skin: "brown", hairColor: "black", top: { R: "#2f8a4a", r: "#1e5a32", G: "#f4f4f4" }, pants: { B: "#2a2a32" }, tall: 2 }),
        pers: { gentil: .75, energia: .5, social: .7, rigor: .6, humor: .6 }, schedule: () => at("loja", 10, 4, "work", "left") }),
      // história: o garoto que implica, e um possível amigo
      mkNPC({ id: "bully", name: N.bully, look: L({ hairColor: "blond", top: { R: "#4a7a3a", r: "#30562a", G: "#e8e0d0" }, pants: { B: "#3d5488" }, hat: { overlay: "cap", C: "#c0303a", c: "#8a1e26" }, tall: 1 }),
        pers: { gentil: .2, energia: .7, social: .6, rigor: .3, humor: .5 }, schedule: bullySchedule, special: bullyThink }),
      mkNPC({ id: "friend", name: N.friend, look: L({ skin: "tan", hairColor: "dark", styles: ["shaggy"], top: { R: "#e07a2a", r: "#a8541a", G: "#f4f4f4" }, pants: { B: "#5a5a62" } }),
        pers: { gentil: .85, energia: .8, social: .8, rigor: .3, humor: .85 }, schedule: friendSchedule, special: friendThink })
    ];
    if (EX.EXTRA_NPCS) list.push(...EX.EXTRA_NPCS({ L, at, mkNPC, weekend }));
    list.forEach(n => { if (n.isDog) n.step = n.step || 0.22; });
    return list;
  }

  function relOf(n) { return st.rel[n.relKey || n.id] == null ? 50 : st.rel[n.relKey || n.id]; }
  function bubble(n, icon, t) { n.bubble = { icon, t: t || 1.6 }; }
  function thought(n, icon) { n.bubble = { icon: "think", t: 0.55, next: icon ? { icon, t: 1.5 } : null }; sfx("pop"); }
  const ACT_ICON = { sleep: "zzz", cook: "food", eat: "food", paint: "paint", tv: "tv", phone: "phone", friends: "heart", read: "note", walk: "note", play: "note", work: "note", idle: null };

  /* Personagens que estão em outro mapa seguem a agenda "por fora". */
  function thinkAway(n) {
    const a = n.schedule(hour(), st.time.wd, st);
    if (!a) { n.map = null; return; }
    if (n.map === a.map) return;
    if (a.map === st.map && n.map) {
      // entra pela porta/escada que liga os dois mapas e caminha até o lugar
      const m = getMap(a.map), w = m.warps.find(w => w.to === n.map) || m.warps[0];
      placeNear(n, a.map, w.x, w.y);
      goTo(n, a.x, a.y, { face: a.face });
    } else placeNear(n, a.map, a.x, a.y);
    if (!n.staticNPC) n.dir = a.face || "down";
    n.act = a.act;
  }

  function think(n) {
    n.thinkT = 2.5 + rnd() * 4;
    if (n.special && n.special(n)) return;
    const a = n.schedule(hour(), st.time.wd, st);
    if (n.staticNPC) { if (a) n.dir = a.face; return; }
    if (n.follow && n.follow()) return;
    if (!a && n.map === "rua") {
      // na rua, cada um volta pra própria casa (ou sai pela ponta da rua)
      const e = n.exit || { x: 0, y: 8 };
      if (n.lastChoice !== "exit") thought(n, "door");
      n.lastChoice = "exit";
      goTo(n, e.x, e.y, { onArrive: () => { n.map = null; } });
      if (!n.path) n.map = null;
      return;
    }
    if (!a || a.map !== n.map) {
      // decide sair: vai até a porta/escada que leva ao destino
      const m = getMap(n.map);
      const w = (a && m.warps.find(w => w.to === a.map)) || m.warps.find(w => w.to === "rua") || m.warps[0];
      if (!w) { n.map = a ? a.map : null; return; }
      thought(n, a ? ACT_ICON[a.act] || "door" : "door");
      goTo(n, w.x, w.y, { onArrive: () => { n.map = w.to; placeNear(n, w.to, w.tx, w.ty); if (n.map !== st.map) thinkAway(n); } });
      if (!n.path) { if (a) placeNear(n, a.map, a.x, a.y); else n.map = null; }
      return;
    }
    n.act = a.act;
    const atAnchor = n.x === a.x && n.y === a.y;
    const rel = relOf(n), d = dist(n, player);
    const opts = [];
    opts.push({ k: "anchor", s: atAnchor ? 0.3 + n.pers.rigor * 0.4 : 0.6 + n.pers.rigor * 0.6, icon: ACT_ICON[a.act] });
    if (n.map === st.map && d > 1 && d < 14 && n.greetCd <= 0 && a.act !== "sleep" && !ui.busy)
      opts.push({ k: "player", s: n.pers.social * (rel / 100) * 0.9 + n.social * 0.35, icon: rel > 72 ? "heart" : "!" });
    if (a.act !== "sleep") opts.push({ k: "wander", s: n.pers.energia * 0.45, icon: "note" });
    opts.push({ k: "idle", s: 0.25 });
    opts.forEach(o => { o.s += rnd() * 0.3; });
    opts.sort((x, y) => y.s - x.s);
    const best = opts[0];
    n.social = clamp(n.social + 0.08, 0, 1);
    if (best.k !== n.lastChoice && best.icon) thought(n, best.icon);
    else if (a.act === "sleep" && atAnchor) bubble(n, "zzz", 2);
    n.lastChoice = best.k;
    if (best.k === "anchor") { if (!atAnchor) goTo(n, a.x, a.y, { face: a.face }); else n.dir = a.face || n.dir; }
    else if (best.k === "player") {
      const t = freeAdjacent(player, n);
      if (t) goTo(n, t.x, t.y, { onArrive: () => { faceTo(n, player); n.greetCd = 30; n.social = 0; bubble(n, best.icon, 1.6); } });
    } else if (best.k === "wander") {
      const t = pick(freeTiles(getMap(n.map), a.x, a.y, 3, n));
      if (t) goTo(n, t.x, t.y);
    }
  }

  function updateNPC(n, dt) {
    if (n.bubble) { n.bubble.t -= dt; if (n.bubble.t <= 0) n.bubble = n.bubble.next || null; }
    n.greetCd -= dt;
    if (n.talking) return;
    if (n.map !== st.map) {
      n.thinkT -= dt;
      if (n.thinkT <= 0) { n.thinkT = 1.5; if (!(n.follow && n.follow() === player)) thinkAway(n); }
      return;
    }
    advance(n, dt);
    if (n.moving) return;
    // seguir alguém (cachorro passeando)
    const target = n.follow && n.follow();
    if (target && (target === player || target.map === n.map)) {
      if (dist(n, target) > 1) {
        n.repath = (n.repath || 0) - dt;
        if (!n.path || !n.path.length || n.repath <= 0) {
          const t = freeAdjacent(target, n);
          n.path = t ? findPath(getMap(n.map), n.x, n.y, t.x, t.y) : null; n.goal = null; n.repath = 0.4;
        }
      } else { n.path = null; faceTo(n, target); return; }
    }
    if (n.path && n.path.length) {
      const d = n.path[0];
      if (startMove(n, d, getMap(n.map), true)) { n.path.shift(); n.blocked = 0; }
      else { n.dir = d; n.blocked += dt; if (n.blocked > 0.8) { n.path = null; n.goal = null; n.blocked = 0; n.thinkT = 0.3; } }
      return;
    }
    if (n.goal) { const g = n.goal; n.goal = null; if (g.face) n.dir = g.face; if (g.onArrive) g.onArrive(); return; }
    n.thinkT -= dt;
    if (n.thinkT <= 0) { if (n.isDog && !target) dogThink(n); else if (!target) think(n); else n.thinkT = 0.5; }
  }

  function dogThink(n) {
    n.thinkT = 2 + rnd() * 3;
    const a = n.schedule(hour(), st.time.wd, st);
    if (!a) { n.map = null; return; }
    if (a.map !== n.map) { placeNear(n, a.map, a.x, a.y); return; }
    if (a.act === "sleep") { if (n.x !== a.x || n.y !== a.y) goTo(n, a.x, a.y); else bubble(n, "zzz", 2); return; }
    if (n.map === st.map && rnd() < n.pers.social * 0.6) {
      const t = freeAdjacent(player, n);
      if (t) { goTo(n, t.x, t.y, { onArrive: () => { faceTo(n, player); bubble(n, "heart", 1.4); } }); return; }
    }
    const t = pick(freeTiles(getMap(n.map), n.x, n.y, 4, n));
    if (t) goTo(n, t.x, t.y);
  }

  /* ---------- Bruno (o garoto que implica) ---------- */
  function bullyState() { return st.flags.bullyState || "new"; }
  function bullyWantsEncounter() {
    const s = bullyState();
    return (s === "new" || s === "hostile" || s === "reported") && st.time.day >= st.flags.bullyNext && !st.flags["bullyDay" + st.time.day];
  }
  function bullySchedule(h) {
    if (h < 13 || h >= 18) return null;
    const s = bullyState();
    if (bullyWantsEncounter() || s === "fled" || s === "friendly") return at("rua", 18, 13, "play", "down");
    return null;
  }
  function bullyThink(n) {
    if (!n.map || n.map !== st.map) return false;
    if (n.leaving) {
      if (n.map !== "rua") { n.map = null; n.leaving = false; return true; }
      goTo(n, 0, 8, { onArrive: () => { n.map = null; n.leaving = false; } }); n.thinkT = 4; return true;
    }
    if (bullyWantsEncounter()) {
      if (dist(n, player) <= 1) { startBully(n); return true; }
      if (dist(n, player) < 9) {
        const t = freeAdjacent(player, n);
        if (t) goTo(n, t.x, t.y, { onArrive: () => { if (dist(n, player) <= 1) startBully(n); } });
        if (n.lastChoice !== "seek") thought(n, "angry");
        n.lastChoice = "seek";
      }
      n.thinkT = 0.6;
      return true;
    }
    if (bullyState() === "fled") {
      if (dist(n, player) < 5) { const far = pick(freeTiles(getMap("rua"), n.x + Math.sign(n.x - player.x) * 4, n.y, 2, n)); if (far) goTo(n, far.x, far.y); thought(n, "sad"); n.thinkT = 2; return true; }
    }
    return false;
  }

  /* ---------- Caio (um possível amigo) ---------- */
  function friendSchedule(h) {
    if (st.flags.caioSeek) return at("rua", 26, 12, "play", "down");
    if (st.flags.caioMet && st.flags.caioFriend && h >= 10 && h < 18) return at("rua", 24, 15, "play", "down");
    return null;
  }
  function friendThink(n) {
    if (!st.flags.caioSeek || n.map !== st.map) return false;
    if (dist(n, player) <= 1) { caioIntro(n); return true; }
    const t = freeAdjacent(player, n);
    if (t) goTo(n, t.x, t.y, { onArrive: () => { if (dist(n, player) <= 1) caioIntro(n); } });
    if (n.lastChoice !== "seek") thought(n, "!");
    n.lastChoice = "seek"; n.thinkT = 0.6;
    return true;
  }

  /* ================= Diálogo ================= */
  function openDialog(who, text, options, res) {
    held.length = 0;
    if (ui.cut && ui.cut.skip) { res(options ? 0 : undefined); return; }
    text = text == null ? "" : String(text);
    ui.dialog = { who, text, options, res, shown: 0, idx: 0, done: false };
    const el = $("dialog");
    el.querySelector(".who").textContent = who || "";
    el.querySelector(".who").style.display = who ? "" : "none";
    drawPortrait(who);
    el.querySelector(".text").textContent = "";
    el.querySelector(".choices").innerHTML = "";
    el.classList.add("on");
    el.classList.toggle("narration", !who);
  }
  function drawPortrait(who) {
    const pc = $("dialog").querySelector(".portrait");
    if (!pc) return;
    let look = null;
    if (who && st && who === st.hero) look = heroLook();
    else if (who) { const n = npcs.find(x => x.name === who && !x.isDog && x.look) || npcs.find(x => x.look && !x.isDog && who.startsWith(x.name)); if (n) look = n.look; }
    if (!look && who && /^Mam/.test(who)) { const n = npcs.find(x => x.id === "mom"); look = n && n.look; }
    $("dialog").classList.toggle("has-portrait", !!look);
    if (!look) return;
    const g = pc.getContext("2d"), sp = art.sprite(look, "down", 0);
    pc.width = 20; pc.height = 16;
    g.imageSmoothingEnabled = false;
    g.fillStyle = "#dce5f3"; g.fillRect(0, 0, 20, 16);
    g.fillStyle = "#c9d5ea"; for (let i = 0; i < 20; i += 4) g.fillRect(i, 0, 1, 16);
    g.drawImage(sp, 0, 0, 16, 16, 2, 1, 16, 16);
  }
  const say = (who, text) => new Promise(res => openDialog(who, text, null, res));
  const choose = (who, text, options) => new Promise(res => openDialog(who, text, options, res));
  const me = text => say(st.hero, text);

  function updateDialog(dt) {
    const d = ui.dialog;
    if (!d || d.done) return;
    const cps = [28, 55, 140][EX.settings.textSpeed == null ? 1 : EX.settings.textSpeed];
    const before = Math.floor(d.shown);
    d.shown = Math.min(d.text.length, d.shown + dt * cps);
    if (Math.floor(d.shown) !== before) {
      $("dialog").querySelector(".text").textContent = d.text.slice(0, Math.floor(d.shown));
      if (Math.floor(d.shown) % 3 === 0) sfx("blip");
    }
    if (d.shown >= d.text.length) finishTyping();
  }
  function finishTyping() {
    const d = ui.dialog;
    if (!d || d.done) return;
    d.shown = d.text.length; d.done = true;
    const el = $("dialog");
    el.querySelector(".text").textContent = d.text;
    if (d.options) {
      const ul = el.querySelector(".choices");
      ul.innerHTML = d.options.map((o, i) => `<li><button class="choice${i === 0 ? " is-active" : ""}" data-i="${i}">${esc(o)}</button></li>`).join("");
    }
    el.classList.toggle("can-next", !d.options);
  }
  function setChoice(i) {
    const d = ui.dialog;
    d.idx = (i + d.options.length) % d.options.length;
    $("dialog").querySelectorAll(".choice").forEach((b, k) => b.classList.toggle("is-active", k === d.idx));
    sfx("move");
  }
  function confirmDialog(idx) {
    const d = ui.dialog;
    if (!d) return;
    if (!d.done) { finishTyping(); return; }
    ui.dialog = null;
    $("dialog").classList.remove("on", "can-next");
    if (d.options) sfx("select");
    d.res(d.options ? (idx != null ? idx : d.idx) : undefined);
  }
  function dialogKey(e) {
    const d = ui.dialog, dir = KEYDIR[e.code];
    if (d.done && d.options && (dir === "up" || dir === "down")) { e.preventDefault(); setChoice(d.idx + (dir === "down" ? 1 : -1)); return; }
    if (["Enter", "Space", "KeyE", "KeyZ"].includes(e.code)) { e.preventDefault(); confirmDialog(); }
  }

  /* ================= Painéis (guarda-roupa, loja, barbeiro, pausa) ================= */
  function openPanel(cfg) {
    held.length = 0;
    return new Promise(res => { ui.panel = { cfg, res, idx: 0, t: 0 }; renderPanel(); });
  }
  function closePanel(val) {
    const p = ui.panel;
    if (!p) return;
    ui.panel = null;
    $("panel").classList.remove("on");
    p.res(val);
  }
  function renderPanel(keepIdx) {
    const p = ui.panel, cfg = p.cfg, el = $("panel");
    const groups = typeof cfg.groups === "function" ? cfg.groups() : cfg.groups;
    p.items = [];
    let html = `<div class="gp-box"><div class="gp-head"><h3>${esc(cfg.title)}</h3>${cfg.right ? `<span class="gp-right">${esc(cfg.right())}</span>` : ""}</div><div class="gp-body"><ul class="gp-list">`;
    groups.forEach(g => {
      if (!g.items.length) return;
      if (g.label) html += `<li class="gp-group">${esc(g.label)}</li>`;
      g.items.forEach(it => {
        const i = p.items.length; p.items.push(it);
        html += `<li><button class="gp-item${it.dim ? " dim" : ""}" data-i="${i}"><span>${esc(it.label)}</span>${it.side ? `<span class="gp-side">${esc(it.side)}</span>` : ""}</button></li>`;
      });
    });
    html += `</ul>${cfg.preview ? `<canvas class="gp-preview" width="96" height="120"></canvas>` : ""}</div>${cfg.note ? `<p class="gp-note">${esc(cfg.note)}</p>` : ""}<p class="gp-keys">Enter escolhe. Esc fecha.</p></div>`;
    el.innerHTML = html;
    el.classList.add("on");
    if (!keepIdx) p.idx = 0;
    p.idx = clamp(p.idx, 0, p.items.length - 1);
    focusPanel(p.idx, true);
  }
  function focusPanel(i, silent) {
    const p = ui.panel;
    if (!p.items.length) return;
    p.idx = (i + p.items.length) % p.items.length;
    $("panel").querySelectorAll(".gp-item").forEach((b, k) => b.classList.toggle("is-active", k === p.idx));
    const b = $("panel").querySelector(`.gp-item[data-i="${p.idx}"]`);
    if (b) b.scrollIntoView({ block: "nearest" });
    if (!silent) sfx("move");
  }
  async function pickPanel(i) {
    const p = ui.panel;
    if (!p) return;
    const it = p.items[i == null ? p.idx : i];
    if (!it) return;
    const r = await p.cfg.onPick(it);
    if (!ui.panel) return;
    if (r === "close") closePanel(it);
    else renderPanel(true);
  }
  function panelKey(e) {
    const dir = KEYDIR[e.code];
    if (dir === "up" || dir === "down") { e.preventDefault(); focusPanel(ui.panel.idx + (dir === "down" ? 1 : -1)); }
    else if (["Enter", "Space", "KeyE"].includes(e.code)) { e.preventDefault(); pickPanel(); }
    else if (e.code === "Escape") { sfx("back"); closePanel(null); }
  }
  function drawPanelPreview(dt) {
    const p = ui.panel;
    if (!p || !p.cfg.preview) return;
    const c = $("panel").querySelector(".gp-preview");
    if (!c) return;
    p.t += dt;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, 96, 120);
    g.fillStyle = "#dce5f3";
    for (let x = 0; x < 96; x += 16) g.fillRect(x, 0, 1, 120);
    for (let y = 0; y < 120; y += 16) g.fillRect(0, y, 96, 1);
    const look = p.cfg.preview(p.items[p.idx]);
    const dir = ["down", "left", "up", "right"][Math.floor(p.t / 0.9) % 4];
    const spr = art.sprite(look, dir, Math.floor(p.t * 4) % 4);
    g.drawImage(spr, 16, 110 - spr.height * 4, 64, spr.height * 4);
  }

  /* ================= Guarda-roupa ================= */
  function wardrobePanel() {
    const w = st.wardrobe, SL = { costume: "Fantasias", hat: "Chapéus", top: "Parte de cima", pants: "Calças", shoes: "Sapatos" };
    return openPanel({
      title: "Guarda-roupa",
      note: "Roupas novas aparecem aqui depois de compradas no Mercadinho do " + N.clerk + ".",
      groups: () => Object.keys(SL).map(slot => {
        const items = w.owned.map(id => EX.ITEM[id]).filter(it => it && it.slot === slot)
          .map(it => ({ label: it.name, side: w.equip[slot] === it.id ? "vestindo" : "", slot, id: it.id }));
        if (slot === "hat" || slot === "costume") items.unshift({ label: slot === "hat" ? "Sem chapéu" : "Sem fantasia", side: w.equip[slot] ? "" : "vestindo", slot, id: null });
        if (slot === "hat" && items.length === 1) return { label: SL[slot], items: [] };
        return { label: SL[slot], items };
      }),
      preview: it => {
        if (!it) return heroLook();
        const tmp = JSON.parse(JSON.stringify(w));
        tmp.equip[it.slot] = it.id;
        if (it.slot !== "costume" && it.id) tmp.equip.costume = null;
        return art.heroLook(tmp);
      },
      onPick: it => {
        w.equip[it.slot] = it.id;
        if (it.slot !== "costume" && it.id) w.equip.costume = null;
        sfx("cloth");
        if (it.id) log("Vestiu: " + EX.ITEM[it.id].name);
      }
    });
  }

  /* ================= Loja ================= */
  function shopPanel() {
    const w = st.wardrobe;
    return openPanel({
      title: "Mercadinho do " + N.clerk,
      right: () => "$" + st.money,
      note: "Roupas vão direto para o guarda-roupa do seu quarto. Lanches são comidos na hora.",
      groups: () => {
        const notOwned = EX.ITEMS.filter(it => it.price > 0 && !w.owned.includes(it.id));
        return [
          { label: "Lanches", items: EX.FOOD.map(f => ({ label: f.name, side: "$" + f.price, food: f, dim: st.money < f.price })) },
          { label: "Roupas e chapéus", items: notOwned.filter(i => i.slot !== "costume").map(it => ({ label: it.name, side: "$" + it.price, item: it, dim: st.money < it.price })) },
          { label: "Fantasias", items: notOwned.filter(i => i.slot === "costume").map(it => ({ label: it.name, side: "$" + it.price, item: it, dim: st.money < it.price })) }
        ];
      },
      preview: it => {
        if (!it || !it.item) return heroLook();
        const tmp = JSON.parse(JSON.stringify(w));
        tmp.equip[it.item.slot] = it.item.id;
        if (it.item.slot !== "costume") tmp.equip.costume = null;
        return art.heroLook(tmp);
      },
      onPick: it => {
        const price = it.food ? it.food.price : it.item.price;
        if (st.money < price) { sfx("bump"); toast("Falta dinheiro. Faça tarefas em casa ou trabalhe para o " + N.clerk + "."); return; }
        st.money -= price; sfx("coin");
        if (it.food) { addStat("hunger", it.food.hunger); addStat("mood", it.food.mood); toast(it.food.name + ": nham!"); log("Comprou e comeu: " + it.food.name); }
        else { w.owned.push(it.item.id); toast(it.item.name + " foi para o seu guarda-roupa."); log("Comprou: " + it.item.name); }
      }
    });
  }

  /* ================= Barbearia ================= */
  function barberPanel() {
    const w = st.wardrobe, PRICE = 6;
    return openPanel({
      title: "Barbearia do " + N.barber,
      right: () => "$" + st.money,
      note: "Cada mudança custa $" + PRICE + ".",
      groups: () => [
        { label: "Corte", items: ["shaggy", "short", "long", "curly", "ponytail", "bun", "bald"].map(id => ({ label: EX.HAIR_STYLES[id].name, side: w.hairStyle === id ? "atual" : "$" + PRICE, style: id })) },
        { label: "Cor", items: EX.HAIR_COLORS.map(c => ({ label: c.name, side: w.hairColor === c.id ? "atual" : "$" + PRICE, color: c.id })) }
      ],
      preview: it => {
        const tmp = JSON.parse(JSON.stringify(w));
        tmp.equip.costume = null; tmp.equip.hat = null;
        if (it && it.style) tmp.hairStyle = it.style;
        if (it && it.color) tmp.hairColor = it.color;
        return art.heroLook(tmp);
      },
      onPick: it => {
        if ((it.style && w.hairStyle === it.style) || (it.color && w.hairColor === it.color)) return;
        if (st.money < PRICE) { sfx("bump"); toast("O corte custa $" + PRICE + ". Você tem $" + st.money + "."); return; }
        st.money -= PRICE; sfx("snip");
        if (it.style) w.hairStyle = it.style;
        if (it.color) w.hairColor = it.color;
        addStat("mood", 6);
        toast(N.barber + ": \"Ficou show, garoto!\"");
        log("Cortou o cabelo na barbearia");
      }
    });
  }

  /* ================= Tempo, rotina e tarefas ================= */
  const TASKS = [
    { id: "teethAM", label: "Escovar os dentes de manhã" },
    { id: "breakfast", label: "Tomar café da manhã" },
    { id: "shower", label: "Tomar banho" },
    { id: "bed", label: "Arrumar a cama", chore: true },
    { id: "trash", label: "Tirar o lixo", chore: true },
    { id: "dog", label: "Passear com a " + N.dog, chore: true },
    { id: "dishes", label: "Lavar a louça", chore: true },
    { id: "teethPM", label: "Escovar os dentes à noite" }
  ];
  function complete(id) {
    if (st.tasks[id]) return;
    st.tasks[id] = true;
    const t = TASKS.find(x => x.id === id);
    if (t && t.chore) { st.choresWeek++; toast("Tarefa feita! +$1 na mesada de domingo."); sfx("coin"); }
    else sfx("select");
    if (t) log(t.label);
    renderTasks();
  }
  function resyncNPCs() {
    npcs.forEach(n => {
      if (n.talking || n.staticNPC || (n.follow && n.follow())) return;
      const a = n.schedule(hour(), st.time.wd, st);
      if (!a) { n.map = null; return; }
      placeNear(n, a.map, a.x, a.y);
      n.dir = a.face || n.dir; n.act = a.act; n.thinkT = 1 + rnd() * 2;
    });
  }
  function passTime(minutes) {
    const before = st.time.min;
    st.time.min += minutes;
    decay(minutes / 60);
    if (minutes >= 10) resyncNPCs();
    hooks.passTime.forEach(f => f(minutes));
    if (Math.floor(before / 60) !== Math.floor(st.time.min / 60)) npcs.forEach(n => { n.thinkT = 0; });
  }
  function decay(h) {
    addStat("hunger", -5 * h);
    addStat("hygiene", -3 * h);
    addStat("energy", -(hour() >= 21 || hour() < 6 ? 9 : 5) * h);
    const s = st.stats;
    const target = 55 + (s.hunger > 30 ? 6 : -18) + (s.hygiene > 30 ? 4 : -10) + (s.energy > 25 ? 0 : -12);
    s.mood = clamp(s.mood + (target - s.mood) * 0.06 * h, 0, 100);
  }
  let warnT = 0;
  function updateTime(dt) {
    const before = st.time.min;
    st.time.min += dt * 2; // 1 minuto do jogo = 0,5 segundo
    decay((st.time.min - before) / 60);
    if (Math.floor(before / 60) !== Math.floor(st.time.min / 60)) {
      npcs.forEach(n => { n.thinkT = Math.min(n.thinkT, rnd() * 1.5); });
      hooks.hour.forEach(f => f(hour()));
      if (hour() === 20) toast("Já são 20h. Hora de começar a se preparar pra dormir.");
    }
    warnT -= dt;
    if (warnT <= 0) {
      warnT = 40;
      if (st.stats.hunger < 20) toast("Sua barriga está roncando.");
      else if (st.stats.energy < 15) toast("Você está exausto. Melhor dormir.");
      else if (st.stats.hygiene < 15) toast("Hmm... um banho cairia bem.");
    }
    if (st.time.min >= 25 * 60 && !ui.busy) passOut();
  }
  function isMealTime() { const h = hour(); return (h >= 6 && h < 10) ? "café da manhã" : (h >= 11 && h < 14) ? "almoço" : (h >= 18 && h < 21) ? "jantar" : null; }
  const shopOpen = () => hour() >= 8 && hour() < 20;

  async function sleepNow(forced) {
    for (const f of hooks.beforeSleep) { if (await f(forced)) return; }
    ui.busy++;
    sfx("sleep");
    await fade(async () => {
      const done = TASKS.filter(t => st.tasks[t.id]).length;
      const lines = st.log.length ? st.log.slice(-10) : ["Um dia tranquilo, sem grandes acontecimentos."];
      await openPanel({
        title: `Fim do dia ${st.time.day}`,
        note: `Tarefas da rotina: ${done} de ${TASKS.length}. Humor: ${Math.round(st.stats.mood)}. Dinheiro: $${st.money}.`,
        groups: [{ label: "O que aconteceu hoje", items: lines.map(l => ({ label: l, dim: true })) }, { label: "", items: [{ label: forced ? "Acordar na cama (você dormiu onde estava)" : "Dormir até amanhã", go: true }] }],
        onPick: it => it.go ? "close" : null
      });
      st.time.day++; st.time.wd = (st.time.wd + 1) % 7; st.time.min = 7 * 60;
      st.stats.energy = 100; addStat("hunger", -18); addStat("hygiene", -12);
      st.tasks = {}; st.log = []; st.snacks = 0; st.flags.dishesDirty = false; st.dogWalk = null;
      changeMap("casa_cima", 2, 2, "down");
      hooks.sleep.forEach(f => f());
      npcs.forEach(n => { n.map = null; n.path = null; n.goal = null; n.thinkT = 0; thinkAway(n); });
      save();
    });
    ui.busy--;
    renderTasks();
    toast(`${WEEK[st.time.wd]}, dia ${st.time.day}. Bom dia!`);
    if (st.time.wd === 0) setTimeout(() => toast("Hoje é domingo: dia de mesada! Fale com o " + N.dad + "."), 1600);
  }
  async function passOut() { toast("Você caiu no sono de tanto cansaço..."); log("Dormiu tarde demais"); addStat("mood", -10); await sleepNow(true); }

  /* ================= Mudança de mapa ================= */
  function fade(fn) {
    return new Promise(async res => {
      const el = $("fade");
      el.classList.add("on");
      await wait(240);
      await fn();
      await wait(80);
      el.classList.remove("on");
      await wait(180);
      res();
    });
  }
  function changeMap(id, x, y, dir) {
    st.map = id;
    const mm = getMap(id);
    // chegada sempre num bloco livre (bordas entre mapas de tamanhos diferentes)
    x = clamp(x, 0, mm.w - 1); y = clamp(y, 0, mm.h - 1);
    const okT = (a, b) => { const c = tileAt(mm, a, b); return c != null && !SOLID.has(c); };
    if (!okT(x, y)) { search: for (let r = 1; r < 12; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r && okT(x + dx, y + dy)) { x += dx; y += dy; break search; } }
    Object.assign(player, { x, y, fx: x, fy: y, t: 0, moving: false, dir });
    const dog = npcs.find(n => n.id === "dog");
    if (st.dogWalk && dog) { const t = freeAdjacent(player, dog) || { x, y }; placeNear(dog, id, t.x, t.y); }
    npcs.forEach(n => { if (n.map !== id) n.thinkT = 0; });
    $("mapName").textContent = getMap(id).def.name;
  }
  async function doWarp(w) {
    ui.busy++;
    sfx(w.sfx || "door");
    await fade(() => changeMap(w.to, w.tx, w.ty, w.dir));
    ui.busy--;
    onEnterMap();
  }
  async function onEnterMap() {
    for (const f of hooks.enter) { if (await f(st.map)) return; }
    // briga: os pais ficam sabendo quando você chega em casa
    if (st.map === "casa_terreo" && st.flags.fightPending) {
      const parent = npcs.find(n => (n.id === "mom" || n.id === "dad") && n.map === "casa_terreo");
      if (parent) { st.flags.fightPending = false; await scene(() => fightTalk(parent)); }
    }
    if (st.dogWalk && st.dogWalk.steps >= 40 && st.map.startsWith("casa")) {
      st.dogWalk = null; complete("dog"); addRel("dog", 5); addStat("mood", 6);
      toast(N.dog + " está feliz e cansada. Passeio completo!");
    }
  }
  async function scene(fn) { ui.busy++; try { await fn(); } finally { ui.busy--; } }

  /* ================= Jogador ================= */
  function updatePlayer(dt) {
    const arrived = advance(player, dt);
    if (arrived) {
      const w = warpAt(getMap(st.map), player.x, player.y);
      if (w) { doWarp(w); return; }
    }
    if (player.moving || !held.length || ui.busy) return;
    const dir = held[held.length - 1], m = getMap(st.map);
    const [dx, dy] = DIRV[dir], nx = player.x + dx, ny = player.y + dy;
    player.step = (st.riding && !m.def.interior) ? (st.riding === "bike" ? 0.09 : 0.12) : [0.3, 0.2, 0.14][EX.settings.speed == null ? 1 : EX.settings.speed];
    if (isSwim(m, player)) player.step *= 1.5;
    if (tileAt(m, nx, ny) == null) {
      player.dir = dir;
      const ed = m.def.edges && m.def.edges[dir];
      if (ed) { doWarp({ to: ed.to, tx: ed.tx != null ? ed.tx : player.x + (ed.dx || 0), ty: ed.ty != null ? ed.ty : player.y + (ed.dy || 0), dir, sfx: "step" }); return; }
      edgeBump(); return;
    }
    const wp = warpAt(m, nx, ny);
    if (wp && wp.shop && !shopOpen()) { player.dir = dir; bumpOnce("Fechado. A loja abre das 8h às 20h."); return; }
    if (wp) { for (const f of hooks.canWarp) { const msg = f(wp); if (msg) { player.dir = dir; bumpOnce(msg); return; } } }
    if (startMove(player, dir, m, false)) {
      sfx("step");
      if (st.dogWalk && st.map === "rua") {
        st.dogWalk.steps++;
        if (st.dogWalk.steps === 40) toast("Passeio completo! Volte pra casa com a " + N.dog + ".");
      }
    } else { player.dir = dir; bumpOnce(); }
  }
  let bumpT = 0;
  function bumpOnce(msg) { if (bumpT > 0) return; bumpT = 0.35; sfx("bump"); if (msg) toast(msg); }
  function edgeBump() { bumpOnce("Essa estrada leva para fora da cidade. Por enquanto, o passeio termina aqui."); }

  /* ================= Interação ================= */
  function frontTile() { const [dx, dy] = DIRV[player.dir]; return { x: player.x + dx, y: player.y + dy }; }
  function frontNPC() { const f = frontTile(); return npcs.find(n => n.map === st.map && n.x === f.x && n.y === f.y); }

  async function interact() {
    if (ui.busy) return;
    const n = frontNPC();
    if (n) return talkTo(n);
    const f = frontTile(), ch = tileAt(getMap(st.map), f.x, f.y);
    for (const h of hooks.interact) { const r = h(f.x, f.y, ch); if (r) { await scene(r); return; } }
    const act = ch && TILE_ACT[ch];
    if (act) await scene(() => act(f.x, f.y));
  }
  function promptText() {
    const n = frontNPC();
    if (n) return n.isDog ? "Brincar com " + n.name : "Falar com " + n.name;
    const f = frontTile(), ch = tileAt(getMap(st.map), f.x, f.y);
    for (const h of hooks.label) { const r = h(f.x, f.y, ch); if (r) return r; }
    const l = ch && TILE_LABEL[ch];
    return typeof l === "function" ? l(f.x, f.y) : l || "";
  }

  const bedLabel = () => (hour() >= 20 || hour() < 5) ? "Dormir" : (!st.tasks.bed && hour() < 12) ? "Arrumar a cama" : "Tirar um cochilo";
  const inShop = () => st.map === "loja";
  const TILE_LABEL = {
    b: bedLabel, e: bedLabel, W: "Guarda-roupa", X: "Computador", Q: "Tomar banho",
    Y: () => hour() < 12 ? "Escovar os dentes" : hour() >= 18 ? "Escovar os dentes" : "Lavar o rosto",
    L: "Banheiro", T: () => isMealTime() ? "Comer: " + isMealTime() : "Mesa da cozinha",
    F: () => inShop() ? "Geladeira de bebidas" : "Geladeira", j: "Pia da cozinha", V: "Assistir TV", C: "Sofá",
    E: "Cavalete da mãe", u: "Caminha da " + N.dog, P: "Pôster Saga Estelar", 7: "Pôster Rumo a Marte",
    G: "Desenho emoldurado", B: "Estante", w: "Janela", x: "Lixeira", 0: "Porta do vizinho", J: "Porta de casa",
    R: "Arara de roupas", z: "Prateleira", c: () => inShop() ? "Falar com o " + N.clerk : "Balcão", U: "Cadeira de barbeiro",
    M: "Espelho", q: "Sentar no banco", "@": "Lago", t: "Árvore", y: "Hidrante", l: "Poste", n: "Cama da " + N.sis, 6: "Cama da " + N.sis,
    N: "Cama dos pais", 5: "Cama dos pais", O: "Fogão", K: "Bancada"
  };

  async function bedAct() {
    const h = hour();
    if (h >= 20 || h < 5 || st.stats.energy < 20) {
      if (!st.tasks.teethPM && hour() >= 18) { const c = await choose(null, "Você ainda não escovou os dentes. Dormir mesmo assim?", ["Dormir", "Ir escovar"]); if (c === 1) return; }
      return sleepNow(false);
    }
    if (!st.tasks.bed && h < 12) { await fade(() => passTime(5)); complete("bed"); return say(null, "Você arrumou a cama. O cobertor de estrelas ficou esticadinho."); }
    const c = await choose(null, "Tirar um cochilo de uma hora?", ["Cochilar", "Agora não"]);
    if (c === 0) { await fade(() => passTime(60)); addStat("energy", 25); log("Tirou um cochilo"); }
  }
  async function familyHere(ids) { return npcs.filter(n => ids.includes(n.id) && n.map === st.map); }

  const TILE_ACT = {
    b: bedAct, e: bedAct,
    W: () => wardrobePanel(),
    X: async () => {
      const c = await choose(null, "O computador do seu quarto.", ["Jogar videogame (30 min)", "Ler sobre o espaço (30 min)", "Deixar pra lá"]);
      if (c === 0) { await fade(() => passTime(30)); addStat("mood", 10); addStat("energy", -4); log("Jogou videogame"); await say(null, "Você passou de fase! Quase venceu o chefão."); }
      if (c === 1) { await fade(() => passTime(30)); addStat("mood", 6); log("Leu sobre o espaço"); await say(null, pick(["Você aprendeu que um dia em Vênus dura mais que um ano em Vênus.", "Você leu sobre os anéis de Saturno. São feitos de gelo e poeira.", "Você descobriu que as pegadas na Lua podem durar milhões de anos."])); }
    },
    Q: async () => {
      await fade(() => passTime(20)); sfx("splash");
      st.stats.hygiene = 100; addStat("mood", 4); complete("shower");
      await say(null, "Água quentinha. Você está cheiroso de novo.");
    },
    Y: async () => {
      const h = hour();
      await fade(() => passTime(5)); sfx("brush");
      addStat("hygiene", 10);
      if (h < 12) complete("teethAM"); else if (h >= 18) complete("teethPM");
      await say(null, h < 12 || h >= 18 ? "Dentes escovados. Sorriso brilhando." : "Você lavou o rosto na pia.");
    },
    L: () => fade(() => passTime(5)).then(() => say(null, "Pronto. E não esqueceu de dar descarga.")),
    T: async () => {
      const meal = isMealTime();
      if (!meal) return say(null, "Não é hora de refeição agora. Café: 6h a 10h. Almoço: 11h a 14h. Jantar: 18h a 21h.");
      if (st.flags["meal_" + meal + st.time.day]) return say(null, "Você já comeu o " + meal + " hoje.");
      const fam = (await familyHere(["mom", "dad", "sis"])).filter(n => n.act === "eat" || n.act === "cook");
      await fade(() => passTime(25));
      st.flags["meal_" + meal + st.time.day] = true;
      st.flags.dishesDirty = true;
      addStat("hunger", fam.length ? 55 : 35);
      if (meal === "café da manhã") complete("breakfast");
      if (fam.length) {
        fam.forEach(n => addRel(n.id, 2)); addStat("mood", 6);
        log("Comeu o " + meal + " com a família");
        const n = pick(fam);
        await say(n.name, pick(FAMILY_TABLE[n.id] || ["Que bom comer junto."]));
      } else { log("Comeu o " + meal + " sozinho"); await say(null, "Você esquentou umas sobras e comeu sozinho."); }
    },
    F: async () => {
      if (inShop()) return shopPanel();
      if (st.snacks >= 3) return say(null, "\"Chega de beliscar por hoje!\", diz um bilhete da sua mãe na porta da geladeira.");
      st.snacks++; addStat("hunger", 15); sfx("select");
      return say(null, pick(["Você pegou uma maçã.", "Um iogurte de morango. Perfeito.", "Queijo! Você comeu uma fatia escondido."]));
    },
    j: async () => {
      if (!st.flags.dishesDirty) return say(null, "A pia está limpa. Ninguém sujou nada ainda.");
      await fade(() => passTime(15)); sfx("splash");
      st.flags.dishesDirty = false; complete("dishes");
      const mom = npcs.find(n => n.id === "mom" && n.map === st.map);
      if (mom) { addRel("mom", 3); await say(mom.name, "Obrigada, filho! Ajudou muito."); }
    },
    V: async () => {
      const dad = npcs.find(n => n.id === "dad" && n.map === st.map && n.act === "tv");
      const c = await choose(null, dad ? N.dad + " está vendo um jogo na TV." : "A TV da sala.", dad ? ["Assistir junto com o pai (30 min)", "Deixar pra lá"] : ["Assistir desenho (30 min)", "Deixar pra lá"]);
      if (c !== 0) return;
      await fade(() => passTime(30)); addStat("mood", 6);
      if (dad) { addRel("dad", 4); log("Viu TV com o pai"); await say(dad.name, pick(["Viu esse lance?! Esse time vai me matar do coração.", "Sabe o que é bom de ver jogo com você? Você não reclama quando eu grito."])); }
      else log("Assistiu desenho");
    },
    C: () => say(null, "O sofá tem um afundadinho no lugar preferido do seu pai."),
    E: async () => {
      const mom = npcs.find(n => n.id === "mom" && n.map === st.map && n.act === "paint");
      if (mom) return talkTo(mom);
      return say(null, "Uma tela pela metade. Dá pra ver você e a " + N.dog + " no parque.");
    },
    u: () => say(null, "A caminha da " + N.dog + ". Tem pelo pra todo lado."),
    P: () => say(null, "Saga Estelar: O Despertar dos Cometas. Seu filme preferido de todos os tempos."),
    7: () => say(null, "\"Rumo a Marte\". Um dia, quem sabe, você pisa lá."),
    G: () => say(null, "Um desenho da sua mãe: a família inteira, com a " + N.dog + " no meio, roubando a cena."),
    B: () => say(null, pick(["Livros de astronomia, gibis e um dicionário que ninguém abre.", "Uma foto antiga: você bebê no colo do seu pai, os dois dormindo."])),
    w: () => say(null, hour() >= 19 || hour() < 6 ? "Lá fora, as luzes da rua já acenderam." : "Lá fora, a rua está movimentada."),
    x: async () => {
      if (st.tasks.trash) return say(null, "O lixo já foi levado hoje.");
      if (hour() < 7) return say(null, "Ainda está muito cedo pra isso.");
      await fade(() => passTime(10)); complete("trash");
      return say(null, "Você levou o saco de lixo até a lixeira. Missão cumprida.");
    },
    0: async (x) => {
      if (x === 19 && st.flags.deliveryDay === st.time.day && !st.flags.deliveryDone) {
        st.flags.deliveryDone = true; st.money += 5; sfx("coin"); addRel("kowalski", 6); log("Entregou compras para a Sra. Kowalski");
        return say("Sra. Kowalski", "Oh, as minhas compras! Obrigada, querido. Aqui estão os seus cinco dólares. E leve um biscoito!");
      }
      return say(null, EX.NEIGHBOR_DOORS[x] || "A casa de um vizinho.");
    },
    R: () => inShop() ? shopPanel() : null,
    z: () => inShop() ? shopPanel() : null,
    c: () => { if (inShop()) { const r = npcs.find(n => n.id === "rafa"); return talkTo(r); } return say(null, "O caixa da barbearia. Tem um pote de pirulitos."); },
    U: () => talkTo(npcs.find(n => n.id === "tony")),
    M: () => say(null, costume() ? "No espelho, uma fantasia incrível olha de volta pra você." : pick(["Você se olha no espelho. É você mesmo, e tá tudo bem.", "Você ajeita a franja. Pronto."])),
    q: async () => { await fade(() => passTime(15)); addStat("energy", 5); return say(null, "Você sentou um pouco e ficou vendo as pessoas passarem."); },
    "@": () => say(null, "A água reflete o céu. Um pato faz quack lá do outro lado."),
    t: () => say(null, "Uma árvore grande. Tem um nome gravado no tronco, quase apagado."),
    y: () => say(null, "Um hidrante vermelho. O Biscoito, cachorro do Jamal, adora ele."),
    l: () => say(null, hour() >= 18 ? "O poste está aceso." : "Um poste de luz antigo."),
    n: () => say(null, "Melhor não mexer na cama da " + N.sis + ". Ela percebe tudo."),
    6: () => say(null, "Melhor não mexer na cama da " + N.sis + ". Ela percebe tudo."),
    N: () => say(null, "A cama dos seus pais. Sempre arrumada."),
    5: () => say(null, "A cama dos seus pais. Sempre arrumada."),
    O: () => say(null, hour() < 10 ? "Cheiro de panqueca." : "O fogão. Sua mãe não deixa você mexer sozinho."),
    K: () => say(null, "A bancada da cozinha.")
  };

  /* ================= Conversas ================= */
  const FAMILY_TABLE = {
    mom: ["Come tudo, hein? Tem mais panqueca.", "Hoje desenhei a nossa rua. Depois te mostro.", "Você dormiu bem, filho?"],
    dad: ["Por que o astronauta terminou o namoro? Ele precisava de espaço!", "Esse suco tá ótimo. Fui eu que abri a caixinha.", "Hoje é dia de quê? De comer bem!"],
    sis: ["Não pega meu pão, tá?", "A " + N.sisFriend1 + " disse que vem aqui sábado.", "Você tá com farelo no queixo. Não, do outro lado."]
  };
  function outfitComment() {
    const c = costume(), e = st.wardrobe.equip;
    if (c === "astronaut") return pick(["Pronto pra decolar, astronauta?", "Cuidado com a gravidade aí, hein!"]);
    if (c === "ghost") return pick(["Aaah! Um fantasma! ...Brincadeira, ficou incrível.", "Que fantasia assustadora!"]);
    if (c === "dino") return pick(["Rawr! Que dinossauro estiloso.", "Um dinossauro no bairro! Chama a polícia!"]);
    if (e.top === "tee_saga") return "Camiseta da Saga Estelar! Qual é o seu episódio preferido?";
    if (e.hat) return "Chapéu maneiro!";
    return null;
  }

  async function talkTo(n) {
    if (!n) return;
    ui.busy++;
    n.talking = true; n.path = null; n.goal = null;
    faceTo(n, player);
    try {
      const fn = TALK[n.id] || TALK.neighbor;
      await fn(n);
    } finally {
      n.talking = false; n.thinkT = 1.5; ui.busy--;
    }
  }

  const TALK = {
    async mom(n) {
      if (n.act === "sleep") return say(null, N.mom + " está dormindo. Melhor não acordar.");
      if (st.flags.reportPending) return reportTalk(n);
      if (st.flags.sadDay === st.time.day && !st.flags["comfort" + st.time.day] && rnd() < .5) return comfortTalk(n);
      if (st.stats.hygiene < 25) await say(n.name, "Filho, você tá precisando de um banho, hein?");
      if (n.act === "paint") {
        await say(n.name, pick(["Oi, meu amor. Quer ver o que estou pintando?", "Chegou meu ajudante preferido!", "Senta aqui do meu lado."]));
        const c = await choose(n.name, null, ["Desenhar junto (45 min)", "O que você está desenhando?", "Pedir dinheiro", "Tchau, mãe"]);
        if (c === 0) {
          await fade(() => passTime(45)); addStat("mood", 12); addRel("mom", 5); log("Desenhou junto com a mãe");
          return say(n.name, pick(["Olha só! Você tem mão boa pra desenho.", "Esse foguete ficou lindo. Vou pendurar na geladeira.", "Desenhar é olhar com calma. E você olha as coisas de um jeito único."]));
        }
        if (c === 1) return say(n.name, pick(["Você e a " + N.dog + " no parque. Olha, você tá rindo aqui.", "A nossa rua no outono. Falta pintar as folhas.", "Um astronauta flutuando entre as estrelas. Adivinha quem é?", "A " + N.sis + " dormindo no sofá de boca aberta. Não conta pra ela!"]));
        if (c === 2) return askMoney(n);
        return;
      }
      if (n.act === "cook") return say(n.name, hour() < 11 ? "O café já tá quase pronto. Senta à mesa!" : hour() < 15 ? "O almoço sai em um minutinho." : "Hoje tem macarrão. O seu preferido.");
      const c = await choose(n.name, pick(["Oi, filho. Tudo bem?", "Ei, você. Como foi o dia?"]), ["Contar como foi o dia", "Pedir um abraço", "Pedir dinheiro", "Tchau"]);
      if (c === 0) { addRel("mom", 2); return say(n.name, st.stats.mood > 60 ? "Que bom ver você assim, feliz." : "Hmm, parece que foi um dia difícil. Quer conversar depois do jantar?"); }
      if (c === 1) { addRel("mom", 4); addStat("mood", 8); sfx("heart"); return say(n.name, "Vem cá. Abraço de urso!"); }
      if (c === 2) return askMoney(n);
    },
    async dad(n) {
      if (n.act === "sleep") return say(null, N.dad + " está roncando alto.");
      if (st.flags.reportPending) return reportTalk(n);
      if (st.time.wd === 0 && hour() >= 8 && !st.flags["allowance" + st.time.day]) return allowanceTalk(n);
      const oc = outfitComment();
      if (oc && rnd() < .4) await say(n.name, oc);
      const c = await choose(n.name, pick(["E aí, campeão!", "Fala, astronauta!", "Opa! Meu filho preferido."]), ["Pedir uma piada", "Conversar sobre o espaço", "Quando é a mesada?", "Tchau"]);
      if (c === 0) {
        await say(n.name, pick(["O que o zero disse pro oito? Que cinto bonito!", "Por que o livro de matemática estava triste? Tinha problemas demais.", "Qual é o doce preferido do átomo? Pé de molécula!", "Por que a plantinha não foi atendida no hospital? Porque só tinha médico de plantão!"]));
        const r = await choose(st.hero, null, ["Rir (de verdade)", "Revirar os olhos", "Contar uma piada de volta"]);
        if (r === 0) { addRel("dad", 4); addStat("mood", 6); return say(n.name, "Eu sabia! Eu sou hilário."); }
        if (r === 1) { addRel("dad", 1); return say(n.name, "Revirou os olhos, mas eu vi esse sorrisinho!"); }
        const ok = rnd() < 0.5 + n.pers.humor * 0.4;
        thought(n, ok ? "laugh" : "think"); await wait(700);
        if (ok) { addRel("dad", 6); addStat("mood", 8); log("Fez o pai rir"); return say(n.name, "Hahaha! Essa foi melhor que a minha. Vou roubar."); }
        return say(n.name, "Hmm... eu não entendi. Mas vou rir por educação. Ha. Ha.");
      }
      if (c === 1) { addRel("dad", 3); return say(n.name, pick(["Sabia que a luz do Sol leva oito minutos pra chegar aqui?", "Um dia a gente vai num planetário. Prometo.", "Se você for astronauta, me leva junto? Eu levo os lanches."])); }
      if (c === 2) return say(n.name, `Domingo de manhã, como sempre. Até agora você fez ${st.choresWeek} tarefa(s) nesta semana: são $${allowanceAmount()}.`);
    },
    async sis(n) {
      if (n.act === "sleep") return say(null, N.sis + " está dormindo. Ela fala dormindo: \"...não, esse vestido não...\"");
      if (st.flags.sadDay === st.time.day && !st.flags["comfort" + st.time.day]) return comfortTalk(n);
      if (st.stats.hygiene < 25) return say(n.name, "Eca, vai tomar banho! Sério.");
      if (n.act === "friends") return sisFriendsTalk(n);
      const oc = outfitComment();
      if (oc && rnd() < .4) await say(n.name, oc);
      const c = await choose(n.name, pick(["O que foi?", "Fala, pirralho.", "Oi! Tava pensando em você."]), ["Posso ficar aqui com você?", "Me dá um conselho?", "Nada, só passando"]);
      const rel = st.rel.sis;
      thought(n, rel > 60 ? "heart" : "think"); await wait(600);
      if (c === 0) {
        if (rel > 55 || rnd() < 0.4) { await fade(() => passTime(30)); addRel("sis", 4); addStat("mood", 8); log("Passou um tempo com a irmã"); return say(n.name, "Pode. Mas fica quietinho que eu tô vendo um vídeo. ...Tá, pode ver junto."); }
        addRel("sis", -1); addStat("mood", -3); return say(n.name, "Agora não, tá? Mais tarde a gente faz alguma coisa.");
      }
      if (c === 1) { addRel("sis", 3); return say(n.name, pick(["Quando alguém te encarar, encara de volta e dá um sorriso. Deixa a pessoa sem graça.", "Ninguém é tão legal quanto parece na internet. Nem eu.", "Seja você mesmo. Todo o resto já tem dono."])); }
    },
    async dog(n) {
      sfx("bark");
      const options = ["Fazer carinho", "Jogar a bolinha"];
      if (!st.dogWalk && !st.tasks.dog && hour() >= 7 && hour() < 21) options.push("Levar para passear");
      if (st.dogWalk) options.push("Encerrar o passeio");
      options.push("Tchau, " + N.dog);
      const c = await choose(n.name, "Au! (O rabo dela não para de balançar.)", options);
      const pickd = options[c];
      if (pickd === "Fazer carinho") { addStat("mood", 6); addRel("dog", 3); bubble(n, "heart", 2); return say(null, n.name + " se deitou de barriga pra cima. Isso é amor."); }
      if (pickd === "Jogar a bolinha") { await fade(() => passTime(15)); addStat("mood", 8); addStat("energy", -4); return say(null, n.name + " trouxe a bolinha de volta umas cinquenta vezes."); }
      if (pickd === "Levar para passear") { st.dogWalk = { steps: 0 }; toast("Passeio: ande 40 passos na rua com a " + N.dog + " e volte pra casa."); return say(null, "Você prendeu a coleira. " + n.name + " já está na porta!"); }
      if (pickd === "Encerrar o passeio") { st.dogWalk = null; return say(null, "Você soltou a coleira. " + n.name + " foi direto pra caminha."); }
    },
    async mia(n) { return sisFriendsTalk(npcs.find(x => x.id === "sis") || n, n); },
    async julia(n) { return sisFriendsTalk(npcs.find(x => x.id === "sis") || n, n); },
    async tony(n) {
      await say(n.name, pick(["Ei, garoto! Senta aí. Corte novo custa $6.", "Bem-vindo à melhor barbearia do bairro! Única, mas a melhor.", "Olha só quem chegou! Vai querer o de sempre?"]));
      return barberPanel();
    },
    async rafa(n) {
      const options = ["Comprar", "Trabalhar: repor prateleiras ($4, 1 hora)", "Trabalhar: entregar compras ($5)", "Tchau"];
      const c = await choose(n.name, pick(["E aí, vizinho! Precisa de alguma coisa?", "Fala, meu chapa! Chegou mercadoria nova."]), options);
      if (c === 0) return shopPanel();
      if (c === 1) {
        if (st.flags["restock" + st.time.day]) return say(n.name, "Por hoje já tá tudo arrumado. Volta amanhã!");
        if (st.stats.energy < 20) return say(n.name, "Você tá com cara de sono. Descansa e volta amanhã.");
        await fade(() => passTime(60)); st.flags["restock" + st.time.day] = true;
        st.money += 4; addStat("energy", -12); sfx("coin"); log("Trabalhou repondo prateleiras (+$4)");
        return say(n.name, "Ficou tudo alinhadinho! Toma seus quatro dólares. Trabalhador!");
      }
      if (c === 2) {
        if (st.flags.deliveryDay === st.time.day) return say(n.name, st.flags.deliveryDone ? "Já fez a entrega de hoje. Valeu!" : "A sacola é pra Sra. Kowalski, a porta dela é a do meio da rua.");
        st.flags.deliveryDay = st.time.day; st.flags.deliveryDone = false;
        toast("Entrega: leve a sacola até a porta da Sra. Kowalski.");
        return say(n.name, "Leva essa sacola pra Sra. Kowalski? A casa dela é a da porta do meio, com os gerânios. Ela te paga lá.");
      }
    },
    async bully(n) {
      if (bullyWantsEncounter()) return runBully(n);
      const s = bullyState();
      if (s === "fled") return say(n.name, "Fica longe de mim, tá? ...E não conta pra ninguém que eu chorei.");
      if (s === "friendly") {
        const c = await choose(n.name, pick(["E aí, alienígena. Tudo certo?", "Ei. Aquela piada ainda me faz rir.", "Quer ver uma manobra de skate?"]), ["Conversar um pouco", "Tchau"]);
        if (c === 0) { addRel("bully", 4); addStat("mood", 3); return say(n.name, "Sabe... meu pai vive dizendo que eu tenho que ser durão. Mas cansa, sabia?"); }
        return;
      }
      return say(n.name, "O que é? Some daqui.");
    },
    async friend(n) {
      if (st.flags.caioSeek) return runCaio(n);
      const c = await choose(n.name, pick(["E aí! Bora fazer alguma coisa?", "Fala, parceiro!", "Opa! Tava te procurando."]), ["Brincar no parque (1 hora)", "Conversar sobre o espaço", "Falar do " + N.bully, "Tchau"]);
      if (c === 0) { await fade(() => passTime(60)); addRel("friend", 6); addStat("mood", 15); addStat("energy", -8); log("Brincou com o " + N.friend + " no parque"); return say(n.name, "Foi demais! Quando você tiver uma bicicleta, a gente explora o bairro inteiro."); }
      if (c === 1) { addRel("friend", 3); return say(n.name, "Eu prefiro dinossauros, mas confesso: buraco negro é muito sinistro."); }
      if (c === 2) return say(n.name, bullyState() === "friendly" ? "Ele até que mudou, né? Acho que ninguém nunca tinha feito ele rir." : "Ignora ele. Quem implica com os outros geralmente tá mal com alguma coisa.");
    },
    async neighbor(n) { return neighborTalk(n); }
  };

  function allowanceAmount() { return Math.round((5 + st.choresWeek) * (st.allowanceMult == null ? 1 : st.allowanceMult)); }
  async function allowanceTalk(n) {
    const amount = allowanceAmount();
    st.flags["allowance" + st.time.day] = true;
    if (amount <= 0) {
      await say(n.name, "Domingo... mas, como combinamos, esta semana fica sem mesada por causa da briga.");
      await say(n.name, "Semana que vem é uma nova chance. Eu confio em você.");
    } else {
      await say(n.name, `Domingo, dia de mesada! Você fez ${st.choresWeek} tarefa(s) nesta semana.`);
      st.money += amount; sfx("coin");
      await say(n.name, `Aqui estão $${amount}. Gasta com sabedoria. Ou com chocolate. Tanto faz.`);
      log("Recebeu $" + amount + " de mesada");
    }
    st.choresWeek = 0; st.allowanceMult = 1;
  }
  async function askMoney(n) {
    if (st.flags["askMoney" + st.time.day]) return say(n.name, "Já pediu hoje, espertinho!");
    st.flags["askMoney" + st.time.day] = true;
    thought(n, "think"); await wait(700);
    if (st.rel[n.id] > 75 && rnd() < n.pers.gentil * 0.6) { st.money += 1; sfx("coin"); return say(n.name, "Tá bom, um dólar. Mas não conta pro seu pai!"); }
    return say(n.name, "Dinheiro a gente ganha ajudando em casa. Faz as tarefas que a mesada de domingo cresce!");
  }
  async function comfortTalk(n) {
    st.flags["comfort" + st.time.day] = true;
    const c = await choose(n.name, n.id === "sis" ? "Ei... você tá com uma cara de quem teve um dia ruim. Quer conversar?" : "Filho, o que aconteceu? Você tá quietinho.", ["Um garoto zoou o meu rosto.", "Tô bem. Não quero falar."]);
    if (c === 0) {
      addStat("mood", 15); addRel(n.id, 8); log("Desabafou com " + (n.id === "sis" ? "a irmã" : "a mãe"));
      await say(n.name, n.id === "sis" ? "Tem gente que é pequena por dentro. Você é muito maior que isso." : "Quem fala essas coisas não te conhece. Eu conheço. E você é extraordinário.");
      if (n.id === "sis") await say(n.name, "Se ele mexer com você de novo, me avisa. Sério.");
    } else { addStat("mood", 3); await say(n.name, "Tá bom. Mas eu tô aqui, tá?"); }
  }
  async function reportTalk(n) {
    st.flags.reportPending = false;
    await me(`${n.id === "mom" ? "Mãe" : "Pai"}, um garoto chamado ${N.bully} ficou zoando o meu rosto no parque.`);
    thought(n, "angry"); await wait(700);
    await say(n.name, n.id === "mom" ? "Obrigada por me contar, meu amor. Isso foi muito corajoso." : "Você fez certo em contar. Ninguém tem o direito de falar assim com você.");
    await say(n.name, "Vou conversar com os pais dele. Isso não vai ficar assim.");
    st.flags.bullyState = "reported"; addRel(n.id, 6); addStat("mood", 10); log("Contou para " + (n.id === "mom" ? "a mãe" : "o pai") + " sobre o " + N.bully);
  }
  async function fightTalk(n) {
    faceTo(n, player); faceTo(player, n);
    await say(n.name, `${st.hero}, vem cá. A mãe do ${N.bully} ligou. Você bateu nele?`);
    const c = await choose(st.hero, null, ["Ele começou! Ele zoou o meu rosto.", "(Ficar em silêncio)", "Desculpa. Eu perdi a cabeça."]);
    thought(n, "think"); await wait(800);
    if (c === 0) {
      await say(n.name, "Eu sei que dói ouvir essas coisas. De verdade. Mas bater nunca resolve.");
      await say(n.name, "Da próxima vez, conta pra gente. Esta semana, fica sem mesada.");
      st.allowanceMult = 0;
    } else if (c === 1) {
      addRel(n.id, -5);
      await say(n.name, "Silêncio não ajuda, filho. Quando você quiser falar, eu tô aqui. Mas esta semana fica sem mesada.");
      st.allowanceMult = 0;
    } else {
      addRel(n.id, 4); addStat("mood", 4);
      await say(n.name, "Obrigado por ser sincero. Isso conta muito. A mesada desta semana fica pela metade.");
      st.allowanceMult = 0.5;
    }
    log("Conversou com " + (n.id === "mom" ? "a mãe" : "o pai") + " sobre a briga");
  }
  async function sisFriendsTalk(sis, friend) {
    const f = friend || pick(npcs.filter(n => (n.id === "mia" || n.id === "julia") && n.map === st.map));
    if (f && f !== sis) {
      if (f.id === "mia") await say(f.name, "Oi! A " + N.sis + " fala muito de você. Ela diz que você sabe tudo de planetas.");
      else await say(f.name, "Ah... oi.");
    }
    const c = await choose(st.hero, null, ["Posso ficar com vocês?", "Deixa pra lá"]);
    if (c !== 0) return;
    thought(sis, "think"); await wait(800);
    if (st.rel.sis >= 60 || rnd() < 0.3) {
      await fade(() => passTime(45)); addStat("mood", 12); addRel("sis", 5); addRel("sisfriends", 8);
      log("Ficou com a irmã e as amigas");
      return say(sis.name, "Pode, senta aí. Mas se contar alguma piada sem graça, você sai.");
    }
    addStat("mood", -4);
    return say(sis.name, "Hoje não, tá? É papo de menina. Depois eu jogo videogame com você, prometo.");
  }

  /* Vizinhos: cada um reage do seu jeito, segundo a personalidade. */
  const NEIGHBOR_LINES = {
    henderson: { intro: "Bom dia, jovem! Eu sou o Sr. Henderson. Moro aqui desde antes da sua mãe nascer.", lines: ["Sabia que eu vi um foguete subir ao vivo, quando era garoto? Pela TV, mas valeu.", "Essa rua já foi toda de paralelepípedo. Hoje só sobrou o barulho."], warm: ["Meu vizinho preferido! Toma, um chiclete de hortelã.", "Você me lembra eu mesmo, com essa curiosidade toda."] },
    kowalski: { intro: "Olá, querido! Sou a Sra. Kowalski. Gosta de biscoito de canela?", lines: ["Meus gerânios estão lindos este ano, não estão?", "Diga à sua mãe que eu adorei o desenho que ela me deu."], warm: ["Separei um biscoito pra você. Não conta pra ninguém!", "Você é um amor de menino."] },
    jamal: { intro: "E aí, parceiro! Sou o Jamal. Esse aqui é o Biscoito, ele não morde. Muito.", lines: ["Tô treinando pro campeonato de basquete da escola.", "O Biscoito comeu meu tênis ontem. O esquerdo. Só o esquerdo."], warm: ["Meu parceiro! Bate aqui.", "Quando quiser, te ensino a fazer cesta."] },
    maya: { lines: ["Achei uma pedra que parece um coração!", "Você sabia que as formigas carregam cinquenta vezes o próprio peso?"], warm: ["Separei uma pedra pra você! É meio azul.", "Quer ser meu parceiro de exploração?"] },
    kyle: { lines: ["Que foi?", "Tô ocupado."], warm: ["E aí, cara.", "Foi mal pelo outro dia. Sério."] }
  };
  async function neighborTalk(n) {
    const L2 = NEIGHBOR_LINES[n.id] || { intro: "Olá!", lines: ["Bom dia!"], warm: ["Bom te ver!"] };
    const met = st.flags["met_" + n.id];
    st.flags["met_" + n.id] = true;
    const rel = relOf(n);
    if (!met && n.reaction === "curious") {
      const c = await choose(n.name, "Oi! Eu sou a Maya. Por que o seu rosto é diferente?", ["Eu nasci assim. Já fiz um monte de cirurgias.", "Fui picado por uma aranha espacial.", "Não quero falar disso."]);
      thought(n, "think"); await wait(700);
      if (c === 0) { addRel(n.id, 15); addStat("mood", 6); log("Explicou o próprio rosto para a Maya"); return say(n.name, "Uau. Então você é tipo um super-herói que já passou por muita coisa. Quer ver minha coleção de pedras?"); }
      if (c === 1) { addRel(n.id, 12); addStat("mood", 8); return say(n.name, "Sério?! ...Mentira! Hahaha. Você é engraçado. Vou te chamar de Homem-Aranha-Espacial."); }
      addStat("mood", -2); return say(n.name, "Ah... tá bom. Desculpa. Quer brincar mesmo assim?");
    }
    if (!met && n.reaction === "rude") {
      const c = await choose(n.name, "Caramba... o que aconteceu com a sua cara?", ["Eu nasci assim. Só isso.", "Briguei com um meteoro. Você devia ver o meteoro.", "(Ignorar e seguir em frente)", "E o que aconteceu com a sua educação?"]);
      if (c === 2) { addStat("mood", -6); log("Ignorou um comentário do Kyle"); return; }
      thought(n, "think"); await wait(800);
      if (c === 0) { addRel(n.id, 12); addStat("mood", 2); return say(n.name, "...Ah. Foi mal, cara. Eu não quis... foi mal."); }
      if (c === 1) {
        if (rnd() < 0.3 + n.pers.humor * 0.5) { addRel(n.id, 20); addStat("mood", 8); log("Fez o Kyle rir"); return say(n.name, "Hahaha! Essa foi boa. Você é engraçado, sabia?"); }
        addStat("mood", -2); return say(n.name, "Hã? Esquisito.");
      }
      addRel(n.id, -10); addStat("mood", rnd() < .5 ? 3 : -3); return say(n.name, "Nossa, que estressado. Tô só perguntando.");
    }
    if (!met && L2.intro) { addRel(n.id, 3); return say(n.name, L2.intro); }
    const oc = outfitComment();
    if (oc && n.pers.social > .6 && rnd() < .5) return say(n.name, oc);
    if (n.id === "kowalski" && rel > 60 && !st.flags["cookie" + st.time.day]) { st.flags["cookie" + st.time.day] = true; addStat("hunger", 10); addStat("mood", 5); }
    addRel(n.id, 2);
    return say(n.name, pick(rel > 65 ? L2.warm : L2.lines));
  }

  /* ---------- Encontros com o Bruno ---------- */
  function startBully(n) { if (!ui.busy) talkTo(n); }
  async function runBully(n) {
    faceTo(player, n);
    {
      if (bullyState() === "reported") await bullyApology(n);
      else await bullyConfront(n);
      st.flags["bullyDay" + st.time.day] = true;
      st.flags.bullyNext = st.time.day + 2;
      const s = bullyState();
      if (s !== "friendly" && s !== "fled") n.leaving = true;
      if (!st.flags.caioMet && !st.flags.caioSeek) { st.flags.caioSeek = true; const c = npcs.find(x => x.id === "friend"); const t = pick(freeTiles(getMap(st.map), player.x, player.y, 5, c)); if (t) placeNear(c, st.map, t.x, t.y); else placeNear(c, "rua", 26, 12); c.thinkT = 1.2; }
    }
  }
  async function bullyConfront(n) {
    const count = st.flags.bullyCount || 0;
    st.flags.bullyCount = count + 1;
    const c0 = costume();
    let line = count === 0 ? "Ei, você aí! Isso é uma máscara? Ah, não... é a sua cara mesmo. Hahaha!" : "Olha quem voltou. Ainda não arrumou essa cara?";
    if (c0 === "astronaut") line = "Olha só, o astronauta! Esconde essa cara aí dentro mesmo, é melhor pra todo mundo.";
    if (c0 === "ghost") line = "Fantasia de fantasma? Nem precisava de máscara, né?";
    thought(n, "angry"); await wait(500);
    await say(n.name, line);
    const c = await choose(null, "O que você faz?", ["Bater nele", "Dizer que vai contar para um adulto", "Xingar de volta", "Fazer uma piada", "Respirar fundo e ir embora"]);
    st.flags.lastBullyChoice = ["fight", "report", "insult", "joke", "leave"][c];
    if (c === 0) {
      shake = 0.35; sfx("punch"); await wait(450);
      const wins = rnd() < 0.55 + (st.stats.energy > 50 ? 0.1 : 0);
      thought(n, wins ? "sad" : "angry"); await wait(700);
      if (wins) { st.flags.bullyState = "fled"; addStat("mood", 4); await say(n.name, "Ai! Você é maluco?! Eu... eu vou contar pra minha mãe!"); }
      else { st.flags.bullyState = "hostile"; addStat("mood", -8); addStat("energy", -10); shake = 0.25; sfx("punch"); await say(n.name, "É assim, é? Toma! (Ele te empurra de volta, e você cai sentado.)"); }
      st.flags.fightPending = true; addRel("bully", -30); log("Brigou com o " + N.bully);
    } else if (c === 1) {
      await me("Vou contar pra um adulto. Isso não é legal.");
      thought(n, "think"); await wait(800);
      await say(n.name, "Vai lá, dedo-duro! ...(Ele parece preocupado.)");
      st.flags.reportPending = true; st.flags.bullyState = "hostile";
      toast("Conte para a mãe ou para o pai o que aconteceu.");
      log("Disse ao " + N.bully + " que ia contar para um adulto");
    } else if (c === 2) {
      const i = await choose(null, "Xingar como?", ["\"Cara de batata!\"", "\"Pelo menos eu não sou chato assim.\"", "\"Vai cuidar da sua vida!\""]);
      await me(["Cara de batata!", "Pelo menos eu não sou chato assim.", "Vai cuidar da sua vida!"][i]);
      thought(n, "angry"); await wait(700);
      await say(n.name, pick(["Repete se tiver coragem!", "Você vai ver só, da próxima vez!", "Hã? Olha quem fala!"]));
      st.flags.bullyState = "hostile"; addRel("bully", -10); addStat("mood", rnd() < .5 ? 3 : -4);
      log("Xingou o " + N.bully + " de volta");
    } else if (c === 3) {
      const jokes = ["Eu sou de outro planeta. Chega perto que eu solto raio laser.", "Essa cara? É edição limitada. Só existe uma.", "Pelo menos eu não preciso de fantasia no Halloween."];
      const i = await choose(null, "Qual piada?", jokes);
      await me(jokes[i]);
      const chance = 0.3 + n.pers.humor * 0.5 + (c0 === "astronaut" && i === 0 ? 0.2 : 0) + (st.stats.mood > 60 ? 0.05 : 0);
      thought(n, "think"); await wait(900);
      if (rnd() < chance) {
        st.flags.bullyState = "friendly"; addRel("bully", 25); addStat("mood", 12); bubble(n, "laugh", 2);
        await say(n.name, "...Pfff. Hahaha. Tá, essa foi boa. Muito boa.");
        await say(n.name, "Você é estranho. Mas é engraçado. Falou.");
        log("Desarmou o " + N.bully + " com uma piada");
      } else {
        st.flags.bullyState = "hostile"; addStat("mood", -3);
        await say(n.name, "Esquisito.");
        log("Tentou uma piada com o " + N.bully + ", mas ele não riu");
      }
    } else {
      await say(null, "Você respira fundo, vira as costas e vai embora. Dói, mas você não dá esse gostinho pra ele.");
      st.flags.bullyState = "hostile"; st.flags.sadDay = st.time.day; addStat("mood", -10);
      log("Ignorou o " + N.bully + " e foi embora");
    }
  }
  async function bullyApology(n) {
    await say(n.name, "Ei... espera. Minha mãe disse que eu tenho que pedir desculpa.");
    thought(n, "sad"); await wait(700);
    await say(n.name, "...Mas não é só por isso. Foi mal mesmo. Eu não devia ter falado aquilo.");
    const c = await choose(null, "O que você responde?", ["Tudo bem. Desculpa aceita.", "Vou pensar no seu caso.", "Não aceito."]);
    if (c === 0) { st.flags.bullyState = "friendly"; addRel("bully", 30); addStat("mood", 10); log("Aceitou o pedido de desculpas do " + N.bully); return say(n.name, "Valeu. Sério. ...Quer ver uma manobra de skate qualquer dia?"); }
    if (c === 1) { st.flags.bullyState = "fled"; addStat("mood", 4); log("Deixou o " + N.bully + " pensando"); return say(n.name, "Justo. Eu mereço."); }
    st.flags.bullyState = "hostile"; addStat("mood", -2); log("Não aceitou o pedido de desculpas do " + N.bully);
    return say(n.name, "Tá. Tanto faz.");
  }
  function caioIntro(n) { if (!ui.busy) talkTo(n); }
  async function runCaio(n) {
    faceTo(player, n);
    {
      st.flags.caioSeek = false; st.flags.caioMet = true;
      const why = st.flags.lastBullyChoice;
      const open = {
        fight: "Uau... você bateu nele mesmo. Ele mereceu, mas cuidado, hein?",
        report: "Boa. Contar pra um adulto é coisa de gente esperta, não de dedo-duro.",
        insult: "\"Cara de batata\"? Hahaha. Ele vai ficar bravo, mas foi engraçado.",
        joke: "\"Edição limitada\"! Melhor resposta que eu já vi na vida.",
        leave: "Ei, espera! Eu vi o que ele fez. Ele é assim com todo mundo."
      }[why] || "Oi! Eu te vejo sempre passando com a sua cachorra.";
      await say(n.name, open);
      await say(n.name, "Eu sou o " + N.friend + ". Moro duas ruas pra lá.");
      const c = await choose(null, null, ["Prazer! Quer dar uma volta?", "Valeu... mas quero ficar sozinho agora."]);
      if (c === 0) { st.flags.caioFriend = true; addRel("friend", 20); addStat("mood", 12); log("Fez um amigo: " + N.friend); await say(n.name, "Demais! Eu fico sempre aqui no parque de manhã e à tarde. Aparece!"); }
      else { st.flags.caioFriend = true; addRel("friend", 5); await say(n.name, "Tranquilo. Eu fico aqui no parque, se mudar de ideia."); }
    }
  }

  /* ================= Cutscene de abertura ================= */
  function introScenes() {
    const hero = st.hero;
    const kid = art.heroLook(st.wardrobe);
    const mom = npcs.find(n => n.id === "mom").look, sis = npcs.find(n => n.id === "sis").look;
    const mia = npcs.find(n => n.id === "mia").look, julia = npcs.find(n => n.id === "julia").look;
    const astro = art.heroLook(Object.assign({}, st.wardrobe, { equip: Object.assign({}, st.wardrobe.equip, { costume: "astronaut" }) }));
    const r = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const spr = (g, look, dir, f, x, y, s = 2) => { const c = art.sprite(look, dir, f); g.drawImage(c, x, y, 16 * s, c.height * s); };
    const seeded = n => { let a = n; return () => (a = (a * 9301 + 49297) % 233280) / 233280; };
    return [
      { text: [`Meu nome é ${hero}. Eu nasci com uma diferença no rosto. Os médicos têm um nome comprido pra isso. Eu chamo só de "meu rosto".`, "Passei muito tempo em hospitais. Tantas cirurgias que eu parei de contar."],
        draw(g, t) {
          r(g, 0, 0, 200, 112, "#dce8e2"); r(g, 0, 80, 200, 32, "#b9cbc2"); for (let x = 0; x < 200; x += 10) r(g, x, 80, 1, 32, "#a9bbb2");
          r(g, 40, 58, 90, 30, "#c8ccd4"); r(g, 42, 56, 86, 22, "#f4f4f4"); r(g, 46, 50, 22, 10, "#ffffff");
          spr(g, kid, "down", 0, 45, 34, 1.5); r(g, 42, 60, 86, 26, "#9ac0e0"); r(g, 42, 60, 86, 2, "#7aa0c0"); r(g, 56, 62, 8, 2, "#f2d43a");
          r(g, 146, 30, 34, 26, "#2a2a30"); r(g, 148, 32, 30, 22, "#0e1a14");
          for (let x = 0; x < 30; x++) { const p = (x + Math.floor(t * 20)) % 30; const y = p === 10 ? -7 : p === 11 ? 5 : p === 12 ? -3 : 0; r(g, 148 + x, 43 + y, 1, 1, "#4ae08a"); }
          r(g, 160, 56, 2, 26, "#9aa0aa");
        } },
      { text: ["Eu guardo todas as pulseirinhas do hospital numa caixa de sapato.", "Cada cor é uma cirurgia, uma noite comprida... e uma vez em que eu acordei."],
        draw(g, t) {
          r(g, 0, 0, 200, 112, "#a8743e"); for (let y = 8; y < 112; y += 16) r(g, 0, y, 200, 1, "#966634");
          r(g, 50, 28, 100, 60, "#c09060"); r(g, 54, 32, 92, 52, "#7a5a36");
          const rr = seeded(7), cols = ["#e05a4a", "#3a7ad0", "#f2d43a", "#5aa04a", "#f4f4f4", "#e07ab0", "#9a5ac0"];
          for (let i = 0; i < 46; i++) { const x = 56 + rr() * 82, y = 34 + rr() * 44; r(g, x, y, 8, 2, cols[i % cols.length]); r(g, x, y + 2, 2, 2, cols[i % cols.length]); }
          const sp = Math.floor(t * 3) % 6; r(g, 70 + sp * 10, 40 + (sp % 3) * 10, 2, 2, "#ffffff");
        } },
      { text: [`Minha mãe, ${N.mom}, desenha tudo: a gente, a rua, a ${N.dog} dormindo.`, "Ela diz que desenhar é olhar com calma. Eu acho que é por isso que ela me enxerga tão bem."],
        draw(g, t) {
          r(g, 0, 0, 200, 112, "#e6d8bc"); for (let x = 4; x < 200; x += 8) r(g, x, 0, 1, 78, "#d9c8a6"); r(g, 0, 78, 200, 34, "#c99a63");
          spr(g, mom, "right", 0, 66, 30);
          r(g, 116, 34, 2, 60, "#8a5a34"); r(g, 140, 34, 2, 60, "#8a5a34"); r(g, 104, 26, 48, 38, "#fffdf6");
          const k = Math.min(1, t / 5);
          r(g, 110, 54, 36 * k, 2, "#5aa04a"); if (k > .2) r(g, 112, 34, 10, 10, "#e8b422"); if (k > .45) spr(g, kid, "down", 0, 124, 34, 0.9); if (k > .7) r(g, 140, 46, 4, 8, "#e05a4a");
        } },
      { text: [`Minha irmã, ${N.sis}, tem amigas que riem alto na sala. Às vezes ela me deixa ficar junto.`, "Às vezes não. Faz parte."],
        draw(g, t) {
          r(g, 0, 0, 200, 112, "#e6d8bc"); r(g, 0, 78, 200, 34, "#c99a63");
          r(g, 40, 56, 110, 30, "#4f7a5a"); r(g, 40, 50, 110, 12, "#3e6448");
          spr(g, mia, "down", 0, 48, 26); spr(g, sis, "down", 0, 80, 24); spr(g, julia, "down", 0, 112, 26);
          r(g, 40, 76, 110, 12, "#3e6448");
          if (Math.floor(t * 2) % 2) { r(g, 86, 14, 4, 4, "#e05a6a"); r(g, 120, 18, 4, 4, "#e05a6a"); }
          spr(g, kid, "left", 0, 176, 36);
          r(g, 168, 20, 6, 70, "#7a5230");
        } },
      { text: [`A ${N.dog} não liga pro meu rosto. Ela liga pra biscoito, pra bolinha e pra mim.`, "Nessa ordem."],
        draw(g, t) {
          r(g, 0, 0, 200, 70, "#9ccbe8"); r(g, 0, 70, 200, 42, "#7ab05a");
          for (let i = 0; i < 6; i++) r(g, i * 40 + 10, 60, 24, 12, "#5f9a48");
          const x = 100 + Math.sin(t * 1.6) * 60, flip = Math.cos(t * 1.6) < 0;
          const d = art.dog(Math.floor(t * 6) % 2, flip); g.drawImage(d, x - 16, 70 - Math.abs(Math.sin(t * 6)) * 4, 32, 24);
          r(g, 100 - Math.sin(t * 1.6) * 60, 88, 6, 6, "#f2d43a");
        } },
      { text: ["Eu amo o espaço. Lá em cima ninguém encara ninguém.", "É só silêncio, estrela e um monte de lugar pra explorar."],
        draw(g, t) {
          ["#0e1430", "#141c40", "#1a2450", "#202c5c"].forEach((c, i) => r(g, 0, i * 20, 200, 20, c)); r(g, 0, 80, 200, 32, "#202c5c");
          const rr = seeded(3); for (let i = 0; i < 50; i++) { const x = rr() * 200, y = rr() * 78; if ((i + Math.floor(t * 2)) % 7) r(g, x, y, 1, 1, "#ffffff"); }
          r(g, 150, 14, 18, 18, "#d06a3a"); r(g, 152, 16, 8, 6, "#e88a5a"); r(g, 142, 22, 34, 2, "#e8c070");
          r(g, 0, 86, 200, 26, "#4a3226"); r(g, 0, 86, 200, 3, "#6b4a36");
          spr(g, astro, "up", 0, 86, 36);
        } },
      { text: ["Esse ano vai ser diferente: eu vou começar a ir pra escola de verdade.", `Meu pai, ${N.dad}, conta as piadas mais sem graça do mundo. E eu rio de todas.`, "Mas hoje ainda é sábado. Hoje é só mais um dia em casa."],
        draw(g, t) {
          r(g, 0, 0, 200, 112, "#bfe0f2");
          for (let x = 0; x < 200; x += 16) { g.drawImage(art.tile("%"), x, 0); for (let y = 16; y < 64; y += 16) g.drawImage(art.tile((x / 16) % 2 ? "H" : "I", x % 3), x, y); }
          g.drawImage(art.tile("J"), 96, 48); g.drawImage(art.tile("k"), 96, 64); g.drawImage(art.tile("f"), 80, 64); g.drawImage(art.tile("f"), 112, 64);
          for (let x = 0; x < 200; x += 16) { if (x < 80 || x > 112) g.drawImage(art.tile("*"), x, 64); g.drawImage(art.tile("_"), x, 80); g.drawImage(art.tile("_"), x, 96); }
          spr(g, kid, "down", Math.floor(t * 2) % 2 ? 0 : 0, 96, 48, 1);
          g.drawImage(art.tile("t"), 40, 80); g.drawImage(art.tile("t"), 160, 80);
        } }
    ];
  }
  async function playCutscene(scenes) {
    ui.cut = { scene: null, t: 0, skip: false };
    $("game").classList.add("cut");
    for (const sc of scenes) {
      if (ui.cut.skip) break;
      ui.cut.scene = sc; ui.cut.t = 0;
      for (const line of sc.text) { if (ui.cut.skip) break; await say(null, line); }
    }
    ui.cut = null;
    $("game").classList.remove("cut");
    $("dialog").classList.remove("on");
    ui.dialog = null;
  }
  const cutCanvas = document.createElement("canvas");
  cutCanvas.width = 200; cutCanvas.height = 112;

  /* ================= Desenho ================= */
  const view = () => $("view");
  function nightAmount() {
    const h = (st.time.min % 1440) / 60;
    if (h >= 20 || h < 5) return 1;
    if (h >= 17) return (h - 17) / 3;
    if (h < 7) return 1 - (h - 5) / 2;
    return 0;
  }
  const ICONS = {
    think: [".......", ".......", ".K.K.K.", ".......", "......."],
    "!": ["...R...", "...R...", "...R...", ".......", "...R..."],
    zzz: ["KKK....", "..K....", ".K..KKK", "KKK..K.", "....KKK"],
    heart: [".RR.RR.", "RRRRRRR", ".RRRRR.", "..RRR..", "...R..."],
    food: ["...G...", ".RRRRR.", "RRRRRRR", "RRRRRRR", ".RRRRR."],
    paint: [".....YY", "....YY.", "...KK..", "..KK...", "BB....."],
    tv: ["KKKKKKK", "KBBBBBK", "KBBBBBK", "KKKKKKK", "..K.K.."],
    phone: ["..KKK..", "..KBK..", "..KBK..", "..KBK..", "..KKK.."],
    note: ["...KKK.", "...K.K.", "...K.K.", ".KKK.KK", "KKK...."],
    angry: ["R.....R", ".R...R.", ".......", "..RRR..", ".R...R."],
    sad: [".K...K.", ".......", "..KKK..", ".K...K.", "......."],
    laugh: [".K...K.", ".......", "KKKKKKK", ".K...K.", "..KKK.."],
    door: ["KKKKKK.", "KYYYYK.", "KYYYKK.", "KYYYYK.", "KKKKKK."]
  };
  const ICOL = { K: "#2b1d16", R: "#d0343a", G: "#4f9a4a", Y: "#e8b422", B: "#4a8ad0" };

  function drawBubble(g, x, y, icon) {
    const p = ICONS[icon];
    if (!p) return;
    const u = S;
    g.fillStyle = "#2b1d16"; g.fillRect(x - 6 * u, y - 9 * u, 12 * u, 9 * u); g.fillRect(x - u, y, 2 * u, u);
    g.fillStyle = "#ffffff"; g.fillRect(x - 5 * u, y - 8 * u, 10 * u, 7 * u); g.fillRect(x - u + u * 0, y - u, u * 2 - u, u);
    p.forEach((row, j) => { for (let i = 0; i < 7; i++) { const c = row[i]; if (c !== ".") { g.fillStyle = ICOL[c]; g.fillRect(x + (i - 3.5) * u, y + (j - 7) * u, u, u); } } });
  }

  let lastVis = null;
  const fogCv = document.createElement("canvas");
  function blocksView(ch) { return ch == null || (SOLID.has(ch) && !art.PROPS.has(ch)); }
  function computeVis(m, cxT, cyT, dir) {
    const grid = new Uint8Array(m.w * m.h);
    const nA = nightAmount();
    const R = (m.def.interior ? 9 - 1.5 * nA : 13 - 6 * nA) + (EX.visionBoost ? EX.visionBoost(m, nA) : 0), r0 = Math.min(R, m.def.interior ? 4 : 4.5 - nA);
    const face = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[dir] || 0;
    const pts = [], N = 220;
    for (let i = 0; i < N; i++) {
      const a = i / N * Math.PI * 2;
      const d = Math.abs(((a - face) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
      const cone = d < 1.0 ? 1 : d < 1.45 ? 1 - (d - 1.0) / 0.45 : 0;
      const len = r0 + (R - r0) * cone, dx = Math.cos(a), dy = Math.sin(a);
      let t = 0, end = len;
      while (t < len) {
        const tx = Math.floor(cxT + dx * t), ty = Math.floor(cyT + dy * t);
        if (tx >= 0 && ty >= 0 && tx < m.w && ty < m.h) grid[ty * m.w + tx] = 1;
        if (t > 0.3 && blocksView(tileAt(m, tx, ty))) { end = t + 0.45; break; }
        t += 0.2;
      }
      pts.push([cxT + dx * end, cyT + dy * end]);
    }
    return { grid, pts, R, w: m.w, nA };
  }
  function visOf(vis, e) {
    const x = Math.round(e.fx + (e.x - e.fx) * e.t), y = Math.round(e.fy + (e.y - e.fy) * e.t);
    return !!vis.grid[y * vis.w + x];
  }
  function drawFog(g, vis, cx, cy, W, H, T, pp) {
    const M = 48, FW = Math.ceil(W) + M * 2, FH = Math.ceil(H) + M * 2;
    if (fogCv.width !== FW || fogCv.height !== FH) { fogCv.width = FW; fogCv.height = FH; }
    const f = fogCv.getContext("2d");
    f.globalCompositeOperation = "source-over";
    f.clearRect(0, 0, FW, FH);
    f.fillStyle = `rgba(8,12,30,${(0.5 + 0.38 * vis.nA).toFixed(3)})`;
    f.fillRect(0, 0, FW, FH);
    f.globalCompositeOperation = "destination-out";
    const ox = pp.x + T / 2 - cx + M, oy = pp.y + T / 2 - cy + M, rad = vis.R * T;
    const gr = f.createRadialGradient(ox, oy, 0, ox, oy, rad);
    gr.addColorStop(0, "rgba(0,0,0,1)"); gr.addColorStop(0.7, "rgba(0,0,0,1)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    f.fillStyle = gr;
    f.beginPath();
    vis.pts.forEach(([x, y], i) => { const sx = x * T - cx + M, sy = y * T - cy + M; i ? f.lineTo(sx, sy) : f.moveTo(sx, sy); });
    f.closePath(); f.fill();
    // desfoque nas bordas da visão, para ficar mais fluido
    g.save();
    if (EX.settings.visionBlur !== false) g.filter = `blur(${Math.max(3, S * 2.5)}px)`;
    g.drawImage(fogCv, cx - M, cy - M, FW, FH);
    g.restore();
  }
  function isSwim(m, e) { return !!(m.grid[e.y] && m.grid[e.y][e.x] === "1"); }
  function drawWater(g, m, T, ents, lerp, view) {
    const t = performance.now() / 1000;
    const water = view ? m.water.filter(([x, y]) => x >= view[0] && x <= view[2] && y >= view[1] && y <= view[3]) : m.water;
    if (!water.length) return;
    g.save();
    g.beginPath();
    water.forEach(([x, y]) => g.rect(x * T, y * T, T, T));
    g.clip();
    // reflexos: objetos acima da água e personagens perto dela
    g.globalAlpha = 0.3;
    water.forEach(([x, y]) => {
      const above = tileAt(m, x, y - 1);
      if (above && art.PROPS.has(above) && !WATER.has(above)) {
        g.save(); g.translate(0, 2 * y * T); g.scale(1, -1);
        g.drawImage(art.tile(above), x * T + Math.sin(t * 2 + y) * S, (y - 1) * T, T, T);
        g.restore();
      }
    });
    ents.forEach(e => {
      if (isSwim(m, e)) return;
      const p = lerp(e);
      const spr = e.isDog ? (e.critter ? art.critter(e.critter, 0, e.hface === "left") : art.dog(0, e.hface === "left")) : art.sprite(e === player ? heroLook() : e.look, e.dir, 0);
      const base = p.y + T - S;
      g.save(); g.translate(0, 2 * base); g.scale(1, -1);
      const wob = Math.sin(t * 3 + e.x) * S;
      g.drawImage(spr, Math.round(p.x + wob), Math.round(base - spr.height * S), 16 * S, spr.height * S);
      g.restore();
    });
    g.globalAlpha = 1;
    // brilho e ondinhas animadas
    water.forEach(([x, y]) => {
      const o = Math.sin(t * 2 + x * 1.3 + y * .7) * 3 * S;
      g.fillStyle = "rgba(255,255,255,.28)";
      g.fillRect(x * T + 3 * S + o, y * T + 5 * S, 5 * S, S);
      g.fillRect(x * T + 9 * S - o, y * T + 11 * S, 4 * S, S);
    });
    g.restore();
  }
  function drawRide(g, px, py, T, dir, kind, phase, behind) {
    const u = S, x = Math.round(px), y = Math.round(py + T - 6 * u);
    const side = dir === "left" || dir === "right";
    if (kind === "skate") {
      if (!behind) return;
      g.fillStyle = "#b3283a";
      if (side) g.fillRect(x + 2 * u, y + 3 * u, 12 * u, 2 * u); else g.fillRect(x + 5 * u, y - 2 * u, 6 * u, 10 * u);
      g.fillStyle = "#2a2a30";
      if (side) { g.fillRect(x + 3 * u, y + 5 * u, 2 * u, u); g.fillRect(x + 11 * u, y + 5 * u, 2 * u, u); }
      return;
    }
    const spin = Math.floor(phase * 2) % 2;
    if (side) {
      if (behind) {
        g.fillStyle = "#2a2a30";
        g.fillRect(x - u, y + u, 6 * u, 6 * u); g.fillRect(x + 11 * u, y + u, 6 * u, 6 * u);
        g.fillStyle = "#9aa0aa";
        g.fillRect(x + u, y + 3 * u + spin * u, 2 * u, u); g.fillRect(x + 13 * u, y + 3 * u + (1 - spin) * u, 2 * u, u);
        g.fillStyle = "#2f5fb3";
        g.fillRect(x + 2 * u, y + 2 * u, 12 * u, u); g.fillRect(x + 7 * u, y - 2 * u, u, 5 * u);
        g.fillRect(dir === "right" ? x + 12 * u : x + 2 * u, y - 4 * u, u, 6 * u);
      }
    } else {
      g.fillStyle = "#2a2a30";
      if (behind) g.fillRect(x + 7 * u, y - 4 * u, 2 * u, 5 * u);
      else { g.fillRect(x + 7 * u, y + 2 * u, 2 * u, 6 * u); g.fillStyle = "#2f5fb3"; g.fillRect(x + 4 * u, y - u, 8 * u, u); }
    }
  }

  function drawWorld() {
    const cv = view(), g = cv.getContext("2d");
    const dpr = window.devicePixelRatio || 1, W = innerWidth, H = innerHeight, T = TS * S, m = getMap(st.map);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.imageSmoothingEnabled = false;
    const lerp = e => ({ x: (e.fx + (e.x - e.fx) * e.t) * T, y: (e.fy + (e.y - e.fy) * e.t) * T });
    const pp = lerp(player), rw = m.w * T, rh = m.h * T;
    let cx = rw <= W ? (rw - W) / 2 : clamp(pp.x + T / 2 - W / 2, 0, rw - W);
    let cy = rh <= H ? (rh - H) / 2 : clamp(pp.y + T / 2 - H / 2, 0, rh - H);
    if (shake > 0) { cx += (rnd() - .5) * 10; cy += (rnd() - .5) * 10; }
    cx = Math.round(cx); cy = Math.round(cy);

    g.fillStyle = m.def.interior ? "#1f2b4d" : "#2e1e16";
    g.fillRect(0, 0, W, H);
    g.save();
    g.translate(-cx, -cy);
    drawChunks(g, m, cx, cy, W, H);
    const vt = [Math.floor(cx / T) - 1, Math.floor(cy / T) - 1, Math.ceil((cx + W) / T) + 1, Math.ceil((cy + H) / T) + 1];

    // personagens ordenados por profundidade
    const ents = npcs.filter(n => n.map === st.map).concat([player]);
    ents.sort((a, b) => lerp(a).y - lerp(b).y);
    const vis = EX.settings.vision === false ? null : computeVis(m, player.fx + (player.x - player.fx) * player.t + 0.5, player.fy + (player.y - player.fy) * player.t + 0.5, player.dir);
    lastVis = vis;
    const seen = vis ? ents.filter(e => e === player || visOf(vis, e)) : ents;
    if (m.water.length) drawWater(g, m, T, seen, lerp, vt);
    hooks.decor.forEach(f => f(g, m, T));
    seen.forEach(e => {
      const p = lerp(e);
      g.fillStyle = "rgba(31,43,77,.18)";
      g.beginPath(); g.ellipse(p.x + T / 2, p.y + T - 2 * S, (e.isDog ? 5 : 6) * S, 1.8 * S, 0, 0, Math.PI * 2); g.fill();
      let spr;
      if (e.isDog) {
        spr = e.critter ? art.critter(e.critter, e.moving ? e.n % 2 : 0, e.hface === "left") : art.dog(e.moving ? e.n % 2 : 0, e.hface === "left");
        if (e.dogTint) { g.save(); g.filter = "brightness(.62) sepia(.6)"; }
        g.drawImage(spr, Math.round(p.x), Math.round(p.y + T - spr.height * S), 16 * S, spr.height * S);
        if (e.dogTint) g.restore();
      } else {
        const look = e === player ? heroLook() : e.look;
        const riding = e === player && st.riding && !m.def.interior;
        const f = riding ? 0 : e.moving ? (e.t < .5 ? (e.n % 2 ? 1 : 3) : 2) : 0;
        spr = art.sprite(look, e.dir, f);
        const sx = Math.round(p.x), sy = Math.round(p.y + T - spr.height * S - S) - (riding ? 2 * S : 0);
        if (riding) drawRide(g, p.x, p.y, T, e.dir, st.riding, e.moving ? e.n + e.t : 0, true);
        if (isSwim(m, e)) {
          const keep = 13, bob = Math.sin(performance.now() / 300 + e.x) * S;
          g.drawImage(spr, 0, 0, 16, keep, sx, Math.round(p.y + T - keep * S + 2 * S + bob), 16 * S, keep * S);
          g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = S;
          g.beginPath(); g.ellipse(p.x + T / 2, p.y + T + 2 * S, 7 * S + Math.sin(performance.now() / 200) * S, 2 * S, 0, 0, Math.PI * 2); g.stroke();
        } else g.drawImage(spr, sx, sy, 16 * S, spr.height * S);
        if (riding) drawRide(g, p.x, p.y, T, e.dir, st.riding, e.moving ? e.n + e.t : 0, false);
      }
      e._top = { x: p.x + T / 2, y: p.y + T - spr.height * S - 2 * S };
    });
    // destaque do que está à frente
    const f = frontTile(), pt = promptText();
    if (pt && !ui.busy && !player.moving) { g.strokeStyle = "rgba(179,40,58,.55)"; g.lineWidth = Math.max(2, S - 1); g.strokeRect(f.x * T + 2, f.y * T + 2, T - 4, T - 4); }
    hooks.top.forEach(f => f(g, m, T, vis));
    seen.forEach(e => { if (e.bubble && e._top) drawBubble(g, Math.round(e._top.x), Math.round(e._top.y), e.bubble.icon); });

    // luz do dia e da noite
    const nA = nightAmount();
    if (nA > 0) {
      g.fillStyle = `rgba(16,22,58,${(m.def.interior ? 0.22 : 0.55) * nA})`;
      g.fillRect(cx, cy, W, H);
      g.globalCompositeOperation = "lighter";
      for (let y = Math.max(0, vt[1]); y < Math.min(m.h, vt[3]); y++) for (let x = Math.max(0, vt[0]); x < Math.min(m.w, vt[2]); x++) {
        const ch = m.grid[y][x];
        if (!m.def.interior && (ch === "I" || ch === "o")) { g.fillStyle = `rgba(255,200,90,${0.35 * nA})`; g.fillRect(x * T + 4 * S, y * T + 2 * S, 8 * S, 12 * S); }
        if (!m.def.interior && ch === "l") {
          const gx = x * T + T / 2, gy = y * T + T, gr = g.createRadialGradient(gx, gy, 0, gx, gy, T * 1.6);
          gr.addColorStop(0, `rgba(255,200,110,${0.32 * nA})`); gr.addColorStop(1, "rgba(255,200,110,0)");
          g.fillStyle = gr; g.fillRect(gx - T * 1.6, gy - T * 1.6, T * 3.2, T * 3.2);
        }
      }
      g.globalCompositeOperation = "source-over";
      if (m.def.interior) for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.grid[y][x] === "w") { g.fillStyle = `rgba(10,18,50,${0.6 * nA})`; g.fillRect(x * T + 4 * S, y * T + 5 * S, 8 * S, 6 * S); }
    }
    if (vis) drawFog(g, vis, cx, cy, W, H, T, pp);
    hooks.sky.forEach(f => f(g, cx, cy, W, H, T, m, nA));
    const h = (st.time.min % 1440) / 60;
    if (!m.def.interior && h > 16.5 && h < 19.5) { g.fillStyle = `rgba(255,130,60,${0.12 * Math.sin((h - 16.5) / 3 * Math.PI)})`; g.fillRect(cx, cy, W, H); }
    g.restore();
  }

  function drawCut(dt) {
    ui.cut.t += dt;
    const g2 = cutCanvas.getContext("2d");
    g2.imageSmoothingEnabled = false;
    g2.clearRect(0, 0, 200, 112);
    if (ui.cut.scene) ui.cut.scene.draw(g2, ui.cut.t);
    const cv = view(), g = cv.getContext("2d"), dpr = window.devicePixelRatio || 1, W = innerWidth, H = innerHeight;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.imageSmoothingEnabled = false;
    g.fillStyle = "#1f2b4d"; g.fillRect(0, 0, W, H);
    const k = Math.max(1, Math.floor(Math.min(W / 200, (H - 170) / 112)));
    const w = 200 * k, hh = 112 * k, x = Math.round((W - w) / 2), y = Math.max(16, Math.round((H - 170 - hh) / 2));
    // zoom bem lento (efeito de câmera) e entrada suave de cada cena
    const t = ui.cut.t, z = 1 + Math.min(t, 12) * 0.006, zw = 200 / z, zh = 112 / z;
    g.drawImage(cutCanvas, (200 - zw) / 2 + Math.sin(t * 0.3) * 2, (112 - zh) / 2, zw, zh, x, y, w, hh);
    const vg = g.createRadialGradient(x + w / 2, y + hh / 2, hh * 0.35, x + w / 2, y + hh / 2, w * 0.62);
    vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(10,12,30,.45)");
    g.fillStyle = vg; g.fillRect(x, y, w, hh);
    const bar = Math.round(Math.min(1, t * 2) * 7 * k);
    g.fillStyle = "#0a0c18"; g.fillRect(x, y, w, bar); g.fillRect(x, y + hh - bar, w, bar);
    if (t < 0.35) { g.fillStyle = `rgba(10,12,24,${1 - t / 0.35})`; g.fillRect(x, y, w, hh); }
    g.strokeStyle = "#ffffff"; g.lineWidth = 3; g.strokeRect(x - 2, y - 2, w + 4, hh + 4);
  }

  /* ================= Minimapa e HUD ================= */
  const MINI = { "#": "#5b4636", w: "#5b4636", G: "#5b4636", P: "#5b4636", 7: "#5b4636", M: "#5b4636", B: "#7a5230", ".": "#d8b88a", ",": "#e9edf2", "~": "#a3b8d6", r: "#c9645a",
    g: "#7ab05a", "*": "#7ab05a", "_": "#c9c6c0", "&": "#d8c08a", "=": "#4a4d55", "-": "#4a4d55", Z: "#e8e8e8", "@": "#4a8ac8", t: "#2f6a30", "%": "#4a3226", H: "#8a5844", I: "#8a5844", A: "#2f4f8a", S: "#2f8a4a", o: "#8ab8d8", k: "#a89584", f: "#2a2a2a" };
  let miniT = 0, hudT = 0;
  function drawMinimap() {
    const m = getMap(st.map), c = $("minimap");
    const big = m.w > 70 || m.h > 54, vw = big ? 66 : m.w, vh = big ? 50 : m.h;
    const ox = big ? clamp(player.x - 33, 0, m.w - vw) : 0, oy = big ? clamp(player.y - 25, 0, m.h - vh) : 0;
    const k = Math.max(2, Math.floor(132 / Math.max(vw, vh * 1.3)));
    c.width = vw * k; c.height = vh * k;
    const g = c.getContext("2d");
    for (let y = oy; y < oy + vh; y++) for (let x = ox; x < ox + vw; x++) {
      const ch = m.grid[y][x];
      g.fillStyle = warpAt(m, x, y) ? "#e8b422" : MINI[ch] || (EX.MINI_EXTRA && EX.MINI_EXTRA[ch]) || (SOLID.has(ch) ? "#8a6a4e" : "#d8b88a");
      g.fillRect((x - ox) * k, (y - oy) * k, k, k);
    }
    npcs.filter(n => n.map === st.map && (!lastVis || visOf(lastVis, n))).forEach(n => { g.fillStyle = n.isDog ? "#f2a43a" : n.id === "bully" ? "#7a1e1e" : n.cop ? "#1e2a4a" : n.bandit ? "#000000" : "#2f5fb3"; g.fillRect((n.x - ox) * k, (n.y - oy) * k, k, k); });
    hooks.minimap && hooks.minimap.forEach(f => f(g, ox, oy, k, m));
    g.fillStyle = "#d0343a"; g.fillRect((player.x - ox) * k - 1, (player.y - oy) * k - 1, k + 2, k + 2);
  }
  function bar(v) { const n = Math.round(v / 10); return `<span class="hb">${Array.from({ length: 10 }, (_, i) => `<i class="${i < n ? (v < 25 ? "low" : "on") : ""}"></i>`).join("")}</span>`; }
  function renderHUD() {
    $("hudTime").textContent = `${WEEK[st.time.wd]}, dia ${st.time.day}  ${clock()}`;
    $("hudMoney").textContent = `$${st.money}   mesada: $${allowanceAmount()}`;
    const s = st.stats;
    $("hudBars").innerHTML = `<div>Barriga ${bar(s.hunger)}</div><div>Higiene ${bar(s.hygiene)}</div><div>Energia ${bar(s.energy)}</div><div>Humor ${bar(s.mood)}</div>`;
    const pt = (!ui.busy && !player.moving) ? promptText() : "";
    const pr = $("prompt");
    pr.textContent = pt ? "E  " + pt : "";
    pr.classList.toggle("on", !!pt);
  }
  function renderTasks() {
    $("taskList").innerHTML = TASKS.map(t => `<li class="${st.tasks[t.id] ? "done" : ""}">${t.label}</li>`).join("");
  }
  function toast(text) {
    const el = document.createElement("div");
    el.className = "toast"; el.textContent = text;
    $("toasts").appendChild(el);
    setTimeout(() => el.classList.add("out"), 3200);
    setTimeout(() => el.remove(), 3700);
  }

  /* ================= Pausa ================= */
  async function pauseMenu() {
    if (ui.busy) return;
    ui.busy++;
    try {
      const it = await openPanel({
        title: "Pausa",
        groups: [{ items: [{ label: "Continuar", k: "go" }].concat(hooks.pause.flatMap(f => f()), [{ label: "Salvar o jogo", k: "save" }, { label: "Configurações", k: "settings" }, { label: "Sair para o menu", k: "quit" }]) }],
        onPick: it => { if (it.k === "save") { save(); toast("Jogo salvo."); sfx("select"); return "close"; } return "close"; }
      });
      if (it && it.k === "settings") { save(); EX.main.openSettings(true); }
      if (it && it.k === "quit") { save(); EX.main.toMenu(); }
      if (it && it.run) await it.run();
    } finally { ui.busy--; }
  }

  /* ================= Salvar e carregar ================= */
  function save() { if (!st) return; st.p = { x: player.x, y: player.y, dir: player.dir }; store.set(SAVE_KEY, st); }
  function setup() {
    npcs = buildNPCs();
    player = { x: st.p.x, y: st.p.y, fx: st.p.x, fy: st.p.y, t: 0, moving: false, dir: st.p.dir, n: 0, step: 0.2, hface: "right" };
    changeMap(st.map, st.p.x, st.p.y, st.p.dir);
    hooks.setup.forEach(f => f());
    npcs.forEach(n => thinkAway(n));
    renderTasks();
  }

  /* ================= API usada pelo menu ================= */
  game.hasSave = () => !!store.get(SAVE_KEY, null);
  game.newGame = async name => {
    st = newState(name || "Leo");
    setup();
    ui.busy++;
    await wait(50);
    await playCutscene(introScenes());
    ui.busy--;
    save();
    toast("Setas ou WASD para andar. E para interagir. Esc para pausar.");
    setTimeout(() => toast("Comece o dia: escove os dentes, tome café e arrume a cama."), 2400);
  };
  game.load = () => { st = store.get(SAVE_KEY, null); if (!st) return false; setup(); return true; };
  game.save = save;
  // ferramentas de teste (console do navegador): EX.game.debug.warp("rua", 18, 12)
  game.debug = {
    state: () => st, npcs: () => npcs, player: () => player, ui: () => ui,
    warp: (m, x, y, d) => changeMap(m, x, y, d || "down"),
    setHour: h => { st.time.min = h * 60; npcs.forEach(n => { n.thinkT = 0; }); },
    money: v => { st.money = v; }
  };
  game.resize = s => { S = s; const cv = view(), dpr = window.devicePixelRatio || 1; cv.width = Math.floor(innerWidth * dpr); cv.height = Math.floor(innerHeight * dpr); };
  game.leave = () => { save(); held.length = 0; };
  game.frame = dt => {
    if (!st) return;
    bumpT -= dt; shake = Math.max(0, shake - dt);
    if (ui.cut) { drawCut(dt); updateDialog(dt); return; }
    const paused = !!(ui.dialog || ui.panel);
    if (!paused && !ui.busy) updateTime(dt);
    if (!paused && !ui.busy) updatePlayer(dt); else advance(player, dt);
    npcs.forEach(n => updateNPC(n, dt));
    hooks.frame.forEach(f => f(dt));
    updateDialog(dt);
    drawPanelPreview(dt);
    drawWorld();
    miniT -= dt; if (miniT <= 0) { miniT = 0.25; drawMinimap(); }
    hudT -= dt; if (hudT <= 0) { hudT = 0.15; renderHUD(); }
  };
  game.keydown = e => {
    if (!st) return;
    if (ui.cut && e.code === "Escape") { ui.cut.skip = true; if (ui.dialog) { const d = ui.dialog; ui.dialog = null; $("dialog").classList.remove("on"); d.res(); } return; }
    if (ui.dialog) { dialogKey(e); return; }
    if (ui.panel) { panelKey(e); return; }
    const dir = KEYDIR[e.code];
    if (dir) { e.preventDefault(); if (!held.includes(dir)) held.push(dir); return; }
    if (ui.busy) return;
    if (["KeyE", "Enter", "Space"].includes(e.code)) { e.preventDefault(); interact(); }
    else if (e.code === "Escape") pauseMenu();
    else hooks.key.forEach(f => f(e));
  };
  game.keyup = e => { const d = KEYDIR[e.code]; if (d) { const i = held.indexOf(d); if (i >= 0) held.splice(i, 1); } };
  game.press = dir => { if (ui.dialog || ui.panel) { const fake = { code: { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" }[dir], preventDefault() {} }; game.keydown(fake); return; } if (!held.includes(dir)) held.push(dir); };
  game.release = dir => { const i = held.indexOf(dir); if (i >= 0) held.splice(i, 1); };
  game.action = () => game.keydown({ code: "KeyE", preventDefault() {} });
  game.escape = () => game.keydown({ code: "Escape", preventDefault() {} });

  EX.core = {
    get st() { return st; }, get player() { return player; }, get npcs() { return npcs; }, get S() { return S; },
    ui, hooks, say, choose, me, fade, passTime, addStat, addRel, complete, log, toast, sfx, openPanel, closePanel,
    playCutscene, changeMap, doWarp, getMap, tileAt, warpAt, placeNear, goTo, freeTiles, freeAdjacent, thought, bubble,
    faceTo, dist, wait, pick, hour, clock, TILE_ACT, TILE_LABEL, TALK, scene, talkTo, heroLook, mkNPC, L, at, weekend,
    save, renderTasks, TASKS, SOLID, WALLISH, sleepNow, isMealTime, allowanceAmount, outfitComment, bullyState, WEEK, shopPanel, wardrobePanel,
    esc, frontTile, frontNPC, introScenes, resyncNPCs, get vis() { return lastVis; }, nightAmount,
    setTile, walkable, findPath, visOf, isSwim, talkTo, get chunkCount() { const m = st && maps[st.map]; return m && m.chunks ? m.chunks.size : 0; }, drawBubble, shakeIt: v => { shake = Math.max(shake, v); }
  };

  // cliques no diálogo e nos painéis
  document.addEventListener("click", e => {
    if (!st) return;
    const ch = e.target.closest(".choice");
    if (ch && ui.dialog) { confirmDialog(+ch.dataset.i); return; }
    if (e.target.closest("#dialog") && ui.dialog) { confirmDialog(); return; }
    const it = e.target.closest(".gp-item");
    if (it && ui.panel) { focusPanel(+it.dataset.i, true); pickPanel(+it.dataset.i); }
  });
  document.addEventListener("pointermove", e => {
    const it = e.target.closest && e.target.closest(".gp-item");
    if (it && ui.panel && +it.dataset.i !== ui.panel.idx) focusPanel(+it.dataset.i);
    const ch = e.target.closest && e.target.closest(".choice");
    if (ch && ui.dialog && ui.dialog.options && +ch.dataset.i !== ui.dialog.idx) setChoice(+ch.dataset.i);
  });
})(window.EX);
