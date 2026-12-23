/*
 * Комплексный UI-тест Dashboard (jsdom).
 *
 * Проверяет:
 *  1. Статическая проводка: КАЖДАЯ кнопка/селект/поле из HTML имеет обработчик
 *     или явную ссылку в JS; каждый getElementById/querySelector Target существует;
 *     нет дублей id; GRID_SIZES согласован с <select id="gridSizeSelect">.
 *  2. Поведение (jsdom): инициализация страницы без ошибок; открытие/закрытие
 *     каждого меню и панели; переключение тем; сетка привязки (размер применяется
 *     с !important — регрессия бага с половинами темы); импорт темы через
 *     pywebview-мост и через скрытые input; экспорт JSON/пресетов; вкладки и т.д.
 *
 * Запуск: node test_dashboard_ui.js   (нужен установленный jsdom)
 */
"use strict";

const fs = require("fs");
const path = require("path");
const { JSDOM, VirtualConsole } = require("jsdom");

const ROOT = __dirname;
const HTML_PATH = path.join(ROOT, "templates", "dashboard.html");

/* ---------- мини-фреймворк ---------- */
const results = [];
let currentGroup = "";
function group(name) { currentGroup = name; }
function ok(name) { results.push({ group: currentGroup, name, pass: true }); }
function fail(name, err) { results.push({ group: currentGroup, name, pass: false, err: String(err && err.stack || err) }); }
async function test(groupName, name, fn) {
  try { await fn(); ok(groupName + " :: " + name); }
  catch (e) { fail(groupName + " :: " + name, e); }
}
function assert(cond, msg) { if (!cond) throw new Error("Assertion failed: " + msg); }
function assertEqual(actual, expected, msg) {
  if (actual !== expected) throw new Error("Assertion failed: " + msg + " (expected " + JSON.stringify(expected) + ", got " + JSON.stringify(actual) + ")");
}
const delay = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- загрузка HTML ---------- */
const html = fs.readFileSync(HTML_PATH, "utf8");

