"""Compare built baseline and candidate under the same local CDP throttle.
Browser/software-rendering lab measurement only, not physical-device performance.
BASELINE_URL and CANDIDATE_URL must serve built assets.
"""
import os, time, json
from playwright.sync_api import sync_playwright, expect
ARGS=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-proxy-server']
def measure(browser,url,candidate):
  ctx=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True,is_mobile=True,reduced_motion='reduce')
  page=ctx.new_page();page.set_default_timeout(90000)
  page.add_init_script("localStorage.setItem('nizaam-quality-preference','low')")
  cdp=ctx.new_cdp_session(page)
  cdp.send('Network.enable')
  cdp.send('Network.setCacheDisabled',{'cacheDisabled':True})
  cdp.send('Network.emulateNetworkConditions',{'offline':False,'latency':100,'downloadThroughput':200000,'uploadThroughput':100000})
  cdp.send('Emulation.setCPUThrottlingRate',{'rate':2})
  start=time.monotonic()
  page.goto(url,wait_until='domcontentloaded')
  page.get_by_role('button',name='Enable Hand Controls').wait_for()
  controls=round((time.monotonic()-start)*1000)
  expect(page.get_by_role('button',name='Zoom in',exact=True)).to_be_enabled(timeout=90000)
  canvas=round((time.monotonic()-start)*1000)
  page.wait_for_timeout(2000)
  assets=page.evaluate("""() => performance.getEntriesByType('resource').filter(e=>e.name.includes('/assets/')).map(e=>[e.name,e.transferSize])""")
  transfer=sum(t for _,t in assets)
  page.locator('.apollo-entry').click() if candidate else page.get_by_role('button',name='Moon story').click()
  page.locator('.moon-story-mode').wait_for()
  # Direct stage jump from each UI, cold landing model, wait for its complete transfer.
  start=time.monotonic()
  if candidate: page.locator('.moon-history-picker select').select_option('apollo-11-landing')
  else: page.locator('.moon-story-timeline').get_by_role('button',name='Eagle lands in the Sea of Tranquility',exact=False).click()
  page.wait_for_function("""performance.getEntriesByType('resource').some(e=>e.name.includes('/apollo-lunar-module.glb')&&e.responseEnd>0)""", timeout=90000)
  landing=round((time.monotonic()-start)*1000)
  # GLB network completion is not guaranteed first rendered frame; report that distinction.
  result={'url':url,'controls_ms':controls,'canvas_ready_ms':canvas,'startup_asset_transfer_bytes':transfer,'startup_asset_count':len(assets),'landing_model_transfer_complete_ms':landing}
  print(json.dumps(result),flush=True)
  ctx.close()
  return result
with sync_playwright() as p:
 opts=dict(headless=True,args=ARGS)
 if os.environ.get('CHROMIUM'):opts['executable_path']=os.environ['CHROMIUM']
 b=p.chromium.launch(**opts)
 measure(b,os.environ.get('BASELINE_URL','http://127.0.0.1:4181'),False)
 measure(b,os.environ.get('CANDIDATE_URL','http://127.0.0.1:4182'),True)
 b.close()
