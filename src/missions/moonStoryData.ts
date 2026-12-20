export const LUNAR_STORY_ACCESS_DATE = "2026-12-19";

export interface StorySource {
  id: string;
  title: string;
  organization: string;
  url: string;
  accessed: string;
  note?: string;
}

export type StoryScene =
  | "moon-observation"
  | "robotic-flyby"
  | "far-side-imaging"
  | "ranger-imaging"
  | "robotic-landing"
  | "lunar-mapping"
  | "crewed-orbit"
  | "rehearsal"
  | "saturn-v-launch"
  | "translunar-route"
  | "lunar-orbit"
  | "eagle-descent"
  | "lunar-landing"
  | "surface-work"
  | "ascent-rendezvous"
  | "earth-return"
  | "science-legacy";

export interface StoryEvent {
  id: string;
  chapterId: number;
  date: string;
  title: string;
  summary: string;
  narration: string;
  scene: StoryScene;
  sourceIds: string[];
}

export interface StoryQuestion {
  prompt: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
  sourceIds: string[];
}

export interface StoryChapter {
  id: number;
  title: string;
  subtitle: string;
  summary: string;
  eventIds: string[];
  sourceIds: string[];
  question: StoryQuestion;
}

export const lunarStorySources: StorySource[] = [
  {
    id: "nasa-lunar-history",
    title: "History of Lunar Exploration",
    organization: "NASA / Lunar and Planetary Institute",
    url: "https://science.nasa.gov/solar-system/moon/history-of-lunar-exploration/",
    accessed: LUNAR_STORY_ACCESS_DATE,
    note: "Historical overview of robotic precursors, Apollo exploration, returned samples and lunar science.",
  },
  {
    id: "nssdc-soviet-lunar",
    title: "Soviet Lunar Missions",
    organization: "NASA/NSSDC",
    url: "https://nssdc.gsfc.nasa.gov/planetary/lunar/lunarussr.html",
    accessed: LUNAR_STORY_ACCESS_DATE,
    note: "Mission chronology for Luna spacecraft, including launches, impacts and landings.",
  },
  {
    id: "nasa-ranger-surveyor",
    title: "Lunar Ranger and Surveyor Programs",
    organization: "NASA",
    url: "https://science.nasa.gov/mission/lunar-rangers-and-surveyors/",
    accessed: LUNAR_STORY_ACCESS_DATE,
    note: "Ranger imaging and Surveyor programme objectives, dates and results.",
  },
  {
    id: "nasa-surveyor-1",
    title: "Surveyor 1 Mission",
    organization: "NASA",
    url: "https://science.nasa.gov/mission/surveyor-1/",
    accessed: LUNAR_STORY_ACCESS_DATE,
    note: "Launch and landing dates; surface images and lunar-soil bearing-strength information.",
  },
  {
    id: "nasa-apollo-8",
    title: "Apollo 8 Mission Details",
    organization: "NASA",
    url: "https://www.nasa.gov/mission/apollo-8/",
    accessed: LUNAR_STORY_ACCESS_DATE,
    note: "First crewed lunar orbit in December 1968; Apollo 8 did not land.",
  },
  {
    id: "nasa-apollo-10",
    title: "Apollo 10 Mission Details",
    organization: "NASA",
    url: "https://www.nasa.gov/mission/apollo-10/",
    accessed: LUNAR_STORY_ACCESS_DATE,
    note: "Mission objective covered the crewed lunar-landing sequence except the landing; launched May 18, 1969.",
  },
  {
    id: "nasa-apollo-11",
    title: "Apollo 11 Mission Overview",
    organization: "NASA",
    url: "https://www.nasa.gov/mission/apollo-11/",
    accessed: LUNAR_STORY_ACCESS_DATE,
    note: "Crew, launch and splashdown dates, first steps, and links to mission imagery and journals.",
  },
  {
    id: "nssdc-apollo-11",
    title: "Apollo 11 Mission Facts and Spacecraft",
    organization: "NASA/NSSDC",
    url: "https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo11info.html",
    accessed: LUNAR_STORY_ACCESS_DATE,
    note: "Launch, landing and return dates; crew roles; Sea of Tranquility coordinates; Columbia and Eagle records.",
  },
  {
    id: "nasa-apollo-journals",
    title: "Apollo Lunar Surface and Flight Journals",
    organization: "NASA History Office / Apollo Journals",
    url: "https://www.nasa.gov/history/alsj-and-afj/",
    accessed: LUNAR_STORY_ACCESS_DATE,
    note: "Historical documents, photographs and detailed records of Apollo flight and surface operations.",
  },
  {
    id: "nasa-apollo-return",
    title: "Apollo 11 Mission Overview and Return",
    organization: "NASA",
    url: "https://www.nasa.gov/missions/apollo/apollo-11-mission-overview/",
    accessed: LUNAR_STORY_ACCESS_DATE,
    note: "Mission overview, lunar ascent and rendezvous context, and July 24 splashdown.",
  },
  {
    id: "nasa-artemis-current",
    title: "Artemis",
    organization: "NASA",
    url: "https://www.nasa.gov/missions/artemis/",
    accessed: LUNAR_STORY_ACCESS_DATE,
    note: "Checked 2026-12-19: NASA's programme page reports Artemis II completed its crewed lunar flyby in April 2026. Programme status can change; consult NASA for current information.",
  },
  {
    id: "nasa-apollo-12",
    title: "Apollo 12 Mission Details",
    organization: "NASA",
    url: "https://www.nasa.gov/mission/apollo-12/",
    accessed: LUNAR_STORY_ACCESS_DATE,
    note: "NASA identifies Apollo 12 as a crewed lunar landing mission launched in November 1969.",
  },
  {
    id: "nasa-apollo-14",
    title: "Apollo 14 Mission Details",
    organization: "NASA",
    url: "https://www.nasa.gov/mission/apollo-14/",
    accessed: LUNAR_STORY_ACCESS_DATE,
    note: "NASA identifies Apollo 14 as a crewed lunar landing mission launched in January 1971.",
  },
  {
    id: "nasa-apollo-15",
    title: "Apollo 15 Mission Details",
    organization: "NASA",
    url: "https://www.nasa.gov/mission/apollo-15/",
    accessed: LUNAR_STORY_ACCESS_DATE,
    note: "NASA identifies Apollo 15 as a crewed lunar landing mission launched in July 1971.",
  },
  {
    id: "nasa-apollo-16",
    title: "Apollo 16 Mission Details",
    organization: "NASA",
    url: "https://www.nasa.gov/mission/apollo-16/",
    accessed: LUNAR_STORY_ACCESS_DATE,
    note: "NASA identifies Apollo 16 as a crewed lunar landing mission launched in April 1972.",
  },
  {
    id: "nasa-apollo-17",
    title: "Apollo 17 Mission Details",
    organization: "NASA",
    url: "https://www.nasa.gov/mission/apollo-17/",
    accessed: LUNAR_STORY_ACCESS_DATE,
    note: "NASA identifies Apollo 17 as the final Apollo crewed lunar landing mission, launched in December 1972.",
  },
];