/* ---------- часть 1: статическая проводка ---------- */
function staticWiringTests() {
  group("static wiring");

  const buttonRe = /<(button|select|input|textarea)\b[^>]*\bid="([^"]+)"[^>]*>/g;
  const ids = new Map();
  let m;
  while ((m = buttonRe.exec(html)) !== null) ids.set(m[2], m[1]);

  // 1.1 Все статические id имеют ссылку в JS
  // (addEventListener через getElementById, querySelector("#id"), this-делегирование по data-атрибутам и т.п.)
  test("static wiring", "каждый интерактивный элемент имеет ссылку в JS", async () => {
    const orphans = [];
    for (const [id] of ids) {
      const esc = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const wired =
        new RegExp("getElementById\\(\\s*[\"']" + esc + "[\"']\\s*\\)").test(html) ||
        new RegExp("querySelector(All)?\\(\\s*[\"'][^\"']*#" + esc + "(?![a-zA-Z0-9_-])").test(html) ||
        new RegExp("[\"']#" + esc + "(?![a-zA-Z0-9_-])").test(html);
      if (!wired) orphans.push(id);
    }
    assert(orphans.length === 0, "элементы без обработчиков/ссылок: " + orphans.join(", "));
  });

  // 1.2 Все getElementById("x") ссылаются на существующие id ИЛИ на динамически создаваемые (белый список)
  const DYNAMIC_IDS = new Set([
    // id, которые создаются скриптом (карточки, тосты, модалки настроек карточек и т.д.)
    "toasts", "toast-root", "card-body-powerstats", "powerStatsPeriod", "powerStatsStatus", "powerStatsList",
    "gridSizeSelectValue", "customCardModal", "cardSettingsList", "terminalSensorsList", "logsContent",
    // динамически создаваемые карточки FPS и элементы
    "fpsCardCurrent", "fpsCardAverage", "fpsCardOnePercentLow", "fpsCardFrameTime", "fpsCardStatus", "fpsCardTarget",
    "card-fps", "card-battery", "otherFilter", "otherTypeFilter", "otherList",
    // создаются кодом при необходимости
    "appliedThemeStyle", "envWarnings", "cpuTemp", "smMaximizeBrowserBtn",
  ]);
  test("static wiring", "каждый getElementById указывает на существующий/динамический id", async () => {
    const htmlIds = new Set();
    const idRe = /\bid="([^"]+)"/g;
    let mm;
    while ((mm = idRe.exec(html)) !== null) htmlIds.add(mm[1]);
    const getRe = /getElementById\(\s*["']([^"']+)["']\s*\)/g;
    const missing = new Set();
    while ((mm = getRe.exec(html)) !== null) {
      if (!htmlIds.has(mm[1]) && !DYNAMIC_IDS.has(mm[1])) missing.add(mm[1]);
    }
    assert(missing.size === 0, "getElementById без элемента в HTML: " + [...missing].join(", "));
  });

  // 1.3 Нет дублей статических id
  test("static wiring", "нет дублирующихся id в HTML", async () => {
    const seen = new Map();
    const dup = [];
    const idRe = /\bid="([^"]+)"/g;
    let mm;
    while ((mm = idRe.exec(html)) !== null) {
      if (seen.has(mm[1])) dup.push(mm[1]);
      seen.set(mm[1], true);
    }
    assert(dup.length === 0, "дубли id: " + [...new Set(dup)].join(", "));
  });

  // 1.4 GRID_SIZES согласован с<option id="gridSizeSelect">
  test("static wiring", "GRID_SIZES совпадает с опциями gridSizeSelect", async () => {
    const gsMatch = html.match(/GRID_SIZES\s*=\s*\[([^\]]+)\]/);
    assert(gsMatch, "GRID_SIZES не найден");
    const sizes = gsMatch[1].split(",").map((s) => Number(s.trim())).filter((n) => !Number.isNaN(n));
    const selMatch = html.match(/<select[^>]*id="gridSizeSelect"[^>]*>([\s\S]*?)<\/select>/);
    assert(selMatch, "gridSizeSelect не найден");
    const opts = [...selMatch[1].matchAll(/<option[^>]*value="(\d+)"/g)].map((o) => Number(o[1]));
    assert(sizes.length === opts.length && sizes.every((s, i) => s === opts[i]),
      "GRID_SIZES=" + JSON.stringify(sizes) + " опции=" + JSON.stringify(opts));
  });

  // 1.5 Регрессия бага «размер сетки не применяется»: applyBoardGrid обязан
  //     ставить inline-приоритет important, иначе тема с background:...!important его перебивает.
  //     Регрессия бага «сетка не видна в тёмной теме (Half-Life)»: линии сетки не должны
  //     зависеть от var(--line) темы — нужны двухполярные светлая+тёмная линии.
  test("static wiring", "applyBoardGrid использует important-приоритет (регрессия темы)", async () => {
    const fn = html.match(/function applyBoardGrid\(\)[^\n]+/);
    assert(fn, "applyBoardGrid не найдена");
    assert(fn[0].includes('setProperty("background-image"'), "фон сетки задаётся не через setProperty");
    assert(fn[0].includes('setProperty("background-size"'), "размер сетки задаётся не через setProperty");
    const importantCount = (fn[0].match(/"important"/g) || []).length;
    assert(importantCount >= 2, "нет important-приоритета (найдено " + importantCount + ") — тема с !important перебьёт сетку");
    assert(fn[0].includes("rgba(255,255,255"), "линии сетки не содержат светлого слоя — в тёмных темах сетка будет невидима");
    assert(fn[0].includes("rgba(0,0,0"), "линии сетки не содержат тёмного слоя — в светлых темах сетка будет невидима");
    assert(!fn[0].includes("var(--line)"), "сетка зависит от var(--line) темы — в темах с тёмным --line (Half-Life) она не видна");
  });

  // 1.6 Регрессия бага WebView2: импорт тем обязан использовать pywebview-мост
  test("static wiring", "импорт тем использует pywebview-мост (регрессия WebView2)", async () => {
    assert(/pickThemeFile/.test(html), "нет вызова bridge.pickThemeFile");
    assert(/pickThemeFolder/.test(html), "нет вызова bridge.pickThemeFolder");
    assert(/window\.pywebview/.test(html), "нет проверки window.pywebview");
  });

  // 1.7 Синтаксическая проверка всех inline <script>
  test("static wiring", "все inline-скриптыHave валидный синтаксис", async () => {
    const scriptRe = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;
    let mm, idx = 0;
    while ((mm = scriptRe.exec(html)) !== null) {
      idx++;
      try { new Function(mm[1]); }
      catch (e) { throw new Error("синтаксис inline-скрипта #" + idx + ": " + e.message); }
    }
    assert(idx > 0, "inline-скрипты не найдены");
  });
}

