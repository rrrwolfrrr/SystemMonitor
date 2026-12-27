/* SystemMonitor theme package: НОВЫЙ ГОД — гирляндная ночь.
   Зимняя ночная палитра (снег, хвоя, золото), каждая карточка опутана
   по контуру гирляндой с разноцветными лампочками, которые горят,
   мигают и переливаются. Плюс карточка «🎄 Ёлка»:canvas-движок рисует
   ёлку в 11 стилях (пиксельная, ретро-футуризм, киберпанк, космос,
   ретро, модерн, готика, фантастика, древний стиль, лёд, голограмма)
   и падающий снег. Кнопка «⚙» в заголовке карточки —
   настройки: выбор стиля и своя надпись (хранятся в localStorage).
   Карточку «Ёлка» можно перетаскивать за заголовок и менять размер
   за правый нижний угол — позиция и размер сохраняются.
   Импорт: «Темы оформления» → «темы проекта» → выбрать файл. */
(function (global) {
  "use strict";

  var THEME_CSS = `/* ================= НОВЫЙ ГОД — гирляндная ночь ================= */
:root,
body,
body.dark {
  --bg: #050f1e !important;
  --window-bg: rgba(6, 18, 30, 0.92) !important;
  --card-bg: rgba(8, 28, 26, 0.92) !important;
  --text: #eaf6ff !important;
  --muted: #8fb4d4 !important;
  --border-light: #1e5c40 !important;
  --border-dark: #04101c !important;
  --accent: #ffd166 !important;
  --danger: #ff4d5e !important;
  --warning: #ffb03d !important;
  --ok: #58e089 !important;
  --line: #14384f !important;
}

body {
  background-color: #050f1e !important;
  background-image:
    radial-gradient(90% 40% at 50% -8%, rgba(120, 190, 255, 0.10) 0%, rgba(0,0,0,0) 60%),
    radial-gradient(40% 30% at 12% 100%, rgba(20, 90, 60, 0.18) 0%, rgba(0,0,0,0) 70%),
    radial-gradient(40% 30% at 88% 100%, rgba(90, 20, 30, 0.14) 0%, rgba(0,0,0,0) 70%) !important;
}

/* ---------- Гирлянда по контуру каждой карточки ----------
   ::before — верхняя и нижняя дорожки лампочек,
   ::after  — левая и правая. Пунктир из radial-gradient-кружков,
   зелёная «проводка» — отдельный слой linear-gradient.
   Анимации: nyHue — переливание цветов, nyBlinkA/B — мигание
   (противофазные, чтобы дорожки мерцали вразнобой). */
@keyframes nyHue { to { filter: hue-rotate(360deg); } }
@keyframes nyBlinkA { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
@keyframes nyBlinkB { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }

/* Карточки борда живут на position:absolute (задаёт движок раскладки
   smFlowReflow). Здесь position НЕ трогаем: override на relative
   сбивал плотную раскладку слева направо и разбрасывал карточки
   «лесенкой». ::before/::after с inset:0 привязываются и к absolute. */
.card { position: absolute; }

.card::before,
.card::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 7;
  border-radius: inherit;
}

.card::before {
  background-image:
    radial-gradient(circle 2.6px at 7px 5px,  #ff4054 55%, transparent 65%),
    radial-gradient(circle 2.6px at 21px 5px, #ffd24a 55%, transparent 65%),
    radial-gradient(circle 2.6px at 35px 5px, #43ff7c 55%, transparent 65%),
    radial-gradient(circle 2.6px at 49px 5px, #45c8ff 55%, transparent 65%),
    radial-gradient(circle 2.6px at 63px 5px, #ff6ae0 55%, transparent 65%),
    radial-gradient(circle 2.6px at 77px 5px, #ffa53d 55%, transparent 65%),
    radial-gradient(circle 2.6px at 7px 5px,  #ff4054 55%, transparent 65%),
    radial-gradient(circle 2.6px at 21px 5px, #ffd24a 55%, transparent 65%),
    radial-gradient(circle 2.6px at 35px 5px, #43ff7c 55%, transparent 65%),
    radial-gradient(circle 2.6px at 49px 5px, #45c8ff 55%, transparent 65%),
    radial-gradient(circle 2.6px at 63px 5px, #ff6ae0 55%, transparent 65%),
    radial-gradient(circle 2.6px at 77px 5px, #ffa53d 55%, transparent 65%),
    linear-gradient(rgba(13, 107, 52, 0.9), rgba(13, 107, 52, 0.9)),
    linear-gradient(rgba(13, 107, 52, 0.9), rgba(13, 107, 52, 0.9));
  background-size:
    84px 10px, 84px 10px, 84px 10px, 84px 10px, 84px 10px, 84px 10px,
    84px 10px, 84px 10px, 84px 10px, 84px 10px, 84px 10px, 84px 10px,
    100% 2px, 100% 2px;
  background-position:
    0 0, 0 0, 0 0, 0 0, 0 0, 0 0,
    0 100%, 0 100%, 0 100%, 0 100%, 0 100%, 0 100%,
    0 4px, 0 calc(100% - 5px);
  background-repeat: repeat-x, repeat-x, repeat-x, repeat-x, repeat-x, repeat-x,
    repeat-x, repeat-x, repeat-x, repeat-x, repeat-x, repeat-x,
    no-repeat, no-repeat;
  animation: nyHue 14s linear infinite, nyBlinkA 1.9s ease-in-out infinite;
}

.card::after {
  background-image:
    radial-gradient(circle 2.6px at 5px 7px,  #45c8ff 55%, transparent 65%),
    radial-gradient(circle 2.6px at 5px 21px, #ff6ae0 55%, transparent 65%),
    radial-gradient(circle 2.6px at 5px 35px, #ffa53d 55%, transparent 65%),
    radial-gradient(circle 2.6px at 5px 49px, #ff4054 55%, transparent 65%),
    radial-gradient(circle 2.6px at 5px 63px, #ffd24a 55%, transparent 65%),
    radial-gradient(circle 2.6px at 5px 77px, #43ff7c 55%, transparent 65%),
    radial-gradient(circle 2.6px at 5px 7px,  #45c8ff 55%, transparent 65%),
    radial-gradient(circle 2.6px at 5px 21px, #ff6ae0 55%, transparent 65%),
    radial-gradient(circle 2.6px at 5px 35px, #ffa53d 55%, transparent 65%),
    radial-gradient(circle 2.6px at 5px 49px, #ff4054 55%, transparent 65%),
    radial-gradient(circle 2.6px at 5px 63px, #ffd24a 55%, transparent 65%),
    radial-gradient(circle 2.6px at 5px 77px, #43ff7c 55%, transparent 65%),
    linear-gradient(rgba(13, 107, 52, 0.9), rgba(13, 107, 52, 0.9)),
    linear-gradient(rgba(13, 107, 52, 0.9), rgba(13, 107, 52, 0.9));
  background-size:
    10px 84px, 10px 84px, 10px 84px, 10px 84px, 10px 84px, 10px 84px,
    10px 84px, 10px 84px, 10px 84px, 10px 84px, 10px 84px, 10px 84px,
    2px 100%, 2px 100%;
  background-position:
    0 0, 0 0, 0 0, 0 0, 0 0, 0 0,
    100% 0, 100% 0, 100% 0, 100% 0, 100% 0, 100% 0,
    4px 0, calc(100% - 5px) 0;
  background-repeat: repeat-y, repeat-y, repeat-y, repeat-y, repeat-y, repeat-y,
    repeat-y, repeat-y, repeat-y, repeat-y, repeat-y, repeat-y,
    no-repeat, no-repeat;
  animation: nyHue 14s linear infinite reverse, nyBlinkB 2.6s ease-in-out infinite;
}

/* ---------- Карточка «Ёлка» (canvas + настройки) ---------- */
#nyTreeCard { overflow: hidden; }
#nyTreeCard .ny-tree-wrap {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  height: 100%;
  padding: 2px;
  box-sizing: border-box;
}
#nyTreeCard .ny-tree-canvas {
  width: 100%;
  flex: 1 1 auto;
  min-height: 0;
  display: block;
}
#nyTreeCard .ny-tree-gear {
  margin-left: auto;
  cursor: pointer;
  opacity: 0.75;
  font-size: 14px;
  line-height: 1;
  padding: 2px 5px;
  border-radius: 6px;
  user-select: none;
}
#nyTreeCard .ny-tree-gear:hover { opacity: 1; background: rgba(255, 255, 255, 0.08); }
/* Перетаскивание за заголовок и изменение размера за угол */
#nyTreeCard .card-header { cursor: grab; touch-action: none; user-select: none; }
#nyTreeCard.nya-dragging .card-header { cursor: grabbing; }
#nyTreeCard.nya-dragging { opacity: 0.9; }
#nyTreeCard .ny-tree-resizer {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 18px;
  height: 18px;
  cursor: nwse-resize;
  touch-action: none;
  z-index: 5;
  background: linear-gradient(135deg, transparent 50%, rgba(255, 210, 74, 0.55) 50%);
  border-bottom-right-radius: 10px;
}
#nyTreeCard .ny-tree-resizer:hover {
  background: linear-gradient(135deg, transparent 50%, rgba(255, 210, 74, 0.9) 50%);
}
#nyTreeSettings {
  position: fixed;
  inset: 0;
  z-index: 10000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(2, 8, 16, 0.66);
  backdrop-filter: blur(2px);
}
#nyTreeSettings .ny-set-box {
  width: 290px;
  max-width: 92vw;
  background: #0a1c2e;
  border: 1px solid #1e5c40;
  border-radius: 12px;
  padding: 14px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.55);
  color: var(--text);
}
#nyTreeSettings .ny-set-title { font-weight: 700; margin-bottom: 10px; color: var(--accent); }
#nyTreeSettings label { display: block; font-size: 12px; color: var(--muted); margin: 8px 0 4px; }
#nyTreeSettings select,
#nyTreeSettings input {
  width: 100%;
  box-sizing: border-box;
  background: #071426;
  color: #eaf6ff;
  border: 1px solid #1e5c40;
  border-radius: 8px;
  padding: 6px 8px;
  font-size: 13px;
}
#nyTreeSettings .ny-set-row { display: flex; gap: 8px; margin-top: 12px; }
#nyTreeSettings button {
  flex: 1;
  border: 0;
  border-radius: 8px;
  padding: 7px 10px;
  font-size: 13px;
  cursor: pointer;
}
#nyTreeSettings .ny-set-save { background: #ffd166; color: #20180a; font-weight: 700; }
#nyTreeSettings .ny-set-cancel { background: #17324a; color: #cfe6ff; }

/* ---------- Падающий снег ---------- */
#nySnow {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 9998;
  opacity: 0.55;
  background-image:
    radial-gradient(2.2px 2.2px at 22px 34px, rgba(255,255,255,0.95), transparent 70%),
    radial-gradient(1.6px 1.6px at 120px 90px, rgba(255,255,255,0.8), transparent 70%),
    radial-gradient(2.6px 2.6px at 210px 20px, rgba(255,255,255,0.9), transparent 70%),
    radial-gradient(1.4px 1.4px at 300px 140px, rgba(255,255,255,0.75), transparent 70%),
    radial-gradient(2px 2px at 60px 180px, rgba(255,255,255,0.85), transparent 70%),
    radial-gradient(1.8px 1.8px at 260px 220px, rgba(255,255,255,0.8), transparent 70%);
  background-size: 340px 260px, 340px 260px, 340px 260px, 340px 260px, 340px 260px, 340px 260px;
  animation: nySnowFall 26s linear infinite;
}
@keyframes nySnowFall {
  from { background-position: 0 -260px, 40px -200px, -60px -120px, 90px -300px, 10px -60px, -30px -180px; }
  to { background-position: 0 260px, 40px 320px, -60px 400px, 90px 220px, 10px 460px, -30px 340px; }
}
`;

  /* ---------- Движок ёлки: стили, настройки, помощники ---------- */
  var BULB_COLORS = ["#ff4054", "#ffd24a", "#43ff7c", "#45c8ff", "#ff6ae0", "#ffa53d"];
  var NY_TREE_SETTINGS_KEY = "systemMonitorNyTreeSettings.v1";

  function nyLoadSettings() {
    var s = { style: "pixel", text: "", l: null, t: null, w: null, h: null };
    try {
      var raw = global.localStorage.getItem(NY_TREE_SETTINGS_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p && typeof p.style === "string") s.style = p.style;
        if (p && typeof p.text === "string") s.text = p.text;
        /* Позиция и размер карточки (задаёт пользователь перетаскиванием/ресайзом) */
        if (p && isFinite(p.l)) s.l = Math.round(p.l);
        if (p && isFinite(p.t)) s.t = Math.round(p.t);
        if (p && isFinite(p.w) && p.w >= 180) s.w = Math.round(p.w);
        if (p && isFinite(p.h) && p.h >= 220) s.h = Math.round(p.h);
      }
    } catch (e) { /* игнорируем */ }
    return s;
  }

  function nySaveSettings(s) {
    try { global.localStorage.setItem(NY_TREE_SETTINGS_KEY, JSON.stringify(s)); } catch (e) { /* игнорируем */ }
  }

  /* Частичное обновление настроек — не затирая позицию/размер,
     которые сохраняются при перетаскивании и ресайзе карточки. */
  function nyPatchSettings(patch) {
    var s = nyLoadSettings();
    for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) s[k] = patch[k];
    nySaveSettings(s);
  }

  /* Детерминированный псевдослучай по сиду — чтобы игрушки и снег
     не «прыгали» между кадрами при перерисовке. */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function vGrad(ctx, y0, y1, stops) {
    var g = ctx.createLinearGradient(0, y0, 0, y1);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    return g;
  }

  function star5(ctx, x, y, r, fill, glow) {
    ctx.save();
    if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 8; }
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var ang = -Math.PI / 2 + i * Math.PI / 5;
      var rr = (i % 2 === 0) ? r : r * 0.45;
      var px = x + Math.cos(ang) * rr, py = y + Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
  }

  function dot(ctx, x, y, r, color, glow) {
    ctx.save();
    if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 6; }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 6.2832);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  /* Пользовательская надпись снизу карточки; цвет — из стиля. */
  function drawCaption(ctx, W, H, def, text) {
    if (!text) return;
    ctx.save();
    ctx.font = "700 " + Math.max(11, Math.round(H * 0.045)) + "px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    var maxW = W - 12;
    var guard = 60;
    while (ctx.measureText(text).width > maxW && text.length > 0 && guard--) {
      text = text.slice(0, -1);
    }
    if (def.capGlow) { ctx.shadowColor = def.capGlow; ctx.shadowBlur = 8; }
    ctx.fillStyle = def.capColor || "#ffd166";
    ctx.fillText(text, W / 2, H - 6);
    ctx.restore();
  }

  var TREE_STYLES = [
    { id: "pixel", name: "Пиксельная", draw: drawPixel, capColor: "#ffd24a", capGlow: "rgba(255,210,74,0.8)" },
    { id: "retrofut", name: "Ретро-футуризм", draw: drawRetrofut, capColor: "#45e6ff", capGlow: "rgba(69,230,255,0.8)" },
    { id: "cyber", name: "Киберпанк", draw: drawCyber, capColor: "#ff4fd8", capGlow: "rgba(255,79,216,0.8)" },
    { id: "space", name: "Космическая", draw: drawSpace, capColor: "#bcd8ff", capGlow: "rgba(150,190,255,0.8)" },
    { id: "retro", name: "Ретро 70-х", draw: drawRetro, capColor: "#ffb03d", capGlow: "rgba(255,176,61,0.8)" },
    { id: "modern", name: "Модерн", draw: drawModern, capColor: "#d8b45a", capGlow: "rgba(216,180,90,0.8)" },
    { id: "gothic", name: "Готическая", draw: drawGothic, capColor: "#b58aff", capGlow: "rgba(138,90,223,0.8)" },
    { id: "fantasy", name: "Фантастика", draw: drawFantasy, capColor: "#a0e0ff", capGlow: "rgba(160,224,255,0.8)" },
    { id: "ancient", name: "Древний стиль", draw: drawAncient, capColor: "#ffce54", capGlow: "rgba(255,206,84,0.8)" },
    { id: "ice", name: "Ледяная", draw: drawIce, capColor: "#dff2ff", capGlow: "rgba(154,216,255,0.9)" },
    { id: "holo", name: "Голограмма", draw: drawHolo, capColor: "#7fe0ff", capGlow: "rgba(90,208,255,0.9)" }
  ];

  function renderTreeFrame(now) {
    var canvas = document.getElementById("nyTreeCanvas");
    if (!canvas) return;
    var wrap = canvas.parentNode;
    var W = Math.max(60, wrap.clientWidth || 256);
    var H = Math.max(80, wrap.clientHeight || 280);
    var dpr = global.devicePixelRatio || 1;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    }
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var s = nyLoadSettings();
    var def = TREE_STYLES[0], i;
    for (i = 0; i < TREE_STYLES.length; i++) if (TREE_STYLES[i].id === s.style) def = TREE_STYLES[i];
    try {
      ctx.clearRect(0, 0, W, H);
      def.draw(ctx, W, H, now / 1000);
      drawCaption(ctx, W, H, def, s.text || "");
    } catch (e) { /* кадр с ошибкой пропускаем */ }
    ctx.restore();
  }

  /* Модальное окно настроек: стиль + своя надпись. */
  function openTreeSettings() {
    if (document.getElementById("nyTreeSettings")) return;
    var s = nyLoadSettings();
    var ov = document.createElement("div");
    ov.id = "nyTreeSettings";
    var box = document.createElement("div");
    box.className = "ny-set-box";
    var title = document.createElement("div");
    title.className = "ny-set-title";
    title.textContent = "🎄 Настройки ёлки";
    var l1 = document.createElement("label");
    l1.textContent = "Стиль ёлки";
    var sel = document.createElement("select");
    TREE_STYLES.forEach(function (st) {
      var o = document.createElement("option");
      o.value = st.id;
      o.textContent = st.name;
      sel.appendChild(o);
    });
    sel.value = s.style;
    var l2 = document.createElement("label");
    l2.textContent = "Своя надпись (снизу карточки)";
    var inp = document.createElement("input");
    inp.type = "text";
    inp.maxLength = 48;
    inp.placeholder = "Например: С Новым годом!";
    inp.value = s.text || "";
    var row = document.createElement("div");
    row.className = "ny-set-row";
    var save = document.createElement("button");
    save.className = "ny-set-save";
    save.textContent = "Сохранить";
    var cancel = document.createElement("button");
    cancel.className = "ny-set-cancel";
    cancel.textContent = "Отмена";
    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); }
    save.addEventListener("click", function () {
      nyPatchSettings({ style: sel.value, text: inp.value.trim() });
      close();
      renderTreeFrame(performance.now());
    });
    cancel.addEventListener("click", close);
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    row.appendChild(save);
    row.appendChild(cancel);
    box.appendChild(title);
    box.appendChild(l1);
    box.appendChild(sel);
    box.appendChild(l2);
    box.appendChild(inp);
    box.appendChild(row);
    ov.appendChild(box);
    document.body.appendChild(ov);
  }

  /* ---------- Перетаскивание и изменение размера карточки «Ёлка» ----------
     Реализованы внутри темы (makeDraggable/makeResizable дашборда —
     приватные функции его модуля и отсюда недоступны). Позиция кратна
     шагу сетки, поэтому placeTreeCard()/smFlowReflow() её уважают. */
  function nyPersistTreeGeometry(card) {
    nyPatchSettings({
      l: parseFloat(card.style.left) || 0,
      t: parseFloat(card.style.top) || 0,
      w: card.offsetWidth || 260,
      h: card.offsetHeight || 340
    });
    nySyncPinnedLayout(card);
  }

  /* Поднимаем карточку ёлки над остальными — как bringToFront() дашборда:
     z остальных карточек может доходить до 4000 после перетаскиваний,
     а у ёлки было захардкожено «3», поэтому она оказывалась «под карточками». */
  function nyBringToFront(card) {
    var grid = nyGridOf(card);
    var maxZ = 1;
    if (grid) {
      var cards = grid.querySelectorAll(".card");
      for (var i = 0; i < cards.length; i++) {
        var z = parseInt(cards[i].style.zIndex, 10);
        if (isFinite(z) && z > maxZ) maxZ = z;
      }
    }
    card.style.zIndex = String(Math.min(4000, maxZ + 1));
  }

  /* Помечаем карточку «Ёлка» закреплённой (pinned) в layout-хранилищах
     дашборда. smFlowLayoutReflow() закреплённые карточки не перекладывает
     (при изменении ширины борда, gapFix и т.п.), а saveLayout() сохраняет
     признак pinned. Ключи совпадают с dashboard.html; без этого flow-движок
     считал карточку безымянной (layoutKey=undefined) и «сбрасывал» её позицию. */
  function nySyncPinnedLayout(card) {
    try {
      var entry = {
        left: Math.round(parseFloat(card.style.left) || 0),
        top: Math.round(parseFloat(card.style.top) || 0),
        width: Math.round(card.offsetWidth || 260),
        height: Math.round(card.offsetHeight || 340),
        z: parseInt(card.style.zIndex, 10) || 1,
        pinned: true
      };
      /* 1) systemMonitorDashboardTabs.v1 — loadLayout() сначала читает layout
            активной вкладки, поэтому обновляем layout у всех вкладок. */
      var tabsKey = "systemMonitorDashboardTabs.v1";
      var tabsRaw = global.localStorage.getItem(tabsKey);
      if (tabsRaw) {
        var tabs = JSON.parse(tabsRaw);
        if (Object.prototype.toString.call(tabs) === "[object Array]" && tabs.length) {
          var changed = false;
          for (var i = 0; i < tabs.length; i++) {
            if (tabs[i] && tabs[i].layout && typeof tabs[i].layout === "object") {
              tabs[i].layout.nyTreeCard = entry;
              changed = true;
            }
          }
          if (changed) global.localStorage.setItem(tabsKey, JSON.stringify(tabs));
        }
      }
      /* 2) systemMonitorDashboardLayout.v2 — запасной вариант loadLayout(). */
      var layoutKey = "systemMonitorDashboardLayout.v2";
      var lay = {};
      try {
        var raw2 = global.localStorage.getItem(layoutKey);
        if (raw2) lay = JSON.parse(raw2) || {};
      } catch (e2) { lay = {}; }
      lay.nyTreeCard = entry;
      global.localStorage.setItem(layoutKey, JSON.stringify(lay));
    } catch (e) { /* игнорируем */ }
  }

  function nyGridOf(card) {
    var g = document.getElementById("grid");
    return g || (card && card.parentNode) || null;
  }

  function nyAttachTreeInteractions(card) {
    var header = card.querySelector(".card-header");
    if (!header) return;

    /* Сохранённая позиция/размер — применяются при создании карточки. */
    var sv = nyLoadSettings();
    if (sv.l !== null) card.style.left = sv.l + "px";
    if (sv.t !== null) card.style.top = sv.t + "px";
    if (sv.w !== null) card.style.width = sv.w + "px";
    if (sv.h !== null) card.style.height = sv.h + "px";

    /* --- Перетаскивание за заголовок: та же логика, что makeDraggable()
       дашборда — живой снап к выбранной сетке, поправка на zoom борда,
       клампы в пределах board и автоскролл у краёв. --- */
    var drag = null;
    function nyDragTo(e) {
      if (!drag) return;
      var board = document.getElementById("grid");
      var z = nyBoardScale();
      var scrollDelta = (board ? board.scrollTop : 0) - drag.scroll0;
      var nl = nySnapValue(drag.sl + (e.clientX - drag.sx) / z);
      var nt = nySnapValue(drag.st + (e.clientY - drag.sy) / z + scrollDelta);
      /* Как у нативных карточек: слева не уходим за 0 и не дальше, чем
         позволяет ширина борда; сверху — не выше 0. */
      var maxLeft = board ? Math.max(0, (board.clientWidth || 0) - card.offsetWidth) : nl;
      card.style.left = Math.max(0, Math.min(maxLeft, nl)) + "px";
      card.style.top = Math.max(0, nt) + "px";
    }
    header.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      if (e.target && e.target.closest && e.target.closest(".ny-tree-gear")) return;
      e.preventDefault();
      card._nyBusy = true; /* не даём placeTreeCard() трогать карточку во время перетаскивания */
      nyBringToFront(card);
      drag = {
        sx: e.clientX, sy: e.clientY,
        sl: card.offsetLeft, st: card.offsetTop,
        scroll0: (document.getElementById("grid") || {}).scrollTop || 0
      };
      card.classList.add("nya-dragging");
      try { header.setPointerCapture(e.pointerId); } catch (err) { /* игнорируем */ }
    });
    header.addEventListener("pointermove", function (e) {
      if (!drag) return;
      nyDragTo(e);
      /* Автоскролл борда у верхнего/нижнего края — как в onMove() дашборда. */
      var board = document.getElementById("grid");
      if (board && board.getBoundingClientRect) {
        var rect = board.getBoundingClientRect();
        var edge = Math.min(48, rect.height / 3), scrollStep = 0;
        if (e.clientY < rect.top + edge && board.scrollTop > 0)
          scrollStep = -Math.max(4, Math.ceil((edge - (e.clientY - rect.top)) / 2));
        else if (e.clientY > rect.bottom - edge && board.scrollTop + board.clientHeight < board.scrollHeight)
          scrollStep = Math.max(4, Math.ceil((edge - (rect.bottom - e.clientY)) / 2));
        if (scrollStep) { board.scrollTop += scrollStep; nyDragTo(e); }
      }
    });
    function nyEndDrag() {
      if (!drag) return;
      drag = null;
      card._nyBusy = false;
      card.classList.remove("nya-dragging");
      nyPersistTreeGeometry(card);
    }
    header.addEventListener("pointerup", nyEndDrag);
    header.addEventListener("pointercancel", nyEndDrag);

    /* --- Изменение размера за правый нижний угол: живой снап к выбранной
       сетке и поправка на zoom борда — как makeResizable() дашборда. --- */
    var resizer = document.createElement("div");
    resizer.className = "ny-tree-resizer";
    resizer.title = "Потяните, чтобы изменить размер";
    card.appendChild(resizer);
    var rs = null;
    function nyResizeTo(e) {
      if (!rs) return;
      var z = nyBoardScale();
      var dx = (e.clientX - rs.x) / z, dy = (e.clientY - rs.y) / z;
      var w = nySnapValue(rs.w + dx), h = nySnapValue(rs.h + dy);
      if (w < 220) w = 220; /* нативные минимумы makeResizable(): minW/minH */
      if (h < 140) h = 140;
      var board = document.getElementById("grid");
      if (board) {
        var avail = board.clientWidth || 0;
        if (avail && (parseFloat(card.style.left) || 0) + w > avail) w = Math.max(220, avail - (parseFloat(card.style.left) || 0));
      }
      card.style.width = w + "px";
      card.style.height = h + "px";
    }
    resizer.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      e.preventDefault();
      e.stopPropagation();
      card._nyBusy = true; /* не даём placeTreeCard() трогать карточку во время ресайза */
      nyBringToFront(card);
      rs = { x: e.clientX, y: e.clientY, w: card.offsetWidth, h: card.offsetHeight };
      card.classList.add("nya-dragging");
      try { resizer.setPointerCapture(e.pointerId); } catch (err) { /* игнорируем */ }
    });
    resizer.addEventListener("pointermove", nyResizeTo);
    function nyEndResize() {
      if (!rs) return;
      rs = null;
      card._nyBusy = false;
      card.classList.remove("nya-dragging");
      nyPersistTreeGeometry(card);
      renderTreeFrame(performance.now());
    }
    resizer.addEventListener("pointerup", nyEndResize);
    resizer.addEventListener("pointercancel", nyEndResize);
  }

  function buildTreeCard() {
    var card = document.createElement("section");
    card.className = "card";
    card.id = "nyTreeCard";
    /* Ключ раскладки — чтобы saveLayout()/smFlowLayoutReflow() дашборда
       узнавали карточку (без него ключ = undefined и позицию «сбрасывало»). */
    card.dataset.layoutKey = "nyTreeCard";
    card.style.left = "20px";
    card.style.top = "20px";
    card.style.width = "260px";
    card.style.height = "340px";
    /* Ставим сразу поверх всех карточек (а не «3»), иначе при первом
       включении темы ёлка оказывалась под уже поднятыми карточками. */
    var hostGrid = document.getElementById("grid");
    var maxZ = 2;
    if (hostGrid) {
      var hc = hostGrid.querySelectorAll(".card");
      for (var zi = 0; zi < hc.length; zi++) {
        var zz = parseInt(hc[zi].style.zIndex, 10);
        if (isFinite(zz) && zz > maxZ) maxZ = zz;
      }
    }
    card.style.zIndex = String(Math.min(4000, maxZ + 1));
    var header = document.createElement("div");
    header.className = "card-header";
    var icon = document.createElement("span");
    icon.className = "icon";
    icon.textContent = "🎄";
    var title = document.createElement("span");
    title.className = "title";
    title.textContent = "Ёлка";
    var gear = document.createElement("span");
    gear.className = "ny-tree-gear";
    gear.textContent = "⚙️";
    gear.title = "Настройки ёлки";
    gear.addEventListener("click", function (e) {
      e.stopPropagation();
      openTreeSettings();
    });
    header.appendChild(icon);
    header.appendChild(title);
    header.appendChild(gear);
    var body = document.createElement("div");
    body.className = "card-body";
    var wrap = document.createElement("div");
    wrap.className = "ny-tree-wrap";
    var canvas = document.createElement("canvas");
    canvas.id = "nyTreeCanvas";
    canvas.className = "ny-tree-canvas";
    wrap.appendChild(canvas);
    body.appendChild(wrap);
    card.appendChild(header);
    card.appendChild(body);
    nyAttachTreeInteractions(card);
    return card;
  }

  /* ---------- 1. Пиксельная ёлка (как в референсе) ---------- */
  function pixelStar(ctx, x, y, u, color, glow) {
    /* Звезда из пикселей: симметричный крест-ромб */
    var pat = [
      "..X..",
      ".XXX.",
      "XXXXX",
      ".XXX.",
      "X.X.X"
    ];
    ctx.save();
    if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = 10; }
    ctx.fillStyle = color;
    var oy = y - pat.length * u / 2;
    for (var r = 0; r < pat.length; r++) {
      for (var c = 0; c < 5; c++) {
        if (pat[r][c] === "X")
          ctx.fillRect(Math.round(x - 2.5 * u + c * u), Math.round(oy + r * u), u, u);
      }
    }
    ctx.restore();
  }

  function drawPixel(ctx, W, H, t) {
    var cx = W / 2;
    var u = Math.max(3, Math.round(Math.min(W / 44, H / 54)));
    var i, j;

    /* Снег на фоне — падающие пиксели */
    var rng = mulberry32(20261);
    for (i = 0; i < 46; i++) {
      var sx = rng() * W;
      var sy = (rng() * H + t * (8 + rng() * 10)) % H;
      var a = 0.12 + 0.35 * Math.abs(Math.sin(t * 1.3 + i));
      ctx.fillStyle = "rgba(255,255,255," + a.toFixed(2) + ")";
      ctx.fillRect(Math.round(sx), Math.round(sy), u * 0.5, u * 0.5);
    }

    var treeTop = H * 0.17, treeBot = H * 0.74;
    var rows = Math.max(8, Math.floor((treeBot - treeTop) / u));
    var maxHalf = W * 0.34;

    /* Ярусы хвои: ступенчатый треугольник с «зубчатым» краем */
    for (j = 0; j < rows; j++) {
      var y = treeTop + j * u;
      var frac = (j + 1) / rows;
      var hw = Math.floor((frac * maxHalf) / u) * u;
      /* волнистый низ ярусов — раз в 7 рядов сужаем на 2 пикселя */
      if (j % 7 >= 5 && j > 2) hw = Math.max(u, hw - u * 2);
      if (hw <= 0) continue;
      var shade = (j % 2 === 0) ? "#0e6b38" : "#0c5c30";
      ctx.fillStyle = shade;
      ctx.fillRect(Math.round(cx - hw), Math.round(y), hw * 2, u);
      /* тёмная обводка по бокам для объёма */
      ctx.fillStyle = "#083a20";
      ctx.fillRect(Math.round(cx - hw), Math.round(y), u, u);
      ctx.fillRect(Math.round(cx + hw - u), Math.round(y), u, u);
      /* ближки хвои */
      if (j % 3 === 1 && hw > u * 3) {
        ctx.fillStyle = "#17944e";
        ctx.fillRect(Math.round(cx - hw + u * 2), Math.round(y), u, u);
        ctx.fillRect(Math.round(cx + hw - u * 3), Math.round(y + u), u, u);
      }
    }

    /* Ствол */
    ctx.fillStyle = "#6b3f23";
    ctx.fillRect(Math.round(cx - u * 1.5), Math.round(treeBot), u * 3, u * 4);
    ctx.fillStyle = "#4a2a16";
    ctx.fillRect(Math.round(cx - u * 1.5), Math.round(treeBot), u, u * 4);

    /* Гирлянда: три свисающих ряда лампочек, мерцают по очереди */
    var swagY = [treeTop + (treeBot - treeTop) * 0.28,
                 treeTop + (treeBot - treeTop) * 0.56,
                 treeTop + (treeBot - treeTop) * 0.84];
    var bulb = 0;
    for (i = 0; i < 3; i++) {
      var swY = swagY[i];
      var swFrac = (swY - treeTop) / (treeBot - treeTop);
      var swHalf = Math.floor((swFrac * maxHalf * 0.8) / u) * u;
      var n = 5 + i * 2;
      for (j = 0; j <= n; j++) {
        var p = j / n;
        var bx = cx - swHalf + p * swHalf * 2;
        var sag = Math.sin(p * Math.PI) * u * 1.6;
        var col = BULB_COLORS[bulb % BULB_COLORS.length];
        var blink = 0.35 + 0.65 * Math.max(0, Math.sin(t * 3 + bulb * 0.9));
        ctx.save();
        ctx.globalAlpha = blink;
        ctx.shadowColor = col;
        ctx.shadowBlur = 6;
        ctx.fillStyle = col;
        ctx.fillRect(Math.round(bx - u * 0.7), Math.round(swY + sag), Math.max(2, u * 1.4), Math.max(2, u * 1.4));
        ctx.restore();
        bulb++;
      }
    }

    /* Игрушки-пиксели (детерминированные позиции в пределах кроны) */
    var rng2 = mulberry32(777);
    for (i = 0; i < 12; i++) {
      var fr = 0.15 + rng2() * 0.75;
      var oy2 = treeTop + fr * (treeBot - treeTop);
      var half2 = Math.floor(((oy2 - treeTop) / (treeBot - treeTop)) * maxHalf * 0.72);
      var ox = cx + (rng2() * 2 - 1) * half2;
      var oc = BULB_COLORS[(i + 3) % BULB_COLORS.length];
      var tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
      ctx.save();
      ctx.globalAlpha = 0.55 + 0.45 * tw;
      ctx.fillStyle = oc;
      ctx.shadowColor = oc;
      ctx.shadowBlur = 5;
      ctx.fillRect(Math.round(ox - u), Math.round(oy2 - u), u * 2, u * 2);
      ctx.restore();
    }

    /* Звезда на верхушке */
    pixelStar(ctx, cx, treeTop - u * 2.5, u, "#ffd24a", "rgba(255,210,74,0.9)");

    /* Подарки под ёлкой */
    var gifts = [
      { dx: -maxHalf * 0.75, w: 7, h: 5, box: "#d43d51", rib: "#ffd24a" },
      { dx: 0, w: 6, h: 6, box: "#2f9dd8", rib: "#eaf6ff" },
      { dx: maxHalf * 0.7, w: 8, h: 4, box: "#b45ad4", rib: "#7dff9b" }
    ];
    for (i = 0; i < gifts.length; i++) {
      var g = gifts[i];
      var gw = g.w * u, gh = g.h * u;
      var gx = Math.round(cx + g.dx - gw / 2);
      var gy = Math.round(treeBot + u * 4 - gh + u);
      ctx.fillStyle = g.box;
      ctx.fillRect(gx, gy, gw, gh);
      ctx.fillStyle = g.rib;
      ctx.fillRect(gx + Math.floor(gw / 2) - Math.ceil(u * 0.5), gy, u, gh);
      ctx.fillRect(gx, gy + Math.floor(gh / 2) - Math.ceil(u * 0.5), gw, u);
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.fillRect(gx, gy, gw, u);
    }
  }

  /* ---------- 2. Ретро-футуризм ---------- */
  function drawRetrofut(ctx, W, H, t) {
    var cx = W / 2;
    /* Ретро-фон: градиент заката + сетка */
    ctx.fillStyle = vGrad(ctx, 0, H, [[0, "#1a0533"], [0.6, "#3d0a6b"], [1, "#0a0520"]]);
    ctx.fillRect(0, 0, W, H);
    /* Солнце с полосами */
    var sunY = H * 0.22, sunR = W * 0.18;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, sunY, sunR, 0, 6.2832);
    ctx.clip();
    ctx.fillStyle = vGrad(ctx, sunY - sunR, sunY + sunR, [[0, "#ff6b35"], [1, "#f7c59f"]]);
    ctx.fillRect(cx - sunR, sunY - sunR, sunR * 2, sunR * 2);
    /* Полосы через солнце */
    for (var sy = sunY; sy < sunY + sunR; sy += sunR * 0.15) {
      ctx.fillStyle = "rgba(26,5,51,0.6)";
      ctx.fillRect(cx - sunR, sy, sunR * 2, sunR * 0.06);
    }
    ctx.restore();
    /* Перспективная сетка */
    ctx.strokeStyle = "rgba(255,107,53,0.35)";
    ctx.lineWidth = 1;
    for (var i = -6; i <= 6; i++) {
      ctx.beginPath();
      ctx.moveTo(cx, H * 0.55);
      ctx.lineTo(cx + i * W * 0.12, H);
      ctx.stroke();
    }
    for (i = 0; i < 8; i++) {
      var yy = H * 0.55 + Math.pow(i / 8, 1.8) * H * 0.45;
      ctx.beginPath();
      ctx.moveTo(0, yy);
      ctx.lineTo(W, yy);
      ctx.stroke();
    }
    /* Ёлка — хром-шевроны */
    var treeTop = H * 0.26, tiers = 5;
    for (i = 0; i < tiers; i++) {
      var ty = treeTop + i * H * 0.1;
      var tw = W * (0.15 + i * 0.07);
      ctx.save();
      ctx.strokeStyle = "rgba(69,230,255," + (0.6 + 0.4 * Math.sin(t * 2 + i)).toFixed(2) + ")";
      ctx.lineWidth = 2;
      ctx.shadowColor = "#45e6ff";
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(cx, ty);
      ctx.lineTo(cx - tw, ty + H * 0.1);
      ctx.lineTo(cx + tw, ty + H * 0.1);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
    /* Орбитальное кольцо */
    ctx.save();
    ctx.strokeStyle = "rgba(69,230,255,0.4)";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.lineDashOffset = -t * 20;
    ctx.beginPath();
    ctx.ellipse(cx, treeTop + H * 0.2, W * 0.28, H * 0.06, 0, 0, 6.2832);
    ctx.stroke();
    ctx.restore();
    /* Звезда */
    star5(ctx, cx, treeTop - H * 0.03, W * 0.04, "#45e6ff", "rgba(69,230,255,0.9)");
  }

  /* ---------- 3. Киберпанк ---------- */
  function drawCyber(ctx, W, H, t) {
    var cx = W / 2;
    /* Тёмный фон с неоновой сеткой */
    ctx.fillStyle = "#0a0a14";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255,0,128,0.12)";
    ctx.lineWidth = 0.5;
    for (var i = 0; i < 12; i++) {
      var y = H * i / 12;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    /* Глитч-полосы */
    var glitchSeed = Math.floor(t * 2);
    for (i = 0; i < 4; i++) {
      var gy = ((glitchSeed + i * 37) % 100) / 100 * H;
      ctx.fillStyle = "rgba(255,0,128," + (0.05 + 0.05 * ((glitchSeed + i) % 3)).toFixed(2) + ")";
      ctx.fillRect(0, gy, W, 2);
    }
    /* Ёлка — неоновый wireframe */
    var treeTop = H * 0.15, treeBot = H * 0.8;
    ctx.save();
    ctx.strokeStyle = "#ff0080";
    ctx.shadowColor = "#ff0080";
    ctx.shadowBlur = 8;
    ctx.lineWidth = 1.5;
    /*TRI */
    ctx.beginPath();
    ctx.moveTo(cx, treeTop);
    ctx.lineTo(cx - W * 0.3, treeBot);
    ctx.lineTo(cx + W * 0.3, treeBot);
    ctx.closePath();
    ctx.stroke();
    /* Внутренние уровни */
    for (i = 1; i <= 5; i++) {
      var frac = i / 6;
      var ly = treeTop + frac * (treeBot - treeTop);
      var lw = W * 0.3 * frac;
      ctx.strokeStyle = "rgba(255,0,128," + (0.4 + 0.4 * Math.sin(t * 3 + i)).toFixed(2) + ")";
      ctx.beginPath();
      ctx.moveTo(cx - lw, ly);
      ctx.lineTo(cx + lw, ly);
      ctx.stroke();
    }
    ctx.restore();
    /* Цифровые игрушки-ромбы */
    for (i = 0; i < 10; i++) {
      var rng = mulberry32(100 + i);
      var fr = 0.1 + rng() * 0.7;
      var oy = treeTop + fr * (treeBot - treeTop);
      var halfW = W * 0.3 * fr * 0.7;
      var ox = cx + (rng() * 2 - 1) * halfW;
      var col = (i % 2 === 0) ? "#ff0080" : "#00ffff";
      ctx.save();
      ctx.shadowColor = col;
      ctx.shadowBlur = 6;
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(ox, oy - 5);
      ctx.lineTo(ox + 4, oy);
      ctx.lineTo(ox, oy + 5);
      ctx.lineTo(ox - 4, oy);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
    /* Glitch-звезда с RGB-сдвигом */
    var sx = Math.sin(t * 5) * 2;
    star5(ctx, cx + sx, treeTop - 10, 8, "rgba(255,0,128,0.4)");
    star5(ctx, cx - sx, treeTop - 10, 8, "rgba(0,255,255,0.4)");
    star5(ctx, cx, treeTop - 10, 8, "#ff0080", "rgba(255,0,128,0.8)");
    /* Сканирующие линии */
    var scanY = (t * 40) % H;
    ctx.fillStyle = "rgba(0,255,255,0.06)";
    ctx.fillRect(0, scanY, W, 3);
  }

  /* ---------- 4. Космическая ---------- */
  function drawSpace(ctx, W, H, t) {
    var cx = W / 2;
    /* Туманность — слои градиентов */
    ctx.fillStyle = vGrad(ctx, 0, H, [[0, "#020111"], [0.5, "#191621"], [1, "#0a0e27"]]);
    ctx.fillRect(0, 0, W, H);
    var nebula = ctx.createRadialGradient(W * 0.3, H * 0.4, 0, W * 0.3, H * 0.4, W * 0.5);
    nebula.addColorStop(0, "rgba(131,56,236,0.15)");
    nebula.addColorStop(1, "transparent");
    ctx.fillStyle = nebula;
    ctx.fillRect(0, 0, W, H);
    /* 70 мерцающих звёзд */
    var rng = mulberry32(99999);
    for (var i = 0; i < 70; i++) {
      var sx = rng() * W, sy = rng() * H;
      var sr = 0.5 + rng() * 1.5;
      var sa = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.5 + i * 0.7));
      ctx.fillStyle = "rgba(255,255,255," + sa.toFixed(2) + ")";
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, 6.2832);
      ctx.fill();
    }
    /* Падающая звезда (цикл 7с) */
    var shoot = (t % 7) / 7;
    if (shoot < 0.15) {
      var sp = shoot / 0.15;
      var stx = W * 0.1 + sp * W * 0.6;
      var sty = H * 0.1 + sp * H * 0.3;
      ctx.save();
      ctx.strokeStyle = "rgba(255,255,200," + (1 - sp).toFixed(2) + ")";
      ctx.lineWidth = 1.5;
      ctx.shadowColor = "#ffffc8";
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.moveTo(stx, sty);
      ctx.lineTo(stx - 20, sty - 10);
      ctx.stroke();
      ctx.restore();
    }
    /* Полупрозрачные ярусы галактики */
    var treeTop = H * 0.2, treeBot = H * 0.78;
    for (i = 0; i < 4; i++) {
      var ty = treeTop + i * (treeBot - treeTop) / 4;
      var tw = W * (0.08 + i * 0.06);
      ctx.save();
      ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t + i);
      ctx.fillStyle = vGrad(ctx, ty, ty + (treeBot - treeTop) / 4, [[0, "#667eea"], [1, "#764ba2"]]);
      ctx.beginPath();
      ctx.moveTo(cx, ty);
      ctx.lineTo(cx - tw, ty + (treeBot - treeTop) / 4);
      ctx.lineTo(cx + tw, ty + (treeBot - treeTop) / 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    /* Плането-игрушки с кольцами */
    for (i = 0; i < 6; i++) {
      var rng2 = mulberry32(500 + i);
      var fr = 0.15 + rng2() * 0.6;
      var oy = treeTop + fr * (treeBot - treeTop);
      var hw = W * (0.08 + fr * 0.06 * 3);
      var ox = cx + (rng2() * 2 - 1) * hw * 0.7;
      var pr = 3 + rng2() * 2;
      ctx.save();
      ctx.fillStyle = "hsl(" + (rng2() * 360) + ",70%,60%)";
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 5;
      ctx.beginPath();
      ctx.arc(ox, oy, pr, 0, 6.2832);
      ctx.fill();
      /* Кольцо */
      ctx.strokeStyle = "rgba(200,200,255,0.5)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(ox, oy, pr * 2, pr * 0.6, 0.3, 0, 6.2832);
      ctx.stroke();
      ctx.restore();
    }
    /* Звезда-маяк с крестовыми флара */
    var beaconY = treeTop - H * 0.03;
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,200," + (0.3 + 0.7 * Math.abs(Math.sin(t * 2))).toFixed(2) + ")";
    ctx.lineWidth = 1;
    ctx.shadowColor = "#ffffc8";
    ctx.shadowBlur = 8;
    /* Горизонтальный и вертикальный фла */
    ctx.beginPath();
    ctx.moveTo(cx - 15, beaconY);
    ctx.lineTo(cx + 15, beaconY);
    ctx.moveTo(cx, beaconY - 15);
    ctx.lineTo(cx, beaconY + 15);
    ctx.stroke();
    ctx.restore();
    star5(ctx, cx, beaconY, 6, "#ffffc8", "rgba(255,255,200,0.9)");
  }

  /* ---------- 5. Ретро 70-х ---------- */
  function drawRetro(ctx, W, H, t) {
    var cx = W / 2;
    /* Кремовый фон с вращающимися солнечными лучами */
    ctx.fillStyle = "#f4e8d0";
    ctx.fillRect(0, 0, W, H);
    var rayY = H * 0.1, rayR = W * 0.9;
    ctx.save();
    ctx.translate(cx, rayY);
    ctx.rotate(t * 0.15);
    for (var i = 0; i < 16; i++) {
      ctx.rotate(Math.PI / 8);
      ctx.fillStyle = (i % 2 === 0) ? "rgba(255,176,61,0.25)" : "rgba(224,123,61,0.15)";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(rayR, -rayR * 0.12);
      ctx.lineTo(rayR, rayR * 0.12);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    /* Ёлка — mustard/gold ярусы */
    var treeTop = H * 0.18, treeBot = H * 0.76;
    var cols = ["#c9a227", "#b8860b", "#a0741d"];
    for (i = 0; i < 3; i++) {
      var ty = treeTop + i * (treeBot - treeTop) / 3;
      var tw = W * (0.14 + i * 0.09);
      var th = (treeBot - treeTop) / 3 + H * 0.02;
      ctx.fillStyle = cols[i];
      ctx.beginPath();
      ctx.moveTo(cx, ty);
      ctx.lineTo(cx - tw, ty + th);
      ctx.quadraticCurveTo(cx, ty + th * 0.85, cx + tw, ty + th);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#7a5a12";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    /* Ствол */
    ctx.fillStyle = "#7a4a21";
    ctx.fillRect(cx - W * 0.03, treeBot, W * 0.06, H * 0.09);
    /* Радужные гирлянды-сваги */
    var rainbow = ["#e07b3d", "#d9a441", "#8a9a5b", "#5b8a9a", "#9a5b8a"];
    for (i = 0; i < 3; i++) {
      var swY = treeTop + (i + 0.65) * (treeBot - treeTop) / 3;
      var swHalf = W * (0.1 + i * 0.07);
      ctx.save();
      ctx.strokeStyle = rainbow[i % rainbow.length];
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx - swHalf, swY);
      ctx.quadraticCurveTo(cx, swY + H * 0.045, cx + swHalf, swY);
      ctx.stroke();
      ctx.restore();
      /* Бусины на гирлянде */
      for (var j = 1; j < 6; j++) {
        var p = j / 6;
        var bx = cx - swHalf + p * swHalf * 2;
        var by = swY + 2 * p * (1 - p) * H * 0.045 * 1.6;
        dot(ctx, bx, by, 2.2, rainbow[(i + j) % rainbow.length]);
      }
    }
    /* Диско-шар вместо звезды */
    var dbY = treeTop - H * 0.04;
    ctx.save();
    var dg = ctx.createRadialGradient(cx - 3, dbY - 3, 1, cx, dbY, 9);
    dg.addColorStop(0, "#ffffff");
    dg.addColorStop(0.5, "#c0c8d8");
    dg.addColorStop(1, "#78829a");
    ctx.fillStyle = dg;
    ctx.beginPath();
    ctx.arc(cx, dbY, 9, 0, 6.2832);
    ctx.fill();
    /* Блестки, движущиеся по шару */
    for (i = 0; i < 8; i++) {
      var ang = t * 1.2 + i * 0.785;
      var dx = Math.cos(ang) * 6, dy = Math.sin(ang * 1.3) * 5;
      ctx.fillStyle = "rgba(255,255,255," + (0.4 + 0.6 * Math.abs(Math.sin(t * 4 + i))).toFixed(2) + ")";
      ctx.fillRect(cx + dx - 1, dbY + dy - 1, 2, 2);
    }
    ctx.strokeStyle = "#9aa2b5";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, dbY - 9);
    ctx.lineTo(cx, dbY - 16);
    ctx.stroke();
    ctx.restore();
    /* VHS-сканлайны */
    ctx.fillStyle = "rgba(60,40,20,0.05)";
    for (i = 0; i < H; i += 4) ctx.fillRect(0, i, W, 1);
  }

  /* ---------- 6. Модерн ---------- */
  function drawModern(ctx, W, H, t) {
    var cx = W / 2;
    /*Чистый светлый фон */
    ctx.fillStyle = "#f7f5f2";
    ctx.fillRect(0, 0, W, H);
    /* Тонкая вертикаль-ось */
    ctx.strokeStyle = "rgba(30,30,30,0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, H * 0.08);
    ctx.lineTo(cx, H * 0.9);
    ctx.stroke();
    /* Минималистичкие контурные треугольники */
    var treeTop = H * 0.14;
    ctx.save();
    ctx.strokeStyle = "#2b2b2b";
    ctx.lineWidth = 1.5;
    ctx.lineJoin = "round";
    for (var i = 0; i < 4; i++) {
      var ty = treeTop + i * H * 0.16;
      var tw = W * (0.08 + i * 0.065);
      var th = H * 0.2;
      ctx.beginPath();
      ctx.moveTo(cx, ty);
      ctx.lineTo(cx - tw, ty + th);
      ctx.lineTo(cx + tw, ty + th);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
    /* Минимум точек-игрушек: одна акцентная линия игрушек */
    var acc = "#d8b45a";
    for (i = 0; i < 5; i++) {
      var fr = 0.25 + i * 0.15;
      var oy = treeTop + fr * H * 0.52;
      var hw = W * (0.08 + fr * 0.6) * 0.55;
      var ox = cx + (i % 2 === 0 ? 1 : -1) * hw * 0.6;
      dot(ctx, ox, oy, 2.5, acc);
    }
    /* Тонкая звезда-контур */
    ctx.save();
    ctx.strokeStyle = "#2b2b2b";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (i = 0; i < 10; i++) {
      var ang = -Math.PI / 2 + i * Math.PI / 5;
      var rr = (i % 2 === 0) ? 8 : 3.6;
      var px = cx + Math.cos(ang) * rr, py = treeTop - 12 + Math.sin(ang) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
    /* Тонкая линия-ствол и основание */
    ctx.strokeStyle = "#2b2b2b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, treeTop + 0.64 * H);
    ctx.lineTo(cx, treeTop + 0.72 * H);
    ctx.moveTo(cx - W * 0.2, H * 0.88);
    ctx.lineTo(cx + W * 0.2, H * 0.88);
    ctx.stroke();
  }

  /* ---------- 7. Готическая ---------- */
  function drawGothic(ctx, W, H, t) {
    var cx = W / 2;
    /* Ночной фон с луной */
    ctx.fillStyle = vGrad(ctx, 0, H, [[0, "#0d0616"], [1, "#1a0f2e"]]);
    ctx.fillRect(0, 0, W, H);
    /* Полумесяц */
    ctx.save();
    ctx.fillStyle = "#d8cfc0";
    ctx.shadowColor = "rgba(216,207,192,0.7)";
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(W * 0.82, H * 0.12, 14, 0, 6.2832);
    ctx.fill();
    ctx.fillStyle = "#0d0616";
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(W * 0.82 + 6, H * 0.12 - 3, 12, 0, 6.2832);
    ctx.fill();
    ctx.restore();
    /* Летучие мыши */
    for (var b = 0; b < 3; b++) {
      var bxp = ((t * (12 + b * 5) + b * 90) % (W + 40)) - 20;
      var byp = H * (0.15 + b * 0.08) + Math.sin(t * 3 + b) * 4;
      var flap = Math.sin(t * 8 + b * 2) * 3;
      ctx.save();
      ctx.strokeStyle = "#0a0510";
      ctx.fillStyle = "#0a0510";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(bxp - 7, byp);
      ctx.quadraticCurveTo(bxp - 4, byp - 4 - flap, bxp, byp);
      ctx.quadraticCurveTo(bxp + 4, byp - 4 - flap, bxp + 7, byp);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(bxp, byp + 1, 1.6, 0, 6.2832);
      ctx.fill();
      ctx.restore();
    }
    /* Ёлка — тёмные заострённые ярусы */
    var treeTop = H * 0.2, treeBot = H * 0.8;
    ctx.save();
    for (var i = 0; i < 4; i++) {
      var ty = treeTop + i * (treeBot - treeTop) / 4;
      var tw = W * (0.1 + i * 0.07);
      var th = (treeBot - treeTop) / 4 + H * 0.02;
      ctx.fillStyle = "#12291b";
      ctx.strokeStyle = "#2c1a4d";
      ctx.lineWidth = 1;
      /* Заострённый низ — зубцы */
      ctx.beginPath();
      ctx.moveTo(cx, ty);
      ctx.lineTo(cx - tw, ty + th);
      for (var s = 4; s >= 0; s--) {
        var sx2 = cx - tw + (s / 4) * tw * 2;
        ctx.lineTo(sx2, ty + th - (s % 2 === 0 ? 0 : th * 0.22));
      }
      ctx.lineTo(cx + tw, ty + th);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    /* Свечи-игрушки с дрожащим пламенем */
    for (i = 0; i < 6; i++) {
      var rng = mulberry32(300 + i);
      var fr = 0.2 + rng() * 0.6;
      var oy = treeTop + fr * (treeBot - treeTop);
      /* Полуширина яруса на этой высоте — та же формула, что у ярусов выше,
         чтобы свеча гарантированно попадала внутрь силуэта ёлки. */
      var tierIdx = Math.min(3, Math.floor(fr * 4));
      var hw = W * (0.1 + tierIdx * 0.07) - 4;
      var ox = cx + (rng() * 2 - 1) * Math.max(0, hw);
      ctx.save();
      ctx.fillStyle = "#e8e0d0";
      ctx.fillRect(ox - 1.5, oy, 3, 7);
      var fh = 3 + Math.sin(t * 9 + i * 2.1) * 1.2;
      ctx.fillStyle = "#b58aff";
      ctx.shadowColor = "#b58aff";
      ctx.shadowBlur = 7;
      ctx.beginPath();
      ctx.ellipse(ox, oy - 2, 1.6, fh, 0, 0, 6.2832);
      ctx.fill();
      ctx.restore();
    }
    /* Фиолетовая звезда-пентаграмма */
    ctx.save();
    ctx.strokeStyle = "#b58aff";
    ctx.shadowColor = "#8a5adf";
    ctx.shadowBlur = 10;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (i = 0; i <= 5; i++) {
      var ang = -Math.PI / 2 + ((i * 2) % 5) * (Math.PI * 2 / 5);
      var px = cx + Math.cos(ang) * 9;
      var py = treeTop - 12 + Math.sin(ang) * 9;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  /* ---------- 8. Фантастическая ---------- */
  function drawFantasy(ctx, W, H, t) {
    var cx = W / 2;
    /* Сумеречный градиент неба */
    ctx.fillStyle = vGrad(ctx, 0, H, [[0, "#2b1055"], [0.5, "#7597de"], [1, "#1c2647"]]);
    ctx.fillRect(0, 0, W, H);
    /* Летающие руны */
    var runes = "ᚠᚢᚦᚨᚱᚲᛃᛗ";
    ctx.save();
    ctx.textAlign = "center";
    for (var i = 0; i < 7; i++) {
      var rx = W * 0.12 + (i / 6) * W * 0.76;
      var ry = H * 0.14 + Math.sin(t * 1.2 + i * 1.4) * 8;
      var ra = 0.25 + 0.45 * Math.abs(Math.sin(t * 1.5 + i));
      ctx.font = "11px serif";
      ctx.fillStyle = "rgba(180,220,255," + ra.toFixed(2) + ")";
      ctx.shadowColor = "#9fd4ff";
      ctx.shadowBlur = 6;
      ctx.fillText(runes[i], rx, ry);
    }
    ctx.restore();
    /* Светлячки */
    for (i = 0; i < 14; i++) {
      var frng = mulberry32(80 + i);
      var fx = (frng() * W + Math.sin(t * 0.8 + i) * 12 + W) % W;
      var fy = H * 0.2 + frng() * H * 0.6 + Math.cos(t * 0.9 + i * 2) * 10;
      var fa = 0.2 + 0.8 * Math.abs(Math.sin(t * 2.2 + i * 1.9));
      dot(ctx, fx, fy, 1.4, "rgba(190,255,170," + fa.toFixed(2) + ")", 4);
    }
    /* Ёлка — кристаллические ярусы */
    var treeTop = H * 0.22, treeBot = H * 0.8;
    for (i = 0; i < 4; i++) {
      var ty = treeTop + i * (treeBot - treeTop) / 4;
      var tw = W * (0.09 + i * 0.065);
      var th = (treeBot - treeTop) / 4 + H * 0.015;
      ctx.save();
      ctx.fillStyle = vGrad(ctx, ty, ty + th, [[0, "#3f9d6e"], [1, "#1e5c40"]]);
      ctx.strokeStyle = "rgba(160,255,210,0.5)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, ty);
      ctx.quadraticCurveTo(cx - tw * 0.6, ty + th * 0.7, cx - tw, ty + th);
      ctx.lineTo(cx + tw, ty + th);
      ctx.quadraticCurveTo(cx + tw * 0.6, ty + th * 0.7, cx, ty);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    /* Хрустальные игрушки */
    for (i = 0; i < 8; i++) {
      var crng = mulberry32(200 + i);
      var cfr = 0.15 + crng() * 0.65;
      var oy = treeTop + cfr * (treeBot - treeTop);
      var hw = W * (0.09 + cfr * 0.5) * 0.65;
      var ox = cx + (crng() * 2 - 1) * hw;
      var hue = 160 + crng() * 120;
      ctx.save();
      ctx.fillStyle = "hsla(" + hue + ",80%,70%,0.85)";
      ctx.shadowColor = "hsl(" + hue + ",90%,70%)";
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.moveTo(ox, oy - 4);
      ctx.lineTo(ox + 3, oy);
      ctx.lineTo(ox, oy + 4);
      ctx.lineTo(ox - 3, oy);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    /* Кристаллическая звезда */
    ctx.save();
    ctx.fillStyle = "#bfe9ff";
    ctx.shadowColor = "#9fd4ff";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(cx, treeTop - 24);
    ctx.lineTo(cx + 5, treeTop - 12);
    ctx.lineTo(cx, treeTop - 4);
    ctx.lineTo(cx - 5, treeTop - 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /* ---------- 9. Древняя ---------- */
  function drawAncient(ctx, W, H, t) {
    var cx = W / 2;
    /* Папирусный фон */
    ctx.fillStyle = vGrad(ctx, 0, H, [[0, "#d9c39a"], [1, "#b89b6a"]]);
    ctx.fillRect(0, 0, W, H);
    /* Колонны по бокам */
    for (var s = -1; s <= 1; s += 2) {
      var colX = cx + s * W * 0.38;
      ctx.fillStyle = "#a2854e";
      ctx.fillRect(colX - 7, H * 0.2, 14, H * 0.68);
      ctx.fillStyle = "#8f7440";
      for (var j = 0; j < 7; j++) ctx.fillRect(colX - 7, H * 0.24 + j * H * 0.09, 14, 2);
      ctx.fillStyle = "#bfa06a";
      ctx.fillRect(colX - 10, H * 0.18, 20, 6);
      ctx.fillRect(colX - 10, H * 0.86, 20, 6);
    }
    /* Иероглифы на фоне */
    ctx.save();
    ctx.fillStyle = "rgba(90,60,20,0.35)";
    ctx.font = "9px serif";
    ctx.textAlign = "center";
    var glyphs = ["𓂀", "𓆣", "𓋹", "𓊽", "𓅓", "𓆱"];
    for (var i = 0; i < 6; i++) {
      var gx = W * 0.2 + mulberry32(50 + i)() * W * 0.6;
      var gy = H * 0.15 + mulberry32(90 + i)() * H * 0.7;
      ctx.fillText(glyphs[i % glyphs.length], gx, gy);
    }
    ctx.restore();
    /* Ступенчатая зиккурат-ёлка: бронзовые ярусы */
    var treeTop = H * 0.2, treeBot = H * 0.72;
    var tiers = 5;
    for (i = 0; i < tiers; i++) {
      var ty = treeTop + i * (treeBot - treeTop) / tiers;
      var tw = W * (0.08 + i * 0.055);
      var th = (treeBot - treeTop) / tiers;
      ctx.fillStyle = (i % 2 === 0) ? "#8a6d3b" : "#7a5f33";
      ctx.fillRect(cx - tw, ty, tw * 2, th - 2);
      ctx.fillStyle = "#5e4726";
      ctx.fillRect(cx - tw, ty + th - 4, tw * 2, 2);
      /* Бронзовые полосы-инкрустации */
      ctx.fillStyle = "#c9a84c";
      ctx.fillRect(cx - tw, ty + th * 0.4, tw * 2, 1.5);
      /* Малые фигурки-инкрустации */
      for (j = 0; j < 3; j++) {
        ctx.fillStyle = "#4a371c";
        ctx.fillRect(cx - tw * 0.6 + j * tw * 0.6 - 1.5, ty + th * 0.15, 3, th * 0.25);
      }
    }
    /* Факелы по бокам ствола */
    for (s = -1; s <= 1; s += 2) {
      var tx2 = cx + s * W * 0.16, ty2 = treeBot + H * 0.02;
      ctx.fillStyle = "#5e4726";
      ctx.fillRect(tx2 - 2, ty2, 4, H * 0.1);
      var fh = 5 + Math.sin(t * 8 + s) * 2;
      ctx.save();
      ctx.fillStyle = "#ff9d2e";
      ctx.shadowColor = "#ff9d2e";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.ellipse(tx2, ty2 - 3, 3, fh, 0, 0, 6.2832);
      ctx.fill();
      ctx.restore();
    }
    /* Солнечный диск на верхушке */
    var discY = treeTop - H * 0.045;
    ctx.save();
    ctx.fillStyle = "#e0b93f";
    ctx.shadowColor = "rgba(224,185,63,0.8)";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(cx, discY, 9, 0, 6.2832);
    ctx.fill();
    ctx.strokeStyle = "#a2854e";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, discY, 4, 0, 6.2832);
    ctx.stroke();
    /* Лучи */
    for (i = 0; i < 8; i++) {
      var ang = i * Math.PI / 4 + t * 0.3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * 11, discY + Math.sin(ang) * 11);
      ctx.lineTo(cx + Math.cos(ang) * 14, discY + Math.sin(ang) * 14);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------- 10. Ледяная ---------- */
  function drawIce(ctx, W, H, t) {
    var cx = W / 2;
    /* Морозный фон */
    ctx.fillStyle = vGrad(ctx, 0, H, [[0, "#0b2239"], [1, "#123a55"]]);
    ctx.fillRect(0, 0, W, H);
    /* Падающие снежинки */
    for (var i = 0; i < 26; i++) {
      var rng = mulberry32(31 + i);
      var sx = (rng() * W + Math.sin(t + i) * 6 + W) % W;
      var sy = (rng() * H + t * (10 + rng() * 12)) % H;
      ctx.save();
      ctx.strokeStyle = "rgba(200,235,255," + (0.25 + 0.3 * rng()).toFixed(2) + ")";
      ctx.lineWidth = 0.8;
      ctx.translate(sx, sy);
      ctx.rotate(t * 0.5 + i);
      for (var k = 0; k < 3; k++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(-2.5, 0);
        ctx.lineTo(2.5, 0);
        ctx.stroke();
      }
      ctx.restore();
    }
    /* Гранёные кристаллические ярусы */
    var treeTop = H * 0.18, treeBot = H * 0.78;
    for (i = 0; i < 4; i++) {
      var ty = treeTop + i * (treeBot - treeTop) / 4;
      var tw = W * (0.09 + i * 0.065);
      var th = (treeBot - treeTop) / 4 + H * 0.015;
      ctx.save();
      /* Левая грань темнее, правая светлее */
      ctx.fillStyle = "rgba(120,190,235,0.5)";
      ctx.beginPath();
      ctx.moveTo(cx, ty);
      ctx.lineTo(cx - tw, ty + th);
      ctx.lineTo(cx, ty + th * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(190,230,255,0.65)";
      ctx.beginPath();
      ctx.moveTo(cx, ty);
      ctx.lineTo(cx + tw, ty + th);
      ctx.lineTo(cx, ty + th * 0.9);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(220,245,255,0.5)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(cx, ty);
      ctx.lineTo(cx - tw, ty + th);
      ctx.lineTo(cx + tw, ty + th);
      ctx.closePath();
      ctx.stroke();
      /* Блики-искры на гранях */
      var glint = 0.3 + 0.7 * Math.abs(Math.sin(t * 2.5 + i * 1.6));
      ctx.fillStyle = "rgba(255,255,255," + glint.toFixed(2) + ")";
      ctx.fillRect(cx - tw * 0.35, ty + th * 0.5, 2, 2);
      ctx.fillRect(cx + tw * 0.25, ty + th * 0.62, 2, 2);
      ctx.restore();
    }
    /* Сосульки под ярусами */
    ctx.fillStyle = "rgba(200,235,255,0.7)";
    for (i = 0; i < 9; i++) {
      var irng = mulberry32(70 + i);
      var ix = cx - W * 0.2 + irng() * W * 0.4;
      var iy = treeTop + (0.3 + irng() * 0.65) * (treeBot - treeTop);
      var il = 4 + irng() * 6;
      ctx.beginPath();
      ctx.moveTo(ix - 1.5, iy);
      ctx.lineTo(ix + 1.5, iy);
      ctx.lineTo(ix, iy + il);
      ctx.closePath();
      ctx.fill();
    }
    /* Снежинка-звезда */
    ctx.save();
    ctx.translate(cx, treeTop - H * 0.04);
    ctx.rotate(t * 0.4);
    ctx.strokeStyle = "#dff2ff";
    ctx.shadowColor = "#9fd4ff";
    ctx.shadowBlur = 10;
    ctx.lineWidth = 1.6;
    for (i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -10);
      ctx.moveTo(0, -6);
      ctx.lineTo(-2.5, -8.5);
      ctx.moveTo(0, -6);
      ctx.lineTo(2.5, -8.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  /* ---------- 11. Голографическая ---------- */
  function drawHolo(ctx, W, H, t) {
    var cx = W / 2;
    /* Тёмный зал */
    ctx.fillStyle = "#05080f";
    ctx.fillRect(0, 0, W, H);
    /* Проекционный конус от эмиттера внизу */
    var emitY = H * 0.92, topY = H * 0.12;
    ctx.save();
    var cone = ctx.createLinearGradient(0, emitY, 0, topY);
    cone.addColorStop(0, "rgba(60,220,255,0.16)");
    cone.addColorStop(1, "rgba(60,220,255,0.02)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(cx - 6, emitY);
    ctx.lineTo(cx - W * 0.3, topY);
    ctx.lineTo(cx + W * 0.3, topY);
    ctx.lineTo(cx + 6, emitY);
    ctx.closePath();
    ctx.fill();
    /* Эмиттер */
    ctx.fillStyle = "#0e2233";
    ctx.fillRect(cx - 16, emitY, 32, 8);
    ctx.fillStyle = "rgba(60,220,255," + (0.5 + 0.5 * Math.sin(t * 6)).toFixed(2) + ")";
    ctx.fillRect(cx - 4, emitY + 1, 8, 3);
    ctx.restore();
    /* Голограмма-ёлка из горизонтальных скан-линий */
    var treeTop = H * 0.16, treeBot = H * 0.78;
    var hue = (t * 30) % 360;
    ctx.save();
    for (var y = treeTop; y < treeBot; y += 3) {
      var frac = (y - treeTop) / (treeBot - treeTop);
      var hw = W * 0.26 * frac;
      var a = 0.25 + 0.35 * Math.sin(t * 3 + y * 0.15);
      ctx.strokeStyle = "hsla(" + ((hue + y) % 360) + ",90%,65%," + a.toFixed(2) + ")";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(cx - hw, y);
      ctx.lineTo(cx + hw, y);
      ctx.stroke();
    }
    /* Полоса сканирования, бегущая сверху вниз */
    var scanY = treeTop + ((t * 0.35) % 1) * (treeBot - treeTop);
    ctx.fillStyle = "rgba(160,240,255,0.18)";
    var sfrac = (scanY - treeTop) / (treeBot - treeTop);
    ctx.fillRect(cx - W * 0.26 * sfrac, scanY, W * 0.52 * sfrac, 3);
    ctx.restore();
    /* Радужные мерцающие точки-пиксели голограммы */
    for (var i = 0; i < 16; i++) {
      var rng = mulberry32(400 + i);
      var fr = 0.1 + rng() * 0.8;
      var oy = treeTop + fr * (treeBot - treeTop);
      var hw2 = W * 0.26 * fr * 0.8;
      var ox = cx + (rng() * 2 - 1) * hw2;
      var pa = 0.3 + 0.7 * Math.abs(Math.sin(t * 4 + i * 2.2));
      ctx.fillStyle = "hsla(" + ((hue + i * 40) % 360) + ",90%,70%," + pa.toFixed(2) + ")";
      ctx.fillRect(ox - 1.5, oy - 1.5, 3, 3);
    }
    /* Голографическая звезда */
    star5(ctx, cx, treeTop - 12, 7, "hsla(" + hue + ",90%,75%,0.9)", "rgba(160,240,255,0.8)");
    /* Лёгкая дёргалка позиции (holo jitter) */
    if (Math.sin(t * 7) > 0.96) {
      ctx.fillStyle = "rgba(160,240,255,0.06)";
      ctx.fillRect(0, treeTop + (t * 97 % 1) * (treeBot - treeTop), W, 4);
    }
  }


  /* Настройки привязки дашборда — ровно те же, что использует snapValue()
     в dashboard.html: шаг = выбранная пользователем сетка (gridSizeSelect,
     10/20/40/80, по умолчанию 20), а если Snap выключен — округление до
     целых. Читаем из DOM (#gridSizeSelect + текст #snapBtn), потому что
     state дашборда закрыт внутри его IIFE. */
  function nySnapCfg() {
    var size = 0, enabled = true;
    var sel = document.getElementById("gridSizeSelect");
    if (sel && sel.value) size = parseFloat(sel.value) || 0;
    var btn = document.getElementById("snapBtn");
    if (btn && btn.textContent && btn.textContent.indexOf("выкл") !== -1) enabled = false;
    if (!(size > 0)) {
      /* Запасной источник — background-size фона #grid (он равен snap.size). */
      var g = document.getElementById("grid");
      if (g) {
        try {
          var bs = global.getComputedStyle(g).backgroundSize || "";
          var m = bs.match(/(\d+(?:\.\d+)?)px/);
          if (m) size = parseFloat(m[1]) || 0;
        } catch (e) { /* игнорируем */ }
      }
    }
    if (!(size > 0) || size > 500) size = 20; /* дефолт дашборда: state.snap.size = 20 */
    return { size: size, enabled: enabled };
  }

  /* Аналог snapValue() дашборда (dashboard.html). */
  function nySnapValue(v) {
    var cfg = nySnapCfg();
    return cfg.enabled ? Math.round(v / cfg.size) * cfg.size : Math.round(v);
  }

  /* Масштаб борда: дашборд применяет zoom к #grid (dashboardScaleFactor),
     и нативное перетаскивание делит смещение курсора на этот коэффициент. */
  function nyBoardScale() {
    var g = document.getElementById("grid");
    if (g && g.offsetWidth) {
      var z = g.getBoundingClientRect().width / g.offsetWidth;
      if (z > 0.1 && z < 10) return z;
    }
    return 1;
  }

  /* Шаг сетки борда: берём выбранную пользователем сетку (как snapValue()),
     чтобы расстановка не расходилась с перетаскиванием других карточек. */
  function nyGridStep(grid) {
    return nySnapCfg().size;
  }

  function nySnap(v, step) {
    return Math.max(step, Math.round(v / step) * step);
  }

  function placeTreeCard(grid) {
    var tree = document.getElementById("nyTreeCard");
    if (!tree || !grid) return;
    /* Во время перетаскивания/ресайза пользователя не вмешиваемся —
       иначе карточку «сбрасывало» прямо под курсором. */
    if (tree._nyBusy) return;
    var W = tree.offsetWidth || 260, H = tree.offsetHeight || 340;
    var boardW = grid.clientWidth || grid.offsetWidth || 0;
    var step = nyGridStep(grid);
    var cards = grid.querySelectorAll(".card");
    var rects = [], i, c;
    var gridRect = grid.getBoundingClientRect();
    tree.style.position = "absolute";
    for (i = 0; i < cards.length; i++) {
      c = cards[i];
      if (c.id === "nyTreeCard") continue;
      var cr = c.getBoundingClientRect();
      rects.push({ l: cr.left - gridRect.left, t: cr.top - gridRect.top, r: cr.right - gridRect.left, b: cr.bottom - gridRect.top });
    }
    function overlaps(l, t) {
      for (var j = 0; j < rects.length; j++) {
        var q = rects[j];
        if (!(l + W < q.l || l > q.r || t + H < q.t || t > q.b)) return true;
      }
      return false;
    }
    /* Если позиция совпадает с сохранённой (её задал пользователь) —
       уважаем её, даже если рядом появилась другая карточка. */
    var sv = nyLoadSettings();
    var curL = parseFloat(tree.style.left) || 0;
    var curT = parseFloat(tree.style.top) || 0;
    if (sv.l !== null && sv.t !== null &&
        Math.abs(curL - sv.l) <= 2 && Math.abs(curT - sv.t) <= 2) return;
    /* Если ёлка уже стоит на линиях сетки и ни с чем не пересекается —
       не трогаем (уважаем позицию, даже если пользователь её перетащил). */
    if (curL % step === 0 && curT % step === 0 && !overlaps(curL, curT)) return;
    /* Первое свободное место: слева направо по рядам, позиции кратны шагу сетки. */
    var limitT = 4000;
    for (var t = 0; t <= limitT; t += step) {
      for (var l = 0; ; l += step) {
        if (boardW && l + W > boardW) break;
        if (!overlaps(l, t)) {
          tree.style.left = l + "px";
          tree.style.top = t + "px";
          return;
        }
      }
    }
    /* Запасной вариант — под всеми карточками, тоже по линиям сетки. */
    var maxBottom = 0;
    for (i = 0; i < rects.length; i++) if (rects[i].b > maxBottom) maxBottom = rects[i].b;
    tree.style.left = nySnap(Math.max(0, (boardW || 0) - W), step) + "px";
    tree.style.top = nySnap(maxBottom, step) + "px";
  }

  global.SystemMonitorThemePackage = {
    name: "Новый год — гирляндная ночь",
    activate: function (api) {
      var style = document.createElement("style");
      style.id = "systemMonitorNewYearStyles";
      style.textContent = THEME_CSS;
      document.head.appendChild(style);

      var snow = document.createElement("div");
      snow.id = "nySnow";
      document.body.appendChild(snow);

      function ensureTree() {
        var grid = document.getElementById("grid");
        if (!grid) return;
        if (!document.getElementById("nyTreeCard")) {
          grid.appendChild(buildTreeCard());
          requestAnimationFrame(function () {
            placeTreeCard(grid);
            /* Сразу фиксируем позицию в настройках темы И в pinned-layout
               дашборда, чтобы ёлка не перекладывалась flow-движком. */
            var t = document.getElementById("nyTreeCard");
            if (t) {
              var sv0 = nyLoadSettings();
              if (sv0.l === null) nyPersistTreeGeometry(t);
              else nySyncPinnedLayout(t);
            }
          });
        }
      }

      ensureTree();
      var observer = new MutationObserver(function () { ensureTree(); });
      var grid = document.getElementById("grid");
      if (grid) observer.observe(grid, { childList: true });
      var timer = global.setInterval(function () {
        ensureTree();
        var treeEl = document.getElementById("nyTreeCard");
        /* Самолечение: если flow-движок дашборда (smFlowLayoutReflow при
           ресайзе окна/gapFix) сдвинул ёлку с сохранённой позиции —
           возвращаем её обратно и обновляем pinned-запись. */
        if (treeEl && !treeEl._nyBusy) {
          var sv = nyLoadSettings();
          var cl = parseFloat(treeEl.style.left) || 0;
          var ct = parseFloat(treeEl.style.top) || 0;
          if (sv.l !== null && sv.t !== null &&
              (Math.abs(cl - sv.l) > 2 || Math.abs(ct - sv.t) > 2 ||
               (sv.w !== null && Math.abs((treeEl.offsetWidth || 0) - sv.w) > 2) ||
               (sv.h !== null && Math.abs((treeEl.offsetHeight || 0) - sv.h) > 2))) {
            treeEl.style.left = sv.l + "px";
            treeEl.style.top = sv.t + "px";
            if (sv.w !== null) treeEl.style.width = sv.w + "px";
            if (sv.h !== null) treeEl.style.height = sv.h + "px";
            nySyncPinnedLayout(treeEl);
          }
        }
        placeTreeCard(document.getElementById("grid"));
      }, 4000);

      /* Цикл перерисовки canvas-ёлки, ~25 кадров/сек (достаточно для
         мерцания гирлянды и экономит CPU на дашборде). */
      var rafId = 0, lastFrame = 0;
      function treeLoop(now) {
        rafId = global.requestAnimationFrame(treeLoop);
        if (now - lastFrame < 40) return;
        lastFrame = now;
        renderTreeFrame(now);
      }
      rafId = global.requestAnimationFrame(treeLoop);
      var onResize = function () { renderTreeFrame(performance.now()); };
      global.addEventListener("resize", onResize);

      if (api && api.showToast)
        api.showToast("🎄 С Новым годом! Гирлянды загорелись на всех карточках", "success");

      return {
        destroy: function () {
          global.clearInterval(timer);
          global.cancelAnimationFrame(rafId);
          global.removeEventListener("resize", onResize);
          observer.disconnect();
          var modal = document.getElementById("nyTreeSettings");
          if (modal && modal.parentNode) modal.parentNode.removeChild(modal);
          var tree = document.getElementById("nyTreeCard");
          if (tree && tree.parentNode) tree.parentNode.removeChild(tree);
          if (snow.parentNode) snow.parentNode.removeChild(snow);
          style.remove();
        }
      };
    }
  };
})(window);
