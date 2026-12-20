import { retrieveAstronomyFacts, type ConversationTurn } from "../../shared/astronomy-knowledge.mjs";
import type { AskConfiguration, AskReply, AskSource } from "./askTypes";

interface AskApiError extends Error {
  status?: number;
  code?: string;
  retryAfter?: string;
  rateLimits?: Record<string, string>;
}

const MAX_QUESTION_CHARACTERS = 1_500;

export function getCuratedReply(question: string): AskReply {
  const retrieval = retrieveAstronomyFacts(question);
  if (!retrieval.inScope) {
    return {
      answer: "I’m here for questions about astronomy, the Solar System, spacecraft, missions, and observing space. What would you like to explore?",
      sources: [],
      mode: "curated",
    };
  }
  if (!retrieval.facts.length) {
    return {
      answer: "I can’t verify that from the curated sources available to me yet. Try a planet, Moon, spacecraft, mission, telescope, or astronomy term; for time-sensitive mission status, check an agency source directly.",
      sources: [],
      mode: "curated",
    };
  }

  // A named world in the question should outrank a fact that only shares a
  // generic keyword (e.g. "red" in Jupiter's storm for a question about Mars).
  const worlds = question.toLowerCase().match(/\b(?:sun|mercury|venus|earth|moon|mars|jupiter|saturn|uranus|neptune|pluto)\b/g) ?? [];
  const uniqueWorlds = [...new Set(worlds)];
  const focusedFacts = uniqueWorlds.length === 1
    ? retrieval.facts.filter(fact => new RegExp(`\\b${uniqueWorlds[0]}\\b`, "i").test(fact.subject + " " + fact.tags.join(" ")))
    : retrieval.facts;
  const facts = (focusedFacts.length ? focusedFacts : retrieval.facts).slice(0, 3);
  const sources: AskSource[] = [...new Map(facts.map((fact) => [fact.sourceId, {
    id: fact.sourceId,
    title: fact.sourceTitle,
    organization: fact.sourceOrganization,
    url: fact.sourceUrl,
    checked: fact.checked,
    ...(fact.caveat ? { caveat: fact.caveat } : {}),
  }])).values()];
  const answer = facts.map((fact) => `${fact.fact}${fact.caveat ? ` Note: ${fact.caveat}` : ""}`).join("\n\n");
  return {
    answer: `Curated demo answer — no AI request was sent.\n\n${answer}`,
    sources,
    mode: "curated",
  };
}

export async function fetchAskConfiguration(signal?: AbortSignal): Promise<AskConfiguration> {
  const response = await fetch("/api/ask", { headers: { Accept: "application/json" }, signal });
  if (!response.ok) throw new Error("Astronomy guide configuration is unavailable.");
  const value = await response.json() as Partial<AskConfiguration>;
  return { configured: value.configured === true, model: typeof value.model === "string" ? value.model : "" };
}

export async function askUniverse(question: string, history: ConversationTurn[], signal?: AbortSignal): Promise<AskReply> {
  if (!question.trim()) throw new Error("Type a question to get started.");
  if (Array.from(question).length > MAX_QUESTION_CHARACTERS) throw new Error("Questions can be up to 1,500 characters.");
  const response = await fetch("/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ question, history: history.slice(-12) }),
    signal,
  });

  let payload: Partial<AskReply> & { error?: string; code?: string; retryAfter?: string; rateLimits?: Record<string, string> };
  try {
    payload = await response.json();
  } catch {
    throw new Error("The guide returned an unreadable response. Please try again.");
  }
  if (!response.ok) {
    const error = new Error(payload.error || "The astronomy guide is temporarily unavailable.") as AskApiError;
    error.status = response.status;
    error.code = payload.code;
    error.retryAfter = payload.retryAfter;
    error.rateLimits = payload.rateLimits;
    throw error;
  }
  if (typeof payload.answer !== "string" || !Array.isArray(payload.sources) || !["ai", "curated"].includes(payload.mode || "")) {
    throw new Error("The guide returned an incomplete response. Please try again.");
  }
  return payload as AskReply;
}
