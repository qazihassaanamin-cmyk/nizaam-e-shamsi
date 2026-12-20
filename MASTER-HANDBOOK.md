# nizaam-e-shamsi — Complete Project Handbook

> **Release candidate update (2026-12-20):** Historical roadmap below is retained for project context. The current implementation retires the fictional Hangar flight; Apollo 11 is the single mission story. See [README](README.md) and [RELEASE-CHECKLIST](RELEASE-CHECKLIST.md) for the current behavior and test status.

> This is the complete compiled project handbook. It defines the product and its staged implementation. The repository initially contained no application code; this document is the foundation.

## 1. Start here: the product in plain language

nizaam-e-shamsi is a browser-based interactive space and astronomy museum. A visitor explores a 3D Solar System, selects worlds, travels closer, rotates and zooms, learns from sourced facts, and later explores real spacecraft, robotic missions, small bodies and deep-space observations through a Mission Hangar and narrated mission stories. It should work on ordinary desktop and mobile browsers without downloads, VR hardware, accounts, paid APIs or a backend for the first release.

### What each technology does

| Technology | Plain-language purpose |
|---|---|
| React | Builds reusable interface pieces such as panels, buttons and quizzes |
| TypeScript | Adds types to JavaScript and catches many mistakes |
| Vite | Runs the development preview and builds the production website |
| Three.js | Draws 3D objects in the browser |
| React Three Fiber | Lets React components describe the Three.js scene |
| Drei | Provides useful helpers for common 3D tasks |
| Web Speech API | Browser speech input/output capabilities |
| MediaPipe | Optional hand-landmark detection for later gesture controls |
| Git/GitHub | Tracks changes and lets teammates collaborate |
| Vercel | Hosts the static web application |

Do not blindly copy old tutorials. Check that the installed React and React Three Fiber major versions are compatible.

## 2. Product vision and principles

**Vision:** Make exploring the Solar System feel like visiting an interactive space museum: visually immersive, approachable, scientifically honest and educational.

Principles:
1. Explore first; attach learning to what the visitor is seeing.
2. Mouse, touch, keyboard and visible buttons always work without microphone or camera permissions.
3. Be honest about scientific simplifications. Label compressed distances, sizes and orbital motion.
4. Mobile is a first-class experience, not a squeezed desktop layout.
5. No paid AI API, account, database or backend is required for the MVP.
6. Build in small phases. Keep the live preview working and verify each phase before proceeding.

### Primary audiences
- Curious learners and school students.
- Teachers demonstrating planetary science.
- Families exploring together.
- General visitors who want a quick, visual explanation.

### Core user journey
1. Open the site and see the Solar System.
2. Understand the basic controls from a short onboarding hint.
3. Select a planet from the scene or planet selector.
4. Camera moves smoothly to a useful viewing position.
5. An information panel presents concise, sourced facts.
6. User can listen to narration with captions.
7. User can launch a guided mission, comparison or quiz.
8. User can return to the overview and explore another world.

## 3. Scope and priorities

### P0 — MVP, must ship
- Responsive application shell and accessible controls.
- Interactive Sun, all eight planets and Earth's Moon as a distinct selectable natural satellite in a navigable 3D scene.
- Planet selection from scene and selector.
- Mouse drag/orbit and scroll zoom on desktop.
- One-finger orbit and two-finger pinch zoom on touch, plus visible controls.
- Smooth camera transition to a selected planet or the Moon, plus a Whole Solar System overview action that frames the complete system.
- Planet information card with verified core facts.
- Narration using browser speech synthesis, with visible captions or transcript.
- At least one guided learning mission and one short quiz.
- Working fallback controls if speech recognition or camera is unsupported/denied.
- Build, test and deployment instructions.

### P1 — important if P0 is reliable
- Optional voice commands for a small, explicit command vocabulary.
- Planet comparison mode.
- Guided missions for multiple planets.
- Searchable fact cards, moons and notable missions.
- Better quality textures and adaptive quality settings.
- Keyboard shortcuts and richer accessibility polish.

### P2 — stretch / post-hackathon
- Mission Hangar with NASA spacecraft, stations, rovers, probes, observatories, asteroids and comets.
- A complete Moon exploration story from early robotic probes to Apollo 11, followed by other mission stories.
- A clearly fictional NIZAAM Explorer vehicle for simulated journeys beyond Earth orbit.
- Additional moons, dwarf planets, asteroid belt and deep-space observation targets; Earth's Moon is part of the main explorer, not a deferred extra.
- MediaPipe hand gestures and local planet/mission Q&A dialogue beyond curated FAQ.
- Teacher mode, saved progress, classroom features.
- Real-time ephemeris, multiplayer, VR/AR and backend accounts.

Do not allow P2 features to delay the reliable P0 demo.

## 4. Educational design

The product must teach, not merely display beautiful spheres.

### Learning outcomes
Visitors should be able to:
- Name the eight planets in order from the Sun.
- Distinguish terrestrial planets from gas/ice giants.
- Compare planet diameter, distance, gravity and orbital period.
- Explain that apparent size and spacing in an overview may be compressed.
- Understand rotation versus revolution.
- Connect selected planets to real robotic and crewed exploration.
- Recognise that scientific facts have units, sources and uncertainty.

