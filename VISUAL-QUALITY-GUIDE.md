# nizaam-e-shamsi — Visual Design & 3D Quality Bible

> **Release candidate update (2026-12-20):** Historical roadmap below is retained for project context. The current implementation retires the fictional Hangar flight; Apollo 11 is the single mission story. See [README](README.md) and [RELEASE-CHECKLIST](RELEASE-CHECKLIST.md) for the current behavior and test status.

> The visual standard for the product. Treat this as a production brief, not optional inspiration. A working feature that looks unfinished is not visually complete.

## 1. The ambition

Build a **cinematic interactive planetarium and digital space museum**, not a generic dashboard with a 3D canvas embedded in it.

The experience should feel:
- Vast, quiet, atmospheric and immersive.
- Scientifically grounded rather than fantasy or cartoon-like.
- Premium and editorial, like a high-quality science documentary.
- Clear and usable, even when the visuals are dramatic.
- Equally intentional on desktop and mobile.

The visual reference language is high-end space photography, observatory interfaces, planetarium projection, spacecraft mission control and refined editorial design. Use these as broad inspiration only. Do not copy another product's exact interface, art, logo or assets.

## 2. Non-negotiable visual rules

1. **No toy planets.** No flat single-colour spheres, emoji planets, low-resolution blurry maps, or random gradients pretending to be surface detail.
2. **No generic template UI.** Avoid default component-library dashboards, giant rounded cards everywhere, excessive pills, thick borders and random neon glows.
3. **The 3D scene is the hero.** UI supports exploration and should not consume the viewport.
4. **Each planet must be recognisable.** Its colour, atmosphere, surface character, rings, storm patterns and lighting must be distinct.
5. **Light must have a source.** The Sun is the primary light. Do not light every planet from all sides so they look like evenly illuminated toys.
6. **Depth, not clutter.** Use scale, contrast, atmospheric perspective, restrained particles and careful negative space.
7. **Motion has purpose.** Camera travel, orbit motion and panel transitions should feel calm, smooth and deliberate.
8. **Scientific truth is visible.** Label compressed scales, artistic representations and illustrative lighting honestly.
9. **Mobile is designed, not squeezed.** Recompose the interface and reduce expensive effects without deleting the experience.
10. **No asset without provenance.** Track its source, creator, licence/usage conditions, attribution and local path.

## 3. Brand and art direction

### Identity
- Product name: **nizaam-e-shamsi**
- Urdu: **نِظَامِ شَمْسِی**
- Tagline: **Explore Beyond Your World.**
- Voice: curious, confident, calm, intelligent and welcoming.
- Avoid childish language, exaggerated claims and noisy sci-fi jargon.

### Colour direction
Use a restrained dark observatory palette. Establish tokens in CSS variables rather than scattering hard-coded values.

| Token | Suggested value | Purpose |
|---|---|---|
| `--space-950` | `#050811` | Main background |
| `--space-900` | `#080F1C` | Secondary background |
| `--space-850` | `#0D1727` | Elevated panels |
| `--space-800` | `#122033` | Strong panel / hover |
| `--text-primary` | `#F4F7FB` | Main text |
| `--text-secondary` | `#AAB7C8` | Supporting text |
| `--text-muted` | `#718198` | Metadata |
| `--accent-cyan` | `#7EDCE8` | Navigation / focus accent |
| `--accent-amber` | `#E9B76A` | Sun / discovery / highlight |
| `--line-subtle` | `rgba(190,210,235,.13)` | Hairline dividers |

These are starting tokens, not a restriction on the real colours of planetary surfaces. Planet imagery should retain natural variation. Do not make every planet cyan or purple to match the interface.

### Typography
- Use one expressive display face for selected large titles and one highly readable sans-serif for interface text.
- Use a restrained number style for scientific data.
- Use a serif display face only if it remains legible and is locally available/licensed.
- Avoid tiny all-caps labels for paragraphs.
- Establish a type scale: display, page title, section title, body, caption, micro-label.
- Load fonts efficiently; always include system fallbacks.

