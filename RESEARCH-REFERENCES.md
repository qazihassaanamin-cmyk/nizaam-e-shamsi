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

## Phase 9 local learning content (checked 19 December 2026)

The app's structured offline educational data is in `src/education/planetEducation.ts`
and `src/education/learningActivities.ts`. Numeric planet measurements use NASA's
NSSDC Planetary Fact Sheet - Metric:

- Values: https://nssdc.gsfc.nasa.gov/planetary/factsheet/
- Definitions and conventions: https://nssdc.gsfc.nasa.gov/planetary/factsheet/planetfact_notes.html

The fact sheet was last updated 13 November 2026 when checked. The app preserves
its conventions: diameter is equatorial; mean Sun-distance is the orbital
semi-major axis; rotation is relative to distant stars (negative values indicate
retrograde rotation); solar day is average noon-to-noon at the equator; orbital
period is the listed tropical period in Earth days; gravity is equatorial and
includes rotation, with giant-planet values at the 1-bar pressure level. These
definitions are stored alongside the displayed values and linked in the profiles.

Planet overviews, atmosphere summaries, moon examples, and selected highlights
link to NASA's current fact pages:

- Mercury: https://science.nasa.gov/mercury/facts/
- Venus: https://science.nasa.gov/venus/venus-facts/
- Earth: https://science.nasa.gov/earth/facts/
- Mars: https://science.nasa.gov/mars/facts/
- Jupiter: https://science.nasa.gov/jupiter/jupiter-facts/
- Saturn: https://science.nasa.gov/saturn/facts/
- Uranus: https://science.nasa.gov/uranus/facts/
- Uranus moons: https://science.nasa.gov/uranus/moons/
- Neptune: https://science.nasa.gov/neptune/neptune-facts/
- Sun: https://science.nasa.gov/sun/facts/

Moon lists in profiles are examples, not full inventories; changing moon counts
are intentionally not shown. Mission-history cards link each destination to the
relevant NASA mission record (MESSENGER, Magellan, the ISS, Perseverance, Juno,
Cassini-Huygens, Voyager 2, or Parker Solar Probe). Mission dates and findings are
summaries, not live spacecraft positions or telemetry.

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
- `scripts/download-assets.mjs`: Node.js script to download the Solar System Scope texture set into `public/assets/textures/` (the Vite 7 project supports Node.js 20.19+ in the 20.x line or 22.12+ in later major lines).
- `ASSET-CREDITS.md`: human-readable required attribution and caveats.


## Mission Hangar and spacecraft asset sources (checked 19 December 2026)

### NASA 3D model pages with downloadable files
- NASA 3D Resources catalogue: https://science.nasa.gov/3d-resources/
- Apollo Lunar Module (GLB; NASA/Michael D. Carbajal): https://science.nasa.gov/3d-resources/apollo-lunar-module/
- Saturn V (GLB; NASA/Michael D. Carbajal): https://science.nasa.gov/3d-resources/saturn-v/
- Space Shuttle (D) (GLB; NASA/Johnson Space Center): https://science.nasa.gov/3d-resources/space-shuttle-d/
- International Space Station (B) (GLB; NASA/Michael D. Carbajal): https://science.nasa.gov/3d-resources/international-space-station-iss-b/
- Mars 2020 Perseverance Rover (GLB; NASA/JPL): https://science.nasa.gov/3d-resources/mars-2020-perseverance-rover/
- Ingenuity Mars Helicopter (GLB; NASA/Brian E. Kumanchik): https://science.nasa.gov/3d-resources/ingenuity-mars-helicopter/
- OSIRIS-REx spacecraft (GLB; NASA/Christopher R. Meaney): https://science.nasa.gov/3d-resources/origins-spectral-interpretation-resource-identification-and-security-regolith-explorer-osiris-rex/
- James Webb Space Telescope (B) (GLB; NASA/Christopher R. Meaney): https://science.nasa.gov/3d-resources/james-webb-space-telescope-b/
- Voyager 3D model (glTF package; NASA VTAD): https://science.nasa.gov/resource/voyager-3d-model/
- Bennu 3D model (glTF package; NASA VTAD): https://science.nasa.gov/resource/bennu-3d-model/
- Hubble Space Telescope (B) (GLB): https://science.nasa.gov/3d-resources/hubble-space-telescope-b/

NASA's 3D Resources hub lists categories including Asteroid, Lunar, Mars, Rocket,
Satellite and Shuttle, and formats including GLB. It says the listed assets are
free to download and use subject to NASA media usage guidelines. Check every
individual asset's creator and third-party notices before adding it to the project.

