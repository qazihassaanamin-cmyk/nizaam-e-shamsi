"""Built small-screen Apollo navigation, animation and camera-control checks."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM"), headless=True,
        args=["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--no-proxy-server"])
    page = browser.new_page(viewport={"width":320,"height":700}, has_touch=True, is_mobile=True, device_scale_factor=1)
    page.set_default_timeout(90000)
    page.add_init_script("localStorage.setItem('nizaam-quality-preference','low')")
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(os.environ.get("QA_URL","http://127.0.0.1:4189"))
    page.locator(".apollo-entry").click()
    expect(page.get_by_role("button",name="Reset view",exact=True)).to_be_enabled()
    assert page.locator(".moon-story-exit").evaluate("(el)=>el.scrollWidth<=el.clientWidth+1")
    main = page.locator(".moon-story-main")
    main.evaluate("(el)=>el.scrollTop=el.scrollHeight")
    assert main.evaluate("(el)=>el.scrollTop") > 0
    page.get_by_role("button",name="Next story event").click()
    expect(page.locator(".apollo-progress")).to_contain_text("Stage 2 of 8")
    page.wait_for_function("document.querySelector('.moon-story-main').scrollTop < 2")
    page.get_by_role("button",name="Reset view",exact=True).click()
    animate = page.get_by_role("button",name="Animate stage",exact=True)
    expect(animate).to_be_enabled()
    animate.click()
    expect(page.locator(".mission-motion-controls [role=status]")).to_contain_text("Playing compressed illustration")
    expect(page.locator(".mission-motion-controls [role=status]")).to_contain_text("Illustration complete",timeout=90000)
    page.get_by_role("button",name="Replay animation").click()
    expect(page.locator(".mission-motion-controls [role=status]")).to_contain_text("Playing compressed illustration")
    page.get_by_role("button",name="Next story event").click()
    expect(page.locator(".apollo-progress")).to_contain_text("Stage 3 of 8")
    expect(animate).to_be_enabled()
    assert page.locator(".moon-story-playback").evaluate("(el)=>el.scrollWidth<=el.clientWidth+1")
    page.emulate_media(reduced_motion="reduce")
    expect(animate).to_be_disabled()
    Path(".qa").mkdir(exist_ok=True)
    page.screenshot(path=".qa/final-polish-320px.png")
    page.keyboard.press("Escape")
    expect(page.locator(".apollo-entry")).to_be_focused()
    assert not errors,errors
    print("PASS 320px stage scroll reset, view reset, animation completion and replay, stage change, reduced motion, toolbar width and Exit focus",flush=True)
    browser.close()
