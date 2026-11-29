# python3 -I play.py <w> <h> <gfx>   -> plays one round of each game, asserts the important behaviour
import sys, asyncio, json, os
from playwright.async_api import async_playwright
ARGS = ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--enable-webgl"]
URL = "http://127.0.0.1:4173/snow-friends/"
SHOTS = os.environ.get("SHOTS", "shots"); os.makedirs(SHOTS, exist_ok=True)
FAILS = []

def check(ok, msg):
    print(("PASS " if ok else "FAIL ") + msg)
    if not ok: FAILS.append(msg)

async def box(page, sel):
    b = await page.locator(sel).first.bounding_box()
    return b, (b["x"] + b["width"] / 2, b["y"] + b["height"] / 2)

async def stars(page):
    return int(await page.locator('[role=status]').inner_text())

async def drag(page, sel, to, steps=12):
    b, (cx, cy) = await box(page, sel)
    await page.mouse.move(cx, cy); await page.mouse.down()
    await page.mouse.move(cx + 30, cy + 30, steps=3)
    await page.mouse.move(to[0], to[1], steps=steps)
    return (cx, cy)


def odd_groups():
    """picture name -> group, read from the same data file the app uses (src/data/oddSets.js)."""
    import pathlib, re
    src = (pathlib.Path(__file__).resolve().parents[2] / "src" / "data" / "oddSets.js").read_text()
    start = src.index("export const CATEGORIES")
    block = src[start:src.index("};", start)]
    return {name: m.group(1) for m in re.finditer(r"(\w+): \[([^\]]*)\]", block) for name in re.findall(r"'([^']+)'", m.group(2))}

