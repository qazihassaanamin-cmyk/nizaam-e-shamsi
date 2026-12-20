import { useEffect, useRef, useState } from "react";
import { planets, type PlanetId } from "../data/planets";
import {
  ACCESS_DATE,
  FACTSHEET_NOTES_URL,
  missionHistory,
  planetProfiles,
  sunProfile,
  type PlanetProfile,
  type WorldId,
  type SourcedFact,
} from "./planetEducation";
import { moonProfile, MOON_ACCESS_DATE } from "../data/moon";
import {
  glossary,
  miniMissions,
  quizQuestions,
  type ActivitySource,
  type ChoiceQuestion,
  type MiniMission,
} from "./learningActivities";
import { lightTravelSeconds, gravitationalForceNewtons, formatTravelTime } from "./labMath";
import { NarrationControls } from "../speech/NarrationControls";
import type { NarrationController } from "../speech/useNarration";

export type EducationTab =
  | "profile"
  | "compare"
  | "labs"
  | "missions"
  | "quiz"
  | "glossary"
  | "history";

interface EducationPanelProps {
  open: boolean;
  selectedId: PlanetId;
  tab: EducationTab;
  narration: NarrationController;
  onNarrationPlay: () => void;
  onTabChange: (tab: EducationTab) => void;
  onClose: () => void;
  onSelect: (id: PlanetId) => void;
  onOverview: () => void;
  onAsk: () => void;
}

const educationTabs: { id: EducationTab; label: string }[] = [
  { id: "profile", label: "Profile" },
  { id: "compare", label: "Compare" },
  { id: "labs", label: "Labs" },
  { id: "missions", label: "Missions" },
  { id: "quiz", label: "Quiz" },
  { id: "glossary", label: "Glossary" },
  { id: "history", label: "History" },
];

const planetaryChoices = planets.filter(
  (planet): planet is typeof planet & { id: WorldId } =>
    planet.id !== "sun" && planet.id !== "moon",
);

function SourceLine({
  fact,
  label = "NASA source",
}: {
  fact: Pick<SourcedFact<unknown>, "sourceUrl" | "accessed"> | ActivitySource;
  label?: string;
}) {
  return (
    <p className="source-line">
      <a href={fact.sourceUrl} target="_blank" rel="noreferrer">
        {label}
      </a>
      <span>Checked {fact.accessed}</span>
    </p>
  );
}

function SourceGroup({ facts }: { facts: SourcedFact<unknown>[] }) {
  const sourceUrls = [...new Set(facts.map((item) => item.sourceUrl))];
  return (
    <div className="source-group">
      {sourceUrls.map((sourceUrl) => {
        const source = facts.find((item) => item.sourceUrl === sourceUrl);
        return source ? <SourceLine fact={source} key={sourceUrl} /> : null;
      })}
    </div>
  );
}

function FactRow({
  label,
  fact,
  value,
  extra,
  relatedSourceUrl,
}: {
  label: string;
  fact: SourcedFact<unknown>;
  value: string;
  extra?: string;
  relatedSourceUrl?: string;
}) {
  return (
    <div className="education-fact">
      <div>
        <dt>{label}</dt>
        <dd>{value}</dd>
        {extra && <p className="fact-caveat">{extra}</p>}
        {fact.caveat && <p className="fact-caveat">{fact.caveat}</p>}
        <SourceLine fact={fact} label="Source" />
        {relatedSourceUrl && (
          <SourceLine
            fact={{ sourceUrl: relatedSourceUrl, accessed: ACCESS_DATE }}
            label="Definition"
          />
        )}
      </div>
    </div>
  );
}

function formatNumber(value: number, maximumFractionDigits = 1) {
  return new Intl.NumberFormat("en", { maximumFractionDigits }).format(value);
}

function formatRotationHours(hours: number) {
  const magnitude = Math.abs(hours);
  return magnitude >= 48
    ? `${formatNumber(magnitude / 24)} Earth days`
    : `${formatNumber(magnitude)} hours`;
}

