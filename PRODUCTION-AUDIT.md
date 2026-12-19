# Production audit — core explorer

**Reviewed:** GitHub main `851bc486d237dc6a1e300c6a3aa7031e8780a205`, 19 December 2026. This audit is based on the committed source, not any uncommitted files in a developer's Windows worktree. Proposed fixes are isolated from `main` for review.

## Strengths

- Feature-oriented React/TypeScript modules separate the scene, education, speech, and gesture logic.
- The Three.js scene and MediaPipe module load separately; camera access is opt-in, and ordinary navigation remains available.
- Planet textures, quality profiles, and asset attributions are explicit. All 41 tracked texture files exist in GitHub, and every entry in `ASSET-MANIFEST.json` has a matching path.
- Narration uses a server-side Groq proxy, input bounds, a voice allowlist, and browser fallback. Educational data is separate from visual state.

## Problems corrected in the audit patch

| Severity | Finding | Resolution |
| --- | --- | --- |
| High | A canceled camera setup could release a newer setup's shared resources. Camera indication also waited for video playback. | Keep cleanup scoped to the canceled generation; display the camera status immediately after permission returns. Stop on hidden-tab transitions including setup. |
| Medium | Gesture baseline could be established from a moving hand; automatic recalibration did not update the UI. | Require steady position and pinch samples, reset swipe state and indicate recalibration. |
| Medium | Stale speech-recognition events could affect a newer session. App narration could be picked up as a voice command. | Guard event handlers by recognition session, abort cancellation, stop on hidden tabs, and separate narration playback from microphone listening. |
| Medium | Audio resume rejection could leave the UI stuck in a speaking state. | Cleanly stop that run and present a retry notice. |
| Medium | Mobile camera distance pushed planets into heavy fog, rendering the overview almost black. | Set fog distances appropriate for the mobile and desktop cameras. |
| Medium | Help's modal lacked keyboard focus management. | Focus the modal, trap Tab, close with Escape and restore focus. |
| Medium | Scale label could be hidden under the desktop panel or disappear during mobile focus. Voice feedback could overlap the mobile sheet. | Reposition persistent scale/voice labels and dismiss stale voice feedback. |
| Medium | `.env` files other than `.env.local` were not comprehensively ignored. | Ignore environment files except the checked-in example. |
| Low | The body index was static, manual orbit could compete with camera animation, and the narration route advertised only POST. | Keep the index synchronized, cancel camera animation on direct interaction and advertise GET and POST. |
| Process | No automated regression test suite or CI workflow; README described roadmap capabilities as available and recommended unsupported Node 18. | Add 12 offline regression tests and a CI workflow; correct documentation and recommend Node 22.12+. |

## Validation performed here

| Check | Result |
| --- | --- |
| Clean dependency installation from committed lockfile (`npm ci`) | Passed |
| `npm run lint` | Passed without warnings |
| `npm run typecheck` | Passed |
| `npm test` | 12 passed: nine voice destinations, overview/unknown commands, neutral and moving-hand calibration, pinch/swipe handling, quality selection, server request validation and mock Groq requests/errors |
| `npm run build` | Passed; existing Three.js chunk-size warning remains (about 719 KB minified) |
| `npm audit` | Registry reported 0 known vulnerabilities at time of audit; does not certify application security |
| Texture repository inventory | 41 committed files, no missing manifest entries; low and balanced-tier images retrieved and verified against Git blob hashes |
| Local Chromium browser preview | Canvas loaded; all nine voice destinations and overview worked with mocked recognition; old recognition events and cancel tested |
| Camera tests | No MediaPipe download at startup; simulated permission denial, camera indicators, immediate cancellation and rapid-restart ownership verified with synthetic camera streams |
| Keyboard help | Initial focus, focus trap, Escape, focus restoration passed |
| Local API | GET availability, missing-key POST (503), unsupported-method (405) passed |
| Responsive layout | Inspected overview screenshots at 1440×900, 1280×720, 390×844 and 360×800. No horizontal document overflow, all toolbar buttons within bounds, mobile fog issue corrected. |
| Education panel | All seven tabs opened with content in emulated mobile layout |
| Browser errors | No uncaught page errors or failed low-tier asset responses during the smoke test |

## Release gates and known limitations

- These are code and emulated-browser checks, not a physical-device certification. Test the microphone, actual speech recognition, MediaPipe landmark model downloads, real hand gestures and camera lifecycle on physical Android/iOS and desktop hardware. Synthetic camera setup tests do not establish actual inference accuracy or speed.
- The Groq provider itself was not called with a real key. Mocked speech requests and missing-key behavior are not live audio validation. The previously shared key should be revoked and replaced if that has not already happened.
- The public TTS proxy's per-process limiter and same-origin checks are not authentication or a global quota; enforce production rate limits and a spending cap before exposing a paid credential. Consider a curated-text/cache design as usage grows.
- The Three.js vendor chunk remains large. Evaluate startup and frame rate on real midrange phones and slower mobile networks; the software-rendered Chromium environment is not a performance benchmark. All quality-tier files are present in GitHub, but the browser smoke test specifically used low-tier textures.
- Complete the remaining Phase 13 checks: hands-on quiz/mission completion, detailed visual checks for each planet in every quality tier, physical touch behavior, cross-browser support, and deployed Vercel preview. Then commit a demo script and known-limitations checklist.
- The Moon explorer, spacecraft hangar and AI astronomy Q&A are later roadmap phases, not implemented capabilities in the reviewed source.

## Required checks for subsequent changes

Use Node.js 22.12+ (CI uses Node.js 24). Before merging changes, run:

```bash
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```

Then inspect the deployment preview at the four target viewport sizes. Verify real mic/camera permissions with ordinary mouse, keyboard and touch navigation still available. Do not merge a feature merely because the build passes.