async def main(w, h, gfx, tag):
    async with async_playwright() as p:
        b = await p.chromium.launch(args=ARGS)
        ctx = await b.new_context(viewport={"width": int(w), "height": int(h)}, device_scale_factor=1, has_touch=True)
        page = await ctx.new_page()
        logs = []
        page.on("console", lambda m: logs.append(f"[{m.type}] {m.text}") if "GPU stall" not in m.text else None)
        page.on("pageerror", lambda e: logs.append(f"[pageerror] {e}"))
        await page.goto(URL + f"?gfx={gfx}", wait_until="networkidle"); await page.wait_for_timeout(3500)
        check(await page.evaluate("document.querySelector('[data-gfx]').dataset.gfx") == ('3d' if gfx == '3d' else 'simple'), f"gfx mode is {gfx}")

        # ---------- SPELL
        await page.click('[data-fx-id="portal-spell"]'); await page.wait_for_timeout(1800)
        word = (await page.locator('[data-fx-id=picture]').get_attribute('aria-label')).split(': ')[1]
        n = len(word); print("word:", word)
        tiles = await page.evaluate("[...document.querySelectorAll('[data-fx-id^=tile-]')].map(e => [e.dataset.fxId, e.getAttribute('aria-label').slice(-1)])")
        check(len(tiles) == n, f"{n} tiles for '{word}'")
        # a wrong tap: the first free slot wants word[0]; tap a tile with a different letter (if any)
        wrong = next((t for t in tiles if t[1].lower() != word[0].lower()), None)
        if wrong:
            await page.click(f'[data-fx-id="{wrong[0]}"]'); await page.wait_for_timeout(900)
            check(await page.locator(f'[data-fx-id="{wrong[0]}"]').get_attribute('data-placed') is None, "wrong tap does not place the tile")
        # a rejected drop: drag a tile to the empty tray corner and release
        t0 = tiles[0]; b0, c0 = await box(page, f'[data-fx-id="{t0[0]}"]')
        await drag(page, f'[data-fx-id="{t0[0]}"]', (c0[0], 40)); 
        mid = await page.locator(f'[data-fx-id="{t0[0]}"]').get_attribute('data-dragging')
        check(mid == 'true', "tile is marked dragging mid-drag")
        await page.screenshot(path=f"{SHOTS}/{tag}-spell-drag.png")
        await page.mouse.up(); await page.wait_for_timeout(700)
        b1, c1 = await box(page, f'[data-fx-id="{t0[0]}"]')
        check(abs(c1[0] - c0[0]) < 3 and abs(c1[1] - c0[1]) < 3, "rejected drop slides back to the tray")
        # place everything by dragging each tile onto its slot (one by one, in word order)
        used = set()
        for i, ch in enumerate(word):
            tid = next(t[0] for t in tiles if t[1].lower() == ch.lower() and t[0] not in used); used.add(tid)
            _, sc = await box(page, f'[data-fx-id="slot-{i}"]')
            await drag(page, f'[data-fx-id="{tid}"]', sc); await page.mouse.up(); await page.wait_for_timeout(500)
            check(await page.locator(f'[data-fx-id="{tid}"]').get_attribute('data-placed') is not None, f"tile {ch.upper()} placed in slot {i}")
        await page.wait_for_timeout(900)
        check(await page.get_by_role('button', name='Next').count() == 1, "Next button appears after the word is complete")
        await page.screenshot(path=f"{SHOTS}/{tag}-spell-win.png")
        check(await stars(page) == 1, "one star earned")
        await page.get_by_role('button', name='Next').click(); await page.wait_for_timeout(1200)
        check(await page.get_by_role('button', name='Next').count() == 0, "Next starts a fresh round")
        await page.get_by_role('button', name='Home').click(); await page.wait_for_timeout(900)
        check(await page.locator('[data-fx-id="portal-memory"]').count() == 1, "Home button returns to the home screen")

        # ---------- MATCH
        await page.click('[data-fx-id="portal-memory"]'); await page.wait_for_timeout(1800)
        cards = await page.evaluate("[...document.querySelectorAll('[data-fx-id^=card-]')].map(e => e.dataset.fxId)")
        check(len(cards) == 6, "level 1 has 6 cards (3 pairs)")
        matched = set(); shot = False
        for a in cards:
            if a in matched: continue
            await page.click(f'[data-fx-id="{a}"]'); await page.wait_for_timeout(500)
            name_a = await page.locator(f'[data-fx-id="{a}"]').get_attribute('aria-label')
            for c in cards:
                if c == a or c in matched: continue
                await page.click(f'[data-fx-id="{c}"]'); await page.wait_for_timeout(500)
                name_c = await page.locator(f'[data-fx-id="{c}"]').get_attribute('aria-label')
                if name_c == name_a:
                    matched |= {a, c}; 
                    if not shot: await page.screenshot(path=f"{SHOTS}/{tag}-memory-match.png"); shot = True
                    await page.wait_for_timeout(400); break
                await page.wait_for_timeout(1500)   # wrong pair flips back
                check(await page.locator(f'[data-fx-id="{c}"]').get_attribute('aria-pressed') == 'false', "a wrong pair flips back")
                await page.click(f'[data-fx-id="{a}"]'); await page.wait_for_timeout(500)
        await page.wait_for_timeout(1000)
        check(len(matched) == 6, "all 3 pairs matched")
        check(await page.get_by_role('button', name='Next').count() == 1, "Match: Next appears after the last pair")
        check(await stars(page) == 2, "two stars after Spell + Match")
        await page.screenshot(path=f"{SHOTS}/{tag}-memory-win.png")
        await page.get_by_role('button', name='Home').click(); await page.wait_for_timeout(900)

        # ---------- ODD ONE
        await page.click('[data-fx-id="portal-odd"]'); await page.wait_for_timeout(1800)
        # Rounds are "three different things from one group + one outsider": the odd card is the one whose group differs.
        labels = await page.evaluate("[...document.querySelectorAll('[data-fx-id^=odd-]')].map(e => e.getAttribute('aria-label'))")
        grp = odd_groups()
        gs = [grp[l] for l in labels]
        odd = next(i for i, g in enumerate(gs) if gs.count(g) == 1)
        wrongi = next(i for i in range(4) if i != odd)
        await page.click(f'[data-fx-id="odd-{wrongi}"]'); await page.wait_for_timeout(500)
        check(await page.locator(f'[data-fx-id="odd-{wrongi}"]').get_attribute('data-dim') is not None, "a wrong card dims")
        await page.click(f'[data-fx-id="odd-{odd}"]'); await page.wait_for_timeout(1000)
        check(await page.get_by_role('button', name='Next').count() == 1, "Odd one: Next appears after the right card")
        check(await stars(page) == 3, "three stars after all three games")
        await page.screenshot(path=f"{SHOTS}/{tag}-odd-win.png")

        await page.get_by_role('button', name='Home').click(); await page.wait_for_timeout(900)

        # ---------- COUNT: the number buttons are 1..10, the picture says how many ("4 apple")
        await page.click('[data-fx-id="portal-count"]'); await page.wait_for_timeout(1800)
        total = int((await page.locator('[data-fx-id=count-things]').get_attribute('aria-label')).split(' ')[0])
        nums = await page.evaluate("[...document.querySelectorAll('[data-fx-id^=count-][aria-label]')].filter(e => e.tagName === 'BUTTON').map(e => e.getAttribute('aria-label'))")
        check(len(nums) == 3 and str(total) in nums, f"Count: three answers include {total}")
        pics = await page.locator('[data-fx-id=count-things] img').count()
        check(pics == total, f"Count: {total} pictures are drawn")
        wrong_n = next(i for i, v in enumerate(nums) if v != str(total))
        await page.click(f'[data-fx-id="count-{wrong_n}"]'); await page.wait_for_timeout(500)
        check(await page.locator(f'[data-fx-id="count-{wrong_n}"]').get_attribute('data-dim') is not None, "Count: a wrong number dims")
        await page.click(f'[data-fx-id="count-{nums.index(str(total))}"]'); await page.wait_for_timeout(1000)
        check(await page.get_by_role('button', name='Next').count() == 1, "Count: Next appears after the right number")
        check(await stars(page) == 4, "four stars after four games")
        await page.screenshot(path=f"{SHOTS}/{tag}-count-win.png")
        await page.get_by_role('button', name='Home').click(); await page.wait_for_timeout(900)

        # ---------- MORE: tap the group with more
        await page.click('[data-fx-id="portal-more"]'); await page.wait_for_timeout(1800)
        counts = await page.evaluate("[0, 1].map(i => document.querySelectorAll(`[data-fx-id=more-${i}] img`).length)")
        check(counts[0] != counts[1], f"More: two different sizes {counts}")
        more_i = counts.index(max(counts)); less_i = 1 - more_i
        await page.click(f'[data-fx-id="more-{less_i}"]'); await page.wait_for_timeout(500)
        check(await page.locator(f'[data-fx-id="more-{less_i}"]').get_attribute('data-dim') is not None, "More: the smaller group dims")
        await page.click(f'[data-fx-id="more-{more_i}"]'); await page.wait_for_timeout(1000)
        check(await page.get_by_role('button', name='Next').count() == 1, "More: Next appears after the bigger group")
        check(await stars(page) == 5, "five stars after five games")
        await page.screenshot(path=f"{SHOTS}/{tag}-more-win.png")

        print("\n".join(logs[:20]) or "no console output")
        check(not [l for l in logs if "error" in l.lower() or "pageerror" in l or "Content Security" in l], "no console errors or CSP violations")
        await b.close()
    print("FAILED:", FAILS if FAILS else "none")

asyncio.run(main(*sys.argv[1:4], "-".join(sys.argv[1:4])))
