"""Optional built-app browser regressions; requires Python Playwright + Chromium.
Run with the Vite preview and curated ask server running, e.g.:
CHROMIUM=/path/to/chromium QA_URL=http://127.0.0.1:4173 python scripts/qa-browser.py
Synthetic permission events and canvas streams are not physical-device tests.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE=os.environ.get("QA_URL","http://127.0.0.1:4173")
OUT=Path(os.environ.get("QA_OUT",".qa"))
OUT.mkdir(exist_ok=True)
INIT="""
localStorage.setItem('nizaam-quality-preference','low');
window.cameraMode='denied';window.cameraRequests=[];window.cameraStreams=[];window.cameraPlays=[];
const originalPlay=HTMLVideoElement.prototype.play;
HTMLVideoElement.prototype.play=function(){
  if(this.classList.contains('hand-tracking-video')) return new Promise(resolve=>window.cameraPlays.push(resolve));
  return originalPlay.call(this);
};
Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:()=>{
  if(window.cameraMode==='denied') return Promise.reject(new DOMException('Denied for QA','NotAllowedError'));
  return new Promise((resolve,reject)=>window.cameraRequests.push({resolve,reject}));
}});
window.resolveCamera=i=>{
  const canvas=document.createElement('canvas');canvas.width=320;canvas.height=240;
  const stream=canvas.captureStream(15);
  window.cameraStreams.push({canvas,stream});window.cameraRequests[i].resolve(stream);
};
window.recognitions=[];
class QARecognition { constructor(){window.recognitions.push(this)} start(){} abort(){this.aborted=true} stop(){} }
window.SpeechRecognition=QARecognition;
"""
ARGS=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-proxy-server']
def launch(p):
    opts={"headless":True,"args":ARGS}
    if os.environ.get("CHROMIUM"): opts["executable_path"]=os.environ["CHROMIUM"]
    return p.chromium.launch(**opts)
def button(page,name): return page.get_by_role('button',name=name,exact=True)
def output(*args): print(*args,flush=True)
def visible(page,selector): expect(page.locator(selector)).to_be_visible(timeout=30000)
def shot(page,name): page.screenshot(path=str(OUT/name),timeout=60000)
def start(page):
    page.goto(BASE,wait_until='domcontentloaded')
    button(page,'Enable Hand Controls').wait_for()
def planet(page,name):
    page.locator('.planet-list').get_by_role('button',name=name,exact=name!="Moon").click()
    expect(page.locator('.viewport-status')).to_contain_text(name)
with sync_playwright() as p:
 b=launch(p)
 page=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True,is_mobile=True,reduced_motion='reduce')
 page.set_default_timeout(25000)
 errors=[]; failed=[]; requests=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('request',lambda r:requests.append(r.url))
 page.on('response',lambda r:failed.append((r.url,r.status)) if r.status>=400 and '/assets/' in r.url else None)
 page.add_init_script(INIT)
 start(page)
 expect(button(page,'Zoom in')).to_be_enabled(timeout=45000)
 page.wait_for_timeout(1500)
 shot(page,'candidate-390x844.png')
 assert not any('vision_bundle' in r or '/archive/' in r or '.glb' in r for r in requests),requests
 output('PASS startup: WebGL scene and controls; no optional tracker/model/archive downloads')
 for w,h in [(320,730),(430,932),(844,390),(1440,900)]:
  page.set_viewport_size({'width':w,'height':h})
  page.wait_for_timeout(200)
  for selector in ['.hand-controls-toggle','.apollo-entry']:
   box=page.locator(selector).bounding_box()
   assert box and box['x']>=0 and box['y']>=0 and box['x']+box['width']<=w+1 and box['y']+box['height']<=h+1,(w,h,selector,box)
  assert page.evaluate('document.documentElement.scrollWidth')==w
  shot(page,f'candidate-{w}x{h}.png')
 page.set_viewport_size({'width':390,'height':844})
 output('PASS first-screen action visibility, five viewport widths')
 # Denial does not prevent clicking Mars or zooming.
 button(page,'Enable Hand Controls').click()
 expect(page.get_by_role('alert')).to_contain_text('Camera access was denied')
 planet(page,'Mars')
 button(page,'Zoom in').click()
 button(page,'Dismiss camera message').click()
 output('PASS camera rejection → Mars → zoom')
 # Pending permission canceled, then old stream resolves after a new request.
 page.evaluate("window.cameraMode='pending'")
 button(page,'Enable Hand Controls').click()
 button(page,'Cancel').click()
 button(page,'Enable Hand Controls').click()
 page.evaluate('window.resolveCamera(0)')
 page.wait_for_timeout(250)
 assert page.evaluate("window.cameraStreams[0].stream.getVideoTracks()[0].readyState")=='ended'
 expect(button(page,'Cancel')).to_be_visible()
 page.evaluate('window.resolveCamera(1)')
 expect(page.locator('.hand-camera-indicator-inline')).to_contain_text('Camera on')
 button(page,'Cancel').click() # pending video.play
 button(page,'Enable Hand Controls').click()
 page.evaluate('window.resolveCamera(2)')
 expect(page.locator('.hand-camera-indicator-inline')).to_contain_text('Camera on')
 page.evaluate('window.cameraPlays[0]()') # A's old video.play completes after B owns preview
 page.wait_for_timeout(250)
 assert page.evaluate("window.cameraStreams[2].stream.getVideoTracks()[0].readyState")=='live'
 assert page.evaluate("document.querySelector('.hand-tracking-video').srcObject === window.cameraStreams[2].stream")
 button(page,'Cancel').click()
 assert page.evaluate("window.cameraStreams[2].stream.getVideoTracks()[0].readyState")=='ended'
 page.evaluate('window.cameraPlays[1]()')
 page.wait_for_timeout(150)
 output('PASS camera pending cancel, late grant, old video.play completion while new stream active')
 # Voice mock: denial, next successful command; select all bodies.
 button(page,'Start voice commands').click()
 page.evaluate("window.recognitions.at(-1).onerror({error:'not-allowed'})")
 expect(page.locator('.voice-command-status')).to_contain_text('Microphone permission was denied')
 button(page,'Start voice commands').click()
 page.evaluate("window.recognitions.at(-1).onresult({results:[[{transcript:'show Mars'}]]});window.recognitions.at(-1).onend()")
 expect(page.locator('.viewport-status')).to_contain_text('Mars')
 for name in ['Sun','Earth','Moon','Mars','Saturn','Neptune']:
  planet(page,name)
  page.wait_for_timeout(300)
  if name in ['Saturn','Mars']: shot(page,f'candidate-{name.lower()}.png')
 button(page,'Whole Solar System').click()
 expect(page.locator('.viewport-status')).to_contain_text('Solar System')
 output('PASS mocked voice permission and Mars command, body navigation and overview')
 # Learning and ask without key.
 button(page,'Open learning studio').click()
 visible(page,'.education-panel')
 page.get_by_role('navigation',name='Learning topics').get_by_role('button',name='Quiz').click()
 visible(page,'.education-content')
 page.locator('.education-close').click()
 button(page,'More').click()
 button(page,'Ask the Universe').click()
 visible(page,'.ask-panel') if page.locator('.ask-panel').count() else visible(page,'.ask-close')
 page.get_by_placeholder('What are you curious about?').fill('Why is Mars red?')
 page.locator('.ask-send').click()
 page.wait_for_timeout(1000)
 shot(page,'candidate-ask.png')
 button(page,'Close Ask the Universe').click()
 output('PASS Learn/Quiz and Ask interface; see test:ask for curated API assertions')
 # Museum → Apollo → museum → Explore, then full Apollo walkthrough.
 button(page,'More').click()
 button(page,'Spacecraft museum').click()
 visible(page,'.mission-hangar')
 assert not page.get_by_text('NIZAAM Explorer',exact=True).count()
 page.wait_for_timeout(1300)
 shot(page,'candidate-saturn-v-museum.png')
 button(page,'Start Apollo 11 story').click()
 visible(page,'.moon-story-mode')
 button(page,'Back to museum').click()
 visible(page,'.mission-hangar')
 page.locator('.hangar-close').click()
 page.locator('.apollo-entry').click()
 expect(page.locator('.apollo-progress')).to_contain_text('Stage 1 of 8')
 stages=['apollo-11-launch','lunar-journey','apollo-11-orbit','eagle-descent','apollo-11-landing','surface-work','ascent-rendezvous','splashdown']
 for i,stage in enumerate(stages):
  expect(page.locator('.moon-history-picker select')).to_have_value(stage)
  page.wait_for_timeout(700)
  if i==0: shot(page,'candidate-launch.png')
  if stage=='apollo-11-landing':
   page.wait_for_timeout(1700)
   shot(page,'candidate-apollo-landing.png')
   page.locator('.archive-inset summary').click()
   page.get_by_role('button',name='Enlarge NASA photo AS11-40-5875').click()
   expect(page.get_by_role('dialog',name='NASA archive photo AS11-40-5875')).to_be_visible()
   page.wait_for_function("document.querySelector('.archive-photo-dialog img')?.complete && document.querySelector('.archive-photo-dialog img')?.naturalWidth > 0")
   page.locator('.archive-photo-dialog img').evaluate("(img) => img.decode()")
   page.wait_for_timeout(500)
   shot(page,'candidate-archive-photo.png')
   page.keyboard.press('Escape')
   expect(page.locator('.archive-photo-dialog')).to_have_count(0)
   expect(page.locator('.moon-history-picker select')).to_have_value(stage)
  if i<len(stages)-1: button(page,'Next story event').click()
 button(page,'Finish story and return to Explore').click()
 expect(page.locator('.moon-story-mode')).to_have_count(0)
 page.locator('.apollo-entry').wait_for()
 output('PASS complete eight-stage Apollo timeline, NASA photo enlargement + Escape, museum Back and Explore exit')
 assert not errors,errors
 assert not failed,failed
 output('PASS no uncaught page errors or failed asset HTTP responses')
 page.close()
 # Deliberate WebGL denial: text + photos and selector still available.
 page=b.new_page(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True,is_mobile=True)
 page.add_init_script("""const original=HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext=function(type,...args){return type.startsWith('webgl')?null:original.call(this,type,...args)};""")
 start(page)
 visible(page,'.static-scene-fallback');planet(page,'Mars')
 page.locator('.apollo-entry').click()
 visible(page,'.moon-story-webgl-fallback')
 page.locator('.moon-history-picker select').select_option('apollo-11-landing')
 page.locator('.archive-inset summary').click()
 page.get_by_role('button',name='Enlarge NASA photo AS11-40-5875').click()
 visible(page,'.archive-photo-dialog')
 button(page,'Close photo ×').click()
 page.locator('.moon-story-exit').click()
 visible(page,'.static-scene-fallback')
 output('PASS WebGL unavailable: planet selection, Apollo text, verified photo, return')
 page.close()
 b.close()