### NASA lunar exploration history
- NASA Moon exploration overview, from robotic missions to Artemis: https://science.nasa.gov/moon/exploration/
- NASA History of Lunar Exploration: https://science.nasa.gov/solar-system/moon/history-of-lunar-exploration/
- NASA Moon missions catalogue: https://science.nasa.gov/moon/missions/
- NASA Surveyor 1 mission (first successful U.S. soft landing): https://science.nasa.gov/mission/surveyor-1/
- NASA Lunar Ranger and Surveyor programmes: https://science.nasa.gov/mission/lunar-rangers-and-surveyors/
- NASA Apollo 11 mission overview: https://www.nasa.gov/missions/apollo/apollo-11-mission-overview/
- NASA Apollo 11 mission page: https://www.nasa.gov/mission/apollo-11/
- NASA Apollo missions archive: https://www.nasa.gov/specials/apollo50th/missions.html
- NASA/NSSDC Apollo 11 facts and landing-site data: https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo11info.html
- NASA/NSSDC Soviet lunar mission chronology: https://nssdc.gsfc.nasa.gov/planetary/lunar/lunarussr.html
- NASA Apollo programme overview: https://www.nasa.gov/learning-resources/for-kids-and-students/what-was-the-apollo-program/

### NASA media usage
- NASA Images and Media Usage Guidelines: https://www.nasa.gov/nasa-brand-center/images-and-media/

NASA content may generally be used under its media guidelines, but NASA pages may
contain third-party material with separate restrictions. Check exact credit lines
and third-party notices. Do not use NASA insignia, logotype or identifiers as
project branding or imply NASA sponsorship.

### Lunar chronology for the interactive story
- 1959: Luna 1 flew by the Moon; Luna 2 impacted it; Luna 3 photographed the far side.
- February 3, 1966: Soviet Luna 9 achieved the first successful soft landing.
- June 2, 1966: NASA Surveyor 1 achieved the first successful U.S. soft landing.
- December 1968: Apollo 8 was the first crewed mission to orbit the Moon.
- May 1969: Apollo 10 rehearsed the landing sequence but did not land.
- July 16, 1969: Apollo 11 launched.
- July 20, 1969: Apollo 11 landed in the Sea of Tranquility; Armstrong and Aldrin
  descended in Eagle while Collins remained in lunar orbit in Columbia.
- July 24, 1969: Apollo 11 splashed down in the Pacific Ocean.

Check exact event times, time zones and coordinates against mission records if shown
in the app. These are the high-level story dates; do not invent telemetry or dialogue.

Story Mode source metadata is stored with each event and knowledge check in
`src/missions/moonStoryData.ts`. The implementation also cites NASA's Apollo 8 and
Apollo 10 mission pages, the Apollo Lunar Surface and Flight Journals, NASA's
Apollo 12/14/15/16/17 mission records, and NASA's current Artemis programme page.
That Artemis page was checked on 19 December 2026 and reported Artemis II's
completed crewed lunar flyby in April 2026. This is a dated status note, not a
future schedule guarantee; consult NASA's current page for updates.

Story Mode does not download or embed archival imagery, video or audio. Its
archival-record view links to agency records only. Newly created 3D compositions
and route diagrams are labelled as reconstructions or illustrations, never as
archival media or mission telemetry.


## AI question-answering and curated astronomy sources (reviewed 4 June 2026)

### Groq model API
- Groq quickstart: https://console.groq.com/docs/quickstart
- Supported models: https://console.groq.com/docs/models
- Rate limits: https://console.groq.com/docs/rate-limits
- OpenAI compatibility: https://console.groq.com/docs/openai
- Data retention: https://console.groq.com/docs/your-data
- Billing FAQs: https://console.groq.com/docs/billing-faqs
- API endpoint: https://api.groq.com/openai/v1/chat/completions

The implementation defaults to `openai/gpt-oss-120b` through `GROQ_MODEL`, but
the model's availability to this Groq organisation has not been verified. Earlier
project research reported a Free Plan table of 10 RPM, 100 RPD, 8,000 TPM and
200,000 TPD. Live Groq documentation, account limits and response headers were
not verified in this implementation; check them before deployment. Do not treat
the reported figures as a guaranteed quota or enable paid usage without owner
approval. Current Groq data-retention and ZDR settings also remain unverified;
check the provider policy and organisation Data Controls before public release.

### Ask the Universe curated source registry

The server-side local registry is `shared/astronomy-knowledge.mjs`. Each fact is
linked to a curated agency source and carries a checked date, with caveats for
approximate measurements and time-sensitive mission status. Current source
coverage includes:

- NASA Solar System facts for the Sun, eight planets, Moon, asteroids, comets,
  dwarf planets, and planetary measurement definitions:
  https://science.nasa.gov/solar-system/ ;
  https://science.nasa.gov/solar-system/asteroids/ ;
  https://science.nasa.gov/solar-system/comets/ ;
  https://science.nasa.gov/dwarf-planets/ ;
  https://nssdc.gsfc.nasa.gov/planetary/factsheet/
