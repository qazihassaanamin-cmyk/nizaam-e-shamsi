# nizaam-e-shamsi (نِظَامِ شَمْسِی)

**Explore Beyond Your World.**

A cinematic, browser-based 3D Solar System explorer and interactive space museum. Explore planets, spacecraft, rovers, probes, stations, asteroids, comets and telescope discoveries, then follow narrated mission stories from the first robotic Moon probes to Apollo 11. The goal is a premium experience with meaningful education, voice narration and touch-friendly navigation.

## Phase 2 setup

Requirements: Node.js 20.19+ in the 20.x line, or 22.12+ in later major lines, for Vite 7.

```bash
npm install
npm run dev
```

Available checks:

```bash
npm run lint
npm run typecheck
npm run build
npm run test:ask
npm run test:hand-gestures
npm run test:assets
npm run preview
npm run assets:download
```

## Start with these documents

1. [Master Handbook](MASTER-HANDBOOK.md) — product vision, concepts, requirements, architecture, educational design, performance, collaboration and release.
2. [Visual Quality Guide](VISUAL-QUALITY-GUIDE.md) — mandatory art direction, planet-by-planet visual identity, lighting, camera, interface and visual sign-off.
3. [Detailed AI Coding Prompts](AI-CODING-PROMPTS.md) — sequential, copy-paste prompts. Give the coding assistant one phase at a time.
4. [3D Asset Pipeline](3D-ASSET-PIPELINE.md) — free texture sourcing, asset intake, optimisation, credits and download workflow.
5. [Asset Manifest](ASSET-MANIFEST.json) and [Asset Credits](ASSET-CREDITS.md) — exact texture list and attribution.
6. [Research References](RESEARCH-REFERENCES.md) — technical and astronomy sources.
7. [Mission Asset Manifest](MISSION-ASSET-MANIFEST.json) — NASA model candidates and acquisition status.
8. [AI Assistant Architecture](AI-ASSISTANT-ARCHITECTURE.md) — free AI Q&A design, source grounding, privacy and API setup.
9. [Local Development and GitHub Sync Guide](LOCAL-DEVELOPMENT-AND-SYNC.md) — safe VS Code, GitHub, rebase and Vercel workflow.

## Visual direction

Build a cinematic digital planetarium, not a generic dashboard or toy-like solar-system diagram. Each planet must have a distinctive, credible look, properly aligned maps, coherent lighting and a deliberate close-up composition. Earth should use day/night/cloud layers; Saturn should have a convincing translucent ring system; the Sun should have restrained luminosity. The interface must feel premium, editorial and responsive.

Owner-supplied inspiration video: https://www.youtube.com/watch?v=wXepiOtrD28&list=WL&index=1

Inspect the video directly when playback is available. Do not pretend to have watched it if it cannot be accessed, and do not copy its exact UI, footage, code or protected assets.

## Zero-cost stack and assets

- React + TypeScript + Vite
- Three.js through React Three Fiber and Drei
- Browser Speech Synthesis for narration
- Optional speech recognition and later MediaPipe hand tracking
- Free fonts / system fonts and open-source libraries
- Free Solar System Scope 2K textures under CC BY 4.0 (attribution required)
- NASA 3D Resources for individually reviewed free models
- Free static hosting such as Vercel Hobby

The core MVP has no paid API, subscription, premium-model or paid-hosting
dependency. Optional Groq TTS can incur usage charges; native browser speech
remains available without it.

### Optional narrated audio

The browser's built-in Speech Synthesis is the free fallback. If configured, the
app tries Groq Text to Speech first, using
`canopylabs/orpheus-v1-english` (voice `troy`). Groq documents a price of
$22 per million characters and a 200-character input limit; longer narration is
split into multiple requests. Audio is requested only after the visitor presses
Play. The selected world speaks in first person, including while guiding visitors
through learning activities. The narration text is sent to Groq when the server
key is configured.

The provided server proxy reads `GROQ_API_KEY` only on the server. Revoke any key
that has been exposed and use a newly rotated key. In PowerShell, copy the
template to the ignored local environment file, then add the new key there:

