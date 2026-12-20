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
import type { EducationTab } from "../education/EducationPanel";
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

const EducationPanel = lazy(() => import("../education/EducationPanel").then(module => ({ default: module.EducationPanel })));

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

const MOBILE_LAYOUT_QUERY = "(max-width: 900px)";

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
  const [sceneUnavailable, setSceneUnavailable] = useState(false);
  const [focusedId, setFocusedId] = useState<PlanetId | null>(null);
  const [overviewRevision, setOverviewRevision] = useState(0);
  const [showOrbitGuides, setShowOrbitGuides] = useState(true);
  const [showBodyLabels, setShowBodyLabels] = useState(true);
  const [educationOpen, setEducationOpen] = useState(false);
  const [educationTab, setEducationTab] = useState<EducationTab>("profile");
  const [hangarOpen, setHangarOpen] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const [askOpen, setAskOpen] = useState(false);
  const [askDraft, setAskDraft] = useState("");
  const [museumCraft, setMuseumCraft] = useState("saturn-v");
  const [storyOrigin, setStoryOrigin] = useState<"explore" | "museum">("explore");
  const [solarSceneMounted, setSolarSceneMounted] = useState(true);
  const [qualityPreference, setQualityPreference] = useState(readQualityPreference);
  const [performanceSample, setPerformanceSample] = useState<{
    fps: number;
    tier: QualityTier;
  } | null>(null);
  const narration = useNarration();
  const {
    play: playNarration,
    reset: resetNarration,
  } = narration;
  const [zoomRequest, setZoomRequest] = useState<{
    direction: "in" | "out";
    request: number;
  } | null>(null);
  const zoomRequestSequence = useRef(0);
  const sceneSwapFrame = useRef<number | null>(null);
  const selected = planets.find((planet) => planet.id === selectedId) ?? planets[3];
  const selectedChipRef = useRef<HTMLButtonElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const apolloRef = useRef<HTMLButtonElement>(null);
  const helpCloseRef = useRef<HTMLButtonElement>(null);
  const overlayActive = hangarOpen || storyOpen || askOpen || helpOpen;
  useEffect(() => {
    const chip = selectedChipRef.current;
    if (!chip) return;
    const list = chip.parentElement;
    if (!list) return;
    const align = () => {
      if (list.scrollWidth > list.clientWidth) {
        list.scrollLeft += chip.getBoundingClientRect().left - list.getBoundingClientRect().left - (list.clientWidth - chip.clientWidth) * 0.12;
      }
    };
    align();
    const observer = new ResizeObserver(align);
    observer.observe(list);
    return () => observer.disconnect();
  }, [selectedId, focusedId]);
  useEffect(() => {
    if (!helpOpen) return;
    helpCloseRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setHelpOpen(false);
        requestAnimationFrame(() => moreRef.current?.focus());
      } else if (event.key === "Tab") {
        const elements = Array.from(document.querySelectorAll<HTMLElement>(".help-dialog button:not([disabled]),.help-dialog select,.help-dialog a[href]"));
        const first = elements[0], last = elements.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [helpOpen]);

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
      if (!mounted) { setSceneReady(false); setZoomRequest(null); }
      sceneSwapFrame.current = null;
    });
  }, []);

  const handleSelect = useCallback((id: PlanetId) => {
    if (id !== selectedId || focusedId === null) resetNarration();
    setSelectedId(id);
    setFocusedId(id);
    setOverviewRevision(revision => revision + 1);
    if (!isMobile) setSheetOpen(true);
  }, [isMobile, resetNarration, selectedId, focusedId]);
  const handleSceneReady = useCallback(() => { setSceneReady(true); setSceneUnavailable(false); }, []);
  const handleSceneUnavailable = useCallback(() => { setSceneReady(false); setSceneUnavailable(true); }, []);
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
    resetNarration();
    setFocusedId(null);
    setOverviewRevision(revision => revision + 1);
  }, [resetNarration]);
  const handleHangarOpen = useCallback(() => {
    resetNarration();
    setEducationOpen(false);
    setHelpOpen(false);
    setStoryOpen(false);
    setAskOpen(false);
    setMuseumCraft("saturn-v");
    setHangarOpen(true);
    scheduleSolarScene(false);
  }, [resetNarration, scheduleSolarScene]);
  const handleHangarClose = useCallback(() => {
    resetNarration();
    setHangarOpen(false);
    scheduleSolarScene(true);
    requestAnimationFrame(() => moreRef.current?.focus());
  }, [resetNarration, scheduleSolarScene]);
  const handleStoryOpen = useCallback(() => {
    resetNarration();
    setEducationOpen(false);
    setHelpOpen(false);
    setHangarOpen(false);
    setAskOpen(false);
    setStoryOrigin("explore");
    setStoryOpen(true);
    scheduleSolarScene(false);
  }, [resetNarration, scheduleSolarScene]);
  const handleStoryClose = useCallback(() => {
    resetNarration();
    setStoryOpen(false);
    scheduleSolarScene(true);
    requestAnimationFrame(() => (storyOrigin === "museum" ? moreRef.current : apolloRef.current)?.focus());
  }, [resetNarration, scheduleSolarScene, storyOrigin]);
  const handleStoryFromMuseum = useCallback((craftId: string) => {
    resetNarration();
    setMuseumCraft(craftId);
    setHangarOpen(false);
    setStoryOrigin("museum");
    setStoryOpen(true);
  }, [resetNarration]);
  const handleStoryBack = useCallback(() => {
    resetNarration();
    setStoryOpen(false);
    setHangarOpen(true);
  }, [resetNarration]);
  const handleAskOpen = useCallback(() => {
    resetNarration();
    setAskDraft("");
    setHelpOpen(false);
    setEducationOpen(false);
    setAskOpen(true);
  }, [resetNarration]);
  const handleAskClose = useCallback(() => {
    resetNarration();
    setAskOpen(false);
    requestAnimationFrame(() => moreRef.current?.focus());
  }, [resetNarration]);
  const handleVoiceCommand = useCallback((command: VoiceNavigationCommand) => {
    setEducationOpen(false);
    switch (command.type) {
      case "overview": handleOverview(); break;
      case "select": handleSelect(command.id); break;
      case "zoom": if (sceneReady) handleZoom(command.direction); break;
      case "open":
        if (command.experience === "apollo") handleStoryOpen();
        else if (command.experience === "museum") handleHangarOpen();
        else if (command.experience === "labs") openEducation("labs");
        else handleAskOpen();
        break;
      case "ask":
        handleAskOpen();
        setAskDraft(command.question);
        break;
    }
  }, [handleOverview, handleSelect, handleZoom, sceneReady, handleStoryOpen, handleHangarOpen, openEducation, handleAskOpen]);
  const voiceCommands = useVoiceCommands(handleVoiceCommand);
  const { listening: voiceListening, stop: stopVoice } = voiceCommands;
  useEffect(() => {
    if ((overlayActive || educationOpen) && voiceListening) stopVoice();
  }, [overlayActive, educationOpen, voiceListening, stopVoice]);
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

  const selectPlanet = (planet: PlanetSummary) => {
    handleSelect(planet.id);
  };

  return (
    <main className="app-shell">
      <div className="explorer-layout" inert={overlayActive}>
      <header className="brand" aria-label="NIZAAM-E-SHAMSI">
        <span className="brand-mark" aria-hidden="true" />
        <div>
          <p className="brand-name">NIZAAM-E-SHAMSI</p>
          <p className="brand-tagline">Explore Beyond Your World.</p>
        </div>
        <button ref={moreRef} className="explorer-more" type="button" onClick={() => setHelpOpen(true)} aria-haspopup="dialog">More <span aria-hidden="true">⋯</span></button>
      </header>

      <nav className="planet-nav" aria-label="Celestial bodies">
        <span className="planet-nav-label">Explore worlds</span>
        <div className="planet-list">
          {planets.map((planet) => (
            <button
              key={planet.id}
              ref={planet.id === focusedId ? selectedChipRef : undefined}
              className={`planet-option ${planet.id === focusedId ? "is-selected" : ""} ${planet.parentBodyId ? "is-satellite" : ""}`}
              type="button"
              aria-label={
                planet.parentBodyId
                  ? `${planet.name}, natural satellite of ${planets.find((item) => item.id === planet.parentBodyId)?.name ?? "its parent body"}`
                  : planet.name
              }
              aria-pressed={planet.id === focusedId}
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
        {solarSceneMounted && (
          <Suspense fallback={<div className="scene-fallback" role="status">Preparing the planetarium…</div>}>
            <SolarSystemScene
              selectedId={selectedId}
              focusedId={focusedId}
              overviewRevision={overviewRevision}
              qualityPreference={qualityPreference}
              zoomRequest={zoomRequest}
              showOrbitGuides={showOrbitGuides}
              showBodyLabels={showBodyLabels}
              onSelect={handleSelect}
              onReady={handleSceneReady}
              onUnavailable={handleSceneUnavailable}
              onPerformanceSample={handlePerformanceSample}
            />
          </Suspense>
        )}
        <p className="engine-state">
          <span className="engine-dot" />
          {sceneUnavailable ? "2D fallback · select a world" : sceneReady ? (focusedId ? "Drag to orbit · pinch to zoom · Overview to roam" : "Tap a world · drag to orbit · two-finger pan/zoom") : "Loading planetary textures"}
        </p>
      </section>

      <section className="explorer-actions" aria-label="Featured experiences">
        {solarSceneMounted && !overlayActive && <HandTrackingControls onZoom={handleZoom} />}
        <button ref={apolloRef} className="apollo-entry" type="button" onClick={handleStoryOpen} aria-haspopup="dialog">
          <span className="apollo-entry-icon" aria-hidden="true">☾</span>
          <span><strong>Apollo 11</strong><small>Journey to the Moon</small></span>
          <span aria-hidden="true">→</span>
        </button>
      </section>

      <aside className={`planet-panel ${sheetOpen ? "is-open" : ""}`} aria-label={focusedId ? `${selected.name} details` : "Solar System overview"}>
        <button className="sheet-toggle" type="button" onClick={() => setSheetOpen((open) => !open)} aria-expanded={sheetOpen}>
          <span>{focusedId ? selected.name : "Solar System"}</span>
          <span className="sheet-line" aria-hidden="true" />
        </button>
        <div className="panel-content">
          <p className="panel-index">{focusedId ? selected.kind : "Our planetary system"}</p>
          <h1>{focusedId ? selected.name : "Solar System"}</h1>
          <p className="panel-description">{focusedId ? selected.description : "Explore the Sun, eight planets and Earth's Moon. Tap a world to inspect it, or zoom and pan to travel through the orbital map."}</p>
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
            onClick={() => openEducation(focusedId ? "profile" : "labs")}
          >
            {focusedId ? "Body profile" : "Explore science labs"}
            <span aria-hidden="true">Open</span>
          </button>
          {focusedId && <NarrationControls
            narration={narration}
            onPlay={handleNarrationPlay}
            speakerName={selected.name}
          />}
        </div>
      </aside>

      <div className="bottom-controls" role="toolbar" aria-label="Scene controls">
        <button className="mobile-overview" type="button" onClick={handleOverview} aria-label="Whole Solar System" aria-pressed={focusedId === null}><Icon name="home" /><span>Overview</span></button>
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
          onClick={voiceCommands.listening ? voiceCommands.stop : voiceCommands.start}
          aria-pressed={voiceCommands.listening}
          aria-label={voiceCommands.listening ? "Stop voice command listening" : "Start voice commands"}
          title={voiceCommands.supported ? "Say: show Mars, start Apollo 11, zoom in, open labs, or ask a question" : "Voice commands are not supported in this browser"}
        >
          <Icon name="mic" />
          <span>{voiceCommands.listening ? "Stop" : "Voice"}</span>
        </button>
        <button
          type="button"
          onClick={() => openEducation(focusedId ? "profile" : "labs")}
          aria-label="Open learning studio"
        >
          <Icon name="learn" />
          <span>Learn</span>
        </button>
      </div>

      {voiceCommands.message && (
        <p className={`voice-command-status ${voiceCommands.listening ? "is-listening" : ""}`} role="status" aria-live="polite">
          {voiceCommands.message}
        </p>
      )}

      </div>

      <div
        className="dialog-backdrop"
        role="presentation"
        hidden={!helpOpen}
        onMouseDown={() => { setHelpOpen(false); requestAnimationFrame(() => moreRef.current?.focus()); }}
      >
          <section className="help-dialog" role="dialog" aria-modal="true" aria-labelledby="help-title" onMouseDown={(event) => event.stopPropagation()}>
            <button ref={helpCloseRef} className="dialog-close" type="button" onClick={() => { setHelpOpen(false); requestAnimationFrame(() => moreRef.current?.focus()); }} aria-label="Close more tools">
              <Icon name="close" />
            </button>
            <p className="panel-index">Field guide</p>
            <h2 id="help-title">More tools</h2>
            <div className="more-tools">
              <button type="button" onClick={handleAskOpen}>Ask the Universe</button>
              <button type="button" onClick={handleHangarOpen}>Spacecraft museum</button>
              <button type="button" onClick={() => { setHelpOpen(false); openEducation("labs"); }}>Space laboratory</button>
              <button type="button" onClick={() => setShowOrbitGuides(value => !value)} aria-pressed={showOrbitGuides}>Orbit guides {showOrbitGuides ? "on" : "off"}</button>
              <button type="button" onClick={() => setShowBodyLabels(value => !value)} aria-pressed={showBodyLabels}>Labels {showBodyLabels ? "on" : "off"}</button>
            </div>
            <h3>Controls & settings</h3>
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
            <p>Voice navigation is separate from narration. Press Voice, allow microphone access, and say “show Mars”, “start Apollo 11”, “zoom in”, “open labs” or “ask why Saturn has rings”. Spoken questions open a draft for you to review and send. One command is recognised per activation; press Stop to cancel listening.</p>
            <p>Voice commands currently use English planet names and your browser’s speech-recognition service. This is separate from Groq narration; browser support and speech-data handling vary.</p>
            <p className="credit-line">
              Planetary textures: Solar System Scope, CC BY 4.0.
            </p>
          </section>
      </div>

      {educationOpen && <Suspense fallback={<div className="hangar-screen-loading" role="status">Opening Learning Studio…</div>}><EducationPanel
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
      /></Suspense>}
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
            initialCraftId={museumCraft}
            onApollo={handleStoryFromMuseum}
          />
        </Suspense>
      )}
      {storyOpen && (
        <Suspense fallback={<div className="hangar-screen-loading" role="status">Opening Moon story…</div>}>
          <MoonStoryMode
            narration={narration}
            onClose={handleStoryClose}
            onBack={storyOrigin === "museum" ? handleStoryBack : undefined}
            onNarrationPlay={handleMissionNarrationPlay}
          />
        </Suspense>
      )}
      {askOpen && (
        <Suspense fallback={<div className="ask-loading" role="status">Opening Ask the Universe…</div>}>
          <AskTheUniverse onClose={handleAskClose} selectedId={focusedId} initialQuestion={askDraft} narration={narration} onNarrationPlay={handleMissionNarrationPlay} />
        </Suspense>
      )}
    </main>
  );
}
