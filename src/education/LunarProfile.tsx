import { useState } from "react";
import { moon } from "../data/moon";

export function LunarProfile({ story }: { story: () => void }) {
  const [answer,setAnswer] = useState("");
  return <section className="lunar">
    <dl className="fact-grid">
      <div><dt>Mean diameter</dt><dd>{moon.diameter}</dd></div>
      <div><dt>Mean Earth distance</dt><dd>{moon.distance}</dd></div>
    </dl>
    <p>One spin and one orbit both take about 27.3 days relative to the stars. That keeps nearly the same hemisphere facing Earth.</p>
    <p>As Earth and Moon travel around the Sun, the part of the sunlit half we see changes. New moon to new moon takes about 29.5 days.</p>
    <p>Does sunlight reach the far side?</p>
    {["Yes","No"].map(a => <button key={a} aria-pressed={answer === a} onClick={() => setAnswer(a)}>{a}</button>)}
    {answer && <p role="status">{answer === "Yes" ? "Correct!" : "It does!"} Both hemispheres experience day and night.</p>}
    <p>From Luna 1’s flyby to Eagle’s landing</p>
    <button onClick={story}>Journey to the Moon</button>
    <p>NASA · {moon.checked}<br/>
      <a href={moon.facts} target="_blank" rel="noreferrer">Facts</a>
      <a href={moon.phases} target="_blank" rel="noreferrer">Phases</a>
      <a href={moon.dimensions} target="_blank" rel="noreferrer">Diameter</a>
      <br/>Map · Solar System Scope CC BY 4.0</p>
  </section>;
}
