# nizaam-e-shamsi — 3D Model & Asset Pipeline

This document explains what should be modelled, what should be textured, where to research assets, how to check licences and how to keep downloads and GPU memory under control.

## 1. The right way to make planets look beautiful

Do not start by searching for eight enormous planet GLB files. For most planets, the best browser-friendly approach is:
- a smooth sphere mesh;
- a correctly aligned high-quality planetary map;
- optional map layers (clouds, night lights, rings, height/normal data) only when credible and useful;
- planet-specific material settings;
- a believable Sun light source;
- a small custom shader for atmosphere or the Sun only when necessary.

This gives us detailed curved planets without requiring dense hand-built geometry. Use imported GLB models mainly for complex objects such as spacecraft, landers, rovers, telescopes and satellites.

## 2. Asset source priority

### First choice: NASA sources
- NASA 3D Resources: https://science.nasa.gov/3d-resources/
  Search collections for Planet, Mars, Lunar, Satellite, Rocket and Equipment. The site says its listed assets are free to download and use, but always read the media usage notes and any individual asset credits.
- NASA/JPL Solar System Simulator texture maps: https://space.jpl.nasa.gov/tmaps/
  This is a useful source for visual planet maps. Its own disclaimer says some maps have gaps or have been enhanced for aesthetics, and gas-giant maps are representative because their atmospheres change. Do not use them as scientific measurement data.
- NASA Eyes: https://science.nasa.gov/eyes/
  Use as a quality and interaction reference, not as an asset pack to copy. It demonstrates browser-based interactive exploration and mission context.
- NASA Scientific Visualization Studio: https://svs.gsfc.nasa.gov/
  Search for specific visualisations, animations and data products, and inspect each item's credit and use notes.

### Second choice: individual community assets
Use sources such as Sketchfab only when the exact downloadable asset has a clear, compatible licence. Record the uploader, asset URL, licence name and required attribution. “Free to view” is not the same as “free to download and reuse.” A model with Non-Commercial, No-Derivatives or Editorial restrictions may be unsuitable for the project or a public hackathon showcase. Review the asset's current licence individually.

### Never do this
- Do not download random Google Images results and assume they are free.
- Do not use a model just because a preview viewer allows rotation.
- Do not remove author credit or licence files.
- Do not include NASA insignia or suggest NASA endorses the project.
- Do not use an asset marked third-party copyrighted unless its rights holder's terms allow our use.
- Do not store enormous original CAD files when a web-optimised GLB is enough.

## 3. Planet-by-planet map requirements

Use the map type only when you have a credible source and the map aligns correctly.

| Body | Priority assets / layers | Visual note |
|---|---|---|
| Sun | Surface imagery or procedural texture; emissive treatment | Use a controlled glowing body and corona; do not fake a photographic surface |
| Mercury | Global albedo map; optional elevation/bump | Craters and grey-brown terrain |
| Venus | Global cloud map for visible mode; radar/topography map for labelled surface mode | Clearly distinguish cloud view from radar surface |
| Earth | Day map; night-light map; cloud map; optional normal/roughness | Night lights only on night hemisphere |
| Mars | Global colour map; optional elevation/normal; polar cap data | Dusty rusty terrain and credible topography |
| Jupiter | Representative cloud/band map | Explain atmospheric appearance changes; avoid false surface geography |
| Saturn | Representative cloud/band map; ring colour/opacity map | Separate ring mesh, translucency and ring shadow if feasible |
| Uranus | Representative atmospheric map | Subtle cyan/blue-green tone; axial tilt |
| Neptune | Representative atmospheric map | Deep blue with source-supported features |

If a high-quality map is not available, use a clean restrained material rather than inventing fake topography. A modest but credible planet is better than an elaborate inaccurate one.

## 4. Additional model wishlist (after planets)

Prioritise by educational value and feasibility:
1. Earth's Moon.
2. International Space Station.
3. Mars rover (Curiosity or Perseverance).
4. Voyager spacecraft.
5. Juno or Europa Clipper.
6. A simple asteroid/comet demonstration.
7. Dwarf planet Pluto, explicitly classified as a dwarf planet.

Use downloadable web-ready GLB/glTF when available. Confirm model size, polygon count, textures, embedded materials, orientation, scale and licence before adding it.

## 5. Asset intake checklist

For every downloaded asset:
- [ ] Is this the actual source page, not a third-party repost?
- [ ] Does the asset allow our intended public, educational and possibly future commercial use?
- [ ] Is attribution required? Capture exact credit wording.
- [ ] Are there third-party elements or trademarks in it?
- [ ] What is the original author/creator?
- [ ] What is the direct asset filename and format?
- [ ] What is the downloaded file size?
- [ ] Does it load in a neutral glTF viewer?
- [ ] Is orientation correct (up axis, forward direction)?
- [ ] Are materials and textures included and readable?
- [ ] Are textures correctly mapped without seams or flipped hemispheres?
- [ ] Is it too heavy for a mobile browser?
- [ ] Has its credit been added to `ASSET-CREDITS.md`?

