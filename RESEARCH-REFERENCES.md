# Research References

These references are the starting point for implementation and scientific content. Check current documentation and browser compatibility at implementation time.

## Technical documentation
- React: https://react.dev/learn
- Vite: https://vite.dev/guide/
- Three.js: https://threejs.org/docs/
- React Three Fiber introduction and version guidance: https://r3f.docs.pmnd.rs/getting-started/introduction
- Drei: https://drei.docs.pmnd.rs/
- MDN Web Speech API: https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API
- MDN SpeechRecognition: https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition
- MDN SpeechSynthesis: https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis
- MDN MediaDevices getUserMedia: https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
- MediaPipe Hand Landmarker for Web: https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web
- Vercel Vite deployment: https://vercel.com/docs/frameworks/frontend/vite
- GitHub Docs: https://docs.github.com/

## Astronomy and education
- NASA Solar System Exploration: https://science.nasa.gov/solar-system/
- NASA Solar System facts: https://science.nasa.gov/solar-system/planets/
- NASA missions: https://science.nasa.gov/solar-system/missions/
- NASA Solar System Exploration multimedia: https://solarsystem.nasa.gov/
- International Astronomical Union: https://www.iau.org/
- IAU resolutions and definitions: https://www.iau.org/public/themes/pluto/

## Content research rules
For every numeric value displayed in the app, record the source URL, date checked, unit, and definition. Distinguish mean distance from instantaneous distance; rotation from revolution; diameter definitions; and illustrative artwork from actual imagery. If sources disagree or a value depends on a convention, document the convention instead of silently selecting a number.

## Platform limitations to verify
Speech recognition support varies by browser and may require a vendor-prefixed implementation. Speech synthesis availability is broader but voices differ by device. Camera access requires a secure context (HTTPS or localhost) and explicit user permission. Always verify these APIs on the actual demo devices.


## Free planet visual assets (checked 19 December 2026)

### Solar System Scope textures

- Texture page: https://www.solarsystemscope.com/textures/
- Direct download base: https://ssi.solarsystemscope.com/textures/download/
- Licence: Creative Commons Attribution 4.0 International (CC BY 4.0).
- Licence text: https://creativecommons.org/licenses/by/4.0/
- Required credit: "Planetary texture maps: Solar System Scope (solarsystemscope.com), CC BY 4.0."

The provider states that textures are equirectangular maps for 3D rendering, based on NASA elevation and imagery data. Its notes state some gaps are filled with fictional terrain, colours are somewhat enhanced, and outer-planet maps are representative because gas-giant atmospheres change. Use them as educational visualisation textures, not scientific measurement data. Display the attribution in the app credits.

### NASA 3D models

- 3D Resources: https://science.nasa.gov/3d-resources/
- Media usage guidelines: https://www.nasa.gov/nasa-brand-center/images-and-media/

NASA's 3D Resources page says listed models are free to download and use, subject to the NASA media guidelines. Inspect each model's individual page, creator and third-party notices before bundling. Do not use NASA insignia or imply endorsement.

### Owner's visual inspiration

- https://www.youtube.com/watch?v=wXepiOtrD28&list=WL&index=1

This is the project owner's supplied visual reference. Inspect the video directly if playback is available; do not infer its exact content from the URL alone.

## Asset acquisition scripts in this repository

- `ASSET-MANIFEST.json`: exact starter texture filenames and metadata.
- `scripts/download-assets.mjs`: Node.js 18+ script to download the Solar System Scope texture set into `public/assets/textures/`.
- `ASSET-CREDITS.md`: human-readable required attribution and caveats.
