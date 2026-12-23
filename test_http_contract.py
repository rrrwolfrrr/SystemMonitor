"""Dependency-light HTTP contract tests for the public Flask endpoints."""

import unittest
from unittest.mock import patch

from flask import Flask

from config import Config
from routes import register_routes


class FakeCache:
    last_update = None

    def get(self):
        return {
            "timestamp": 1,
            "raw_sensors": [{
                "hardware": "CPU",
                "subhardware": None,
                "type": "Load",
                "name": "Load",
                "value": 0.0,
                "unit": "%",
                "identifier": "cpu/load",
            }],
            "unknown_sensors": [],
        }

    def get_history(self):
        return []

    def get_recent_history(self, hours=24):
        return [{"timestamp": "2026-10-20T12:00:00+00:00", "cpu_temp": 52.0}]


class FakeLibre:
    def is_running(self):
        return False


class FakeFPSMonitor:
    def __init__(self):
        self.target = None
        self.mode = "auto"

    def get_status(self):
        return {
            "mode": self.mode,
            "target": self.target,
            "status": "waiting_for_application",
            "error": None,
            "fps": None,
            "average_fps": None,
            "one_percent_low_fps": None,
            "frame_time_ms": None,
            "sample_count": 0,
        }

    def list_processes(self):
        return [{"pid": 123, "name": "game.exe"}]

    def set_target(self, mode, pid=None):
        self.mode = mode
        self.target = {"pid": pid, "name": "game.exe"} if pid else None
        return self.get_status()


class HttpContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = Flask(__name__, template_folder="templates")
        cls.fps = FakeFPSMonitor()
        register_routes(cls.app, FakeCache(), FakeLibre(), fps_monitor_instance=cls.fps)
        cls.client = cls.app.test_client()

    def test_sensor_api_preserves_raw_payload(self):
        response = self.client.get("/api/sensors")
        self.assertEqual(response.status_code, 200)
        payload = response.get_json()
        self.assertEqual(len(payload["sensors"]), 1)
        self.assertEqual(payload["sensors"][0]["identifier"], "cpu/load")

    def test_health_contract(self):
        response = self.client.get("/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()["status"], "ok")

    def test_fps_api_includes_stats_and_manual_process_controls(self):
        stats = self.client.get("/stats")
        self.assertEqual(stats.status_code, 200)
        self.assertEqual(stats.get_json()["fps"]["status"], "waiting_for_application")
        self.assertEqual(self.client.get("/api/fps").get_json()["fps"], None)
        self.assertEqual(
            self.client.get("/api/fps/processes").get_json()["processes"],
            [{"pid": 123, "name": "game.exe"}],
        )

        response = self.client.post("/api/fps/target", json={"mode": "manual", "pid": 123})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()["target"], {"pid": 123, "name": "game.exe"})
        response = self.client.post("/api/fps/target", json={"mode": "auto"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()["mode"], "auto")

    def test_stats_includes_smart_status(self):
        smart_status = {
            "enabled": True,
            "available": True,
            "status": "ready",
            "reason": None,
            "devices": [],
        }
        with patch("routes.get_smart_status", return_value=smart_status):
            response = self.client.get("/stats")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()["smart"], smart_status)

    def test_fps_target_rejects_invalid_request(self):
        for payload in (None, {}, {"mode": "other"}, {"mode": "manual", "pid": "bad"}):
            with self.subTest(payload=payload):
                response = self.client.post("/api/fps/target", json=payload)
                self.assertEqual(response.status_code, 400)

    def test_mobile_dashboard_qr_uses_private_lan_address(self):
        with patch("routes.get_local_ip", return_value="192.168.1.25"):
            response = self.client.get("/api/mobile-dashboard-qr")
        self.assertEqual(response.status_code, 200)
        payload = response.get_json()
        self.assertEqual(
            payload["url"],
            f"http://192.168.1.25:{Config.SERVER_PORT}/mobile",
        )
        self.assertIn("<svg", payload["svg"])
        self.assertIn("<path", payload["svg"])

    def test_mobile_dashboard_qr_requires_a_private_lan_address(self):
        for address in ("127.0.0.1", "169.254.1.5", "8.8.8.8"):
            with self.subTest(address=address), patch("routes.get_local_ip", return_value=address):
                response = self.client.get("/api/mobile-dashboard-qr")
                self.assertEqual(response.status_code, 503)
                self.assertIn("локальной сети", response.get_json()["error"])

    def test_local_history_data_returns_recent_sensor_rows(self):
        response = self.client.get("/history-data?hours=12")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json()[0]["cpu_temp"], 52.0)

    def test_remote_stats_only_proxies_private_ipv4_stats(self):
        class RemoteResponse:
            status = 200
            def read(self, _limit):
                return b'{"cpu":{"load":12.5}}'

        class RemoteConnection:
            def __init__(self, host, port, timeout):
                self.host, self.port, self.timeout = host, port, timeout

            def request(self, method, path):
                self.requested = (method, path)

            def getresponse(self):
                return RemoteResponse()

            def close(self):
                pass

        with patch("routes.http.client.HTTPConnection", RemoteConnection):
            response = self.client.post(
                "/api/remote-stats",
                json={"address": "192.168.0.196", "port": 5000},
            )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.get_json(), {"cpu": {"load": 12.5}})

    def test_remote_stats_rejects_public_and_non_ip_addresses(self):
        for address in ("8.8.8.8", "localhost", "127.0.0.1", "169.254.1.2"):
            with self.subTest(address=address):
                response = self.client.post(
                    "/api/remote-stats", json={"address": address, "port": 5000}
                )
                self.assertEqual(response.status_code, 400)
        for port in (True, "5000", 0, 65536):
            with self.subTest(port=port):
                response = self.client.post(
                    "/api/remote-stats",
                    json={"address": "192.168.0.196", "port": port},
                )
                self.assertEqual(response.status_code, 400)

    def test_remote_stats_rejects_oversized_response(self):
        class RemoteResponse:
            status = 200

            def read(self, limit):
                self.asserted_limit = limit
                return b"x" * limit

        class RemoteConnection:
            def __init__(self, *_args, **_kwargs):
                pass

            def request(self, *_args, **_kwargs):
                pass

            def getresponse(self):
                return RemoteResponse()

            def close(self):
                pass

        with patch("routes.http.client.HTTPConnection", RemoteConnection):
            response = self.client.post(
                "/api/remote-stats",
                json={"address": "192.168.0.196", "port": 5000},
            )
        self.assertEqual(response.status_code, 502)
        self.assertIn("1 МБ", response.get_json()["error"])

    def test_remote_history_proxies_bounded_history_from_private_ipv4(self):
        class RemoteResponse:
            status = 200

            def read(self, _limit):
                return b'[{"timestamp":"2026-10-20T12:00:00+00:00","gpu_temp":64.5}]'

        class RemoteConnection:
            def __init__(self, host, port, timeout):
                self.host, self.port, self.timeout = host, port, timeout

            def request(self, method, path):
                self.requested = (method, path)

            def getresponse(self):
                return RemoteResponse()

            def close(self):
                pass

        with patch("routes.http.client.HTTPConnection", RemoteConnection):
            response = self.client.post(
                "/api/remote-history",
                json={"address": "192.168.0.196", "port": 5000, "hours": 12},
            )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.get_json(),
            [{"timestamp": "2026-10-20T12:00:00+00:00", "gpu_temp": 64.5}],
        )

    def test_remote_history_rejects_oversized_response(self):
        class RemoteResponse:
            status = 200

            def read(self, limit):
                return b"x" * limit

        class RemoteConnection:
            def __init__(self, *_args, **_kwargs):
                pass

            def request(self, *_args, **_kwargs):
                pass

            def getresponse(self):
                return RemoteResponse()

            def close(self):
                pass

        with patch("routes.http.client.HTTPConnection", RemoteConnection):
            response = self.client.post(
                "/api/remote-history",
                json={"address": "192.168.0.196", "port": 5000, "hours": 24},
            )
        self.assertEqual(response.status_code, 502)
        self.assertIn("1 МБ", response.get_json()["error"])

    def test_remote_history_rejects_invalid_targets_and_periods(self):
        for address in ("8.8.8.8", "localhost", "127.0.0.1", "169.254.1.2"):
            with self.subTest(address=address):
                response = self.client.post(
                    "/api/remote-history",
                    json={"address": address, "port": 5000, "hours": 24},
                )
                self.assertEqual(response.status_code, 400)
        for hours in (True, "24", 0, 721):
            with self.subTest(hours=hours):
                response = self.client.post(
                    "/api/remote-history",
                    json={"address": "192.168.0.196", "port": 5000, "hours": hours},
                )
                self.assertEqual(response.status_code, 400)

    def test_dashboard_default_layout_is_responsive_and_cards_can_be_pinned(self):
        response = self.client.get("/dashboard")
        self.assertEqual(response.status_code, 200)
        html = response.get_data(as_text=True)

        self.assertIn('["cpu", "gpu"].forEach(appendStandard);', html)
        self.assertIn('["ram", "disks"].forEach(appendStandard);', html)
        self.assertIn('state.customCards.filter(function (card) { return card.autoSmart && customCardIsVisible(card); })', html)
        self.assertIn('["network", "motherboard", "smart", "fans", "system", "power", "battery", "fps", "powerstats", "other"].forEach(appendStandard);', html)
        self.assertIn("function createCardPinButton(card)", html)
        self.assertIn("pinned: previous.pinned === true", html)
        self.assertIn('position.pinned === true) pinnedLayout[key]', html)
        self.assertIn("function smFlowLayoutReflow()", html)
        self.assertIn("x + size.width <= avail", html)
        self.assertIn('window.addEventListener("resize", function () {', html)

    def test_dashboard_routes_render(self):
        for path in ("/dashboard", "/all-sensors", "/dashboard/sensors"):
            with self.subTest(path=path):
                response = self.client.get(path)
                self.assertEqual(response.status_code, 200)
                if path == "/dashboard":
                    self.assertIn(
                        'href="https://dalink.to/monsterhairy"',
                        response.get_data(as_text=True),
                    )
                    for control in (
                        'id="dashboardTabs"',
                        'id="addDashboardTabBtn"',
                        'id="manageSourcesBtn"',
                        'id="cardSourceSelect"',
                        'id="customSourceSelect"',
                        'id="customDeviceFilter"',
                        'id="cardDeviceFilter"',
                        'id="sourceHistoryPanel"',
                        'id="temperatureAlertsPanel"',
                        'id="exportAllDashboardsBtn"',
                        'id="importAllDashboardsBtn"',
                        'id="fpsPanel"',
                        'id="fpsPanelCompactBtn"',
                        'id="addFpsCardBtn"',
                        'id="fpsProcessSelect"',
                        'id="fpsAutoProcess"',
                        'data-card="fps"',
                        'id="importThemeBtn"',
                        'id="mobileQrBtn"',
                        'id="mobileQrPanel"',
                        'id="mobileQrImage"',
                    ):
                        self.assertIn(control, response.get_data(as_text=True))
                    html = response.get_data(as_text=True)
                    self.assertIn(
                        'renderCardIfChanged("smart", [d.smart, addedSensorData("smart")], function () { updateSmart(d); renderAdditionalCardSensors("smart"); });',
                        html,
                    )
                    for smart_display in (
                        'if (isNumber(disk.capacity_bytes) && disk.capacity_bytes > 0)',
                        'title += " · " + (disk.capacity_bytes / 1e9).toLocaleString("ru-RU"',
                        'line("Прошивка", disk.firmware_version || "—")',
                        'line("Серийный номер", disk.serial_number || "—")',
                        'line("Интерфейс", disk.interface || "—")',
                        'line("Режим передачи", disk.transfer_mode || "—")',
                        'line("Буква тома", disk.volume || "—")',
                        'line("Стандарт", disk.standard || "—")',
                        'Array.isArray(disk.capabilities) && disk.capabilities.length ? disk.capabilities.join(", ") : "—"',
                        'isNumber(disk.temperature) ? fmt(disk.temperature, 0, "°C") : "—"',
                        'isNumber(disk.power_on_hours) ? fmtInt(disk.power_on_hours, " ч") : "—"',
                        'isNumber(disk.power_cycles) ? fmtInt(disk.power_cycles) : "—"',
                        'line("Всего хост-чтений"',
                        'line("Всего хост-записей"',
                        'line("Скорость вращения", disk.rotation_label || "—")',
                        'line("Всего хост-записей", isNumber(disk.data_units_written)',
                    ):
                        self.assertIn(smart_display, html)
                    self.assertIn(
                        "startScrollTop = board.scrollTop;",
                        html,
                    )
                    self.assertIn(
                        "board.scrollTop += scrollStep; setDragPosition(e);",
                        html,
                    )
                    self.assertIn(
                        ".board::after { content: \"\"; display: block; height: var(--board-content-height, 0); pointer-events: none; }",
                        html,
                    )
                    self.assertIn(
                        'board.style.setProperty("--board-content-height", contentHeight + "px");',
                        html,
                    )
                    self.assertIn(
                        "else if (cardBottom > visibleBottom) board.scrollTop = cardBottom - board.clientHeight;",
                        html,
                    )
                    self.assertIn(
                        "html.embedded-dashboard .board { scrollbar-gutter: stable; }",
                        html,
                    )
                    self.assertNotIn("scaleCardsToBoardSize", html)
                    self.assertNotIn("layoutEmbeddedCards", html)
                    self.assertIn(
                        "return { rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height } };",
                        html,
                    )
                    self.assertIn(
                        "if (!embeddedMode) {\nsetWindowRect(fullscreenSnapshot.rect.left, fullscreenSnapshot.rect.top, fullscreenSnapshot.rect.width, fullscreenSnapshot.rect.height);\n}",
                        html,
                    )
                    menu_start = html.index('<details id="appearanceMenu"')
                    menu_end = html.index("</details>", menu_start) + len("</details>")
                    appearance_menu = html[menu_start:menu_end]
                    self.assertIn(
                        '<summary aria-controls="appearanceMenuPanel">🎨 Внешний вид',
                        appearance_menu,
                    )
                    self.assertIn("clip-path: inset(0 0 100% 0);", html)
                    self.assertIn("prefers-reduced-motion: reduce", html)
                    self.assertIn(".tools-menu > .tools-menu-panel { left: auto; right: 0; }", html)
                    self.assertIn(".titlebar { justify-content: flex-start; }", html)
                    self.assertIn(".titlebar { padding-right: 72px; }", html)
                    for control in (
                        'id="themeBtn"',
                        'id="themesBtn"',
                        'id="settingsBtn"',
                        'id="snapBtn"',
                        'id="gridSizeSelect"',
                        'id="alignGridBtn"',
                        'id="lockBtn"',
                        'id="resetLayoutBtn"',
                        'id="exportLayoutBtn"',
                        'id="importLayoutBtn"',
                        'id="presetsBtn"',
                        'id="exportAllDashboardsBtn"',
                        'id="importAllDashboardsBtn"',
                        'id="terminalSensorsBtn"',
                    ):
                        self.assertIn(control, appearance_menu)
                    tools_start = html.index('<details id="toolsMenu"')
                    tools_end = html.index("</details>", tools_start) + len("</details>")
                    tools_menu = html[tools_start:tools_end]
                    self.assertIn(
                        '<summary aria-controls="toolsMenuPanel">🧰 Инструменты',
                        tools_menu,
                    )
                    for control in (
                        'id="intervalSelect"',
                        'id="refreshBtn"',
                        'id="fullscreenBtn"',
                        'id="addCustomBtn"',
                        'id="addFpsCardBtn"',
                        'id="addDashboardTabBtn"',
                        'id="manageSourcesBtn"',
                        'id="mobileQrBtn"',
                        'id="logsBtn"',
                        'id="csvBtn"',
                        'id="historyCsvBtn"',
                        'id="sourceHistoryBtn"',
                        'id="temperatureAlertsBtn"',
                        'href="/all-sensors"',
                        'id="dashboardExtensionTools"',
                    ):
                        self.assertIn(control, tools_menu)
                    self.assertIn('toolbarGroup: document.getElementById("dashboardExtensionToolsGroup")', html)
                    self.assertIn('id="toastContainer" role="status" aria-live="polite"', html)
                    self.assertIn('downloadCsv("/export/csv", this', html)
                    self.assertIn('downloadCsv("/export/history-csv", this', html)
                    self.assertIn('Проверьте папку загрузок.', html)
                    self.assertIn('Нет данных для экспорта. Дождитесь обновления показаний.', html)
                    self.assertIn(".fps-panel-hidden { display: none !important; }", html)
                    self.assertIn(".dashboard-compact .fps-panel-heading {\npadding-right: 64px;", html)
                    self.assertIn(".dashboard-compact .dashboard-tabs {\npadding-right: 72px;", html)
                    self.assertIn(".dashboard-compact .source-status {\nflex: 1 1 auto;\nmin-width: 0;", html)
                    self.assertIn('id="fpsStatus"', html)
                    self.assertNotIn('id="fpsPanelCollapseBtn"', html)
                    self.assertIn('createFpsCardMetric("fpsCardCurrent"', response.get_data(as_text=True))

    def test_analog_gauge_theme_is_a_single_importable_package(self):
        package = self.client.get("/static/css/themes/analog-gauge-theme.js")
        theme_files = self.client.get("/api/themes/files")
        package_text = package.get_data(as_text=True)
        project_themes = theme_files.get_json()["themes"]
        package.close()
        theme_files.close()
        self.assertEqual(package.status_code, 200)
        self.assertIn(".analog-gauge-face", package_text)
        self.assertIn("SystemMonitorThemePackage", package_text)
        self.assertIn("api.toolbarGroup.hidden = false", package_text)
        self.assertIn("api.toolbarGroup.hidden = true", package_text)
        self.assertIn("function createAnalogGaugeTheme(api)", package_text)
        self.assertIn("function saveAnalogGaugeLayout()", package_text)
        self.assertIn("saveLayout: saveLayout", package_text)
        self.assertIn("layout[gauge.id]", package_text)
        self.assertIn(
            {
                "name": "analog-gauge-theme.js",
                "url": "/static/css/themes/analog-gauge-theme.js",
            },
            project_themes,
        )
        self.assertNotIn("analog-gauge-theme.css", [theme["name"] for theme in project_themes])
        self.assertNotIn("/static/js/analog-gauge-theme.js", [theme["url"] for theme in project_themes])
        self.assertEqual(self.client.get("/static/css/themes/analog-gauge-theme.css").status_code, 404)
        self.assertEqual(self.client.get("/static/js/analog-gauge-theme.js").status_code, 404)

        html = self.client.get("/dashboard").get_data(as_text=True)
        self.assertNotIn("analog-gauge-theme.js", html)
        self.assertNotIn('id="dashboardDisplayModeBtn"', html)
        self.assertNotIn('id="analogGaugeThemeModeBtn"', html)
        self.assertNotIn('id="analogGaugePanel"', html)
        self.assertIn('id="importThemeBtn"', html)
        self.assertIn("function createDashboardThemeApi()", html)
        self.assertIn("function saveCurrentBoardLayout()", html)
        self.assertIn("activeBoardView.saveLayout()", html)
        self.assertIn("persistJsThemeImports", html)
        self.assertIn("JavaScript-тема может выполнять произвольный код", html)
        self.assertNotIn('id="themeFileBtn"', html)
        self.assertNotIn("window.SystemMonitorDashboardUI", html)

    def test_mobile_dashboard_exposes_mobile_controls_and_minimum_refresh_interval(self):
        response = self.client.get("/mobile")
        self.assertEqual(response.status_code, 200)
        html = response.get_data(as_text=True)
        for control in (
            'id="favoritesOverview"',
            'id="sensorOverlay"',
            'id="historyOverlay"',
            'id="presetsOverlay"',
            'id="connectionStatus"',
            'id="cmdTerminal"',
            'id="cmdSensorRows"',
            'id="cmdSensorsToggle"',
            'id="mobileFpsStatus"',
            'id="mobileFpsProcessSelect"',
            'id="mobileFpsAutoProcess"',
        ):
            with self.subTest(control=control):
                self.assertIn(control, html)
        self.assertIn('<option value="1000">1 сек</option>', html)
        self.assertIn('<option value="cmd">CMD (Windows 11)</option>', html)
        self.assertIn("value === null || value === undefined || value === '' ? '—' : value", html)
        self.assertIn(
            'href="https://dalink.to/monsterhairy"', html
        )
        self.assertNotIn('<option value="200">0.2 сек</option>', html)
        self.assertNotIn('<option value="500">0.5 сек</option>', html)
        self.assertNotIn("user-scalable=no", html)

    @patch("routes.get_all_diagnostics", return_value={"status": "ok"})
    def test_diagnostics_contract(self, _diagnostics):
        response = self.client.get("/api/diagnostics")
        self.assertEqual(response.status_code, 200)
        self.assertIn("providers", response.get_json())

    def test_power_stats_endpoint_requires_collector(self):
        response = self.client.get("/api/power-stats")
        self.assertEqual(response.status_code, 503)