Do not mark an asset approved until the checklist and its licence review are complete.

## 6. Asset credits registry

Create `public/assets/ASSET-CREDITS.md` (or a root-level `ASSET-CREDITS.md`) before adding external files.

Use this table:
| Local path | Asset title | Creator | Source URL | Licence / usage notes | Attribution text | Date checked | Modifications |
|---|---|---|---|---|---|---|---|

Every source is individual. Do not assume all images hosted by the same website share the same licence.

## 7. Folder layout

Keep public assets organised by subject:
```text
public/
  assets/
    planets/
      mercury/
      venus/
      earth/
      mars/
      jupiter/
      saturn/
      uranus/
      neptune/
    sun/
    moons/
      moon/
    spacecraft/
    backgrounds/
    audio/
    ASSET-CREDITS.md
```

Example file naming:
- `earth-albedo-2k.jpg`
- `earth-night-lights-2k.jpg`
- `earth-clouds-1k.png`
- `mars-albedo-2k.jpg`
- `saturn-rings-color-2k.png`
- `curiosity-rover-optimized.glb`

Use names that identify body, map type, resolution and format. Never name files `final-final2.jpg`.

## 8. Optimisation workflow

1. Download only the source files you intend to use.
2. Inspect the image/model locally before integration.
3. Resize maps to the resolution required by the quality tier.
4. Convert/optimise only after checking visual fidelity.
5. For GLB, remove unused cameras/lights/meshes and inspect texture sizes.
6. Consider Meshopt or Draco compression only with a tested decoder setup and measurable benefit.
7. Load large models and high-resolution maps on demand.
8. Avoid loading all high-res textures during initial page load.
9. Share sphere geometry and common materials where possible.
10. Dispose of resources when a scene object is truly removed.
11. Test visual output after compression; compression artefacts can be more damaging than a modest file-size saving.

Start with simple JPEG/PNG and GLB if that is what the team can reliably manage. Advanced GPU texture compression is a later optimisation, not a prerequisite.

## 9. Model quality test

Before calling a model ready:
- Open the model in an online glTF viewer or Blender.
- Inspect its front, back, poles, seams and close-up details.
- Check the normal direction and material roughness.
- Check alpha/transparency for cloud/ring maps.
- Check scale/origin/pivot.
- Verify it renders in the actual app under the actual app lighting.
- Inspect on a phone, not only a desktop.
- Confirm the model does not dominate download size or frame time.

## 10. Blender: optional, useful but not required

Blender is free and open source. It can be useful for:
- inspecting and converting GLB files;
- creating a custom spacecraft or stylised educational diagram;
- adjusting a model's origin and scale;
- baking or resizing maps;
- previewing materials and lighting.

Do not require every teammate to learn Blender before an MVP. A sphere with good maps and material setup is enough for the planets. Use Blender only where it adds real value.

## 11. Legal and attribution note

NASA says much of its content is generally not subject to US copyright and can be used for educational/informational purposes, subject to its media usage guidelines. Some NASA-hosted material is third-party copyrighted; NASA's use does not grant downstream usage rights. NASA names and insignia are not an endorsement badge. Review the latest official rules and the exact asset page before publication.

For other libraries, verify the specific licence and any attribution, non-commercial, no-derivatives or share-alike requirements. Ask for permission when unclear; do not guess.

## 12. References
- NASA 3D Resources: https://science.nasa.gov/3d-resources/
- NASA 3D Resources GitHub mirror: https://github.com/nasa/NASA-3D-Resources
- NASA/JPL Solar System Simulator maps: https://space.jpl.nasa.gov/tmaps/
- NASA Eyes: https://science.nasa.gov/eyes/
- NASA Images and Media Usage Guidelines: https://www.nasa.gov/nasa-brand-center/images-and-media/
- NASA Scientific Visualization Studio: https://svs.gsfc.nasa.gov/
- Sketchfab licence types: https://sketchfab.com/licenses


## 13. The repository's actual free texture download workflow

The starter project now includes:
- `ASSET-MANIFEST.json` — exact approved texture filenames, subjects, map types and source/licence metadata.
- `ASSET-CREDITS.md` — required source attribution and caveats.
- `scripts/download-assets.mjs` — a Node.js downloader for the 2K texture set. The Vite 7 project supports Node.js 20.19+ in the 20.x line or 22.12+ in later major lines.

Once Phase 2 has created the app package scripts, the coding assistant must execute:

```bash
node scripts/download-assets.mjs --dry-run
node scripts/download-assets.mjs
```

The output target is:

