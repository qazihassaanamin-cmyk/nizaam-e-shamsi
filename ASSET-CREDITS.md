# Asset Credits — nizaam-e-shamsi

## Planet texture maps

The Solar System Scope texture set is distributed under **Creative Commons Attribution 4.0 International (CC BY 4.0)**. The provider explicitly permits use, adaptation and sharing, including commercial use, subject to attribution.

**Required attribution:**  
Planetary texture maps: Solar System Scope (https://www.solarsystemscope.com/textures/), CC BY 4.0. https://creativecommons.org/licenses/by/4.0/

**Provider notes:** These equirectangular visualisation maps are based on NASA elevation and imagery data. The provider notes that unmapped regions may be filled with fictional terrain, colours may be more saturated than natural views, and outer-planet maps are representative because their atmospheres change. They are not scientific measurement products.

### Local files downloaded by `npm run assets:download`

| Local file | Subject | Use |
|---|---|---|
| `2k_sun.jpg` | Sun | surface visualisation |
| `2k_mercury.jpg` | Mercury | albedo |
| `2k_venus_surface.jpg` | Venus | surface/radar visualisation; label clearly |
| `2k_venus_atmosphere.jpg` | Venus | cloud/atmosphere appearance |
| `2k_earth_daymap.jpg` | Earth | day map |
| `2k_earth_nightmap.jpg` | Earth | city lights / night map |
| `2k_earth_clouds.jpg` | Earth | separate cloud layer |
| `2k_earth_normal_map.tif` | Earth | normal/data map |
| `2k_earth_specular_map.tif` | Earth | specular/data map |
| `2k_mars.jpg` | Mars | albedo |
| `2k_jupiter.jpg` | Jupiter | representative atmosphere |
| `2k_saturn.jpg` | Saturn | representative atmosphere |
| `2k_saturn_ring_alpha.png` | Saturn | ring opacity |
| `2k_uranus.jpg` | Uranus | representative atmosphere |
| `2k_neptune.jpg` | Neptune | representative atmosphere |
| `2k_moon.jpg` | Moon | albedo |
| `2k_stars_milky_way.jpg` | Background | star panorama |

Source page for every file: https://www.solarsystemscope.com/textures/  
Direct download base: https://ssi.solarsystemscope.com/textures/download/

### Local quality-tier derivatives

The runtime maps used for the Sun, planets, Earth's day/cloud/night layers and
Saturn's rings also have `1k_` (1024-pixel maximum edge) and `512_` (512-pixel
maximum edge) derivatives. They were resized locally from their matching `2k_`
files with Pillow 11.1.0 and LANCZOS filtering. JPEG variants use quality 85 at
1K and 82 at 512; the Saturn ring PNG variants retain alpha and use lossless
optimization. These are adaptations of the same CC BY 4.0 assets, not separate
sources or scientifically improved maps. The original 2K files remain unchanged.

## NASA 3D assets

NASA's 3D Resources hub says its listed assets are free to download and use, subject to NASA Images and Media Usage Guidelines. For every model we add, record the individual asset page, any third-party notice, creator, download file, usage note and required credit here. Do not assume every item hosted on a NASA site is automatically NASA-owned or freely reusable.

- Source hub: https://science.nasa.gov/3d-resources/
- Media usage: https://www.nasa.gov/nasa-brand-center/images-and-media/

## Additional assets

Add every future asset below after its exact source and licence have been checked.

| Local path | Asset title | Creator | Source URL | Licence / notes | Required attribution | Date checked |
|---|---|---|---|---|---|---|
| — | — | — | — | — | — | — |

## Branding note

nizaam-e-shamsi is an independent educational project. NASA, Solar System Scope and other data/asset providers do not endorse it.


## NASA 3D model shortlist and downloaded models

The selected models below were downloaded from their exact NASA Science asset
pages on 2026-12-19. Each page displayed the listed source credit and a GLB
download. NASA's Images and Media Usage Guidelines allow factual educational or
informational use on webpages, subject to attribution, no implied endorsement,
and rights-holder permission for any separately identified third-party material.
No separate third-party rights-holder notice appeared on these selected model
pages when checked. NASA names and insignia are not project branding.