```powershell
Copy-Item .env.example .env.local
```

Set `GROQ_API_KEY`, `GROQ_TTS_MODEL`, and `GROQ_TTS_VOICE` in `.env.local`.
Restart the Vite dev server after changing these values.
Local Vite development and preview use the server-side narration route; Vercel
deployments use `api/narration.js` with the same variables in Project Settings.
If the key, route, or provider is unavailable, narration falls back to the
browser voice. Do not add a `VITE_` prefix to the key or commit `.env.local`.
The proxy applies a best-effort per-process request limit; configure provider
usage limits before making a paid key available on a public deployment.

Official references: [Groq Text to Speech](https://console.groq.com/docs/text-to-speech)
and [Orpheus TTS limits and pricing](https://console.groq.com/docs/text-to-speech/orpheus).

### Optional voice navigation

Press **Voice**, allow microphone access, and say a short command such as
“show Mars”, “show me Jupiter”, “go to Saturn” or “show the whole Solar System”.
Voice navigation supports the Sun and all eight planet names. It selects the same
planet and camera-focus state as the visual selector. One phrase is recognised per
activation; press **Stop** to cancel while listening, then press **Voice** again
for another command.

This is separate from narration and does not use Groq. It uses the browser's
optional SpeechRecognition implementation, which is not supported in every browser
and may rely on browser-managed speech services. The current command language is
English. Microphone access is requested only after the visitor presses Voice.
When recognition is unsupported, denied or unavailable, the planet selector and
all mouse/touch controls remain usable.

### Download the planet texture set

The repo includes a Node.js downloader and asset manifest. After Phase 2 has created the app, run:

```bash
node scripts/download-assets.mjs --dry-run
node scripts/download-assets.mjs
```

The real image files should appear in `public/assets/textures/`. Inspect them, then commit and push them. The presence of the script alone does not mean the binary textures are already downloaded.

## Build rules

- Keep the local preview working throughout development.
- Use one prompt at a time; do not ask AI to build the entire product in one shot.
- Inspect every phase in a real browser, not just by reading code.
- Run lint, typecheck and production build after every phase.
- Test on desktop and a real phone.
- Keep mouse, touch and visible controls working without mic/camera permission.
- Label compressed scale and illustrative texture maps honestly.
- Commit working phases to GitHub with descriptive messages.

## Explorer, hand controls and Apollo 11

The opening screen shows the entire Solar System, with a compact horizontal planet picker,
visible **Enable Hand Controls** and **Apollo 11** actions, and an overview
button. Use More for quality, labels, orbit guides, Ask, Help and the
spacecraft museum. Desktop includes a fact panel; mobile details expand when
requested. The planet picker, voice command, scene selection, facts and
narration use the same selection.

Camera access is opt-in. Cancel a pending request or Stop an active session;
the explorer stays usable if permission is denied or the tracker fails.
The native browser permission prompt belongs to the browser, not this app.
Fist rearms without motion; one index finger zooms in once; index plus middle
zoom out once. Hold a pose without repeating the zoom, then make a fist.

**Apollo 11 · Journey to the Moon** is the single flagship mission: Saturn V
launch, translunar journey, lunar orbit, Eagle descent, landing, surface work,
ascent/rendezvous and splashdown. Select earlier historical lunar milestones
from the mission-stage dropdown. Previous, Next, narration, Replay and Exit
remain available irrespective of the camera or WebGL. Movement, terrain and
scale are illustrative; the visuals are not telemetry or archival footage.

The **spacecraft museum** (More) contains eight historical NASA models;
the fictional mission and simulated destination flight have been retired.
Model paths and credits are in [MISSION-ASSET-MANIFEST.json](MISSION-ASSET-MANIFEST.json)
and [ASSET-CREDITS.md](ASSET-CREDITS.md). The Saturn V and Lunar Module share
a locally served Draco decoder from the pinned Three.js package. Optional
models load on demand; unavailable models cannot block the surrounding data.
A museum Apollo entry leads to the same story, with Back to museum distinct
from Exit to Explore.

Two Apollo 11 surface photographs are embedded as small thumbnails with
on-demand enlargement and official NASA archive links. See
[ARCHIVE-ASSET-MANIFEST.json](ARCHIVE-ASSET-MANIFEST.json) for exact IDs,
photographers, rights guidance and transformations. These are photographs
taken after touchdown, not pictures of the landing itself.

## Demo walkthrough

1. Open **Explore**, find Hand Controls without scrolling, and deny camera
   permission. Select Mars immediately and zoom with touch or the visible
   zoom controls.
2. In a separate session, allow access. Fist, index, fist, index plus middle,
   then Stop. No permission is needed for voice-independent navigation.
3. Open **Apollo 11**, progress through the eight-stage timeline, and pause
   on Eagle's landing. Expand From the archive and enlarge the authentic NASA
   photograph of Aldrin beside the flag and Eagle.
4. Exit to Explore. Show the Learning Studio, quiz and Ask the Universe
   (curated answers are available without a Groq key).
5. Optional: open More → Spacecraft museum and inspect a real NASA vehicle.

## Release verification

See [RELEASE-CHECKLIST.md](RELEASE-CHECKLIST.md) for the baseline, build
commands, browser regressions, screenshots, performance methodology and
remaining manual device checks. A green build is not physical-device
sign-off. No production merge or deployment is implied by this branch.
The current build retains the existing Three.js large-chunk warning.

## Ask the Universe — AI astronomy Q&A

Phase 16 adds an optional, non-modal astronomy chat available from the top
navigation and Learning Studio. With no server key it uses clearly labelled
local curated answers and does not send an AI request. When configured, the
browser calls `/api/ask`; a shared server-only handler retrieves local, cited
astronomy facts before calling Groq. The server constructs answer citations only
from its trusted source registry. Chat history exists in page memory only.

For local development, create `.env.local` from `.env.example`, add a valid
server-side `GROQ_API_KEY`, and leave `GROQ_MODEL=openai/gpt-oss-120b` unless the
owner has verified a different available model in the Groq organisation. Then
run `npm run dev`; the Node Ask server and Vite proxy share `ASK_PORT` (default
`3001`), set in the shell or `.env.local`. The `/api/ask` Vite proxy is for
development only; `npm run preview` serves the production build and does not
start that local Ask server. Without the key, the browser generates curated
answers locally and does not POST questions or call Groq; the local server's
GET reports that Groq is unconfigured. The key must never use a `VITE_` prefix,
enter browser storage, or be committed. Vercel deployments use the existing
`api/` function convention; set the same variables only in Vercel Project
Settings → Environment Variables.

`openai/gpt-oss-120b` is the documented default candidate, not an account-level
availability guarantee. Project references report a Groq Free Plan table of
10 RPM, 100 RPD, 8,000 TPM and 200,000 TPD, but Groq's live documentation and
this organisation's limits could not be verified during implementation. Check
the Groq Limits page and response headers before deployment; limits may change.
This is demo capacity, not unlimited service. No paid plan is enabled. Provider
retention details were not verified; confirm current policy and the organisation's
Data Controls before public release. No Zero Data Retention claim is made.
Questions are sent to Groq only when the server key is configured; do not enter
personal or sensitive information. AI answers can be wrong—check linked sources
for important facts. The in-memory IP limiter is per process and is not a
distributed or per-user quota guarantee.

Run the local retrieval and validation checks with `npm run test:ask`. NASA,
NASA/JPL, ESA, IAU and NASA/NSSDC source pages used by the local knowledge base
and the documented free-tier caveats are listed in
[AI Assistant Architecture](AI-ASSISTANT-ARCHITECTURE.md) and
[Research References](RESEARCH-REFERENCES.md). The model's availability to this
specific Groq organisation must still be verified by the project owner before
deployment; the account key is not available in this repository audit.

See [AI Assistant Architecture](AI-ASSISTANT-ARCHITECTURE.md) and Phase 16 in
[AI Coding Prompts](AI-CODING-PROMPTS.md).


## Moon explorer and Whole Solar System preview

The Moon is a first-class selectable body in the main explorer, not only a subject in the Apollo history story. Visitors can focus the Moon, inspect its facts and surface, and return to the complete overview.

The **Whole Solar System** control must frame the Sun, all eight planets and Earth's Moon in one responsive view. Interplanetary spacing and the Earth–Moon orbit are compressed for legibility, so the overview must display a clear not-to-scale notice. See Phase 17 in AI-CODING-PROMPTS.md and the corresponding sections in MASTER-HANDBOOK.md and VISUAL-QUALITY-GUIDE.md.

## Keep VS Code synchronized with GitHub

Before working locally after direct GitHub edits, follow [LOCAL-DEVELOPMENT-AND-SYNC.md](LOCAL-DEVELOPMENT-AND-SYNC.md). In a clean working tree, the usual update is:

~~~powershell
git status
git pull --ff-only origin main
~~~

After local changes are tested, commit and push them. Never force-push to fix a rejected push. The sync guide explains what to do if GitHub has newer commits or a rebase conflict.

## Mission Control refinement

- In Explore, say **“take me to Saturn”**, **“zoom in”**, **“start Apollo eleven”**,
  **“open labs”**, or **“open spacecraft museum”** after explicitly pressing Voice.
  Say **“ask why is it red?”** while focused on Mars to open a reviewable
  question draft. The app never submits spoken questions automatically.
- Ask the Universe shows the current world's context and lets visitors turn it
  off. Relative questions are expanded to the named world before retrieval;
  explicitly named worlds take precedence. Answers retain source links and
  can be read aloud on demand. No AI key is required for curated answers.
- Space laboratory: beyond size and distance, use the sample-object mass
  slider to compare gravity in newtons, or compare the mean one-way sunlight
  travel times. Existing sourced NASA facts are reused; neither lab claims
  live positions or solid surfaces on gas giants.
- Apollo 11: **Animate stage** plays a short, replayable, compressed
  reconstruction of Saturn V launch, transit, Eagle descent, rendezvous or
  return. Motion is optional; static scenes, chronology, transcripts and
  NASA archive imagery remain available. Reduced-motion preference disables
  the animation. The launch pad, flame and capsule are simplified original
  illustrations, not archival footage or mission telemetry.
- MediaPipe WASM is served from the pinned package locally and requested
  only after camera enable. The hand model remains an optional official
  remote download. Frame cadence adapts to measured inference time; severe
  sustained slowness still shuts down the camera safely.

Run `npm run test:mission-control` for deterministic voice/context/lab regression
tests and `scripts/qa-mission-control.py` against the built preview for the mobile
flow. Physical camera/voice/device checks remain necessary.

### Free-orbit explorer

The default view is the full system, with the mobile layout preserved. Press **Overview** (or
**Whole Solar System**) for a Sun-centered, full-orbit view. Tap a planet or
its scene label to focus it; drag to rotate, pinch or scroll to zoom, and
two-finger drag/right-mouse drag to pan across the system. Re-select a world
to recenter. Planet positions and orbit sizes are illustrative, not current
astronomical coordinates. All worlds receive lightweight real surface maps
after the focused planet has had a short loading head start; the selected
planet can use a higher-quality map. Saturn's rings remain visible even in
the temporary fallback. Orbit guides and labels can still be toggled in More.

Apollo's outbound route now uses the real Earth surface map and a more
detailed original CSM schematic (command capsule, equipment panels,
thrusters, antenna and engine bell). The compressed route ends at the
Moon-centered orbit guide; the lunar orbit stage has its own replayable
animation. Neither the craft dimensions nor the orbit geometry are mission
telemetry or to scale.

### Apollo finishing controls

Each new mission stage returns its scrollable reconstruction and chapter
content to the beginning. Use **Reset view** if you have moved or zoomed
the stage camera; this preserves your place in the story. The animation
control reports when the compressed illustration is playing and complete,
while **Replay audio** restarts the current stage's narration. The renderer
pauses while the tab is hidden and honours reduced motion.
