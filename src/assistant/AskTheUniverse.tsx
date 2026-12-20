import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { ASK_EXAMPLES } from "../../shared/astronomy-knowledge.mjs";
import { askUniverse, fetchAskConfiguration, getCuratedReply } from "./askApi";
import { contextualizeQuestion } from "./questionContext";
import type { PlanetId } from "../data/planets";
import type { NarrationController } from "../speech/useNarration";
import type { AskMessage, AskReply, AskSource, AskTurn } from "./askTypes";

interface AskTheUniverseProps {
  onClose: () => void;
  selectedId: PlanetId | null;
  initialQuestion: string;
  narration: NarrationController;
  onNarrationPlay: (text: string) => void;
}

function createId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function Welcome({ onExample, selectedId }: { onExample: (question: string) => void; selectedId: PlanetId | null }) {
  const name = selectedId ? selectedId[0].toUpperCase() + selectedId.slice(1) : "";
  const examples = selectedId ? [`What makes ${name} unique?`, `What is ${name} made of?`, ...ASK_EXAMPLES.slice(0, 2)] : ASK_EXAMPLES;
  return (
    <div className="ask-welcome">
      <span className="ask-orbit-mark" aria-hidden="true">✳</span>
      <p className="ask-kicker">A source-grounded astronomy guide</p>
      <h2>Curiosity, meet the cosmos.</h2>
      <p>Ask about worlds, missions, spacecraft, or what we can observe in the sky.</p>
      <div className="ask-examples" aria-label="Example questions">
        {examples.map((question) => (
          <button type="button" key={question} onClick={() => onExample(question)}>
            {question}<span aria-hidden="true">↗</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function SourceList({ sources }: { sources: AskSource[] }) {
  if (!sources.length) return null;
  return (
    <div className="ask-sources" aria-label="Answer sources">
      <span>Sources</span>
      {sources.map((source) => (
        <a key={source.id} href={source.url} target="_blank" rel="noreferrer" title={source.caveat}>
          {source.title}<small>{source.organization} · checked {source.checked}</small>
        </a>
      ))}
    </div>
  );
}

function Message({ message, onRetry, onListen }: { message: AskMessage; onRetry: () => void; onListen: (text: string) => void }) {
  return (
    <article className={`ask-message ${message.role === "user" ? "is-user" : "is-guide"} ${message.error ? "has-error" : ""}`}>
      <p className="ask-message-label">{message.role === "user" ? "You" : message.mode === "ai" ? "Ask the Universe · AI answer" : "Ask the Universe · Curated guide"}</p>
      <p className="ask-message-text">{message.content}</p>
      {message.pending && <span className="ask-thinking" role="status">Checking the astronomy notes…</span>}
      {message.role === "assistant" && <SourceList sources={message.sources} />}
      {message.role === "assistant" && !message.pending && message.content && <button type="button" className="ask-retry" onClick={() => onListen(message.content)}>Listen to answer</button>}
      {message.error && <button className="ask-retry" type="button" onClick={onRetry}>Try again</button>}
    </article>
  );
}

export function AskTheUniverse({ onClose, selectedId, initialQuestion, narration, onNarrationPlay }: AskTheUniverseProps) {
  const [messages, setMessages] = useState<AskMessage[]>([]);
  const [question, setQuestion] = useState(initialQuestion);
  const [useContext, setUseContext] = useState(Boolean(selectedId));
  const [configured, setConfigured] = useState(false);
  const [configurationReady, setConfigurationReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(false);
  const [notice, setNotice] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const busyRef = useRef(false);
  const requestRevision = useRef(0);
  const cooldownTimer = useRef<number | null>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);

  useEffect(() => {
    lastTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    inputRef.current?.focus();
    const controller = new AbortController();
    void fetchAskConfiguration(controller.signal)
      .then((configuration) => setConfigured(configuration.configured))
      .catch(() => setConfigured(false))
      .finally(() => setConfigurationReady(true));
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "Tab") {
        const elements = [...document.querySelectorAll<HTMLElement>(".ask-universe-panel button:not(:disabled),.ask-universe-panel textarea:not(:disabled),.ask-universe-panel input:not(:disabled),.ask-universe-panel a[href]")].filter(el => el.getClientRects().length);
        const first = elements[0], last = elements.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      controller.abort();
      // Invalidate asynchronous work at teardown, not the render-time revision.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      requestRevision.current++;
      abortRef.current?.abort();
      if (cooldownTimer.current !== null) window.clearTimeout(cooldownTimer.current);
      window.removeEventListener("keydown", handleKeyDown);
      lastTrigger.current?.focus();
    };
  }, [onClose]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, busy]);

  const addReply = (reply: AskReply, error = false, retryQuestion?: string) => {
    setMessages((current) => [...current.filter((message) => !message.pending), {
      id: createId(),
      role: "assistant",
      content: reply.answer,
      sources: reply.sources,
      mode: reply.mode,
      error,
      retryQuestion,
    }]);
  };

  const submitQuestion = async (value: string) => {
    const prompt = value.trim();
    if (!prompt || busyRef.current || cooldown) return;
    narration.reset();
    setQuestion("");
    setNotice("");
    const effectiveQuestion = contextualizeQuestion(prompt, useContext ? selectedId : null);
    const history: AskTurn[] = messages.filter((message) => !message.pending).slice(-12).map(({ role, content }) => ({ role, content }));
    setMessages((current) => [
      ...current,
      { id: createId(), role: "user", content: prompt, sources: [] },
      { id: "pending", role: "assistant", content: "", sources: [], pending: true },
    ]);
    const revision = ++requestRevision.current;
    busyRef.current = true;
    setBusy(true);
    setCooldown(true);
    cooldownTimer.current = window.setTimeout(() => setCooldown(false), 1_500);

    try {
      if (!configurationReady || !configured) {
        addReply(getCuratedReply(effectiveQuestion));
      } else {
        const controller = new AbortController();
        abortRef.current = controller;
        const reply = await askUniverse(effectiveQuestion, history, controller.signal);
        if (requestRevision.current === revision) addReply(reply);
      }
    } catch (error) {
      if (requestRevision.current !== revision) return;
      if (error instanceof DOMException && error.name === "AbortError") {
        setMessages((current) => current.filter((message) => !message.pending));
        return;
      }
      const message = error instanceof Error ? error.message : "The guide is temporarily unavailable.";
      const fallback = getCuratedReply(effectiveQuestion);
      const quotaMessage = message.includes("allowance") || message.includes("quota")
        ? "The Groq Free Plan allowance is temporarily used up. Here are matching curated facts instead."
        : "The AI service could not answer this time. Here are matching curated facts instead.";
      addReply({ ...fallback, answer: `${quotaMessage}\n\n${fallback.answer}` }, true, prompt);
      const providerError = error as Error & { retryAfter?: unknown; rateLimits?: Record<string, string> };
      const retryAfter = typeof providerError.retryAfter === "string"
        ? ` Provider Retry-After: ${providerError.retryAfter}.`
        : "";
      const remainingRequests = providerError.rateLimits?.["x-ratelimit-remaining-requests"];
      const limitNote = typeof remainingRequests === "string"
        ? ` Remaining requests reported by provider: ${remainingRequests}.`
        : "";
      setNotice(`${message}${retryAfter}${limitNote}`);
    } finally {
      if (requestRevision.current === revision) {
        abortRef.current = null;
        busyRef.current = false;
        setBusy(false);
        inputRef.current?.focus();
      }
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitQuestion(question);
  };

  const handleInputKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  const clearChat = () => {
    narration.reset();
    requestRevision.current++;
    abortRef.current?.abort();
    abortRef.current = null;
    if (cooldownTimer.current !== null) window.clearTimeout(cooldownTimer.current);
    setCooldown(false);
    busyRef.current = false;
    setBusy(false);
    setMessages([]);
    setQuestion("");
    setNotice("");
    inputRef.current?.focus();
  };

  return (
    <section className="ask-universe-panel" role="dialog" aria-modal="true" aria-labelledby="ask-title" aria-describedby="ask-privacy">
      <header className="ask-header">
        <div className="ask-heading">
          <span className="ask-header-mark" aria-hidden="true">✳</span>
          <div>
            <p className="ask-kicker">Space, with sources</p>
            <h1 id="ask-title">Ask the Universe</h1>
          </div>
        </div>
        <div className="ask-header-actions">
          <span className={`ask-mode-pill ${configured ? "is-live" : "is-demo"}`}>
            {configurationReady ? configured ? "Groq AI · source-grounded" : "Curated demo mode" : "Checking guide…"}
          </span>
          <button type="button" className="ask-clear" onClick={clearChat} disabled={!messages.length && !question}>
            Clear chat
          </button>
          <button type="button" className="ask-close" onClick={onClose} aria-label="Close Ask the Universe">×</button>
        </div>
      </header>

      {selectedId && <label className="ask-context"><input type="checkbox" checked={useContext} onChange={e => setUseContext(e.currentTarget.checked)} /> Use current world: <strong>{selectedId[0].toUpperCase() + selectedId.slice(1)}</strong></label>}
      {(narration.status === "speaking" || narration.status === "loading" || narration.status === "paused") && <div className="ask-context"><span>Answer narration</span><button type="button" className="ask-retry" onClick={narration.reset}>Stop narration</button></div>}
      <div className="ask-conversation" ref={scrollRef} aria-live="polite" aria-relevant="additions text">
        {!messages.length ? <Welcome selectedId={useContext ? selectedId : null} onExample={(value) => void submitQuestion(value)} /> : (
          <div className="ask-messages">
            {messages.map((message) => (
              <Message key={message.id} message={message} onRetry={() => void submitQuestion(message.retryQuestion ?? "")} onListen={onNarrationPlay} />
            ))}
          </div>
        )}
        {notice && <p className="ask-status" role="status">{notice}</p>}
      </div>

      <form className="ask-composer" onSubmit={handleSubmit}>
        <label htmlFor="ask-question">Ask a follow-up</label>
        <div className="ask-input-row">
          <textarea
            ref={inputRef}
            id="ask-question"
            value={question}
            onChange={(event) => setQuestion(event.currentTarget.value)}
            onKeyDown={handleInputKeyDown}
            maxLength={1500}
            rows={2}
            placeholder="What are you curious about?"
            aria-describedby="ask-input-hint ask-privacy"
            disabled={busy}
          />
          <button className="ask-send" type="submit" disabled={busy || cooldown || !question.trim()}>
            {busy ? "Thinking…" : cooldown ? "Wait…" : "Send"}
            <span aria-hidden="true">↗</span>
          </button>
        </div>
        <div className="ask-input-footer">
          <span id="ask-input-hint">Enter to send · Shift + Enter for a new line · {question.length}/1,500</span>
          {busy && <button type="button" className="ask-stop" onClick={() => abortRef.current?.abort()}>Stop request</button>}
        </div>
        <p id="ask-privacy" className="ask-privacy">{configured ? "Questions, enabled world context, and recent chat context are sent to Groq for inference. Don’t include personal or sensitive information. Answers may be wrong; check sources for important facts. Chat is kept only in this page session." : "Curated demo mode: no AI provider request is made. Chat stays in this page session and clears when you leave or choose Clear chat."}</p>
      </form>
    </section>
  );
}
