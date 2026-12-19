import { useEffect, useRef, useState } from "react";
import { retrieve, type Reply } from "../data/guide.mjs";

const examples = ["Why does Saturn have rings?", "How did humans first land on the Moon?",
  "What is the difference between a comet and an asteroid?", "Why is Venus hotter than Mercury?"];

export default function Guide({ close }: { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [turns, setTurns] = useState<(Reply & {question:string})[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [cool, setCool] = useState(false);
  const pending = useRef<AbortController | null>(null);

  useEffect(() => {
    const node = ref.current!;
    node.showModal();
    field.current?.focus();
    return () => {
      pending.current?.abort();
      node.close();
    };
  }, []);
  useEffect(() => {
    if (!cool) return;
    const timer = setTimeout(() => setCool(false), 2500);
    return () => clearTimeout(timer);
  }, [cool]);
  useEffect(() => {
    const feed = ref.current?.querySelector("section");
    if (feed) feed.scrollTop = feed.scrollHeight;
  }, [turns,busy]);

  async function ask(question: string) {
    if (!question || busy || cool || pending.current) return;
    const controller = new AbortController();
    pending.current = controller;
    const previous = turns.at(-1)?.question ?? "";
    setBusy(true);
    const timer = setTimeout(() => controller.abort(), 15000);
    let result: Reply;
    try {
      const response = await fetch("/api/ask", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({question,previous}), signal:controller.signal,
      });
      if (!response.ok) throw new Error();
      result = await response.json();
      if (typeof result.answer !== "string" || !Array.isArray(result.sources)) throw new Error();
      setDraft("");
    } catch {
      result = {...retrieve(question, previous), notice:"Connection unavailable · local guide. You can retry."};
      setDraft(question);
    } finally {
      clearTimeout(timer);
      pending.current = null;
    }
    setTurns(items => [...items.slice(-9), {...result,question}]);
    setBusy(false);
    setCool(true);
    field.current?.focus();
  }
  return <dialog ref={ref} className="guide" onCancel={close} aria-labelledby="guide-title">
    <header><h2 id="guide-title">Ask the Universe</h2>
      <button disabled={busy} onClick={() => {setTurns([]); setDraft("");}}>Clear chat</button>
      <button onClick={close}>Close</button>
    </header>
    <section role="log" aria-label="Conversation">
      {!turns.length && <>
        <p className="eyebrow">Planetarium · Field notes</p>
        <h3>What are you curious about?</h3>
        <p>Explore a question with me, then follow the evidence to NASA.</p>
        {examples.map(q => <button disabled={busy} key={q} onClick={() => ask(q)}>{q}</button>)}
      </>}
      {turns.map((turn,i) => <article key={i}>
        <h3>{turn.question}</h3>
        <small>{turn.notice}</small>
        <p>{turn.answer}</p>
        {turn.sources.map(source => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">
          {source.organization} · {source.title} ↗</a>)}
      </article>)}
      {busy && <p role="status">Checking the field notes…</p>}
    </section>
    <small>When configured, Groq receives your question and the previous question. Keep personal details private. Closing clears this chat.</small>
    <form onSubmit={e => {e.preventDefault(); void ask(draft.trim());}}>
      <input ref={field} aria-label="Astronomy question" value={draft} maxLength={300} readOnly={busy}
        onChange={e => setDraft(e.target.value)} placeholder={turns.length ? "Ask a follow-up" : "Ask about space"} />
      <button disabled={busy || cool || !draft.trim()}>{cool ? "Wait…" : "Send"}</button>
    </form>
  </dialog>;
}
