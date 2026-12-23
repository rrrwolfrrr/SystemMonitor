# -*- coding: utf-8 -*-
"""Интеграция JS UI-тестов dashboard (jsdom) в общий набор unittest.

Запускает `node test_dashboard_ui.js`, который проверяет каждую кнопку и меню
дашборда: статическая проводка обработчиков + поведенческие тесты в jsdom.

Если node или jsdom недоступны — тест пропускается (skip), а не падает,
чтобы набор оставался зелёным на машинах без Node.js.
"""
import os
import shutil
import subprocess
import unittest

ROOT = os.path.dirname(os.path.abspath(__file__))
SCRIPT = os.path.join(ROOT, "test_dashboard_ui.js")
NODE_MODULES = os.path.join(ROOT, "node_modules", "jsdom")


@unittest.skipUnless(os.path.exists(SCRIPT), "test_dashboard_ui.js отсутствует")
@unittest.skipUnless(shutil.which("node"), "Node.js не установлен")
@unittest.skipUnless(os.path.isdir(NODE_MODULES), "jsdom не установлен (npm install jsdom)")
class TestDashboardUiJsdom(unittest.TestCase):
    def test_all_buttons_and_menus(self):
        result = subprocess.run(
            ["node", SCRIPT],
            cwd=ROOT,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=300,
        )
        self.assertEqual(
            result.returncode, 0,
            "UI-тесты провалены:\n" + (result.stdout or "")[-4000:] + "\n" + (result.stderr or "")[-2000:],
        )


if __name__ == "__main__":
    unittest.main()