"""Practice the UI with the keyboard, mouse, a fake clock and reduced motion."""

from playwright.sync_api import sync_playwright
import os

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    t = b.new_page(viewport={"width": 1360, "height": 930})
    t.set_default_timeout(5000)
    t.clock.install()
    t.goto("http://127.0.0.1:4173/Lernapp/")

    def click(s):
        t.get_by_text(s, exact=True).first.click()

    def goto(s):
        t.evaluate("(s)=>location.hash=s", s)
        t.wait_for_timeout(150)

    t.on("dialog", lambda d: d.accept())
    t.get_by_text("Als Gast fortfahren").press("Enter")
    goto("settings")
    click("Embers zehn Animationen ansehen")
    sprites = t.locator(".emotions .ember-sprite")
    sprites.first.wait_for()
    assert sprites.count() == 10

    def frames():
        return sprites.evaluate_all(
            "a=>a.map(x=>getComputedStyle(x).backgroundPositionX)"
        )

    before = frames()
    t.wait_for_timeout(325)
    assert all(x != y for x, y in zip(before, frames()))
    t.emulate_media(reduced_motion="reduce")
    t.wait_for_timeout(100)
    assert sprites.evaluate_all(
        "a=>a.every(x=>getComputedStyle(x).animationName==='none')"
    )
    t.emulate_media(reduced_motion="no-preference")
    click("Ember animieren")
    assert sprites.evaluate_all(
        "a=>a.every(x=>getComputedStyle(x).animationName==='none')"
    )
    click("Ember anzeigen")
    assert not t.locator(".ember-sprite").count()
    goto("home")
    assert not t.locator(".ember-sprite").count()
    goto("lesson/org-structure")
    click("Übungen starten")
    t.locator(".dragpool span").first.drag_to(t.locator(".ex-row").first)
    assert t.locator(".ex-select").first.inner_text() != "Auswählen"
    goto("lesson/epk-audit")
    click("Übungen starten")
    t.get_by_role("button", name="Breite einpassen").click()
    t.get_by_role("button", name="Vollbild").click()
    t.locator("dialog .gd-node").first.press("Enter")
    t.keyboard.press("Escape")
    assert t.locator(".ex-choice[aria-pressed=true]").count() == 1
    t.get_by_role("button", name="Listenansicht").click()
    t.locator(".gd-list button").first.click()
    assert t.locator(".ex-choice[aria-pressed=true]").count() == 0
    goto("exam")
    t.locator("input[type=number]").nth(1).fill("1")
    click("10 Aufgaben starten")
    t.locator(".ex").wait_for()
    t.clock.fast_forward(61000)
    t.get_by_text("Deine Antworten").wait_for()
    print(
        "Passed animation, accessibility, drag, fullscreen, alternative list and exam timeout"
    )
    b.close()
