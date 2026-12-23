#!/usr/bin/env python3
"""
SystemMonitor — серверное хранение пользовательских данных.
Хранит темы, пресеты и профили в JSON-файлах в %LOCALAPPDATA%\\SystemMonitor.
Это позволяет синхронизировать настройки между разными устройствами.
"""

import json
import logging
import os
import shutil

logger = logging.getLogger(__name__)

# Папка для хранения данных
def _data_dir():
    """Return a writable per-user directory, with a safe legacy migration."""
    local_appdata = os.environ.get("LOCALAPPDATA")
    if local_appdata:
        target = os.path.join(local_appdata, "SystemMonitor")
    else:
        target = os.path.join(os.path.expanduser("~"), ".systemmonitor")
    legacy = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
    if target != legacy and os.path.isdir(legacy) and not os.path.exists(target):
        try:
            os.makedirs(target, exist_ok=True)
            for filename in os.listdir(legacy):
                source = os.path.join(legacy, filename)
                destination = os.path.join(target, filename)
                if os.path.isfile(source) and not os.path.exists(destination):
                    shutil.copy2(source, destination)
        except OSError:
            # A read-only legacy directory must never prevent startup.
            return legacy
    return target


DATA_DIR = _data_dir()


def _ensure_data_dir():
    """Создаёт папку data, если она не существует."""
    if not os.path.exists(DATA_DIR):
        os.makedirs(DATA_DIR)


def _read_json(filename, default=None):
    """Читает JSON файл из папки data."""
    _ensure_data_dir()
    filepath = os.path.join(DATA_DIR, filename)
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        return default if default is not None else []
    except json.JSONDecodeError as e:
        logger.warning(f"Ошибка чтения JSON файла {filename}: {e}")
        return default if default is not None else []
    except Exception as e:
        logger.error(f"Ошибка чтения файла {filename}: {e}")
        return default if default is not None else []


def _write_json(filename, data):
    """Записывает JSON файл в папку data."""
    _ensure_data_dir()
    filepath = os.path.join(DATA_DIR, filename)
    try:
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
    except Exception as e:
        logger.error(f"Ошибка записи файла {filename}: {e}")


# --- Темы ---

def get_themes():
    """Возвращает список пользовательских тем."""
    return _read_json("themes.json", [])


def save_themes(themes):
    """Сохраняет список пользовательских тем."""
    _write_json("themes.json", themes)


# --- Пресеты ---

def get_presets():
    """Возвращает список пресетов макетов."""
    return _read_json("presets.json", [])


def save_presets(presets):
    """Сохраняет список пресетов макетов."""
    _write_json("presets.json", presets)


# --- Профиль ---

def get_profile():
    """Возвращает профиль пользователя."""
    return _read_json("profile.json", {})


def save_profile(profile):
    """Сохраняет профиль пользователя."""
    _write_json("profile.json", profile)


# --- Размер окна Dashboard ---

WINDOW_MIN_WIDTH = 700
WINDOW_MIN_HEIGHT = 450
WINDOW_MAX_WIDTH = 16384
WINDOW_MAX_HEIGHT = 16384


def get_window_state():
    """Возвращает сохранённое состояние окна Dashboard:
    {"width": ..., "height": ..., "x": ..., "y": ..., "maximized": ...}."""
    state = _read_json("window_state.json", {})
    if not isinstance(state, dict):
        return {}
    return {
        "width": state.get("width"),
        "height": state.get("height"),
        "x": state.get("x"),
        "y": state.get("y"),
        "maximized": state.get("maximized"),
    }


def save_window_state(width, height, x=None, y=None, maximized=None):
    """Сохраняет размер и позицию окна Dashboard.

    Значения ограничиваются разумным диапазоном; x/y могут быть отрицательными
    (второй монитор слева или выше основного). maximized=None означает
    «состояние неизвестно» и не записывается в файл."""
    try:
        width = int(width)
        height = int(height)
    except (TypeError, ValueError):
        return False
    if width < WINDOW_MIN_WIDTH or height < WINDOW_MIN_HEIGHT:
        return False
    width = min(width, WINDOW_MAX_WIDTH)
    height = min(height, WINDOW_MAX_HEIGHT)
    saved_x = None
    saved_y = None
    if x is not None:
        try:
            saved_x = int(x)
        except (TypeError, ValueError):
            saved_x = None
    if y is not None:
        try:
            saved_y = int(y)
        except (TypeError, ValueError):
            saved_y = None
    if saved_x is not None and abs(saved_x) > WINDOW_MAX_WIDTH:
        saved_x = None
    if saved_y is not None and abs(saved_y) > WINDOW_MAX_HEIGHT:
        saved_y = None
    saved_max = bool(maximized) if maximized is not None else None
    state = {"width": width, "height": height, "x": saved_x, "y": saved_y}
    if saved_max is not None:
        state["maximized"] = saved_max
    _write_json("window_state.json", state)
    return True