/* SystemMonitor theme package: HALF-LIFE (1998) — HEADCRAB (3D).
   Копия темы half-life-1998.css (встроена в THEME_CSS ниже) плюс живой
   3D-хедкраб из фан-арт-модели, ползущий по карточкам дашборда:
   конечный автомат состояний (idle / edge / cross / alert / flee),
   ползание по границам элементов, упор в «окна», плавные развороты,
   реакция на курсор, скелетная анимация бега.

   Модель: «Head Crab Fan art» — Skeletal_raven_arts (Sketchfab),
   лицензия CC-BY-4.0 (https://creativecommons.org/licenses/by/4.0/).
   Файл модели: static/models/headcrab.glb; three.js r147 (UMD) и аддоны:
   static/vendor/three.min.js, static/vendor/GLTFLoader.js, static/vendor/SkeletonUtils.js.
   Оригинал темы half-life-1998.css не изменён. */
(function (global) {
  "use strict";

  var THEME_CSS = `/* =====================================================================
   HALF-LIFE (1998) — внешняя тема для SystemMonitor Dashboard
   Стиль: меню настроек Half-Life 1 / GoldSrc / Black Mesa, ретро-футуризм.
   Тёмный индустриальный ангар: бетон, трубы, потёртый металл,
   янтарно-оранжевый моноширинный текст, CRT-сканлайны, мигающие
   зелёно-оранжевые индикаторы, λ-бейдж в углу окна.
   Импортируется через «Темы оформления» → «темы проекта».
   ===================================================================== */

/* ---------- 1. Базовые переменные темы ---------- */
:root,
body,
body.dark {
  --bg: #07090b !important;
  --window-bg: rgba(15, 19, 22, 0.78) !important;
  --card-bg: rgba(21, 26, 29, 0.85) !important;
  --text: #ffb347 !important;
  --muted: #8f6f35 !important;
  --border-light: #3c444b !important;
  --border-dark: #101417 !important;
  --accent: #ff9d00 !important;
  --danger: #ff3b1f !important;
  --warning: #ffb000 !important;
  --ok: #6cff6c !important;
  --line: #2b3237 !important;
}

/* ---------- 2. Фон: размытый индустриальный ангар ---------- */
body {
  font-family: Consolas, "Courier New", "Lucida Console", monospace !important;
  background-color: #07090b !important;
  background-image:
    /* флуоресцентное свечение сверху */
    radial-gradient(120% 55% at 50% -10%, rgba(120, 170, 190, 0.10) 0%, rgba(0, 0, 0, 0) 60%),
    /* холодный отсвет ламп */
    radial-gradient(60% 40% at 12% 8%, rgba(140, 190, 200, 0.05) 0%, rgba(0, 0, 0, 0) 70%),
    /* вертикальные трубы по краям */
    repeating-linear-gradient(90deg,
      rgba(0, 0, 0, 0) 0px, rgba(0, 0, 0, 0) 46px,
      rgba(58, 66, 72, 0.16) 46px, rgba(58, 66, 72, 0.16) 62px,
      rgba(0, 0, 0, 0) 62px, rgba(0, 0, 0, 0) 118px),
    /* горизонтальные стыки бетонных панелей */
    repeating-linear-gradient(0deg,
      rgba(0, 0, 0, 0) 0px, rgba(0, 0, 0, 0) 160px,
      rgba(0, 0, 0, 0.35) 160px, rgba(0, 0, 0, 0.35) 163px,
      rgba(255, 255, 255, 0.02) 163px, rgba(255, 255, 255, 0.02) 165px),
    /* вертикальные швы панелей */
    repeating-linear-gradient(90deg,
      rgba(0, 0, 0, 0) 0px, rgba(0, 0, 0, 0) 240px,
      rgba(0, 0, 0, 0.30) 240px, rgba(0, 0, 0, 0.30) 243px),
    /* бетон с лёгкой зернистостью */
    linear-gradient(160deg, #0b0e10 0%, #07090b 45%, #090c0e 100%);
  background-attachment: fixed !important;
  color: var(--text) !important;
}

/* ---------- 3. CRT: сканлайны, виньетка, мерцание ---------- */
body::after {
  content: "" !important;
  position: fixed !important;
  inset: 0 !important;
  z-index: 99999 !important;
  pointer-events: none !important;
  background:
    /* сканлайны */
    repeating-linear-gradient(0deg,
      rgba(0, 0, 0, 0.22) 0px, rgba(0, 0, 0, 0.22) 1px,
      rgba(0, 0, 0, 0) 1px, rgba(0, 0, 0, 0) 3px),
    /* лёгкая RGB-триада phosphor */
    repeating-linear-gradient(90deg,
      rgba(255, 60, 0, 0.02) 0px, rgba(255, 60, 0, 0.02) 1px,
      rgba(0, 255, 60, 0.02) 1px, rgba(0, 255, 60, 0.02) 2px,
      rgba(0, 60, 255, 0.02) 2px, rgba(0, 60, 255, 0.02) 3px),
    /* виньетка по краям экрана */
    radial-gradient(115% 100% at 50% 45%, rgba(0, 0, 0, 0) 62%, rgba(0, 0, 0, 0.42) 100%);
  animation: hl1998-crt-flicker 7s infinite steps(1, end);
}

@keyframes hl1998-crt-flicker {
  0%   { opacity: 1; }
  88%  { opacity: 1; }
  89%  { opacity: 0.82; }
  90%  { opacity: 1; }
  94%  { opacity: 0.92; }
  95%  { opacity: 1; }
  100% { opacity: 1; }
}

/* ---------- 4. Окно-дашборд: полупрозрачная industrial-панель ---------- */
.window {
  background: var(--window-bg) !important;
  border: 2px solid #454e55 !important;
  border-color: #454e55 #0c0f11 #0c0f11 #454e55 !important;
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.8),
    0 0 34px rgba(0, 0, 0, 0.75),
    0 0 22px rgba(255, 157, 0, 0.06),
    inset 0 0 60px rgba(0, 0, 0, 0.45) !important;
  backdrop-filter: blur(5px) !important;
  -webkit-backdrop-filter: blur(5px) !important;
}

/* λ-логотип в оранжевом круге — правый нижний угол окна */
.window::after {
  content: "λ" !important;
  position: absolute !important;
  right: 14px !important;
  bottom: 12px !important;
  width: 46px !important;
  height: 46px !important;
  border-radius: 50% !important;
  background: radial-gradient(circle at 35% 30%, #ffb340 0%, #ff9d00 55%, #b25f00 100%) !important;
  color: #17110a !important;
  font-size: 30px !important;
  font-weight: 700 !important;
  line-height: 46px !important;
  text-align: center !important;
  display: block !important;
  opacity: 0.5 !important;
  pointer-events: none !important;
  z-index: 60 !important;
  box-shadow: 0 0 14px rgba(255, 157, 0, 0.45), inset 0 0 6px rgba(0, 0, 0, 0.5) !important;
}

/* ---------- 5. Тайтлбар: тёмный металл + мигающие индикаторы ---------- */
.titlebar {
  background:
    /* опасные-полосы снизу */
    linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0) calc(100% - 3px),
      rgba(0, 0, 0, 0) calc(100% - 3px)) 0 0 / 100% 100% no-repeat,
    repeating-linear-gradient(135deg, #1c2125 0px, #1c2125 10px, #14181b 10px, #14181b 20px) !important;
  color: var(--text) !important;
  border-bottom: 2px solid var(--accent) !important;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.06) !important;
}

/* зелёный и оранжевый сигнальные огоньки */
.titlebar::before {
  content: "" !important;
  flex: 0 0 auto !important;
  width: 9px !important;
  height: 9px !important;
  border-radius: 50% !important;
  background: var(--ok) !important;
  box-shadow: 0 0 8px rgba(108, 255, 108, 0.9) !important;
  animation: hl1998-blink-green 1.7s infinite steps(2, start) !important;
}

.titlebar::after {
  content: "" !important;
  flex: 0 0 auto !important;
  width: 9px !important;
  height: 9px !important;
  border-radius: 50% !important;
  background: var(--accent) !important;
  box-shadow: 0 0 8px rgba(255, 157, 0, 0.9) !important;
  animation: hl1998-blink-orange 2.3s infinite steps(2, start) !important;
}

@keyframes hl1998-blink-green {
  0%, 62% { opacity: 1; }
  63%, 100% { opacity: 0.15; }
}

@keyframes hl1998-blink-orange {
  0%, 40% { opacity: 0.2; }
  41%, 78% { opacity: 1; }
  79%, 100% { opacity: 0.2; }
}

.titlebar .title,
.titlebar .title * {
  color: var(--accent) !important;
  text-transform: uppercase !important;
  letter-spacing: 2px !important;
  text-shadow: 0 0 8px rgba(255, 157, 0, 0.55) !important;
}

/* ---------- 6. Кнопки, поля, панели инструментов ---------- */
button,
select,
input[type="text"],
input[type="number"],
.toolbar-button {
  font-family: inherit !important;
  background: linear-gradient(180deg, #262c31 0%, #171b1e 100%) !important;
  color: var(--text) !important;
  border: 1px solid !important;
  border-color: #454e55 #0c0f11 #0c0f11 #454e55 !important;
  text-transform: uppercase !important;
  letter-spacing: 1px !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05) !important;
}

button:hover,
.toolbar-button:hover,
button:focus-visible,
.toolbar-button:focus-visible {
  color: var(--accent) !important;
  border-color: var(--accent) #7a4d00 #7a4d00 var(--accent) !important;
  text-shadow: 0 0 7px rgba(255, 157, 0, 0.6) !important;
}

button:active,
.toolbar-button:active {
  border-color: #0c0f11 #454e55 #454e55 #0c0f11 !important;
  background: linear-gradient(180deg, #14181b 0%, #1e2327 100%) !important;
}

select option {
  background: #14181b !important;
  color: var(--text) !important;
}

/* ---------- 7. Статусбар и вкладки ---------- */
.statusbar {
  background: rgba(10, 13, 15, 0.85) !important;
  border-top: 1px solid var(--line) !important;
  color: var(--muted) !important;
  letter-spacing: 1px !important;
}

.statusbar a { color: var(--accent) !important; }
.statusbar a:hover { text-shadow: 0 0 6px rgba(255, 157, 0, 0.6) !important; }

.dashboard-tabs {
  background: rgba(12, 15, 17, 0.85) !important;
  border-bottom: 1px solid var(--line) !important;
}

.dashboard-tab {
  background: linear-gradient(180deg, #23282c 0%, #15181b 100%) !important;
  border: 1px solid #3c444b !important;
  border-radius: 0 !important;
  color: var(--muted) !important;
  text-transform: uppercase !important;
  letter-spacing: 1px !important;
}

.dashboard-tab:hover { color: var(--text) !important; }

.dashboard-tab.active {
  color: var(--accent) !important;
  border-color: var(--accent) !important;
  box-shadow: inset 0 -2px 0 var(--accent), 0 0 8px rgba(255, 157, 0, 0.25) !important;
  text-shadow: 0 0 6px rgba(255, 157, 0, 0.5) !important;
}

/* ---------- 8. Доска: бетонный пол комплекса ---------- */
.board {
  border: 1px solid #2c3338 !important;
  border-style: solid !important;
  background:
    repeating-linear-gradient(0deg,
      rgba(0, 0, 0, 0) 0px, rgba(0, 0, 0, 0) 90px,
      rgba(0, 0, 0, 0.25) 90px, rgba(0, 0, 0, 0.25) 92px),
    repeating-linear-gradient(90deg,
      rgba(0, 0, 0, 0) 0px, rgba(0, 0, 0, 0) 90px,
      rgba(0, 0, 0, 0.25) 90px, rgba(0, 0, 0, 0.25) 92px),
    rgba(0, 0, 0, 0.25) !important;
  box-shadow: inset 0 0 40px rgba(0, 0, 0, 0.55) !important;
}

body.dark .board { background: rgba(0, 0, 0, 0.25) !important; }

/* ---------- 9. Карточки: потёртый металл High-Tech Industrial ---------- */
.card {
  background: var(--card-bg) !important;
  border: 1px solid #454e55 !important;
  border-color: #454e55 #0c0f11 #0c0f11 #454e55 !important;
  border-radius: 0 !important;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.55), inset 0 0 24px rgba(0, 0, 0, 0.35) !important;
  backdrop-filter: blur(3px) !important;
  -webkit-backdrop-filter: blur(3px) !important;
}

/* опасные-полосы на верхней кромке карточки */
.card::before {
  content: "" !important;
  position: absolute !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  height: 3px !important;
  background: repeating-linear-gradient(45deg,
    var(--accent) 0px, var(--accent) 7px,
    #14181b 7px, #14181b 14px) !important;
  opacity: 0.55 !important;
  pointer-events: none !important;
}

.card-header {
  background: linear-gradient(180deg, rgba(255, 157, 0, 0.09) 0%, rgba(0, 0, 0, 0) 100%) !important;
  border-bottom: 1px solid var(--line) !important;
  color: var(--accent) !important;
}

.card-header .title {
  text-transform: uppercase !important;
  letter-spacing: 2px !important;
  text-shadow: 0 0 7px rgba(255, 157, 0, 0.45) !important;
}

.card-settings:hover { color: var(--accent) !important; text-shadow: 0 0 6px rgba(255, 157, 0, 0.6) !important; }
.card-delete:hover { color: var(--danger) !important; text-shadow: 0 0 6px rgba(255, 59, 31, 0.6) !important; }
.card-pin[aria-pressed="true"] { color: var(--warning) !important; }

.card-body { color: var(--text) !important; }

/* строки показаний */
.line { border-bottom: 1px dotted var(--line) !important; }
.line .label {
  color: var(--muted) !important;
  letter-spacing: 1px !important;
}
.line .value {
  color: var(--text) !important;
  text-shadow: 0 0 6px rgba(255, 179, 71, 0.35) !important;
}

.section-title {
  color: var(--muted) !important;
  letter-spacing: 2px !important;
}

.value.warning { color: var(--warning) !important; text-shadow: 0 0 7px rgba(255, 176, 0, 0.55) !important; }
.value.danger { color: var(--danger) !important; text-shadow: 0 0 7px rgba(255, 59, 31, 0.6) !important; }
.value.ok { color: var(--ok) !important; text-shadow: 0 0 7px rgba(108, 255, 108, 0.5) !important; }

/* ---------- 10. Прогресс-бары: сигнальные шкалы Black Mesa ---------- */
.progress {
  border: 1px solid #3c444b !important;
  background: #0a0d0f !important;
  height: 12px !important;
}

.progress .fill {
  background: linear-gradient(180deg, #ffb340 0%, var(--accent) 60%, #b25f00 100%) !important;
  box-shadow: 0 0 8px rgba(255, 157, 0, 0.45) !important;
}

.progress .fill.warning {
  background: linear-gradient(180deg, #ffd24d 0%, var(--warning) 60%, #a86f00 100%) !important;
}

.progress .fill.danger {
  background: linear-gradient(180deg, #ff7a5c 0%, var(--danger) 60%, #8f1400 100%) !important;
  animation: hl1998-danger-pulse 1.1s infinite steps(2, start) !important;
}

@keyframes hl1998-danger-pulse {
  0% { filter: brightness(1); }
  50% { filter: brightness(1.5); }
  100% { filter: brightness(1); }
}

/* ---------- 11. Баннеры тревог ---------- */
.error-banner,
.temperature-alert-banner {
  background: rgba(60, 8, 0, 0.55) !important;
  border: 1px solid var(--danger) !important;
  color: #ff6a4d !important;
  text-transform: uppercase !important;
  letter-spacing: 1px !important;
  box-shadow: 0 0 14px rgba(255, 59, 31, 0.25), inset 0 0 20px rgba(255, 59, 31, 0.08) !important;
}

/* ---------- 12. Панель FPS ---------- */
.fps-panel {
  background: var(--card-bg) !important;
  border: 1px solid #454e55 !important;
  border-color: #454e55 #0c0f11 #0c0f11 #454e55 !important;
  box-shadow: inset 0 0 24px rgba(0, 0, 0, 0.35) !important;
}

.fps-metric,
.fps-card-metric {
  border: 1px solid var(--line) !important;
  background: rgba(0, 0, 0, 0.25) !important;
}

.fps-metric strong {
  color: var(--accent) !important;
  text-shadow: 0 0 6px rgba(255, 157, 0, 0.4) !important;
}

/* ---------- 13. Модальные окна ---------- */
.modal {
  background: rgba(13, 16, 18, 0.96) !important;
  border: 1px solid #454e55 !important;
  border-color: #454e55 #0c0f11 #0c0f11 #454e55 !important;
  border-radius: 0 !important;
  color: var(--text) !important;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.85), 0 0 40px rgba(0, 0, 0, 0.8), 0 0 18px rgba(255, 157, 0, 0.08) !important;
}

.modal h2,
.modal h3,
.modal .section-title {
  color: var(--accent) !important;
  text-transform: uppercase !important;
  letter-spacing: 2px !important;
  text-shadow: 0 0 7px rgba(255, 157, 0, 0.45) !important;
}

.modal-actions { border-top: 1px solid var(--line) !important; }

/* ---------- 14. Тосты-уведомления ---------- */
.toast {
  background: rgba(13, 16, 18, 0.95) !important;
  border: 1px solid var(--accent) !important;
  border-radius: 0 !important;
  color: var(--text) !important;
  box-shadow: 0 0 12px rgba(255, 157, 0, 0.25) !important;
  letter-spacing: 1px !important;
}

/* ---------- 15. Скроллбары: металлические направляющие ---------- */
::-webkit-scrollbar {
  width: 12px !important;
  height: 12px !important;
}

::-webkit-scrollbar-track {
  background: #0a0d0f !important;
  border-left: 1px solid #1c2125 !important;
}

::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, #3c444b 0%, #23282c 100%) !important;
  border: 1px solid #0c0f11 !important;
}

::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(180deg, #ff9d00 0%, #b25f00 100%) !important;
}

/* ---------- 16. Мелочи атмосферы ---------- */
a { color: var(--text) !important; }
a:hover { color: var(--accent) !important; }

::selection {
  background: var(--accent) !important;
  color: #17110a !important;
}

input:focus,
select:focus,
button:focus-visible {
  outline: 1px solid var(--accent) !important;
  outline-offset: 0 !important;
}

/* отключаем сканлайны для встроенного/терминального режимов,
   чтобы не ломать их собственную стилистику */
html.embedded-dashboard body::after { display: none !important; }
body.terminal-mode::after { display: none !important; }

/* ---------- 17. Выпуклый ЭЛТ-экран: бочкообразная дисторсия графиков ----------
   Имитация выпуклой кинескопной трубки (barrel distortion / screen curvature)
   средствами CSS: скруглённые «стеклянные» углы экрана, виньетирование к краям
   и блик сверху трубки. Истинная попиксельная бочкообразная дисторсия требует
   WebGL-шейдеров, поэтому здесь — визуальная аппроксимация в духе 1998 года. */
.source-history-canvas {
  border: 3px solid #343c42 !important;
  /* сильно выраженный изгиб: эллиптические углы как у выпуклой трубки */
  border-radius: 46px / 62px !important;
  background:
    /* яркий блик лампы на вершине выпуклого стекла */
    radial-gradient(90% 60% at 50% -12%, rgba(190, 225, 245, 0.17) 0%, rgba(0, 0, 0, 0) 60%),
    /* янтарное фосфорное свечение снизу экрана */
    radial-gradient(60% 45% at 50% 108%, rgba(255, 157, 0, 0.08) 0%, rgba(0, 0, 0, 0) 70%),
    /* мелкая развёртка кинескопа (scanlines) поверх фона трубы */
    repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.16) 0px, rgba(0, 0, 0, 0.16) 1px, rgba(0, 0, 0, 0) 2px, rgba(0, 0, 0, 0) 4px),
    /* глубокое виньетирование: центр выпуклый, края сильно уходят в тень */
    radial-gradient(135% 120% at 50% 50%, rgba(0, 0, 0, 0) 45%, rgba(0, 0, 0, 0.34) 78%, rgba(0, 0, 0, 0.62) 100%),
    linear-gradient(180deg, #0e1216 0%, #080b0d 100%) !important;
  box-shadow:
    /* глубокое затемнение изогнутых краёв стекла */
    inset 0 0 60px 22px rgba(0, 0, 0, 0.75) !important,
    /* блик по верхней кромке стекла */
    inset 0 3px 14px rgba(255, 255, 255, 0.10) !important,
    /* тень по нижней кромке — экран как будто выдавлен наружу */
    inset 0 -14px 26px rgba(0, 0, 0, 0.5) !important,
    /* янтарное свечение трубки наружу + тонкая кромка */
    0 0 26px rgba(255, 157, 0, 0.16), 0 0 3px rgba(255, 157, 0, 0.35) !important;
  /* фосфорная подсветка: график чуть насыщеннее и контрастнее, как на ЭЛТ */
  filter: saturate(1.12) contrast(1.06) !important;
  /* лёгкий perspective-наклон — экран как вставленный в выпуклый корпус */
  transform: perspective(900px) rotateX(0.6deg) !important;
}

/* индикаторы нагрузки — выпуклые «трубки» старого монитора */
.progress {
  border-radius: 8px / 14px !important;
  box-shadow: inset 0 0 14px rgba(0, 0, 0, 0.7), inset 0 1px 3px rgba(255, 255, 255, 0.08) !important;
}

/* ---------- 18. Уважение к reduced motion ---------- */
@media (prefers-reduced-motion: reduce) {
  body::after,
  .titlebar::before,
  .titlebar::after,
  .progress .fill.danger {
    animation: none !important;
  }
}
`;

  var VENDOR_BASE = "/static/vendor/";
  var CDN_BASE = "https://cdn.jsdelivr.net/npm/three@0.147.0/";
  var MODEL_URL = "/static/models/headcrab.glb";

  /* поведение (порт демо-страницы headcrab-demo) */
  var TARGET_SEL = ".card";
  var ALERT_R = 110;        // px — радиус, в котором краб замечает курсор
  var CRAB_R = 12;          // px — «радиус» краба для столкновений с окнами
  var MAX_TURN = 6.5;       // рад/с — предельная угловая скорость (плавный разворот)
  var MAX_TURN_FAST = 11;   // рад/с в панике
  var CRAB_LEN_PX = 46;     // длина краба на экране

  function loadScript(url) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement("script");
      s.src = url;
      s.async = false;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error("не загрузился " + url)); };
      document.head.appendChild(s);
    });
  }

  /* сначала локальный /static/vendor, при неудаче — CDN (например, для собранного exe
     без этих файлов в бандле) */
  function loadVendor(localName, cdnPath) {
    return loadScript(VENDOR_BASE + localName).catch(function () {
      return loadScript(CDN_BASE + cdnPath);
    });
  }

  /* ---- путь: скруглённый прямоугольник (inset 2px, radius 3px) ---- */
  function roundedRectPath(w, h, inset, r, arcSeg) {
    var pts = [];
    var x0 = inset, y0 = inset, x1 = w - inset, y1 = h - inset;
    function push(x, y) { pts.push([x, y]); }
    push(x0 + r, y0); push(x1 - r, y0);
    var i, a;
    for (i = 1; i <= arcSeg; i++) {
      a = (-Math.PI / 2) + (Math.PI / 2) * (i / arcSeg);
      push(x1 - r + r * Math.cos(a), y0 + r + r * Math.sin(a));
    }
    push(x1, y1 - r);
    for (i = 1; i <= arcSeg; i++) {
      a = (Math.PI / 2) * (i / arcSeg);
      push(x1 - r + r * Math.cos(a), y1 - r + r * Math.sin(a));
    }
    push(x0 + r, y1);
    for (i = 1; i <= arcSeg; i++) {
      a = Math.PI / 2 + (Math.PI / 2) * (i / arcSeg);
      push(x0 + r + r * Math.cos(a), y1 - r + r * Math.sin(a));
    }
    push(x0, y0 + r);
    for (i = 1; i <= arcSeg; i++) {
      a = Math.PI + (Math.PI / 2) * (i / arcSeg);
      push(x0 + r + r * Math.cos(a), y0 + r + r * Math.sin(a));
    }
    pts.push(pts[0].slice());
    var cum = [0];
    for (i = 1; i < pts.length; i++) {
      var dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1];
      cum.push(cum[i - 1] + Math.hypot(dx, dy));
    }
    return { pts: pts, cum: cum, total: cum[cum.length - 1] };
  }

  function pointAt(path, d) {
    var L = path.total;
    d = ((d % L) + L) % L;
    var cum = path.cum, pts = path.pts;
    var i = 0;
    while (i < cum.length - 2 && cum[i + 1] < d) i++;
    var segLen = cum[i + 1] - cum[i] || 1;
    var t = (d - cum[i]) / segLen;
    var ax = pts[i][0], ay = pts[i][1], bx = pts[i + 1][0], by = pts[i + 1][1];
    var tx = bx - ax, ty = by - ay;
    var tl = Math.hypot(tx, ty) || 1;
    return { x: ax + (bx - ax) * t, y: ay + (by - ay) * t, tx: tx / tl, ty: ty / tl };
  }

  /* ---- хелперы элементов страницы (мировые координаты, Y вверх) ---- */
  function targetEls() {
    return Array.prototype.slice.call(document.querySelectorAll(TARGET_SEL))
      .filter(function (el) {
        var r = el.getBoundingClientRect();
        return r.width >= 14 && r.height >= 10;
      });
  }
  function elPath(el) {
    var r = el.getBoundingClientRect();
    return roundedRectPath(r.width, r.height, 2, 3, 4);
  }
  function nearestPerim(el, wx, wy, H) {
    var r = el.getBoundingClientRect(), path = elPath(el);
    var best = 0, bd = 1e9, N = 64;
    for (var i = 0; i <= N; i++) {
      var p = pointAt(path, path.total * i / N);
      var x = r.left + p.x, y = H - (r.top + p.y);
      var d = (x - wx) * (x - wx) + (y - wy) * (y - wy);
      if (d < bd) { bd = d; best = path.total * i / N; }
    }
    return best;
  }
  function perimPoint(el, d, H) {
    var r = el.getBoundingClientRect(), path = elPath(el);
    var p = pointAt(path, d);
    return { x: r.left + p.x, y: H - (r.top + p.y) };
  }
  function insideEl(el, wx, wy, H) {
    var r = el.getBoundingClientRect();
    return wx > r.left - CRAB_R && wx < r.right + CRAB_R &&
           wy > H - r.bottom - CRAB_R && wy < H - r.top + CRAB_R;
  }
  function pickCross(w, fromEl, H) {
    var els = targetEls();
    if (!els.length) return;
    var el = els[Math.floor(Math.random() * els.length)];
    for (var t = 0; t < 8 && els.length > 1 && el === fromEl; t++)
      el = els[Math.floor(Math.random() * els.length)];
    w.crossEl = el;
    w.crossD = Math.random() * elPath(el).total;
    w.speed = 30 + Math.random() * 45;
  }
  function startEdge(w, el, lenPx, H) {
    w.state = "edge";
    w.onEl = el;
    w.edgeD = nearestPerim(el, w.x, w.y, H);
    w.edgeDir = Math.random() < 0.5 ? 1 : -1;
    w.edgeLeft = lenPx || (120 + Math.random() * 420);
    w.crossEl = null;
  }
  function startIdle(w, t) {
    w.state = "idle";
    w.timer = t || (0.8 + Math.random() * 2.4);
    w.groom = Math.random() < 0.45;   // часть пауз — «чистка лапок»
    w.lookBase = w.heading;
    w.crossEl = null;
  }
  /* плавный доворот заголовления к целевому углу (ограниченная угловая скорость) */
  function turnToward(w, desired, dt, rate) {
    var diff = desired - w.heading;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    var max = rate * dt;
    w.heading += Math.max(-max, Math.min(max, diff));
  }

  /* ориентация: голова модели (после поправки -X) -> касательная пути; спина (+Y) -> в экран (+Z) */
  var _m = null;
  function orient(root, tx, ty) {
    var c0x = -tx, c0y = -ty, c0z = 0;
    var c1x = 0, c1y = 0, c1z = 1;
    var c2x = c0y * c1z - c0z * c1y;
    var c2y = c0z * c1x - c0x * c1z;
    var c2z = c0x * c1y - c0y * c1x;
    _m.makeBasis(
      new THREE.Vector3(c0x, c0y, c0z),
      new THREE.Vector3(c1x, c1y, c1z),
      new THREE.Vector3(c2x, c2y, c2z));
    root.quaternion.setFromRotationMatrix(_m);
  }

  /* ---------- оверлей: WebGL-canvas + модель + FSM ---------- */
  function createHeadcrab(api) {
    var canvas = document.createElement("canvas");
    canvas.id = "hlHeadcrabOverlay";
    canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9000;";
    document.body.appendChild(canvas);

    var W = global.innerWidth, H = global.innerHeight;
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    var scene = new THREE.Scene();
    var camera = new THREE.OrthographicCamera(0, W, H, 0, -1000, 1000);
    camera.position.set(0, 0, 500);
    scene.add(new THREE.HemisphereLight(0xfff2dd, 0x2e261c, 1.15));
    var dl = new THREE.DirectionalLight(0xffffff, 1.7);
    dl.position.set(-300, 400, 600);
    scene.add(dl);
    var dl2 = new THREE.DirectionalLight(0x8899bb, 0.5);
    dl2.position.set(400, -200, 300);
    scene.add(dl2);
    _m = new THREE.Matrix4();

    function resize() {
      W = global.innerWidth; H = global.innerHeight;
      renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
      renderer.setSize(W, H, false);
      camera.left = 0; camera.right = W; camera.top = H; camera.bottom = 0;
      camera.updateProjectionMatrix();
    }
    global.addEventListener("resize", resize);
    resize();

    var mouseX = -1e9, mouseY = -1e9;
    function onMove(e) { mouseX = e.clientX; mouseY = e.clientY; }
    global.addEventListener("pointermove", onMove);

    var paused = global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var w = null;               // заполняется после загрузки GLB
    var raf = 0, last = performance.now(), lookPhase = 0;
    var destroyed = false;

    new THREE.GLTFLoader().load(MODEL_URL, function (gltf) {
      if (destroyed) return;
      var proto = gltf.scene;
      /* в системе координат модели голова смотрит в +Z, верх в +Y;
         orient() ожидает голову в -X и верх в +Y  =>  поворот на -90° вокруг Y */
      var corr = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), -Math.PI / 2);
      var box = new THREE.Box3().setFromObject(proto);
      var size = box.getSize(new THREE.Vector3());
      var center = box.getCenter(new THREE.Vector3());
      var lenUnits = Math.max(size.x, size.z, 1e-6);
      var runClips = gltf.animations.filter(function (a) { return /run/i.test(a.name); });
      var clipPool = runClips.length ? runClips : gltf.animations;

      var root = new THREE.Object3D();
      var holder = new THREE.Object3D();
      var fix = new THREE.Object3D();
      fix.quaternion.copy(corr);
      var off = new THREE.Object3D();
      off.position.copy(center).negate();
      /* SkeletonUtils.clone — копия со своим скелетом (обычный clone делит skeleton и ломает скиннинг) */
      var clone = THREE.SkeletonUtils.clone(proto);
      off.add(clone);
      fix.add(off);
      holder.add(fix);
      root.add(holder);
      scene.add(root);
      holder.scale.setScalar(CRAB_LEN_PX / lenUnits);
      var mixer = new THREE.AnimationMixer(clone);
      if (clipPool.length) mixer.clipAction(clipPool[0]).play();

      w = {
        root: root, mixer: mixer,
        x: W * 0.5, y: H * 0.5,
        heading: 0,
        state: "idle", timer: 0.5,
        speed: 50,
        onEl: null, edgeD: 0, edgeDir: 1, edgeLeft: 0,
        crossEl: null, crossD: 0,
        lookBase: 0, groom: false,
        alertCd: 0, alertPlan: "stare",
        fleeX: 1, fleeY: 0
      };
    }, undefined, function (err) {
      console.error("Half-Life Headcrab: ошибка загрузки GLB", err);
      if (api && api.showToast)
        api.showToast("Хедкраб не загрузился: нет модели " + MODEL_URL +
          " — скопируйте headcrab.glb в static\\models работающего приложения", "error");
    });

    function tick(now) {
      if (destroyed) return;
      raf = global.requestAnimationFrame(tick);
      var dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (w && !paused) {
        var mx = mouseX, my = H - mouseY;   // курсор в мировых координатах (Y вверх)
        var dc = Math.hypot(mx - w.x, my - w.y);
        w.alertCd = Math.max(0, w.alertCd - dt);

        /* стимул: краб замечает курсор рядом — замереть и посмотреть на него */
        if (w.alertCd <= 0 && dc < ALERT_R &&
            (w.state === "idle" || w.state === "edge" || w.state === "cross")) {
          w.state = "alert";
          w.timer = 0.35;
          w.alertPlan = Math.random() < 0.6 ? "flee" : "stare";
          w.alertCd = 2.5;
        }

        var mixRate = 1;
        if (w.state === "alert") {
          turnToward(w, Math.atan2(my - w.y, mx - w.x), dt, MAX_TURN_FAST);
          mixRate = 0.05;                    // замирает
          w.timer -= dt;
          if (w.timer <= 0) {
            if (w.alertPlan === "flee") {
              /* испуганный рывок прочь от курсора (черта хедкраба) */
              w.state = "flee";
              w.timer = 0.5 + Math.random() * 0.4;
              var a = Math.atan2(w.y - my, w.x - mx) + (Math.random() - 0.5) * 0.9;
              w.fleeX = Math.cos(a); w.fleeY = Math.sin(a);
              w.speed = 95;
            } else {
              startIdle(w, 0.6 + Math.random());
            }
          }
        } else if (w.state === "flee") {
          w.x += w.fleeX * w.speed * dt;
          w.y += w.fleeY * w.speed * dt;
          turnToward(w, Math.atan2(w.fleeY, w.fleeX), dt, MAX_TURN_FAST);
          mixRate = 1.7;
          w.timer -= dt;
          if (w.timer <= 0) {
            w.speed = 30 + Math.random() * 45;
            startIdle(w, 0.4 + Math.random() * 0.8);
          }
        } else if (w.state === "edge" && w.onEl) {
          /* ползём по границе элемента в случайную сторону */
          var path = elPath(w.onEl);
          var step = w.speed * dt;
          w.edgeD = (w.edgeD + w.edgeDir * step + path.total) % path.total;
          var p0 = perimPoint(w.onEl, w.edgeD, H);
          var p1 = perimPoint(w.onEl, (w.edgeD + w.edgeDir * 6 + path.total) % path.total, H);
          var edx = p1.x - p0.x, edy = p1.y - p0.y;
          var l = Math.hypot(edx, edy) || 1;
          w.x = p0.x; w.y = p0.y;
          turnToward(w, Math.atan2(edy / l, edx / l), dt, MAX_TURN);
          w.edgeLeft -= step;
          if (w.edgeLeft <= 0) {
            if (Math.random() < 0.45) startIdle(w);
            else { pickCross(w, w.onEl, H); if (w.crossEl) w.state = "cross"; else startIdle(w); }
          }
        } else if (w.state === "cross" && w.crossEl) {
          var t = perimPoint(w.crossEl, w.crossD, H);
          var cdx = t.x - w.x, cdy = t.y - w.y;
          var dist = Math.hypot(cdx, cdy);
          /* упор в «окно»: наткнулись на другой элемент — ползём по его границе */
          var els = targetEls();
          for (var i = 0; i < els.length; i++) {
            var el = els[i];
            if (el === w.crossEl || el === w.onEl) continue;
            if (insideEl(el, w.x, w.y, H)) { startEdge(w, el, null, H); break; }
          }
          if (w.state === "cross") {
            if (dist < 2) {
              if (Math.random() < 0.6) startEdge(w, w.crossEl, null, H);
              else startIdle(w);
            } else {
              var ux = cdx / dist, uy = cdy / dist;
              w.x += ux * w.speed * dt;
              w.y += uy * w.speed * dt;
              turnToward(w, Math.atan2(uy, ux), dt, MAX_TURN);
            }
          }
        } else {
          /* idle: стоит, осматривается или чистит лапки */
          lookPhase += dt;
          w.timer -= dt;
          var amp = w.groom ? 0.25 : 0.7;
          turnToward(w, w.lookBase + Math.sin(lookPhase * (w.groom ? 2.2 : 1.1)) * amp, dt, MAX_TURN * 0.5);
          mixRate = w.groom ? 0.15 : 0.3;
          if (w.timer <= 0) {
            if (w.onEl && Math.random() < 0.5) startEdge(w, w.onEl, null, H);
            else { pickCross(w, w.onEl, H); if (w.crossEl) w.state = "cross"; else startIdle(w); }
          }
        }
        w.mixer.update(dt * mixRate);
      }
      if (w) {
        w.root.position.set(w.x, w.y, 0);
        orient(w.root, Math.cos(w.heading), Math.sin(w.heading));
      }
      renderer.render(scene, camera);
    }
    raf = global.requestAnimationFrame(tick);

    return {
      destroy: function () {
        destroyed = true;
        if (raf) global.cancelAnimationFrame(raf);
        global.removeEventListener("resize", resize);
        global.removeEventListener("pointermove", onMove);
        if (w && w.root.parent) w.root.parent.remove(w.root);
        renderer.dispose();
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      }
    };
  }

  /* ---------- контракт пакета темы ---------- */
  global.SystemMonitorThemePackage = {
    name: "Half-Life 1998 — Headcrab (3D)",
    activate: function (api) {
      var style = document.createElement("style");
      style.id = "systemMonitorHalfLifeHeadcrabStyles";
      style.textContent = THEME_CSS;
      document.head.appendChild(style);

      var crab = null;
      loadVendor("three.min.js", "build/three.min.js")
        .then(function () { return loadVendor("GLTFLoader.js", "examples/js/loaders/GLTFLoader.js"); })
        .then(function () { return loadVendor("SkeletonUtils.js", "examples/js/utils/SkeletonUtils.js"); })
        .then(function () {
          crab = createHeadcrab(api);
          if (api && api.showToast)
            api.showToast("Хедкраб поселился на дашборде (модель CC-BY-4.0, Skeletal_raven_arts)", "info");
        })
        .catch(function (error) {
          console.error("Half-Life Headcrab theme:", error);
          if (api && api.showToast)
            api.showToast("Хедкраб не завёлся: " + error.message, "error");
        });

      return {
        destroy: function () {
          if (crab) { try { crab.destroy(); } catch (e) {} }
          style.remove();
        }
      };
    }
  };
})(window);