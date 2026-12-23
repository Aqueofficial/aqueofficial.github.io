#!/usr/bin/env python3
"""Отправляет статус домашнего сервера в GitHub Gist.

Запускается по cron раз в 5 минут. Сервер сам стучится наружу,
поэтому открывать порты не нужно.

Наружу уходят только четыре вещи: время, процессор, память и аптайм.
Адреса, имена контейнеров и версии программ сюда лучше не добавлять:
gist увидит любой, у кого есть ссылка.

Нужны две переменные окружения:
    GIST_ID       айди гиста (длинный кусок из его адреса)
    GITHUB_TOKEN  токен, которому разрешены только гисты

Проверить без отправки:  python3 send_status.py --test
"""

import json
import os
import sys
import time
import urllib.request
from datetime import datetime, timezone

MEASURE_SECONDS = 3


def read_cpu_times():
    """Возвращает (сколько процессор простаивал, сколько прошло всего)."""
    with open("/proc/stat") as file:
        numbers = [int(value) for value in file.readline().split()[1:9]]
    idle = numbers[3] + numbers[4]  # idle + iowait
    return idle, sum(numbers)


def cpu_percent():
    """Меряем два раза с паузой и смотрим, какую часть времени он работал."""
    idle_before, total_before = read_cpu_times()
    time.sleep(MEASURE_SECONDS)
    idle_after, total_after = read_cpu_times()

    idle = idle_after - idle_before
    total = total_after - total_before
    return round(100 * (1 - idle / total)) if total else 0


def memory_percent():
    memory = {}
    with open("/proc/meminfo") as file:
        for line in file:
            name, value = line.split(":")
            memory[name] = int(value.split()[0])
    return round(100 * (1 - memory["MemAvailable"] / memory["MemTotal"]))


def uptime_days():
    with open("/proc/uptime") as file:
        seconds = float(file.read().split()[0])
    return int(seconds // 86400)


def collect_status():
    return {
        "updated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "cpu": cpu_percent(),
        "memory": memory_percent(),
        "uptimeDays": uptime_days(),
    }


def send_to_gist(status):
    body = {"files": {"status.json": {"content": json.dumps(status, indent=2)}}}
    request = urllib.request.Request(
        url=f"https://api.github.com/gists/{os.environ['GIST_ID']}",
        data=json.dumps(body).encode(),
        method="PATCH",
        headers={
            "Authorization": f"Bearer {os.environ['GITHUB_TOKEN']}",
            "Accept": "application/vnd.github+json",
            "User-Agent": "vlad-site-status",
        },
    )
    urllib.request.urlopen(request, timeout=20).close()


if __name__ == "__main__":
    status = collect_status()
    if "--test" in sys.argv:
        print(json.dumps(status, indent=2))
    else:
        send_to_gist(status)
