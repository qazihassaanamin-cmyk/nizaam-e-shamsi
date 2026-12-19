const history = "https://science.nasa.gov/moon/exploration/";
const apollo = "https://www.nasa.gov/missions/apollo/apollo-11-mission-overview/";
const missions = "https://science.nasa.gov/moon/missions/";

export interface Chapter {
  date: string;
  title: string;
  text: string;
  sources: string[];
  check?: [string, string, string, string];
}

export const chapters: Chapter[] = [
  {
    date: "Before 1959", title: "A world in the sky",
    text: "For centuries we studied the Moon from Earth. Telescopes brought its mountain shadows into focus. To see beyond the familiar face, we would need to send a camera into space.",
    sources: [history],
  },
  {
    date: "1959–64", title: "First robotic visitors",
    text: "In January 1959, Soviet Luna 1 flew past the Moon. Luna 2 struck it in September. In October, Luna 3 photographed the far side for the first time. In 1964, Ranger 7 sent back the first American close-ups before impact.",
    sources: [missions, "https://science.nasa.gov/mission/ranger-7/"],
    check: ["Which probe saw the far side?", "Luna 3", "Luna 2", "Luna 2 impacted the Moon. Luna 3 flew around it with a camera."],
  },
  {
    date: "1966–68", title: "Learning to land",
    text: "Soviet Luna 9 made the first soft lunar landing on February 3, 1966. Surveyor 1 achieved the first US soft landing on June 2, imaging the soil. Lunar Orbiters mapped potential sites. In December 1968, Apollo 8 became the first crewed flight to orbit the Moon.",
    sources: [history, missions, "https://science.nasa.gov/mission/surveyor-1/"],
  },
  {
    date: "May 1969", title: "The dress rehearsal",
    text: "Apollo 10 put the landing sequence to the test. Its lunar module descended close to the surface, then rejoined the command module in orbit. Touchdown would wait for the next crew.",
    sources: ["https://www.nasa.gov/mission/apollo-10/"],
    check: ["Did Apollo 10 land?", "No", "Yes", "The crew rehearsed the descent and rendezvous without touching down."],
  },
  {
    date: "16 Jul 1969", title: "Saturn V lifts off",
    text: "Apollo 11 launched from Kennedy Space Center. Commander Neil Armstrong, command module pilot Michael Collins and lunar module pilot Buzz Aldrin rode atop a Saturn V. Their spacecraft carried two names, Columbia and Eagle.",
    sources: [apollo, "https://www.nasa.gov/mission/apollo-11/"],
  },
  {
    date: "16–19 Jul", title: "Two craft, one journey",
    text: "On the way to the Moon, the command and service module Columbia turned around, docked with the lunar module Eagle and pulled it free of the rocket stage. The joined spacecraft entered lunar orbit.",
    sources: [apollo],
  },
  {
    date: "20 Jul 1969", title: "Sea of Tranquility",
    text: "Armstrong and Aldrin separated from Columbia and guided Eagle down to the Sea of Tranquility. As they made the first crewed Moon landing, Collins kept flying Columbia in lunar orbit.",
    sources: [apollo],
    check: ["Who stayed in orbit?", "Michael Collins", "Buzz Aldrin", "Collins piloted Columbia, ready to meet the returning crew."],
  },
  {
    date: "Surface stay", title: "Footsteps and evidence",
    text: "Armstrong stepped onto the Moon first. Aldrin followed. They photographed the terrain, collected rocks and soil, and set up experiments. Back on Earth, scientists could now examine pieces of the landscape.",
    sources: [apollo],
  },
  {
    date: "21–24 Jul", title: "Rendezvous and return",
    text: "Eagle’s ascent stage rose from the surface to dock with Columbia. Reunited, the three astronauts headed home. Their command module splashed down in the Pacific Ocean on July 24, 1969.",
    sources: [apollo],
  },
  {
    date: "After Apollo 11", title: "A longer record",
    text: "Lunar samples preserve clues to the Moon’s history. Experiments left on the surface helped scientists study its interior. Apollo 12, 14, 15, 16 and 17 also landed crews. Artemis is a separate, later exploration programme.",
    sources: [history, missions, "https://www.nasa.gov/humans-in-space/artemis/"],
    check: ["Which came first?", "Robotic soft landing", "Crewed lunar orbit", "Luna 9 landed in 1966. Apollo 8 orbited in 1968."],
  },
];
