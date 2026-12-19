import type { PlanetId } from "../data/planets";
import {
  MOON_ACCESS_DATE,
  MOON_MISSIONS_URL,
  MOON_SOURCE_URL,
} from "../data/moon";

export interface SourcedFact<T> {
  value: T;
  unit?: string;
  sourceUrl: string;
  accessed: string;
  caveat?: string;
}

export type PlanetaryId = Exclude<PlanetId, "sun">;
export type WorldId = Exclude<PlanetaryId, "moon">;

export interface PlanetProfile {
  id: WorldId;
  classification: SourcedFact<string>;
  overview: SourcedFact<string>;
  highlights: SourcedFact<string>[];
  diameter: SourcedFact<number>;
  meanSunDistance: SourcedFact<number>;
  rotation: SourcedFact<number>;
  solarDay: SourcedFact<number>;
  orbitalPeriod: SourcedFact<number>;
  gravity: SourcedFact<number>;
  atmosphere: SourcedFact<string>;
  notableMoons: SourcedFact<string[]>;
  axialTilt?: SourcedFact<number>;
}

export interface MissionHistory {
  title: string;
  era: string;
  summary: string;
  sourceUrl: string;
  sourceLabel: string;
  planetSourceUrl: string;
  accessed: string;
}

export const FACTSHEET_URL = "https://nssdc.gsfc.nasa.gov/planetary/factsheet/";
export const FACTSHEET_NOTES_URL =
  "https://nssdc.gsfc.nasa.gov/planetary/factsheet/planetfact_notes.html";
export const ACCESS_DATE = "2026-12-19";

const fact = <T,>(
  value: T,
  unit: string | undefined,
  sourceUrl: string,
  caveat?: string,
): SourcedFact<T> => ({
  value,
  ...(unit ? { unit } : {}),
  sourceUrl,
  accessed: ACCESS_DATE,
  ...(caveat ? { caveat } : {}),
});

const factsheetFact = <T,>(
  value: T,
  unit: string | undefined,
  caveat?: string,
): SourcedFact<T> => fact(value, unit, FACTSHEET_URL, caveat);

const planetUrl = {
  mercury: "https://science.nasa.gov/mercury/facts/",
  venus: "https://science.nasa.gov/venus/venus-facts/",
  earth: "https://science.nasa.gov/earth/facts/",
  mars: "https://science.nasa.gov/mars/facts/",
  jupiter: "https://science.nasa.gov/jupiter/jupiter-facts/",
  saturn: "https://science.nasa.gov/saturn/facts/",
  uranus: "https://science.nasa.gov/uranus/facts/",
  neptune: "https://science.nasa.gov/neptune/neptune-facts/",
} satisfies Record<WorldId, string>;

const planetFact = <T,>(
  id: WorldId,
  value: T,
  unit?: string,
  caveat?: string,
): SourcedFact<T> => fact(value, unit, planetUrl[id], caveat);
const highlightFacts = (id: WorldId, values: string[]) =>
  values.map((value) => planetFact(id, value));

const equatorialDiameter = (value: number) =>
  factsheetFact(
    value,
    "km",
    "Measured across the equator.",
  );
const meanDistance = (value: number) =>
  factsheetFact(
    value,
    "million km",
    "Mean Sun-distance is the orbit's semi-major axis, not the current distance.",
  );
const rotation = (value: number) =>
  factsheetFact(
    value,
    "hours",
    "Sidereal rotation relative to distant stars; a negative sign indicates retrograde rotation.",
  );
const solarDay = (value: number) =>
  factsheetFact(
    value,
    "hours",
    "Solar day: average noon-to-noon interval at the equator.",
  );
const orbitalPeriod = (value: number) =>
  factsheetFact(
    value,
    "Earth days",
    "NASA fact-sheet tropical orbital period; shown in Earth days.",
  );
const gravity = (value: number, caveat?: string) =>
  factsheetFact(
    value,
    "m/s²",
    caveat ?? "Equatorial gravitational acceleration includes rotational effects.",
  );

