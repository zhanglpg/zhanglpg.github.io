#!/usr/bin/env python3
"""Daily updater for the trail-races dashboard.

- Recomputes registration status from dates and optional page markers.
- Writes races.json and data.js in this directory.
- Commits and pushes to GitHub Pages.
- Prints ONLY due milestone reminders (empty stdout = stay silent),
  which is what the Hermes `no_agent` cron job delivers verbatim.

Usage:
  python3 update.py                # update + push
  python3 update.py --no-push      # update files only
  python3 update.py --dry-run      # print status/milestones, write nothing
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
DATA_FILE = HERE / "races.json"
SITE_DATA = HERE / "data.js"
STATE_FILE = Path.home() / ".hermes" / "cron" / "trail-races-state.json"
LOG_FILE = Path.home() / ".hermes" / "logs" / "trail-races.log"
SITE_URL = "https://zhanglpg.github.io/trail-races/"
TZ = dt.timezone(dt.timedelta(hours=8))

STATUS_LABELS = {
    "open": "可报名",
    "closing_soon": "即将截止",
    "upcoming": "未开放",
    "tba": "待公布",
    "sold_out": "已售罄",
    "closed": "已截止",
    "lottery": "抽签中",
}

# Only these statuses should generate reminders; sold out / closed races are
# kept on the board for reference but should not ping the user.
ACTIVE_STATUSES = {"open", "closing_soon", "upcoming", "tba", "lottery"}


def now() -> dt.datetime:
    return dt.datetime.now(TZ)


def today() -> dt.date:
    return now().date()


def log(msg: str) -> None:
    try:
        LOG_FILE.parent.mkdir(parents=True, exist_ok=True)
        with LOG_FILE.open("a", encoding="utf-8") as fh:
            fh.write(f"{now().isoformat(timespec='seconds')} {msg}\n")
    except Exception:  # noqa: BLE001, S110 - logging must never break the run
        pass


def parse_date(value):
    if not value:
        return None
    try:
        return dt.date.fromisoformat(str(value)[:10])
    except ValueError:
        return None


def load_json(path: Path, default):
    try:
        with path.open("r", encoding="utf-8") as fh:
            return json.load(fh)
    except Exception:  # noqa: BLE001
        return default


def fetch(url: str, timeout: int = 20) -> str:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": (
                "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/131.0 Safari/537.36"
            )
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", "ignore")


UTMB_EVENTS_URL = "https://xtrail.utmb.world/races/Top-25K"
UTMB_STATUS_MAP = {
    "registration_open": "open",
    "registration_closed": "closed",
    "registration_sold_out": "sold_out",
    "registration_soon": "upcoming",
    "available_soon": "upcoming",
}


def _event_object(html: str, start: int):
    """Parse one flat event object starting at `start` (brace matching)."""
    depth = 0
    in_string = False
    escaped = False
    for i in range(start, len(html)):
        ch = html[i]
        if in_string:
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == '"':
                in_string = False
        else:
            if ch == '"':
                in_string = True
            elif ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
                if depth == 0:
                    try:
                        return json.loads(html[start : i + 1])
                    except Exception:  # noqa: BLE001
                        return None
    return None


def fetch_utmb_events(errors: list[str]) -> list[dict]:
    """The UTMB event list embeds every event's status as JSON. One fetch is
    enough and avoids the localized text markers (which also appear in the
    i18n dictionary and are therefore useless as status signals)."""
    try:
        html = fetch(UTMB_EVENTS_URL)
    except Exception as exc:  # noqa: BLE001
        errors.append(f"utmb list: {exc}")
        return []

    events: list[dict] = []
    seen: set[int] = set()
    for match in re.finditer(r'"tenant":"', html):
        start = html.rfind('{"continent"', 0, match.start())
        if start < 0 or start in seen:
            continue
        obj = _event_object(html, start)
        if obj and obj.get("tenant") and obj.get("status"):
            seen.add(start)
            events.append(obj)
    log(f"utmb events parsed: {len(events)}")
    return events


def apply_utmb_status(race: dict, events: list[dict], errors: list[str]) -> None:
    tenant = race.get("utmb_tenant")
    if not tenant:
        return
    race_date = parse_date(race.get("date"))
    if not race_date:
        return
    year = str(race_date.year)
    candidates = [
        e
        for e in events
        if e.get("tenant") == tenant and str(e.get("dateBegin", ""))[:4] == year
    ]
    if not candidates:
        return
    event = candidates[0]
    raw = (event.get("status") or {}).get("status") or ""
    new_status = UTMB_STATUS_MAP.get(raw)
    if not new_status:
        return
    reg = race.setdefault("registration", {})
    old = reg.get("status")
    # A curated lottery/closed/sold-out state outranks the generic event-page
    # status (e.g. Mogan shows registration_open while the 2027 draw is pending).
    if old in {"lottery", "closed", "sold_out"}:
        reg["status_source"] = f"utmb:{tenant} (preserved {old})"
        return
    if old != new_status:
        log(
            f"{race.get('id')}: UTMB status {old} -> {new_status} "
            f"({tenant}, {event.get('dateBegin')})"
        )
    reg["status"] = new_status
    reg["status_source"] = f"utmb:{tenant}"


def derive_status(race: dict) -> str:
    """Derive the display status from the curated status plus known dates."""
    reg = race.get("registration") or {}
    status = reg.get("status", "tba")
    closes = parse_date(reg.get("closes"))
    opens = parse_date(reg.get("opens"))
    t = today()

    if status in {"closed", "sold_out", "lottery"}:
        return status
    if closes and t > closes:
        return "closed"
    if status == "open":
        if opens and t < opens:
            return "upcoming"
        if closes and 0 <= (closes - t).days <= 14:
            return "closing_soon"
        return "open"
    if status == "upcoming" and opens and t >= opens:
        return "open"
    if status == "tba" and race.get("date_status") == "confirmed":
        return "tba"
    return status


def milestone_events(race: dict) -> list[tuple[dt.date, str, str]]:
    """Return (date, kind, label) for the alert-worthy nodes of one race."""
    reg = race.get("registration") or {}
    events: list[tuple[dt.date, str, str]] = []

    opens = parse_date(reg.get("opens"))
    if opens:
        events.append((opens, "reg_open", "报名开放"))

    closes = parse_date(reg.get("closes"))
    if closes:
        for offset, label in (
            (14, "报名截止前 14 天"),
            (3, "报名截止前 3 天"),
            (1, "报名截止前 1 天"),
            (0, "报名今天截止"),
        ):
            events.append(
                (closes - dt.timedelta(days=offset), f"reg_close_{offset}", label)
            )

    lottery = parse_date(reg.get("lottery"))
    if lottery:
        events.append((lottery, "lottery_result", "抽签结果"))

    # Only confirmed dates get race-week pings; estimated/TBA dates would be
    # misleading if the organiser shifts them.
    race_date = parse_date(race.get("date"))
    if race_date and race.get("date_status") == "confirmed":
        for offset, label in (
            (30, "赛前 30 天（订票/住宿）"),
            (7, "比赛周"),
            (1, "赛前一天"),
            (0, "比赛日"),
        ):
            events.append(
                (race_date - dt.timedelta(days=offset), f"race_{offset}", label)
            )

    return events


def fmt_md(d: dt.date) -> str:
    return f"{d.month}/{d.day}"


def build_message(due: list[tuple[dict, dt.date, str, str]]) -> str:
    lines = [f"🏔 越野赛提醒 · {today().isoformat()}"]
    t = today()
    for race, _d, kind, label in due:
        reg = race.get("registration") or {}
        dist = f"{race['distance_km']} km" if race.get("distance_km") else ""
        text = label
        if kind.startswith("reg_close"):
            close = parse_date(reg.get("closes"))
            if close:
                left = (close - t).days
                text = (
                    "报名今天截止"
                    if left <= 0
                    else f"报名 {fmt_md(close)} 截止（还剩 {left} 天）"
                )
        elif kind == "lottery_result":
            text = "抽签结果今天公布"
        elif kind.startswith("race_"):
            race_date = parse_date(race.get("date"))
            if race_date:
                left = (race_date - t).days
                text = (
                    "今天比赛"
                    if left == 0
                    else f"比赛 {fmt_md(race_date)}（还剩 {left} 天）"
                )
        bits = [f"{race.get('name')}：{text}"]
        detail = [
            x
            for x in (
                dist,
                f"报名至 {reg['closes']}"
                if reg.get("closes") and kind.startswith("race_")
                else "",
            )
            if x
        ]
        if detail:
            bits.append("（" + " · ".join(detail) + "）")
        lines.append("• " + "".join(bits))
    lines.append("")
    lines.append(f"看板：{SITE_URL}")
    return "\n".join(lines)


def write_outputs(races: list[dict], updated: str) -> None:
    payload = {"schema_version": 1, "updated": updated, "races": races}
    text = json.dumps(payload, ensure_ascii=False, indent=2) + "\n"
    DATA_FILE.write_text(text, encoding="utf-8")
    compact = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    SITE_DATA.write_text("window.TRAIL_DATA = " + compact + ";\n", encoding="utf-8")


def git_publish(day: str) -> tuple[bool, str]:
    rel = "trail-races/races.json"
    rel_js = "trail-races/data.js"
    try:
        subprocess.run(
            ["git", "-C", str(ROOT), "add", rel, rel_js], check=True, timeout=30
        )
        changed = subprocess.run(
            ["git", "-C", str(ROOT), "status", "--porcelain", "--", rel, rel_js],
            check=True,
            capture_output=True,
            text=True,
            timeout=30,
        ).stdout.strip()
        if not changed:
            return True, "no changes"
        subprocess.run(
            [
                "git",
                "-C",
                str(ROOT),
                "commit",
                "-m",
                f"trail-races: daily update {day}",
            ],
            check=True,
            capture_output=True,
            text=True,
            timeout=60,
        )
        subprocess.run(
            ["git", "-C", str(ROOT), "push", "origin", "main"],
            check=True,
            capture_output=True,
            text=True,
            timeout=90,
        )
        return True, "pushed"
    except subprocess.CalledProcessError as exc:
        detail = (exc.stderr or exc.stdout or str(exc)).strip()
        return False, detail[-400:]
    except Exception as exc:  # noqa: BLE001
        return False, str(exc)


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--no-push", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()

    t = today()
    payload = load_json(DATA_FILE, None)
    if not isinstance(payload, dict) or not isinstance(payload.get("races"), list):
        print(f"[trail-races] 数据文件损坏或缺失：{DATA_FILE}")
        return 1

    state = load_json(STATE_FILE, {})
    if not isinstance(state, dict):
        state = {}
    sent = set(state.get("sent") or [])
    prev_statuses = state.get("statuses") or {}

    errors: list[str] = []
    due: list[tuple[dict, dt.date, str, str]] = []
    new_statuses: dict[str, str] = {}

    utmb_events = fetch_utmb_events(errors)
    for race in payload["races"]:
        apply_utmb_status(race, utmb_events, errors)
        status = derive_status(race)
        race["status"] = status
        race["status_label"] = STATUS_LABELS.get(status, status)
        new_statuses[race["id"]] = status

        if status not in ACTIVE_STATUSES:
            continue

        race_date = parse_date(race.get("date"))
        if race_date:
            race["days_to_race"] = (race_date - t).days
        else:
            race["days_to_race"] = None
        closes = parse_date((race.get("registration") or {}).get("closes"))
        race["days_to_close"] = (closes - t).days if closes else None

        # Status transition: open -> closed / sold out, or closed -> open.
        prev = prev_statuses.get(race["id"])
        if prev and prev != status:
            if status in {"open", "closing_soon"} and prev not in {
                "open",
                "closing_soon",
            }:
                key = f"{race['id']}:status_change:{t.isoformat()}"
                if key not in sent:
                    due.append((race, t, "status_change", "报名已开放"))
                    sent.add(key)
            elif status in {"closed", "sold_out"} and prev in {"open", "closing_soon"}:
                key = f"{race['id']}:status_change:{t.isoformat()}"
                if key not in sent:
                    due.append(
                        (
                            race,
                            t,
                            "status_change",
                            "报名已" + ("售罄" if status == "sold_out" else "截止"),
                        )
                    )
                    sent.add(key)

        for event_date, kind, label in milestone_events(race):
            delta = (t - event_date).days
            # Fire on the day; allow one day of catch-up if the machine slept.
            if delta not in (0, 1):
                continue
            key = f"{race['id']}:{kind}:{event_date.isoformat()}"
            if key in sent:
                continue
            due.append((race, event_date, kind, label))
            sent.add(key)

    if args.dry_run:
        print(f"updated={t.isoformat()} races={len(payload['races'])}")
        for race in payload["races"]:
            print(f"  {race['id']}: {race['status']}")
        print(f"due={len(due)}")
        for race, d, kind, label in due:
            print(f"  {race['id']} {d} {kind} {label}")
        for e in errors:
            print("  error:", e)
        return 0

    write_outputs(payload["races"], t.isoformat())

    state["sent"] = sorted(sent)
    state["statuses"] = new_statuses
    state["updated"] = t.isoformat()
    STATE_FILE.parent.mkdir(parents=True, exist_ok=True)
    STATE_FILE.write_text(
        json.dumps(state, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )

    if not args.no_push:
        ok, detail = git_publish(t.isoformat())
        log(f"publish ok={ok} detail={detail}")
        if not ok:
            print(f"[trail-races] 看板已更新，但 git push 失败：{detail}")
            return 2

    if due:
        print(build_message(due))
    # Empty stdout is intentional: no milestone -> no message.
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as exc:  # noqa: BLE001
        log(f"fatal: {exc!r}")
        print(f"[trail-races] 更新失败：{exc}")
        sys.exit(1)
