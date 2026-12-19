# NIZAAM-E-SHAMSI — 3D Model & Asset Pipeline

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
- `scripts/download-assets.mjs` — a Node.js 18+ downloader for the 2K texture set.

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