### Learning features
1. **Planet profile:** one-sentence overview, type, diameter, distance from Sun, day length, year length, gravity, atmosphere and moons (where appropriate).
2. **Compare worlds:** select two planets and compare one metric at a time. Explain units and what the comparison means.
3. **Scale laboratory:** switch between a planet-size comparison and an orbital-distance demonstration. Do not imply both can be represented at true scale in one convenient scene.
4. **Guided missions:** short objectives such as “Find the planet with the shortest year” or “Compare rocky worlds.”
5. **Prediction prompts:** ask learners to predict before revealing an explanation.
6. **Knowledge checks:** short multiple-choice or true/false questions with explanatory feedback, not just right/wrong.
7. **Mission history:** connect a planet to real missions and discoveries using verified sources.
8. **Glossary:** explain terms such as orbit, rotation, axial tilt, atmosphere, gravity, light-year and dwarf planet.
9. **Accessibility learning modes:** readable text, narration, captions and reduced-motion support.

### Learning interaction pattern
- Observe: direct attention to a visible feature.
- Predict: ask a short question.
- Explore: let the learner rotate, zoom or compare.
- Explain: present the correct concept in plain language.
- Check: ask one question and explain the answer.
- Reflect: provide a memorable takeaway.

Avoid walls of text. Offer a short explanation first, with optional deeper detail.

## 5. Scientific content and visual honesty

Use authoritative sources such as NASA Solar System Exploration, NASA mission pages, NASA/NSSDC fact sheets and International Astronomical Union material for classification. Record source URL, access date, units and any caveat for each numeric fact.

Rules:
- Distinguish mean distance from instantaneous distance.
- Label whether diameter is equatorial or mean when relevant.
- Explain that orbital periods and rotation periods use defined conventions.
- Do not call every large outer planet a “gas giant”; distinguish ice giants where the educational level requires it.
- Avoid unsupported superlatives.
- Do not imply that artistic textures are direct photographs.
- Use “illustrative” or “not to scale” labels where required.
- Verify every fact before publishing and re-check facts when data changes.

## 6. UX and interaction requirements

### Desktop
- Main 3D scene uses most of the viewport.
- Planet selector is easy to find.
- Information panel sits to the side without obscuring the selected planet.
- Mouse drag rotates/orbits; wheel zooms.
- Keyboard focus is visible and all important controls are reachable.
- Voice action is explicit and never starts listening unexpectedly.

### Mobile
- 3D scene remains the main experience.
- Compact planet selector near the top.
- Floating microphone control near the bottom, with safe-area spacing.
- Information card slides up and can be dismissed.
- One-finger drag orbits; two-finger pinch zooms.
- Visible zoom, orbit and reset controls are available.
- Avoid tiny controls, hover-only interactions and excessive overlays.
- Camera gestures are optional and must not be required.

### Interface states
Design loading, selected, navigating, narration-playing, listening, permission-denied, unsupported-browser, no-selection and error states. Never leave a blank screen when an optional API fails.

## 7. Technical architecture

Recommended stack:
- React + TypeScript + Vite.
- Three.js through React Three Fiber.
- Drei for selected helpers.
- Lucide React for icons.
- Browser SpeechSynthesis for narration.
- SpeechRecognition only as progressive enhancement.
- MediaPipe Hand Landmarker only after core controls and performance are stable.
- Static deployment on Vercel or equivalent.

### Suggested source layout
```text
src/
  app/
  components/
    layout/
    hud/
    planet/
    education/
    mission/
    accessibility/
  scene/
    SolarSystemScene.tsx
    Sun.tsx
    Planet.tsx
    OrbitPath.tsx
    StarField.tsx
    CameraRig.tsx
  data/
    planets.ts
    missions.ts
    spacecraft.ts
    destinations.ts
    missionStories.ts
    quiz.ts
  hooks/
  services/
    speech/
  utils/
  styles/
  App.tsx
  main.tsx
public/
  textures/
  sounds/
```

Keep scientific data separate from rendering. Keep camera/navigation state separate from education panel state. Keep speech code behind a small service or hook so unsupported browsers do not crash the app.

### State boundaries
- Selected celestial body.
- Camera target and navigation mode.
- Scene quality setting.
- Open panel or active learning activity.
- Narration status and caption text.
- Speech-recognition availability and listening status.
- Gesture mode and permission state.

Avoid duplicating state that can be derived from the selected planet.

## 8. 3D scene implementation

### Scene elements
- Sun with emissive appearance and restrained glow.
- Eight planets with distinct visual identities.
- Orbit guides that can be toggled or visually subdued.
- Background star field.
- Saturn rings and optional Uranus rings if time permits.
- Camera rig with smooth transitions.
- Selection highlight that does not obscure planet textures.

### Geometry and scale
A literal scale model creates an unusable view because planetary sizes and distances vary enormously. Use a clearly labelled educational/compressed layout for overview navigation. Provide separate size and distance comparison modes if teaching scale.

### Motion
- Animate planet rotation subtly and at a controlled rate.
- Do not attempt to represent real orbital speed with misleading proportional animation.
- Respect reduced-motion preferences.
- Avoid running expensive animation loops when the scene is idle if possible.

