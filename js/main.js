/* Extraordinário: menu inicial, configurações, áudio e laço principal. */
(function (EX) {
  "use strict";
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const DEFAULTS = { lang: "pt", master: 8, music: 6, sfx: 8, speed: 1, textSpeed: 1, vision: true, visionBlur: true };
  const settings = EX.settings = Object.assign({}, DEFAULTS, store.get("extra.settings", {}));
  const saveSettings = () => store.set("extra.settings", settings);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ================= Idiomas (menus) ================= */
  const LANGS = ["pt", "en", "es"];
  const T = {
    pt: {
      name: "Português", htmlLang: "pt-BR",
      press: "Pressione qualquer tecla", start: "Novo jogo", continue: "Continuar", settings: "Configurações", credits: "Créditos", back: "Voltar",
      begin: "Começar a história", nameAsk: "Como o protagonista se chama?", nameHint: "Esse é o nome que a família e os vizinhos vão usar. Você pode trocar a qualquer momento começando um novo jogo.",
      lang: "Idioma", master: "Volume geral", music: "Música", sfx: "Efeitos sonoros",
      speed: "Velocidade de caminhada", speeds: ["Calma", "Normal", "Rápida"],
      textSpeed: "Velocidade do texto", tspeeds: ["Lenta", "Normal", "Rápida"],
      fullscreen: "Tela cheia", on: "Ligado", off: "Desligado", vision: "Campo de visão", visionBlur: "Suavizar a visão (blur)",
      controls: "Controles", ctrlMove: "Andar: setas ou WASD", ctrlConfirm: "Interagir e confirmar: E, Enter ou Espaço", ctrlBack: "Voltar ou pausar: Esc",
      cred1: "Extraordinário: a vida de um garoto que nasceu com uma diferença no rosto.",
      cred2: "Feito com HTML, Canvas e Web Audio. Pixel art e música gerados no próprio jogo.",
      cred3: "Por enquanto, a história e os diálogos estão só em português."
    },
    en: {
      name: "English", htmlLang: "en",
      press: "Press any key", start: "New game", continue: "Continue", settings: "Settings", credits: "Credits", back: "Back",
      begin: "Start the story", nameAsk: "What is the main character's name?", nameHint: "Family and neighbors will call him by this name. Start a new game to change it.",
      lang: "Language", master: "Master volume", music: "Music", sfx: "Sound effects",
      speed: "Walking speed", speeds: ["Calm", "Normal", "Fast"],
      textSpeed: "Text speed", tspeeds: ["Slow", "Normal", "Fast"],
      fullscreen: "Fullscreen", on: "On", off: "Off", vision: "Field of view", visionBlur: "Smooth vision (blur)",
      controls: "Controls", ctrlMove: "Walk: arrow keys or WASD", ctrlConfirm: "Interact and confirm: E, Enter or Space", ctrlBack: "Back or pause: Esc",
      cred1: "Extraordinário: the life of a boy born with a facial difference.",
      cred2: "Made with HTML, Canvas and Web Audio. Pixel art and music are generated in the game.",
      cred3: "For now, the story and dialogue are in Portuguese only."
    },
    es: {
      name: "Español", htmlLang: "es",
      press: "Pulsa cualquier tecla", start: "Nueva partida", continue: "Continuar", settings: "Ajustes", credits: "Créditos", back: "Volver",
      begin: "Empezar la historia", nameAsk: "¿Cómo se llama el protagonista?", nameHint: "La familia y los vecinos lo llamarán así. Empieza una nueva partida para cambiarlo.",
      lang: "Idioma", master: "Volumen general", music: "Música", sfx: "Efectos de sonido",
      speed: "Velocidad al caminar", speeds: ["Tranquila", "Normal", "Rápida"],
      textSpeed: "Velocidad del texto", tspeeds: ["Lenta", "Normal", "Rápida"],
      fullscreen: "Pantalla completa", on: "Sí", off: "No", vision: "Campo de visión", visionBlur: "Suavizar la visión (blur)",
      controls: "Controles", ctrlMove: "Caminar: flechas o WASD", ctrlConfirm: "Interactuar y confirmar: E, Enter o Espacio", ctrlBack: "Volver o pausar: Esc",
      cred1: "Extraordinário: la vida de un niño que nació con una diferencia facial.",
      cred2: "Hecho con HTML, Canvas y Web Audio. El pixel art y la música se generan en el juego.",
      cred3: "Por ahora, la historia y los diálogos están solo en portugués."
    }
  };
  const t = k => (T[settings.lang] || T.pt)[k];
  function applyLanguage() {
    document.documentElement.lang = t("htmlLang");
    document.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
    renderOptions();
  }

  /* ================= Áudio ================= */
  const audio = { ctx: null, master: null, music: null, sfx: null, playing: false, nextTime: 0, timer: null };
  function initAudio() {
    if (audio.ctx) { if (audio.ctx.state === "suspended") audio.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audio.ctx = new AC();
    audio.master = audio.ctx.createGain();
    audio.music = audio.ctx.createGain();
    audio.sfx = audio.ctx.createGain();
    audio.music.connect(audio.master); audio.sfx.connect(audio.master); audio.master.connect(audio.ctx.destination);
    applyVolumes();
  }
  function applyVolumes() {
    if (!audio.ctx) return;
    audio.master.gain.value = settings.master / 10;
    audio.music.gain.value = (settings.music / 10) * 0.2;
    audio.sfx.gain.value = (settings.sfx / 10) * 0.45;
  }
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  function tone(dest, type, freq, start, dur, vol = 1, slideTo = null) {
    const c = audio.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, start);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g); g.connect(dest); o.start(start); o.stop(start + dur + 0.02);
  }
  function noise(dest, start, dur, vol = 0.5, cutoff = 1800, type = "lowpass") {
    const c = audio.ctx, len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate), data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf; f.type = type; f.frequency.value = cutoff; g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(dest); src.start(start);
  }
  const now = () => audio.ctx.currentTime;
  const ok = () => !!audio.ctx;
  EX.sfx = {
    move()   { if (ok()) tone(audio.sfx, "square", 880, now(), 0.04, 0.3); },
    select() { if (ok()) { tone(audio.sfx, "square", 660, now(), 0.06, 0.4); tone(audio.sfx, "square", 990, now() + 0.06, 0.09, 0.4); } },
    back()   { if (ok()) { tone(audio.sfx, "square", 660, now(), 0.06, 0.35); tone(audio.sfx, "square", 440, now() + 0.06, 0.08, 0.35); } },
    step()   { if (ok()) noise(audio.sfx, now(), 0.04, 0.25, 900); },
    bump()   { if (ok()) tone(audio.sfx, "triangle", 140, now(), 0.09, 0.6, 90); },
    door()   { if (ok()) { noise(audio.sfx, now(), 0.12, 0.5, 600); tone(audio.sfx, "triangle", 220, now() + 0.05, 0.1, 0.4, 160); } },
    stairs() { if (ok()) [0, 0.08, 0.16, 0.24].forEach(d => noise(audio.sfx, now() + d, 0.05, 0.35, 700)); },
    coin()   { if (ok()) { tone(audio.sfx, "square", 988, now(), 0.06, 0.4); tone(audio.sfx, "square", 1319, now() + 0.06, 0.18, 0.4); } },
    punch()  { if (ok()) { noise(audio.sfx, now(), 0.15, 0.9, 500); tone(audio.sfx, "triangle", 120, now(), 0.15, 0.8, 50); } },
    pop()    { if (ok()) tone(audio.sfx, "sine", 600, now(), 0.06, 0.25, 900); },
    blip()   { if (ok()) tone(audio.sfx, "square", 520 + Math.random() * 60, now(), 0.025, 0.12); },
    splash() { if (ok()) noise(audio.sfx, now(), 0.6, 0.45, 2500, "bandpass"); },
    brush()  { if (ok()) [0, 0.1, 0.2, 0.3].forEach(d => noise(audio.sfx, now() + d, 0.07, 0.3, 4000, "highpass")); },
    cloth()  { if (ok()) noise(audio.sfx, now(), 0.15, 0.35, 1500, "bandpass"); },
    snip()   { if (ok()) [0, 0.12].forEach(d => tone(audio.sfx, "square", 1800, now() + d, 0.03, 0.3)); },
    sleep()  { if (ok()) [72, 67, 64, 60].forEach((m, i) => tone(audio.sfx, "triangle", hz(m), now() + i * 0.18, 0.3, 0.5)); },
    bark()   { if (ok()) { tone(audio.sfx, "sawtooth", 420, now(), 0.08, 0.4, 260); tone(audio.sfx, "sawtooth", 440, now() + 0.14, 0.08, 0.4, 280); } },
    shot()   { if (ok()) { noise(audio.sfx, now(), 0.09, 0.8, 3000, "highpass"); tone(audio.sfx, "square", 200, now(), 0.06, 0.4, 60); } },
    honk()   { if (ok()) { tone(audio.sfx, "square", 392, now(), 0.22, 0.25); tone(audio.sfx, "square", 330, now(), 0.22, 0.2); } },
    crash()  { if (ok()) { noise(audio.sfx, now(), 0.5, 1, 900); noise(audio.sfx, now() + 0.05, 0.3, 0.6, 3500, "highpass"); tone(audio.sfx, "triangle", 90, now(), 0.3, 0.8, 40); } },
    siren()  { if (ok()) { tone(audio.sfx, "triangle", 880, now(), 0.3, 0.18, 660); tone(audio.sfx, "triangle", 660, now() + 0.3, 0.3, 0.18, 880); } },
    note()   { if (ok()) tone(audio.sfx, "triangle", hz(60 + [0, 2, 4, 7, 9, 12][Math.floor(Math.random() * 6)]), now(), 0.25, 0.18); },
    heart()  { if (ok()) [76, 79, 84].forEach((m, i) => tone(audio.sfx, "triangle", hz(m), now() + i * 0.08, 0.15, 0.4)); }
  };

  const BPM = 100;
  const MELODY = [
    [72, .5], [76, .5], [79, 1], [77, .5], [76, .5], [74, 1], [72, .5], [74, .5], [76, .5], [79, .5], [77, 2],
    [76, .5], [74, .5], [72, 1], [69, .5], [71, .5], [72, 1], [74, .5], [76, .5], [74, .5], [71, .5], [72, 2]
  ];
  const BASS = [48, 45, 41, 43, 48, 45, 41, 43];
  function scheduleMusic() {
    const beat = 60 / BPM;
    while (audio.nextTime < audio.ctx.currentTime + 0.3) {
      let tt = audio.nextTime;
      for (const [m, b] of MELODY) { if (m) tone(audio.music, "square", hz(m), tt, b * beat * 0.9, 0.45); tt += b * beat; }
      BASS.forEach((m, i) => {
        const s = audio.nextTime + i * 2 * beat;
        tone(audio.music, "triangle", hz(m), s, beat * 0.9, 0.9);
        tone(audio.music, "triangle", hz(m + 7), s + beat, beat * 0.8, 0.6);
      });
      audio.nextTime += 16 * beat;
    }
  }
  function startMusic() {
    if (!audio.ctx || audio.playing) return;
    audio.playing = true;
    audio.nextTime = audio.ctx.currentTime + 0.1;
    scheduleMusic();
    audio.timer = setInterval(scheduleMusic, 100);
  }

  /* ================= Telas ================= */
  const screens = {};
  document.querySelectorAll(".screen").forEach(s => { screens[s.id] = s; });
  let current = "press", wokeAt = 0, settingsReturn = "menu";
  const walkerCanvas = document.getElementById("walker");

  function show(id) {
    if (current === "game" && id !== "game") EX.game.leave();
    Object.values(screens).forEach(s => s.classList.toggle("is-on", s.id === id));
    current = id;
    walkerCanvas.style.display = id === "game" ? "none" : "block";
    document.querySelector(".version").style.display = id === "game" ? "none" : "";
    if (id === "game") { EX.game.resize(S); if (document.activeElement) document.activeElement.blur(); }
    const list = screens[id].querySelector(".menu");
    if (list) focusItem(list, 0);
    if (id === "newgame") { const inp = document.getElementById("heroName"); setTimeout(() => inp.focus(), 30); }
  }
  const items = list => [...list.querySelectorAll(".item:not([disabled])")];
  function focusItem(list, i, noFocus) {
    const all = items(list);
    if (!all.length) return;
    i = (i + all.length) % all.length;
    list.querySelectorAll(".item").forEach(b => b.classList.remove("is-active"));
    all[i].classList.add("is-active");
    if (!noFocus) all[i].focus({ preventScroll: true });
  }
  const activeIndex = list => items(list).findIndex(b => b.classList.contains("is-active"));
  function refreshContinue() { document.querySelector('[data-action="continue"]').disabled = !EX.game.hasSave(); }

  function beginNewGame() {
    const raw = document.getElementById("heroName").value.trim().replace(/\s+/g, " ").slice(0, 14);
    const name = raw || "Leo";
    EX.sfx.select();
    show("game");
    EX.game.newGame(name);
  }
  function runAction(action) {
    switch (action) {
      case "start": EX.sfx.select(); show("newgame"); break;
      case "begin": beginNewGame(); break;
      case "continue": if (EX.game.load()) { EX.sfx.select(); show("game"); } break;
      case "settings": EX.sfx.select(); settingsReturn = "menu"; show("settings"); break;
      case "credits": EX.sfx.select(); show("credits"); break;
      case "back":
        EX.sfx.back();
        if (current === "settings" && settingsReturn === "game") { show("game"); break; }
        refreshContinue(); show("menu"); break;
    }
  }
  EX.main = {
    openSettings(fromGame) { settingsReturn = fromGame ? "game" : "menu"; show("settings"); },
    toMenu() { refreshContinue(); show("menu"); }
  };

  document.querySelectorAll(".menu").forEach(list => {
    list.addEventListener("pointermove", e => {
      const b = e.target.closest(".item");
      if (b && !b.disabled && !b.classList.contains("is-active")) { focusItem(list, items(list).indexOf(b), current === "newgame"); EX.sfx.move(); }
    });
    list.addEventListener("click", e => {
      if (performance.now() - wokeAt < 400) return;
      const b = e.target.closest(".item");
      if (!b || b.disabled) return;
      if (b.dataset.opt) {
        const arrow = e.target.closest(".arrow");
        changeOption(b.dataset.opt, arrow && arrow.dataset.d === "-1" ? -1 : 1);
      } else runAction(b.dataset.action);
    });
  });
  document.getElementById("nameForm").addEventListener("submit", e => { e.preventDefault(); beginNewGame(); });

  /* ================= Configurações ================= */
  const OPTS = {
    lang: { get: () => t("name"), change: d => { settings.lang = LANGS[(LANGS.indexOf(settings.lang) + d + LANGS.length) % LANGS.length]; applyLanguage(); } },
    master: { bar: true, change: d => { settings.master = clamp(settings.master + d, 0, 10); applyVolumes(); } },
    music: { bar: true, change: d => { settings.music = clamp(settings.music + d, 0, 10); applyVolumes(); } },
    sfx: { bar: true, change: d => { settings.sfx = clamp(settings.sfx + d, 0, 10); applyVolumes(); } },
    speed: { get: () => t("speeds")[settings.speed], change: d => { settings.speed = (settings.speed + d + 3) % 3; } },
    textSpeed: { get: () => t("tspeeds")[settings.textSpeed], change: d => { settings.textSpeed = (settings.textSpeed + d + 3) % 3; } },
    fullscreen: { get: () => document.fullscreenElement ? t("on") : t("off"), change: () => toggleFullscreen() },
    vision: { get: () => settings.vision !== false ? t("on") : t("off"), change: () => { settings.vision = settings.vision === false; } },
    visionBlur: { get: () => settings.visionBlur !== false ? t("on") : t("off"), change: () => { settings.visionBlur = settings.visionBlur === false; } }
  };
  function renderOptions() {
    document.querySelectorAll("[data-opt]").forEach(btn => {
      const key = btn.dataset.opt, o = OPTS[key];
      const value = o.bar
        ? `<span class="bar" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i class="${i < settings[key] ? "on" : ""}"></i>`).join("")}</span>`
        : `<span>${o.get()}</span>`;
      btn.innerHTML = `<span class="opt-label">${t(key)}</span><span class="opt-value"><span class="arrow" data-d="-1">◀</span>${value}<span class="arrow" data-d="1">▶</span></span>`;
      btn.setAttribute("aria-label", `${t(key)}: ${o.bar ? settings[key] + "/10" : o.get()}`);
    });
  }
  function changeOption(key, d) { OPTS[key].change(d); saveSettings(); renderOptions(); EX.sfx.move(); }
  function toggleFullscreen() {
    try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) {}
  }
  document.addEventListener("fullscreenchange", () => { renderOptions(); resize(); });

  /* ================= Escala ================= */
  let S = 3;
  function resize() {
    S = clamp(Math.floor(Math.min(innerWidth, innerHeight) / 220), 2, 5);
    document.documentElement.style.setProperty("--cell", (16 * S) + "px");
    const dpr = window.devicePixelRatio || 1;
    walkerCanvas.width = Math.floor(innerWidth * dpr);
    walkerCanvas.height = Math.floor(16 * S * 2 * dpr);
    walkerCanvas.style.height = (16 * S * 2) + "px";
    EX.game.resize(S);
  }

  /* ================= Personagem andando no menu ================= */
  const menuLook = EX.art.heroLook({ hairStyle: "shaggy", hairColor: "auburn", equip: { top: "hoodie_red", pants: "jeans", shoes: "sneaker_white", hat: null, costume: null } });
  const walker = { col: -2, from: -2, t: 0, steps: 0 };
  function drawWalker(dt) {
    const g = walkerCanvas.getContext("2d"), dpr = window.devicePixelRatio || 1, cell = 16 * S;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, innerWidth, cell * 2);
    const cols = Math.ceil(innerWidth / cell) + 2;
    walker.t += dt / 0.32;
    if (walker.t >= 1) { walker.t = 0; walker.from = walker.col; walker.col++; walker.steps++; if (walker.col > cols) { walker.col = -2; walker.from = -2; } }
    const x = (walker.from + (walker.col - walker.from) * walker.t) * cell;
    const f = walker.col === walker.from ? 0 : (walker.t < .5 ? (walker.steps % 2 ? 1 : 3) : 2);
    const spr = EX.art.sprite(menuLook, "right", f);
    g.fillStyle = "rgba(31,43,77,.14)";
    g.beginPath(); g.ellipse(x + 8 * S, cell * 2 - 2 * S, 6 * S, 1.6 * S, 0, 0, Math.PI * 2); g.fill();
    g.drawImage(spr, x, cell * 2 - 2 * S - spr.height * S, 16 * S, spr.height * S);
    // a cachorra vem atrás
    const dx = x - cell * 1.2, dog = EX.art.dog(walker.steps % 2, false);
    g.drawImage(dog, dx, cell * 2 - 2 * S - dog.height * S, 16 * S, dog.height * S);
  }

  /* ================= Entrada ================= */
  function wake() {
    if (current !== "press") return;
    wokeAt = performance.now();
    initAudio(); startMusic(); EX.sfx.select();
    refreshContinue(); show("menu");
  }
  addEventListener("pointerdown", () => { initAudio(); wake(); });

  const KEYDIR = { ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right" };
  addEventListener("keydown", e => {
    if (current === "press") { e.preventDefault(); wake(); return; }
    if (current === "game") { EX.game.keydown(e); return; }
    if (current === "newgame" && document.activeElement && document.activeElement.id === "heroName") {
      if (e.code === "Escape") runAction("back");
      if (e.code === "ArrowDown") { e.preventDefault(); focusItem(screens.newgame.querySelector(".menu"), 0); }
      return;
    }
    const list = screens[current].querySelector(".menu");
    if (!list) return;
    const dir = KEYDIR[e.code], i = activeIndex(list), active = items(list)[i];
    if (dir === "up" || dir === "down") {
      e.preventDefault();
      if (current === "newgame" && dir === "up" && i === 0) { document.getElementById("heroName").focus(); return; }
      focusItem(list, i + (dir === "down" ? 1 : -1)); EX.sfx.move();
    } else if ((dir === "left" || dir === "right") && active && active.dataset.opt) {
      e.preventDefault(); changeOption(active.dataset.opt, dir === "right" ? 1 : -1);
    } else if (e.code === "Enter" || e.code === "Space") {
      e.preventDefault();
      if (active) active.dataset.opt ? changeOption(active.dataset.opt, 1) : runAction(active.dataset.action);
    } else if (e.code === "Escape" && current !== "menu") runAction("back");
  });
  addEventListener("keyup", e => { if (current === "game") EX.game.keyup(e); });
  addEventListener("blur", () => { ["up", "down", "left", "right"].forEach(d => EX.game.release(d)); });

  document.querySelectorAll(".dpad button").forEach(b => {
    const d = b.dataset.dir;
    b.addEventListener("pointerdown", e => { e.preventDefault(); EX.game.press(d); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, () => EX.game.release(d)));
  });
  document.querySelectorAll(".actbtns button").forEach(b => {
    b.addEventListener("pointerdown", e => { e.preventDefault(); if (b.dataset.act === "e") EX.game.action(); else if (b.dataset.act === "b") EX.game.keydown({ code: "KeyB", preventDefault() {} }); else if (b.dataset.act === "c") EX.game.keydown({ code: "KeyC", preventDefault() {} }); else EX.game.escape(); });
  });

  /* ================= Laço ================= */
  let last = performance.now();
  function loop(t) {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    try {
      if (current === "game") EX.game.frame(dt);
      else drawWalker(dt);
    } catch (err) { console.error(err); }
    requestAnimationFrame(loop);
  }
  addEventListener("resize", resize);
  applyLanguage();
  refreshContinue();
  resize();
  requestAnimationFrame(loop);
})(window.EX);
