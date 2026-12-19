export type MissionFilter =
  | "crewed"
  | "rocket"
  | "station"
  | "satellite"
  | "orbiter"
  | "lander"
  | "rover"
  | "rotorcraft"
  | "probe"
  | "observatory";

export type DestinationView =
  | "earth"
  | "moon"
  | "mars"
  | "planet"
  | "small-body"
  | "observation"
  | "sun"
  | "concept";

export interface MissionDestination {
  id: string;
  name: string;
  group: string;
  view: DestinationView;
  summary: string;
  caveat: string;
  sourceUrl: string;
}

export interface MissionCraft {
  id: string;
  name: string;
  shortName: string;
  classification: string;
  filters: MissionFilter[];
  operator: string;
  era: string;
  role: string;
  context: string;
  real: boolean;
  assetPath?: string;
  assetCredit: string;
  sourceUrl: string;
  sourceLabel: string;
  missionUrl?: string;
  destinations: string[];
  narration: string;
}

export const MISSION_ACCESS_DATE = "2026-12-19";

export const missionDestinations: MissionDestination[] = [
  {
    id: "earth-orbit",
    name: "Earth orbit",
    group: "Near Earth",
    view: "earth",
    summary: "A schematic orbital view for station and spacecraft history.",
    caveat: "Orbital paths and altitude are illustrative, not mission telemetry.",
    sourceUrl: "https://www.nasa.gov/international-space-station/",
  },
  {
    id: "apollo-launch-context",
    name: "Apollo launch history",
    group: "Mission History",
    view: "concept",
    summary: "Read about Saturn V's role launching Apollo spacecraft from Earth.",
    caveat: "Historical context, not a destination reached by the Saturn V itself.",
    sourceUrl: "https://www.nasa.gov/history/50-years-ago-the-first-flight-of-the-saturn-v/",
  },
  {
    id: "moon-sea-of-tranquility",
    name: "Moon · Sea of Tranquility",
    group: "Moon",
    view: "moon",
    summary: "The Apollo 11 landing region on the Moon's near side.",
    caveat: "The Lunar Module model is a general Apollo craft, not a reconstruction of Eagle's exact configuration.",
    sourceUrl: "https://www.nasa.gov/mission/apollo-11/",
  },
  {
    id: "moon-far-side",
    name: "Moon · far side",
    group: "Moon",
    view: "moon",
    summary: "A view of the lunar hemisphere that faces away from Earth.",
    caveat: "The far side receives sunlight; it is not permanently dark.",
    sourceUrl: "https://science.nasa.gov/moon/",
  },
  {
    id: "mercury",
    name: "Mercury",
    group: "Inner Solar System",
    view: "planet",
    summary: "The rocky planet nearest the Sun, studied in close-up by MESSENGER.",
    caveat: "This conceptual route does not represent a real trajectory or current spacecraft position.",
    sourceUrl: "https://science.nasa.gov/mercury/",
  },
  {
    id: "venus",
    name: "Venus",
    group: "Inner Solar System",
    view: "planet",
    summary: "A cloud-covered rocky planet explored by orbiters and atmospheric probes.",
    caveat: "This conceptual route does not represent a real trajectory or current spacecraft position.",
    sourceUrl: "https://science.nasa.gov/venus/",
  },
  {
    id: "mars-jezero",
    name: "Mars · Jezero Crater",
    group: "Mars",
    view: "mars",
    summary: "Perseverance explores the floor and rim of Jezero Crater.",
    caveat: "The route is a simplified visual simulation, not the rover's current position.",
    sourceUrl: "https://science.nasa.gov/mission/mars-2020-perseverance/",
  },
  {
    id: "asteroid-bennu",
    name: "Asteroid Bennu",
    group: "Small bodies",
    view: "small-body",
    summary: "OSIRIS-REx collected a sample from Bennu and returned it to Earth in 2023.",
    caveat: "The asteroid marker is schematic; this experience does not include a verified Bennu shape model.",
    sourceUrl: "https://science.nasa.gov/mission/osiris-rex/",
  },
  {
    id: "comet-67p",
    name: "Comet 67P/Churyumov–Gerasimenko",
    group: "Small bodies",
    view: "small-body",
    summary: "ESA's Rosetta mission orbited this comet and delivered the Philae lander.",
    caveat: "The marker is schematic; it is not Rosetta's measured comet shape model or flight path.",
    sourceUrl: "https://www.esa.int/Science_Exploration/Space_Science/Rosetta",
  },
  {
    id: "jupiter",
    name: "Jupiter",
    group: "Outer Solar System",
    view: "planet",
    summary: "Explore a gas giant visited by spacecraft flybys and orbiters.",
    caveat: "This conceptual route does not depict a real spacecraft trajectory.",
    sourceUrl: "https://science.nasa.gov/jupiter/",
  },
  {
    id: "europa",
    name: "Europa",
    group: "Outer Solar System",
    view: "planet",
    summary: "Jupiter's icy moon is a target of scientific investigation.",
    caveat: "No spacecraft has landed on Europa. The destination marker is schematic, not a local surface map.",
    sourceUrl: "https://science.nasa.gov/jupiter/moons/europa/",
  },
  {
    id: "saturn",
    name: "Saturn",
    group: "Outer Solar System",
    view: "planet",
    summary: "A ringed giant explored by robotic flybys and the Cassini orbiter.",
    caveat: "This conceptual route does not depict a real spacecraft trajectory.",
    sourceUrl: "https://science.nasa.gov/saturn/",
  },
  {
    id: "titan",
    name: "Titan",
    group: "Outer Solar System",
    view: "planet",
    summary: "Saturn's large moon, visited by the Huygens lander.",
    caveat: "A new journey here is a fictional visual simulation. The destination marker is schematic, not a local surface map.",
    sourceUrl: "https://science.nasa.gov/saturn/moons/titan/",
  },
  {
    id: "enceladus",
    name: "Enceladus",
    group: "Outer Solar System",
    view: "planet",
    summary: "An icy Saturnian moon studied by the Cassini mission.",
    caveat: "A new journey here is a fictional visual simulation. The destination marker is schematic, not a local surface map.",
    sourceUrl: "https://science.nasa.gov/saturn/moons/enceladus/",
  },
  {
    id: "uranus",
    name: "Uranus",
    group: "Outer Solar System",
    view: "planet",
    summary: "A distant ice giant visited by Voyager 2 during a flyby.",
    caveat: "This conceptual route does not depict the Voyager 2 trajectory.",
    sourceUrl: "https://science.nasa.gov/uranus/",
  },
  {
    id: "neptune",
    name: "Neptune",
    group: "Outer Solar System",
    view: "planet",
    summary: "A distant ice giant visited by Voyager 2 during a flyby.",
    caveat: "This conceptual route does not depict the Voyager 2 trajectory.",
    sourceUrl: "https://science.nasa.gov/neptune/",
  },
  {
    id: "pluto",
    name: "Pluto",
    group: "Outer Solar System",
    view: "planet",
    summary: "A dwarf planet explored during the New Horizons flyby.",
    caveat: "A new journey here is a fictional visual simulation. The destination marker is schematic, not a local surface map.",
    sourceUrl: "https://science.nasa.gov/dwarf-planets/pluto/",
  },
  {
    id: "carina-nebula",
    name: "Carina Nebula · star-forming region",
    group: "Deep-space observations",
    view: "observation",
    summary: "A Webb observation target within a region where stars are forming.",
    caveat: "This is an observation field, not a physical landing destination.",
    sourceUrl: "https://science.nasa.gov/mission/webb/science-overview/",
  },
  {
    id: "galaxy-deep-field",
    name: "Distant galaxies · deep field",
    group: "Deep-space observations",
    view: "observation",
    summary: "A telescope points toward distant galaxies to collect their light.",
    caveat: "This is an observation field, not a physical landing destination.",
    sourceUrl: "https://science.nasa.gov/mission/webb/",
  },
  {
    id: "exoplanet-atmospheres",
    name: "Exoplanet atmospheres",
    group: "Deep-space observations",
    view: "observation",
    summary: "Spectroscopy can reveal clues about atmospheres around other stars.",
    caveat: "A telescope observes these worlds from afar; it does not travel to or land on them.",
    sourceUrl: "https://science.nasa.gov/mission/webb/science-overview/",
  },
  {
    id: "solar-corona",
    name: "Sun · solar corona",
    group: "Solar exploration",
    view: "sun",
    summary: "Parker Solar Probe studies the Sun's outer atmosphere and solar wind.",
    caveat: "The simulator does not depict Parker Solar Probe's real orbit or telemetry.",
    sourceUrl: "https://science.nasa.gov/mission/parker-solar-probe/",
  },
  {
    id: "future-concepts",
    name: "Future mission concepts",
    group: "Future concepts",
    view: "concept",
    summary: "Explore how a proposed journey might be represented in a planetarium.",
    caveat: "No specific mission, launch, destination or schedule is asserted here.",
    sourceUrl: "https://science.nasa.gov/solar-system/missions/",
  },
];