### Textures
Use properly licensed assets or procedural textures. Keep texture sizes reasonable. Provide fallback materials if textures fail to load. Document asset source, author, licence and modifications.

## 9. Camera and navigation

- Set a sensible overview camera on initial load.
- Selecting a planet updates the camera target and selected object.
- Transition smoothly; do not teleport unless user chooses reset.
- Prevent the camera from passing through the planet.
- Clamp zoom distance to useful minimum and maximum.
- Provide reset-to-overview.
- Ensure selecting a planet from the selector and clicking it in the scene produce the same state.
- On mobile, avoid gesture conflicts between the canvas and information card.

## 10. Voice, narration and gesture controls

### Narration
Use browser speech synthesis for MVP. Provide play, pause/resume where supported, stop, mute/volume where available, and a visible text transcript. Narration must not autoplay unexpectedly. Keep captions readable and synchronised as well as the browser API allows.

### Voice navigation

Use the browser's optional SpeechRecognition API as progressive enhancement; do not
send navigation commands to Groq or require an AI model to identify planet names.
Use a local, explicit command parser so unknown speech never guesses a destination.

The first supported command set must work for **all eight planets**, plus the Sun:
- “Show Mercury” / “Show me Mercury”
- “Go to Venus”
- “Take me to Earth”
- “Open Mars” / “Focus on Mars”
- Repeat the same pattern for Jupiter, Saturn, Uranus and Neptune.
- “Overview”, “Show the Solar System” or “Show all planets”.

A recognised planet command must call the same central selection handler used by
the visual selector and scene picking, so it updates both the information panel
and camera focus. The overview command must use the existing overview handler.

Ask for microphone permission only after the visitor deliberately presses Voice.
Show a clear listening state and an obvious Stop control. The current interaction
is one phrase per activation; the visitor presses Voice again for another command.
Handle unsupported browsers, denied permission, missing microphones, no-speech
and recognition/network errors. The current recognition language is English
(en-US); do not imply Urdu command support until it is implemented and tested.

Voice recognition is separate from narration/SpeechSynthesis and from Groq TTS.
Browser speech-recognition services may be managed by the browser/vendor; disclose
that behaviour accurately. Never require voice to complete a task, and keep the
planet selector plus mouse/touch controls available as fallbacks.

### Gesture mode
MediaPipe hand tracking is a stretch feature. It requires explicit camera permission, a clear on/off indicator and an obvious stop control. Process frames locally where feasible; do not record or upload video. Provide touch and mouse alternatives. Test battery, heat, latency and low-light conditions. Remove or disable the feature if it destabilises the core app.

## 11. Content model

Keep facts in typed local data. Example shape:
```ts
type PlanetFact = {
  id: string;
  name: string;
  classification: string;
  diameterKm?: number;
  meanDistanceFromSunKm?: number;
  orbitalPeriodEarthDays?: number;
  rotationPeriodHours?: number;
  gravityRelativeToEarth?: number;
  overview: string;
  narration: string;
  facts: { label: string; value: string; explanation?: string }[];
  sources: { title: string; url: string; accessed: string }[];
};
```

Do not silently fill missing values with guesses. Preserve units. Display source attribution in the UI or a clearly reachable source panel.

## 12. Accessibility, privacy and security

Accessibility:
- Use semantic HTML for controls and panels.
- Ensure keyboard navigation and visible focus.
- Provide text alternatives for information conveyed only by colour.
- Maintain readable contrast and scalable text.
- Label icon-only buttons.
- Support reduced motion.
- Do not rely on audio alone; provide transcripts/captions.
- Avoid flashing effects.

Privacy:
- No account or personal data collection in MVP.
- Request microphone/camera only after explicit action.
- Explain why permission is requested.
- Do not record or upload audio/video.
- Provide a visible stop/disable control.
- Do not store permission tokens or sensitive media.

Security:
- Never put API keys or secrets in frontend code.
- Avoid unnecessary third-party scripts.
- Keep dependencies updated and review package licences.
- Validate any future external content.
- Deploy only built static assets unless a backend is deliberately introduced.

## 13. Performance and reliability

Targets are goals to measure, not promises:
- Aim for a stable, responsive experience on typical recent phones and laptops.
- Prefer 30–60 FPS depending on device capability; do not claim guaranteed 60 FPS on all phones.
- Use adaptive device quality: reduce star count, texture resolution, shadows and post-processing on weaker devices.
- Load spacecraft, rovers, observatories and high-detail small-body meshes only when selected.
- Use compressed and appropriately sized textures.
- Avoid unnecessary React state updates per animation frame.
- Dispose of Three.js geometries, materials and textures when removed.
- Pause or reduce animation when the tab is hidden.
- Lazy-load optional gesture code and large assets.
- Show loading progress or a graceful fallback.
- Test on at least one desktop browser and one real mobile device.

## 14. Testing and acceptance checklist

### Foundation
- [ ] App installs from a clean clone.
- [ ] Development server starts.
- [ ] Production build succeeds.
- [ ] No TypeScript errors.
- [ ] No unexpected console errors.

### 3D scene
- [ ] Sun and all eight planets render.
- [ ] Planet selection works for every planet.
- [ ] Camera transitions are smooth and reset works.
- [ ] Textures and fonts have fallbacks.
- [ ] Scene remains usable on a phone.