export const planetProfiles: Record<WorldId, PlanetProfile> = {
  mercury: {
    id: "mercury",
    classification: planetFact("mercury", "Terrestrial planet"),
    overview: planetFact(
      "mercury",
      "The smallest planet and the closest world to the Sun, with an ancient, heavily cratered surface.",
    ),
    highlights: highlightFacts("mercury", [
      "Its surface is scarred by impact craters and long cliffs.",
      "It has a very thin exosphere rather than a substantial atmosphere.",
      "Water ice can persist in permanently shadowed polar craters.",
    ]),
    diameter: equatorialDiameter(4879),
    meanSunDistance: meanDistance(57.9),
    rotation: rotation(1407.6),
    solarDay: solarDay(4222.6),
    orbitalPeriod: orbitalPeriod(88),
    gravity: gravity(3.7),
    atmosphere: planetFact(
      "mercury",
      "A thin exosphere made mostly of oxygen, sodium, hydrogen, helium, and potassium.",
      undefined,
      "Mercury has no substantial atmosphere; exosphere composition is from NASA's overview.",
    ),
    notableMoons: planetFact("mercury", [], undefined, "No known natural moons."),
  },
  venus: {
    id: "venus",
    classification: planetFact("venus", "Terrestrial planet"),
    overview: planetFact(
      "venus",
      "A rocky world wrapped in dense clouds; its powerful greenhouse atmosphere makes it the hottest planet.",
    ),
    highlights: highlightFacts("venus", [
      "Its thick atmosphere traps heat in a runaway greenhouse effect.",
      "Sulfuric-acid clouds hide the surface from ordinary visible-light views.",
      "Venus rotates retrograde, opposite the direction of most planets.",
    ]),
    diameter: equatorialDiameter(12104),
    meanSunDistance: meanDistance(108.2),
    rotation: rotation(-5832.5),
    solarDay: solarDay(2802),
    orbitalPeriod: orbitalPeriod(224.7),
    gravity: gravity(8.9),
    atmosphere: planetFact(
      "venus",
      "A dense, carbon-dioxide-rich atmosphere with sulfuric-acid clouds.",
      undefined,
      "Cloud-top and surface conditions differ greatly; the default globe shows cloud tops.",
    ),
    notableMoons: planetFact("venus", [], undefined, "No known natural moons."),
  },
  earth: {
    id: "earth",
    classification: planetFact("earth", "Terrestrial planet"),
    overview: planetFact(
      "earth",
      "A rocky ocean world with a protective atmosphere and the only life known to us.",
    ),
    highlights: [
      planetFact("earth", "Liquid water covers most of its surface."),
      planetFact(
        "earth",
        "Its atmosphere is about 78% nitrogen and 21% oxygen.",
        "percent by volume",
        "Percentages are rounded; composition is near Earth's surface.",
      ),
      planetFact("earth", "Its axial tilt helps produce the yearly cycle of seasons."),
    ],
    diameter: equatorialDiameter(12756),
    meanSunDistance: meanDistance(149.6),
    rotation: rotation(23.9),
    solarDay: solarDay(24),
    orbitalPeriod: orbitalPeriod(365.2),
    gravity: gravity(9.8),
    atmosphere: planetFact(
      "earth",
      "About 78% nitrogen, 21% oxygen, and roughly 1% other gases.",
      "percent by volume",
      "Percentages are rounded; composition is near Earth's surface.",
    ),
    notableMoons: planetFact("earth", ["Moon"], undefined, "The Moon is Earth's only natural moon."),
  },
  mars: {
    id: "mars",
    classification: planetFact("mars", "Terrestrial planet"),
    overview: planetFact(
      "mars",
      "A cold desert world with a dusty, rusty surface, polar ice, volcanoes, and canyons.",
    ),
    highlights: highlightFacts("mars", [
      "Iron minerals in its dust oxidize, giving the surface its reddish appearance.",
      "Its thin atmosphere cannot keep liquid water stable on the surface for long.",
      "Its two small moons are Phobos and Deimos.",
    ]),
    diameter: equatorialDiameter(6792),
    meanSunDistance: meanDistance(228),
    rotation: rotation(24.6),
    solarDay: solarDay(24.7),
    orbitalPeriod: orbitalPeriod(687),
    gravity: gravity(3.7),
    atmosphere: planetFact(
      "mars",
      "A thin atmosphere made mostly of carbon dioxide, nitrogen, and argon.",
    ),
    notableMoons: planetFact("mars", ["Phobos", "Deimos"]),
  },
  jupiter: {
    id: "jupiter",
    classification: planetFact("jupiter", "Gas giant"),
    overview: planetFact(
      "jupiter",
      "The largest planet, with fast-moving cloud belts, zones, and long-lived storms.",
    ),
    highlights: highlightFacts("jupiter", [
      "Its visible stripes are atmospheric cloud bands, not solid landforms.",
      "The Great Red Spot is a giant storm.",
      "Io, Europa, Ganymede, and Callisto are its four largest moons.",
    ]),
    diameter: equatorialDiameter(142984),
    meanSunDistance: meanDistance(778.5),
    rotation: rotation(9.9),
    solarDay: solarDay(9.9),
    orbitalPeriod: orbitalPeriod(4331),
    gravity: gravity(
      23.1,
      "At the 1-bar pressure level in Jupiter's atmosphere; it has no solid surface.",
    ),
    atmosphere: planetFact(
      "jupiter",
      "Mostly hydrogen and helium, with visible cloud layers and powerful jet streams.",
      undefined,
      "Jupiter has no solid surface; gravity is tabulated at the 1-bar level.",
    ),
    notableMoons: planetFact("jupiter", ["Io", "Europa", "Ganymede", "Callisto"]),
  },
  saturn: {
    id: "saturn",
    classification: planetFact("saturn", "Gas giant"),
    overview: planetFact(
      "saturn",
      "A hydrogen-and-helium giant known for its broad rings and diverse icy moons.",
    ),
    highlights: highlightFacts("saturn", [
      "Its rings are made mostly of countless pieces of ice and rock.",
      "Titan has methane lakes; Enceladus sprays material from its interior.",
      "The cloud atmosphere has bands, jet streams, and storms.",
    ]),
    diameter: equatorialDiameter(120536),
    meanSunDistance: meanDistance(1432),
    rotation: rotation(10.7),
    solarDay: solarDay(10.7),
    orbitalPeriod: orbitalPeriod(10747),
    gravity: gravity(
      9,
      "At the 1-bar pressure level in Saturn's atmosphere; it has no solid surface.",
    ),
    atmosphere: planetFact(
      "saturn",
      "Mostly hydrogen and helium, with cloud bands, jet streams, and storms.",
      undefined,
      "Saturn has no solid surface; gravity is tabulated at the 1-bar level.",
    ),
    notableMoons: planetFact("saturn", ["Titan", "Enceladus"]),
  },
  uranus: {
    id: "uranus",
    classification: planetFact("uranus", "Ice giant"),
    overview: planetFact(
      "uranus",
      "A cold, blue-green ice giant that rotates at an extreme angle, appearing to roll around the Sun.",
    ),
    highlights: highlightFacts("uranus", [
      "Its extreme axial tilt makes its rotation look sideways.",
      "Methane in the atmosphere absorbs red light and contributes to its blue-green appearance.",
      "Voyager 2 remains the only spacecraft to have visited Uranus.",
    ]),
    diameter: equatorialDiameter(51118),
    axialTilt: factsheetFact(
      97.8,
      "degrees",
      "Obliquity to orbit: the axis tilt relative to a line perpendicular to the orbital plane.",
    ),
    meanSunDistance: meanDistance(2867),
    rotation: rotation(-17.2),
    solarDay: solarDay(17.2),
    orbitalPeriod: orbitalPeriod(30589),
    gravity: gravity(
      8.7,
      "At the 1-bar pressure level in Uranus's atmosphere; it has no solid surface.",
    ),
    atmosphere: planetFact(
      "uranus",
      "Mostly hydrogen and helium, with methane and traces of water and ammonia.",
      undefined,
      "Uranus is an ice giant without a solid surface.",
    ),
    notableMoons: fact(
      ["Titania", "Oberon", "Miranda"],
      undefined,
      "https://science.nasa.gov/uranus/moons/",
      "Examples among Uranus's major moons; not a complete list.",
    ),
  },
  neptune: {
    id: "neptune",
    classification: planetFact("neptune", "Ice giant"),
    overview: planetFact(
      "neptune",
      "A distant, cold ice giant with fast winds and a deep-blue appearance in many processed images.",
    ),
    highlights: highlightFacts("neptune", [
      "It was located through mathematical prediction and observed in 1846.",
      "Voyager 2 made the only close flyby of Neptune so far.",
      "Triton travels around Neptune in the direction opposite to the planet's rotation.",
    ]),
    diameter: equatorialDiameter(49528),
    meanSunDistance: meanDistance(4515),
    rotation: rotation(16.1),
    solarDay: solarDay(16.1),
    orbitalPeriod: orbitalPeriod(59800),
    gravity: gravity(
      11,
      "At the 1-bar pressure level in Neptune's atmosphere; it has no solid surface.",
    ),
    atmosphere: planetFact(
      "neptune",
      "Mostly hydrogen and helium with a smaller amount of methane.",
      undefined,
      "Neptune has no solid surface; visible color can depend on image processing.",
    ),
    notableMoons: planetFact("neptune", ["Triton"]),
  },
};

