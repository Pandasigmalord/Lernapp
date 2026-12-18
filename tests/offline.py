"""Close the local server entirely, reopen an exercise, then install a new cache version."""

from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from tempfile import TemporaryDirectory
from pathlib import Path
import os, shutil, threading
from playwright.sync_api import sync_playwright


def serve():
    server = ThreadingHTTPServer(
        ("127.0.0.1", 4129), partial(SimpleHTTPRequestHandler, directory=tmp)
    )
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


with TemporaryDirectory() as tmp, sync_playwright() as p:
    root = Path(tmp) / "Lernapp"
    shutil.copytree("dist", root)
    server = serve()
    b = (
        p.webkit.launch()
        if os.environ.get("WEBKIT")
        else p.chromium.launch(executable_path=os.environ.get("CHROME") or None)
    )
    ctx = b.new_context()
    t = ctx.new_page()
    t.set_default_timeout(6000)
    url = "http://127.0.0.1:4129/Lernapp/"
    t.goto(url + "#plan")
    t.get_by_text("Als Gast fortfahren").click()
    t.wait_for_function("!!navigator.serviceWorker.controller")
    t.locator("input").press("ArrowRight")
    assert t.locator("input").input_value() == "90"
    server.shutdown()
    server.server_close()
    t.reload()
    assert t.locator("input").input_value() == "90"
    t.goto(url + "#lesson/epk-audit")
    t.get_by_text("Übungen starten", exact=True).click()
    t.locator(".ex").wait_for()
    t.reload()
    t.locator(".ex").wait_for()
    print("Server stopped, offline test passed", flush=True)
    html = root / "index.html"
    sw = root / "sw.js"
    html.write_text(html.read_text().replace("<title>", "<title>Updated "))
    sw.write_text(
        sw.read_text().replace("cacheName=prefix+'", "cacheName=prefix+'updated")
    )
    server = serve()
    t.evaluate(
        "async()=>{const r=await navigator.serviceWorker.ready;await r.update()}"
    )
    t.wait_for_function("async()=>!!(await navigator.serviceWorker.ready).waiting")
    t.close()
    t = ctx.new_page()
    t.goto(url + "#plan")
    assert t.locator("input").input_value() == "90"
    print("After update", t.title(), flush=True)
    assert t.title().startswith("Updated")
    b.close()
    server.shutdown()
    server.server_close()