function ProfileView({
  selectedId,
  onSelect,
  onOverview,
}: {
  selectedId: PlanetId;
  onSelect: (id: PlanetId) => void;
  onOverview: () => void;
}) {
  if (selectedId === "sun") {
    return (
      <section className="education-section">
        <p className="education-kicker">{sunProfile.classification.value}</p>
        <h2>The Sun</h2>
        <SourceLine fact={sunProfile.classification} label="Classification source" />
        <p>{sunProfile.overview.value}</p>
        <ul className="highlight-list">
          {sunProfile.highlights.map((highlight) => (
            <li key={highlight.value}>{highlight.value}</li>
          ))}
        </ul>
        <SourceGroup facts={sunProfile.highlights} />
        <SourceLine fact={sunProfile.overview} />
        <p className="education-note">
          Planet profiles cover the eight planets. Choose one from the selector to
          see its sourced measurements.
        </p>
        <button className="education-action" type="button" onClick={() => onSelect("earth")}>
          Focus Earth in the scene
        </button>
      </section>
    );
  }

  if (selectedId === "moon") {
    return <MoonProfileView onSelect={onSelect} onOverview={onOverview} />;
  }

  const profile = planetProfiles[selectedId];
  const rotationDirection = profile.rotation.value < 0 ? "retrograde" : "prograde";

  return (
    <section className="education-section">
      <p className="education-kicker">{profile.classification.value}</p>
      <SourceLine fact={profile.classification} label="Classification source" />
      <h2>{planets.find((planet) => planet.id === selectedId)?.name}</h2>
      <p>{profile.overview.value}</p>
      <SourceLine fact={profile.overview} />

      <div className="profile-highlights">
        <h3>Highlights</h3>
        <ul className="highlight-list">
          {profile.highlights.map((highlight) => (
            <li key={highlight.value}>{highlight.value}</li>
          ))}
        </ul>
        <SourceGroup facts={profile.highlights} />
      </div>

      <dl className="profile-glance">
        <FactRow
          label="Equatorial diameter"
          fact={profile.diameter}
          value={`${formatNumber(profile.diameter.value, 0)} ${profile.diameter.unit}`}
          relatedSourceUrl={FACTSHEET_NOTES_URL}
        />
        <FactRow
          label="Mean Sun-distance"
          fact={profile.meanSunDistance}
          value={`${formatNumber(profile.meanSunDistance.value)} million km`}
        />
        <FactRow
          label="Orbital period"
          fact={profile.orbitalPeriod}
          value={`${formatNumber(profile.orbitalPeriod.value)} Earth days`}
        />
      </dl>

      <details className="education-details">
        <summary>More measured facts and definitions</summary>
        <dl className="education-facts">
          <FactRow
            label="Rotation period"
            fact={profile.rotation}
            value={`${formatRotationHours(profile.rotation.value)} · ${rotationDirection}`}
          />
          <FactRow
            label="Solar day"
            fact={profile.solarDay}
            value={formatRotationHours(profile.solarDay.value)}
          />
          {profile.axialTilt && (
            <FactRow
              label="Axial tilt"
              fact={profile.axialTilt}
              value={`${formatNumber(profile.axialTilt.value)} degrees`}
            />
          )}
          <FactRow
            label="Equatorial gravity"
            fact={profile.gravity}
            value={`${formatNumber(profile.gravity.value)} m/s²`}
          />
          <FactRow label="Atmosphere" fact={profile.atmosphere} value={profile.atmosphere.value} />
          <FactRow
            label="Notable moons"
            fact={profile.notableMoons}
            value={
              profile.notableMoons.value.length
                ? profile.notableMoons.value.join(", ")
                : "No known natural moons"
            }
            extra={
              profile.notableMoons.value.length
                ? "Examples only; moon inventories can change as new objects are confirmed."
                : undefined
            }
          />
        </dl>
        <p>
          Diameter is measured at the equator. Mean Sun-distance is the orbital
          semi-major axis, not the current position. Rotation is relative to distant
          stars; the solar day is noon to noon. Giant-planet gravity is quoted at the
          one-bar pressure level.
        </p>
        <a href={FACTSHEET_NOTES_URL} target="_blank" rel="noreferrer">
          Read NASA's fact-sheet definitions
        </a>
      </details>
    </section>
  );
}