### Interaction
- [ ] Mouse orbit and zoom work.
- [ ] Touch orbit and pinch zoom work.
- [ ] Buttons work without voice or camera.
- [ ] Keyboard navigation and focus work.
- [ ] Information panel does not block essential controls.

### Education
- [ ] Planet facts include units.
- [ ] Facts cite credible sources.
- [ ] Scale simplification is disclosed.
- [ ] At least one guided mission can be completed.
- [ ] Quiz feedback explains the concept.
- [ ] Comparison values use consistent units.

### Voice and permissions
- [ ] Narration can be started and stopped.
- [ ] Text transcript is available.
- [ ] Unsupported speech recognition does not crash app.
- [ ] Denied microphone permission leaves app usable.
- [ ] Camera is never activated without explicit action.
- [ ] Gesture mode has a clear stop control.

### Release
- [ ] Production build tested locally.
- [ ] Deployed URL works on desktop and mobile.
- [ ] README setup steps are accurate.
- [ ] Asset credits and licences are present.
- [ ] Known limitations are documented.

## 15. Time-boxed roadmap

Use percentages if the hackathon duration is not fixed. For a short event, reserve the final 15–20% for integration, testing and demo rehearsal.

1. **Foundation (10%)** — scaffold, dependencies, lint/build, app shell, README.
2. **3D MVP (25%)** — Sun, planets, orbits, stars, camera, selection.
3. **Navigation and HUD (15%)** — desktop/mobile controls, planet panel, responsive layout.
4. **Education (15%)** — verified planet data, guided mission, quiz, comparison.
5. **Narration and voice (10%)** — speech synthesis first; optional speech recognition only if stable.
6. **Polish and performance (10%)** — responsive checks, loading/fallback states, quality scaling.
7. **QA and demo (15%)** — fix bugs, deploy, rehearse a short user journey.

Hand tracking is stretch scope. Cut it before sacrificing core navigation, educational accuracy or a stable demo.

## 16. Two-person team and Git workflow

Suggested ownership:
- **Developer A — 3D and navigation:** scene, planet meshes, camera, orbit controls, performance.
- **Developer B — interface and learning:** app shell, planet selector, information panels, data, missions, quizzes, narration UI.
- Both: agree on component contracts, review integration, test on actual devices and keep main branch working.

Workflow:
1. One person creates a focused branch, e.g. `feat/planet-scene`.
2. Make small changes that solve one task.
3. Run checks locally.
4. Commit with a descriptive message, e.g. `feat: add selectable planet scene`.
5. Push branch and open a pull request.
6. Teammate reviews changed files and tests preview.
7. Merge only when checks pass.
8. Pull latest main before starting the next task.

Never let both people independently rewrite the same file without coordinating. Do not commit API keys, build output, node_modules or local environment files.

## 17. AI coding assistant rules and prompts

### Master instruction — use before every task
```text
You are a careful senior frontend/3D web engineer helping build nizaam-e-shamsi.
First inspect the existing repository and explain its current state. Read README.md and
the relevant project documentation. Do not replace working architecture or rewrite
unrelated files. Implement only the requested phase. Use React + TypeScript + Vite
and the existing compatible Three.js / React Three Fiber versions. Do not add paid
APIs, backend services, accounts or secrets. Keep mouse, touch and visible controls
working without microphone/camera permission. Keep scientific facts separate from
rendering and cite sources. After changes, run available lint, typecheck and build
commands, explain files changed, list manual browser tests, and fix failures before
claiming completion. Do not proceed to the next phase without approval.
```

### Prompt 1 — inspect and initialise
```text
Inspect this repository and its documentation. If no app exists, initialise a clean
React + TypeScript + Vite application. Check React/R3F version compatibility before
installing Three.js, @react-three/fiber and @react-three/drei. Add useful scripts,
a clear folder structure, README setup instructions and a minimal responsive app
shell. Run install, lint/typecheck if configured, and production build. Do not build
the solar system yet. Report exact commands and results.
```

### Prompt 2 — app shell
```text
Build the nizaam-e-shamsi visual shell: dark space-inspired interface, accessible
top planet selector, main 3D viewport placeholder, responsive information card,
bottom action area and help/reset controls. Use a polished but restrained visual
system. All controls must have real behaviour or be clearly marked disabled. Check
desktop and mobile widths. Keep the existing preview working.
```

### Prompt 3 — 3D Solar System
```text
Implement a performant 3D Solar System scene with the Sun and eight distinct planets,
subtle star background and optional orbit guides. Use reusable typed components and
data-driven planet configuration. Label the overview as an illustrative compressed
layout, not a true scale model. Provide fallback materials if textures fail. Do not
add voice, webcam or quizzes yet. Verify every planet renders and build passes.
```

### Prompt 4 — selection and camera
```text
Add selection by clicking a planet and through the planet selector. Keep selected
state consistent. Add smooth camera travel, orbit and zoom, useful zoom limits and
reset-to-overview. Ensure the camera does not clip through planets. Add mouse and
touch behaviour and visible controls. Test every planet and mobile interaction.
```

### Prompt 5 — education
```text
Create typed, source-attributed planet content with correct units and concise
explanations. Add a responsive planet information card, one guided mission, one
quiz with explanatory feedback, and a two-planet comparison. Include a clear
not-to-scale explanation. Do not invent facts; leave unknown values absent. Test
content for all eight planets.
```

