"""Tests for DashboardThemeBridge — the JS API that lets the WebView2
dashboard window import themes via native file dialogs (the hidden
<input type="file"> click does not open a dialog inside pywebview)."""

import os
import tempfile
import types
import unittest
from unittest import mock

import main

try:
    from webview.util import parse_file_type
except Exception:  # pragma: no cover - pywebview not installed
    parse_file_type = None


class FakeFileDialog:
    OPEN = 10
    FOLDER = 20


def make_webview():
    return types.SimpleNamespace(FileDialog=FakeFileDialog)


def make_bridge(dialog_result):
    window = types.SimpleNamespace(
        create_file_dialog=lambda *args, **kwargs: dialog_result
    )
    return main.DashboardThemeBridge(make_webview(), lambda: window)


class PickThemeFileTests(unittest.TestCase):
    def test_returns_name_and_content(self):
        with tempfile.TemporaryDirectory() as folder:
            path = os.path.join(folder, "theme.css")
            with open(path, "w", encoding="utf-8") as stream:
                stream.write(":root { --bg: #000; }")
            result = make_bridge((path,)).pickThemeFile(["css"])
        self.assertEqual([f["name"] for f in result["files"]], ["theme.css"])
        self.assertEqual(result["files"][0]["content"], ":root { --bg: #000; }")

    def test_cancelled_dialog_returns_empty(self):
        result = make_bridge(None).pickThemeFile()
        self.assertEqual(result, {"files": []})

    def test_missing_window_returns_empty(self):
        bridge = main.DashboardThemeBridge(make_webview(), lambda: None)
        self.assertEqual(bridge.pickThemeFile(), {"files": []})

    def test_reads_cp1251_fallback(self):
        with tempfile.TemporaryDirectory() as folder:
            path = os.path.join(folder, "ru.js")
            with open(path, "w", encoding="cp1251") as stream:
                stream.write("// Тема Системный Монитор")
            result = make_bridge((path,)).pickThemeFile(["js"])
        self.assertEqual(result["files"][0]["content"], "// Тема Системный Монитор")

    def test_file_filters_are_valid_for_pywebview(self):
        if parse_file_type is None:
            self.skipTest("pywebview is not installed")
        patterns = ";".join("*." + ext for ext in ["css", "js", "json"])
        for file_type in ("Theme files (*.{};*.*)".format(patterns), "All files (*.*)"):
            parse_file_type(file_type)


class PickThemeFolderTests(unittest.TestCase):
    def test_collects_css_and_js_only(self):
        with tempfile.TemporaryDirectory() as folder:
            for name in ("a.css", "b.js", "c.txt"):
                with open(os.path.join(folder, name), "w", encoding="utf-8") as stream:
                    stream.write("x")
            result = make_bridge((folder,)).pickThemeFolder()
        self.assertEqual(sorted(f["name"] for f in result["files"]), ["a.css", "b.js"])

    def test_skips_oversized_files(self):
        with tempfile.TemporaryDirectory() as folder:
            big = os.path.join(folder, "big.css")
            with open(big, "w", encoding="utf-8") as stream:
                stream.write("x" * (main.MAX_THEME_FILE_BYTES + 1))
            result = make_bridge((folder,)).pickThemeFolder()
        self.assertEqual(result["files"], [])

    def test_cancelled_dialog_returns_empty(self):
        self.assertEqual(make_bridge(None).pickThemeFolder(), {"files": []})


class WindowWiringTests(unittest.TestCase):
    def test_create_window_receives_js_api_bridge(self):
        import test_dashboard_window as tdw

        webview = tdw.FakeWebView()
        with tempfile.TemporaryDirectory() as data_dir:
            with mock.patch.object(main.Config, "DB_FILE", os.path.join(data_dir, "history.db")):
                main._create_dashboard_window(webview, auto_open=False)
        _args, kwargs = webview.calls[0]
        bridge = kwargs.get("js_api")
        self.assertIsInstance(bridge, main.DashboardThemeBridge)
        self.assertTrue(hasattr(bridge, "pickThemeFile"))
        self.assertTrue(hasattr(bridge, "pickThemeFolder"))


if __name__ == "__main__":
    unittest.main()