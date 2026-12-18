"""Reproduce the first lesson and a mixed, partially correct mock exam."""
import os
from playwright.sync_api import sync_playwright

url = os.environ.get("APP_URL", "http://127.0.0.1:4173/Lernapp/")
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME") or None)
    tab = browser.new_page(viewport={"width": 390, "height": 844})
    tab.set_default_timeout(5000)
    tab.on("dialog", lambda dialog: dialog.accept())
    tab.goto(url + "#lesson/ds-order")

    def click(text):
        tab.get_by_text(text, exact=True).first.click()

    def session():
        return tab.evaluate("JSON.parse(localStorage['lernapp:/Lernapp/progress:guest']).rows.session.value")

    def capture(name):
        assert tab.evaluate("document.documentElement.scrollWidth===innerWidth")
        if os.getenv("SHOTS"):
            tab.screenshot(path=os.path.join(os.environ["SHOTS"], name+".png"))

    click("Als Gast fortfahren")
    start = tab.get_by_text("Übungen starten", exact=True)
    for term in ["Akutes Problem ·", "Langfristige Folge ·", "Ein Beispiel zum Unterscheiden"]:
        assert tab.get_by_role("heading", name=term).bounding_box()["y"] < start.bounding_box()["y"]
    click("Einzelne Aufgabe wählen")
    tab.get_by_text("Was ist bei DataSol bereits", exact=False).click()
    tab.get_by_text("Akutes Problem heißt hier", exact=False).wait_for()
    capture("problem")
    click("Theorie nachlesen")
    tab.get_by_text("Ein Beispiel zum Unterscheiden").wait_for()
    tab.evaluate("location.hash='exam'")
    tab.get_by_text("10 Aufgaben starten").wait_for()
    tab.locator("input[type=number]").first.fill("6")
    click("6 Aufgaben starten")
    tab.locator(".ex").wait_for()
    assert any(q.startswith("epk-") for q in session()["ids"])
    tab.evaluate("location.hash='exam'")
    click("Kapitel auswählen")
    click("Auswahl leeren")
    tab.get_by_label("Der verlorene Servicevertrag").check()
    tab.get_by_label("Freitext in den Aufgabenpool", exact=False).check()
    click("4 Aufgaben starten")
    tab.locator(".ex").wait_for()
    ids = session()["ids"]
    assert len(ids)==4
    for i, q in enumerate(ids):
        assert not tab.locator(".reference,.ex-note").count()
        if q == "ds-sequence":
            for step in ["Vertrag verhandeln", "Auftrag intern weiterleiten", "Bearbeitung bleibt im Urlaub aus", "Lieferfrist verstreicht", "Kunde tritt zurück"]:
                click(step)
        elif q == "ds-effects":
            assert not tab.get_by_text("Akutes Problem heißt hier", exact=False).count()
            for row, label in enumerate([0,1,1,0,1,0,0,1,0]):
                tab.locator(".ex-select").nth(row).click()
                tab.locator(".ex-menu").get_by_text(["Akutes Problem","Langfristige Folge"][label],exact=True).click()
        elif q == "ds-analysis":
            tab.locator("textarea").fill("Der Vertrieb hat weitergeleitet. Die Vertretung fehlt.")
        elif q == "ds-evidence":
            click("Es fehlt eine feste Vertretungsregel.")
        else:
            raise AssertionError(q)
        if i<3:
            click("Weiter")
    click("Klausur abgeben")
    tab.get_by_text("Welche Kriterien erfüllt deine Antwort?").wait_for()
    assert tab.locator("textarea").is_editable() is False
    tab.locator("input[type=checkbox]").first.check()
    tab.reload()
    assert tab.locator("input[type=checkbox]").first.is_checked()
    tab.locator("input[type=checkbox]").nth(1).check()
    click("Klausur auswerten")
    tab.get_by_text("Beispielnote 2,0 · gut").wait_for()
    assert "17 / 20 · 85 %" in tab.locator(".chapter-points").inner_text()
    result_url=tab.url
    for width in [320,375,390,430,768,820,1024,1280,1440,1920]:
        tab.set_viewport_size({"width":width,"height":920})
        assert tab.evaluate("document.documentElement.scrollWidth===innerWidth")
    tab.set_viewport_size({"width":1150,"height":940})
    capture("exam")
    click("Nachprüfung starten · 3")
    tab.locator(".reference").wait_for()
    assert set(session()["ids"]) == {"ds-effects","ds-analysis","ds-evidence"}
    assert session()["mode"]=="Nachprüfung" and not session()["end"]
    tab.goto(result_url)
    tab.reload()
    tab.get_by_text("Beispielnote 2,0 · gut").wait_for()
    browser.close()
    print("Lesson order, ePK, mixed exam, partial credit, review, reload and retest passed.")
