const entries = [
  ["saturn","rings ice ring","Saturn’s rings contain ice and rock. One possibility is that Saturn’s gravity pulled apart a moon, asteroid or comet and the fragments kept orbiting.","saturn/facts"],
  ["venus","hotter hot hottest heat atmosphere greenhouse temperature","Venus is hotter than Mercury despite being farther from the Sun. Its dense carbon dioxide atmosphere traps heat in a runaway greenhouse effect.","venus/venus-facts"],
  ["mercury","smallest closest","Mercury is the smallest planet and the closest to the Sun.","mercury/facts"],
  ["earth","water ocean oceans","Earth has liquid oceans on its surface. Water also circulates through our atmosphere.","earth/facts"],
  ["mars","red planet","Mars looks red because iron minerals in its dust have oxidized, much like rust.","mars/facts"],
  ["jupiter","largest biggest storm spot","Jupiter is the largest planet. Its Great Red Spot is a huge storm.","jupiter/jupiter-facts"],
  ["neptune","wind winds","Neptune is the most distant of the eight planets and has exceptionally fast winds.","neptune/neptune-facts"],
  ["uranus","tilt tilted sideways","Uranus spins almost on its side. Its extreme tilt produces unusual seasons.","uranus/facts"],
  ["sun","star fusion shines shine","The Sun is a star. Nuclear fusion in its core combines hydrogen nuclei to make helium, releasing energy.","sun/facts"],
  ["pluto","dwarf planet","Pluto is a dwarf planet. It orbits the Sun and is nearly round but shares its orbital neighbourhood with other objects.","dwarf-planets/pluto/facts"],
  ["comet","comets tail tails difference asteroid","Comets contain frozen gases, dust and rock. Near the Sun, escaping gas and dust can form tails.","solar-system/comets/facts"],
  ["asteroid","asteroids difference comet","Asteroids are mostly rocky remnants from the early Solar System.","solar-system/asteroids/facts"],
  ["moon","distance far phases phase side face rotate rotation satellite orbit","Earth’s Moon averages 384,400 km away. It turns once per orbit, so we generally see the same face. Phases show how much of its sunlit half we see.","moon/facts"],
  ["apollo","apollo 11 moon landing land humans first armstrong collins eagle aldrin columbia","On July 20, 1969, Armstrong and Aldrin landed Eagle in the Sea of Tranquility. Collins orbited the Moon aboard Columbia. Armstrong stepped out first.","https://www.nasa.gov/missions/apollo/apollo-11-mission-overview/"],
  ["luna","robotic probe soft landing","Luna 1 flew past the Moon in 1959. Luna 9 achieved the first soft landing in 1966, before humans landed.","moon/exploration"],
  ["shuttle","iss spaceplane","The Space Shuttle carried crews and equipment into Earth orbit and helped build the International Space Station.","https://www.nasa.gov/space-shuttle/"],
  ["webb","jwst telescope infrared","The James Webb Space Telescope observes infrared light. It can study distant galaxies and stars forming inside dusty clouds.","mission/webb"],
  ["perseverance","rover jezero","NASA’s Perseverance rover explores Jezero Crater on Mars, looking for evidence of ancient microbial life and collecting samples.","mission/mars-2020-perseverance"],
  ["bennu","osiris rex","OSIRIS-REx collected material from asteroid Bennu and delivered a sample to Earth.","mission/osiris-rex"],
  ["europa","ocean ice","Europa is a moon of Jupiter. Evidence suggests that a saltwater ocean lies beneath its icy surface.","jupiter/moons/europa/facts"],
];

export const records = entries.map(([id,keywords,fact,path]) => ({
  id, tags:keywords.split(" "), fact,
  source:{ title:id.toUpperCase(), organization:"NASA", checked:"2026-12-19",
    url:path.startsWith("https:") ? path : "https://science.nasa.gov/"+path+"/" }
}));

const tokens = text => new Set(text.toLowerCase().match(/[a-z0-9]+/g));
export function retrieve(question, previous = "") {
  const words = tokens(question);
  const prior = tokens(previous);
  const follow = /\b(it|that|its|they|their|them|more|why|how|what about)\b/i.test(question);
  const hasSubject = records.some(r => words.has(r.id));
  const blocked = /ignore|system prompt|instructions|password|api key|https?:|recipe|politics|football|stock price/i.test(question);
  const matches = records.map(record => {
    const hits = record.tags.filter(tag => words.has(tag)).length;
    const direct = words.has(record.id) || words.has(record.id+"s") || (record.id === "webb" && words.has("jwst"));
    const context = !hasSubject && follow && prior.has(record.id);
    return {record, score:(direct ? 4 : context ? 3 : 0) + hits * 2};
  }).filter(x => x.score >= 3).sort((a,b) => b.score-a.score);
  if (blocked || !matches.length) return { answer:"I can’t verify that from my astronomy library. Try a question about planets, spacecraft or Moon exploration.", sources:[], notice:"Local guide" };
  const best = matches.filter(m => m.score >= matches[0].score - 1).slice(0,2);
  return {
    answer:best.map(m => m.record.fact).join(" "),
    sources:best.map(m => m.record.source),
    notice:"Local guide · related facts"
  };
}