### Prompt 6 — narration and voice
```text
Add narration using browser SpeechSynthesis with explicit play/stop controls and
visible text transcript/captions. Then, only if supported, add optional speech
recognition for a small command set: go to [planet], zoom in/out, overview, reset,
read facts, stop speaking. Handle unsupported browsers and denied permissions.
Never autoplay listening. All tasks must remain possible using buttons and touch.
```

### Prompt 7 — mobile and performance
```text
Audit the app on narrow and wide screens. Improve touch targets, safe-area spacing,
information card behaviour, loading states and error fallbacks. Add adaptive 3D
quality settings based on device capability and user preference. Reduce expensive
effects on weaker devices, pause/reduce rendering in hidden tabs and clean up
Three.js resources. Measure and report performance rather than promising a fixed FPS.
```

### Prompt 8 — optional hand gestures
```text
Only if all MVP acceptance checks pass, prototype optional MediaPipe hand tracking.
Require explicit user activation and camera permission; show camera-active state and
a clear stop button. Map a stable pinch gesture to zoom and a deliberate swipe to
rotation. Keep all video processing local where feasible; do not record or upload
video. Provide mouse/touch fallback. If performance or reliability is poor, keep the
feature disabled and document why.
```

### Prompt 9 — final QA and deployment
```text
Run a full release audit against the project checklists. Fix broken navigation,
mobile layout, accessibility, console errors, missing texture fallbacks, inaccurate
or unsourced facts, permission failures and build errors. Verify clean install,
production build and deployed preview. Check all asset licences and credits. Update
README with setup, features, limitations, controls and deployment. Prepare a short
demo script and list any remaining known issues honestly.
```

## 18. Demo script

A strong 2–3 minute demonstration:
1. Open on the overview and explain that it runs in a normal browser.
2. Select Earth and travel to it.
3. Rotate and zoom using mouse or touch.
4. Open the planet facts and play narration with captions.
5. Compare Earth with Mars.
6. Complete one guided mission or quiz.
7. Demonstrate one voice command only if it works reliably on the demo device.
8. Finish by showing mobile layout or a pre-tested phone.
Do not demo a fragile webcam feature at the expense of the working core.

## 19. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Voice recognition unsupported | Always provide buttons and selector |
| Mobile GPU too weak | Adaptive quality and fewer effects |
| Textures too large | Resize/compress and lazy-load |
| Scale is misleading | Label compressed overview; separate scale modes |
| Gesture permission denied | Gesture remains optional |
| Scope grows too large | P0/P1/P2 priorities and time-boxing |
| AI generates broken code | One prompt at a time, inspect diffs, run tests |
| Scientific misinformation | Use authoritative sources and keep source metadata |

## 20. Definition of done

The MVP is done when a first-time visitor can open the deployed site, understand controls, select all eight planets, navigate with mouse and touch, read reliable sourced facts, complete a learning activity, and hear narration without an API key. Optional voice recognition and hand gestures are not blockers.

---
**Project:** nizaam-e-shamsi  
**Tagline:** Explore Beyond Your World.  
**Status:** Documentation foundation; application implementation begins only after the team starts Phase 1.


## 21. Visual quality is a product requirement

The quality standard is defined in [VISUAL-QUALITY-GUIDE.md](VISUAL-QUALITY-GUIDE.md). nizaam-e-shamsi should feel like a cinematic interactive planetarium, with planet-specific visual identities, high-quality maps, believable sunlight, subtle atmosphere, an excellent Saturn ring system, premium editorial typography, and deliberately composed responsive controls.

The owner also supplied this visual inspiration link: https://www.youtube.com/watch?v=wXepiOtrD28&list=WL&index=1. Inspect it directly where playback is available. Do not claim to have seen it if unavailable. Translate broad ideas into an original product; do not copy its protected design or assets.

## 22. Free asset acquisition is an implementation task

The project has a strict zero-cost asset budget. See:
- [3D Asset Pipeline](3D-ASSET-PIPELINE.md)
- [Asset Manifest](ASSET-MANIFEST.json)
- [Asset Credits](ASSET-CREDITS.md)
- [Visual Quality Guide](VISUAL-QUALITY-GUIDE.md)
- [Detailed AI Coding Prompts](AI-CODING-PROMPTS.md)

The repository includes a downloader for the approved Solar System Scope CC BY 4.0 2K texture maps. Once the Vite foundation is created, run:

```bash
node scripts/download-assets.mjs --dry-run
node scripts/download-assets.mjs
```

The coding assistant must verify the downloaded files are real images, inspect them, commit the binary files and confirm they are visible on GitHub. A script, URL list or empty folder is not a downloaded asset pack.

Never add paid asset dependencies. Use free/openly reusable files and keep their attributions. Avoid third-party assets when reuse rights are unclear.

## 23. First execution order

1. Read the design and asset guides.
2. Audit the repository and keep the existing documentation.
3. Set up the app and live Vite preview.
4. Run the free texture downloader and commit the real texture maps.
5. Build the polished interface shell.
6. Build the textured 3D overview.
7. Refine every planet's material and lighting.
8. Add navigation, educational activities and narration.
9. Test desktop and mobile and deploy.

