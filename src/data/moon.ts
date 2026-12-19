import type { PlanetId } from "./planets";

export type BodyId = PlanetId | "moon";
export const moon = {
  id:"moon", parentBodyId:"earth", name:"Moon", kind:"Natural satellite of Earth",
  accent:"#e7dfcb", diameter:"3,475 km", distance:"384,400 km",
  description:"Dark plains of cooled lava, called maria, contrast with bright highlands. Impacts carved the craters.",
  narration:"I am Earth’s Moon. I rotate once in each orbit, so nearly the same hemisphere faces Earth. The far side gets sunlight too. As I orbit, you see different portions of my sunlit half. Those shapes are my phases.",
  checked:"2026-12-19",
  facts:"https://science.nasa.gov/moon/facts/",
  phases:"https://science.nasa.gov/moon/moon-phases/",
  dimensions:"https://nssdc.gsfc.nasa.gov/planetary/factsheet/",
} as const;
