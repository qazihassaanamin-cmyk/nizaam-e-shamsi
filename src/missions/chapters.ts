export const STORY_ACCESS_DATE = "2026-12-19";

export const storySources = {
  moonHistory: {
    title: "NASA History of Lunar Exploration",
    url: "https://science.nasa.gov/solar-system/moon/history-of-lunar-exploration/",
    accessedDate: STORY_ACCESS_DATE,
  },
  moonMissions: {
    title: "NASA Moon Missions catalogue",
    url: "https://science.nasa.gov/moon/missions/",
    accessedDate: STORY_ACCESS_DATE,
  },
  sovietChronology: {
    title: "NASA/NSSDC Soviet lunar mission chronology",
    url: "https://nssdc.gsfc.nasa.gov/planetary/lunar/lunarussr.html",
    accessedDate: STORY_ACCESS_DATE,
  },
  ranger7: {
    title: "NASA Ranger 7 mission",
    url: "https://science.nasa.gov/mission/ranger-7/",
    accessedDate: STORY_ACCESS_DATE,
  },
  surveyor1: {
    title: "NASA Surveyor 1 mission",
    url: "https://science.nasa.gov/mission/surveyor-1/",
    accessedDate: STORY_ACCESS_DATE,
  },
  apollo8: {
    title: "NASA Apollo 8 mission",
    url: "https://www.nasa.gov/mission/apollo-8/",
    accessedDate: STORY_ACCESS_DATE,
  },
  apollo10: {
    title: "NASA Apollo 10 mission",
    url: "https://www.nasa.gov/mission/apollo-10/",
    accessedDate: STORY_ACCESS_DATE,
  },
  apollo11Overview: {
    title: "NASA Apollo 11 mission overview",
    url: "https://www.nasa.gov/missions/apollo/apollo-11-mission-overview/",
    accessedDate: STORY_ACCESS_DATE,
  },
  apollo11Mission: {
    title: "NASA Apollo 11 mission page",
    url: "https://www.nasa.gov/mission/apollo-11/",
    accessedDate: STORY_ACCESS_DATE,
  },
  apollo11Nssdc: {
    title: "NASA/NSSDC Apollo 11 mission facts",
    url: "https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo11info.html",
    accessedDate: STORY_ACCESS_DATE,
  },
  apolloArchive: {
    title: "NASA Apollo missions archive",
    url: "https://www.nasa.gov/specials/apollo50th/missions.html",
    accessedDate: STORY_ACCESS_DATE,
  },
  apollo11Photo: {
    title: "NASA Apollo 11 EVA photograph AS11-40-5903",
    url: "https://images.nasa.gov/details/as11-40-5903",
    accessedDate: STORY_ACCESS_DATE,
  },
  artemis: {
    title: "NASA Artemis programme",
    url: "https://www.nasa.gov/humans-in-space/artemis/",
    accessedDate: STORY_ACCESS_DATE,
  },
} as const;

export type StorySourceId = keyof typeof storySources;

export type MoonScene =
  | "pre-space"
  | "luna-flyby"
  | "luna-impact"
  | "far-side"
  | "ranger-imaging"
  | "robotic-landing"
  | "lunar-mapping"
  | "crewed-orbit"
  | "apollo-rehearsal"
  | "saturn-launch"
  | "translunar-flight"
  | "apollo-landing"
  | "surface-work"
  | "ascent-rendezvous"
  | "earth-return"
  | "legacy";

export interface StoryKnowledgeCheck {
  question: string;
  options: [string, string];
  correctAnswer: string;
  explanation: string;
}

export interface StoryArchivalMedia {
  path: string;
  alt: string;
  caption: string;
  credit: string;
  sourceId: StorySourceId;
}

export interface Chapter {
  id: string;
  date: string;
  title: string;
  narration: string;
  scene: MoonScene;
  visualLabel: string;
  sourceIds: StorySourceId[];
  check?: StoryKnowledgeCheck;
  archivalMedia?: StoryArchivalMedia;
}

