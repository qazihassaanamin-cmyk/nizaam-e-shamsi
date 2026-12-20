# End-to-end refinement release candidate

**Baseline:** `d2115a4` (main, verified exact checkout). Dedicated branch
`refinement/end-to-end`. No pre-existing changes or stashes in this clone.
Do not merge or deploy to production until approved.

## Screenshots — Chromium software WebGL, not a physical phone

| Before: 390×844 | After: 390×844 |
| --- | --- |
| ![Baseline](docs/qa/before-mobile.png) | ![Refined explorer](docs/qa/after-mobile.png) |

[Apollo 11 landing reconstruction](docs/qa/apollo-landing.png) ·
[NASA archive viewer](docs/qa/nasa-photo.png) · [320px explorer](docs/qa/after-320px.png) · [Saturn V museum inspection](docs/qa/saturn-v-museum.png) · [Lunar Module museum inspection](docs/qa/lunar-module-museum.png)

## Changes by phase

- Camera: each attempt owns its stream, preview attachment, tracker and
  animation frame. Cancellation is available while permission, video or
  tracker initialization is pending; late resources are disposed without
  touching a newer session. Live tracks alone indicate Camera on. Native
  browser prompts cannot be dismissed by app code. No automatic reprompt.
- Opening: Earth-centered scene, visible Hand Controls and Apollo actions,
  scrollable picker, reserved grid layout, optional details and single More menu.
  Desktop retains a sidebar and detail panel; landscape uses separate columns.
- Explorer: camera fits usable view, shared selection, predictable overview,
  reduced-motion support, optional textures and static no-WebGL fallback.
- Museum: historical vehicles only; no fictional mission. Apollo has a single
  eight-stage timeline; earlier lunar history is optional. Back to museum and
  Exit to Explore are distinct actions.
- Apollo: stage-specific framing, NASA Saturn V and Lunar Module meshes,
  schematic Columbia, illustrative surface terrain and directional shadow;
  captions and source records remain available while assets load or fail.
- Archive: NASA AS11-40-5875 and AS11-40-5903, after landing; exact IDs,
  attribution, source, transformations and usage in the archive manifest.
- Asset reliability: locally served package-pinned Draco decoder (previously
  requested from an external CDN); 512px / 1k Moon texture derivatives;
  on-demand models, archive and Education; textured focused bodies and Sun
  first, distant bodies represented by low-detail geometry until selected or
  overview. Missing resources have labeled fallbacks.

## Browser verification

Chromium software WebGL, touch/mobile viewport emulation (320×730,
390×844, 430×932, 844×390, 1440×900); local **built** preview and curated ask
server. Permission and voice rejections/grants were injected deterministically,
not induced on an actual phone. The public production URL was also opened
in the integrated browser with no compatible camera and no WebGL; Mars
remained selectable. This was **not** a native iPhone permission-denial repro.

Scripts: `scripts/qa-browser.py`, `scripts/qa-failures.py`, and
`scripts/qa-performance.py`; requires Python Playwright and Chromium.
Run `CHROMIUM=/path/to/chromium python scripts/qa-browser.py` against a local
`npm run preview` and `npm run dev:ask-api` (default port 4173).

Known reproducible failure in baseline: Apollo's Draco-compressed Lunar Module
was waiting for a blocked external decoder, yielding repeated fetch errors.
The locally served decoder rendered the actual model successfully after the
fix, with no diagnostic page errors. Saturn V and the Lunar Module were visually
inspected in both the story and the museum. The final 320px startup verified Mars fully visible; the final archive photo was decoded, painted and captured. Remaining NASA models are not independently certified
in a neutral viewer. Archive files decoded and displayed; no stock or
generated photography was substituted.

Missing Mars texture and missing Eagle model, intentionally held Eagle
response, and WebGL denial passed a separate failure test: labeled fallbacks,
zoom/navigation, stage progress, archive viewing and return remain usable.

## Required release walkthrough — still requires physical device sign-off

- [x] Open preview; both primary actions visible at five viewport sizes.
- [x] Inject camera denial; select Mars; visible zoom works.
- [x] Inject pending permission cancellation, late successful grant, and
  stale video startup after a new stream takes ownership.
- [ ] Native iPhone Safari and Android Chrome: deny real permission and tap
  Mars/zoom via actual touch. Native browser prompt behavior is unverified.
- [ ] Real camera/video/MediaPipe integration: fist → index → fist → two
  fingers → Stop, in an allowed session on both physical devices. Gesture
  state-machine assertions are automated; this is not real hand recognition.
