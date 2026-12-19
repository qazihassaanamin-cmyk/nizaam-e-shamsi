# nizaam-e-shamsi (نِظَامِ شَمْسِی)

**Explore Beyond Your World.**

A cinematic, browser-based 3D Solar System explorer and interactive space museum. Explore planets, spacecraft, rovers, probes, stations, asteroids, comets and telescope discoveries, then follow narrated mission stories from the first robotic Moon probes to Apollo 11. The goal is a premium experience with meaningful education, voice narration and touch-friendly navigation.

## Phase 2 setup

Requirements: Node.js 24 recommended.

```bash
npm install
npm run dev
```

Available checks:

```bash
npm run lint
npm run typecheck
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
- Run lint, typecheck, npm test and production build after every phase.
- Test on desktop and a real phone.
- Keep mouse, touch and visible controls working without mic/camera permission.
- Label compressed scale and illustrative texture maps honestly.
- Commit working phases to GitHub with descriptive messages.

## Current repository status

The repository includes the interactive Solar System, local planetary texture
maps, learning activities, optional narration and controls, and the Mission
Hangar. A source file or downloaded model alone does not prove a feature is
visually complete. Run a clean install, inspect the app in a WebGL-capable
browser, and verify the actual target devices before calling a phase complete.

For current verification and remaining checks see [PROGRESS.md](PROGRESS.md).


## Mission Hangar and Moon exploration story

The Mission Hangar is an additional experience, reachable from the scene toolbar.
It separates historical NASA vehicles from the original fictional NIZAAM
Explorer simulator. Eight NASA GLBs are downloaded under `public/assets/` and
loaded on selection: Space Shuttle, ISS, Perseverance, Ingenuity, OSIRIS-REx,
Webb, Apollo Lunar Module and Saturn V. Exact credits, source pages, sizes and
inspection state are in [ASSET-CREDITS.md](ASSET-CREDITS.md) and
[MISSION-ASSET-MANIFEST.json](MISSION-ASSET-MANIFEST.json).

The Space Shuttle is restricted to Earth-orbit history. Webb targets are
observation fields, not landing destinations. Only the fictional simulator has
generalized destination journeys; its route and timing are illustrative, not
orbital mechanics, live telemetry or a real flight plan. The Bennu and comet
markers are schematic; a verified shape model is not bundled.

The GLB files have valid GLB 2.0 structure, non-empty mesh primitives and
embedded resources. Their manifest state remains `downloaded_unverified` until
each model is visually inspected in a neutral viewer and in the app. The first
mission story is "Journey to the Moon: From the First Probes to Apollo 11": a
17-event, source-linked timeline from Luna 1 through Apollo 11 and later lunar
landings. It includes a mobile-scrollable timeline, chapter knowledge checks,
user-started narration with mute/skip controls, labelled 3D reconstructions and
an optional unaltered NASA Apollo 11 archival photo. Source access dates and the
photo credit are recorded in the story data, [RESEARCH-REFERENCES.md](RESEARCH-REFERENCES.md),
[ASSET-CREDITS.md](ASSET-CREDITS.md) and [MISSION-ASSET-MANIFEST.json](MISSION-ASSET-MANIFEST.json).

Read Phases 14–15 in AI-CODING-PROMPTS.md. nizaam-e-shamsi is independent and
is not endorsed by NASA.

## Demo walkthrough (about 2 minutes 45 seconds)

1. **0:00–0:25 — Explore:** Open the Solar System, select Mars, and point out
   that the scene is illustrative and not to scale. Open the learning studio to
   show a sourced profile and its visible-source links.
2. **0:25–0:45 — Enter the hangar:** Choose **Hangar**. Explain that mission
   hardware is loaded only when selected, and that NIZAAM Explorer is a fictional
   simulator rather than a real spacecraft.
3. **0:45–1:10 — Respect vehicle roles:** Select the Space Shuttle and show its
   Earth-orbit-only context. Select Perseverance and Ingenuity to distinguish a
   surface rover from a rotorcraft technology demonstrator.
4. **1:10–1:35 — Follow a real mission:** Select OSIRIS-REx, choose Bennu, and
   explain the 2023 sample return. Point out that the marker is schematic and
   open the linked NASA source and model credit.
5. **1:35–1:55 — Observe, don't land:** Select Webb and open an observation
   context. Explain that nebulae, galaxies and exoplanets are telescope targets,
   not landing sites.
6. **1:55–2:30 — Fly the fictional simulator:** Select NIZAAM Explorer, launch
   the Bennu scenario, pause or skip a stage, read the captions, then return to
   the hangar. Call out the compressed route and not-to-scale labels.
7. **2:30–2:45 — Return:** Close the hangar and return to the Solar System.
   Mention that narration is always visitor-started and NASA credits are
   available alongside each real model.

## Known limitations from the current audit

- The eight downloaded NASA models are structurally valid GLB 2.0 files with no
  external dependencies, but remain `downloaded_unverified` until their visual
  inspection is completed in a WebGL-capable app and neutral viewer.
- Bennu and comet 67P use explicitly labelled schematic markers; no verified
  shape models are bundled.
- Browser viewport emulation is not a physical-phone test. Verify camera
  permissions, heat, loading and touch gestures on a real device before release.
- The current Vite build reports the Three.js vendor chunk above its 500 KB
  warning threshold. No guaranteed frame rate is claimed.


## Ask the Universe — AI astronomy Q&A

Phase 16 adds an optional astronomy question-answering guide powered by Groq.
It supports Groq through a server-side function and grounds answers in
curated, cited NASA/agency sources. Groq's free allowance is limited, so the app
must keep working with local educational content when the key is missing or a
request/token limit is reached. Never put API keys in frontend code or GitHub.

Open Ask the Universe (Ask on phones). Without a key the guide uses local notes. Optional server variables are GROQ_API_KEY and GROQ_MODEL. Confirm model availability, free plan and usage limits in the provider dashboard before enabling. In-memory limits do not enforce shared quotas. The guide sends the current and previous question, keeps ten turns in memory and clears them on close. Both npm run dev and npm run preview serve /api/ask. Vercel uses api/ask.js.

Help offers optional camera-based hand controls. Hold steady to calibrate, pinch for zoom and swipe to orbit. Video processing stays local. The model and runtime download on activation. Stop releases the camera.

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
