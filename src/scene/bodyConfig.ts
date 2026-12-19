import type { PlanetId } from "../data/planets";
import type { TextureResolution } from "./quality";

export interface BodyConfig {
  id: PlanetId;
  name: string;
  texture: string;
  radius: number;
  distance: number;
  rotationSpeed: number;
  axialTilt: number;
  roughness: number;
  atmosphereColor?: string;
  atmosphereStrength?: number;
  parentBodyId?: PlanetId;
}

export const bodies: BodyConfig[] = [
  {
    id: "sun",
    name: "Sun",
    texture: "2k_sun.jpg",
    radius: 0.52,
    distance: 0,
    rotationSpeed: 0.025,
    axialTilt: 0,
    roughness: 1,
  },
  {
    id: "mercury",
    name: "Mercury",
    texture: "2k_mercury.jpg",
    radius: 0.17,
    distance: 1.65,
    rotationSpeed: 0.08,
    axialTilt: 0.03,
    roughness: 0.98,
  },
  {
    id: "venus",
    name: "Venus",
    texture: "2k_venus_atmosphere.jpg",
    radius: 0.23,
    distance: 2.7,
    rotationSpeed: 0.035,
    axialTilt: 0.05,
    roughness: 0.92,
    atmosphereColor: "#e9c99c",
    atmosphereStrength: 0.12,
  },
  {
    id: "earth",
    name: "Earth",
    texture: "2k_earth_daymap.jpg",
    radius: 0.25,
    distance: 3.9,
    rotationSpeed: 0.12,
    axialTilt: 0.08,
    roughness: 0.68,
    atmosphereColor: "#66b8d6",
    atmosphereStrength: 0.25,
  },
  {
    // The Moon's near side remains Earth-facing in this static illustrative layout.
    id: "moon",
    name: "Moon",
    texture: "2k_moon.jpg",
    radius: 0.07,
    distance: 4.55,
    rotationSpeed: 0,
    axialTilt: 0,
    roughness: 0.96,
    parentBodyId: "earth",
  },
  {
    id: "mars",
    name: "Mars",
    texture: "2k_mars.jpg",
    radius: 0.2,
    distance: 5.2,
    rotationSpeed: 0.11,
    axialTilt: 0.06,
    roughness: 0.94,
  },
  {
    id: "jupiter",
    name: "Jupiter",
    texture: "2k_jupiter.jpg",
    radius: 0.52,
    distance: 7.1,
    rotationSpeed: 0.24,
    axialTilt: 0.04,
    roughness: 0.86,
    atmosphereColor: "#d8b99a",
    atmosphereStrength: 0.08,
  },
  {
    id: "saturn",
    name: "Saturn",
    texture: "2k_saturn.jpg",
    radius: 0.43,
    distance: 9.35,
    rotationSpeed: 0.2,
    axialTilt: 0.11,
    roughness: 0.9,
    atmosphereColor: "#ddc99d",
    atmosphereStrength: 0.09,
  },
  {
    id: "uranus",
    name: "Uranus",
    texture: "2k_uranus.jpg",
    radius: 0.32,
    distance: 11.55,
    rotationSpeed: 0.14,
    axialTilt: 1.55,
    roughness: 0.86,
    atmosphereColor: "#82c8d1",
    atmosphereStrength: 0.12,
  },
  {
    id: "neptune",
    name: "Neptune",
    texture: "2k_neptune.jpg",
    radius: 0.32,
    distance: 13.95,
    rotationSpeed: 0.18,
    axialTilt: 0.5,
    roughness: 0.84,
    atmosphereColor: "#557fbd",
    atmosphereStrength: 0.13,
  },
];

export const textureUrl = (
  file: string,
  resolution: TextureResolution = "2k",
) =>
  `/assets/textures/${file.replace(/^2k_/, `${resolution}_`)}`;