function MoonProfileView({
  onSelect,
  onOverview,
}: {
  onSelect: (id: PlanetId) => void;
  onOverview: () => void;
}) {
  const p = moonProfile;
  return (
    <section className="education-section">
      <p className="education-kicker">{p.classification.value}</p>
      <SourceLine fact={p.classification} label="Classification source" />
      <h2>{p.name}</h2>
      <p>{p.introduction.value}</p>
      <SourceLine fact={p.introduction} />

      <div className="profile-highlights">
        <h3>About the Moon</h3>
        <ul className="highlight-list">
          {p.milestones.map((milestone) => (
            <li key={milestone.value}>{milestone.value}</li>
          ))}
        </ul>
        <SourceGroup facts={p.milestones} />
      </div>

      <dl className="profile-glance">
        <FactRow
          label="Mean diameter"
          fact={p.diameter}
          value={`${formatNumber(p.diameter.value, 0)} ${p.diameter.unit}`}
        />
        <FactRow
          label="Mean distance from Earth"
          fact={p.meanEarthDistance}
          value={`${formatNumber(p.meanEarthDistance.value)} ${p.meanEarthDistance.unit}`}
        />
        <FactRow
          label="Surface gravity"
          fact={p.gravity}
          value={`${formatNumber(p.gravity.value)} ${p.gravity.unit}`}
        />
        <FactRow
          label="Orbital period (sidereal)"
          fact={p.orbitalPeriod}
          value={`${formatNumber(p.orbitalPeriod.value)} ${p.orbitalPeriod.unit}`}
        />
        <FactRow
          label="Rotation period"
          fact={p.rotationPeriod}
          value={`${formatNumber(p.rotationPeriod.value)} ${p.rotationPeriod.unit}`}
        />
        <FactRow
          label="Phase cycle (synodic)"
          fact={p.phaseCycle}
          value={`${formatNumber(p.phaseCycle.value)} ${p.phaseCycle.unit}`}
        />
      </dl>

      <details className="education-details">
        <summary>Surface, rotation, and phases</summary>
        <dl className="education-facts">
          <FactRow label="Surface" fact={p.surface} value={p.surface.value} />
          <FactRow label="Craters" fact={p.craters} value={p.craters.value} />
          <FactRow
            label="Phases"
            fact={p.phases}
            value={p.phases.value}
          />
          <FactRow
            label="Synchronous rotation"
            fact={p.synchronousRotation}
            value={p.synchronousRotation.value}
          />
        </dl>
        <p className="education-note">
          The Moon spins once for every orbit around Earth, so the same near side
          generally faces Earth. The far side is not permanently dark — it receives
          sunlight like the near side. Distances in the scene are compressed for
          readability; the Earth–Moon orbit is not drawn at interplanetary scale.
          Motion is illustrative and does not model orbital speeds or lunar phases.
        </p>
      </details>

      <div className="compare-focus-actions">
        <button type="button" className="education-action" onClick={() => onSelect("earth")}>
          Focus Earth in the scene
        </button>
      </div>

      <div className="source-group">
        {p.sources.map((source) => (
          <SourceLine
            key={source.url}
            fact={{ sourceUrl: source.url, accessed: MOON_ACCESS_DATE }}
            label={source.label}
          />
        ))}
      </div>
      <p className="education-note">
        Take the Moon knowledge check in the Quiz tab. Narration for the Moon is
        available from the panel header controls.
      </p>
      <button
        className="education-action"
        type="button"
        onClick={() => onOverview()}
      >
        Return to Whole Solar System overview
      </button>
    </section>
  );
}

type CompareMetric = "diameter" | "distance" | "gravity" | "rotation" | "year";

const compareMetrics: { id: CompareMetric; label: string }[] = [
  { id: "diameter", label: "Equatorial diameter" },
  { id: "distance", label: "Mean Sun-distance" },
  { id: "gravity", label: "Equatorial gravity" },
  { id: "rotation", label: "Rotation period" },
  { id: "year", label: "Orbital period" },
];

