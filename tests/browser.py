"""Run against Vite preview on 127.0.0.1:4173. Set CHROME to use a local binary."""

import os, json, pathlib, tempfile, subprocess
from playwright.sync_api import sync_playwright
from pathlib import Path

out = Path(os.environ.get("SHOTS", tempfile.mkdtemp()))
out.mkdir(exist_ok=True, parents=True)
p = sync_playwright().start()
b = (
    p.webkit.launch()
    if os.environ.get("WEBKIT")
    else p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
)
t = b.new_page(viewport={"width": 1440, "height": 940}, has_touch=True)
t.set_default_timeout(5000)
errors = []
t.on("pageerror", lambda e: errors.append(str(e)))
t.on("dialog", lambda d: d.accept())
url = os.environ.get("APP_URL", "http://127.0.0.1:4173/Lernapp/")
t.goto(url)


def shot(name):
    t.wait_for_timeout(120)
    t.screenshot(path=str(out / (name + ".png")))


def goto(s):
    t.evaluate("(s)=>location.hash=s", s)
    t.wait_for_timeout(90)


def click(s):
    t.get_by_text(s, exact=True).first.click()


def size(w, h):
    t.set_viewport_size({"width": w, "height": h})


def read():
    return t.evaluate(
        "JSON.parse(localStorage['lernapp:/Lernapp/progress:guest']||'{}').rows||{}"
    )


def width(route):
    w = t.evaluate("document.documentElement.scrollWidth-innerWidth")
    if w > 0:
        errors.append((t.viewport_size, route, w))


def data():
    return read()["session"]["value"]


t.get_by_text("Als Gast fortfahren").wait_for()
shot("login")
t.get_by_text("Als Gast fortfahren").tap()
t.wait_for_function("navigator.serviceWorker.controller!==null")
shot("desktop")
for w, h in (
    []
    if os.environ.get("FAST")
    else [
        (320, 568),
        (375, 667),
        (390, 844),
        (430, 932),
        (768, 1024),
        (820, 1180),
        (1024, 768),
        (1280, 720),
        (1440, 940),
        (1920, 1080),
        (844, 390),
        (568, 320),
    ]
):
    size(w, h)
    for route in [
        "home",
        "courses",
        "lesson/ds-order",
        "lesson/epk-audit",
        "lesson/bpmn-trip",
        "editor",
        "review",
        "exam",
        "cards",
        "stats",
        "settings",
    ]:
        goto(route)
        width(route)
        if (w, route) in [
            (390, "home"),
            (820, "home"),
            (390, "lesson/ds-order"),
            (1280, "lesson/epk-audit"),
        ]:
            shot(route.replace("/", "-") + str(w))
print("Layout", errors, flush=True)
size(390, 844)
goto("lesson/ds-order")
click("Übungen starten")
click("Vertrag verhandeln")
t.reload()
t.locator(".ex").wait_for()
assert data()["answers"]["ds-sequence"] == ["Vertrag verhandeln"]
for v in [
    "Auftrag intern weiterleiten",
    "Bearbeitung bleibt im Urlaub aus",
    "Lieferfrist verstreicht",
    "Kunde tritt zurück",
]:
    click(v)
click("Antwort prüfen")
click("Weiter")
t.locator(".ex-select").first.click()
shot("task")
for i in range(t.locator(".ex-select").count()):
    if i:
        t.locator(".ex-select").nth(i).click()
    t.locator(".ex-menu button").first.click()
click("Antwort prüfen")
click("Weiter")
t.locator("textarea").fill("Meine Antwort")
t.reload()
assert t.locator("textarea").input_value() == "Meine Antwort"
click("Mit Musterlösung vergleichen")
t.get_by_text("Übernehmen ·", exact=False).first.click()
click("Weiter")
t.locator(".ex-choice").first.click()
click("Antwort prüfen")
click("Auswerten")
t.get_by_text("Deine Antworten").wait_for()
goto("errors")
assert t.get_by_text("Aufgaben starten", exact=False).count() > 0
goto("cards")
t.locator(".flash").tap()
click("Nochmal üben")
t.locator("select").select_option("weak")
assert t.locator(".flash").count() == 1
goto("editor")
t.get_by_label("Beschriftung").fill("Anfrage eingegangen")
click("Hinzufügen")
t.reload()
t.locator(".gd").first.wait_for()
assert read()["graph"]["value"]["nodes"][0]["label"] == "Anfrage eingegangen"
goto("exam")
t.locator("input[type=number]").nth(0).fill("6")
t.locator("input[type=number]").nth(1).fill("2")
click("6 Aufgaben starten")
deadline = data()["end"]
click("Weiter")
t.reload()
t.locator(".ex").wait_for()
assert (
    data()["end"] == deadline and data()["i"] == 1 and not t.locator(".ex-note").count()
)
if not os.environ.get("WEBKIT"):
    t.context.set_offline(
        True
    )  # WebKit is tested with the HTTP server stopped in offline.py
t.reload()
t.locator(".ex").wait_for()
assert data()["end"] == deadline
click("Klausur abgeben")
t.get_by_text("Deine Antworten").wait_for()
size(1024, 850)
shot("result")
t.context.set_offline(False)
goto("settings")
with t.expect_download() as dl:
    click("JSON exportieren")
raw = json.loads(dl.value.path().read_text())
assert raw["version"] == 1 and "access_token" not in str(raw)
click("Gaststand zurücksetzen")
t.locator("input[type=file]").set_input_files(
    {"name": "test.json", "mimeType": "application/json", "buffer": b"{}"}
)
t.get_by_text("Import abgelehnt", exact=False).wait_for()
t.locator("input[type=file]").set_input_files(
    {
        "name": "valid.json",
        "mimeType": "application/json",
        "buffer": json.dumps(raw).encode(),
    }
)
t.wait_for_timeout(150)
assert "graph" in read()
print("Reload, feedback, cards, editor, timer, offline, backup passed", flush=True)
goto("lesson/epk-audit")
click("Übungen starten")
size(1280, 900)
shot("epk")
for w, h in (
    []
    if os.environ.get("FAST")
    else [
        (320, 568),
        (375, 667),
        (390, 844),
        (430, 932),
        (768, 1024),
        (820, 1180),
        (1024, 768),
        (1280, 720),
        (1440, 940),
        (1920, 1080),
    ]
):
    size(w, h)
    width("run")
t.locator(".ex-choice").first.click()
assert len(next(iter(data()["answers"].values()))) == 1
t.reload()
t.locator(".ex").wait_for()
assert t.locator(".ex-choice[aria-pressed=true]").count() == 1
print(errors, flush=True)
assert not errors
b.close()
p.stop()
