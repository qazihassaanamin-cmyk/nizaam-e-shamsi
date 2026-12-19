# AI Coding Prompt Pack — NIZAAM-E-SHAMSI

Use these prompts sequentially. Give the coding assistant one prompt at a time. Do not proceed until the current phase works in the browser and its checks pass.

## Before every prompt: master rules

You are a careful senior frontend/3D web engineer helping build NIZAAM-E-SHAMSI. Inspect the existing repository before editing. Read README.md and MASTER-HANDBOOK.md. Do not rewrite unrelated files or replace working architecture. Implement only the requested phase. Use React + TypeScript + Vite and compatible installed Three.js / React Three Fiber versions. No paid APIs, secrets, backend or account system for MVP. Mouse, touch and visible controls must work without microphone/camera permission. Keep facts separate from rendering and cite sources. Run available lint, typecheck and production build; explain files changed and manual tests. Fix failures before claiming completion. Do not start the next phase without approval.

## 01 — Initialise repository

Inspect this repository and its documentation. If no app exists, initialise a clean React + TypeScript + Vite app. Check React/R3F major-version compatibility before installing Three.js, @react-three/fiber and @react-three/drei. Add useful scripts, a clear folder structure, README setup instructions and a minimal responsive app shell. Run install, lint/typecheck if configured, and production build. Do not build the Solar System yet. Report exact commands and results.

## 02 — App shell and visual design

Build the NIZAAM-E-SHAMSI visual shell: dark space-inspired interface, accessible top planet selector, main 3D viewport placeholder, responsive information card, bottom action area and help/reset controls. Use a polished but restrained visual system. All controls must have real behaviour or be clearly marked disabled. Check desktop and mobile widths. Keep the preview working.

## 03 — 3D Solar System

Implement a performant 3D scene with the Sun and eight distinct planets, subtle star background and optional orbit guides. Use reusable typed components and data-driven planet configuration. Label the overview as an illustrative compressed layout, not a true scale model. Provide fallback materials if textures fail. Do not add voice, webcam or quizzes yet. Verify every planet renders and build passes.

## 04 — Selection and camera navigation

Add selection by clicking a planet and through the planet selector. Keep selected state consistent. Add smooth camera travel, orbit and zoom, useful zoom limits and reset-to-overview. Ensure the camera does not clip through planets. Add mouse and touch behaviour and visible controls. Test every planet and mobile interaction.

## 05 — Educational experience

Create typed, source-attributed planet content with correct units and concise explanations. Add a responsive planet information card, one guided mission, one quiz with explanatory feedback, and a two-planet comparison. Include a clear not-to-scale explanation. Do not invent facts; leave unknown values absent. Test content for all eight planets.

## 06 — Narration and voice commands

Add narration using browser SpeechSynthesis with explicit play/stop controls and visible text transcript/captions. Then, only if supported, add optional speech recognition for a small command set: go to [planet], zoom in/out, overview, reset, read facts, stop speaking. Handle unsupported browsers and denied permissions. Never autoplay listening. All tasks must remain possible using buttons and touch.

## 07 — Mobile and performance

Audit the app on narrow and wide screens. Improve touch targets, safe-area spacing, information card behaviour, loading states and error fallbacks. Add adaptive 3D quality settings based on device capability and user preference. Reduce expensive effects on weaker devices, pause/reduce rendering in hidden tabs and clean up Three.js resources. Measure and report performance rather than promising a fixed FPS.

## 08 — Optional hand gestures

Only if all MVP acceptance checks pass, prototype optional MediaPipe hand tracking. Require explicit user activation and camera permission; show camera-active state and a clear stop button. Map a stable pinch gesture to zoom and a deliberate swipe to rotation. Keep video processing local where feasible; do not record or upload video. Provide mouse/touch fallback. If performance or reliability is poor, keep the feature disabled and document why.

## 09 — Final QA and deployment

Run a full release audit against MASTER-HANDBOOK.md. Fix broken navigation, mobile layout, accessibility, console errors, missing texture fallbacks, inaccurate or unsourced facts, permission failures and build errors. Verify clean install, production build and deployed preview. Check all asset licences and credits. Update README with setup, features, limitations, controls and deployment. Prepare a short demo script and list remaining known issues honestly.

## After every phase — required checklist

- [ ] Read the relevant handbook section.
- [ ] Confirm the AI inspected the existing code before editing.
- [ ] Review every changed file and reject unrelated rewrites.
- [ ] Keep the Vite preview running and inspect the actual browser.
- [ ] Test the feature manually on desktop and, where relevant, a real phone.
- [ ] Run lint, typecheck and production build (or document missing scripts).
- [ ] Check existing features still work.
- [ ] Fix errors before proceeding.
- [ ] Commit the working phase with a descriptive message.
- [ ] Tell the teammate what changed and what to pull/test.

## Demo script (2–3 minutes)

1. Open the Solar System overview and say it runs in a normal browser.
2. Select Earth and travel to it.
3. Rotate and zoom with mouse or touch.
4. Open planet facts and play narration with captions.
5. Compare Earth with Mars.
6. Complete one guided mission or quiz.
7. Demonstrate one voice command only if it works reliably on the demo device.
8. Show the mobile layout or a pre-tested phone.
Do not demo fragile webcam features at the expense of the working core.