```text
public/assets/textures/
```

The downloader includes:
- retry on failed network requests;
- HTTP status and image content-type checks;
- basic JPG/PNG/TIFF signature validation;
- skip-existing behaviour;
- `--force` to replace existing files;
- `--dry-run` to preview the download list.

**Do not treat the presence of this script as proof that the files have been downloaded.** The AI coding agent must run it, inspect file sizes and image contents, and commit the real binary files to the project repository. If the local environment cannot access the internet, the agent must report the exact error and ask the owner to run the command locally.

### Required git verification after download

```bash
git status --short
git add public/assets/textures ASSET-CREDITS.md ASSET-MANIFEST.json scripts/download-assets.mjs
git commit -m "assets: add free planet texture maps"
git push
```

After pushing, open the GitHub repository in a browser and verify that the JPG, PNG and TIFF files are actually visible. Do not claim the assets are committed based only on a successful local download.

### Important licence point

The Solar System Scope maps are distributed under CC BY 4.0, which allows reuse and adaptation, including commercial use, with attribution. This is a genuinely free source for our project. The attribution and source caveats remain part of the project. We will not use paid assets or reuse third-party materials whose terms do not allow the intended use.


## 14. NASA spacecraft, rover, telescope and small-body downloads

The planet texture downloader downloads only the Solar System Scope texture set. It
does not download NASA models, images, video or audio; those assets must be acquired
and checked separately.

Start with the exact pages listed in MISSION-ASSET-MANIFEST.json. NASA 3D Resources
has categories including Asteroid, Lunar, Mars, Rocket, Satellite and Shuttle, and
formats including GLB. Candidate objects include Apollo Lunar Module, Saturn V,
Space Shuttle, ISS, Perseverance, Ingenuity, OSIRIS-REx, Voyager, Hubble and Webb.

Recommended first acquisition batch:
1. Apollo Lunar Module and Saturn V for the Apollo 11 story.
2. Space Shuttle and ISS for Earth-orbit exploration.
3. Perseverance and Ingenuity for Mars robotic exploration.
4. OSIRIS-REx and a Bennu shape model for asteroid exploration.
5. James Webb and Voyager for observatory and deep-space mission examples.

Download each original from its exact official asset page. Inspect its creator and
third-party notices, then verify the individual usage conditions before bundling.
NASA 3D Resources says listed assets are free to download and use subject to NASA
Images and Media Usage Guidelines. That does not make NASA insignia, logotypes or
identifiers free for branding, and does not transfer rights to third-party material.

Prefer GLB. A GLTF package may need external BIN and texture files; keep every
dependency together or convert a working copy to GLB with a free tool and test it.
Avoid large STL/FBX/CAD source packages where a compact GLB is available. The
high-detail Bennu mesh listed at 17.9 million polygons must be optimised before
phone use.

Store local models under public/assets/spacecraft, rockets, stations, rovers,
observatories, small-bodies and mission-media. Update MISSION-ASSET-MANIFEST.json
after download with localPath, fileSizeBytes, actual format, inspection result and
conversion notes. Add exact credits to ASSET-CREDITS.md. Candidate entries are not
downloaded assets; verify binaries in GitHub after commit.

## 15. NASA mission-story media

Use NASA mission pages and NASA Science resources to locate launch footage,
historical photographs, spacecraft diagrams, lunar panoramas and mission audio.
Check the exact media page for its credit and third-party notices. Download only
when the specific usage terms permit it; do not hotlink restricted or third-party
files. Keep captions and a text transcript even when media is available. Distinguish
archival material from original narration and new 3D reconstructions.


## 16. Earth's Moon assets

The current Solar System Scope texture manifest already includes a Moon texture. Inspect that file first; do not download duplicates without a visual comparison.

NASA also publishes two useful candidate sources:
- **CGI Moon Kit:** a 2048 × 1024 lunar colour map and separate LOLA elevation/displacement maps. The page explains that the colour map is a visualisation product and is optimised for appearance, not scientific measurement. Credit the NASA Goddard Space Flight Center and the named visualizer/scientist as specified on the page.
- **Moon 3D Models for Web, AR, and Animation:** a small GLB (listed at 13.2 MB) and a larger GLB (listed at 51.4 MB), made from NASA Lunar Reconnaissance Orbiter imagery and topographic data. Prefer evaluating the small model first.

Sources:
- https://science.nasa.gov/svs/cgi-moon-kit/
- https://svs.gsfc.nasa.gov/14959/

Treat these as candidate sources until the exact download, credit and usage conditions have been checked. NASA-hosted does not mean every third-party element is automatically cleared. Record creator, producer, data provider, asset URL, file size, format, licence/usage note, local path, modifications, inspection results and commit. Lazy-load detailed lunar assets and verify the mobile bundle impact before approval.
