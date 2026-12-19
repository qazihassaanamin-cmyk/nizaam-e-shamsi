export interface AskSource {
  id: string;
  title: string;
  organization: string;
  url: string;
  checked: string;
  caveat?: string;
}

export interface AskTurn {
  role: "user" | "assistant";
  content: string;
}

export interface AskReply {
  answer: string;
  sources: AskSource[];
  mode: "ai" | "curated";
}

export interface AskMessage extends AskTurn {
  id: string;
  sources: AskSource[];
  mode?: "ai" | "curated";
  pending?: boolean;
  error?: boolean;
  retryQuestion?: string;
}

export interface AskConfiguration {
  configured: boolean;
  model: string;
}
