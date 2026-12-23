#!/usr/bin/env python3
"""
SystemMonitor — сборщик статистики энергопотребления.

Периодически (по умолчанию каждые 5 секунд) сохраняет значения видимых
датчиков мощности и напряжения из LibreHardwareMonitor в JSON-файл
%LOCALAPPDATA%/SystemMonitor/power_stats.json. Данные переживают перезапуск
приложения. Хранение:
  - "recent"   — точечные замеры за последние ~26 часов (для отладки/суточных графика);
  - "minutes"  — поминутные агрегаты [начало, сумма, count, min, max] за ~8 дней;
  - "hours"    — почасовые агрегаты за ~32 дня (для месяца).

Конфигурация (включено/выключено, интервал, список датчиков) хранится
в power_stats_config.json. Список датчиков синхронизируется с фронтом:
фронтенд отправляет ключи датчиков, видимых в карточке «Энергопотребление».
"""

import logging
import math
import re
import threading
import time
from urllib.parse import quote

from storage import _read_json, _write_json

logger = logging.getLogger(__name__)

CONFIG_FILE = "power_stats_config.json"
DATA_FILE = "power_stats.json"

PERIODS = {
    "day": {"seconds": 24 * 3600, "bucket": "minutes"},
    "week": {"seconds": 7 * 24 * 3600, "bucket": "minutes"},
    "month": {"seconds": 31 * 24 * 3600, "bucket": "hours"},
}

# Лимиты хранения (чтобы файл не рос бесконечно).
RECENT_LIMIT_SECONDS = 26 * 3600          # ~26 часов точечных замеров
MINUTES_LIMIT_SECONDS = 8 * 24 * 3600     # 8 дней поминутных агрегатов
HOURS_LIMIT_SECONDS = 32 * 24 * 3600      # 32 дня почасовых агрегатов
FLUSH_INTERVAL_SECONDS = 30               # не чаще, чем раз в 30 секунд писать на диск

TOTAL_KEY = "__total"
VOLTS_TOTAL_KEY = "__total_volts"


def sensor_key(sensor):
    """Ключ датчика, совпадающий с фронтендной sensorKey()."""
    if not isinstance(sensor, dict):
        return None
    base = "{}||{}||{}".format(
        sensor.get("hardware") or "",
        sensor.get("name") or "",
        sensor.get("type") or "",
    )
    gpu_id = sensor.get("gpu_identifier")
    if isinstance(gpu_id, str) and gpu_id:
        return "gpu:" + quote(gpu_id, safe="!~*'()") + "||" + base + "||" + (sensor.get("identifier") or "")
    return base


def is_watts(sensor):
    return sensor.get("type") == "Power" or sensor.get("unit") == "W"


# Подроздельные датчики мощности (по ядрам/чиплетам, напр. "Core #1 (SMU)"):
# они уже учтены в пакетном значении, поэтому в сумму не входят.
SUB_COMPONENT_POWER_RE = re.compile(
    r"#\s?\d+|\bSMU\b|\bCCD\b|\bCCX\b|Core\s*(?:#?\s?\d+|Performance)",
    re.IGNORECASE,
)

# Пакетные (сводные) датчики мощности — "Package", "GPU Package", "Total".
SUMMARY_POWER_RE = re.compile(r"package|total|socket|system", re.IGNORECASE)


def is_summary_power(sensor):
    """Пакетный ли это ваттовый датчик (участвует в суммарной мощности).

    Значения "Package"/"GPU Package" уже включают мощности отдельных ядер,
    поэтому ядерные датчики (Core #N (SMU) и т.п.) в сумму не добавляются —
    иначе потреблённая мощность ядер считалась бы дважды.
    """
    if not isinstance(sensor, dict) or not is_watts(sensor):
        return False
    name = str(sensor.get("name") or "")
    if not name:
        return False
    return bool(SUMMARY_POWER_RE.search(name)) and not SUB_COMPONENT_POWER_RE.search(name)


def key_sensor_type(key):
    """Тип сенсора из его ключа (последний сегмент; у GPU-ключей — предпоследний)."""
    if not isinstance(key, str) or not key:
        return ""
    parts = key.split("||")
    # У GPU-ключа формат: "gpu:...||hardware||name||type||identifier".
    return parts[-2] if key.startswith("gpu:") and len(parts) >= 5 else parts[-1]


# Единицы измерения по типу сенсора LHM.
UNIT_BY_TYPE = {
    "Power": "Вт",
    "Voltage": "В",
    "Current": "А",
    "Energy": "мВт·ч",
}


def key_is_watts(key):
    """Определяет, ваттовый ли датчик, по его ключу."""
    return key_sensor_type(key) == "Power"


def key_is_current(key):
    """Определяет, токовый ли датчик (амперы), по его ключу."""
    return key_sensor_type(key) == "Current"


