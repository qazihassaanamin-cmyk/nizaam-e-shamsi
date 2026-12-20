import type { PlanetId } from "../data/planets";

export type VoiceNavigationCommand =
  | { type: "select"; id: PlanetId }
  | { type: "overview" }
  | { type: "zoom"; direction: "in" | "out" }
  | { type: "open"; experience: "apollo" | "museum" | "labs" | "ask" }
  | { type: "ask"; question: string };

const planetAliases: Record<PlanetId, readonly string[]> = {
  sun: ["sun"],
  mercury: ["mercury"],
  venus: ["venus"],
  earth: ["earth"],
  mars: ["mars"],
  jupiter: ["jupiter"],
  saturn: ["saturn"],
  uranus: ["uranus", "your anus"],
  neptune: ["neptune"],
  moon: ["moon"],
};

const overviewPhrases = new Set([
  "overview",
  "show overview",
  "go to overview",
  "show the overview",
  "solar system",
  "show solar system",
  "show the solar system",
  "show whole solar system",
  "show the whole solar system",
  "show me the whole solar system",
  "show all planets",
  "show me all planets",
]);

/**
 * Parse one short, deliberate English voice-navigation phrase.
 * Unknown speech is ignored rather than guessing a destination.
 */
export function parseVoiceNavigationCommand(
  transcript: string,
): VoiceNavigationCommand | null {
  const normalized = transcript
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!normalized) return null;
  if (overviewPhrases.has(normalized)) return { type: "overview" };
  const command = normalized.replace(/^please /, "");
  if (command === "zoom in" || command === "zoom out") return { type: "zoom", direction: command === "zoom in" ? "in" : "out" };
  if (/^(?:start|open|launch) (?:the )?apollo (?:11|eleven)(?: mission| story)?$/.test(command)) return { type: "open", experience: "apollo" };
  if (/^(?:open|show) (?:the )?(?:spacecraft )?museum$/.test(command)) return { type: "open", experience: "museum" };
  if (/^(?:open|show) (?:the )?(?:space |science )?labs?$/.test(command)) return { type: "open", experience: "labs" };
  if (/^(?:open|show) (?:the )?ask the universe$/.test(command) || command === "ask the universe") return { type: "open", experience: "ask" };
  const question = transcript.trim().match(/^(?:please\s+)?ask\s+(?:the universe\s+)?(.+)$/i)?.[1]?.trim();
  if (question && question.length <= 1500) return { type: "ask", question };

  const commandPrefix =
    /^(?:please\s+)?(?:show(?:\s+me)?|go\s+to|take\s+me\s+to|navigate\s+to|open|select|focus\s+on)\s+/;
  if (!commandPrefix.test(normalized)) return null;

  const target = normalized
    .replace(commandPrefix, "")
    .replace(/^the\s+/, "")
    .replace(/\s+planet$/, "")
    .trim();

  for (const [id, aliases] of Object.entries(planetAliases) as [
    PlanetId,
    readonly string[],
  ][]) {
    if (aliases.includes(target)) return { type: "select", id };
  }

  return null;
}