export const lunarStoryEvents: StoryEvent[] = [
  {
    id: "moon-from-earth",
    chapterId: 1,
    date: "For centuries",
    title: "A familiar world, seen from Earth",
    summary: "People observed the Moon long before spacecraft could reach it. The Space Age made close-up robotic exploration possible.",
    narration: "For centuries, people observed the Moon from Earth. In the Space Age, robotic spacecraft made close-up exploration possible. This story follows documented missions, from early probes to Apollo 11.",
    scene: "moon-observation",
    sourceIds: ["nasa-lunar-history"],
  },
  {
    id: "luna-1",
    chapterId: 2,
    date: "January 1959",
    title: "Luna 1 — first lunar spacecraft flyby",
    summary: "Luna 1 passed by the Moon. It did not land; it became the first spacecraft to fly by the Moon.",
    narration: "In January 1959, the robotic Luna 1 made the first spacecraft flyby of the Moon. It passed the Moon rather than landing on it.",
    scene: "robotic-flyby",
    sourceIds: ["nssdc-soviet-lunar", "nasa-lunar-history"],
  },
  {
    id: "luna-2",
    chapterId: 2,
    date: "September 1959",
    title: "Luna 2 — first spacecraft impact",
    summary: "Luna 2 reached the lunar surface by impact on September 14, 1959. It was an uncrewed robotic mission.",
    narration: "In September 1959, Luna 2 became the first spacecraft to impact the Moon. This was a robotic impact, not a crewed landing.",
    scene: "robotic-flyby",
    sourceIds: ["nssdc-soviet-lunar"],
  },
  {
    id: "luna-3",
    chapterId: 2,
    date: "October 1959",
    title: "Luna 3 — images of the lunar far side",
    summary: "Luna 3 returned the first images of the hemisphere that cannot be seen directly from Earth.",
    narration: "In October 1959, robotic Luna 3 returned the first images of the Moon's far side. The far side is not permanently dark; it receives sunlight as the Moon orbits Earth.",
    scene: "far-side-imaging",
    sourceIds: ["nssdc-soviet-lunar", "nasa-lunar-history"],
  },
  {
    id: "ranger-7",
    chapterId: 2,
    date: "July 31, 1964",
    title: "Ranger 7 — U.S. close-up lunar images",
    summary: "Ranger spacecraft sent increasingly detailed images as they approached impact. Ranger 7 returned the first close-up lunar images from a U.S. spacecraft.",
    narration: "NASA's Ranger spacecraft photographed the Moon during their approach before impact. Ranger 7 returned the first U.S. close-up lunar images in July 1964. These were images from a robotic probe, not a human landing.",
    scene: "ranger-imaging",
    sourceIds: ["nasa-ranger-surveyor", "nasa-lunar-history"],
  },
  {
    id: "luna-9",
    chapterId: 3,
    date: "February 3, 1966",
    title: "Luna 9 — first successful soft landing",
    summary: "The Soviet robotic Luna 9 achieved the first successful soft landing on the Moon and returned surface images.",
    narration: "On February 3, 1966, Soviet Luna 9 made the first successful soft landing on the Moon. It was robotic and sent images from the surface.",
    scene: "robotic-landing",
    sourceIds: ["nssdc-soviet-lunar", "nasa-lunar-history"],
  },
  {
    id: "surveyor-1",
    chapterId: 3,
    date: "June 2, 1966",
    title: "Surveyor 1 — first successful U.S. soft landing",
    summary: "NASA's Surveyor 1 returned surface images and measurements, including information about the lunar soil's ability to support a spacecraft.",
    narration: "On June 2, 1966, NASA's Surveyor 1 achieved the first successful U.S. soft landing on the Moon. Its television camera returned surface images, and its measurements provided information about lunar soil properties.",
    scene: "robotic-landing",
    sourceIds: ["nasa-surveyor-1", "nasa-ranger-surveyor"],
  },
  {
    id: "lunar-orbiter",
    chapterId: 3,
    date: "1966–1967",
    title: "Lunar Orbiter — mapping candidate regions",
    summary: "NASA's Lunar Orbiter missions mapped the Moon and photographed potential landing regions before Apollo surface missions.",
    narration: "NASA's Lunar Orbiter programme mapped the Moon and photographed potential landing regions. The lines in this reconstruction are a schematic cue, not a reproduction of mission data.",
    scene: "lunar-mapping",
    sourceIds: ["nasa-lunar-history"],
  },
  {
    id: "apollo-8",
    chapterId: 3,
    date: "December 1968",
    title: "Apollo 8 — first crewed lunar orbit",
    summary: "Apollo 8 carried people into lunar orbit for the first time. The mission did not land on the Moon.",
    narration: "In December 1968, Apollo 8 became the first crewed mission to orbit the Moon. It was an orbital mission; Apollo 8 did not land.",
    scene: "crewed-orbit",
    sourceIds: ["nasa-apollo-8", "nasa-lunar-history"],
  },
  {
    id: "apollo-10",
    chapterId: 4,
    date: "May 18–26, 1969",
    title: "Apollo 10 — the final rehearsal",
    summary: "Apollo 10 tested the crewed lunar-landing sequence, including Lunar Module operations near the Moon, but did not land.",
    narration: "Apollo 10 launched in May 1969 and rehearsed the lunar landing sequence. Its crew tested Lunar Module operations near the Moon. Apollo 10 did not land.",
    scene: "rehearsal",
    sourceIds: ["nasa-apollo-10"],
  },
  {
    id: "apollo-11-launch",
    chapterId: 5,
    date: "July 16, 1969",
    title: "Apollo 11 — launch from Kennedy Space Center",
    summary: "A Saturn V launched Apollo 11 with Neil Armstrong, Michael Collins and Buzz Aldrin. Columbia was the Command/Service Module; Eagle was the Lunar Module.",
    narration: "Apollo 11 launched from Kennedy Space Center on July 16, 1969, aboard a Saturn V. Neil Armstrong was commander, Michael Collins was command module pilot, and Buzz Aldrin was lunar module pilot. Columbia was the Command/Service Module; Eagle was the Lunar Module.",
    scene: "saturn-v-launch",
    sourceIds: ["nasa-apollo-11", "nssdc-apollo-11"],
  },
  {
    id: "lunar-journey",
    chapterId: 6,
    date: "July 16–19, 1969",
    title: "Earth to lunar orbit",
    summary: "The compressed route represents the mission's outbound journey, not a real-time trajectory or telemetry display. Columbia carried the crew; Eagle separated for lunar landing operations.",
    narration: "Apollo 11's route to the Moon is compressed here for explanation. It is not a real-time trajectory, scale model or telemetry display. Columbia was the Command/Service Module. Eagle was the Lunar Module used for the descent and landing; Collins remained with Columbia in lunar orbit.",
    scene: "translunar-route",
    sourceIds: ["nasa-apollo-11", "nssdc-apollo-11", "nasa-apollo-return"],
  },
  {
    id: "apollo-11-orbit",
    chapterId: 6,
    date: "July 19, 1969",
    title: "Columbia enters lunar orbit",
    summary: "Apollo 11 entered orbit around the Moon on July 19. The crew prepared the Lunar Module Eagle for the landing while Columbia remained the command spacecraft.",
    narration: "Apollo 11 reached lunar orbit on July 19, 1969. The crew prepared Eagle for the descent. Michael Collins would remain in lunar orbit aboard Columbia while Armstrong and Aldrin descended.",
    scene: "lunar-orbit",
    sourceIds: ["nasa-apollo-11", "nssdc-apollo-11"],
  },
  {
    id: "eagle-descent",
    chapterId: 7,
    date: "July 20, 1969",
    title: "Eagle descends toward the lunar surface",
    summary: "Armstrong and Aldrin separated from Columbia in Eagle and descended toward the Sea of Tranquility. The scene is a schematic reconstruction, not the actual landing trajectory.",
    narration: "On July 20, Armstrong and Aldrin descended toward the Sea of Tranquility in Eagle, the Lunar Module. Collins stayed aboard Columbia in lunar orbit. The reconstructed terrain and vehicle movement are illustrative.",
    scene: "eagle-descent",
    sourceIds: ["nasa-apollo-11", "nssdc-apollo-11", "nasa-apollo-journals"],
  },
  {
    id: "apollo-11-landing",
    chapterId: 7,
    date: "July 20, 1969",
    title: "Eagle lands in the Sea of Tranquility",
    summary: "Armstrong and Aldrin descended in Eagle while Collins remained in lunar orbit aboard Columbia. NASA/NSSDC lists the site at 0.67° N, 23.47° E.",
    narration: "On July 20, 1969, Eagle landed in the Sea of Tranquility. Neil Armstrong and Buzz Aldrin descended in Eagle; Michael Collins remained in lunar orbit aboard Columbia. NASA/NSSDC records the site at 0.67 degrees north and 23.47 degrees east.",
    scene: "lunar-landing",
    sourceIds: ["nssdc-apollo-11", "nasa-apollo-11"],
  },
  {
    id: "surface-work",
    chapterId: 8,
    date: "July 20, 1969",
    title: "First steps and documented surface work",
    summary: "Armstrong stepped onto the lunar surface first; Aldrin followed. Documented work included photography, lunar-material collection and deployment of experiments.",
    narration: "Neil Armstrong was the first human to step onto the lunar surface, followed by Buzz Aldrin. Documented Apollo 11 activities included photography, collecting lunar material and deploying experiments. No archival image is altered or recreated in this 3D scene.",
    scene: "surface-work",
    sourceIds: ["nasa-apollo-11", "nssdc-apollo-11", "nasa-apollo-journals"],
  },
  {
    id: "ascent-rendezvous",
    chapterId: 9,
    date: "July 20–21, 1969",
    title: "Lunar ascent and rendezvous",
    summary: "Eagle's ascent stage left the lunar surface and rendezvoused with Columbia in lunar orbit. The diagram is a compressed illustration, not mission telemetry.",
    narration: "After the surface mission, Eagle's ascent stage left the Moon and rendezvoused with Columbia in lunar orbit. This route graphic is a sourced, compressed illustration; it does not show live or reconstructed telemetry.",
    scene: "ascent-rendezvous",
    sourceIds: ["nasa-apollo-return", "nssdc-apollo-11", "nasa-apollo-journals"],
  },
  {
    id: "splashdown",
    chapterId: 9,
    date: "July 24, 1969",
    title: "Return to Earth — Pacific splashdown",
    summary: "The Apollo 11 Command Module returned to Earth and splashed down in the Pacific Ocean on July 24, 1969.",
    narration: "The Apollo 11 crew returned to Earth in the Command Module and splashed down in the Pacific Ocean on July 24, 1969. The route and sequence shown here are an explanatory illustration, not a live tracking display.",
    scene: "earth-return",
    sourceIds: ["nasa-apollo-11", "nssdc-apollo-11", "nasa-apollo-return"],
  },
  {
    id: "apollo-science",
    chapterId: 10,
    date: "1969 onward",
    title: "Samples, experiments and later landings",
    summary: "Lunar samples and deployed experiments supported research into lunar geology and the history of the Solar System. Crewed landings followed on Apollo 12, 14, 15, 16 and 17.",
    narration: "Apollo 11's returned lunar samples and surface experiments provided material and measurements for scientific study. Apollo 11 was the first crewed lunar landing, distinct from earlier robotic flybys, impacts and soft landings. Later crewed lunar landings took place on Apollo 12, 14, 15, 16 and 17. Artemis is a separate, later programme. NASA's Artemis page, checked December 19, 2026, reports that Artemis II completed a crewed lunar flyby in April 2026; check NASA for status updates.",
    scene: "science-legacy",
    sourceIds: ["nasa-lunar-history", "nasa-apollo-12", "nasa-apollo-14", "nasa-apollo-15", "nasa-apollo-16", "nasa-apollo-17", "nasa-artemis-current"],
  },
];

