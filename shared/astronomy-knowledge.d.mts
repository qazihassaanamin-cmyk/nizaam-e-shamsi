export interface AstronomySource {
  id: string;
  title: string;
  organization: string;
  url: string;
  checked: string;
  caveat?: string;
}

export interface AstronomyFact {
  id: string;
  subject: string;
  tags: string[];
  fact: string;
  sourceId: string;
  sourceTitle: string;
  sourceUrl: string;
  sourceOrganization: string;
  checked: string;
  caveat: string;
}

export interface ConversationTurn {
  role: "user" | "assistant";
  content: string;
}

export interface AstronomyRetrieval {
  inScope: boolean;
  facts: AstronomyFact[];
  sources: AstronomySource[];
}

export const KNOWLEDGE_CHECKED: string;
export const ASTRONOMY_SOURCES: AstronomySource[];
export const ASTRONOMY_FACTS: AstronomyFact[];
export const ASK_EXAMPLES: string[];
export function retrieveAstronomyFacts(question: string, history?: ConversationTurn[], limit?: number): AstronomyRetrieval;
