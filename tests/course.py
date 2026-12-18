"""Answer each exercise through the rendered controls, using its reference key."""

import subprocess, json, os
from playwright.sync_api import sync_playwright

qs = json.loads(
    subprocess.check_output(
        [
            "node",
            "--input-type=module",
            "-e",
            """
import {c1,c2,c3,c6} from './src/basics.ts'
import {c4,c5} from './src/advanced.ts'
console.log(JSON.stringify([c1,c2,c3,c4,c5,c6].flatMap(c=>c.lessons.flatMap(l=>l.questions))))
""",
        ]
    )
)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    t = b.new_page(viewport={"width": 320, "height": 650})
    t.set_default_timeout(3500)
    errors = []
    t.on("pageerror", lambda e: errors.append(str(e)))
    t.goto("http://127.0.0.1:4173/Lernapp/#courses")
    t.get_by_text("Als Gast fortfahren").click()
    t.get_by_text("Gesamten Kurs üben").click()
    for idx, q in enumerate(qs):
        print(idx + 1, q["id"], flush=True)
        ex = t.locator(".ex")
        ex.wait_for()

        def checkWidth():
            assert t.evaluate("document.documentElement.scrollWidth===innerWidth"), q[
                "id"
            ]

        checkWidth()
        kind = q["type"]
        if kind in ["text", "case"]:
            ex.locator("textarea").fill("Antwort zum Testen der Selbstkontrolle")
            t.get_by_text("Mit Musterlösung vergleichen").click()
            for box in t.locator("input[type=checkbox]").all():
                box.check()
            t.get_by_text("Übernehmen ·", exact=False).click()
        else:
            for j, ans in enumerate(q["answer"]):
                if kind == "sort":
                    ex.locator(".ex-available").get_by_text(ans, exact=True).click()
                elif kind == "errors":
                    ex.get_by_text(ans, exact=True).and_(
                        ex.locator(".ex-index")
                    ).click()
                elif kind in ["single", "multi", "boolean", "symbol"]:
                    ex.locator(".ex-choice").get_by_text(ans, exact=True).click()
                elif kind == "gap":
                    ex.locator("input").nth(j).fill(ans.split("|")[0])
                else:
                    ex.locator(".ex-select").nth(j).click()
                    ex.locator(".ex-menu").get_by_text(ans, exact=True).click()
            t.get_by_role("button", name="Antwort prüfen", exact=True).click()
        ex.locator(".ex-note").wait_for()
        checkWidth()
        assert "Noch nicht ganz" not in t.locator(".coach").inner_text(), q["id"]
        t.get_by_text(
            "Weiter" if idx + 1 < len(qs) else "Auswerten", exact=True
        ).click()
    t.get_by_text("Deine Antworten").wait_for()
    assert "100 %" in t.locator("h1").inner_text()
    assert not errors, errors
    print("All answers passed")