function metricValue(profile: PlanetProfile, metric: CompareMetric) {
  switch (metric) {
    case "diameter":
      return profile.diameter.value;
    case "distance":
      return profile.meanSunDistance.value;
    case "gravity":
      return profile.gravity.value;
    case "rotation":
      return Math.abs(profile.rotation.value);
    case "year":
      return profile.orbitalPeriod.value;
  }
}

function metricUnit(metric: CompareMetric) {
  switch (metric) {
    case "diameter":
      return "km";
    case "distance":
      return "million km";
    case "gravity":
      return "m/s²";
    case "rotation":
      return "hours";
    case "year":
      return "Earth days";
  }
}

function metricFact(profile: PlanetProfile, metric: CompareMetric) {
  switch (metric) {
    case "diameter":
      return profile.diameter;
    case "distance":
      return profile.meanSunDistance;
    case "gravity":
      return profile.gravity;
    case "rotation":
      return profile.rotation;
    case "year":
      return profile.orbitalPeriod;
  }
}

function formatMetric(profile: PlanetProfile, metric: CompareMetric) {
  if (metric === "rotation") {
    const days = Math.abs(profile.rotation.value) / 24;
    const direction = profile.rotation.value < 0 ? " · retrograde" : "";
    return `${formatNumber(days)} Earth days${direction}`;
  }
  const value = metricValue(profile, metric);
  return `${formatNumber(value, metric === "diameter" || metric === "year" ? 0 : 1)} ${metricUnit(metric)}`;
}