export const missionCraft: MissionCraft[] = [
  {
    id: "nizaam-explorer",
    name: "NIZAAM Explorer",
    shortName: "Explorer",
    classification: "Conceptual simulator vehicle",
    filters: [],
    operator: "Fictional project concept",
    era: "Original educational concept",
    role: "A fictional vehicle for short, simplified journeys through the destination library.",
    context: "It is not a real spacecraft, mission proposal, or NASA vehicle.",
    real: false,
    assetCredit: "Original procedural 3D illustration created for this project.",
    sourceUrl: "",
    sourceLabel: "Concept note",
    destinations: missionDestinations
      .filter((destination) => destination.view !== "concept")
      .map((destination) => destination.id),
    narration: "Welcome aboard the NIZAAM Explorer. This is a fictional simulator vehicle. Our route is a simplified visual journey, not a prediction, real mission plan, or live spacecraft position.",
  },
  {
    id: "space-shuttle",
    name: "Space Shuttle (D)",
    shortName: "Shuttle",
    classification: "Crewed orbital spaceplane",
    filters: ["crewed", "orbiter", "satellite"],
    operator: "NASA",
    era: "1981–2011",
    role: "Carried crews and cargo to low Earth orbit, supported satellite work, and helped assemble the International Space Station.",
    context: "The Shuttle flew 135 missions in Earth orbit. It did not travel to the Moon or other planets.",
    real: true,
    assetPath: "/assets/spacecraft/space-shuttle-d.glb",
    assetCredit: "NASA/Johnson Space Center",
    sourceUrl: "https://science.nasa.gov/3d-resources/space-shuttle-d/",
    sourceLabel: "NASA 3D model page",
    missionUrl: "https://www.nasa.gov/space-shuttle/",
    destinations: ["earth-orbit"],
    narration: "This is a NASA Space Shuttle orbiter. The Shuttle fleet flew 135 missions from 1981 to 2011, all within Earth orbit. It supported satellite work and helped build the International Space Station. It never carried astronauts to another planet.",
  },
  {
    id: "iss",
    name: "International Space Station",
    shortName: "ISS",
    classification: "Crewed orbital research station",
    filters: ["crewed", "station"],
    operator: "International partnership",
    era: "Continuous human presence since 2000",
    role: "A laboratory in low Earth orbit for research in microgravity and long-duration human spaceflight.",
    context: "The station is an orbiting research facility, not a spacecraft that travels to other worlds.",
    real: true,
    assetPath: "/assets/stations/international-space-station-b.glb",
    assetCredit: "NASA/Michael D. Carbajal",
    sourceUrl: "https://science.nasa.gov/3d-resources/international-space-station-iss-b/",
    sourceLabel: "NASA 3D model page",
    missionUrl: "https://www.nasa.gov/international-space-station/",
    destinations: ["earth-orbit"],
    narration: "The International Space Station is a crewed research laboratory in low Earth orbit. Its partners use it for science and technology demonstrations. The orbital path shown here is illustrative, not the station's live position.",
  },
  {
    id: "apollo-lunar-module",
    name: "Apollo Lunar Module",
    shortName: "Lunar Module",
    classification: "Crewed lunar lander",
    filters: ["crewed", "lander"],
    operator: "NASA · Apollo program",
    era: "Apollo lunar missions",
    role: "Carried astronauts between lunar orbit and the Moon's surface.",
    context: "In the Apollo 11 story, the Lunar Module was named Eagle. This general model is not a reconstruction of Eagle's exact flight configuration.",
    real: true,
    assetPath: "/assets/spacecraft/apollo-lunar-module.glb",
    assetCredit: "NASA/Michael D. Carbajal",
    sourceUrl: "https://science.nasa.gov/3d-resources/apollo-lunar-module/",
    sourceLabel: "NASA 3D model page",
    missionUrl: "https://www.nasa.gov/mission/apollo-11/",
    destinations: ["moon-sea-of-tranquility"],
    narration: "The Apollo Lunar Module was designed to carry astronauts between lunar orbit and the Moon's surface. Apollo 11's Lunar Module was called Eagle. The scene is a simplified reconstruction and does not recreate exact mission telemetry.",
  },
  {
    id: "saturn-v",
    name: "Saturn V",
    shortName: "Saturn V",
    classification: "Launch vehicle",
    filters: ["rocket"],
    operator: "NASA · Apollo program",
    era: "1967–1973",
    role: "Launched Apollo crews and hardware from Earth toward lunar missions.",
    context: "Saturn V was a launch vehicle; it was not an in-space shuttle or a vehicle that landed on the Moon.",
    real: true,
    assetPath: "/assets/rockets/saturn-v.glb",
    assetCredit: "NASA/Michael D. Carbajal",
    sourceUrl: "https://science.nasa.gov/3d-resources/saturn-v/",
    sourceLabel: "NASA 3D model page",
    missionUrl: "https://www.nasa.gov/history/50-years-ago-the-first-flight-of-the-saturn-v/",
    destinations: ["apollo-launch-context"],
    narration: "Saturn V was the launch vehicle used for Apollo missions, including Apollo 11. It launched from Earth and sent spacecraft toward the Moon. It did not continue as an in-space shuttle or land on the Moon.",
  },
  {
    id: "perseverance",
    name: "Perseverance",
    shortName: "Perseverance",
    classification: "Mars rover",
    filters: ["rover"],
    operator: "NASA · Jet Propulsion Laboratory",
    era: "Landed February 18, 2021",
    role: "Studies Mars at Jezero Crater and collects rock and regolith samples.",
    context: "The rover explores a surface. The route in the simulator is not its current location.",
    real: true,
    assetPath: "/assets/rovers/perseverance-rover.glb",
    assetCredit: "NASA/Jet Propulsion Laboratory",
    sourceUrl: "https://science.nasa.gov/3d-resources/mars-2020-perseverance-rover/",
    sourceLabel: "NASA 3D model page",
    missionUrl: "https://science.nasa.gov/mission/mars-2020-perseverance/",
    destinations: ["mars-jezero"],
    narration: "Perseverance is a NASA rover exploring Jezero Crater on Mars. It studies rocks and collects samples for possible future return to Earth. The rover model is from NASA. The route shown here is a simplified illustration, not its current position or a real flight path.",
  },
  {
    id: "ingenuity",
    name: "Ingenuity Mars Helicopter",
    shortName: "Ingenuity",
    classification: "Robotic rotorcraft technology demonstrator",
    filters: ["rotorcraft"],
    operator: "NASA · Jet Propulsion Laboratory",
    era: "Mars flight demonstration, 2021–2024",
    role: "Demonstrated powered, controlled flight on Mars after being carried there by Perseverance.",
    context: "Ingenuity was a technology demonstrator, not a rover or a crewed aircraft.",
    real: true,
    assetPath: "/assets/rovers/ingenuity-mars-helicopter.glb",
    assetCredit: "NASA/Brian E. Kumanchik",
    sourceUrl: "https://science.nasa.gov/3d-resources/ingenuity-mars-helicopter/",
    sourceLabel: "NASA 3D model page",
    missionUrl: "https://science.nasa.gov/mission/mars-2020-perseverance/ingenuity-mars-helicopter/",
    destinations: ["mars-jezero"],
    narration: "Ingenuity was a robotic Mars helicopter and technology demonstrator. Perseverance carried it to Mars. Its historic flights took place near the rover's exploration area; the scene does not reproduce an individual flight path.",
  },
  {
    id: "osiris-rex",
    name: "OSIRIS-REx",
    shortName: "OSIRIS-REx",
    classification: "Asteroid sample-return probe",
    filters: ["probe"],
    operator: "NASA · Goddard Space Flight Center",
    era: "Bennu sample delivered September 24, 2023",
    role: "Collected a sample from asteroid Bennu and returned it to Earth.",
    context: "After sample delivery, the spacecraft continued as OSIRIS-APEX. The model depicts OSIRIS-REx and does not show the follow-on mission at Apophis.",
    real: true,
    assetPath: "/assets/spacecraft/osiris-rex.glb",
    assetCredit: "NASA/Christopher R. Meaney",
    sourceUrl: "https://science.nasa.gov/3d-resources/origins-spectral-interpretation-resource-identification-and-security-regolith-explorer-osiris-rex/",
    sourceLabel: "NASA 3D model page",
    missionUrl: "https://science.nasa.gov/mission/osiris-rex/",
    destinations: ["asteroid-bennu"],
    narration: "OSIRIS-REx collected a sample from asteroid Bennu and delivered it to Earth in September 2023. The spacecraft was then renamed OSIRIS-APEX for a new mission. This model and scene refer to OSIRIS-REx's Bennu sample-return history.",
  },
  {
    id: "webb",
    name: "James Webb Space Telescope",
    shortName: "Webb",
    classification: "Infrared space observatory",
    filters: ["observatory", "satellite"],
    operator: "NASA, ESA and CSA",
    era: "Launched December 25, 2021",
    role: "Observes the universe in infrared light from its orbit around the Sun near the Sun–Earth L2 region.",
    context: "Webb observes distant targets; it does not travel to or land on them.",
    real: true,
    assetPath: "/assets/observatories/james-webb-space-telescope-b.glb",
    assetCredit: "NASA/Christopher R. Meaney",
    sourceUrl: "https://science.nasa.gov/3d-resources/james-webb-space-telescope-b/",
    sourceLabel: "NASA 3D model page",
    missionUrl: "https://science.nasa.gov/mission/webb/",
    destinations: ["carina-nebula", "galaxy-deep-field", "exoplanet-atmospheres"],
    narration: "The James Webb Space Telescope is an infrared observatory. It studies distant galaxies, star-forming regions, and exoplanet atmospheres from space. The observation field shown here is schematic; Webb does not travel to or land on these targets.",
  },
];

export const missionFilters: { id: MissionFilter | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "crewed", label: "Crewed craft" },
  { id: "rocket", label: "Rocket" },
  { id: "station", label: "Station" },
  { id: "satellite", label: "Satellite" },
  { id: "orbiter", label: "Orbiter" },
  { id: "lander", label: "Lander" },
  { id: "rover", label: "Rover" },
  { id: "rotorcraft", label: "Rotorcraft" },
  { id: "probe", label: "Probe" },
  { id: "observatory", label: "Telescope / observatory" },
];
