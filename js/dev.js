/* Extraordinário: painel de desenvolvedor (abra dev.html). F2 mostra ou esconde. */
(function (EX) {
  "use strict";
  const box = document.createElement("div");
  box.id = "devpanel";
  const css = document.createElement("style");
  css.textContent = `
    #devpanel { position: fixed; left: 12px; bottom: 12px; z-index: 99; width: 330px; max-height: calc(100vh - 24px); overflow: auto;
      background: rgba(14, 18, 34, .92); color: #e8ecf8; font: 12px/1.45 ui-monospace, Consolas, monospace; border: 2px solid #7ae0ff; padding: 10px; }
    #devpanel h4 { margin: 8px 0 4px; color: #7ae0ff; font-size: 12px; text-transform: none; }
    #devpanel .row { display: flex; flex-wrap: wrap; gap: 4px; }
    #devpanel button, #devpanel select { font: inherit; background: #1f2b4d; color: #e8ecf8; border: 1px solid #4a5a8a; padding: 2px 6px; cursor: pointer; }
    #devpanel button:hover { border-color: #7ae0ff; }
    #devpanel .big { font-size: 22px; color: #7ae07a; }
    #devpanel .warn { color: #f2a43a; } #devpanel .bad { color: #ff6a6a; }
    #devpanel table { width: 100%; border-collapse: collapse; } #devpanel td { padding: 0 3px; border-bottom: 1px solid #263256; }
    #devpanel.hidden { display: none; }`;
  document.head.appendChild(css);
  box.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:baseline"><b>DEV · Extraordinário</b><span style="opacity:.6">F2 esconde</span></div>
    <div><span class="big" id="dv-fps">--</span> fps &nbsp; <span id="dv-ms">--</span></div>
    <canvas id="dv-graph" width="306" height="46" style="display:block;background:#0a0e1c;margin:4px 0"></canvas>
    <div id="dv-info"></div>
    <h4>Tempo</h4>
    <div class="row"><button data-a="h-1">-1h</button><button data-a="h+1">+1h</button><button data-a="h7">7h</button><button data-a="h12">12h</button><button data-a="h21">21h</button><button data-a="day+1">+1 dia</button><button data-a="pause">Pausar tempo</button></div>
    <h4>Jogador</h4>
    <div class="row"><button data-a="money">+$100</button><button data-a="stats">Status 100</button><button data-a="noclip">Atravessar paredes</button><button data-a="vision">Visão on/off</button><button data-a="grid">Grade de blocos</button><button data-a="bike">Bicicleta</button></div>
    <h4>Teleporte</h4>
    <div class="row"><select id="dv-map"></select><button data-a="tp">Ir</button></div>
    <h4>Eventos</h4>
    <div class="row"><button data-a="fw">Fogos</button><button data-a="school">Dia de escola</button><button data-a="holiday">Feriado (21h)</button><button data-a="broken">Quebrar coisas</button><button data-a="cheats">Liberar códigos</button><button data-a="save">Salvar</button><button data-a="wipe" class="bad">Apagar save</button></div>
    <h4>Metrópole</h4>
    <div class="row"><button data-a="metro">Ir pra Metrópole</button><button data-a="ev:robbery">Assalto</button><button data-a="ev:pickpocket">Batedor de carteira</button><button data-a="ev:careless">Motorista distraído</button><button data-a="ev:rain">Chuva</button><button data-a="ev:icecream">Sorvete</button><button data-a="ev:musician">Músico</button><button data-a="ev:hydrant">Hidrante</button><button data-a="ev:lostdog">Cachorro perdido</button><button data-a="ev:delivery">Entrega</button><button data-a="trash">Espalhar lixo</button><button data-a="rep">Reputação 100</button><button data-a="phone">Celular</button><button data-a="mgreset">Zerar treino dos minigames</button></div>
    <h4>Personagens neste mapa</h4>
    <table id="dv-npcs"></table>`;
  document.addEventListener("DOMContentLoaded", () => document.body.appendChild(box));
  if (document.body) document.body.appendChild(box);

  const $ = id => box.querySelector("#" + id);
  const frames = [], costs = [];
  let lastT = performance.now(), fps = 0, acc = 0, n = 0, timePaused = false, showGrid = false;

  // mede o custo de cada quadro do jogo
  function wrap() {
    if (!EX.game || !EX.game.frame || EX.game.frame._dev) return;
    const orig = EX.game.frame;
    const f = dt => { const t0 = performance.now(); if (timePaused && EX.core && EX.core.st) { const m = EX.core.st.time.min; orig(dt); EX.core.st.time.min = m; } else orig(dt); costs.push(performance.now() - t0); if (costs.length > 150) costs.shift(); };
    f._dev = true; EX.game.frame = f;
  }
  function tick(t) {
    wrap();
    const dt = t - lastT; lastT = t;
    frames.push(dt); if (frames.length > 150) frames.shift();
    acc += dt; n++;
    if (acc >= 500) { fps = Math.round(1000 * n / acc); acc = 0; n = 0; render(); }
    drawGraph();
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  function drawGraph() {
    const c = $("dv-graph"); if (!c || box.classList.contains("hidden")) return;
    const g = c.getContext("2d");
    g.clearRect(0, 0, c.width, c.height);
    g.fillStyle = "rgba(122,224,255,.15)"; g.fillRect(0, c.height - 16.7 * 1.2, c.width, 1);
    frames.forEach((d, i) => { const h = Math.min(c.height, d * 1.2); g.fillStyle = d > 33 ? "#ff6a6a" : d > 18 ? "#f2a43a" : "#7ae07a"; g.fillRect(i * 2, c.height - h, 2, h); });
    costs.forEach((d, i) => { g.fillStyle = "#7ae0ff"; g.fillRect(i * 2, c.height - Math.min(c.height, d * 1.2) - 1, 2, 2); });
  }
  function render() {
    if (box.classList.contains("hidden")) return;
    const C = EX.core, avg = costs.length ? costs.reduce((a, b) => a + b, 0) / costs.length : 0;
    $("dv-fps").textContent = fps; $("dv-fps").className = "big " + (fps < 30 ? "bad" : fps < 55 ? "warn" : "");
    $("dv-ms").textContent = `quadro do jogo: ${avg.toFixed(2)} ms · ${performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) + " MB" : ""}`;
    const sel = $("dv-map");
    if (sel && !sel.options.length) Object.keys(EX.MAPS).sort().forEach(k => { const o = document.createElement("option"); o.value = k; o.textContent = k; sel.appendChild(o); });
    if (!C || !C.st) { $("dv-info").textContent = "Jogo não iniciado (comece ou continue um jogo)."; return; }
    const s = C.st, P = C.player, m = C.getMap(s.map), f = C.frontTile();
    const onMap = C.npcs.filter(x => x.map === s.map);
    $("dv-info").innerHTML = "";
    const lines = [
      `mapa: ${s.map} (${m.w}×${m.h})`,
      `jogador: ${P.x},${P.y} ${P.dir}  bloco: "${C.tileAt(m, P.x, P.y)}" frente: "${C.tileAt(m, f.x, f.y)}"`,
      `dia ${s.time.day} (${C.WEEK[s.time.wd]}) ${C.clock()}  ${timePaused ? "[tempo pausado]" : ""}`,
      `$${s.money}  fome ${Math.round(s.stats.hunger)} hig ${Math.round(s.stats.hygiene)} ene ${Math.round(s.stats.energy)} hum ${Math.round(s.stats.mood)}`,
      `NPCs: ${onMap.length} aqui / ${C.npcs.filter(x => x.map).length} ativos / ${C.npcs.length} total`,
      `ui: busy=${C.ui.busy} diálogo=${!!C.ui.dialog} painel=${!!C.ui.panel} cutscene=${!!C.ui.cut}`,
      `visão: ${EX.settings.vision !== false ? "on" : "off"}  noclip: ${!!EX.devNoclip}  pedalando: ${s.riding || "não"}`,
      `chunks carregados: ${C.chunkCount}` + (EX.metroDebug && s.map === "metropole" ? `  carros: ${EX.metroDebug.cars.length}  pedestres: ${EX.metroDebug.peds.length}  lixo: ${EX.metroDebug.M().trash.length}  reputação: ${Math.round(EX.metroDebug.M().rep)}  chuva: ${Math.round(EX.metroDebug.rain.t)}s  ladrão: ${EX.metroDebug.chase.bandit ? EX.metroDebug.chase.bandit.state : "-"}  missão: ${EX.metroDebug.M().quest ? EX.metroDebug.M().quest.kind : "-"}` : ""),
      `Bruno: ${C.bullyState()}  final: ${s.flags.ending || "-"}  fora de casa desde: ${s.awayStart != null ? Math.round((s.time.day * 1440 + s.time.min - s.awayStart)) + " min" : "-"}`
    ];
    lines.forEach(l => { const d = document.createElement("div"); d.textContent = l; $("dv-info").appendChild(d); });
    const tb = $("dv-npcs"); tb.innerHTML = "";
    onMap.slice(0, 18).forEach(x => {
      const tr = document.createElement("tr");
      [x.id, x.act || "-", `${x.x},${x.y}`, x.path ? x.path.length : 0].forEach(v => { const td = document.createElement("td"); td.textContent = v; tr.appendChild(td); });
      tb.appendChild(tr);
    });
  }

  box.addEventListener("keydown", e => e.stopPropagation());
  box.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const C = EX.core, s = C && C.st, D = EX.game.debug;
    if (!s && b.dataset.a !== "wipe") return;
    const setH = h => { s.time.min = s.time.min - (s.time.min % 1440) + h * 60; C.resyncNPCs(); };
    if (b.dataset.a.startsWith("ev:")) { if (s.map === "metropole") EX.metroDebug.runEvent(b.dataset.a.slice(3)); else C.toast("Vá pra Metrópole primeiro."); render(); return; }
    switch (b.dataset.a) {
      case "h-1": s.time.min = Math.max(0, s.time.min - 60); C.resyncNPCs(); break;
      case "h+1": s.time.min += 60; C.resyncNPCs(); break;
      case "h7": setH(7); break; case "h12": setH(12); break; case "h21": setH(21); break;
      case "day+1": s.time.day++; s.time.wd = (s.time.wd + 1) % 7; s.flags.holidayToday = s.time.day === 10; C.resyncNPCs(); break;
      case "pause": timePaused = !timePaused; break;
      case "money": s.money += 100; break;
      case "stats": Object.keys(s.stats).forEach(k => { s.stats[k] = 100; }); break;
      case "noclip": EX.devNoclip = !EX.devNoclip; break;
      case "vision": EX.settings.vision = EX.settings.vision === false; break;
      case "grid": showGrid = !showGrid; break;
      case "bike": if (!s.gadgets.includes("bike")) s.gadgets.push("bike"); s.riding = s.riding ? null : "bike"; break;
      case "tp": { const id = $("dv-map").value, mm = C.getMap(id); const t = mm.warps[0] ? { x: mm.warps[0].tx != null && mm.warps[0].to === id ? mm.warps[0].tx : mm.warps[0].x, y: mm.warps[0].y - 1 } : { x: 2, y: 2 }; const free = C.freeTiles(mm, t.x, t.y, 6, C.player)[0] || t; D.warp(id, free.x, free.y, "down"); break; }
      case "fw": EX.story.fireworks(30); break;
      case "school": s.time.day = 3; s.time.wd = 1; setH(7.6); D.warp("casa_terreo", 6, 4, "right"); break;
      case "holiday": s.time.day = 10; s.time.wd = 1; s.flags.holidayToday = true; setH(20.9); D.warp("rua", 14, 12, "up"); break;
      case "broken": s.broken = ["faucet", "tv", "fridge", "lamp", "radio"]; break;
      case "cheats": try { localStorage.setItem("extra.cheats", "true"); } catch (err) {} break;
      case "save": EX.game.save(); break;
      case "metro": D.warp("metropole", 108, 74, "down"); break;
      case "trash": { const P = C.player; for (let i = 0; i < 12; i++) EX.metroDebug.M().trash.push({ x: P.x + Math.round((Math.random() - .5) * 10), y: P.y + Math.round((Math.random() - .5) * 8), k: ["paper", "can", "cup", "bag"][i % 4], r: i % 4 }); break; }
      case "rep": EX.metroDebug.M().rep = 100; break;
      case "phone": EX.phone.open(); break;
      case "mgreset": try { localStorage.removeItem("extra.mgplays"); } catch (err) {} break;
      case "wipe": if (confirm("Apagar o jogo salvo?")) { try { localStorage.removeItem("extra.save2"); } catch (err) {} } break;
    }
    render();
  });
  addEventListener("keydown", e => { if (e.code === "F2") { e.preventDefault(); box.classList.toggle("hidden"); } }, true);

  // grade com coordenadas dos blocos
  function hookGrid() {
    if (!EX.core) return setTimeout(hookGrid, 200);
    EX.core.hooks.sky.push((g, cx, cy, W, H, T, m) => {
      if (!showGrid) return;
      g.save(); g.strokeStyle = "rgba(122,224,255,.35)"; g.lineWidth = 1; g.fillStyle = "rgba(122,224,255,.8)"; g.font = "9px monospace";
      const x0 = Math.floor(cx / T), y0 = Math.floor(cy / T);
      for (let y = y0; y <= y0 + Math.ceil(H / T); y++) for (let x = x0; x <= x0 + Math.ceil(W / T); x++) { g.strokeRect(x * T, y * T, T, T); if ((x + y) % 2 === 0) g.fillText(x + "," + y, x * T + 2, y * T + 10); }
      g.restore();
    });
  }
  hookGrid();
})(window.EX);