### Surface language
- Prefer subtle translucent dark panels, fine borders, selective blur and gentle gradients.
- Blur should never reduce text contrast or force expensive rendering over the whole canvas.
- Use generous spacing, clear alignment and consistent corner radii.
- Use shadows sparingly. Avoid bright glows around every control.
- Use one strong primary action at a time.
- Icons should be consistent and accompanied by accessible labels where meaning is not obvious.

## 4. Experience composition

### Desktop starting composition
- Full-viewport scene with the solar system as the central visual.
- Small brand/navigation area at the top-left.
- Planet selector as a concise horizontal or compact navigational control.
- Contextual planet information panel docked to the right only when useful.
- Minimal bottom control strip: overview/reset, zoom, orbit/rotate, sound/narration and learning mode.
- Small status/help area for controls and scale disclaimer.
- Never obscure the selected planet with the information panel; shift the camera composition when a panel opens.

### Mobile starting composition
- Full-screen canvas with safe-area padding.
- Compact header and horizontally scrollable planet selector.
- Bottom-center floating voice control only if voice is available; never make it the only navigation.
- Compact planet sheet that can expand, collapse and scroll independently of the 3D view.
- Visible touch controls or gestures with a short onboarding hint.
- Ensure card scrolling does not accidentally rotate the scene.
- Use responsive breakpoints based on content fit, not device labels alone.

### Layout states to design
1. First visit / welcome.
2. Solar-system overview.
3. Planet selected and camera travelling.
4. Planet close-up / detail.
5. Information card expanded.
6. Learning mission active.
7. Compare two planets.
8. Narration playing / paused / stopped.
9. Voice listening / permission denied / unsupported.
10. Loading assets / texture failed / WebGL unavailable.
11. Mobile sheet expanded and collapsed.
12. Reduced-motion mode.

## 5. The visual hierarchy of the 3D scene

The viewer should immediately understand:
- What is the current focus?
- Where is the Sun?
- Which object is selected?
- How do I move?
- What can I learn here?

Create depth with layers:
1. Background: deep space gradient, extremely restrained distant stars.
2. Far layer: faint nebula/cloud forms only if they do not compete with the planets.
3. Main layer: Sun, planets and optional orbit guides.
4. Focus layer: selected planet with clear silhouette and surface detail.
5. Interface layer: subtle labels, callouts and HUD.

Avoid random star noise across every part of the screen. A star field should feel spacious, varied and intentional.

## 6. Planet visual identity brief

These are look-development targets. They do not authorise fabricating scientific surface details. Use maps from credible sources, state when an image is representative, and do not imply that gas-giant cloud bands are permanent surface geography.

### Sun
- Large luminous body with layered surface variation.
- Subtle granulation-like detail and restrained moving plasma treatment.
- Corona/glow should be layered and soft, not a huge opaque yellow halo.
- Sun remains the obvious light source in the scene.
- Avoid a flat yellow sphere or an aggressive lens flare that hides nearby planets.

### Mercury
- Rocky grey-brown world with visible crater relief and subtle ejecta variation.
- Rough, relatively dry appearance; hard light helps communicate crater geometry.
- No invented blue oceans or thick atmosphere.
- Keep craters visible at close-up without looking like random repeated bumps.

### Venus
- Dense, creamy yellow/ochre cloud envelope.
- Surface should be shown only in an explicitly labelled radar/topography or educational mode; do not pretend the visible cloud view is a normal surface photograph.
- Atmosphere should have depth, not a cartoon outline.
- Explain that the familiar visible appearance is dominated by clouds.

### Earth
- Rich blue oceans and varied land colours with a high-quality day map.
- Cloud layer is a separate, slightly offset translucent sphere with independent slow motion.
- Night-side city lights may appear only on the dark hemisphere and must not glow through daylight.
- Thin blue atmospheric rim / Fresnel glow, restrained.
- Optional polar ice and subtle specular response.
- Clouds should not look like a thick white plastic shell.