def _sensor(hardware, name, type_, unit, value, identifier):
    return {
        "hardware": hardware,
        "subhardware": None,
        "type": type_,
        "name": name,
        "value": value,
        "unit": unit,
        "identifier": identifier,
    }


class PowerStatsContractTests(unittest.TestCase):
    """Контракт сбора статистики энергопотребления (power_stats + /api/power-stats)."""

    def setUp(self):
        import tempfile
        import storage
        from power_stats import PowerStatsCollector

        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        patcher = patch.object(storage, "DATA_DIR", tmp.name)
        patcher.start()
        self.addCleanup(patcher.stop)

        self.collector = PowerStatsCollector()
        self.app = Flask(__name__, template_folder="templates")
        register_routes(self.app, FakeCache(), FakeLibre(), power_stats_instance=self.collector)
        self.client = self.app.test_client()

    def test_default_config_and_empty_stats(self):
        cfg = self.collector.get_config()
        self.assertTrue(cfg["enabled"])
        self.assertEqual(cfg["interval"], 5.0)
        self.assertEqual(cfg["sensor_count"], 0)
        stats = self.client.get("/api/power-stats?period=day").get_json()
        self.assertEqual(stats["period"], "day")
        self.assertFalse(stats["has_data"])
        self.assertIsNone(stats["total"])

    def test_config_endpoint_saves_sensor_visibility(self):
        response = self.client.post(
            "/api/power-stats/config",
            json={"enabled": True, "interval": 4, "sensors": {"CPU||Package||Power": "Процессор"}},
        )
        self.assertEqual(response.status_code, 200)
        cfg = response.get_json()
        self.assertEqual(cfg["interval"], 4.0)
        self.assertEqual(cfg["sensors"], {"CPU||Package||Power": "Процессор"})
        # Запрос без JSON-объекта отклоняется.
        bad = self.client.post("/api/power-stats/config", json="not-a-dict")
        self.assertEqual(bad.status_code, 400)

    def test_stats_aggregate_watts_and_separate_volts(self):
        import time

        self.client.post("/api/power-stats/config", json={"sensors": {
            "CPU||Package||Power": "Процессор",
            "GPU||Core||Voltage": "Видеокарта (напряжение)",
        }})
        now = time.time()
        sensors = [
            _sensor("CPU", "Package", "Power", "W", 100.0, "cpu/0/package/power"),
            _sensor("GPU", "GPU Core", "Voltage", "V", 1.1, "gpu/0/core/voltage"),
            _sensor("CPU", "Load", "Load", "%", 50.0, "cpu/0/load"),
        ]
        self.assertTrue(self.collector.sample(sensors, now=now))
        self.assertTrue(self.collector.sample(
            [_sensor("CPU", "Package", "Power", "W", 140.0, "cpu/0/package/power")],
            now=now + 10,
        ))
        stats = self.client.get("/api/power-stats?period=day").get_json()
        self.assertTrue(stats["has_data"])
        self.assertEqual(stats["total"]["avg"], 120.0)
        self.assertEqual(stats["total"]["max"], 140.0)
        self.assertEqual(stats["total"]["min"], 100.0)
        self.assertEqual(stats["total"]["samples"], 2)
        by_key = {item["key"]: item for item in stats["sensors"]}
        self.assertIn("CPU||Package||Power", by_key)
        self.assertTrue(by_key["CPU||Package||Power"]["is_watts"])
        self.assertNotIn("CPU||Load||Load", by_key)  # невидимый датчик не собирается

    def test_gpu_key_watt_detection_and_volts_flag(self):
        from power_stats import sensor_key, key_is_watts, is_watts, is_volts

        cpu_power = _sensor("CPU", "Package", "Power", "W", 90.0, "cpu/0/package/power")
        self.assertFalse(sensor_key(cpu_power).startswith("gpu:"))
        self.assertTrue(key_is_watts(sensor_key(cpu_power)))
        gpu_power = _sensor("GPU", "GPU Core", "Power", "W", 120.0, "gpu/0/core/power")
        gpu_power["gpu_identifier"] = "gpu\\0\\pci#ven_1002&dev_744c"
        self.assertTrue(sensor_key(gpu_power).startswith("gpu:"))
        self.assertTrue(key_is_watts(sensor_key(gpu_power)))
        self.assertFalse(key_is_watts("GPU||GPU Core||Voltage||gpu/0/core/voltage"))
        self.assertTrue(is_watts(cpu_power))
        self.assertTrue(is_volts(_sensor("CPU", "+3.3V", "Voltage", "V", 3.3, "nct6797/in0")))

    def test_current_and_energy_sensor_types(self):
        from power_stats import sensor_key, key_sensor_type, key_is_watts, key_is_current, key_unit

        cpu_amps = _sensor("CPU", "CPU Package", "Current", "A", 12.5, "cpu/0/package/current")
        key = sensor_key(cpu_amps)
        self.assertEqual(key_sensor_type(key), "Current")
        self.assertFalse(key_is_watts(key))
        self.assertTrue(key_is_current(key))
        self.assertEqual(key_unit(key), "А")
        volt_key = "Motherboard||+12V||Voltage"
        self.assertEqual(key_unit(volt_key), "В")
        self.assertFalse(key_is_current(volt_key))
        gpu_energy = _sensor("GPU", "GPU Total", "Energy", "mWh", 5000.0, "gpu/0/core/energy")
        gpu_energy["gpu_identifier"] = "gpu\\0\\pci#ven_1002&dev_744c"
        self.assertEqual(key_unit(sensor_key(gpu_energy)), "мВт·ч")
        self.assertEqual(key_unit("Unknown||X||Factor||unknown||y"), "")

    def test_current_sensor_stats_include_unit_fields(self):
        import time

        self.client.post("/api/power-stats/config", json={"sensors": {
            "CPU||Package||Power": "Процессор · Мощность",
            "CPU||Package||Current": "Процессор · Ток",
        }})
        now = time.time()
        self.collector.sample([
            _sensor("CPU", "Package", "Power", "W", 100.0, "cpu/0/package/power"),
            _sensor("CPU", "Package", "Current", "A", 10.0, "cpu/0/package/current"),
        ], now=now)
        stats = self.client.get("/api/power-stats?period=day").get_json()
        by_key = {item["key"]: item for item in stats["sensors"]}
        self.assertIn("CPU||Package||Current", by_key)
        self.assertTrue(by_key["CPU||Package||Current"]["is_current"])
        self.assertFalse(by_key["CPU||Package||Current"]["is_watts"])
        self.assertEqual(by_key["CPU||Package||Current"]["unit"], "А")
        self.assertEqual(by_key["CPU||Package||Power"]["unit"], "Вт")
        # Сумма ваттов остаётся только по датчикам мощности (Вт), без тока.
        self.assertEqual(stats["total"]["avg"], 100.0)

    def test_total_power_excludes_per_core_sensors(self):
        import time
        from power_stats import is_summary_power

        # Пакетные датчики участвуют в сумме, ядерные — нет (иначе двойной счёт).
        self.assertTrue(is_summary_power(_sensor("CPU", "Package", "Power", "W", 60.0, "cpu/0/package/power")))
        self.assertTrue(is_summary_power(_sensor("GPU", "GPU Package", "Power", "W", 140.0, "gpu/0/core/power")))
        self.assertFalse(is_summary_power(_sensor("CPU", "Core #1 (SMU)", "Power", "W", 7.5, "cpu/0/core0/power")))
        self.assertFalse(is_summary_power(_sensor("CPU", "CCD 1", "Power", "W", 5.0, "cpu/0/ccd1/power")))
        self.assertFalse(is_summary_power(_sensor("CPU", "+12V", "Voltage", "V", 12.0, "nct6797/in2")))

        self.client.post("/api/power-stats/config", json={"sensors": {
            "CPU||Package||Power": "Процессор · Мощность",
            "CPU||Core #1 (SMU)||Power": "Процессор · Ядро 1",
            "CPU||Core #2 (SMU)||Power": "Процессор · Ядро 2",
            "GPU||GPU Package||Power": "Видеокарта · Мощность",
        }})
        now = time.time()
        self.assertTrue(self.collector.sample([
            _sensor("CPU", "Package", "Power", "W", 58.0, "cpu/0/package/power"),
            _sensor("CPU", "Core #1 (SMU)", "Power", "W", 3.0, "cpu/0/core0/power"),
            _sensor("CPU", "Core #2 (SMU)", "Power", "W", 4.0, "cpu/0/core1/power"),
            _sensor("GPU", "GPU Package", "Power", "W", 141.0, "gpu/0/core/power"),
        ], now=now))
        stats = self.client.get("/api/power-stats?period=day").get_json()
        # Сумма = Package + GPU Package = 199.0 Вт, без ядерных (+7 Вт лишний).
        self.assertEqual(stats["total"]["avg"], 199.0)
        self.assertEqual(len(stats["sensors"]), 4)

    def test_total_falls_back_when_no_package_sensors(self):
        import time

        self.client.post("/api/power-stats/config", json={"sensors": {
            "CPU||Core #1 (SMU)||Power": "Процессор · Ядро 1",
        }})
        now = time.time()
        self.assertTrue(self.collector.sample(
            [_sensor("CPU", "Core #1 (SMU)", "Power", "W", 3.0, "cpu/0/core0/power")], now=now))
        stats = self.client.get("/api/power-stats?period=day").get_json()
        self.assertEqual(stats["total"]["avg"], 3.0)

    def test_voltage_total_aggregates_like_watts(self):
        import time

        # Вольты считаются по всем датчикам напряжения из карточки
        # энергопотребления — аналогично суммарным ваттам.
        self.client.post("/api/power-stats/config", json={"sensors": {
            "Motherboard||+12V||Voltage": "Материнская плата · +12V",
            "CPU||Core #1 VID||Voltage": "Процессор · Core #1 VID",
            "CPU||Package||Power": "Процессор · Пакет",
        }})
        now = time.time()
        self.assertTrue(self.collector.sample([
            _sensor("Motherboard", "+12V", "Voltage", "V", 12.0, "mb/+12v"),
            _sensor("CPU", "Core #1 VID", "Voltage", "V", 1.25, "cpu/vid1"),
            _sensor("CPU", "Package", "Power", "W", 65.0, "cpu/0/package/power"),
        ], now=now))
        self.assertTrue(self.collector.sample([
            _sensor("Motherboard", "+12V", "Voltage", "V", 12.2, "mb/+12v"),
            _sensor("CPU", "Core #1 VID", "Voltage", "V", 1.25, "cpu/vid1"),
            _sensor("CPU", "Package", "Power", "W", 65.0, "cpu/0/package/power"),
        ], now=now + 10))
        stats = self.client.get("/api/power-stats?period=day").get_json()
        self.assertIsNotNone(stats["voltage_total"])
        # Сумма вольтов: (12.0 + 1.25) = 13.25 и (12.2 + 1.25) = 13.45.
        self.assertAlmostEqual(stats["voltage_total"]["avg"], 13.35)
        self.assertAlmostEqual(stats["voltage_total"]["max"], 13.45)
        self.assertAlmostEqual(stats["voltage_total"]["min"], 13.25)
        self.assertEqual(stats["voltage_total"]["samples"], 2)
        # Суммарные ватты при этом не задеты.
        self.assertAlmostEqual(stats["total"]["avg"], 65.0)
        # Служебный ключ вольтов не просачивается в список датчиков.
        sensor_keys = {s["key"] for s in stats["sensors"]}
        self.assertNotIn("__total_volts", sensor_keys)
        self.assertNotIn("__total_watts", sensor_keys)

    def test_voltage_total_absent_without_voltage_sensors(self):
        import time

        # Без датчиков напряжения вольтовый тотал отсутствует.
        self.client.post("/api/power-stats/config", json={"sensors": {
            "CPU||Package||Power": "Процессор · Пакет",
        }})
        now = time.time()
        self.assertTrue(self.collector.sample(
            [_sensor("CPU", "Package", "Power", "W", 45.0, "cpu/0/package/power")], now=now))
        stats = self.client.get("/api/power-stats?period=day").get_json()
        self.assertIsNone(stats["voltage_total"])
        self.assertAlmostEqual(stats["total"]["avg"], 45.0)

    def test_dashboard_html_collects_current_and_energy(self):
        html = self.client.get("/dashboard").get_data(as_text=True)
        self.assertIn('sensor.type === "Current" || sensor.unit === "A"', html)
        self.assertIn('sensor.type === "Energy" || sensor.unit === "mWh"', html)
        # Карточка суммирует только пакетные датчики мощности (без двойного счёта).
        self.assertIn("summarySensors", html)

    def test_reset_endpoint_clears_history(self):
        import time

        self.client.post("/api/power-stats/config", json={"sensors": {"CPU||Package||Power": "Процессор"}})
        self.collector.sample([_sensor("CPU", "Package", "Power", "W", 100.0, "cpu/0/package/power")], now=time.time())
        self.collector.flush()
        reset = self.client.post("/api/power-stats/reset")
        self.assertEqual(reset.status_code, 200)
        self.assertEqual(reset.get_json()["status"], "ok")
        self.assertFalse(self.collector.get_stats("day")["has_data"])

    def test_history_survives_restart_via_json_file(self):
        import time

        self.client.post("/api/power-stats/config", json={"sensors": {"CPU||Package||Power": "Процессор"}})
        self.collector.sample([_sensor("CPU", "Package", "Power", "W", 100.0, "cpu/0/package/power")], now=time.time())
        self.collector.flush()
        from power_stats import PowerStatsCollector

        restored = PowerStatsCollector()
        self.assertTrue(restored.get_stats("day")["has_data"])
        self.assertEqual(restored.get_stats("day")["total"]["avg"], 100.0)

    def test_window_state_endpoint_roundtrip(self):
        import routes

        with patch.object(routes, "get_window_state", return_value={"width": 1400, "height": 900}), \
                patch.object(routes, "save_window_state", return_value=True) as saved:
            response = self.client.get("/api/window-state")
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.get_json(), {"width": 1400, "height": 900})
            response = self.client.post("/api/window-state", json={"width": 1400, "height": 900})
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.get_json(), {"status": "ok"})
            saved.assert_called_once_with(1400, 900, None, None, None)

    def test_window_state_post_preserves_position_and_maximized(self):
        # Фронтенд присылает только размер — позиция и развёрнутость
        # должны сохраниться из текущего состояния, а не обнулиться.
        import routes

        current = {"width": 1400, "height": 900, "x": 50, "y": 60, "maximized": True}
        with patch.object(routes, "get_window_state", return_value=dict(current)), \
                patch.object(routes, "save_window_state", return_value=True) as saved:
            response = self.client.post("/api/window-state", json={"width": 1500, "height": 950})
            self.assertEqual(response.status_code, 200)
            saved.assert_called_once_with(1500, 950, 50, 60, True)

    def test_window_state_endpoint_rejects_invalid_size(self):
        import routes

        with patch.object(routes, "save_window_state", return_value=False):
            response = self.client.post("/api/window-state", json={"width": 10, "height": 10})
            self.assertEqual(response.status_code, 400)

    def test_disabled_collection_stores_nothing(self):
        self.client.post("/api/power-stats/config", json={
            "enabled": False, "sensors": {"CPU||Package||Power": "Процессор"},
        })
        import time

        self.assertFalse(self.collector.sample(
            [_sensor("CPU", "Package", "Power", "W", 100.0, "cpu/0/package/power")], now=time.time(),
        ))
        self.assertFalse(self.collector.get_stats("day")["has_data"])