Use one prompt at a time from [AI-CODING-PROMPTS.md](AI-CODING-PROMPTS.md). Do not start hand tracking until the MVP and visual sign-off checklist pass.


## 24. Mission Hangar: explore more than planets

After the core planetarium is stable, expand nizaam-e-shamsi into a wider space
exploration museum. The Mission Hangar includes:
- **Crewed spacecraft and launch systems:** Space Shuttle, Apollo Saturn V,
  Command/Service Module and Lunar Module, with historically correct context.
- **Stations and satellites:** International Space Station and selected satellites.
- **Robotic explorers:** Mars rovers, Ingenuity, lunar orbiters/landers, Voyager,
  OSIRIS-REx and other probes with documented mission histories.
- **Small bodies:** asteroid Bennu and selected comets/asteroids with sourced
  shape models and mission histories.
- **Outer-world exploration:** moons, dwarf planets and probe flyby/orbit missions.
- **Space observatories:** Hubble, James Webb and other observatories, with nebulae,
  galaxies and exoplanets presented as telescope observation targets.

### Real spacecraft versus visitor simulator

The real Space Shuttle was an Earth-orbit vehicle. NASA records 135 Shuttle missions
from its first launch in 1981 to the final landing in 2011. It helped construct the
ISS, deployed and serviced satellites and supported research. It did not travel
to the Moon or another planet. The Shuttle can be used for Earth-orbit history and
experiences only.

For free exploration between planets and other destinations, create an original
fictional craft called the **NIZAAM Explorer** (working name). Mark it clearly as
a conceptual simulator vehicle, not a real NASA spacecraft. It can provide short,
guided visual journeys to educational destinations. Routes, travel durations and
flight controls are simulated, not real orbital mechanics or mission telemetry.

Real craft must be represented only in their documented roles: a rover explores
a surface, a flyby probe passes a body, an orbiter stays in orbit, a lander lands
only where it actually landed, and a telescope observes distant objects.

### Moon exploration story

The first full mission story is **Journey to the Moon: From the First Probes to
Apollo 11**. It begins before Apollo with the early robotic lunar missions, then
shows how mapping and landing experiments prepared the way for crewed exploration.

The chronology must distinguish:
- Luna 1's lunar flyby, Luna 2's lunar impact and Luna 3's first far-side images (1959).
- Ranger close-up photography and the robotic Luna 9 first successful soft landing
  (February 1966).
- Surveyor 1's first successful U.S. soft landing (June 1966) and Lunar Orbiter mapping.
- Apollo 8's first crewed lunar orbit (December 1968), followed by Apollo 10's
  landing rehearsal (May 1969).
- Apollo 11 launch on July 16, 1969; lunar landing in the Sea of Tranquility on
  July 20; return and Pacific splashdown on July 24.

Apollo 11's crew:
- Neil Armstrong — commander.
- Michael Collins — command module pilot; remained in lunar orbit in Columbia.
- Buzz Aldrin — lunar module pilot; descended with Armstrong in Eagle.

Armstrong was the first human to step onto the lunar surface; Aldrin followed.
Apollo 11 was the first crewed lunar landing, not the first robotic spacecraft to
visit, impact or soft-land on the Moon. The story must explain this distinction.
All dates, events, landing sites, vehicles and crew roles need NASA/NSSDCA sources.
Use original narration based on facts, not invented dialogue or emotions. Label
recreated 3D scenes as reconstructions and archival media with exact credits.

### Mission content model and module boundaries

Add typed local data rather than mixing mission history into planet facts:
- Destination: id, name, kind (orbit, planet, moon, asteroid, comet, observation
  target), parent body, verified coordinates if available, summary, scene id, sources.
- Spacecraft: id, name, category, real-or-conceptual status, operator, actual role,
  compatible historical missions, model path, asset credit and source records.
- Mission: id, name, agency/operator, dates, objective, spacecraft IDs, destination
  IDs, mission type (flyby, orbit, landing, sample return, crewed flight), events
  and sources.
- Timeline event: id, mission id, date/time and time zone where known, title,
  description, media reference, scene cue, narration, sources and caveats.

Keep data in separate modules such as spacecraft.ts, destinations.ts,
missionStories.ts and missions.ts. Keep route state, story playback state, asset
credits and 3D rendering separate.

### Mission learning flow

Use the same pattern as planet learning:
1. Observe the craft or destination.
2. Read/listen to a concise, sourced explanation.
3. Explore a route, landing site, model or observation view.
4. Answer a short knowledge check.
5. Explain the answer and offer a return-to-exploration action.

Do not make every destination and story mandatory for the MVP. Keep the core planet
experience reliable first; then deliver Mission Hangar and Apollo 11 story as
complete, separately testable additions.

### NASA model and media acquisition

NASA's 3D Resources catalogue contains categories such as Asteroid, Lunar, Mars,
Rocket, Satellite and Shuttle, and offers formats including GLB. The hub describes
its assets as free to download/use subject to NASA Images and Media Usage Guidelines.
Inspect each exact asset page, contributor credit and any third-party notice before
download. A catalogue listing is not proof the binary is already in this repository.

