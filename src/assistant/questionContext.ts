import type { PlanetId } from "../data/planets";

const explicitBody = /\b(?:sun|mercury|venus|earth|moon|mars|jupiter|saturn|uranus|neptune|pluto)\b/i;

/** Expand only deliberate relative astronomy questions, never arbitrary commands. */
export function contextualizeQuestion(question: string, selectedId: PlanetId | null): string {
  const value = question.trim();
  if (!selectedId || explicitBody.test(value) ||
      !/^(?:what|why|how|where|when|does|did|is|can|could|would|tell me|explain|describe)\b/i.test(value)) return value;
  const name = selectedId.charAt(0).toUpperCase() + selectedId.slice(1);
  const replaced = value.replace(/\bthis (?:planet|world|body)\b/gi, name)
    .replace(/\bits\b/gi, name + "'s")
    .replace(/\bit\b/gi, name)
    .replace(/\bhere\b/gi, "on " + name);
  return replaced.length <= 1500 ? replaced : value;
}