### Mars
- Rust/red-orange palette with varied dark volcanic and lighter dusty regions.
- Visible large-scale features such as Valles Marineris and major volcanic provinces only where source maps support them.
- Polar ice can be represented in a separate cap layer or texture if accurate.
- Avoid a uniform orange toy sphere.

### Jupiter
- Dense layered atmospheric bands with subtle turbulence.
- The Great Red Spot should be visible and in a plausible position if represented; describe it as an atmospheric storm, not a solid surface landmark.
- Use a normal/height-like treatment very sparingly; gas giant bands are atmospheric appearance.
- Rich cream, tan, rust and muted red variation. No rainbow stripes.

### Saturn
- Warm pale-gold atmosphere with subdued banding.
- Distinct ring plane with layered radial bands, translucent gaps and a convincing Cassini Division where the map supports it.
- Ring should be a separate geometry or carefully constructed mesh, not a flat opaque disk.
- Ring shadow interaction on the planet is a high-priority polish feature if performant.
- Ring tilt and planet orientation should read clearly.
- Avoid a thick solid plastic ring.

### Uranus
- Cool cyan/blue-green atmosphere with subtle haze and restrained cloud detail.
- Strong axial tilt should be represented and explained; do not orient it like every other planet.
- Optional faint rings only after the main body looks correct.

### Neptune
- Deep blue atmosphere with subtle tonal variation and storm features only where imagery supports them.
- Atmospheric depth and limb lighting should distinguish it from Uranus.
- Avoid neon electric blue.

### Moons and spacecraft (later stage)
- Start with Earth's Moon and one or two educationally relevant moons only after the eight planets are polished.
- Spacecraft/rovers should be real low-poly or web-optimised models from a traceable source, not generic sci-fi rockets.
- Add labels and context so an object is not just decoration.

## 7. Planet model production standard

A planet is normally a sphere plus maps/material layers, not a needlessly heavy downloaded mesh.

### Base geometry
- Use a sphere with enough segments to avoid visible faceting at intended close-up distance.
- Use shared geometry when possible.
- Keep scale ratios internally consistent within each educational mode.
- Use correct axis tilt/orientation where visually relevant.
- Use a controlled rotation speed; do not imply real time when animation is sped up.

### Texture map types
- **Albedo / base colour:** visible surface or cloud colour.
- **Normal / bump / height:** surface relief where data supports it.
- **Roughness:** surface response variation.
- **Specular:** only where useful, such as ocean response.
- **Night lights:** Earth only, mapped so they appear on the night side.
- **Cloud map:** separate Earth cloud shell or atmosphere detail.
- **Ring colour/opacity:** Saturn's ring system.

Do not invent non-existent maps. A good albedo plus lighting can be better than several fake maps.

### Resolution levels
Define named quality tiers rather than loading the largest maps everywhere:
- **High:** up to 2K maps for the focused planet on capable desktop devices.
- **Balanced:** 1K maps for typical laptops and phones.
- **Low:** 512px or simplified materials on constrained devices.
The app's Automatic preference starts at Low to limit first-load texture and GPU
work, samples frame rate only while the tab is visible, promotes to Balanced at
42 FPS, steps down below 28 FPS, and enables High above 55 FPS only on a capable
desktop profile. Manual preferences override that adaptation. High keeps
unfocused bodies at 1K and loads a focused body's 2K maps on demand. Do not preload
all high-resolution maps before the user selects a planet.

The local `1k_` and `512_` maps are resized derivatives of the approved `2k_`
textures; they retain the same source, attribution and visualisation caveats.
Measure actual device performance before describing a tier as suitable for a
particular phone or promising a frame rate.

### Material and colour management
- Prefer Three.js physically based materials where suitable.
- Set colour textures to the correct sRGB colour space and data textures (normal/roughness/height) to non-colour space according to the Three.js docs.
- Use an environment map when a PBR surface needs ambient reflections, but do not let it flatten the directional sunlight.
- Tune exposure and tone mapping deliberately.
- Validate texture orientation, seams, poles, channel packing and map alignment.
- Test the GLB and image assets in a viewer before integrating them.