export const sunProfile = {
  classification: fact(
    "Star",
    undefined,
    "https://science.nasa.gov/sun/facts/",
  ),
  overview: fact(
    "The star at the centre of our Solar System; its gravity binds the system and its energy drives planetary climates.",
    undefined,
    "https://science.nasa.gov/sun/facts/",
  ),
  highlights: [
    fact(
      "The Sun is a hot ball of electrically charged gas called plasma.",
      undefined,
      "https://science.nasa.gov/sun/facts/",
    ),
    fact(
      "Its visible photosphere is not a solid surface.",
      undefined,
      "https://science.nasa.gov/sun/facts/",
    ),
    fact(
      "Parker Solar Probe has flown through the Sun's corona.",
      undefined,
      "https://science.nasa.gov/mission/parker-solar-probe/",
    ),
  ],
};

export const missionHistory: Record<PlanetId, MissionHistory> = {
  sun: {
    title: "Parker Solar Probe",
    era: "2018–present",
    summary:
      "The probe became the first spacecraft to fly through the Sun's corona, measuring the environment around our star.",
    sourceUrl: "https://science.nasa.gov/mission/parker-solar-probe/",
    sourceLabel: "NASA Parker Solar Probe mission",
    planetSourceUrl: "https://science.nasa.gov/sun/facts/",
    accessed: ACCESS_DATE,
  },
  mercury: {
    title: "MESSENGER",
    era: "Mercury orbit: 2011–2015",
    summary:
      "The first spacecraft to orbit Mercury mapped its surface and investigated its composition, geology, and magnetic field.",
    sourceUrl: "https://science.nasa.gov/mission/messenger/",
    sourceLabel: "NASA MESSENGER mission",
    planetSourceUrl: planetUrl.mercury,
    accessed: ACCESS_DATE,
  },
  venus: {
    title: "Magellan",
    era: "Venus orbit: 1990–1994",
    summary:
      "Using radar, Magellan became the first spacecraft to image the entire surface of Venus and revealed evidence of volcanism and tectonic change.",
    sourceUrl: "https://science.nasa.gov/mission/magellan/",
    sourceLabel: "NASA Magellan mission",
    planetSourceUrl: planetUrl.venus,
    accessed: ACCESS_DATE,
  },
  earth: {
    title: "International Space Station",
    era: "Continuous human presence since 2000",
    summary:
      "The orbiting laboratory supports international crews and research in microgravity while circling Earth.",
    sourceUrl: "https://www.nasa.gov/international-space-station/",
    sourceLabel: "NASA International Space Station",
    planetSourceUrl: planetUrl.earth,
    accessed: ACCESS_DATE,
  },
  moon: {
    title: "Apollo 11",
    era: "First crewed lunar landing: 1969",
    summary:
      "Apollo 11 landed at the Sea of Tranquility on July 20, 1969. Earlier robotic missions had already reached the Moon, including Luna 2 and the first far-side images from Luna 3.",
    sourceUrl: MOON_MISSIONS_URL,
    sourceLabel: "NASA Moon missions",
    planetSourceUrl: MOON_SOURCE_URL,
    accessed: MOON_ACCESS_DATE,
  },
  mars: {
    title: "Mars 2020: Perseverance",
    era: "Jezero Crater landing: 2021",
    summary:
      "The rover is searching for signs of ancient microbial life and collecting rock and regolith samples for possible future return.",
    sourceUrl: "https://science.nasa.gov/mission/mars-2020-perseverance/",
    sourceLabel: "NASA Perseverance mission",
    planetSourceUrl: planetUrl.mars,
    accessed: ACCESS_DATE,
  },
  jupiter: {
    title: "Juno",
    era: "Jupiter orbit: 2016–present",
    summary:
      "The orbiter studies Jupiter's atmosphere, gravity, magnetic field, and polar storms to investigate how the giant planet formed and evolved.",
    sourceUrl: "https://science.nasa.gov/mission/juno/",
    sourceLabel: "NASA Juno mission",
    planetSourceUrl: planetUrl.jupiter,
    accessed: ACCESS_DATE,
  },
  saturn: {
    title: "Cassini–Huygens",
    era: "Saturn system: 2004–2017",
    summary:
      "Cassini studied Saturn, its rings, and its moons for more than a decade, including Titan and the active moon Enceladus.",
    sourceUrl: "https://science.nasa.gov/mission/cassini/",
    sourceLabel: "NASA Cassini–Huygens mission",
    planetSourceUrl: planetUrl.saturn,
    accessed: ACCESS_DATE,
  },
  uranus: {
    title: "Voyager 2",
    era: "Uranus flyby: 1986",
    summary:
      "Voyager 2 made the only spacecraft visit to Uranus, returning close-up observations of its atmosphere, rings, and moons.",
    sourceUrl: "https://science.nasa.gov/mission/voyager/",
    sourceLabel: "NASA Voyager mission",
    planetSourceUrl: planetUrl.uranus,
    accessed: ACCESS_DATE,
  },
  neptune: {
    title: "Voyager 2",
    era: "Neptune flyby: 1989",
    summary:
      "Voyager 2 made the first close observations of Neptune and its moon Triton; it remains the only spacecraft to visit the planet.",
    sourceUrl: "https://science.nasa.gov/mission/voyager/",
    sourceLabel: "NASA Voyager mission",
    planetSourceUrl: planetUrl.neptune,
    accessed: ACCESS_DATE,
  },
};