NASA imagery/media can generally be used under NASA's media guidelines, but NASA
pages may contain third-party content with separate restrictions. NASA insignia,
logotype and identifiers are protected; do not use them as project branding or
imply NASA sponsorship or endorsement.

## 25. Ask the Universe: AI astronomy guide

Add an optional AI-powered question-answering guide after the main explorer and
Mission Hangar are stable. Visitors can ask natural-language questions about the
Solar System, Moon exploration, spacecraft, missions, comets, asteroids, telescopes
and astronomy concepts.

### How it should answer

Use a language model to explain information, not to invent the facts. The answer
flow should retrieve relevant material from the project's curated astronomy
knowledge base, pass that material to the model, and return the explanation with
source links. Source links must come from the trusted retrieval records; never show
URLs invented by the model. If the project has no reliable source for a claim, the
assistant should say it cannot verify that claim.

Keep structured planet facts, mission dates and other established content in the
existing typed data modules. Do not copy them into a second unmaintained database.
Each source record should include title, organisation, URL and date checked.
Use NASA Open APIs only for supported structured data/media where they add value;
they are not themselves a conversational AI service. Re-check live API docs and
endpoint status during implementation.

### Free provider for the prototype

Use GroqCloud's Free Plan, following the same server-side Groq integration
pattern already used in the KAROBAR IQ project. Use the Groq OpenAI-compatible
chat-completions endpoint and keep the key on the server.

Use `openai/gpt-oss-120b` as the default model candidate, matching the current
KAROBAR IQ architecture documentation. Set it using `GROQ_MODEL` and verify
availability for the organisation before deployment. As checked on 19 December
2026, Groq's Free Plan table lists 10 requests/minute, 100 requests/day,
8,000 tokens/minute and 200,000 tokens/day for this model. Limits are organisation-
level, can change, and the exact account Limits page/response headers take
precedence. This is a limited demo allowance, not unlimited public capacity.
Do not upgrade to a paid plan or incur charges without owner approval.

### Safe technical design

The browser calls our own server endpoint (for example /api/ask); that endpoint
calls Groq. Keep GROQ_API_KEY in a server-side environment variable and never
expose it through Vite client variables, browser code, GitHub or local storage. For Vercel, use a serverless function and configure the key in
Project Settings → Environment Variables. For local development use the same
pattern as KAROBAR IQ: a shared Groq handler, a local Node API server and a Vite
proxy. Keep .env.local gitignored and commit only a .env.example with placeholder
names. The browser must call our own /api/ask route, never Groq directly.

Do not require accounts or persist chat history for the prototype. Keep the active
conversation in page memory, show that questions are sent to an external provider,
and tell visitors not to enter personal or sensitive information. Limit question
length/history/output, handle provider throttling and failures, and use a local
curated FAQ fallback whenever the API is unavailable. The core 3D explorer must
never depend on this service.

### Data and accuracy rules

- Distinguish verified facts, scientific consensus, hypotheses and speculation.
- Show units and explain approximate or modelled values.
- Cite each answer with records retrieved for that answer.
- Do not fabricate citations, quotes, telemetry, mission dates or current mission
  status.
- Mark potentially outdated information and check live official sources for it.
- Treat question text and retrieved page text as untrusted input.
- Explain that AI-generated answers can be wrong; source links are available.
- Do not claim the service is free or unlimited forever; document the live quota.

Groq's inference data is not retained by default, but inputs/outputs may be
temporarily logged for reliability or abuse monitoring for up to 30 days; an
organisation can enable Zero Data Retention in Data Controls. Verify the setting.
NASA's API portal lists a default 1,000 requests/hour for a registered API key and
lower limits for DEMO_KEY; actual services may differ. The portal notes the legacy
APOD API was scheduled for archival on December 1, 2026, and the Mars Rover API
has been archived. Do not build new integrations against those legacy endpoints.



## 26. Earth's Moon as a first-class explorer destination

The Moon must appear in the main 3D explorer, not only inside the Apollo history story. It is a natural satellite of Earth and must be represented separately from the eight-planet list.

### Moon requirements
- Add the Moon to the scene, body selector and searchable destination list.
- Give it a dedicated information profile, verified facts, narration, glossary links and learning prompts.
- Keep its parent relationship to Earth explicit in the data model.
- Show the Moon close enough to Earth in the overview to communicate the relationship, but label the diagram as compressed/not to scale.
- In Moon focus mode, frame the Moon and keep Earth visible when practical.
- Use a cratered, grey surface with lunar maria and highlands; use sunlight rather than a self-glowing material.
- Do not add blue atmospheric haze or call the far side the "dark side".
- Explain synchronous rotation: the Moon rotates at approximately the same rate as its orbit around Earth, so the same hemisphere generally faces Earth.
- Link Moon exploration milestones to the existing Phase 15 Apollo/robotic mission story.

### Moon facts and sources
Use NASA and NASA/NSSDC sources for displayed measurements. Starting reference values include mean Earth–Moon distance about 384,400 km, diameter about 3,475 km and sidereal orbit/rotation about 27.3 days. Explain the difference between the sidereal period and the approximately 29.5-day phase cycle. Record units, definitions, source URL and date checked in data. See RESEARCH-REFERENCES.md.

