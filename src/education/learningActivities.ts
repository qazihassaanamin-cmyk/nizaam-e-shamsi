import type { PlanetaryId } from "./planetEducation";
import { ACCESS_DATE } from "./planetEducation";
import { MOON_SOURCE_URL } from "../data/moon";

export interface ActivitySource {
  sourceUrl: string;
  accessed: string;
  unit?: string;
  caveat?: string;
}

export interface ChoiceQuestion {
  prompt: string;
  choices: string[];
  answerIndex: number;
  explanation: string;
  source: ActivitySource;
}

export interface MiniMission {
  id: string;
  title: string;
  planetId: PlanetaryId;
  observation: string;
  prediction: ChoiceQuestion;
  exploration: string;
  explanation: string;
  check: ChoiceQuestion;
}

const source = (
  sourceUrl: string,
  unit?: string,
  caveat?: string,
): ActivitySource => ({
  sourceUrl,
  accessed: ACCESS_DATE,
  ...(unit ? { unit } : {}),
  ...(caveat ? { caveat } : {}),
});

const factSheet = "https://nssdc.gsfc.nasa.gov/planetary/factsheet/";
const jupiterFacts = "https://science.nasa.gov/jupiter/jupiter-facts/";
const uranusFacts = "https://science.nasa.gov/uranus/facts/";
const venusFacts = "https://science.nasa.gov/venus/venus-facts/";
const neptuneFacts = "https://science.nasa.gov/neptune/neptune-facts/";

export const miniMissions: MiniMission[] = [
  {
    id: "mercury-day",
    title: "Mercury: spin versus sunrise",
    planetId: "mercury",
    observation:
      "Focus Mercury in the scene. Its slow spin and fast trip around the Sun combine to make a long solar day.",
    prediction: {
      prompt: "About how long is one Mercury noon-to-noon solar day?",
      choices: ["59 Earth days", "176 Earth days", "88 Earth days"],
      answerIndex: 1,
      explanation:
        "A Mercury solar day is about 176 Earth days. The 59-day figure is its approximate rotation period relative to the stars.",
      source: source(
        factSheet,
        "Earth days",
        "Sidereal rotation and noon-to-noon solar day are distinct intervals.",
      ),
    },
    exploration:
      "Select Mercury and compare its rotation and solar-day facts in the profile. The 3D spin is illustrative, not time-accurate.",
    explanation:
      "Mercury rotates slowly while moving quickly along its orbit. Its spin-orbit relationship makes a solar day last about two Mercury years.",
    check: {
      prompt: "Which value describes Mercury rotating once relative to distant stars?",
      choices: ["About 59 Earth days", "About 176 Earth days", "About 365 Earth days"],
      answerIndex: 0,
      explanation:
        "The sidereal rotation is 1,407.6 hours, or about 58.7 Earth days. The longer 4,222.6-hour interval is the solar day.",
      source: source(factSheet, "Earth days", "Rotation is relative to distant stars."),
    },
  },
  {
    id: "jupiter-bands",
    title: "Jupiter: read the cloud bands",
    planetId: "jupiter",
    observation:
      "Focus Jupiter and inspect its bands and large storm. The texture represents an atmosphere, not a rocky surface.",
    prediction: {
      prompt: "What do Jupiter's light and dark stripes represent?",
      choices: ["Solid rock ridges", "Cloud zones and belts", "The edge of its rings"],
      answerIndex: 1,
      explanation:
        "The bands are atmospheric clouds and jet streams. The Great Red Spot is a giant storm, not a landform.",
      source: source(jupiterFacts),
    },
    exploration:
      "Select Jupiter in the 3D view and look for the representative bands and storm pattern on its cloud tops.",
    explanation:
      "Jupiter's rapid rotation organizes cloud motions into east-west belts and zones. The supplied texture is a representative visualization, not live weather.",
    check: {
      prompt: "Which description best fits the Great Red Spot?",
      choices: ["A giant atmospheric storm", "A permanent solid mountain", "A gap in Jupiter's rings"],
      answerIndex: 0,
      explanation:
        "NASA describes the Great Red Spot as a long-lived giant storm in Jupiter's atmosphere.",
      source: source(jupiterFacts),
    },
  },
  {
    id: "uranus-tilt",
    title: "Uranus: a world on its side",
    planetId: "uranus",
    observation:
      "Focus Uranus and notice the unusual orientation of its axis marker relative to the orbital plane.",
    prediction: {
      prompt: "How does Uranus's roughly 97.8-degree axial tilt appear?",
      choices: ["Nearly upright", "Almost sideways", "Exactly face-on to the Sun"],
      answerIndex: 1,
      explanation:
        "A tilt near 90 degrees makes Uranus appear to roll around the Sun as it orbits.",
      source: source(uranusFacts, "degrees", "Tilt is measured relative to its orbital plane."),
    },
    exploration:
      "Select Uranus in the scene and compare its visible axis indicator with the flat orbital guides.",
    explanation:
      "Uranus's axis is tilted about 97.8 degrees relative to its orbital path. The model uses a simplified axis marker to make that orientation visible.",
    check: {
      prompt: "Which statement about Uranus is supported by NASA's overview?",
      choices: [
        "Voyager 2 is the only spacecraft to have visited it",
        "Several landers have mapped its solid surface",
        "It has no atmosphere",
      ],
      answerIndex: 0,
      explanation:
        "Voyager 2 flew past Uranus in 1986. Uranus is an ice giant with a deep atmosphere, not a solid surface for landers.",
      source: source(uranusFacts, "year", "The date refers to the Voyager 2 flyby."),
    },
  },
];