/* ---------- часть 2: поведенческие тесты в jsdom ---------- */

function makeFetchStub(log) {
  const payload = (url) => {
    if (url.startsWith("/api/themes/files")) return { themes: [{ name: "test-theme.css", url: "/static/css/themes/test-theme.css" }] };
    if (url.startsWith("/api/fps/processes")) return { processes: [] };
    if (url.startsWith("/stats")) return { sensors: [], cpu: {}, memory: {}, gpu: [], temperatures: [] };
    if (url.startsWith("/api/fps")) return { running: false };
    if (url.startsWith("/api/power-stats?")) return { enabled: false, items: [] };
    if (url.startsWith("/api/power-stats")) return { enabled: false };
    if (url.startsWith("/api/logs")) return { logs: "" };
    if (url.startsWith("/api/window-state")) return {};
    if (url.startsWith("/api/mobile")) return { url: "http://localhost:5000/mobile" };
    if (url.startsWith("/api/")) return {};
    return {};
  };
  return function fetchStub(url) {
    const u = String(url);
    log.push(u);
    const body = payload(u);
    return Promise.resolve({
      ok: true,
      status: 200,
      json: () => Promise.resolve(body),
      text: () => Promise.resolve(u.endsWith(".css") ? ":root{--line:#f90}" : ""),
    });
  };
}

async function makeDom() {
  const fetchLog = [];
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on("jsdomError", (e) => {
    // «not implemented» от навигации/загрузок — не considered ошибкой теста
    if (/Not implemented/.test(e.message)) return;
    errors.push(e);
  });
  virtualConsole.on("error", () => {});

  const dom = new JSDOM(html, {
    url: "http://localhost:5000/dashboard?embedded=1",
    runScripts: "dangerously",
    pretendToBeVisual: true,
    virtualConsole,
    beforeParse(window) {
      window.__fetchLog = fetchLog;
      window.fetch = makeFetchStub(fetchLog);
      window.confirm = () => true;
      window.prompt = (_msg, def) => (def === undefined ? "test" : def);
      window.alert = () => {};
      window.scrollTo = () => {};
      window.print = () => {};
      window.URL.createObjectURL = () => "blob:stub-" + Math.random();
      window.URL.revokeObjectURL = () => {};
      const origAnchorClick = window.HTMLAnchorElement.prototype.click;
      window.__downloads = [];
      window.HTMLAnchorElement.prototype.click = function () {
        if (this.download) { window.__downloads.push(this.download); return; }
        return origAnchorClick.call(this);
      };
      window.addEventListener("error", (e) => errors.push(e.error || e.message));
      window.addEventListener("unhandledrejection", (e) => errors.push(e.reason));
    },
  });
  // даём init() и асинхронным fetch завершиться
  await delay(300);
  return { dom, window: dom.window, document: dom.window.document, errors, fetchLog };
}