- NASA/NSSDC and NASA History sources for lunar exploration, Apollo, Surveyor,
  Ranger and Soviet Luna missions:
  https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo11info.html ;
  https://nssdc.gsfc.nasa.gov/planetary/lunar/lunarussr.html ;
  https://www.nasa.gov/history/alsj-and-afj/
- NASA/JPL and ESA mission/body pages for Europa, Titan, Enceladus, Mars's moons,
  Cassini, Voyager, Rosetta, Webb, Hubble, Dragonfly and Europa Clipper:
  https://science.nasa.gov/jupiter/moons/europa/ ;
  https://science.nasa.gov/saturn/moons/titan/ ;
  https://science.nasa.gov/mission/cassini/science/enceladus/ ;
  https://www.esa.int/Science_Exploration/Space_Science/Rosetta
- NASA universe pages for stars, galaxies, exoplanets, black holes and cosmic
  history:
  https://science.nasa.gov/universe/stars/ ;
  https://science.nasa.gov/universe/galaxies/ ;
  https://science.nasa.gov/exoplanets/ ;
  https://science.nasa.gov/universe/black-holes/ ;
  https://science.nasa.gov/universe/the-big-bang/

Retrieval results and input validation can be smoke-tested with `npm run test:ask`.
This checks retrieval coverage and safe handling for a set of 31
prompts; it does not assess generated-answer correctness, provider availability,
or the validity of every citation. The provider was not called during this audit.

### NASA APIs
- NASA Open APIs portal: https://api.nasa.gov/
- NASA API authentication and rate limits: https://api.nasa.gov/assets/html/authentication.html
- NASA API documentation repository: https://github.com/nasa/api-docs

NASA APIs provide structured data and media for supported NASA services; they do
not generate conversational answers. NASA's portal currently documents a default
limit of 1,000 requests/hour per registered API key and lower DEMO_KEY limits
(30/hour and 50/day per IP). Check endpoint-specific limits and response headers.
The portal notes the legacy APOD API was scheduled for archival on December 1,
2026, and the Mars Rover API has been archived. Use the current APOD documentation
and currently supported NASA endpoints rather than copying old tutorials.


## Moon explorer and full-system preview references

### NASA Moon science and numeric facts
- NASA Moon facts: https://science.nasa.gov/moon/facts/
- NASA/NSSDC Planetary Fact Sheet (includes the Moon and Pluto): https://nssdc.gsfc.nasa.gov/planetary/factsheet/
- NASA Moon exploration overview: https://science.nasa.gov/moon/exploration/
- NASA Moon missions: https://science.nasa.gov/moon/missions/

NASA's Moon facts page gives a mean Earth–Moon distance of about 384,400 km, a radius of about 1,740 km, and explains synchronous rotation. Use the NSSDC fact sheet for tabulated measurements and record definitions/units. Distinguish the Moon's approximately 27.3-day sidereal orbit/rotation from the approximately 29.5-day phase cycle seen from Earth. Do not call the far side the "dark side".

### NASA lunar visual assets
- NASA SVS CGI Moon Kit: https://science.nasa.gov/svs/cgi-moon-kit/
  - Includes a 2048 × 1024 colour map and separate elevation/displacement maps.
  - The current colour map is a visualisation map assembled from LRO camera data; the page says it is optimised for aesthetics, not scientific applications. The displacement data is from LRO's LOLA instrument products.
  - Page credit includes NASA Goddard Space Flight Center, visualizer Ernie Wright (USRA), and scientist Noah Petro (NASA/GSFC). Check the current page and full credits at download time.
- NASA SVS Moon 3D Models for Web, AR, and Animation: https://svs.gsfc.nasa.gov/14959
  - Models are made with imagery and topographic data from NASA's Lunar Reconnaissance Orbiter.
  - The page lists moon_small.glb at about 13.2 MB and moon.glb at about 51.4 MB. The small model is the first candidate to inspect for browser use.
  - Displayed credit: NASA's Goddard Space Flight Center; producer Dan Gallagher (eMITS); data provider Ernie Wright (USRA); data analysts Tuomas Kankola and Josh Klint (Leadwerks Game Engine); technical support Aaron E. Lepsch (ADNET Systems, Inc.).
- NASA Images and Media Usage Guidelines: https://www.nasa.gov/nasa-brand-center/images-and-media/

NASA media guidance and the exact asset page must be reviewed before bundling. The Moon map is a visualisation product, not a substitute for scientific measurement data. Do not claim a candidate is downloaded until the binary is in the repository and its rendering/credit have been checked.

### Whole-system layout and scientific caveat
NASA Solar System facts are the reference for planet ordering and body data. A compact browser overview must compress distances, and the Earth–Moon pair may need a separate additional compression. Display a clear not-to-scale disclosure and preserve the correct orbital order. The first overview scope is the Sun, eight planets and Earth's Moon; add asteroid belts, dwarf planets and additional moons as optional layers only after the required overview works.
