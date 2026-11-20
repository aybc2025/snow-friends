# python3 -I check_install.py http://127.0.0.1:4173/snow-friends/
import sys, json, asyncio
from playwright.async_api import async_playwright

async def main(url):
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
        ctx = await b.new_context(); page = await ctx.new_page()
        await page.goto(url, wait_until="networkidle"); await page.wait_for_timeout(2500)
        cdp = await ctx.new_cdp_session(page); await cdp.send("Page.enable")
        err = await cdp.send("Page.getInstallabilityErrors")
        man = await cdp.send("Page.getAppManifest")
        print("manifest errors:", [e["message"] for e in man.get("errors", [])])
        print("installability errors:", json.dumps(err["installabilityErrors"]))
        print("manifest url:", man["url"])
        print("manifest:", man["data"])
        print("sw:", await page.evaluate("navigator.serviceWorker.ready.then(r => r.active && r.active.state + ' scope=' + r.scope)"))
        print("caches:", await page.evaluate("caches.keys()"))
        await b.close()

asyncio.run(main(sys.argv[1]))
