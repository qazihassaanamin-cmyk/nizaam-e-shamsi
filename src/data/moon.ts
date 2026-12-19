export const MOON_ACCESS_DATE = "2026-12-19";

export const MOON_SOURCE_URL = "https://science.nasa.gov/moon/facts/";
export const MOON_FACTSHEET_URL = "https://nssdc.gsfc.nasa.gov/planetary/factsheet/";
export const MOON_EXPLORATION_URL = "https://science.nasa.gov/moon/exploration/";
export const MOON_MISSIONS_URL = "https://science.nasa.gov/moon/missions/";

export interface SourcedFact<T> {
  value: T;
  unit?: string;
  sourceUrl: string;
  accessed: string;
  caveat?: string;
}

const fact = <T,>(
  value: T,
  unit: string | undefined,
  sourceUrl: string,
  caveat?: string,
): SourcedFact<T> => ({
  value,
  ...(unit ? { unit } : {}),
  sourceUrl,
  accessed: MOON_ACCESS_DATE,
  ...(caveat ? { caveat } : {}),
});

export interface MoonProfile {
  id: string;
  name: string;
  classification: SourcedFact<string>;
  introduction: SourcedFact<string>;
  diameter: SourcedFact<number>;
  meanEarthDistance: SourcedFact<number>;
  gravity: SourcedFact<number>;
  orbitalPeriod: SourcedFact<number>;
  rotationPeriod: SourcedFact<number>;
  phaseCycle: SourcedFact<number>;
  surface: SourcedFact<string>;
  craters: SourcedFact<string>;
  phases: SourcedFact<string>;
  synchronousRotation: SourcedFact<string>;
  milestones: SourcedFact<string>[];
  narration: string;
  quiz: {
    prompt: string;
    choices: string[];
    answerIndex: number;
    explanation: string;
    source: { sourceUrl: string; accessed: string };
  };
  sources: { title: string; url: string; label: string }[];
  assetCredit: { title: string; creator: string; sourceUrl: string; licence: string; note: string };
}

