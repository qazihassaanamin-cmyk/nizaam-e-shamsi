export type PlanetId =
  | "sun"
  | "mercury"
  | "venus"
  | "earth"
  | "mars"
  | "jupiter"
  | "saturn"
  | "uranus"
  | "neptune"
  | "moon";

export type BodyKind =
  | "Star"
  | "Terrestrial planet"
  | "Ocean world"
  | "Gas giant"
  | "Ice giant"
  | "Natural satellite";

export interface PlanetSummary {
  id: PlanetId;
  name: string;
  kind: BodyKind;
  symbol: string;
  accent: string;
  description: string;
  parentBodyId?: PlanetId;
}

export const planets: PlanetSummary[] = [
  {
    id: "sun",
    name: "Sun",
    kind: "Star",
    symbol: "S",
    accent: "#e9b76a",
    description: "The star at the centre of our Solar System.",
  },
  {
    id: "mercury",
    name: "Mercury",
    kind: "Terrestrial planet",
    symbol: "Me",
    accent: "#a69d90",
    description: "The smallest planet and the closest world to the Sun.",
  },
  {
    id: "venus",
    name: "Venus",
    kind: "Terrestrial planet",
    symbol: "V",
    accent: "#d8b07a",
    description: "A cloud-covered world with a dense atmosphere.",
  },
  {
    id: "earth",
    name: "Earth",
    kind: "Ocean world",
    symbol: "E",
    accent: "#66b8d6",
    description: "Our ocean world, with a dynamic atmosphere and life.",
  },
  {
    id: "moon",
    name: "Moon",
    kind: "Natural satellite",
    symbol: "M",
    accent: "#b9c4c8",
    description: "Earth's natural satellite, a cratered world locked in synchronous rotation.",
    parentBodyId: "earth",
  },
  {
    id: "mars",
    name: "Mars",
    kind: "Terrestrial planet",
    symbol: "Ma",
    accent: "#c87959",
    description: "A cold desert planet shaped by ancient water and dust.",
  },
  {
    id: "jupiter",
    name: "Jupiter",
    kind: "Gas giant",
    symbol: "J",
    accent: "#c79e78",
    description: "The largest planet, wrapped in deep and turbulent cloud bands.",
  },
  {
    id: "saturn",
    name: "Saturn",
    kind: "Gas giant",
    symbol: "Sa",
    accent: "#d7bd86",
    description: "A pale giant surrounded by a broad, layered ring system.",
  },
  {
    id: "uranus",
    name: "Uranus",
    kind: "Ice giant",
    symbol: "U",
    accent: "#82c8d1",
    description: "An icy giant with a striking sideways axial tilt.",
  },
  {
    id: "neptune",
    name: "Neptune",
    kind: "Ice giant",
    symbol: "N",
    accent: "#4e78bb",
    description: "A distant blue world with powerful atmospheric winds.",
  },
];
