"""Mobile free-orbit selection and deferred texture integration check."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM"), headless=True,
        args=["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist","--no-proxy-server"])
    page = browser.new_page(viewport={"width":390,"height":844}, has_touch=True, is_mobile=True, device_scale_factor=1)
    page.set_default_timeout(60000)
    page.add_init_script("localStorage.setItem('nizaam-quality-preference','low')")
    page.emulate_media(reduced_motion="reduce")
    errors, loaded = [], []
    page.on("pageerror", lambda e:errors.append(str(e)))
    page.on("response", lambda r: loaded.append(r.url) if r.ok else None)
    page.goto(os.environ.get("QA_URL","http://127.0.0.1:4188"))
    expect(page.get_by_role("button",name="Zoom in",exact=True)).to_be_enabled()
    expect(page.locator(".viewport-status")).to_contain_text("Solar System")
    expect(page.get_by_role("button",name="Whole Solar System",exact=True).last).to_have_attribute("aria-pressed","true")
    assert page.locator(".planet-option.is-selected").count() == 0
    expect(page.locator(".sheet-toggle")).to_contain_text("Solar System")
    for file in ("512_mercury.jpg","512_venus_atmosphere.jpg","512_mars.jpg","512_jupiter.jpg","512_saturn.jpg","512_saturn_ring_alpha.png","512_uranus.jpg","512_neptune.jpg"):
        page.wait_for_function("(file)=>performance.getEntriesByType('resource').some(r=>r.name.endsWith(file))",arg=file,timeout=60000)
        assert any(url.endswith(file) for url in loaded), file
    page.get_by_role("button",name="Zoom in",exact=True).click()
    expect(page.locator(".viewport-status")).to_contain_text("Solar System")
    page.get_by_role("button", name="Whole Solar System", exact=True).last.click()
    expect(page.locator(".viewport-status")).to_contain_text("Solar System")
    expect(page.get_by_role("button",name="Explore Neptune",exact=True)).to_be_visible()
    page.wait_for_timeout(2500)
    Path(".qa").mkdir(exist_ok=True)
    page.screenshot(path=".qa/free-roam-mobile.png")
    page.get_by_role("button",name="Explore Neptune",exact=True).click()
    expect(page.locator(".viewport-status")).to_contain_text("Neptune")
    page.wait_for_timeout(1500)
    page.screenshot(path=".qa/free-roam-neptune.png")
    page.get_by_role("button", name="Whole Solar System", exact=True).last.click()
    expect(page.get_by_role("button",name="Explore Saturn",exact=True)).to_be_visible()
    page.get_by_role("button",name="Explore Saturn",exact=True).click()
    expect(page.locator(".viewport-status")).to_contain_text("Saturn")
    page.set_viewport_size({"width":1280,"height":900})
    page.reload()
    expect(page.locator(".viewport-status")).to_contain_text("Solar System")
    expect(page.get_by_role("button",name="Zoom in",exact=True)).to_be_enabled()
    expect(page.get_by_role("button",name="Explore Saturn",exact=True)).to_be_visible()
    expect(page.get_by_role("complementary",name="Solar System overview")).to_be_visible()
    page.screenshot(path=".qa/free-roam-start-desktop.png")
    assert not errors,errors
    print("PASS default full-system view, no selected planet, all lightweight maps and Saturn rings; mobile zoom and direct planet selection, overview reset; no uncaught page errors",flush=True)
    browser.close()