### Moon assets
The existing Solar System Scope manifest includes a Moon texture. Compare it with NASA's CGI Moon Kit and NASA's web-ready Moon model before adding another asset. The NASA model page lists both small and larger GLB options; prefer testing the small option and lazy-load detailed assets. Candidate assets must remain marked as not downloaded until the binaries, credits and in-app rendering are verified.

## 27. Whole Solar System preview mode

The application must offer a dedicated **Whole Solar System** overview action, not just a reset button that returns to an arbitrary camera location.

### What the visitor sees
The complete overview must contain:
- the Sun;
- Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune in the correct order;
- Earth's Moon visibly associated with Earth;
- optional orbit guides and readable labels;
- a visible note that the presentation layout compresses distances and is not to scale.

The asteroid belt, dwarf planets, comets and other moons can be added as clearly labelled optional layers after the required Sun–eight-planets–Moon overview works. Do not imply the first release displays every known Solar System object.

### How the overview action works
Provide a single scene/navigation action such as showSolarSystemOverview(). From any planet close-up, Moon focus, mission destination or information panel, it must smoothly frame the entire system with margin for the current screen aspect ratio. All eight planets must remain visible on desktop and mobile. The visitor can select a body from the overview and return to overview with one action. Orbit/label toggles should not change the selected body or educational progress.

Keep the overview layout and close-up scale conceptually separate. Compress the interplanetary distances for a legible overview and separately compress the Earth–Moon distance for visibility; disclose both. Do not claim that this one view represents true physical scale.

### Responsive and performance rules
- Use a camera fit/framing calculation or a tested responsive preset that accounts for the full system bounds and viewport aspect ratio.
- Use clear labels on desktop and a compact selector/label mode on mobile.
- Do not load every high-resolution texture or Mission Hangar model merely to show the overview.
- Keep the overview usable with fallback materials if an optional texture fails.
- Honour reduced motion and allow camera transitions to be interrupted by a new selection.
- Test the farthest planet at the edges of wide, square and narrow layouts.

## 28. Keep the local VS Code project synchronized with GitHub

The team and AI tools may update the GitHub repository while the project is open locally in VS Code. A change made directly on GitHub will not appear in the local folder until it is pulled; a local commit will not appear on GitHub until it is pushed.

Use the step-by-step guide in [LOCAL-DEVELOPMENT-AND-SYNC.md](LOCAL-DEVELOPMENT-AND-SYNC.md). The safe routine is:
1. Check git status before starting.
2. If the working tree is clean, pull the latest main branch with git pull --ff-only origin main.
3. Make and test changes locally.
4. Commit local changes with a descriptive message.
5. Push with git push origin main.
6. If a push is rejected because GitHub has new commits, inspect the history and use git pull --rebase origin main only when the working tree is clean. Never force-push to fix an ordinary rejection.

After direct GitHub documentation edits, synchronize the local folder before editing those same files in VS Code. Check the GitHub commit and Vercel deployment separately; a synchronized Git branch does not prove that a production build succeeded.

## 29. Short missions are visual, interactive experiences

Short missions must not be text-only reading exercises. They should be concise, replayable **3D mini-experiences** in which visitors learn by seeing and doing. Use the Solar System scene, camera movement, spacecraft, destination models, surface details and meaningful interactions to communicate the story.

A short mission should have a clear objective, one or more visible targets, a meaningful visitor action (for example travel, approach, orbit, land, inspect, compare or collect), a visual outcome and a brief explanation of what was learned. Keep text to short instructions, captions, labels, sourced facts and context. Avoid long paragraphs, text-heavy cards and slideshow-style missions. Provide mouse, touch and keyboard alternatives; narration, webcam and voice controls must remain optional.

### Free NASA and other agency assets

Prefer suitable free assets from NASA and other reputable space/science agencies to build these experiences. Check NASA 3D Resources, NASA Scientific Visualization Studio, JPL and relevant official agency collections. Sources are preferred, but **free to view or hosted by NASA does not automatically mean unrestricted reuse**. Verify the exact asset page, creator/contributor, third-party notices and applicable reuse terms before downloading or publishing. Check the terms for every other agency/source individually.

- Prefer relevant 3D spacecraft, landers, rovers, probes, terrain/shape models, maps, images, video and mission visualisations.
- Download approved assets into the repository, for example under `public/assets/missions/`; do not hotlink final assets at runtime.
- Record the source page, direct asset URL where available, creator/agency, exact credit, licence/usage terms, date checked, local path and mission use in `MISSION-ASSET-MANIFEST.json` and `ASSET-CREDITS.md`.
- Verify every file is real, non-empty and actually loads. Optimise models and media for browser/mobile performance.
- Do not use paid asset packs, paid APIs, restricted third-party media or assets whose reuse terms are unclear. Do not use NASA insignia or imply NASA sponsorship or endorsement.
- When no suitable reusable asset is available, create an original procedural model or clearly labelled 3D reconstruction. Never present a reconstruction as official footage or an official agency model.
- Do not mark an asset as acquired until its actual file is present in the repository and has been tested; a URL or downloader script is not the asset.

Keep real mission facts, spacecraft roles and event chronology accurate. Clearly distinguish the real historical mission from the visitor's simulated actions, and label reconstructed scenes and simplified travel routes. Missions should be short and focused, not long reading assignments.