export const moonProfile: MoonProfile = {
  id: "moon",
  name: "Moon",
  classification: fact(
    "Natural satellite of Earth",
    undefined,
    MOON_SOURCE_URL,
    "The Moon is Earth's only natural satellite; it is not a planet.",
  ),
  introduction: fact(
    "The Moon is Earth's natural satellite and the fifth largest moon in the Solar System. It formed about 4.5 billion years ago and has been visited by robotic probes and crewed Apollo missions.",
    undefined,
    MOON_SOURCE_URL,
  ),
  diameter: fact(
    3475,
    "km",
    MOON_FACTSHEET_URL,
    "Mean diameter; radius is about 1,737 km. This is a measured mean value, not an instantaneous extent.",
  ),
  meanEarthDistance: fact(
    384400,
    "km",
    MOON_FACTSHEET_URL,
    "Mean centre-to-centre Earth–Moon distance. This is the orbital semi-major axis, not the instantaneous distance, which changes through the month.",
  ),
  gravity: fact(
    1.62,
    "m/s²",
    MOON_FACTSHEET_URL,
    "Surface gravity at the Moon's equator; about one-sixth of Earth's.",
  ),
  orbitalPeriod: fact(
    27.3,
    "Earth days",
    MOON_FACTSHEET_URL,
    "Sidereal orbital period: time to orbit Earth once relative to the stars. Distinct from the 29.5-day phase cycle.",
  ),
  rotationPeriod: fact(
    27.3,
    "Earth days",
    MOON_FACTSHEET_URL,
    "The Moon rotates once on its axis in about the same time it takes to orbit Earth — this is synchronous rotation.",
  ),
  phaseCycle: fact(
    29.5,
    "Earth days",
    MOON_SOURCE_URL,
    "Synodic month: the cycle of lunar phases as seen from Earth (new Moon to new Moon). Longer than the 27.3-day sidereal orbit because Earth also moves around the Sun.",
  ),
  surface: fact(
    "Cratered grey regolith with dark basaltic maria (seas) and brighter highlands, shaped by impact craters. No atmosphere, no weather, no liquid water.",
    undefined,
    MOON_SOURCE_URL,
    "Surface appearance is based on visualisation mapping; small-scale features are representative.",
  ),
  craters: fact(
    "Impact craters formed by meteoroid and asteroid strikes over billions of years. Without wind or water to erode them, many craters remain preserved.",
    undefined,
    MOON_SOURCE_URL,
  ),
  phases: fact(
    "The Moon does not produce its own light. The changing sunlit fraction we see from Earth — new, crescent, quarter, gibbous, full — is the phase cycle.",
    undefined,
    MOON_SOURCE_URL,
    "A phase is the sunlit portion visible from Earth, not the Moon being partially shadowed by Earth.",
  ),
  synchronousRotation: fact(
    "The Moon spins once per orbit, so the same hemisphere — the near side — generally faces Earth. The far side is not permanently dark; it receives sunlight just like the near side.",
    undefined,
    MOON_SOURCE_URL,
    "Synchronous rotation is tidal locking; 'dark side' is a misnomer.",
  ),
  milestones: [
    fact(
      "Robotic precursors: Luna 1 flyby (1959), Luna 2 impact (1959), Luna 3 first far-side images (1959), Surveyor 1 first successful U.S. soft landing (1966).",
      undefined,
      MOON_EXPLORATION_URL,
      "Linked to the Apollo 11 story in Phase 15 (Mission Hangar / Moon story).",
    ),
    fact(
      "Apollo 11: first crewed lunar landing, July 20, 1969, Sea of Tranquility; Neil Armstrong and Buzz Aldrin descended in Eagle while Michael Collins remained in Columbia.",
      undefined,
      MOON_MISSIONS_URL,
      "Apollo 11 was the first crewed landing, not the first robotic visit to the Moon.",
    ),
  ],
  narration:
    "Hello, I'm the Moon, Earth's natural satellite. I am a cratered, grey world with no atmosphere and no weather. My surface shows dark maria and brighter highlands, all shaped by ancient impacts. I am locked in synchronous rotation: I spin once for every orbit around Earth, so the same near side generally faces you. My far side is not permanently dark — it gets sunlight too. I orbit Earth about every 27.3 days, while the cycle of phases you see from Earth takes about 29.5 days. The average distance between us is about 384,400 kilometres, and my diameter is about 3,475 kilometres.",
  quiz: {
    prompt: "What does it mean that the Moon is in synchronous rotation?",
    choices: [
      "It always shows the same face to Earth",
      "It never receives sunlight",
      "It does not rotate at all",
    ],
    answerIndex: 0,
    explanation:
      "Synchronous rotation means the Moon spins once per orbit, so the same near side generally faces Earth. The far side still receives sunlight; it is not permanently dark.",
    source: { sourceUrl: MOON_SOURCE_URL, accessed: MOON_ACCESS_DATE },
  },
  sources: [
    { title: "NASA Moon facts", url: MOON_SOURCE_URL, label: "NASA Moon facts" },
    { title: "NASA NSSDC Planetary Fact Sheet", url: MOON_FACTSHEET_URL, label: "NSSDC fact sheet" },
    { title: "NASA Moon exploration", url: MOON_EXPLORATION_URL, label: "NASA Moon exploration" },
    { title: "NASA Moon missions", url: MOON_MISSIONS_URL, label: "NASA Moon missions" },
  ],
  assetCredit: {
    title: "Moon surface map",
    creator: "Solar System Scope",
    sourceUrl: "https://www.solarsystemscope.com/textures/",
    licence: "CC BY 4.0",
    note: "Existing project texture 2k_moon.jpg. Equirectangular visualisation map based on NASA imagery and elevation data; colours may be enhanced and some regions filled. Not scientific measurement data. Credit: Planetary texture maps: Solar System Scope (solarsystemscope.com), CC BY 4.0.",
  },
};
