import sys, asyncio, json, os
from playwright.async_api import async_playwright
ARGS = ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--enable-webgl"]
URL = "http://127.0.0.1:4173/snow-friends/"
SHOTS = os.environ.get("SHOTS", "shots"); os.makedirs(SHOTS, exist_ok=True)
FAILS = []
def check(ok, msg):
    print(("PASS " if ok else "FAIL ") + msg)
    if not ok: FAILS.append(msg)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=ARGS)
        ctx = await b.new_context(viewport={"width": 1024, "height": 768}, device_scale_factor=1, has_touch=True)
        page = await ctx.new_page()
        logs = []
        page.on("console", lambda m: logs.append(f"[{m.type}] {m.text}") if "GPU stall" not in m.text else None)
        page.on("pageerror", lambda e: logs.append(f"[pageerror] {e}"))
        await page.goto(URL + "?gfx=3d", wait_until="networkidle"); await page.wait_for_timeout(3500)
        gear = page.get_by_role('button', name='Parent area. Press and hold for two seconds.')
        # a short press must not open it
        bb = await gear.bounding_box(); cx, cy = bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2
        await page.mouse.move(cx, cy); await page.mouse.down(); await page.wait_for_timeout(400); await page.mouse.up(); await page.wait_for_timeout(300)
        check(await page.evaluate("!document.querySelector('dialog').open"), "a short tap on the gear does not open the parent area")
        # holding for 2 s does
        await page.mouse.move(cx, cy); await page.mouse.down(); await page.wait_for_timeout(900)
        await page.screenshot(path=f"{SHOTS}/gear-holding.png")
        await page.wait_for_timeout(1500); await page.mouse.up(); await page.wait_for_timeout(500)
        check(await page.evaluate("document.querySelector('dialog').open"), "holding the gear for 2 s opens the parent area")
        d = page.locator('dialog')
        check(await d.get_attribute('dir') == 'rtl' and await d.get_attribute('lang') == 'he', "parent area starts in Hebrew (rtl)")
        await page.screenshot(path=f"{SHOTS}/parent-he.png")
                # switch to English
        await d.get_by_role('radio', name='English').check(); await page.wait_for_timeout(300)
        check(await d.get_attribute('dir') == 'ltr' and await d.get_attribute('lang') == 'en', "language toggle flips the dialog to English (ltr)")
        await page.screenshot(path=f"{SHOTS}/parent-en.png")
        # name, pinned level, graphics
        await d.get_by_label("Child's name").fill("Mira2!")
        check(await d.get_by_label("Child's name").input_value() == "Mira", "name keeps letters only")
        await d.get_by_role('group', name='Spell Level').get_by_role('radio', name='3').check()
        saved = json.loads(await page.evaluate("localStorage.getItem('snow-friends:settings')"))
        check(saved["childName"] == "Mira" and saved["pinnedLevel"]["spell"] == 3 and saved["parentLang"] == "en", f"settings are saved under the snow-friends: prefix ({saved['childName']}, L{saved['pinnedLevel']['spell']})")
        await d.get_by_role('group', name='Graphics').get_by_role('radio', name='Simple').check(); await page.wait_for_timeout(600)
        check(await page.evaluate("document.querySelector('[data-gfx]').dataset.gfx") == 'simple' and await page.locator('canvas').count() == 0, "Graphics = Simple removes the 3D canvas")
        await d.get_by_role('group', name='Graphics').get_by_role('radio', name='3D').check(); await page.wait_for_timeout(3500)
        check(await page.evaluate("document.querySelector('[data-gfx]').dataset.gfx") == '3d', "Graphics = 3D brings it back")
        # Escape closes
        await page.keyboard.press('Escape'); await page.wait_for_timeout(300)
        check(await page.evaluate("!document.querySelector('dialog').open"), "Escape closes the parent area")
        # pinned level 3: spelling words are 5-6 letters (or the child's name when it fits level 3)
        await page.click('[data-fx-id="portal-spell"]'); await page.wait_for_timeout(1800)
        word = (await page.locator('[data-fx-id=picture]').get_attribute('aria-label')).split(': ')[1]
        check(len(word) >= 5, f"pinned level 3 gives a 5+ letter word ('{word}')")
        await b.close()

        # ---------- offline + reset on a fresh context
        b = await p.chromium.launch(args=ARGS)
        ctx = await b.new_context(viewport={"width": 1024, "height": 768}, has_touch=True)
        page = await ctx.new_page()
        page.on("pageerror", lambda e: logs.append(f"[pageerror] {e}"))
        await page.goto(URL + "?gfx=3d", wait_until="networkidle"); await page.wait_for_timeout(2500)
        await page.evaluate("navigator.serviceWorker.ready")
        await page.reload(wait_until="networkidle"); await page.wait_for_timeout(1000)   # now controlled by the SW
        await ctx.set_offline(True)
        await page.reload(wait_until="load"); await page.wait_for_timeout(3500)
        check(await page.locator('[data-fx-id="portal-spell"]').count() == 1, "offline: the app still loads after a reload")
        check(await page.evaluate("document.querySelector('[data-gfx]').dataset.gfx") == '3d', "offline: 3D mode loads from the cache too")
        await page.click('[data-fx-id="portal-memory"]'); await page.wait_for_timeout(1500)
        check(await page.locator('[data-fx-id^=card-]').count() == 6, "offline: a game opens and the emoji pictures are there")
        fonts = await page.evaluate("Promise.all(['700 20px Andika','500 20px Rubik'].map(f => document.fonts.load(f))).then(r => r.map(x => x.length))")
        check(all(n > 0 for n in fonts), f"offline: Andika and Rubik are loaded ({fonts})")
        # a first-time hard reset flow
        await ctx.set_offline(False)
        print("\n".join(logs[:10]) or "no console output")
        check(not [l for l in logs if "error" in l.lower()], "no console errors")
        await b.close()
    print("FAILED:", FAILS if FAILS else "none")
asyncio.run(main())