- [x] Traverse all eight stages; open verified NASA photo and close via Escape;
  museum Back and Explore Exit available.
- [x] No camera or WebGL needed for facts, history and archive.
- [x] Slow/missing model and missing Mars texture do not strand visitor.
- [ ] Real-device pinch, drag, focus with hardware keyboard, enlarged OS text,
  browser bars, safe areas, VoiceOver/TalkBack, microphone and audio fallback.
- [ ] Authorized signed-out branch preview: Vercel reported Ready for [PR #3](https://github.com/qazihassaanamin-cmyk/nizaam-e-shamsi/pull/3), but the [branch preview](https://nizaam-e-shamsi-git-refinement-end-to-end-qazihassaanamin-cmyk.vercel.app) redirected the signed-out browser to Vercel Login. No access bypass attempted.
- [ ] Production merge/deploy (requires explicit approval).

## Performance measurement

Local Chromium software renderer, cold cache, 390×844 mobile viewport,
100ms CDP latency, 200,000 bytes/sec down, 100,000 up, 2× CPU throttle, explicitly
low quality, reduced motion. The transfer total counts built JS/CSS and other
requests whose URL includes /assets/; controls time is the visible Hand Controls
button, canvas-ready time is enabled Zoom. Landing time is cold Lunar Module
GLB transfer completion after direct stage jump, not time to its first rendered
frame. One sample per build; no claim of physical-device FPS or latency.

| Measurement | Baseline d2115a4 | Candidate after on-demand texture fix |
|---|---:|---:|
| Hand Controls visible | 16.53 s | 10.17 s |
| Zoom enabled / renderer ready | 20.82 s | 11.66 s |
| Startup transfer | 1,589,997 bytes | 1,525,066 bytes |
| Startup asset requests | 18 | 13 |
| Cold direct-jump Eagle GLB completion | 4.09 s | 8.71 s |

This sample shows lower startup transfer (4.1%) and earlier controls (38%),
but the cold direct-jump model transfer was slower. A stage jump immediately
after opening the story can contend with the launch model download. The
baseline also failed to decode Eagle when the external Draco CDN was blocked;
its transfer timing is not evidence of a successfully rendered model.
Decoder and full models are deferred until the story/museum requires them.
Ordinary sequential viewing reuses the descent-stage Lunar Module for landing.
Final minor resize and archive loading-feedback edits do not change the
asset deferral architecture; the above measurement predates those two edits.

## Executed verification (Node 24.24.0)

- `npm ci`: passed; npm warned about eslint version support, proxy config
  and esbuild postinstall allow-script notice.
- `npm run lint` and `npm run typecheck`: passed.
- `npm run build`: passed (existing large vendor-chunk warning).
- `npm run test:ask`: passed 31 astronomy/injection prompts, no-key
  curated answers and mocked provider/error cases.
- `npm run test:hand-gestures`: passed.
- `npm run test:camera-sessions`: passed rejection/cancellation ownership,
  double-tap, late-resource and stale-attempt regressions.
- `npm run test:assets`: passed 19 manifested textures, 8 downloaded GLBs,
  archive JPEG checks and 9 literal source references.
- Built-browser suite: passed first-screen action bounds, denied/pending camera,
  stale video completion, mocked voice denial and Mars command, body selection,
  overview, Learn/Quiz and Ask interface, eight Apollo stages, museum Back,
  archive enlargement and Escape, Explore exit, no uncaught page errors or failed
  asset HTTP responses, and disabled WebGL navigation.
- Deliberate failure suite: passed missing Mars texture and Eagle GLB,
  indefinitely pending Eagle response, WebGL unavailable, and continued
  navigation / archive viewing / Exit.

These tests use synthetic permission and media events; actual face/hand
recognition and platform-owned permission sheets must still be tested on
physical hardware. Do not mark the entire release walkthrough as passed
until those checks are complete. MediaPipe's optional WASM/model endpoints
are still remote. In an additional simulated-allowed-camera test using the actual MediaPipe package and downloaded official hand model through local test fixtures, the live camera indicator appeared but the software-rendered environment hit the slow-inference safety guard and automatically stopped the camera. This is not a complete real-camera walkthrough. Groq provider integration was not exercised with a live key. No secrets were added to the frontend. Production remains untouched.

## Follow-up: Mission Control and Apollo refinement

This branch starts from the merged end-to-end release (b740c63). The earlier
performance table and failure checks describe that release, not a fresh
physical-device benchmark for this follow-up.

- Voice commands navigate to bodies, zoom, and open Apollo, Labs, the museum
  and Ask. Spoken questions open a draft rather than automatically submitting.
- Relative questions use the current world only when that option is checked;
  named-world curated retrieval prefers the named body. Gravity and light-time
  labs use scoped, sourced educational calculations, not real-time telemetry.
- Five Apollo stages gain on-demand replayable illustrative motion; captions,
  navigation, source links, NASA archive photographs and static fallback remain.
- The pinned MediaPipe WASM is now served locally and requested only after
  enabling the camera. This adds about 19 MB to build output, not to the normal
  explorer startup download. The official model remains a remote dependency.

Executed on the existing supported Node 24 installation:

- lint, typecheck, build, test:mission-control, test:ask, test:hand-gestures,
  test:camera-sessions, test:assets: passed. Existing Three.js vendor warning
  remains; the package install from the previous release was reused here.
- Built Chromium, 390×844 emulated mobile: synthetic voice Mars and question
  draft, no-key curated answer, gravity slider and light travel, Apollo voice
  entry, animation/replay, Eagle descent/landing, decoding/enlarging NASA
  photograph AS11-40-5875, Escape and return to Mars; no uncaught page errors.
  Also verified reduced-motion animation opt-out and no GLB or WASM requests
  at explorer startup. Software rendering is not physical device evidence.
- Additional allowed-camera Chromium test: simulated stream, actual local
  MediaPipe WASM, official model supplied through a local QA fixture.
  Reached active status; Stop released the live track. No physical hand
  recognition or real iPhone permission-sheet verification.
- [Launch](docs/qa/mission-control-launch.png) and
  [Eagle descent](docs/qa/mission-control-descent.png) are captures from the
  built mobile walkthrough. Both are reconstructions, not NASA photography.

Still needed before declaring a physical-device release pass: the complete
iPhone Safari / Android Chrome permission and actual gesture walkthrough,
real microphone recognition and live Groq (if configured), fresh comparable
throttled performance measurements, and a signed-out authorized branch
preview check. Production is unchanged until approved.

### User-reported explorer and Apollo visual corrections

- Prior behavior: unfocused worlds intentionally used grey placeholders
  (confirmed in the rendering source and user screenshot). They now load
  real 512px textures automatically after a short priority window for the
  focused world. The entire 512px set, including Earth layers and Saturn
  rings, is 244,144 bytes on disk; this is an intentional deferred startup
  tradeoff, not a measured network speedup.
- The Sun-centered overview displays full illustrative orbits at fixed
  phases, supports two-finger panning, pinch/scroll zoom, drag rotation,
  and direct selection via planet mesh or scene label. Close-up orbit lines
  are suppressed and selecting the same world recenters it.
- Chromium built mobile integration (390×844) passed deferred successful
  asset responses for all previously grey worlds and Saturn's ring texture,
  overview, direct Neptune and Saturn selection, no uncaught page errors.
  The first attempt with the unavailable system Chromium binary was
  rerun with the functioning bundled Chromium.
- Chromium desktop Apollo integration (1280×900) passed Earth map request,
  transit and lunar-orbit frames, both animation controls, no uncaught page
  errors. Inspection led to follow-up label/lighting/framing polish.
  The Columbia model is an original approximation; orbit/route geometry
  is compressed and correctly centered but not historical telemetry.
- Physical touch gestures, camera and microphone permissions and real
  hardware remain unverified. Use scripts/qa-free-roam.py and
  scripts/qa-apollo-visuals.py to repeat the checks against a built preview.

## Finishing pass after 4.0 (PR #4 merged)

- Default view is the complete Sun-centred solar system, with no selected
  planet and matching overview details. All lightweight maps load in this
  view by design; visitor selection still upgrades the focused world. No
  optional camera, spacecraft or archive assets are needed for the overview.
- Apollo stage navigation resets scroll positions, offers a camera reset and
  reports actual animation completion. Audio replay is explicitly labelled;
  hidden tabs suspend rendering, and reduced motion remains static.
- Node 24: lint, typecheck, build and all five existing test scripts passed.
  Built Chromium at 320×700 verified scroll reset, camera reset, completion,
  motion replay, stage change, reduced motion, playback toolbar width and
  exit focus. Built Chromium at 390×844 verified the default overview,
  no selected chip, lightweight maps and Saturn rings, zoom, direct Neptune
  and Saturn selection, overview reset; desktop 1280×900 reload retained
  the overview. No uncaught page errors in those checks.
- The narrow Exit label received an additional CSS wrap correction after
  screenshot inspection. Physical-device validation and fresh network
  performance measurements are still needed.
