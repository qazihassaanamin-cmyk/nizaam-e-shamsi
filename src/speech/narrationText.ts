import { planets, type PlanetId } from "../data/planets";
import { planetProfiles, sunProfile } from "../education/planetEducation";
import { moonProfile } from "../data/moon";

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(value);
}

function firstPersonSummary(summary: string) {
  return summary
    .replace(/^The /, "I'm the ")
    .replace(/^A /, "I'm a ")
    .replace(/^An /, "I'm an ")
    .replace(/; its /g, ". My ")
    .replace(/\bits\b/g, "my")
    .replace(/makes it\b/g, "makes me");
}

function planetProfileText(id: PlanetId) {
  const planet = planets.find((item) => item.id === id);
  if (!planet) return "";

  if (id === "sun") {
    const firstPersonOverview = sunProfile.overview.value
      .replace(
        "The star at the centre of our Solar System;",
        "I'm the star at the centre of our Solar System.",
      )
      .replace("its gravity", "My gravity")
      .replace("its energy", "my energy");
    return [
      `Hello, I'm the Sun. ${firstPersonOverview}`,
      ...sunProfile.highlights.map((highlight) => {
        const firstPerson = highlight.value
          .replace(/^The Sun is /, "I am ")
          .replace(/^Its /, "My ")
          .replace("the Sun's", "my");
        return `Here's something to know about me: ${firstPerson}`;
      }),
    ].join(" ");
  }

  if (id === "moon") {
    return moonProfile.narration;
  }

  const profile = planetProfiles[id];
  const sourceNote = (caveat?: string) =>
    caveat ? ` A note: ${caveat}` : "";
  const rotationText =
    profile.rotation.value < 0
      ? `I rotate retrograde. One turn relative to distant stars takes about ${formatNumber(Math.abs(profile.rotation.value))} hours.`
      : `I turn once relative to distant stars in ${formatNumber(profile.rotation.value)} hours.`;
  const facts = [
    `My equatorial diameter is ${formatNumber(profile.diameter.value)} kilometres.`,
    `My mean distance from the Sun is ${formatNumber(profile.meanSunDistance.value)} million kilometres. This is my orbit's semi-major axis, not my current distance from the Sun.`,
    rotationText,
    `My solar day lasts ${formatNumber(profile.solarDay.value)} hours on average, from noon to noon at the equator.`,
    `I complete one orbit around the Sun in ${formatNumber(profile.orbitalPeriod.value)} Earth days.${sourceNote(profile.orbitalPeriod.caveat)}`,
    `Gravity at my equator is ${formatNumber(profile.gravity.value)} metres per second squared.${sourceNote(profile.gravity.caveat)}`,
    profile.axialTilt
      ? `My axial tilt is ${formatNumber(profile.axialTilt.value)} degrees.${sourceNote(profile.axialTilt.caveat)}`
      : "",
    `My atmosphere: ${profile.atmosphere.value}.${sourceNote(profile.atmosphere.caveat)}`,
    profile.notableMoons.value.length
      ? `My notable moons include ${profile.notableMoons.value.join(", ")}.${sourceNote(profile.notableMoons.caveat)}`
      : "I have no known natural moons.",
  ].filter(Boolean);

  return [
    `Hello, I'm ${planet.name}, a ${profile.classification.value.toLowerCase()}.`,
    firstPersonSummary(profile.overview.value),
    ...profile.highlights.map((highlight) => {
      const firstPerson = highlight.value
        .replace(/^Its /, "My ")
        .replace(/^It has /, "I have ")
        .replace(/^It is /, "I am ")
        .replace(/^It /, "I ");
      return `One thing to notice about me is this: ${firstPerson}`;
    }),
    ...facts,
  ].join(" ");
}

export function getNarrationText(
  selectedId: PlanetId,
  educationOpen: boolean,
  educationTab: string,
) {
  if (!educationOpen || educationTab === "profile") {
    return planetProfileText(selectedId);
  }

  const content = document.querySelector<HTMLElement>(".education-content");
  const planet = planets.find((item) => item.id === selectedId);
  const guideIntro = planet
    ? `Hello, I'm ${planet.name}. I'll guide you through this lesson. `
    : "";
  return `${guideIntro}${content?.innerText.trim() ?? planetProfileText(selectedId)}`;
}