### Atmosphere
- Use a lightweight Fresnel-style shader or layered transparent shell where appropriate.
- Tune depth and opacity by planet; not every planet needs a glowing outline.
- Avoid obvious polygon shells, harsh halos and transparent sorting artefacts.
- Keep shader code small, documented and tested on mobile.

## 8. Lighting and camera direction

### Lighting
- Use the Sun as the primary directional/point source appropriate to the selected scene scale.
- Keep the night side meaningfully dark.
- Add very subtle ambient fill only to preserve readability, not to eliminate contrast.
- Use selective self-emission for the Sun and Earth city lights.
- Shadows are expensive: enable them selectively and measure their cost.
- Avoid placing many high-cost shadow-casting lights in the scene.

### Camera
- Default overview must show all eight planets with readable separation.
- Planet focus camera must create a close-up with visible curvature, atmosphere and surface features.
- Maintain a consistent composition and avoid clipping through the sphere.
- Use easing that feels calm and intentional; avoid a sudden snap or a long, slow flight.
- When the information panel opens, shift framing or reserve scene space so text does not cover the planet.
- Add reset/overview at a predictable location.

## 9. App UI quality bar

### Navigation
- Planet navigation must be immediately understandable.
- Use named planets rather than unlabeled decorative icons.
- Current selection must be obvious but not noisy.
- Controls should have hover, focus, active, disabled and loading states.

### Information cards
- Show one strong headline, one concise description and 3–5 meaningful fact highlights initially.
- Keep extended data and sources in a secondary detail view.
- Every number includes a unit and a clear label.
- Give narration a clear play/stop action and keep text available.
- Do not let the card fill the entire desktop viewport.

### Learning interface
- Mission steps must connect to the current scene.
- Comparison should visually show differences and use common units.
- Quiz feedback must explain why an answer is correct.
- Keep an obvious “return to exploration” path.

### Motion design
- Use a shared duration/easing system.
- Camera transitions, card slide-up and selector changes should feel like one product.
- Avoid constant pulsing, bouncing, rotating icons and gratuitous parallax.
- Respect prefers-reduced-motion.
- Never animate essential instructional text in a way that makes it hard to read.

## 10. Quality assurance — visual review

At minimum, inspect screenshots at:
- Desktop: 1440 × 900.
- Small laptop: 1280 × 720.
- Mobile: 390 × 844.
- Narrow mobile: 360 × 800.

For each size inspect:
- Overview composition.
- Earth close-up.
- Saturn close-up.
- Information panel open.
- Learning mission active.
- Loading and fallback state.

### Visual rejection checklist
Reject the phase and fix it if any are true:
- [ ] Any planet is a flat, featureless, single-colour ball.
- [ ] Earth looks like a sticker wrapped around a sphere or its texture seam is obvious.
- [ ] Saturn's ring is an opaque toy disk.
- [ ] The Sun is a flat yellow circle with no controlled glow/depth.
- [ ] Every body is evenly lit regardless of the Sun's position.
- [ ] All planets have the same material, roughness, atmosphere or rotation.
- [ ] Important interface elements overlap or obscure the target on mobile.
- [ ] Text is too small, low contrast or clipped.
- [ ] The interface looks like an unmodified dashboard template.
- [ ] The scene is visually noisy, oversaturated or full of random neon effects.
- [ ] Any asset lacks a recorded source or usage review.
- [ ] It looks acceptable only in the developer's ideal desktop browser.

### Visual sign-off
Before marking a visual phase complete:
1. Run the app and inspect it in a real browser.
2. Capture the required screenshots if the environment permits.
3. Compare against the intended art direction and reference imagery.
4. Fix the three most noticeable visual defects before adding features.
5. Re-test interactions and production build.
6. Record any assets that are still temporary or illustrative.

## 11. Asset and inspiration links