export const chapters: Chapter[] = [
  {
    id: "before-space",
    date: "Before 1959",
    title: "The Moon before spacecraft",
    narration:
      "For centuries, people observed the Moon from Earth. Spacecraft made close-up exploration possible: first through robotic flybys, impacts and landings.",
    scene: "pre-space",
    visualLabel: "Moon observation · illustrative reconstruction",
    sourceIds: ["moonHistory"],
  },
  {
    id: "luna-1",
    date: "Jan 1959",
    title: "Luna 1 flies past",
    narration:
      "The Soviet Luna 1 became the first spacecraft to fly past the Moon in January 1959. It was a robotic mission, not a crewed landing.",
    scene: "luna-flyby",
    visualLabel: "Luna 1 path · schematic, not to scale",
    sourceIds: ["moonMissions", "sovietChronology"],
    check: {
      question: "What did Luna 1 do?",
      options: ["It flew past the Moon", "It landed people on the Moon"],
      correctAnswer: "It flew past the Moon",
      explanation:
        "Luna 1 was an uncrewed flyby spacecraft; it did not land.",
    },
  },
  {
    id: "luna-2",
    date: "Sep 1959",
    title: "Luna 2 impacts",
    narration:
      "Luna 2 became the first spacecraft to reach the lunar surface, impacting the Moon in September 1959. The story uses the month because NASA references differ on the impact date convention.",
    scene: "luna-impact",
    visualLabel: "Impact location is illustrative · not a landing scene",
    sourceIds: ["moonMissions", "sovietChronology"],
  },
  {
    id: "luna-3",
    date: "Oct 1959",
    title: "Luna 3 reveals the far side",
    narration:
      "Luna 3 returned the first images of the Moon's far side in October 1959. The far side is not permanently dark; it simply faces away from Earth.",
    scene: "far-side",
    visualLabel: "Far-side view · reconstructed from a lunar globe",
    sourceIds: ["moonMissions", "sovietChronology"],
    check: {
      question: "Which mission returned the first far-side images?",
      options: ["Luna 3", "Luna 2"],
      correctAnswer: "Luna 3",
      explanation:
        "Luna 2 impacted the Moon; Luna 3 photographed the far side.",
    },
  },
  {
    id: "ranger-7",
    date: "31 Jul 1964",
    title: "Ranger 7 sends close-ups",
    narration:
      "NASA's Ranger 7 returned the first close-up images of the Moon for the United States in 1964. The robotic spacecraft sent images as it approached impact.",
    scene: "ranger-imaging",
    visualLabel: "Camera approach · original schematic, not mission footage",
    sourceIds: ["ranger7", "moonHistory"],
  },
  {
    id: "luna-9",
    date: "3 Feb 1966",
    title: "Luna 9 lands softly",
    narration:
      "The Soviet Luna 9 made the first successful soft landing on the Moon on February 3, 1966. It was an uncrewed robotic lander.",
    scene: "robotic-landing",
    visualLabel: "Robotic lander silhouette · original schematic",
    sourceIds: ["moonMissions", "sovietChronology"],
  },
  {
    id: "surveyor-1",
    date: "2 Jun 1966",
    title: "Surveyor 1 reaches the surface",
    narration:
      "Surveyor 1 achieved the first successful U.S. soft landing on the Moon on June 2, 1966. It returned surface images and information that helped engineers understand the lunar surface.",
    scene: "robotic-landing",
    visualLabel: "Surveyor silhouette · original schematic, not a NASA model",
    sourceIds: ["surveyor1", "moonHistory"],
  },
  {
    id: "lunar-orbiter",
    date: "1966–1967",
    title: "Orbiters map possible sites",
    narration:
      "NASA's Lunar Orbiter missions photographed and mapped the Moon, helping identify candidate landing regions for later crewed missions.",
    scene: "lunar-mapping",
    visualLabel: "Orbital mapping path · schematic, not to scale",
    sourceIds: ["moonHistory", "moonMissions"],
  },
  {
    id: "apollo-8",
    date: "Dec 1968",
    title: "Apollo 8 orbits the Moon",
    narration:
      "Apollo 8 became the first crewed mission to orbit the Moon in December 1968. Its astronauts did not land; they returned to Earth after the lunar-orbit mission.",
    scene: "crewed-orbit",
    visualLabel: "Crewed lunar orbit · spacecraft schematic",
    sourceIds: ["apollo8", "moonHistory"],
    check: {
      question: "Did Apollo 8 land on the Moon?",
      options: ["No, it orbited the Moon", "Yes, it landed"],
      correctAnswer: "No, it orbited the Moon",
      explanation:
        "Apollo 8 was the first crewed lunar-orbit mission, not a landing.",
    },
  },
  {
    id: "apollo-10",
    date: "May 1969",
    title: "Apollo 10 rehearses",
    narration:
      "Apollo 10 tested the lunar landing sequence in May 1969. Its Lunar Module approached to about 47,400 feet above the surface before returning to the Command and Service Module. The mission was a rehearsal; it did not land.",
    scene: "apollo-rehearsal",
    visualLabel: "Apollo 10 sequence · illustrative, not to scale",
    sourceIds: ["apollo10"],
    check: {
      question: "What was Apollo 10's outcome?",
      options: ["It rehearsed the landing sequence", "It landed the crew"],
      correctAnswer: "It rehearsed the landing sequence",
      explanation:
        "Apollo 10 tested the descent and rendezvous without touching down.",
    },
  },
  {
    id: "apollo-11-launch",
    date: "16 Jul 1969",
    title: "Apollo 11 launches",
    narration:
      "Apollo 11 launched on July 16, 1969 from Launch Complex 39A at Cape Kennedy, now Kennedy Space Center. The crew were Neil Armstrong, commander; Michael Collins, Command Module Pilot; and Buzz Aldrin, Lunar Module Pilot. The Saturn V carried Columbia and Eagle.",
    scene: "saturn-launch",
    visualLabel: "Saturn V · NASA model · 3D visual reconstruction",
    sourceIds: ["apollo11Overview", "apollo11Mission"],
  },
  {
    id: "translunar-flight",
    date: "16–19 Jul 1969",
    title: "The journey to lunar orbit",
    narration:
      "After the Saturn V's upper stage placed Apollo on its route, Columbia turned around, docked with Eagle and pulled the Lunar Module free. The joined spacecraft continued to the Moon and entered lunar orbit on July 19.",
    scene: "translunar-flight",
    visualLabel: "Earth-to-Moon route · compressed schematic, not telemetry",
    sourceIds: ["apollo11Overview", "apollo11Mission"],
  },
  {
    id: "apollo-11-landing",
    date: "20 Jul 1969",
    title: "Eagle lands at Tranquility",
    narration:
      "On July 20, 1969, Eagle landed in the Sea of Tranquility. Armstrong and Aldrin descended in Eagle while Collins remained in lunar orbit aboard Columbia.",
    scene: "apollo-landing",
    visualLabel: "Apollo 11 landing · reconstructed 3D scene, not archival footage",
    sourceIds: ["apollo11Overview", "apollo11Mission", "apollo11Nssdc"],
    check: {
      question: "Who remained in lunar orbit aboard Columbia?",
      options: ["Michael Collins", "Buzz Aldrin"],
      correctAnswer: "Michael Collins",
      explanation:
        "Armstrong and Aldrin descended in Eagle; Collins stayed with Columbia.",
    },
  },
  {
    id: "surface-work",
    date: "20 Jul 1969",
    title: "First steps and surface work",
    narration:
      "Armstrong was the first human to step onto the lunar surface; Aldrin followed. They photographed the site, collected lunar material and deployed experiments. The archival photograph shows Aldrin near Eagle during the Apollo 11 extravehicular activity; it does not depict Armstrong's first step.",
    scene: "surface-work",
    visualLabel: "Eagle and crew · 3D reconstruction, not mission footage",
    sourceIds: ["apollo11Overview", "apollo11Mission", "apollo11Photo"],
    archivalMedia: {
      path: "/assets/moon-story/apollo11-as11-40-5903.jpg",
      alt: "Apollo 11 astronaut Buzz Aldrin standing on the lunar surface near the Lunar Module Eagle, with bootprints visible.",
      caption:
        "Buzz Aldrin near Eagle during the Apollo 11 extravehicular activity. Photographed by Neil Armstrong; image AS11-40-5903.",
      credit: "NASA / Johnson Space Center",
      sourceId: "apollo11Photo",
    },
  },
  {
    id: "ascent-rendezvous",
    date: "21 Jul 1969 (UTC)",
    title: "Eagle returns to Columbia",
    narration:
      "Eagle's ascent stage left the lunar surface and rendezvoused with Columbia in lunar orbit. The crew transferred to Columbia for the return to Earth.",
    scene: "ascent-rendezvous",
    visualLabel: "Ascent and rendezvous · compressed reconstruction, not telemetry",
    sourceIds: ["apollo11Overview", "apollo11Mission", "apollo11Nssdc"],
  },
  {
    id: "splashdown",
    date: "24 Jul 1969",
    title: "Return to Earth",
    narration:
      "After the return journey, Apollo 11's Command Module splashed down in the Pacific Ocean on July 24, 1969. The crew returned in Columbia; Eagle remained in lunar orbit before its later disposition.",
    scene: "earth-return",
    visualLabel: "Earth return route · compressed schematic, not telemetry",
    sourceIds: ["apollo11Overview", "apollo11Mission", "apollo11Nssdc"],
  },
  {
    id: "after-apollo-11",
    date: "After Apollo 11",
    title: "What came next",
    narration:
      "Apollo 12, 14, 15, 16 and 17 also achieved crewed lunar landings. Returned samples and surface experiments extended lunar science. Artemis is a later, separate NASA programme; NASA's Artemis page, checked December 19, 2026, lists Artemis II as launched in April 2026. No future launch dates are projected here.",
    scene: "legacy",
    visualLabel: "Apollo and Artemis · historical context, not a flight scene",
    sourceIds: ["apolloArchive", "moonMissions", "artemis"],
    check: {
      question: "Which missions also landed crews after Apollo 11?",
      options: ["Apollo 12, 14, 15, 16 and 17", "Apollo 8 and 10"],
      correctAnswer: "Apollo 12, 14, 15, 16 and 17",
      explanation:
        "Apollo 8 orbited the Moon and Apollo 10 rehearsed the landing sequence; neither landed.",
    },
  },
];
