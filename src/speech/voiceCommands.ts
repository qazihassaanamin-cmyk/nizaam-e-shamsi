import type { BodyId } from "../data/moon";

export type VoiceNavigationCommand =
  | { type: "select"; id: BodyId }
  | { type: "overview" };

const planetAliases: Record<BodyId, readonly string[]> = {
  sun: ["sun"],
  mercury: ["mercury"],
  venus: ["venus"],
  earth: ["earth"],
  moon: ["moon", "luna", "earth s moon"],
  mars: ["mars"],
  jupiter: ["jupiter"],
  saturn: ["saturn"],
  uranus: ["uranus", "your anus"],
  neptune: ["neptune"],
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

  const commandPrefix =
    /^(?:please\s+)?(?:show(?:\s+me)?|go\s+to|take\s+me\s+to|navigate\s+to|open|select|focus\s+on)\s+/;
  if (!commandPrefix.test(normalized)) return null;

  const target = normalized
    .replace(commandPrefix, "")
    .replace(/^the\s+/, "")
    .replace(/\s+planet$/, "")
    .trim();

  for (const [id, aliases] of Object.entries(planetAliases) as [
    BodyId,
    readonly string[],
  ][]) {
    if (aliases.includes(target)) return { type: "select", id };
  }

  return null;
}