- NASA 3D Resources: https://science.nasa.gov/3d-resources/
- NASA Eyes on the Solar System: https://science.nasa.gov/eyes/
- NASA/JPL Solar System Simulator texture maps: https://space.jpl.nasa.gov/tmaps/
- NASA Images and Media Usage Guidelines: https://www.nasa.gov/nasa-brand-center/images-and-media/
- Three.js material documentation: https://threejs.org/docs/pages/MeshStandardMaterial.html
- Three.js colour management: https://threejs.org/manual/pages/color-management.html
- React Three Fiber performance: https://r3f.docs.pmnd.rs/advanced/scaling-performance

NASA/JPL's map library notes that some maps are stitched from spacecraft imagery, may have gaps or aesthetic alterations, and that gas-giant maps are representative because their atmospheres change. These are visualisation maps, not analytical data. See the asset pipeline guide before using them.

## 12. Definition of visually done

The experience is visually ready only when:
- Every planet has a distinct, recognisable and documented appearance.
- Earth and Saturn close-ups withstand scrutiny at the intended viewing distance.
- Sunlight, night-side shading, atmosphere and ring treatment are coherent.
- The overview feels spacious and cinematic.
- The selected planet is framed beautifully without covering controls.
- Cards, typography, spacing and motion feel like one coherent design system.
- Desktop and mobile have both been visually reviewed.
- Assets have credits/licences and the app still performs within the measured device budget.


## 13. Owner-supplied inspiration reference

The project owner supplied this YouTube reference:
https://www.youtube.com/watch?v=wXepiOtrD28&list=WL&index=1

Before starting visual implementation, the design/coding agent should attempt to view the video directly. Note the broad qualities that are relevant to our product:
- planet realism and surface detail;
- lighting direction, shadow and atmosphere;
- camera framing, movement and easing;
- overview-to-close-up transitions;
- composition and use of negative space;
- HUD / typography / information hierarchy;
- pacing, sound and interaction feedback.

If playback is unavailable, explicitly state that the video could not be inspected and use the rest of this guide as the source of truth. Do not invent a summary. Do not copy footage, code, logo, exact layout, textures or proprietary assets. nizaam-e-shamsi must have its own identity.

## 14. Free asset requirement

All textures, models, fonts, icons and tools used for the prototype must have a $0 acquisition cost. The repository includes an approved Solar System Scope texture manifest and downloader. The build agent must run the downloader, inspect the resulting image files, add the actual binaries to Git and verify the pushed files in GitHub. A list of URLs or a downloader script is not the completed asset pack.

Use the Solar System Scope texture maps under CC BY 4.0 with the attribution specified in `ASSET-CREDITS.md`. NASA 3D models may be used when the individual asset page and NASA media guidelines permit the intended reuse. Skip third-party assets if usage is unclear. "Free to view" is not enough; no paid packs, subscriptions, ripped YouTube footage or unapproved image-search downloads.

For the exact commands see [3D-ASSET-PIPELINE.md](3D-ASSET-PIPELINE.md) and [AI-CODING-PROMPTS.md](AI-CODING-PROMPTS.md), Phase 4.


## 15. Mission Hangar and space-exploration visual direction

The Mission Hangar is a curated aerospace museum and cinematic mission archive. It
must feel like part of nizaam-e-shamsi, not a disconnected dashboard or generic game.

### Spacecraft gallery
- Let one selected spacecraft dominate a calm dark stage or orbital environment.
  Use a 3D turntable, deliberate lighting and a readable silhouette.
- Show actual vehicle name, class, operator, real mission role, era, destinations
  visited and source/credit. Label real assets versus fictional NIZAAM Explorer.
- Avoid random sci-fi greebles, fake NASA decals, unreadable technical HUDs and
  excessive coloured engine glows.
- The 3D model is the hero; filters and text should support it rather than dominate.

### Journey and destination views
- Show origin, destination, a route line and stage captions. Keep a visible
  "simulated journey" notice for fictional trips.
- Earth orbit should show Earth's curvature and subtle atmosphere. Never show a
  Shuttle departing Earth for another planet.
