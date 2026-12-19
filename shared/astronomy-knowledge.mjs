export const KNOWLEDGE_CHECKED = "2026-06-04";

export const ASTRONOMY_SOURCES = [
  { id: "nasa-sun", title: "Sun Facts", organization: "NASA", url: "https://science.nasa.gov/sun/facts/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-mercury", title: "Mercury Facts", organization: "NASA", url: "https://science.nasa.gov/mercury/facts/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-venus", title: "Venus Facts", organization: "NASA", url: "https://science.nasa.gov/venus/venus-facts/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-earth", title: "Earth Facts", organization: "NASA", url: "https://science.nasa.gov/earth/facts/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-mars", title: "Mars Facts", organization: "NASA", url: "https://science.nasa.gov/mars/facts/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-jupiter", title: "Jupiter Facts", organization: "NASA", url: "https://science.nasa.gov/jupiter/jupiter-facts/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-saturn", title: "Saturn Facts", organization: "NASA", url: "https://science.nasa.gov/saturn/facts/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-uranus", title: "Uranus Facts", organization: "NASA", url: "https://science.nasa.gov/uranus/facts/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-neptune", title: "Neptune Facts", organization: "NASA", url: "https://science.nasa.gov/neptune/neptune-facts/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-moon", title: "Moon Facts", organization: "NASA", url: "https://science.nasa.gov/moon/facts/", checked: KNOWLEDGE_CHECKED },
  { id: "nssdc-factsheet", title: "Planetary Fact Sheet – Metric", organization: "NASA/NSSDC", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-asteroids", title: "Asteroids", organization: "NASA", url: "https://science.nasa.gov/solar-system/asteroids/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-comets", title: "Comets", organization: "NASA", url: "https://science.nasa.gov/solar-system/comets/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-pluto", title: "Pluto and Dwarf Planets", organization: "NASA", url: "https://science.nasa.gov/dwarf-planets/pluto/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-dwarf-planets", title: "Dwarf Planets", organization: "NASA", url: "https://science.nasa.gov/dwarf-planets/", checked: KNOWLEDGE_CHECKED },
  { id: "iau-pluto", title: "Pluto and the Definition of a Planet", organization: "International Astronomical Union", url: "https://www.iau.org/public/themes/pluto/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-lunar-history", title: "History of Lunar Exploration", organization: "NASA / Lunar and Planetary Institute", url: "https://science.nasa.gov/solar-system/moon/history-of-lunar-exploration/", checked: KNOWLEDGE_CHECKED },
  { id: "nssdc-soviet", title: "Soviet Lunar Missions", organization: "NASA/NSSDC", url: "https://nssdc.gsfc.nasa.gov/planetary/lunar/lunarussr.html", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-apollo-11", title: "Apollo 11 Mission Overview", organization: "NASA", url: "https://www.nasa.gov/mission/apollo-11/", checked: KNOWLEDGE_CHECKED },
  { id: "nssdc-apollo-11", title: "Apollo 11 Mission Facts", organization: "NASA/NSSDC", url: "https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo11info.html", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-apollo-8", title: "Apollo 8 Mission", organization: "NASA", url: "https://www.nasa.gov/mission/apollo-8/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-apollo-10", title: "Apollo 10 Mission", organization: "NASA", url: "https://www.nasa.gov/mission/apollo-10/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-apollo-journals", title: "Apollo Flight and Lunar Surface Journals", organization: "NASA History Office", url: "https://www.nasa.gov/history/alsj-and-afj/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-ranger-surveyor", title: "Lunar Ranger and Surveyor Programs", organization: "NASA", url: "https://science.nasa.gov/mission/lunar-rangers-and-surveyors/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-surveyor-1", title: "Surveyor 1 Mission", organization: "NASA", url: "https://science.nasa.gov/mission/surveyor-1/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-missions", title: "Solar System Missions", organization: "NASA", url: "https://science.nasa.gov/solar-system/missions/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-perseverance", title: "Mars 2020: Perseverance Rover", organization: "NASA", url: "https://science.nasa.gov/mission/mars-2020-perseverance/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-mars-moons", title: "Moons of Mars", organization: "NASA", url: "https://science.nasa.gov/mars/moons/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-osiris", title: "OSIRIS-REx Mission", organization: "NASA", url: "https://science.nasa.gov/mission/osiris-rex/", checked: KNOWLEDGE_CHECKED },
  { id: "esa-rosetta", title: "Rosetta Mission", organization: "European Space Agency", url: "https://www.esa.int/Science_Exploration/Space_Science/Rosetta", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-new-horizons", title: "New Horizons", organization: "NASA", url: "https://science.nasa.gov/mission/new-horizons/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-webb", title: "Webb Science Overview", organization: "NASA", url: "https://science.nasa.gov/mission/webb/science-overview/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-titan", title: "Titan", organization: "NASA/JPL", url: "https://science.nasa.gov/saturn/moons/titan/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-enceladus", title: "Cassini at Enceladus", organization: "NASA/JPL", url: "https://science.nasa.gov/mission/cassini/science/enceladus/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-europa", title: "Europa", organization: "NASA/JPL", url: "https://science.nasa.gov/jupiter/moons/europa/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-voyager", title: "Voyager Mission", organization: "NASA/JPL", url: "https://science.nasa.gov/mission/voyager/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-cassini", title: "Cassini Mission", organization: "NASA/JPL", url: "https://science.nasa.gov/mission/cassini/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-iss", title: "International Space Station", organization: "NASA", url: "https://www.nasa.gov/international-space-station/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-hubble", title: "Hubble Space Telescope", organization: "NASA", url: "https://science.nasa.gov/mission/hubble/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-planetary-defense", title: "Planetary Defense", organization: "NASA", url: "https://science.nasa.gov/planetary-defense/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-artemis", title: "Artemis", organization: "NASA", url: "https://www.nasa.gov/missions/artemis/", checked: KNOWLEDGE_CHECKED, caveat: "Programme status changes; check NASA's current page. The local project note records the page's status on the checked date." },
  { id: "nasa-stars", title: "Star Basics", organization: "NASA", url: "https://science.nasa.gov/universe/stars/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-galaxies", title: "Galaxy Basics", organization: "NASA", url: "https://science.nasa.gov/universe/galaxies/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-exoplanets", title: "Exoplanets", organization: "NASA", url: "https://science.nasa.gov/exoplanets/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-black-holes", title: "Black Hole Basics", organization: "NASA", url: "https://science.nasa.gov/universe/black-holes/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-big-bang", title: "Explore Cosmic History", organization: "NASA", url: "https://science.nasa.gov/universe/the-big-bang/", checked: KNOWLEDGE_CHECKED },
  { id: "nasa-dragonfly", title: "Dragonfly Mission", organization: "NASA", url: "https://science.nasa.gov/mission/dragonfly/", checked: KNOWLEDGE_CHECKED, caveat: "Mission schedule/status can change; consult NASA's current mission page." },
  { id: "nasa-europa-clipper", title: "Europa Clipper Mission", organization: "NASA/JPL", url: "https://science.nasa.gov/mission/europa-clipper/", checked: KNOWLEDGE_CHECKED, caveat: "Mission schedule/status can change; consult NASA's current mission page." },
  { id: "nasa-au", title: "Planetary Fact Sheet – Definitions", organization: "NASA/NSSDC", url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/planetfact_notes.html", checked: KNOWLEDGE_CHECKED },
];

const sourceById = Object.fromEntries(ASTRONOMY_SOURCES.map((source) => [source.id, source]));

function records(subject, tags, fact, sourceId, caveat = "") {
  const source = sourceById[sourceId];
  if (!source) throw new Error(`Unknown astronomy source: ${sourceId}`);
  const slug = subject.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return {
    id: `${sourceId}-${slug}`,
    subject,
    tags,
    fact,
    sourceId,
    sourceTitle: source.title,
    sourceUrl: source.url,
    sourceOrganization: source.organization,
    checked: source.checked,
    caveat: caveat || source.caveat || "",
  };
}

export const ASTRONOMY_FACTS = [
  records("Sun", ["sun star solar fusion light gravity"], "The Sun is a star at the centre of our Solar System. Nuclear fusion in its core releases energy that travels outward as light and other radiation.", "nasa-sun"),
  records("Mercury", ["mercury planet closest sun small rocky craters exosphere"], "Mercury is the smallest planet and closest to the Sun. It has a very thin exosphere rather than a substantial atmosphere.", "nasa-mercury"),
  records("Mercury temperature", ["mercury temperature day night heat atmosphere"], "Mercury has large temperature swings. Its near-vacuum exosphere cannot retain and redistribute heat like a thick atmosphere.", "nasa-mercury", "Temperatures depend on location and illumination; avoid implying one uniform surface temperature."),
  records("Venus", ["venus planet atmosphere carbon dioxide greenhouse hottest mercury heat"], "Venus is hotter at its surface than Mercury even though Mercury is closer to the Sun. Venus's very thick, carbon-dioxide-rich atmosphere traps heat through a strong greenhouse effect.", "nasa-venus", "NASA's fact page gives a typical surface temperature of about 467 °C; this is an approximate global description, not a local weather reading."),
  records("Earth", ["earth atmosphere nitrogen oxygen water planet"], "Earth's atmosphere near the surface is about 78% nitrogen and 21% oxygen by volume, with roughly 1% other gases. Earth is the only world currently known to support life.", "nasa-earth", "Atmospheric proportions are rounded and vary slightly with water vapour and location."),
  records("Mars", ["mars planet red iron oxide rover thin atmosphere"], "Mars appears reddish because iron-bearing minerals in its surface dust have oxidized, much like rust. Its atmosphere is thin and mostly carbon dioxide.", "nasa-mars"),
  records("Jupiter", ["jupiter planet gas giant great red spot storm moons"], "Jupiter is the largest planet. Its Great Red Spot is a long-lived atmospheric storm, not a solid surface feature.", "nasa-jupiter"),
  records("Saturn", ["saturn rings ice rock particles gravity ring system"], "Saturn's rings contain billions of pieces of ice and rock, ranging from tiny grains to much larger chunks. NASA describes them as material that may include fragments of comets, asteroids, or moons broken apart by Saturn's gravity.", "nasa-saturn", "The origin and age of Saturn's rings remain active scientific questions; do not present one formation scenario as settled."),
  records("Uranus", ["uranus ice giant atmosphere tilt seasons"], "Uranus is an ice giant. Its extreme axial tilt makes it rotate nearly on its side relative to its orbit.", "nasa-uranus"),
  records("Neptune", ["neptune ice giant wind atmosphere"], "Neptune is a distant ice giant with a dynamic atmosphere and very fast winds.", "nasa-neptune"),
  records("Planet classes", ["terrestrial rocky gas giant ice giant planet types"], "The Solar System's eight planets are commonly grouped as four inner terrestrial (rocky) planets and four outer giant planets. Jupiter and Saturn are gas giants; Uranus and Neptune are ice giants.", "nasa-missions", "A broad classification: giant-planet interiors are not simply solid ice."),
  records("Moon", ["moon earth natural satellite synchronous rotation far side phases"], "The Moon is Earth's natural satellite. It rotates once in about the same time it takes to orbit Earth, so the same hemisphere generally faces Earth; the far side still receives sunlight.", "nasa-moon", "Do not call the lunar far side the permanently dark side."),
  records("Moon distance", ["moon earth distance mean kilometer km"], "The Moon's mean distance from Earth is about 384,400 km.", "nasa-moon", "Mean centre-to-centre distance; the actual distance changes over the Moon's orbit."),
  records("Asteroid", ["asteroid rocky small body orbit sun asteroid belt"], "Asteroids are rocky, airless remnants from the early Solar System. Many orbit the Sun in the main asteroid belt between Mars and Jupiter, though asteroids also occupy other regions.", "nasa-asteroids"),
  records("Comet", ["comet ice dust gas tail orbit sun frozen"], "A comet is an icy body mixed with dust and rock that orbits the Sun. As it approaches the Sun, heating releases gas and dust that can form a fuzzy coma and tails.", "nasa-comets"),
  records("Asteroid and comet comparison", ["asteroid comet difference icy rocky tail coma"], "A simple distinction is composition and activity: asteroids are generally rocky or metallic, while comets contain substantial ices and can release gas and dust near the Sun. Their populations and compositions overlap, so the boundary is not always sharp.", "nasa-comets", "This is a useful general distinction, not a rule that classifies every small body without ambiguity."),
  records("Dwarf planet", ["dwarf planet definition pluto orbit neighborhood"], "A dwarf planet orbits the Sun and is rounded by its own gravity, but it has not cleared its orbital neighbourhood of other bodies and is not a moon. Pluto is a well-known example.", "iau-pluto", "Use the International Astronomical Union definition; classification depends on the body's dynamical context."),
  records("Pluto", ["pluto dwarf planet kuiper belt new horizons 2015"], "Pluto is a dwarf planet in the Kuiper Belt beyond Neptune. NASA's New Horizons spacecraft flew past Pluto in 2015, providing the first close-up exploration.", "nasa-pluto"),
  records("Luna missions", ["luna 1 luna 2 luna 3 soviet flyby impact far side 1959"], "In 1959, Luna 1 flew past the Moon, Luna 2 became the first spacecraft to impact it, and Luna 3 returned the first images of the lunar far side.", "nssdc-soviet"),
  records("Luna 9", ["luna 9 first successful soft landing 1966 soviet"], "Soviet Luna 9 achieved the first successful soft landing on the Moon on February 3, 1966, and returned surface images.", "nssdc-soviet"),
  records("Surveyor 1", ["surveyor 1 first us soft landing moon 1966 soil"], "NASA's Surveyor 1 achieved the first successful U.S. soft landing on the Moon on June 2, 1966, and sent images and measurements from the surface.", "nasa-surveyor-1"),
  records("Ranger 7", ["ranger 7 lunar close up images impact 1964"], "Ranger 7 returned the first close-up images of the Moon from a U.S. spacecraft before it impacted the lunar surface in July 1964.", "nasa-ranger-surveyor"),
  records("Apollo 8", ["apollo 8 first crewed orbit moon 1968 did not land"], "Apollo 8 became the first crewed mission to orbit the Moon in December 1968. It did not land.", "nasa-apollo-8"),
  records("Apollo 10", ["apollo 10 rehearsal lunar module did not land 1969"], "Apollo 10 rehearsed the crewed lunar-landing sequence in May 1969, including Lunar Module operations near the Moon. The mission did not land.", "nasa-apollo-10"),
  records("Apollo 11", ["apollo 11 first human humans first landed landing moon july 20 1969 armstrong aldrin collins"], "Apollo 11 made the first crewed Moon landing on July 20, 1969. Neil Armstrong and Buzz Aldrin descended in the Lunar Module Eagle; Michael Collins remained in lunar orbit in the Command/Service Module Columbia.", "nssdc-apollo-11"),
  records("Apollo 11 crew roles", ["apollo 11 neil armstrong commander buzz aldrin lunar module pilot michael collins command module pilot"], "Apollo 11 crew roles were Neil Armstrong, commander; Michael Collins, command module pilot; and Buzz Aldrin, lunar module pilot.", "nssdc-apollo-11"),
  records("Apollo 11 landing site", ["apollo 11 sea tranquility coordinates 0.67 23.47"], "NASA/NSSDC lists the Apollo 11 landing site in the Sea of Tranquility at 0.67° N, 23.47° E.", "nssdc-apollo-11", "Coordinates are the mission-record site location; do not imply greater precision than the source."),
  records("Apollo 11 science", ["apollo 11 samples rocks experiments science surface work"], "Apollo 11 astronauts collected lunar material, took photographs, and deployed experiments. Returned samples and surface observations support studies of lunar geology and Solar System history.", "nasa-apollo-journals"),
  records("Apollo later landings", ["apollo 12 14 15 16 17 later moon landings"], "After Apollo 11, crewed lunar landings took place on Apollo 12, 14, 15, 16, and 17. Apollo 13 did not land.", "nasa-lunar-history"),
  records("Artemis status", ["artemis current status artemis ii latest mission schedule"], "Artemis is NASA's later lunar exploration programme. Mission status and schedules can change; consult NASA's current programme page for up-to-date information.", "nasa-artemis", "Time-sensitive: this local record intentionally avoids asserting future schedules or current vehicle status."),
  records("Perseverance", ["perseverance rover mars jezero mission"], "NASA's Perseverance is a rover exploring Mars's Jezero Crater. It studies geology and past habitability and collects samples for possible future return; it is not a crewed vehicle.", "nasa-perseverance", "Do not state live rover location or status from this static record."),
  records("OSIRIS-REx", ["osiris rex asteroid bennu sample return 2023"], "NASA's OSIRIS-REx collected a sample from asteroid Bennu and returned it to Earth in 2023.", "nasa-osiris"),
  records("Rosetta and Philae", ["rosetta philae comet 67p orbiter lander esa"], "ESA's Rosetta mission studied comet 67P/Churyumov–Gerasimenko from orbit and delivered the Philae lander to its surface.", "esa-rosetta"),
  records("New Horizons", ["new horizons pluto flyby spacecraft"], "NASA's New Horizons made the first close flyby exploration of Pluto in 2015 and continues into the outer Solar System.", "nasa-new-horizons", "Avoid claims about live spacecraft status unless a current mission source is checked."),
  records("James Webb Space Telescope", ["james webb telescope infrared observatory exoplanet atmosphere galaxies"], "The James Webb Space Telescope observes infrared light to study the early universe, galaxies, star and planet formation, and other worlds. Spectroscopy can reveal clues about exoplanet atmospheres.", "nasa-webb"),
  records("Hubble Space Telescope", ["hubble telescope observatory visible ultraviolet infrared astronomy"], "The Hubble Space Telescope observes the universe from orbit and has contributed observations across many areas of astronomy, including stars, galaxies, and planets.", "nasa-hubble"),
  records("Astronomical Unit", ["astronomical unit au earth sun distance units"], "An astronomical unit (AU) is the conventional unit based on the mean Earth–Sun distance; 1 AU is about 149.6 million km.", "nssdc-factsheet", "Approximate conversion; orbital distances vary over time."),
  records("Light-year", ["light year distance light travels year unit"], "A light-year is a unit of distance: how far light travels in a year, about 9.46 trillion km. It is not a unit of time.", "nasa-webb", "Approximate value."),
  records("Orbit", ["orbit gravity path spacecraft planet definition"], "An orbit is the path an object follows around another object under gravity. Real spacecraft trajectories depend on mission design and changing gravitational influences.", "nasa-missions", "A diagram in this app is illustrative unless explicitly identified as sourced mission data."),
  records("Greenhouse effect", ["greenhouse effect venus atmosphere carbon dioxide heat"], "A greenhouse effect occurs when an atmosphere absorbs and re-emits some outgoing heat, warming the lower atmosphere and surface. Venus's dense carbon-dioxide atmosphere produces an especially strong greenhouse warming.", "nasa-venus"),
  records("Telescope observation", ["telescope observation exoplanet spectroscopy light"], "Telescopes collect light from distant objects; they do not travel to those targets. Spectroscopy separates light by wavelength, helping researchers infer properties such as an object's composition or an exoplanet atmosphere.", "nasa-webb", "Interpretations depend on data quality and scientific models."),
  records("Stars", ["star stars hydrogen helium fusion lifecycle"], "Stars are giant balls of hot gas, mostly hydrogen. In a star's core, nuclear fusion combines light atomic nuclei and releases energy; a star's mass strongly affects how it changes over time.", "nasa-stars"),
  records("Galaxies", ["galaxy galaxies milky way stars gas dust gravity spiral"], "A galaxy is a vast collection of stars, planets, gas, and dust bound together by gravity. The Milky Way is our home spiral galaxy; the Solar System is within it.", "nasa-galaxies"),
  records("Exoplanets", ["exoplanet extrasolar planet transit other stars"], "An exoplanet is a planet beyond our Solar System. Astronomers find them using methods such as transits, which measure a small dip in a star's light when a planet passes in front of it.", "nasa-exoplanets", "Planet counts change as candidates are confirmed; check NASA's live catalogue for the current number."),
  records("Black holes", ["black hole event horizon gravity light accretion disk"], "A black hole is a concentration of matter whose gravity is so strong inside its event horizon that light cannot escape. Black holes are not cosmic vacuum cleaners; from far away their gravity acts like that of any object with the same mass.", "nasa-black-holes"),
  records("Big Bang", ["big bang universe expansion cosmic microwave background origin"], "The Big Bang model describes the universe expanding from an early hot, dense state. It is not an explosion at one point into pre-existing empty space; the model describes the expansion of space itself.", "nasa-big-bang", "Details of the earliest moments remain an active research area; use NASA's linked cosmology resources for deeper context."),
  records("Dragonfly", ["dragonfly rotorcraft titan mission spacecraft astrobiology chemistry"], "NASA's Dragonfly is a rotorcraft mission designed to explore multiple locations on Saturn's moon Titan and investigate its chemistry and habitability. NASA states its goal is not to detect life, but to study chemistry relevant to prebiotic processes.", "nasa-dragonfly", "This does not assert a current launch date or mission status."),
  records("Europa Clipper", ["europa clipper spacecraft mission jupiter flyby ocean"], "NASA's Europa Clipper is designed to study whether Jupiter's moon Europa has conditions suitable to support life. It is an orbiter of Jupiter that makes close flybys of Europa; it is not designed to land there.", "nasa-europa-clipper", "Mission schedule and status can change; avoid treating projected arrival dates as current facts."),
  records("Moon far side", ["moon far side dark side sunlight"], "The lunar far side is the hemisphere that faces away from Earth; it receives sunlight during the lunar day and is not permanently dark.", "nasa-moon"),
  records("Moon phases", ["moon phases sunlight new full moon orbit"], "Moon phases happen because we see changing portions of the Moon's sunlit half as the Moon orbits Earth. The phases are not caused by Earth's shadow; Earth's shadow causes a lunar eclipse.", "nasa-moon"),
  records("Mars moons", ["mars moons phobos deimos captured asteroid"], "Mars has two small moons, Phobos and Deimos. NASA says both are thought to be captured asteroids or debris from early Solar System formation.", "nasa-mars-moons"),
  records("Europa", ["europa moon jupiter ocean life habitability europa clipper"], "Europa is an icy moon of Jupiter. There is strong evidence for a saltwater ocean beneath its ice; scientists study whether environments there could support life, but life has not been detected.", "nasa-europa", "Potential habitability is not evidence that life exists."),
  records("Titan", ["titan moon saturn atmosphere methane ethane lakes dragonfly"], "Titan is Saturn's largest moon and has a substantial atmosphere. Lakes and seas on its surface contain liquid hydrocarbons such as methane and ethane, not liquid water.", "nasa-titan"),
  records("Enceladus", ["enceladus saturn moon subsurface salty ocean plumes cassini"], "Cassini observations showed water-rich plumes from Saturn's moon Enceladus and evidence consistent with a global subsurface saltwater ocean. Scientists consider it a promising place to study potentially habitable environments; life has not been found there.", "nasa-enceladus", "A potentially habitable environment is not proof of life."),
  records("Ceres", ["ceres dwarf planet asteroid belt dawn mission"], "Ceres is the only dwarf planet in the inner Solar System and lies in the main asteroid belt between Mars and Jupiter. NASA's Dawn spacecraft visited it.", "nasa-dwarf-planets"),
  records("Recognized dwarf planets", ["ceres pluto haumea makemake eris dwarf planets"], "NASA's overview lists five dwarf planets recognized by the International Astronomical Union: Ceres, Pluto, Haumea, Makemake, and Eris. Other candidates may exist; recognition can change.", "nasa-dwarf-planets", "This is the recognized list as stated on the checked NASA page, not a claim that only five rounded bodies exist."),
  records("Cassini", ["cassini spacecraft saturn orbiter huygens mission"], "NASA's Cassini spacecraft studied Saturn and its moons; the mission also carried ESA's Huygens probe, which descended to Titan's surface in 2005.", "nasa-cassini"),
  records("Voyager", ["voyager 1 voyager 2 spacecraft interstellar flybys"], "NASA's Voyager spacecraft explored the outer planets. Voyager 1 and Voyager 2 later crossed the heliopause into interstellar space; their instruments send limited mission data, but do not use this static guide for live status.", "nasa-voyager", "Mission and instrument status can change; consult NASA's current Voyager pages for latest details."),
  records("International Space Station", ["international space station iss laboratory low earth orbit"], "The International Space Station is a crewed research laboratory in low Earth orbit, operated through international cooperation. It is not a spacecraft travelling to the Moon or planets.", "nasa-iss"),
  records("Spacecraft and probes", ["spacecraft probe robotic uncrewed crewed orbiter lander rover"], "A spacecraft is a vehicle designed to operate in space. A probe is generally an uncrewed spacecraft; mission roles can include flyby, orbiter, lander, rover, or observatory. A vehicle's role depends on its mission design.", "nasa-missions"),
  records("Meteor and meteorite", ["meteoroid meteor meteorite atmosphere ground distinction"], "A meteoroid is a small natural body in space. A meteor is the streak of light as it enters an atmosphere; material that reaches the ground is a meteorite.", "nasa-asteroids"),
  records("Moon tides and synchronous rotation", ["moon synchronous rotation tidal lock same hemisphere"], "The Moon's rotation period matches its orbital period around Earth closely, a state called synchronous rotation. This is why the same hemisphere generally faces Earth; small apparent wobbles let observers see a little more than half of the surface over time.", "nasa-moon"),
];

const STOP_WORDS = new Set("a an and are as at be been but by can did do does for from had has have how i in into is it its me of on or our please tell that the their them there they this to us was we were what when where which who why with would about explain compare difference between".split(" "));
const SCOPE_HINT = /\b(astronom|space|planet|moon|sun|star|galax|universe|orbit|comet|asteroid|meteor|telescope|satellite|spacecraft|rocket|mission|nasa|esa|apollo|luna|rover|probe|cosmos|black hole|nebula|exoplanet|solar system|gravity|light year|light-year|eclipse|aurora|saturn|venus|mars|jupiter|mercury|neptune|uranus|pluto|earth|artemis|hubble|webb|perseverance|rosetta|bennu|iss|iss\b)\b/i;

function tokens(text) {
  return (text.toLowerCase().match(/[a-z0-9]+(?:['’-][a-z0-9]+)*/g) ?? [])
    .map((token) => token.replace(/[’']s$/i, "").replace(/[’']/g, ""))
    .filter((token) => token.length > 1 && !STOP_WORDS.has(token));
}

export function retrieveAstronomyFacts(question, history = [], limit = 6) {
  const query = [question, ...history.slice(-6).map((turn) => turn.content)].join(" ");
  const queryTokens = new Set(tokens(query));
  const scored = ASTRONOMY_FACTS.map((record) => {
    const subjectTokens = new Set(tokens(record.subject));
    const tagTokens = new Set(tokens(record.tags.join(" ")));
    const factTokens = new Set(tokens(record.fact));
    let score = 0;
    for (const token of queryTokens) {
      if (subjectTokens.has(token)) score += 5;
      if (tagTokens.has(token)) score += 3;
      if (factTokens.has(token)) score += 1;
    }
    const normalized = query.toLowerCase();
    if (normalized.includes(record.subject.toLowerCase())) score += 5;
    return { record, score };
  }).filter((item) => item.score > 0).sort((a, b) => b.score - a.score);

  const hasScope = SCOPE_HINT.test(query);
  if (!hasScope && scored.length === 0) return { inScope: false, facts: [], sources: [] };
  const strongest = scored[0]?.score ?? 0;
  if (strongest < 3) return { inScope: hasScope, facts: [], sources: [] };
  const facts = scored.slice(0, limit).map(({ record }) => record);
  const sourceIds = [...new Set(facts.map((record) => record.sourceId))];
  return { inScope: true, facts, sources: sourceIds.map((id) => sourceById[id]) };
}

export const ASK_EXAMPLES = [
  "Why does Saturn have rings?",
  "How did humans first land on the Moon?",
  "What is the difference between a comet and an asteroid?",
  "Why is Venus hotter than Mercury?",
];
