import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
} from "react";
import { planets, type PlanetId, type PlanetSummary } from "../data/planets";
import {
  EducationPanel,
  type EducationTab,
} from "../education/EducationPanel";
import { HandTrackingControls } from "../handTracking/HandTrackingControls";
import { NarrationControls } from "../speech/NarrationControls";
import { getNarrationText } from "../speech/narrationText";
import {
  groqVoiceOptions,
  parseGroqVoice,
  useNarration,
} from "../speech/useNarration";
import { useVoiceCommands } from "../speech/useVoiceCommands";
import type { VoiceNavigationCommand } from "../speech/voiceCommands";
import {
  parseQualityPreference,
  readQualityPreference,
  saveQualityPreference,
  type QualityTier,
} from "../scene/quality";

const SolarSystemScene = lazy(() =>
  import("../scene/SolarSystemScene").then((module) => ({
    default: module.SolarSystemScene,
  })),
);

const MissionHangar = lazy(() =>
  import("../missions/MissionHangar").then((module) => ({
    default: module.MissionHangar,
  })),
);

const MoonStoryMode = lazy(() =>
  import("../missions/MoonStoryMode").then((module) => ({
    default: module.MoonStoryMode,
  })),
);

const AskTheUniverse = lazy(() =>
  import("../assistant/AskTheUniverse").then((module) => ({
    default: module.AskTheUniverse,
  })),
);

const MOBILE_LAYOUT_QUERY = "(max-width: 600px)";

function matchesMobileLayout() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia(MOBILE_LAYOUT_QUERY).matches
  );
}