- Lunar scenes need stark directional sunlight, long shadows, a black sky without
  blue atmospheric haze, credible grey regolith and a sense of scale.
- Mars scenes should feel dusty and restrained. Rover models must sit plausibly on
  the ground. Explain Ingenuity's actual Mars rotorcraft role.
- Asteroid views should use sourced shape models. Disclose low-detail or reconstructed
  geometry. Optimise high-poly source models before mobile use.
- Deep-space telescope targets should become observation compositions: show the
  observatory in context and the nebula/galaxy as imagery or data visualisation.
  Never invent a solid landing surface for a nebula.

### Apollo 11 story presentation
- Build a cinematic chronology from early robotic lunar missions to Apollo 11.
- Pair each chapter with one clear scene: lunar flyby, far-side imagery, robotic
  lander, lunar mapping, Apollo 8 orbit, Apollo 10 rehearsal, Saturn V launch,
  Columbia/Eagle journey, lunar landing, surface work and return.
- Separate archival images/video from new 3D scenes with clear labels.
- Show crew names and roles accurately. Do not invent dialogue or reactions.
- Keep timeline, captions, skip, pause and chapter controls usable on small phones.

### Mission visual quality checks
- [ ] Every real spacecraft has accurate role labels and a credit/source entry.
- [ ] No Space Shuttle-to-Moon/Mars depiction.
- [ ] NIZAAM Explorer is clearly marked fictional/conceptual.
- [ ] Lunar surface has no fabricated atmosphere or exaggerated effects.
- [ ] Asteroid and deep-space observation scenes are visually distinct.
- [ ] Reconstructed scenes are not passed off as archival footage.
- [ ] Mobile story controls do not cover the main scene.
- [ ] Hangar meets the existing visual and performance standards.


## 16. Earth's Moon and Whole Solar System overview composition

### The Moon as a world
- Give the Moon its own selectable 3D sphere or validated web-ready model, separate from the Apollo story scenes.
- Surface should read as lunar regolith: restrained grey/brown tones, crater fields, maria and brighter highlands. Avoid a generic smooth grey ball.
- Light it from the Sun. Use a hard terminator and long shadows; do not add a blue sky, weather, clouds or a self-emitting glow.
- Keep the near side and far side inspectable. Explain that the far side is not permanently dark.
- Show Earth in the Moon-focused composition when practical so visitors understand the satellite relationship.
- Treat orbital motion as an educational animation with a visible pause/slow control; do not imply the short animation cycle is real time.
- Keep the lunar profile and source/asset credit accessible without filling the view with text.

### Whole Solar System overview scene
- Compose the Sun and every one of the eight planets in the correct order, with the Moon visibly paired with Earth.
- Use a generous full-system camera frame and a clean visual rhythm; Neptune must not disappear beyond the viewport.
- Use orbit paths and planet labels as optional layers, with labels that stay legible and do not collide.
- Make the overview-to-close-up transition feel continuous and intentional. The Whole Solar System control must work from the Moon, every planet and mission scenes.
- Keep the overview uncluttered. Do not add spacecraft, mission labels, asteroid swarms or every moon to the base view.
- On mobile, preserve the complete system in a responsive frame and use a compact label/selector treatment instead of hiding outer planets.
- Keep an explicit "Distances compressed — not to scale" note visible. The Moon's orbit must also be visually compressed for legibility; it is not at the same scale as the interplanetary spacing.

### Visual QA
- [ ] Sun and all eight planets are inside the overview camera frame on desktop and mobile.
- [ ] Moon is visible next to Earth and can be selected independently.
- [ ] The order of planets from the Sun is correct.
- [ ] The overview has no clipped outer planets or unreadable label pile-up.
- [ ] Moon close-up looks lunar, not like a small planet with an atmosphere.
- [ ] Near/far-side explanation is accurate.
- [ ] Camera returns to overview smoothly from all close-up targets.
- [ ] The not-to-scale disclosure remains visible in overview mode.
- [ ] The view stays responsive when textures or optional model files fail.
