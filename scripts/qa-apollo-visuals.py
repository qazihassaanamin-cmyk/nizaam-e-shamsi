"""Built desktop Apollo transit and orbit rendering/animation checks."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM"),headless=True,args=["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--no-proxy-server"])
    page=b.new_page(viewport={"width":1280,"height":900},device_scale_factor=1)
    page.set_default_timeout(60000)
    page.add_init_script("localStorage.setItem('nizaam-quality-preference','low')")
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(os.environ.get("QA_URL","http://127.0.0.1:4188"))
    page.locator(".apollo-entry").click()
    picker=page.locator(".moon-history-picker select")
    # Desktop stages are available through the timeline or next action.
    page.get_by_role("button",name="Next",exact=False).last.click()
    expect(page.locator(".apollo-progress")).to_contain_text("Stage 2 of 8")
    animate=page.get_by_role('button',name='Animate stage',exact=True)
    expect(animate).to_be_enabled()
    page.wait_for_function("performance.getEntriesByType('resource').some(r=>r.name.endsWith('1k_earth_daymap.jpg'))")
    page.wait_for_timeout(1500)
    Path(".qa").mkdir(exist_ok=True)
    page.screenshot(path=".qa/apollo-transit-desktop.png")
    animate.click()
    expect(page.get_by_role('button',name='Replay animation')).to_be_visible()
    page.get_by_role("button",name="Next",exact=False).last.click()
    expect(page.locator(".apollo-progress")).to_contain_text("Stage 3 of 8")
    expect(animate).to_be_enabled()
    page.wait_for_timeout(1500)
    page.screenshot(path=".qa/apollo-orbit-desktop.png")
    animate.click()
    expect(page.get_by_role("button",name="Replay animation")).to_be_visible()
    assert not errors,errors
    print("PASS desktop transit and orbital stage frames; Earth texture loaded; motion enabled; no uncaught errors",flush=True)
    b.close()