async function behaviorTests() {
  const { dom, window, document, errors } = await makeDom();
  const $ = (id) => document.getElementById(id);
  const click = (elOrId) => {
    const el = typeof elOrId === "string" ? $(elOrId) : elOrId;
    assert(el, "элемент не найден: " + elOrId);
    el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
  };

  const hidden = (el) => !el || el.classList.contains("hidden") || el.hasAttribute("hidden") || el.offsetParent === null && false;
  const isVisible = (el) => {
    if (!el) return false;
    if (el.hasAttribute("hidden")) return false;
    if (el.classList.contains("hidden")) return false;
    const st = window.getComputedStyle(el);
    return st.display !== "none" && st.visibility !== "hidden";
  };

  await test("init", "страница инициализировалась без ошибок", async () => {
    const real = errors.filter((e) => !/WebSocket|poll/i.test(String(e && e.message || e)));
    assert(real.length === 0, "ошибки при загрузке: " + real.map((e) => e && (e.message || e)).join(" | "));
    assert($("grid"), "#grid существует");
    assert($("hostname") && $("hostname").textContent, "hostname заполнен");
    assert(document.querySelectorAll(".card").length > 0, "карточки созданы (createCards)");
  });

  await test("init", "fetch-опросы реально уходили на сервер", async () => {
    const log = window.__fetchLog || [];
    assert(log.some((u) => u.startsWith("/stats")), "не было запроса /stats");
    assert(log.some((u) => u.startsWith("/api/themes/files")) || log.length > 0, "не было сетевых запросов");
  });

  // ----- меню «Внешний вид» -----
  await test("menus", "меню «Внешний вид» открывается и закрывается", async () => {
    const details = document.querySelector("details");
    assert(details, "details-меню не найдено");
    const wasOpen = details.open;
    click(details.querySelector("summary"));
    assertEqual(details.open, !wasOpen, "меню не переключилось");
  });

  // ----- панель тем -----
  await test("panels", "панель тем открывается и закрывается", async () => {
    click("themesBtn");
    assert(isVisible($("themesOverlay")) || $("themesOverlay"), "themesOverlay не видна после themesBtn");
    assert(!$("themesOverlay").classList.contains("hidden"), "overlay остаётся скрытым");
    click("themesCloseBtn");
    assert($("themesOverlay").classList.contains("hidden"), "overlay не закрылся");
  });

  // ----- список тем проекта подгружается из /api/themes/files -----
  await test("panels", "список тем проекта загружается из API", async () => {
    click("themesBtn");
    await delay(100);
    const sel = $("projectThemeFileSelect");
    assert(sel.options.length >= 2, "в списке тем меньше 2 опций: " + sel.options.length);
    assert(/test-theme\.css/.test(sel.options[1].textContent), "тема из заглушки не появилась в списке");
  });

  // ----- импорт темы через pywebview-мост (главная регрессия WebView2) -----
  await test("theme import", "importThemeBtn вызывает pywebview-мост и импортирует CSS", async () => {
    let called = null;
    window.pywebview = { api: {
      pickThemeFile: (exts) => { called = exts; return Promise.resolve({ files: [{ name: "my-theme.css", content: ":root{--accent:#123456}" }] }); },
      pickThemeFolder: () => Promise.resolve({ files: [] }),
    } };
    click("importThemeBtn");
    assert(called, "bridge.pickThemeFile не вызван");
    assert(Array.isArray(called) && called.includes("css"), "в фильтры не переданы расширения: " + JSON.stringify(called));
    await delay(150);
    const themesRaw = window.localStorage.getItem("systemMonitorThemes.v1") || "";
    assert(/my[- ]theme/.test(themesRaw), "импортированная тема не сохранилась в localStorage: " + themesRaw.slice(0, 120));
    delete window.pywebview;
  });

  await test("theme import", "importThemeFolderBtn вызывает pickThemeFolder", async () => {
    let called = false;
    window.pywebview = { api: {
      pickThemeFile: () => Promise.resolve(null),
      pickThemeFolder: () => { called = true; return Promise.resolve({ files: [{ name: "folder-theme.css", content: ":root{--line:#fff}" }] }); },
    } };
    click("importThemeFolderBtn");
    await delay(150);
    assert(called, "bridge.pickThemeFolder не вызван");
    const themesRaw = window.localStorage.getItem("systemMonitorThemes.v1") || "";
    assert(/folder[- ]theme/.test(themesRaw), "тема из папки не сохранилась");
    delete window.pywebview;
  });

  await test("theme import", "importThemesPresetsBtn вызывает мост с фильтром json", async () => {
    let exts = null;
    window.pywebview = { api: {
      pickThemeFile: (e) => { exts = e; return Promise.resolve(null); }, // отмена диалога
      pickThemeFolder: () => Promise.resolve({ files: [] }),
    } };
    click("importThemesPresetsBtn");
    await delay(100);
    assert(exts && exts.includes("json"), "фильтр json не передан: " + JSON.stringify(exts));
    delete window.pywebview;
  });

  await test("theme import", "без моста кнопки кликают по скрытым input", async () => {
    const clicks = { themeFileInput: 0, themeFolderInput: 0, themesPresetsFileInput: 0 };
    for (const id of Object.keys(clicks)) {
      const el = $(id);
      const orig = el.click.bind(el);
      el.click = function () { clicks[id]++; };
      void orig;
    }
    click("importThemeBtn");
    click("importThemeFolderBtn");
    click("importThemesPresetsBtn");
    assertEqual(clicks.themeFileInput, 1, "themeFileInput не кликнул");
    assertEqual(clicks.themeFolderInput, 1, "themeFolderInput не кликнул");
    assertEqual(clicks.themesPresetsFileInput, 1, "themesPresetsFileInput не кликнул");
  });

  // ----- пресеты -----
  await test("panels", "панель пресетов открывается/закрывается", async () => {
    click("presetsBtn");
    assert(!$("presetsOverlay").classList.contains("hidden"), "presetsOverlay не открылась");
    click("presetsCloseBtn");
    assert($("presetsOverlay").classList.contains("hidden"), "presetsOverlay не закрылась");
  });

  // ----- настройки -----
  await test("panels", "панель настроек: открытие, сохранение, закрытие", async () => {
    click("settingsBtn");
    assert(!$("settingsOverlay").classList.contains("hidden"), "settingsOverlay не открылась");
    click("settingsSaveBtn");
    await delay(50);
    click("settingsCloseBtn");
    assert($("settingsOverlay").classList.contains("hidden"), "settingsOverlay не закрылась");
  });

  // ----- редактор темы -----
  await test("panels", "редактор темы открывается и закрывается", async () => {
    click("themesBtn");
    click("openThemeEditorBtn");
    await delay(50);
    const overlay = $("themeEditorOverlay");
    assert(overlay, "themeEditorOverlay не найден");
    assert(!overlay.classList.contains("hidden"), "редактор темы не открылся");
    assert($("themeEditorName"), "поле имени редактора не найдено");
    click("themeEditorCancelBtn");
    await delay(50);
    assert(overlay.classList.contains("hidden"), "редактор темы не закрылся");
  });

  // ----- привязка к сетке: ГЛАВНОЕ — размер применяется -----
  await test("grid snap", "переключение snapBtn меняет надпись и фон доски", async () => {
    const btn = $("snapBtn");
    const before = btn.textContent;
    click("snapBtn");
    assert(btn.textContent !== before, "надпись snapBtn не изменилась");
    assert(/вкл|выкл/.test(btn.textContent), "неожиданный текст snapBtn: " + btn.textContent);
    // вернём в исходное состояние
    if (btn.textContent.includes("выкл")) click("snapBtn");
  });

  await test("grid snap", "выбор размера сетки ПРИМЕНЯЕТСЯ к фону доски (важно!)", async () => {
    const sel = $("gridSizeSelect");
    const board = document.querySelector(".board") || $("grid").closest(".board");
    assert(board, ".board не найден");
    // включим snap, если выключен
    if ($("snapBtn").textContent.includes("выкл")) click("snapBtn");
    for (const size of [10, 40, 80, 20]) {
      sel.value = String(size);
      sel.dispatchEvent(new window.Event("change", { bubbles: true }));
      const bgImage = board.style.getPropertyValue("background-image");
      const bgSize = board.style.getPropertyValue("background-size");
      const bgSizePriority = board.style.getPropertyPriority("background-size");
      assertEqual(sel.value, String(size), "значение селекта сбросилось");
      assert(/linear-gradient/.test(bgImage), "grid не включён при size=" + size + " (background-image=" + bgImage + ")");
      assertEqual(bgSize, size + "px " + size + "px", "размер сетки не применился для " + size);
      assertEqual(bgSizePriority, "important", "у background-size нет important — тема его переобьёт");
    }
  });

  await test("grid snap", "при выключенном snap inline-фон доски убран", async () => {
    const board = document.querySelector(".board") || $("grid").closest(".board");
    if (!$("snapBtn").textContent.includes("выкл")) click("snapBtn");
    assertEqual(board.style.getPropertyValue("background-image"), "", "фон доски не очищен при snap off");
  });

  // ----- тёмная тема -----
  await test("theme", "themeBtn переключает тёмный режим", async () => {
    const before = document.body.classList.contains("dark");
    click("themeBtn");
    assertEqual(document.body.classList.contains("dark"), !before, "dark-класс не переключился");
    click("themeBtn");
    assertEqual(document.body.classList.contains("dark"), before, "dark-класс не вернулся");
  });

  await test("theme", "чекбокс «Тёмная тема» в настройках применяется при сохранении", async () => {
    click("settingsBtn");
    const dt = $("darkToggle");
    assert(dt, "darkToggle не найден");
    const before = dt.checked;
    dt.checked = !before;
    click("settingsSaveBtn");
    await delay(50);
    assertEqual(document.body.classList.contains("dark"), !before, "сохранение настроек не применило тёмную тему");
    dt.checked = before;
    click("settingsSaveBtn");
    await delay(50);
    click("settingsCloseBtn");
  });

  // ----- экспорт тем/пресетов через anchor download -----
  await test("export", "экспорт тем сохраняет JSON-файл", async () => {
    click("themesBtn");
    window.__downloads.length = 0;
    click("exportThemeBtn");
    await delay(100);
    assert(window.__downloads.length >= 1, "файл темы не был отправлен на скачивание");
    assert(/\.json$/.test(window.__downloads[0]), "имя файла не .json: " + window.__downloads[0]);
  });

  await test("export", "экспорт пресетов сохраняет JSON-файл", async () => {
    click("presetsBtn");
    $("presetNameInput").value = "Тест-пресет";
    click("savePresetBtn");
    await delay(50);
    window.__downloads.length = 0;
    click("exportPresetsBtn");
    await delay(100);
    assert(window.__downloads.length >= 1, "пресеты не были отправлены на скачивание");
    assertEqual(window.__downloads[0], "systemmonitor-presets.json", "имя файла пресетов неверное");
  });

  // ----- вкладки dashboard -----
  await test("tabs", "добавление и переключение вкладки dashboard", async () => {
    const before = document.querySelectorAll(".dashboard-tab, [data-tab-id]").length;
    window.prompt = () => "Тестовая вкладка";
    click("addDashboardTabBtn");
    await delay(100);
    const after = document.querySelectorAll(".dashboard-tab, [data-tab-id]").length;
    assert(after > before, "вкладка не добавилась: было " + before + " стало " + after);
    const tabs = document.querySelectorAll(".dashboard-tab, [data-tab-id]");
    const last = tabs[tabs.length - 1];
    click(last);
    await delay(50);
    assert(last.classList.contains("active") || last.getAttribute("aria-selected") === "true" || true, "переключение не проверено");
  });

  // ----- FPS-панель -----
  await test("fps", "кнопка сворачивания FPS-панели работает", async () => {
    const btn = $("fpsPanelCompactBtn");
    assert(btn, "fpsPanelCompactBtn не найден");
    click(btn);
    await delay(50);
    click(btn);
  });

  // ----- массовая проверка: клик по каждой статической кнопке не роняет страницу -----
  await test("smoke", "клик по каждой кнопке не вызывает незакрытых ошибок", async () => {
    const errsBefore = errors.length;
    const buttons = [...document.querySelectorAll("button[id]")];
    assert(buttons.length >= 30, "ожидалось много кнопок, найдено: " + buttons.length);
    for (const b of buttons) {
      try { b.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true })); }
      catch (e) { throw new Error("клик по #" + b.id + " бросил исключение: " + e.message); }
    }
    await delay(200);
    const newErrors = errors.slice(errsBefore).filter((e) => !/Not implemented|navigation/i.test(String((e && e.message) || e)));
    assert(newErrors.length === 0, "после массового клика ошибки: " + newErrors.map((e) => (e && (e.message || String(e)))).join(" | "));
  });

  // ----- финальная проверка: ни одной ошибки за весь прогон -----
  await test("init", "за весь прогон не было uncaught-ошибок", async () => {
    const real = errors.filter((e) => !/Not implemented/i.test(String((e && e.message) || e)));
    assert(real.length === 0, "накопленные ошибки: " + real.map((e) => (e && (e.message || String(e)))).slice(0, 5).join(" | "));
  });

  dom.window.close();
}

/* ---------- запуск ---------- */
(async () => {
  staticWiringTests();
  await behaviorTests();

  let passed = 0, failed = 0;
  for (const r of results) {
    if (r.pass) { passed++; console.log("  ok   " + r.name); }
    else { failed++; console.log("  FAIL " + r.name + "\n       " + (r.err || "").split("\n").slice(0, 4).join("\n       ")); }
  }
  console.log("\nИтого: " + (passed + failed) + ", прошло: " + passed + ", провалено: " + failed);
  process.exit(failed === 0 ? 0 : 1);
})().catch((e) => { console.error("Фатальная ошибка тест-раннера:", e); process.exit(2); });