export const lunarStoryChapters: StoryChapter[] = [
  {
    id: 1,
    title: "The Moon before spacecraft",
    subtitle: "A world observed from Earth",
    summary: "Long before spaceflight, the Moon was studied from Earth. Robotic missions later made close-up exploration possible.",
    eventIds: ["moon-from-earth"],
    sourceIds: ["nasa-lunar-history"],
    question: {
      prompt: "What made close-up lunar exploration possible in the early Space Age?",
      choices: ["Robotic spacecraft", "A crewed landing in 1957", "A telescope landing on the Moon"],
      correctIndex: 0,
      explanation: "The first close-up lunar missions were robotic spacecraft. Crewed exploration came later, after years of robotic reconnaissance and testing.",
      sourceIds: ["nasa-lunar-history"],
    },
  },
  {
    id: 2,
    title: "The first robotic visitors",
    subtitle: "Flyby, impact, far-side images and close-up photography",
    summary: "The 1959 Luna missions had distinct outcomes. Later, Ranger spacecraft returned close-up images as they approached impact.",
    eventIds: ["luna-1", "luna-2", "luna-3", "ranger-7"],
    sourceIds: ["nssdc-soviet-lunar", "nasa-ranger-surveyor", "nasa-lunar-history"],
    question: {
      prompt: "Which mission returned the first images of the lunar far side?",
      choices: ["Luna 1", "Luna 2", "Luna 3"],
      correctIndex: 2,
      explanation: "Luna 1 flew by the Moon, Luna 2 impacted it, and Luna 3 returned the first far-side images. All were robotic missions.",
      sourceIds: ["nssdc-soviet-lunar"],
    },
  },
  {
    id: 3,
    title: "Learning how to land",
    subtitle: "Robotic landers, mapping and the first crewed orbit",
    summary: "Luna 9 and Surveyor 1 demonstrated soft landings. Lunar Orbiter mapped candidate regions. Apollo 8 reached lunar orbit with a crew, but did not land.",
    eventIds: ["luna-9", "surveyor-1", "lunar-orbiter", "apollo-8"],
    sourceIds: ["nssdc-soviet-lunar", "nasa-surveyor-1", "nasa-lunar-history", "nasa-apollo-8"],
    question: {
      prompt: "What did Apollo 8 accomplish in December 1968?",
      choices: ["First crewed lunar orbit", "First crewed lunar landing", "First robotic soft landing"],
      correctIndex: 0,
      explanation: "Apollo 8 was the first crewed mission to orbit the Moon. It did not land; Luna 9 was the first successful soft landing, by a robot.",
      sourceIds: ["nasa-apollo-8", "nssdc-soviet-lunar"],
    },
  },
  {
    id: 4,
    title: "The final rehearsal",
    subtitle: "Apollo 10 tests the landing sequence",
    summary: "Apollo 10 tested the lunar landing sequence, including Lunar Module operations near the Moon. It was a rehearsal, not a landing.",
    eventIds: ["apollo-10"],
    sourceIds: ["nasa-apollo-10"],
    question: {
      prompt: "Did Apollo 10 land on the Moon?",
      choices: ["Yes, it made the first crewed landing", "No, it rehearsed the landing sequence"],
      correctIndex: 1,
      explanation: "Apollo 10 tested the mission sequence and Lunar Module operations near the Moon. Apollo 11 made the first crewed lunar landing.",
      sourceIds: ["nasa-apollo-10", "nasa-apollo-11"],
    },
  },
  {
    id: 5,
    title: "Apollo 11 launch",
    subtitle: "Saturn V, Columbia and Eagle",
    summary: "Apollo 11 launched from Kennedy Space Center on July 16, 1969. The mission crew and the two Apollo spacecraft had distinct roles.",
    eventIds: ["apollo-11-launch"],
    sourceIds: ["nasa-apollo-11", "nssdc-apollo-11"],
    question: {
      prompt: "Who remained in lunar orbit aboard Columbia during the landing?",
      choices: ["Neil Armstrong", "Michael Collins", "Buzz Aldrin"],
      correctIndex: 1,
      explanation: "Michael Collins was the command module pilot. Armstrong and Aldrin descended in Eagle; Collins remained in lunar orbit with Columbia.",
      sourceIds: ["nssdc-apollo-11"],
    },
  },
  {
    id: 6,
    title: "Journey to lunar orbit",
    subtitle: "A sourced, compressed route diagram",
    summary: "Columbia carried the crew and remained the command spacecraft. Eagle was the Lunar Module used for descent and landing operations.",
    eventIds: ["lunar-journey", "apollo-11-orbit"],
    sourceIds: ["nasa-apollo-11", "nssdc-apollo-11", "nasa-apollo-return"],
    question: {
      prompt: "Which statement correctly describes Columbia and Eagle?",
      choices: ["Columbia was the Lunar Module; Eagle was the Command Module", "Columbia was the Command/Service Module; Eagle was the Lunar Module"],
      correctIndex: 1,
      explanation: "Columbia was Apollo 11's Command/Service Module. Eagle was its Lunar Module. The route shown is explanatory and not mission telemetry.",
      sourceIds: ["nssdc-apollo-11"],
    },
  },
  {
    id: 7,
    title: "The landing",
    subtitle: "Sea of Tranquility · July 20, 1969",
    summary: "Eagle landed in the Sea of Tranquility. Armstrong and Aldrin descended; Collins remained in lunar orbit aboard Columbia.",
    eventIds: ["eagle-descent", "apollo-11-landing"],
    sourceIds: ["nssdc-apollo-11", "nasa-apollo-11"],
    question: {
      prompt: "Where did Apollo 11 land?",
      choices: ["Sea of Tranquility", "Ocean of Storms", "Fra Mauro"],
      correctIndex: 0,
      explanation: "NASA/NSSDC identifies the Apollo 11 landing site as Mare Tranquillitatis, or the Sea of Tranquility. The published coordinates are linked in the event source.",
      sourceIds: ["nssdc-apollo-11"],
    },
  },
  {
    id: 8,
    title: "First steps and surface work",
    subtitle: "Documented activity, not invented scenes",
    summary: "Armstrong stepped onto the lunar surface first; Aldrin followed. Photography, sample collection and experiment deployment are documented mission activities.",
    eventIds: ["surface-work"],
    sourceIds: ["nasa-apollo-11", "nssdc-apollo-11", "nasa-apollo-journals"],
    question: {
      prompt: "Which statement about Apollo 11's first steps is correct?",
      choices: ["Aldrin stepped out first", "Armstrong stepped out first; Aldrin followed"],
      correctIndex: 1,
      explanation: "NASA identifies Armstrong as the first person to set foot on the Moon; Aldrin followed. This reconstruction does not add events to historical images.",
      sourceIds: ["nasa-apollo-11", "nasa-apollo-journals"],
    },
  },
  {
    id: 9,
    title: "Return to Earth",
    subtitle: "Ascent, rendezvous and Pacific splashdown",
    summary: "Eagle's ascent stage rendezvoused with Columbia in lunar orbit. The crew returned to Earth and splashed down in the Pacific on July 24, 1969.",
    eventIds: ["ascent-rendezvous", "splashdown"],
    sourceIds: ["nasa-apollo-return", "nssdc-apollo-11", "nasa-apollo-journals"],
    question: {
      prompt: "Where did Apollo 11 splash down on July 24, 1969?",
      choices: ["Atlantic Ocean", "Pacific Ocean", "Sea of Tranquility"],
      correctIndex: 1,
      explanation: "Apollo 11 returned to Earth with a Pacific Ocean splashdown. Its ascent and return diagrams are illustrations, not live telemetry.",
      sourceIds: ["nssdc-apollo-11", "nasa-apollo-11"],
    },
  },
  {
    id: 10,
    title: "What came next",
    subtitle: "Samples, experiments and a separate Artemis programme",
    summary: "Apollo science extended beyond the first landing. Later Apollo missions landed crews, while Artemis belongs to a later programme with a status checked against NASA in December 2026.",
    eventIds: ["apollo-science"],
    sourceIds: ["nasa-lunar-history", "nasa-apollo-12", "nasa-apollo-14", "nasa-apollo-15", "nasa-apollo-16", "nasa-apollo-17", "nasa-artemis-current"],
    question: {
      prompt: "Which Apollo missions after Apollo 11 also achieved crewed lunar landings?",
      choices: ["Apollo 12, 14, 15, 16 and 17", "Apollo 8, 9 and 10", "Only Apollo 12 and 13"],
      correctIndex: 0,
      explanation: "Crews landed on Apollo 12, 14, 15, 16 and 17. Apollo 8 orbited without landing; Apollo 10 rehearsed; Apollo 13 did not land.",
      sourceIds: ["nasa-apollo-12", "nasa-apollo-14", "nasa-apollo-15", "nasa-apollo-16", "nasa-apollo-17"],
    },
  },
];

export const lunarStoryEventById = Object.fromEntries(
  lunarStoryEvents.map((event) => [event.id, event]),
) as Record<string, StoryEvent>;

export const lunarStorySourceById = Object.fromEntries(
  lunarStorySources.map((source) => [source.id, source]),
) as Record<string, StorySource>;
