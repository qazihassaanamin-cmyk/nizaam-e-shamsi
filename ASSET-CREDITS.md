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


## NASA 3D model shortlist — reviewed candidates, not yet downloaded

The following exact NASA Science pages expose downloadable models and list displayed
sources/credits. These are acquisition candidates only. Do not describe them as
included in the app or repository until the binary is downloaded, inspected and
committed. Re-check each page and usage notes at acquisition time.

| Asset | Displayed source/credit | Offered model | NASA source page | State |
|---|---|---|---|---|
| Apollo Lunar Module | NASA/Michael D. Carbajal | Apollo Lunar Module.glb | https://science.nasa.gov/3d-resources/apollo-lunar-module/ | Candidate — not downloaded |
| Saturn V | NASA/Michael D. Carbajal | Saturn V.glb | https://science.nasa.gov/3d-resources/saturn-v/ | Candidate — not downloaded |
| Space Shuttle (D) | NASA/Johnson Space Center | Space Shuttle (D).glb | https://science.nasa.gov/3d-resources/space-shuttle-d/ | Candidate — not downloaded |
| International Space Station (B) | NASA/Michael D. Carbajal | International Space Station (ISS) (B).glb | https://science.nasa.gov/3d-resources/international-space-station-iss-b/ | Candidate — not downloaded |
| Mars 2020 Perseverance Rover | NASA/Jet Propulsion Laboratory | Mars 2020 Perseverance Rover.glb | https://science.nasa.gov/3d-resources/mars-2020-perseverance-rover/ | Candidate — not downloaded |
| Ingenuity Mars Helicopter | NASA/Brian E. Kumanchik | Ingenuity Mars Helicopter.glb | https://science.nasa.gov/3d-resources/ingenuity-mars-helicopter/ | Candidate — not downloaded |
| OSIRIS-REx | NASA/Christopher R. Meaney | OSIRIS-REx.glb | https://science.nasa.gov/3d-resources/origins-spectral-interpretation-resource-identification-and-security-regolith-explorer-osiris-rex/ | Candidate — not downloaded |
| James Webb Space Telescope (B) | NASA/Christopher R. Meaney | James Webb Space Telescope (B).glb | https://science.nasa.gov/3d-resources/james-webb-space-telescope-b/ | Candidate — not downloaded |
| Voyager | NASA Visualization Technology Applications and Development (VTAD) | glTF 3D model package | https://science.nasa.gov/resource/voyager-3d-model/ | Candidate — check dependencies |
| Bennu | NASA Visualization Technology Applications and Development (VTAD) | glTF 3D model package | https://science.nasa.gov/resource/bennu-3d-model/ | Candidate — check dependencies |
| Hubble Space Telescope (B) | Verify exact displayed source/creator on page | Hubble Space Telescope (B).glb | https://science.nasa.gov/3d-resources/hubble-space-telescope-b/ | Candidate — not downloaded |

NASA 3D Resources states its listed assets are free to download and use subject to
NASA Images and Media Usage Guidelines. This shortlist does not replace reviewing
the exact page at acquisition time. NASA-hosted pages may contain third-party
material with separate rights. NASA insignia, logotype and identifiers are protected
and are not project branding.

After acquisition, add the exact local path, file size, conversion/optimisation
changes, date checked and required attribution to the Additional assets table above.
Keep candidate and acquired states distinct.


## Moon asset candidates — not downloaded or approved yet

The repository's Solar System Scope texture list already includes 2k_moon.jpg. The following NASA sources are alternatives/additional candidates. Do not describe them as bundled until their binary files are downloaded, inspected, usage conditions checked and committed.

| Candidate | Source / displayed credit | File and reported size | Source page | Status |
|---|---|---|---|---|
| NASA Moon web model | NASA's Goddard Space Flight Center; producer Dan Gallagher (eMITS); data provider Ernie Wright (USRA); analysts Tuomas Kankola and Josh Klint; technical support Aaron E. Lepsch | moon_small.glb, 13.2 MB | https://svs.gsfc.nasa.gov/14959 | Candidate — not downloaded |
| NASA Moon colour map | NASA Goddard Space Flight Center; visualizer Ernie Wright (USRA); scientist Noah Petro (NASA/GSFC) | lroc_color_2k.jpg, 2048 × 1024 | https://science.nasa.gov/svs/cgi-moon-kit/ | Candidate — not downloaded |

The CGI Moon Kit page describes the colour map as a visualisation product optimised for appearance, not scientific measurement. Its separate LOLA elevation data has different technical units/formats; do not apply it as a colour texture. Check the exact page and usage guidance when downloading.