function Icon({ name }: { name: "home" | "help" | "zoom" | "zoomOut" | "sound" | "learn" | "close" | "mic" | "hangar" }) {
  const paths = {
    home: <><path d="M3 11.5 12 4l9 7.5" /><path d="M5.5 10.5V20h13v-9.5M9 20v-6h6v6" /></>,
    help: <><circle cx="12" cy="12" r="9" /><path d="M9.8 9a2.3 2.3 0 1 1 3.2 2.1c-.8.4-1 1.1-1 2" /><path d="M12 16.8h.01" /></>,
    zoom: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5M10.5 7.5v6M7.5 10.5h6" /></>,
    zoomOut: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5M7.5 10.5h6" /></>,
    sound: <><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16 9a5 5 0 0 1 0 6M18.5 6.5a8.5 8.5 0 0 1 0 11" /></>,
    learn: <><path d="M3 5.5h6a3 3 0 0 1 3 3v10a3 3 0 0 0-3-3H3z" /><path d="M21 5.5h-6a3 3 0 0 0-3 3v10a3 3 0 0 1 3-3h6z" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    mic: <><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3m-4 0h8" /></>,
    hangar: <><path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10M9 20v-6h6v6" /><path d="M9 10h6" /></>,
  };

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState<PlanetId>("earth");
  const [helpOpen, setHelpOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(matchesMobileLayout);
  const [sheetOpen, setSheetOpen] = useState(() => !matchesMobileLayout());
  const [sceneReady, setSceneReady] = useState(false);
  const [focusedId, setFocusedId] = useState<PlanetId | null>(null);
  const [showOrbitGuides, setShowOrbitGuides] = useState(true);
  const [showBodyLabels, setShowBodyLabels] = useState(true);
  const [educationOpen, setEducationOpen] = useState(false);
  const [educationTab, setEducationTab] = useState<EducationTab>("profile");
  const [hangarOpen, setHangarOpen] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [hangarEntryContext, setHangarEntryContext] = useState<"default" | "moon">("default");
  const [solarSceneMounted, setSolarSceneMounted] = useState(true);
  const [qualityPreference, setQualityPreference] = useState(readQualityPreference);
  const [performanceSample, setPerformanceSample] = useState<{
    fps: number;
    tier: QualityTier;
  } | null>(null);
  const narration = useNarration();
  const {
    status: narrationStatus,
    play: playNarration,
    pause: pauseNarration,
    resume: resumeNarration,
    reset: resetNarration,
  } = narration;
  const [zoomRequest, setZoomRequest] = useState<{
    direction: "in" | "out";
    request: number;
  } | null>(null);
  const zoomRequestSequence = useRef(0);
  const sceneSwapFrame = useRef<number | null>(null);
  const selected = planets.find((planet) => planet.id === selectedId) ?? planets[3];
  const selectedIndex = planets.findIndex((planet) => planet.id === selectedId) + 1;

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_LAYOUT_QUERY);
    const updateLayout = () => {
      setIsMobile(mediaQuery.matches);
      if (mediaQuery.matches) setSheetOpen(false);
    };
    updateLayout();
    mediaQuery.addEventListener("change", updateLayout);
    return () => mediaQuery.removeEventListener("change", updateLayout);
  }, []);

  useEffect(
    () => () => {
      if (sceneSwapFrame.current !== null) {
        window.cancelAnimationFrame(sceneSwapFrame.current);
      }
    },
    [],
  );
  const scheduleSolarScene = useCallback((mounted: boolean) => {
    if (sceneSwapFrame.current !== null) {
      window.cancelAnimationFrame(sceneSwapFrame.current);
    }
    sceneSwapFrame.current = window.requestAnimationFrame(() => {
      setSolarSceneMounted(mounted);
      sceneSwapFrame.current = null;
    });
  }, []);

  const handleSelect = useCallback((id: PlanetId) => {
    if (id !== selectedId) resetNarration();
    setSelectedId(id);
    setFocusedId(id);
    if (!isMobile) setSheetOpen(true);
  }, [isMobile, resetNarration, selectedId]);
  const handleSceneReady = useCallback(() => setSceneReady(true), []);
  const handlePerformanceSample = useCallback(
    (sample: { fps: number; tier: QualityTier }) => {
      setPerformanceSample({
        fps: Math.round(sample.fps),
        tier: sample.tier,
      });
    },
    [],
  );
  const handleQualityPreferenceChange = useCallback(
    (event: ChangeEvent<HTMLSelectElement>) => {
      const preference = parseQualityPreference(event.currentTarget.value);
      if (!preference) return;
      setQualityPreference(preference);
      setPerformanceSample(null);
      saveQualityPreference(preference);
    },
    [],
  );
  const handleZoom = useCallback((direction: "in" | "out") => {
    setZoomRequest({ direction, request: ++zoomRequestSequence.current });
  }, []);
  const openEducation = useCallback((tab: EducationTab) => {
    resetNarration();
    setEducationTab(tab);
    setEducationOpen(true);
  }, [resetNarration]);
  const handleOverview = useCallback(() => {
    setFocusedId(null);
  }, []);
  const handleHangarOpen = useCallback(() => {
    resetNarration();
    setEducationOpen(false);
    setHelpOpen(false);
    setStoryOpen(false);
    setAskOpen(false);
    setHangarEntryContext("default");
    setHangarOpen(true);
    scheduleSolarScene(false);
  }, [resetNarration, scheduleSolarScene]);
  const handleHangarClose = useCallback(() => {
    resetNarration();
    setHangarOpen(false);
    scheduleSolarScene(true);
  }, [resetNarration, scheduleSolarScene]);
  const handleStoryOpen = useCallback(() => {
    resetNarration();
    setEducationOpen(false);
    setHelpOpen(false);
    setHangarOpen(false);
    setAskOpen(false);
    setStoryOpen(true);
    scheduleSolarScene(false);
  }, [resetNarration, scheduleSolarScene]);
  const handleStoryClose = useCallback(() => {
    resetNarration();
    setStoryOpen(false);
    scheduleSolarScene(true);
  }, [resetNarration, scheduleSolarScene]);
  const handleStoryReturnToMoon = useCallback(() => {
    resetNarration();
    setStoryOpen(false);
    setHangarEntryContext("moon");
    setHangarOpen(true);
  }, [resetNarration]);
  const handleAskOpen = useCallback(() => {
    setHelpOpen(false);
    setEducationOpen(false);
    setAskOpen(true);
  }, []);
  const handleAskClose = useCallback(() => setAskOpen(false), []);
  const handleVoiceCommand = useCallback((command: VoiceNavigationCommand) => {
    setEducationOpen(false);
    if (command.type === "overview") {
      handleOverview();
      return;
    }
    handleSelect(command.id);
  }, [handleOverview, handleSelect]);
  const voiceCommands = useVoiceCommands(handleVoiceCommand);
  const handleEducationTabChange = useCallback((tab: EducationTab) => {
    if (tab !== educationTab) resetNarration();
    setEducationTab(tab);
  }, [educationTab, resetNarration]);
  const handleEducationClose = useCallback(() => {
    resetNarration();
    setEducationOpen(false);
  }, [resetNarration]);
  const handleNarrationPlay = useCallback(() => {
    void playNarration(
      getNarrationText(selectedId, educationOpen, educationTab),
      narration.groqVoice,
    );
  }, [educationOpen, educationTab, narration.groqVoice, playNarration, selectedId]);
  const handleMissionNarrationPlay = useCallback(
    (text: string) => {
      void playNarration(text, narration.groqVoice);
    },
    [narration.groqVoice, playNarration],
  );
  const handleNarrationToggle = useCallback(() => {
    if (narrationStatus === "speaking") {
      pauseNarration();
    } else if (narrationStatus === "paused") {
      resumeNarration();
    } else if (narrationStatus === "idle") {
      handleNarrationPlay();
    }
  }, [handleNarrationPlay, narrationStatus, pauseNarration, resumeNarration]);

  const selectPlanet = (planet: PlanetSummary) => {
    handleSelect(planet.id);
  };

  return (
    <main className="app-shell">
      <header className="brand" aria-label="NIZAAM-E-SHAMSI">
        <span className="brand-mark" aria-hidden="true" />
        <div>
          <p className="brand-name">NIZAAM-E-SHAMSI</p>
          <p className="brand-tagline">Explore Beyond Your World.</p>
        </div>
      </header>

      <nav className="experience-nav" aria-label="Space experiences">
        <button type="button" onClick={handleAskOpen} aria-haspopup="dialog">
          <span className="experience-nav-mark" aria-hidden="true">03</span>
          <span>Ask the Universe</span>
        </button>
        <button type="button" onClick={handleStoryOpen} aria-haspopup="dialog">
          <span className="experience-nav-mark" aria-hidden="true">01</span>
          <span>Moon story</span>
        </button>
        <button type="button" onClick={handleHangarOpen} aria-haspopup="dialog">
          <span className="experience-nav-mark" aria-hidden="true">02</span>
          <span>Mission Hangar</span>
        </button>
      </nav>

      <nav className="planet-nav" aria-label="Celestial bodies">
        <span className="nav-index">{selectedIndex} / {planets.length}</span>
        <div className="planet-list">
          {planets.map((planet) => (
            <button
              key={planet.id}
              className={`planet-option ${planet.id === selectedId ? "is-selected" : ""} ${planet.parentBodyId ? "is-satellite" : ""}`}
              type="button"
              aria-label={
                planet.parentBodyId
                  ? `${planet.name}, natural satellite of ${planets.find((item) => item.id === planet.parentBodyId)?.name ?? "its parent body"}`
                  : planet.name
              }
              aria-pressed={planet.id === selectedId}
              onClick={() => selectPlanet(planet)}
            >
              <span className="planet-dot" style={{ "--planet-accent": planet.accent } as CSSProperties} />
              <span>{planet.name}</span>
              {planet.parentBodyId && <span className="planet-parent">of Earth</span>}
            </button>
          ))}
          <button
            key="overview"
            className={`planet-option is-overview ${focusedId === null ? "is-active" : ""}`}
            type="button"
            aria-pressed={focusedId === null}
            onClick={handleOverview}
          >
            <span className="planet-dot" style={{ "--planet-accent": "var(--accent-cyan)" } as unknown as React.CSSProperties} />
            <span>Whole Solar System</span>
          </button>
        </div>
      </nav>

      <section className="viewport" aria-label="Solar System viewport">
        <div className={`viewport-status ${focusedId ? "is-focused" : ""}`}>
          <span>
            {focusedId
              ? planets.find((planet) => planet.id === focusedId)?.name ?? "Selected body"
              : "Solar System"}
          </span>
          <span>Illustrative view — not to scale</span>
        </div>
        <div className="scene-display-controls" role="group" aria-label="Scene display options">
          <button
            type="button"
            onClick={() => setShowOrbitGuides((showing) => !showing)}
            aria-pressed={showOrbitGuides}
          >
            Orbits {showOrbitGuides ? "on" : "off"}
          </button>
          <button
            type="button"
            onClick={() => setShowBodyLabels((showing) => !showing)}
            aria-pressed={showBodyLabels}
          >
            Labels {showBodyLabels ? "on" : "off"}
          </button>
        </div>
        {solarSceneMounted && <HandTrackingControls onZoom={handleZoom} />}
        {solarSceneMounted && (
          <Suspense fallback={<div className="scene-fallback" role="status">Preparing the planetarium…</div>}>
            <SolarSystemScene
              selectedId={selectedId}
              focusedId={focusedId}
              qualityPreference={qualityPreference}
              zoomRequest={zoomRequest}
              showOrbitGuides={showOrbitGuides}
              showBodyLabels={showBodyLabels}
              onSelect={handleSelect}
              onReady={handleSceneReady}
              onPerformanceSample={handlePerformanceSample}
            />
          </Suspense>
        )}
        <p className="engine-state">
          <span className="engine-dot" />
          {sceneReady ? "Drag to orbit · scroll to zoom" : "Loading planetary textures"}
        </p>
      </section>

      <aside className={`planet-panel ${sheetOpen ? "is-open" : ""}`} aria-label={`${selected.name} details`}>
        <button className="sheet-toggle" type="button" onClick={() => setSheetOpen((open) => !open)} aria-expanded={sheetOpen}>
          <span>{selected.name}</span>
          <span className="sheet-line" aria-hidden="true" />
        </button>
        <div className="panel-content">
          <p className="panel-index">{selected.kind}</p>
          <h1>{selected.name}</h1>
          <p className="panel-description">{selected.description}</p>
          <dl className="fact-grid">
            <div>
              <dt>View</dt>
              <dd>Illustrative</dd>
            </div>
            <div>
              <dt>Scale</dt>
              <dd>Compressed</dd>
            </div>
          </dl>
          <button
            className="details-button"
            type="button"
            onClick={() => openEducation("profile")}
          >
            Body profile
            <span aria-hidden="true">Open</span>
          </button>
          <NarrationControls
            narration={narration}
            onPlay={handleNarrationPlay}
            speakerName={selected.name}
          />
        </div>
      </aside>

      <div className="bottom-controls" role="toolbar" aria-label="Scene controls">
        <button type="button" onClick={handleOverview} aria-label="Return to Whole Solar System overview">
          <Icon name="home" />
          <span>Whole Solar System</span>
        </button>
        <div className="zoom-controls" role="group" aria-label="Zoom controls">
          <button type="button" disabled={!sceneReady} onClick={() => handleZoom("in")} aria-label="Zoom in">
            <Icon name="zoom" />
            <span>Zoom in</span>
          </button>
          <button type="button" disabled={!sceneReady} onClick={() => handleZoom("out")} aria-label="Zoom out">
            <Icon name="zoomOut" />
            <span>Zoom out</span>
          </button>
        </div>
        <button
          type="button"
          onClick={handleHangarOpen}
          aria-label="Open Mission Hangar"
          title="Mission Hangar"
        >
          <Icon name="hangar" />
          <span>Hangar</span>
        </button>
        <button
          type="button"
          onClick={voiceCommands.listening ? voiceCommands.stop : voiceCommands.start}
          aria-pressed={voiceCommands.listening}
          aria-label={voiceCommands.listening ? "Stop voice command listening" : "Start voice commands"}
          title={voiceCommands.supported ? "Say: show Mars, go to Jupiter, or overview" : "Voice commands are not supported in this browser"}
        >
          <Icon name="mic" />
          <span>{voiceCommands.listening ? "Stop" : "Voice"}</span>
        </button>
        <button
          type="button"
          onClick={handleNarrationToggle}
          disabled={narration.status === "loading"}
          aria-label={
            narration.status === "speaking"
              ? "Pause narration"
              : narration.status === "paused"
                ? "Resume narration"
                : "Play narration"
          }
        >
          <Icon name="sound" />
          <span>
            {narration.status === "speaking"
              ? "Pause"
              : narration.status === "paused"
                ? "Resume"
                : narration.status === "loading"
                  ? "Preparing"
                  : "Listen"}
          </span>
        </button>
        <button
          type="button"
          onClick={() => openEducation("profile")}
          aria-label="Open learning studio"
        >
          <Icon name="learn" />
          <span>Learn</span>
        </button>
        <button type="button" onClick={() => setHelpOpen(true)} aria-label="Open controls help">
          <Icon name="help" />
          <span>Help</span>
        </button>
      </div>

      {voiceCommands.message && (
        <p className={`voice-command-status ${voiceCommands.listening ? "is-listening" : ""}`} role="status" aria-live="polite">
          {voiceCommands.message}
        </p>
      )}

      <p className="scale-note">Illustrative view — not to scale</p>

      <div
        className="dialog-backdrop"
        role="presentation"
        hidden={!helpOpen}
        onMouseDown={() => setHelpOpen(false)}
      >
          <section className="help-dialog" role="dialog" aria-modal="true" aria-labelledby="help-title" onMouseDown={(event) => event.stopPropagation()}>
            <button className="dialog-close" type="button" onClick={() => setHelpOpen(false)} aria-label="Close help">
              <Icon name="close" />
            </button>
            <p className="panel-index">Field guide</p>
            <h2 id="help-title">Explore the Solar System</h2>
            <p>Choose a named world or select it in the scene. Drag to orbit and scroll or pinch to zoom.</p>
            <ul>
              <li>Navigation is available without voice or camera access.</li>
              <li>Narration starts only after you press Play or Listen.</li>
              <li>Planet sizes and distances are compressed for readability.</li>
              <li>Texture maps are visualisation assets, not scientific measurements.</li>
            </ul>
            <label className="quality-control" htmlFor="quality-level">
              <span>Rendering quality</span>
              <select
                id="quality-level"
                value={qualityPreference}
                onChange={handleQualityPreferenceChange}
                aria-describedby="quality-details quality-status"
              >
                <option value="auto">Automatic</option>
                <option value="high">High</option>
                <option value="balanced">Balanced</option>
                <option value="low">Low</option>
              </select>
            </label>
            <p id="quality-details" className="quality-details">
              Automatic begins in Low and adjusts after active-view frame
              samples. High detail uses 2K maps only for the focused body.
            </p>
            <p id="quality-status" className="quality-status" aria-live="polite">
              {`Active: ${qualityPreference === "auto" ? performanceSample?.tier ?? "Low" : qualityPreference}${qualityPreference === "auto" ? " (automatic)" : ""} · ${
                performanceSample
                  ? `recent canvas sample ${performanceSample.fps} fps`
                  : "waiting for an active-view sample"
              }.`}
            </p>
            <p className="quality-details">
              Automatic promotes from Low at 42 fps, steps down below 28 fps,
              and enables High above 55 fps on capable desktop profiles.
            </p>
            <label className="quality-control" htmlFor="groq-voice">
              <span>Groq narration voice</span>
              <select
                id="groq-voice"
                value={narration.groqVoice}
                onChange={(event) => {
                  const selectedVoice = parseGroqVoice(event.currentTarget.value);
                  if (selectedVoice) narration.setGroqVoice(selectedVoice);
                }}
              >
                {groqVoiceOptions.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.name}
                  </option>
                ))}
              </select>
            </label>
            <p className="quality-details">
              The selected voice is used when Groq is configured; browser speech
              remains the fallback.
            </p>
            <p>When configured, Groq receives narration text; otherwise your browser voice is used.</p>
            <p>Voice navigation is separate from narration. Press Voice, allow microphone access, and say “show Mars”, “go to Jupiter” or “overview”. One command is recognised per activation; press Stop to cancel listening.</p>
            <p>Voice commands currently use English planet names and your browser’s speech-recognition service. This is separate from Groq narration; browser support and speech-data handling vary.</p>
            <p className="credit-line">
              Planetary textures: Solar System Scope, CC BY 4.0.
            </p>
          </section>
      </div>

      <EducationPanel
        open={educationOpen}
        selectedId={selectedId}
        tab={educationTab}
        narration={narration}
        onNarrationPlay={handleNarrationPlay}
        onTabChange={handleEducationTabChange}
        onClose={handleEducationClose}
        onSelect={handleSelect}
        onOverview={handleOverview}
        onAsk={handleAskOpen}
      />
      {hangarOpen && (
        <Suspense
          fallback={
            <div className="hangar-screen-loading" role="status">
              Opening Mission Hangar…
            </div>
          }
        >
          <MissionHangar
            narration={narration}
            onClose={handleHangarClose}
            onNarrationPlay={handleMissionNarrationPlay}
            initialCraftId={hangarEntryContext === "moon" ? "apollo-lunar-module" : "nizaam-explorer"}
            initialDestinationId={hangarEntryContext === "moon" ? "moon-sea-of-tranquility" : "asteroid-bennu"}
          />
        </Suspense>
      )}
      {storyOpen && (
        <Suspense fallback={<div className="hangar-screen-loading" role="status">Opening Moon story…</div>}>
          <MoonStoryMode
            narration={narration}
            onClose={handleStoryClose}
            onReturnToMoonExploration={handleStoryReturnToMoon}
            onNarrationPlay={handleMissionNarrationPlay}
          />
        </Suspense>
      )}
      {askOpen && (
        <Suspense fallback={<div className="ask-loading" role="status">Opening Ask the Universe…</div>}>
          <AskTheUniverse onClose={handleAskClose} />
        </Suspense>
      )}
    </main>
  );
}