| Local path | Asset title | Creator / required attribution | Source page | File size / format | Modifications |
|---|---|---|---|---|---|
| `public/assets/spacecraft/apollo-lunar-module.glb` | Apollo Lunar Module | NASA/Michael D. Carbajal | [NASA model page](https://science.nasa.gov/3d-resources/apollo-lunar-module/) | 716,840 bytes · GLB 2.0 | Original file; no conversion |
| `public/assets/rockets/saturn-v.glb` | Saturn V | NASA/Michael D. Carbajal | [NASA model page](https://science.nasa.gov/3d-resources/saturn-v/) | 927,212 bytes · GLB 2.0 | Original file; no conversion |
| `public/assets/spacecraft/space-shuttle-d.glb` | Space Shuttle (D) | NASA/Johnson Space Center | [NASA model page](https://science.nasa.gov/3d-resources/space-shuttle-d/) | 2,471,932 bytes · GLB 2.0 | Original file; no conversion |
| `public/assets/stations/international-space-station-b.glb` | International Space Station (ISS) (B) | NASA/Michael D. Carbajal | [NASA model page](https://science.nasa.gov/3d-resources/international-space-station-iss-b/) | 476,992 bytes · GLB 2.0 | Original file; no conversion |
| `public/assets/rovers/perseverance-rover.glb` | Mars 2020 Perseverance Rover | NASA/Jet Propulsion Laboratory | [NASA model page](https://science.nasa.gov/3d-resources/mars-2020-perseverance-rover/) | 4,987,176 bytes · GLB 2.0 | Original file; no conversion |
| `public/assets/rovers/ingenuity-mars-helicopter.glb` | Ingenuity Mars Helicopter | NASA/Brian E. Kumanchik | [NASA model page](https://science.nasa.gov/3d-resources/ingenuity-mars-helicopter/) | 2,019,408 bytes · GLB 2.0 | Original file; no conversion |
| `public/assets/spacecraft/osiris-rex.glb` | OSIRIS-REx | NASA/Christopher R. Meaney | [NASA model page](https://science.nasa.gov/3d-resources/origins-spectral-interpretation-resource-identification-and-security-regolith-explorer-osiris-rex/) | 1,281,308 bytes · GLB 2.0 | Original file; no conversion |
| `public/assets/observatories/james-webb-space-telescope-b.glb` | James Webb Space Telescope (B) | NASA/Christopher R. Meaney | [NASA model page](https://science.nasa.gov/3d-resources/james-webb-space-telescope-b/) | 1,004,248 bytes · GLB 2.0 | Original file; no conversion |

### Apollo 11 story media

| Local path | Asset title | Creator / required attribution | Source page | File size / format | Modifications |
|---|---|---|---|---|---|
| `public/assets/moon-story/apollo11-as11-40-5903.jpg` | Buzz Aldrin near Eagle during Apollo 11 EVA (AS11-40-5903) | NASA / Johnson Space Center | [NASA image record](https://images.nasa.gov/details/as11-40-5903) | 262,221 bytes · JPEG, 1280 × 1249 | Original file; no crop or edits |

Downloaded and visually inspected on 2026-12-19. The image is used only as an
optional archival view in the surface-work chapter. It depicts Aldrin near Eagle,
not Armstrong's first step. NASA's media usage guidance was checked; no separate
third-party notice appeared on the NASA image record. The app does not imply NASA
endorsement.

The eight downloaded files have valid GLB 2.0 headers, parseable JSON scenes,
non-empty mesh primitives and embedded resources with no external file
dependencies. They have not yet passed visual review in a neutral viewer or this
app: the available integrated browser reports that WebGL is unavailable. Their
manifest state remains `downloaded_unverified` until visual inspection succeeds.
Binary parsing is not a successful visual or mobile test.

The manifest records the local path, exact size, format, acquisition date,
structural inspection and pending visual checks for each selected model. Keep
candidate and acquired states distinct; only change a model to `verified_local`
after it opens and renders correctly in the actual app.


## Moon asset candidates — not downloaded or approved yet

The repository's Solar System Scope texture list already includes 2k_moon.jpg. The following NASA sources are alternatives/additional candidates. Do not describe them as bundled until their binary files are downloaded, inspected, usage conditions checked and committed.

| Candidate | Source / displayed credit | File and reported size | Source page | Status |
|---|---|---|---|---|
| NASA Moon web model | NASA's Goddard Space Flight Center; producer Dan Gallagher (eMITS); data provider Ernie Wright (USRA); analysts Tuomas Kankola and Josh Klint; technical support Aaron E. Lepsch | moon_small.glb, 13.2 MB | https://svs.gsfc.nasa.gov/14959 | Candidate — not downloaded |
| NASA Moon colour map | NASA Goddard Space Flight Center; visualizer Ernie Wright (USRA); scientist Noah Petro (NASA/GSFC) | lroc_color_2k.jpg, 2048 × 1024 | https://science.nasa.gov/svs/cgi-moon-kit/ | Candidate — not downloaded |

The CGI Moon Kit page describes the colour map as a visualisation product optimised for appearance, not scientific measurement. Its separate LOLA elevation data has different technical units/formats; do not apply it as a colour texture. Check the exact page and usage guidance when downloading.

### Lunar texture levels (2026-12-19)
Solar System Scope, CC BY 4.0, same source and terms as 2k_moon.jpg (1,053,869 bytes) above. Local System.Drawing JPEG reductions in public/assets/textures for simulator and mobile use: 1k_moon.jpg (196,147 bytes), 512_moon.jpg (47,707 bytes). Illustrative, no elevation data.