export interface QuizQuestion extends ChoiceQuestion {
  id: string;
  planetId: PlanetaryId;
}

export const quizQuestions: QuizQuestion[] = [
  {
    id: "venus-heat",
    planetId: "venus",
    prompt: "Why is Venus hotter at the surface than Mercury?",
    choices: [
      "Venus is closer to the Sun",
      "Its dense atmosphere traps heat",
      "Venus rotates faster",
    ],
    answerIndex: 1,
    explanation:
      "Venus's dense atmosphere drives a strong greenhouse effect. Mercury is closer to the Sun but has only a very thin exosphere.",
    source: source(venusFacts),
  },
  {
    id: "earth-day",
    planetId: "earth",
    prompt: "Which pair best describes Earth's rotation and solar day?",
    choices: [
      "23.9-hour rotation; 24-hour solar day",
      "24-hour rotation; 365-day solar day",
      "365-day rotation; 23.9-hour solar day",
    ],
    answerIndex: 0,
    explanation:
      "Earth's sidereal rotation is about 23.9 hours; its average noon-to-noon solar day is 24 hours.",
    source: source(
      factSheet,
      "hours",
      "Rotation is relative to distant stars; a solar day is noon to noon.",
    ),
  },
  {
    id: "jupiter-clouds",
    planetId: "jupiter",
    prompt: "What are Jupiter's belts, zones, and Great Red Spot?",
    choices: [
      "Cloud bands and a giant storm",
      "Rock layers and a crater",
      "The main rings and a moon shadow",
    ],
    answerIndex: 0,
    explanation:
      "Jupiter is a gas giant without a solid surface. Its visible bands are atmospheric clouds, and the Great Red Spot is a storm.",
    source: source(jupiterFacts),
  },
  {
    id: "neptune-discovery",
    planetId: "neptune",
    prompt: "How was Neptune first located in the 19th century?",
    choices: [
      "A lander found it",
      "Astronomers predicted its position mathematically",
      "Voyager 2 discovered it from space",
    ],
    answerIndex: 1,
    explanation:
      "Calculations based on irregularities in Uranus's orbit predicted a new planet's position; Neptune was observed in 1846.",
    source: source(neptuneFacts),
  },
  {
    id: "moon-synchronous",
    planetId: "moon",
    prompt: "Why does the same side of the Moon generally face Earth?",
    choices: [
      "The Moon does not rotate",
      "The Moon spins once for every orbit around Earth",
      "Earth blocks the Moon's rotation",
    ],
    answerIndex: 1,
    explanation:
      "The Moon is in synchronous rotation (tidally locked): it rotates once per orbit, so the same near side faces Earth. The far side still receives sunlight; it is not permanently dark.",
    source: source(MOON_SOURCE_URL),
  },
];

export interface GlossaryEntry extends ActivitySource {
  term: string;
  definition: string;
}

export const glossary: GlossaryEntry[] = [
  {
    term: "Astronomical unit (AU)",
    definition:
      "A distance unit defined from Earth's average distance from the Sun; useful for comparing planetary orbits.",
    ...source("https://nssdc.gsfc.nasa.gov/planetary/factsheet/planetfact_notes.html"),
  },
  {
    term: "Equatorial diameter",
    definition:
      "The distance through a body's centre from one point on its equator to the opposite side.",
    ...source("https://nssdc.gsfc.nasa.gov/planetary/factsheet/planetfact_notes.html"),
  },
  {
    term: "Mean Sun-distance",
    definition:
      "The orbit's semi-major axis: an average orbital distance, not a body's live position.",
    ...source("https://nssdc.gsfc.nasa.gov/planetary/factsheet/planetfact_notes.html"),
  },
  {
    term: "Rotation period",
    definition:
      "The time a planet takes to rotate once relative to distant stars; a negative sign indicates retrograde rotation in the fact sheet.",
    ...source("https://nssdc.gsfc.nasa.gov/planetary/factsheet/planetfact_notes.html"),
  },
  {
    term: "Solar day",
    definition:
      "The average time from one local noon to the next at the equator.",
    ...source("https://nssdc.gsfc.nasa.gov/planetary/factsheet/planetfact_notes.html"),
  },
  {
    term: "Orbital period",
    definition:
      "The time a planet takes to complete an orbit around the Sun; this profile reports Earth days.",
    ...source("https://nssdc.gsfc.nasa.gov/planetary/factsheet/planetfact_notes.html"),
  },
  {
    term: "Terrestrial planet",
    definition:
      "A rocky planet, such as Mercury, Venus, Earth, or Mars.",
    ...source("https://science.nasa.gov/solar-system/planets/"),
  },
  {
    term: "Gas giant / ice giant",
    definition:
      "Giant planets with deep atmospheres; Jupiter and Saturn are gas giants, while Uranus and Neptune are ice giants.",
    ...source("https://science.nasa.gov/solar-system/planets/"),
  },
];

export const activitySourceDate = ACCESS_DATE;
