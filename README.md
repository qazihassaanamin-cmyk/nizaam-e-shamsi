# nizaam-e-shamsi (نِظَامِ شَمْسِی)

**Explore Beyond Your World.**

A cinematic, browser-based 3D Solar System explorer and interactive space museum. Explore the Sun and eight planets with interactive profiles, comparisons, mini-missions, quizzes, narration and optional voice and hand navigation. Spacecraft, lunar exploration and further space-museum experiences are roadmap items.

## Phase 2 setup

Requirements: Node.js 22.12 or newer (recommended for the build and automated tests). Vite 7 does not support Node.js 18.

```bash
npm install
npm run dev
```

Available checks:

```bash
npm run lint
npm run typecheck
npm test
npm run build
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
- Optional browser speech recognition and MediaPipe hand tracking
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
The proxy applies a best-effort per-process request limit; it is not an
authorization system or a shared spending cap across serverless instances.
Configure provider budget limits and deployment-side rate limiting before
making a paid key available to unrestricted public traffic.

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

### Optional hand navigation (Phase 12)

Open **Help** and select **Enable hand controls** to request camera permission.
Hold a comfortable hand position to calibrate; pinch closer to zoom in, spread
wider to zoom out, and swipe horizontally to rotate. The sensitivity selector
and Recalibrate action are available while tracking. Use the on-screen **Stop**
button whenever you want to release the camera. Tracking stops when the tab is
hidden, and a denied or unsupported camera does not disable other controls.

The MediaPipe library loads only after opt-in. Tracker runtime and model assets
are fetched from external hosts; frames are processed locally rather than
recorded or uploaded by this app. Actual gesture quality depends on lighting,
camera and device performance and still requires testing on physical devices.

### Download the planet texture set

The repo includes a Node.js 18+ downloader and manifest. After Phase 2 has created the app, run:

```bash
node scripts/download-assets.mjs --dry-run
node scripts/download-assets.mjs
```

The real image files should appear in `public/assets/textures/`. Inspect them, then commit and push them. The presence of the script alone does not mean the binary textures are already downloaded.

## Build rules

- Keep the local preview working throughout development.
- Use one prompt at a time; do not ask AI to build the entire product in one shot.
- Inspect every phase in a real browser, not just by reading code.
- Run lint, typecheck, automated tests and production build after every phase.
- Test on desktop and a real phone.
- Keep mouse, touch and visible controls working without mic/camera permission.
- Label compressed scale and illustrative texture maps honestly.
- Commit working phases to GitHub with descriptive messages.

## Current repository status

The core explorer, educational studio, optional narration, voice navigation and
hand-control source modules are implemented. The texture files for the three
rendering quality tiers are committed. Verify a clean install, automated checks,
browser preview, device permissions and physical-device usability before calling
the MVP production-ready. Moon navigation, the spacecraft hangar and Groq Q&A
remain later roadmap phases.

Start with [AI-CODING-PROMPTS.md](AI-CODING-PROMPTS.md), Phase 1.


## Mission Hangar and Moon exploration story

The post-MVP roadmap adds a Mission Hangar for real spacecraft, the ISS, Mars
rovers, robotic probes, asteroids and telescope observation targets. A separate
fictional NIZAAM Explorer simulator craft may provide guided journeys between
destinations. The real Space Shuttle is limited to Earth-orbit history and
experiences; it did not travel to other planets.

The first mission story is "Journey to the Moon: From the First Probes to Apollo 11":
a sourced timeline covering early robotic lunar missions, the first soft landings,
Apollo 8, Apollo 10, and the Apollo 11 launch, landing and return.

Read Phases 14–15 in AI-CODING-PROMPTS.md. NASA model candidates are listed in
MISSION-ASSET-MANIFEST.json. They remain candidates until downloaded, inspected,
credited and committed. nizaam-e-shamsi is independent and is not endorsed by NASA.


## Ask the Universe — AI astronomy Q&A

Phase 16 adds an optional astronomy question-answering guide powered by Groq.
It uses the Groq Free Plan through a server-side function and grounds answers in
curated, cited NASA/agency sources. Groq's free allowance is limited, so the app
must keep working with local educational content when the key is missing or a
request/token limit is reached. Never put API keys in frontend code or GitHub.

See [AI Assistant Architecture](AI-ASSISTANT-ARCHITECTURE.md) and Phase 16 in
[AI Coding Prompts](AI-CODING-PROMPTS.md).


## Moon explorer and Whole Solar System preview

The planned Phase 17 adds the Moon as a first-class selectable body in the main explorer, not only a subject in the Apollo history story. Visitors will be able to focus the Moon, inspect its facts and surface, and return to the complete overview.

The **Whole Solar System** control must frame the Sun, all eight planets and Earth's Moon in one responsive view. Interplanetary spacing and the Earth–Moon orbit are compressed for legibility, so the overview must display a clear not-to-scale notice. See Phase 17 in AI-CODING-PROMPTS.md and the corresponding sections in MASTER-HANDBOOK.md and VISUAL-QUALITY-GUIDE.md.

## Keep VS Code synchronized with GitHub

Before working locally after direct GitHub edits, follow [LOCAL-DEVELOPMENT-AND-SYNC.md](LOCAL-DEVELOPMENT-AND-SYNC.md). In a clean working tree, the usual update is:

~~~powershell
git status
git pull --ff-only origin main
~~~

After local changes are tested, commit and push them. Never force-push to fix a rejected push. The sync guide explains what to do if GitHub has newer commits or a rebase conflict.