function PlanetSelect({
  label,
  value,
  onChange,
}: {
  label: string;
  value: WorldId;
  onChange: (value: WorldId) => void;
}) {
  const handleChange = (value: string) => {
    const selected = planetaryChoices.find((planet) => planet.id === value);
    if (selected) onChange(selected.id);
  };

  return (
    <label className="education-select">
      <span>{label}</span>
      <select value={value} onChange={(event) => handleChange(event.target.value)}>
        {planetaryChoices.map((planet) => (
          <option value={planet.id} key={planet.id}>
            {planet.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function CompareView({
  onSelect,
}: {
  onSelect: (id: PlanetId) => void;
}) {
  const [firstId, setFirstId] = useState<WorldId>("earth");
  const [secondId, setSecondId] = useState<WorldId>("mars");
  const [metric, setMetric] = useState<CompareMetric>("diameter");
  const first = planetProfiles[firstId];
  const second = planetProfiles[secondId];
  const largestValue = Math.max(metricValue(first, metric), metricValue(second, metric));

  return (
    <section className="education-section">
      <p className="education-kicker">Shared units · one measurement at a time</p>
      <h2>Compare worlds</h2>
      <div className="compare-selectors">
        <PlanetSelect label="World A" value={firstId} onChange={setFirstId} />
        <PlanetSelect label="World B" value={secondId} onChange={setSecondId} />
      </div>
      <label className="education-select">
        <span>Compare by</span>
        <select
          value={metric}
          onChange={(event) => setMetric(event.target.value as CompareMetric)}
        >
          {compareMetrics.map((item) => (
            <option value={item.id} key={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>

      <div className="comparison-chart" aria-label={`${compareMetrics.find((item) => item.id === metric)?.label} comparison`}>
        {[first, second].map((profile) => {
          const value = metricValue(profile, metric);
          const name = planets.find((planet) => planet.id === profile.id)?.name ?? profile.id;
          return (
            <div className="comparison-row" key={profile.id}>
              <div className="comparison-row-heading">
                <span>{name}</span>
                <strong>{formatMetric(profile, metric)}</strong>
              </div>
              <div
                className="comparison-track"
                role="img"
                aria-label={`${name}: ${formatMetric(profile, metric)}`}
              >
                <span style={{ width: `${(value / largestValue) * 100}%` }} />
              </div>
              <SourceLine fact={metricFact(profile, metric)} label="Source" />
            </div>
          );
        })}
      </div>
      <p className="education-note">
        Bars share one scale for the selected measurement. Rotation compares
        sidereal periods; retrograde direction is labelled separately.
      </p>
      <div className="compare-focus-actions">
        <button type="button" className="education-action" onClick={() => onSelect(firstId)}>
          Focus {planets.find((planet) => planet.id === firstId)?.name}
        </button>
        <button type="button" className="education-action" onClick={() => onSelect(secondId)}>
          Focus {planets.find((planet) => planet.id === secondId)?.name}
        </button>
      </div>
    </section>
  );
}

type LabMode = "size" | "distance" | "gravity" | "light";

function LabsView({ onSelect }: { onSelect: (id: PlanetId) => void }) {
  const [mode, setMode] = useState<LabMode>("size");
  const [mass, setMass] = useState(10);
  const values = planetaryChoices.map((planet) => ({
    id: planet.id,
    name: planet.name,
    profile: planetProfiles[planet.id],
  }));
  const measure = (profile: PlanetProfile) => mode === "size" ? profile.diameter.value
    : mode === "gravity" ? gravitationalForceNewtons(mass, profile.gravity.value)
    : mode === "light" ? lightTravelSeconds(profile.meanSunDistance.value)
    : profile.meanSunDistance.value;
  const maximum = Math.max(...values.map(({ profile }) => measure(profile)));
  const explanations: Record<LabMode, string> = {
    size: "Compare equatorial diameters. Every bar is normalized to the largest planet in this set.",
    distance: "Compare mean Sun-distances. Every bar is normalized to Neptune's mean orbital distance.",
    gravity: "Move the slider to change the mass of a sample object. Mass stays the same; gravitational force (weight, measured in newtons) changes with local gravity.",
    light: "How long does light from the Sun take to reach each planet at its mean orbital distance? This is a one-way estimate, not current live positions.",
  };

  return (
    <section className="education-section">
      <p className="education-kicker">Experiments · real measurements</p>
      <h2>Space laboratory</h2>
      <div className="lab-switch" role="group" aria-label="Choose a scale lab">
        {(["size", "distance", "gravity", "light"] as const).map(id => <button type="button" key={id} aria-pressed={mode === id} onClick={() => setMode(id)}>{{ size: "Size lab", distance: "Distance lab", gravity: "Gravity lab", light: "Light travel" }[id]}</button>)}
      </div>
      <p>{explanations[mode]}</p>
      {mode === "gravity" && <div className="lab-experiment">
        <label htmlFor="lab-object-mass">Sample object mass <strong>{mass} kg</strong></label>
        <input id="lab-object-mass" type="range" min={1} max={100} step={1} value={mass} onChange={event => setMass(Number(event.currentTarget.value))} />
        <p>On Earth: <strong>{formatNumber(gravitationalForceNewtons(mass, planetProfiles.earth.gravity.value))} N</strong>. On the Moon: <strong>{formatNumber(gravitationalForceNewtons(mass, moonProfile.gravity.value))} N</strong>.</p>
        <p>Force = mass × gravitational acceleration. Giant-planet values refer to their atmospheric reference level, not a solid surface.</p>
        <SourceLine fact={moonProfile.gravity} />
      </div>}
      {mode === "light" && <div className="lab-experiment"><strong>Light reaches Earth in about {formatTravelTime(lightTravelSeconds(planetProfiles.earth.meanSunDistance.value))}.</strong><p>Time = distance ÷ 299,792.458 km/s. Each bar represents a mean travel time, not a spacecraft journey.</p></div>}

      <ol className="lab-list">
        {values.map(({ id, name, profile }) => {
          const fact = mode === "size" ? profile.diameter : mode === "gravity" ? profile.gravity : profile.meanSunDistance;
          const value = measure(profile);
          const width = (value / maximum) * 100;
          const valueLabel =
            mode === "size"
              ? `${formatNumber(value, 0)} km`
              : mode === "gravity" ? `${formatNumber(value)} N`
              : mode === "light" ? formatTravelTime(value)
              : `${formatNumber(value)} million km`;
          return (
            <li key={id}>
              <button
                type="button"
                className="lab-row"
                onClick={() => onSelect(id)}
                aria-label={`Focus ${name} in the 3D scene`}
              >
                <span className="lab-row-heading">
                  <span>{name}</span>
                  <strong>{valueLabel}</strong>
                </span>
                <span className="lab-track" aria-hidden="true">
                  <span style={{ width: `${width}%` }} />
                </span>
              </button>
              <SourceLine fact={fact} label="Source" />
            </li>
          );
        })}
      </ol>
      <div className="education-note">
        <strong>Why not one true-scale overview?</strong>
        <p>
          Planet diameters and orbital distances span very different ranges. A
          single true-scale view would make the inner planets tiny or push them
          together around the Sun. The scene is compressed for navigation; these
          experiments preserve and compare one real measurement at a time.
        </p>
      </div>
    </section>
  );
}

type MissionPhase = "observe" | "predict" | "explore" | "explain" | "check" | "complete";

const missionSteps: MissionPhase[] = ["observe", "predict", "explore", "explain", "check"];
const phaseLabels = ["Observe", "Predict", "Explore", "Explain", "Check"];

function QuestionCard({
  question,
  selectedChoice,
  submitted,
  onChoice,
  onSubmit,
}: {
  question: ChoiceQuestion;
  selectedChoice: number | null;
  submitted: boolean;
  onChoice: (choice: number) => void;
  onSubmit: () => void;
}) {
  return (
    <div className="question-card">
      <fieldset>
        <legend>{question.prompt}</legend>
        {question.choices.map((choice, index) => (
          <label className="choice-option" key={choice}>
            <input
              type="radio"
              name={question.prompt}
              value={index}
              checked={selectedChoice === index}
              disabled={submitted}
              onChange={() => onChoice(index)}
            />
            <span>{choice}</span>
          </label>
        ))}
      </fieldset>
      {!submitted ? (
        <button
          type="button"
          className="education-action"
          onClick={onSubmit}
          disabled={selectedChoice === null}
        >
          Check answer
        </button>
      ) : (
        <div className="answer-feedback" role="status">
          <strong>{selectedChoice === question.answerIndex ? "That's right." : "Not quite."}</strong>
          <p>{question.explanation}</p>
          <SourceLine fact={question.source} />
        </div>
      )}
    </div>
  );
}

function MissionsView({ onSelect }: { onSelect: (id: PlanetId) => void }) {
  const [missionId, setMissionId] = useState(miniMissions[0].id);
  const [phase, setPhase] = useState<MissionPhase>("observe");
  const [predictionChoice, setPredictionChoice] = useState<number | null>(null);
  const [predictionSubmitted, setPredictionSubmitted] = useState(false);
  const [checkChoice, setCheckChoice] = useState<number | null>(null);
  const [checkSubmitted, setCheckSubmitted] = useState(false);
  const mission = miniMissions.find((item) => item.id === missionId) ?? miniMissions[0];
  const progress = phase === "complete" ? missionSteps.length : missionSteps.indexOf(phase);

  const chooseMission = (item: MiniMission) => {
    setMissionId(item.id);
    setPhase("observe");
    setPredictionChoice(null);
    setPredictionSubmitted(false);
    setCheckChoice(null);
    setCheckSubmitted(false);
  };

  return (
    <section className="education-section">
      <p className="education-kicker">Short guided explorations</p>
      <h2>Mini-missions</h2>
      <div className="mission-picker" role="group" aria-label="Choose a mini-mission">
        {miniMissions.map((item) => (
          <button
            type="button"
            key={item.id}
            aria-pressed={missionId === item.id}
            onClick={() => chooseMission(item)}
          >
            {item.title}
          </button>
        ))}
      </div>
      <div
        className="mission-progress"
        role="progressbar"
        aria-label="Mission steps"
        aria-valuemin={0}
        aria-valuemax={missionSteps.length}
        aria-valuenow={progress}
      >
        {phaseLabels.map((label, index) => (
          <span
            key={label}
            className={index <= progress ? "is-current" : ""}
            aria-current={index === progress ? "step" : undefined}
          >
            {label}
          </span>
        ))}
      </div>

      <h3>{mission.title}</h3>
      <SourceLine fact={mission.prediction.source} />
      {phase === "observe" && (
        <>
          <p>{mission.observation}</p>
          <button type="button" className="education-action" onClick={() => setPhase("predict")}>
            Make a prediction
          </button>
        </>
      )}
      {phase === "predict" && (
        <>
          <QuestionCard
            question={mission.prediction}
            selectedChoice={predictionChoice}
            submitted={predictionSubmitted}
            onChoice={setPredictionChoice}
            onSubmit={() => setPredictionSubmitted(true)}
          />
          {predictionSubmitted && (
            <button type="button" className="education-action" onClick={() => setPhase("explore")}>
              Continue to exploration
            </button>
          )}
        </>
      )}
      {phase === "explore" && (
        <>
          <p>{mission.exploration}</p>
          <button
            type="button"
            className="education-action"
            onClick={() => {
              onSelect(mission.planetId);
              setPhase("explain");
            }}
          >
            Focus {planets.find((planet) => planet.id === mission.planetId)?.name} in the scene
          </button>
          <p className="education-note">
            The selected world stays focused when you close this panel to inspect it.
          </p>
        </>
      )}
      {phase === "explain" && (
        <>
          <div className="answer-feedback">
            <strong>What the observation shows</strong>
            <p>{mission.explanation}</p>
            <SourceLine fact={mission.prediction.source} />
          </div>
          <button type="button" className="education-action" onClick={() => setPhase("check")}>
            Continue to check
          </button>
        </>
      )}
      {phase === "check" && (
        <>
          <QuestionCard
            question={mission.check}
            selectedChoice={checkChoice}
            submitted={checkSubmitted}
            onChoice={setCheckChoice}
            onSubmit={() => setCheckSubmitted(true)}
          />
          {checkSubmitted && (
            <button type="button" className="education-action" onClick={() => setPhase("complete")}>
              Finish mission
            </button>
          )}
        </>
      )}
      {phase === "complete" && (
        <div className="answer-feedback" role="status">
          <strong>Mission complete</strong>
          <p>
            You observed {mission.title.toLowerCase()}, made a prediction, focused
            the world in the scene, and checked the explanation.
          </p>
          <SourceLine fact={mission.check.source} />
          <button
            type="button"
            className="education-action"
            onClick={() => chooseMission(mission)}
          >
            Run this mission again
          </button>
        </div>
      )}
    </section>
  );
}

function QuizView({ onSelect }: { onSelect: (id: PlanetId) => void }) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [answered, setAnswered] = useState(0);
  const question = quizQuestions[questionIndex];
  const complete = questionIndex >= quizQuestions.length;

  const restart = () => {
    setQuestionIndex(0);
    setSelectedChoice(null);
    setSubmitted(false);
    setScore(0);
    setAnswered(0);
  };

  if (complete) {
    return (
      <section className="education-section">
        <p className="education-kicker">Every answer includes a source</p>
        <h2>Quiz complete</h2>
        <p>
          You answered {score} of {answered} correctly. Review the explanations
          by running the quiz again.
        </p>
        <button type="button" className="education-action" onClick={restart}>
          Try again
        </button>
      </section>
    );
  }

  return (
    <section className="education-section">
      <p className="education-kicker">
        Question {questionIndex + 1} of {quizQuestions.length}
      </p>
      <h2>Knowledge check</h2>
      <button
        type="button"
        className="education-action"
        onClick={() => onSelect(question.planetId)}
      >
        Focus {planets.find((planet) => planet.id === question.planetId)?.name} in the scene
      </button>
      <QuestionCard
        question={question}
        selectedChoice={selectedChoice}
        submitted={submitted}
        onChoice={setSelectedChoice}
        onSubmit={() => {
          if (selectedChoice === null) return;
          setSubmitted(true);
          setAnswered((value) => value + 1);
          if (selectedChoice === question.answerIndex) setScore((value) => value + 1);
        }}
      />
      {submitted && (
        <button
          type="button"
          className="education-action"
          onClick={() => {
            setQuestionIndex((value) => value + 1);
            setSelectedChoice(null);
            setSubmitted(false);
          }}
        >
          {questionIndex + 1 === quizQuestions.length ? "See result" : "Next question"}
        </button>
      )}
    </section>
  );
}

function GlossaryView() {
  return (
    <section className="education-section">
      <p className="education-kicker">Astronomy, in brief</p>
      <h2>Glossary</h2>
      <dl className="glossary-list">
        {glossary.map((entry) => (
          <div key={entry.term}>
            <dt>{entry.term}</dt>
            <dd>{entry.definition}</dd>
            <SourceLine fact={entry} />
          </div>
        ))}
      </dl>
    </section>
  );
}

function HistoryView({
  selectedId,
  onSelect,
}: {
  selectedId: PlanetId;
  onSelect: (id: PlanetId) => void;
}) {
  const mission = missionHistory[selectedId];
  const planetName = planets.find((planet) => planet.id === selectedId)?.name ?? "World";
  const missionSource = {
    sourceUrl: mission.sourceUrl,
    accessed: mission.accessed,
  };
  const planetSource = {
    sourceUrl: mission.planetSourceUrl,
    accessed: mission.accessed,
  };

  return (
    <section className="education-section">
      <p className="education-kicker">A real mission · a real destination</p>
      <h2>{planetName} exploration</h2>
      <article className="history-card">
        <p className="education-kicker">{mission.era}</p>
        <h3>{mission.title}</h3>
        <p>{mission.summary}</p>
        <div className="history-sources">
          <SourceLine fact={missionSource} label={mission.sourceLabel} />
          <SourceLine fact={planetSource} label={`NASA ${planetName} facts`} />
        </div>
        <button type="button" className="education-action" onClick={() => onSelect(selectedId)}>
          Focus {planetName} in the scene
        </button>
      </article>
    </section>
  );
}

export function EducationPanel({
  open,
  selectedId,
  tab,
  narration,
  onNarrationPlay,
  onTabChange,
  onClose,
  onSelect,
  onOverview,
  onAsk,
}: EducationPanelProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && contentRef.current) contentRef.current.scrollTop = 0;
  }, [open, selectedId, tab]);

  return (
    <aside
      className="education-panel"
      aria-label="Learning studio"
      aria-hidden={!open}
      hidden={!open}
    >
      <header className="education-header">
        <div>
          <p className="education-kicker">Planetarium field guide</p>
          <p className="education-title">Learn & explore</p>
        </div>
        <div className="education-header-actions">
          <button type="button" className="education-ask-button" onClick={onAsk}>
            Ask the Universe
          </button>
          <button type="button" className="education-close" onClick={onClose}>
            Close
          </button>
        </div>
      </header>
      {tab === "profile" ? (
        <NarrationControls
        narration={narration}
        onPlay={onNarrationPlay}
        speakerName={
          planets.find((planet) => planet.id === selectedId)?.name ?? selectedId
        }
        compact
      />
      ) : (
        <details className="education-lesson-narration">
          <summary>Listen to this lesson</summary>
          <NarrationControls
        narration={narration}
        onPlay={onNarrationPlay}
        speakerName={
          planets.find((planet) => planet.id === selectedId)?.name ?? selectedId
        }
        compact
      />
        </details>
      )}
      <nav className="education-tabs" aria-label="Learning topics">
        {educationTabs.map((item) => (
          <button
            type="button"
            key={item.id}
            aria-current={tab === item.id ? "page" : undefined}
            onClick={() => onTabChange(item.id)}
          >
            {item.label}
          </button>
        ))}
      </nav>
      <div className="education-content" key={tab} ref={contentRef}>
        {tab === "profile" && (
          <ProfileView selectedId={selectedId} onSelect={onSelect} onOverview={onOverview} />
        )}
        {tab === "compare" && <CompareView onSelect={onSelect} />}
        {tab === "labs" && <LabsView onSelect={onSelect} />}
        {tab === "missions" && <MissionsView onSelect={onSelect} />}
        {tab === "quiz" && <QuizView onSelect={onSelect} />}
        {tab === "glossary" && <GlossaryView />}
        {tab === "history" && <HistoryView selectedId={selectedId} onSelect={onSelect} />}
      </div>
    </aside>
  );
}
