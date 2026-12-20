"""Deliberately delayed / missing assets and WebGL denial against the built preview."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

URL=os.environ.get("QA_URL","http://127.0.0.1:4173")
ARGS=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-proxy-server']
OUT=Path(os.environ.get("QA_OUT",".qa"));OUT.mkdir(exist_ok=True)

with sync_playwright() as p:
 opts=dict(headless=True,args=ARGS)
 if os.environ.get("CHROMIUM"):opts["executable_path"]=os.environ["CHROMIUM"]
 b=p.chromium.launch(**opts)
 page=b.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,reduced_motion="reduce")
 page.set_default_timeout(45000)
 page.add_init_script("localStorage.setItem('nizaam-quality-preference','low')")
 page.route("**/512_mars.jpg",lambda route:route.abort())
 page.route("**/apollo-lunar-module.glb",lambda route:route.abort())
 page.goto(URL)
 page.locator('.planet-list').get_by_role("button",name="Mars",exact=True).click()
 expect(page.locator('.viewport-status')).to_contain_text('Mars')
 expect(page.get_by_text('Mars · surface map unavailable',exact=True)).to_be_visible()
 page.get_by_role("button",name="Zoom in",exact=True).click()
 page.locator('.apollo-entry').click()
 page.locator('.moon-history-picker select').select_option('apollo-11-landing')
 expect(page.get_by_text("Schematic lunar module",exact=True)).to_be_visible()
 page.screenshot(path=str(OUT/"candidate-missing-model.png"),timeout=60000)
 page.get_by_role('button',name='Next story event').click()
 expect(page.locator('.apollo-progress')).to_contain_text('Stage 6 of 8')
 page.locator('.archive-inset summary').click()
 page.get_by_role('button',name='Enlarge NASA photo AS11-40-5903').click()
 expect(page.locator('.archive-photo-dialog')).to_be_visible()
 page.keyboard.press('Escape')
 page.locator('.moon-story-exit').click()
 expect(page.locator('.viewport-status')).to_contain_text('Mars')
 print('PASS missing Mars texture and Eagle GLB: labeled fallbacks; zoom, Next, archive and Exit still work',flush=True)
 page.close()

 page=b.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=True,reduced_motion="reduce")
 page.set_default_timeout(45000)
 page.add_init_script("localStorage.setItem('nizaam-quality-preference','low')")
 # Hold the model response without blocking the UI thread, then cancel it on exit.
 requests=[]
 page.route("**/apollo-lunar-module.glb",lambda route:requests.append(route))
 page.goto(URL)
 page.locator('.apollo-entry').click()
 page.locator('.moon-history-picker select').select_option('apollo-11-landing')
 expect(page.get_by_text('Schematic lunar module',exact=True)).to_be_visible()
 page.get_by_role('button',name='Next story event').click()
 expect(page.locator('.apollo-progress')).to_contain_text('Stage 6 of 8')
 page.locator('.moon-story-exit').click()
 expect(page.locator('.apollo-entry')).to_be_visible()
 for route in requests:
  try: route.abort()
  except Exception: pass
 page.close()
 print('PASS slow/pending Eagle request: Next and Exit do not wait for the model',flush=True)

 page=b.new_page(viewport={"width":390,"height":844},has_touch=True,is_mobile=True)
 page.add_init_script("""const original=HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')?null:original.call(this,type,...args)};""")
 page.goto(URL)
 expect(page.locator('.static-scene-fallback')).to_be_visible()
 page.locator('.planet-list').get_by_role('button',name='Mars',exact=True).click()
 expect(page.locator('.viewport-status')).to_contain_text('Mars')
 page.locator('.apollo-entry').click()
 expect(page.locator('.moon-story-webgl-fallback')).to_be_visible()
 page.locator('.moon-history-picker select').select_option('apollo-11-landing')
 page.locator('.archive-inset summary').click()
 page.get_by_role('button',name='Enlarge NASA photo AS11-40-5875').click()
 expect(page.locator('.archive-photo-dialog')).to_be_visible()
 page.get_by_role('button',name='Close photo ×').click()
 page.locator('.moon-story-exit').click()
 expect(page.locator('.static-scene-fallback')).to_be_visible()
 print('PASS WebGL denied: select Mars, Apollo historical captions and archive, Exit',flush=True)
 b.close()