def key_unit(key):
    """Единица измерения (в рус. обозначениях) по типу сенсора из ключа."""
    return UNIT_BY_TYPE.get(key_sensor_type(key), "")


def is_volts(sensor):
    return sensor.get("type") == "Voltage" or sensor.get("unit") == "V"


class PowerStatsCollector:
    """Собирает, хранит и агрегирует статистику энергопотребления."""

    def __init__(self, default_interval=5.0):
        self._lock = threading.RLock()
        self.default_interval = default_interval
        self._config = self._load_config()
        self._data = self._load_data()
        self._last_sample_at = 0.0
        self._last_flush_at = time.time()
        self._dirty = False

    # --- Загрузка/сохранение ---

    def _load_config(self):
        cfg = _read_json(CONFIG_FILE, {})
        if not isinstance(cfg, dict):
            cfg = {}
        sensors = cfg.get("sensors")
        if not isinstance(sensors, dict):
            sensors = {}
        clean = {}
        for key, label in sensors.items():
            if isinstance(key, str) and key:
                clean[key] = str(label)[:120] if isinstance(label, str) else key
        interval = cfg.get("interval")
        return {
            "enabled": bool(cfg.get("enabled", True)),
            "interval": self._clamp_interval(interval if isinstance(interval, (int, float)) else None),
            "sensors": clean,
        }

    def _load_data(self):
        data = _read_json(DATA_FILE, {})
        if not isinstance(data, dict):
            data = {}
        return {
            "recent": data.get("recent") if isinstance(data.get("recent"), list) else [],
            "minutes": data.get("minutes") if isinstance(data.get("minutes"), dict) else {},
            "hours": data.get("hours") if isinstance(data.get("hours"), dict) else {},
        }

    @staticmethod
    def _clamp_interval(value):
        if value is None:
            return 5.0
        try:
            value = float(value)
        except (TypeError, ValueError):
            return 5.0
        if math.isnan(value) or math.isinf(value):
            return 5.0
        return max(3.0, min(300.0, value))

    def _save_config(self):
        _write_json(CONFIG_FILE, self._config)

    def _save_data(self):
        self._data["recent"] = self._trim_recent(self._data["recent"])
        self._data["minutes"] = self._trim_buckets(self._data["minutes"], MINUTES_LIMIT_SECONDS)
        self._data["hours"] = self._trim_buckets(self._data["hours"], HOURS_LIMIT_SECONDS)
        _write_json(DATA_FILE, self._data)
        self._dirty = False
        self._last_flush_at = time.time()

    @staticmethod
    def _trim_recent(recent):
        cutoff = time.time() - RECENT_LIMIT_SECONDS
        return [point for point in recent if isinstance(point, list) and len(point) >= 3 and point[0] >= cutoff]

    @staticmethod
    def _trim_buckets(buckets, limit_seconds):
        cutoff = time.time() - limit_seconds
        result = {}
        for key, entries in buckets.items():
            if not isinstance(entries, list):
                continue
            kept = [entry for entry in entries if isinstance(entry, list) and len(entry) >= 5 and entry[0] >= cutoff]
            if kept:
                result[key] = kept
        return result

    # --- Сбор ---

    def sample(self, raw_sensors, now=None):
        """Сохраняет замер. Вызывается фоновым потоком обновления данных."""
        if now is None:
            now = time.time()
        with self._lock:
            if not self._config["enabled"] or not self._config["sensors"]:
                return False
            if now - self._last_sample_at < self._config["interval"]:
                return False

            values = {}
            watt_sensors = []
            volt_sensors = []
            for sensor in raw_sensors if isinstance(raw_sensors, list) else []:
                key = sensor_key(sensor)
                if key is None or key not in self._config["sensors"]:
                    continue
                if sensor.get("valid") is False:
                    continue
                try:
                    value = float(sensor.get("value"))
                except (TypeError, ValueError):
                    continue
                if not math.isfinite(value) or value < 0:
                    continue
                values[key] = round(value, 3)
                if is_watts(sensor):
                    watt_sensors.append((sensor, value))
                if is_volts(sensor):
                    volt_sensors.append((sensor, value))

            if not values:
                return False

            # Сумма по пакетным датчикам (Package/GPU Package), чтобы не
            # задваивать ядерные; если пакетных нет — суммируем все ваттовые.
            summary_sensors = [item for item in watt_sensors if is_summary_power(item[0])]
            total_source = summary_sensors or watt_sensors
            total_watts = sum(item[1] for item in total_source)

            # Сумма по вольтажным датчикам — аналог «Суммарно» для вольт.
            # Сводных (пакетных) вольтажных датчиков не бывает, поэтому
            # суммируем все провалидированные датчики напряжения.
            total_volts = sum(item[1] for item in volt_sensors) if volt_sensors else None

            self._last_sample_at = now
            self._data["recent"].append([round(now, 1), values, round(total_watts, 3)])
            self._update_bucket(self._data["minutes"], 60, values, total_watts, now, total_volts)
            self._update_bucket(self._data["hours"], 3600, values, total_watts, now, total_volts)
            self._dirty = True
            if now - self._last_flush_at >= FLUSH_INTERVAL_SECONDS:
                self._save_data()
            return True

    @staticmethod
    def _update_bucket(buckets, bucket_seconds, values, total, now, volts_total=None):
        bucket_start = int(now // bucket_seconds) * bucket_seconds
        extras = [(TOTAL_KEY, round(total, 3))]
        if volts_total is not None:
            extras.append((VOLTS_TOTAL_KEY, round(volts_total, 3)))
        for key, value in list(values.items()) + extras:
            entries = buckets.setdefault(key, [])
            if entries and entries[-1][0] == bucket_start:
                last = entries[-1]
                last[1] = round(last[1] + value, 3)
                last[2] += 1
                last[3] = min(last[3], value)
                last[4] = max(last[4], value)
            else:
                entries.append([bucket_start, round(value, 3), 1, round(value, 3), round(value, 3)])

    # --- Конфигурация ---

    def get_config(self):
        with self._lock:
            return {
                "enabled": self._config["enabled"],
                "interval": self._config["interval"],
                "sensors": dict(self._config["sensors"]),
                "sensor_count": len(self._config["sensors"]),
            }

    def configure(self, payload):
        """Обновляет настройки из JSON-запроса и сохраняет их на диск."""
        if not isinstance(payload, dict):
            return None
        with self._lock:
            if isinstance(payload.get("enabled"), bool):
                self._config["enabled"] = payload["enabled"]
            if "interval" in payload:
                self._config["interval"] = self._clamp_interval(payload.get("interval"))
            sensors = payload.get("sensors")
            if isinstance(sensors, dict):
                clean = {}
                for key, label in sensors.items():
                    if isinstance(key, str) and key:
                        clean[key] = str(label)[:120] if isinstance(label, str) else key
                self._config["sensors"] = clean
            self._save_config()
            return self.get_config()

    def reset(self):
        """Полностью очищает историю (не трогает конфигурацию)."""
        with self._lock:
            self._data = {"recent": [], "minutes": {}, "hours": {}}
            self._save_data()
            return True

    def flush(self):
        """Принудительный сброс накопленных данных на диск."""
        with self._lock:
            if self._dirty:
                self._save_data()

    # --- Агрегация ---

    def get_stats(self, period="day"):
        """Возвращает avg/max/min по каждому датчику, суммарной мощности и напряжения."""
        period = period if period in PERIODS else "day"
        spec = PERIODS[period]
        now = time.time()
        window_start = now - spec["seconds"]
        with self._lock:
            buckets = self._data.get(spec["bucket"]) or {}
            result = {
                "period": period,
                "enabled": self._config["enabled"],
                "interval": self._config["interval"],
                "from_ts": round(window_start, 1),
                "to_ts": round(now, 1),
                "bucket": spec["bucket"],
                "sensors": [],
                "total": None,
                "voltage_total": None,
                "sensor_count": len(self._config["sensors"]),
            }
            total = buckets.get(TOTAL_KEY) or []
            total_entries = [e for e in total if isinstance(e, list) and len(e) >= 5 and e[0] >= window_start]
            if total_entries:
                result["total"] = self._aggregate(total_entries)

            volt_total = buckets.get(VOLTS_TOTAL_KEY) or []
            volt_entries = [e for e in volt_total if isinstance(e, list) and len(e) >= 5 and e[0] >= window_start]
            if volt_entries:
                result["voltage_total"] = self._aggregate(volt_entries)

            for key, entries in buckets.items():
                if key in (TOTAL_KEY, VOLTS_TOTAL_KEY) or not isinstance(entries, list):
                    continue
                kept = [e for e in entries if isinstance(e, list) and len(e) >= 5 and e[0] >= window_start]
                if not kept:
                    continue
                entry = {
                    "key": key,
                    "label": self._config["sensors"].get(key, key),
                    "is_watts": key_is_watts(key),
                    "is_current": key_is_current(key),
                    "unit": key_unit(key),
                    **self._aggregate(kept),
                }
                result["sensors"].append(entry)
            result["sensors"].sort(key=lambda item: item["key"])
            result["has_data"] = bool(result["sensors"] or result["total"])
            return result

    @staticmethod
    def _aggregate(entries):
        count = sum(int(entry[2]) for entry in entries)
        if count <= 0:
            return {"avg": None, "max": None, "min": None, "samples": 0}
        total_sum = sum(float(entry[1]) for entry in entries)
        return {
            "avg": round(total_sum / count, 3),
            "max": round(max(float(entry[4]) for entry in entries), 3),
            "min": round(min(float(entry[3]) for entry in entries), 3),
            "samples": count,
        }