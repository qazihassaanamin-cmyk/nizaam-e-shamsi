import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls, Stars, useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import type { NarrationController } from "../speech/useNarration";
import { NarrationControls } from "../speech/NarrationControls";
import {
  MISSION_ACCESS_DATE,
  missionCraft,
  missionDestinations,
  missionFilters,
  type MissionCraft,
  type MissionDestination,
  type MissionFilter,
} from "./missionData";

type JourneyMode = "simulator" | "mission";

interface MissionHangarProps {
  narration: NarrationController;
  onClose: () => void;
  onNarrationPlay: (text: string) => void;
}

function SchematicWorldMarker() {
  return (
    <mesh position={[3.2, 0, 0]}>
      <sphereGeometry args={[0.82, 32, 24]} />
      <meshStandardMaterial color="#526373" roughness={0.92} />
    </mesh>
  );
}

interface MissionAssetBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
  assetName: string;
  onError?: () => void;
}

interface MissionAssetBoundaryState {
  hasError: boolean;
}

class MissionAssetBoundary extends Component<
  MissionAssetBoundaryProps,
  MissionAssetBoundaryState
> {
  state: MissionAssetBoundaryState = { hasError: false };

  static getDerivedStateFromError(): MissionAssetBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`Could not load the ${this.props.assetName} model.`, error, info);
    this.props.onError?.();
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

const simulatorStages = [
  {
    label: "Launch / undock",
    caption: "A fictional departure sequence begins. This is not a real launch or mission event.",
  },
  {
    label: "Travel corridor",
    caption: "The Explorer follows a compressed, illustrative route. It does not represent orbital mechanics or telemetry.",
  },
  {
    label: "Arrival",
    caption: "The simulator reaches the selected destination. Distances and travel time are not to scale.",
  },
  {
    label: "Local exploration",
    caption: "Look around the destination view. Observation targets are shown as fields of view, not landing sites.",
  },
  {
    label: "Return",
    caption: "The fictional Explorer begins its return to the hangar.",
  },
  {
    label: "Journey complete",
    caption: "The simplified simulator journey is complete. Select another destination or return to the hangar.",
  },
] as const;

const missionStages = [
  {
    label: "Mission context",
    caption: "Inspect this real vehicle and its documented role. This view does not reconstruct a specific flight path.",
  },
  {
    label: "Vehicle role",
    caption: "This screen summarizes a sourced vehicle–mission relationship; it does not simulate a historical flight.",
  },
  {
    label: "Explore source",
    caption: "Open the linked agency source for the full mission history and scientific context.",
  },
] as const;

const filterCraft = (
  craft: MissionCraft,
  filter: MissionFilter | "all",
) => filter === "all" || craft.filters.includes(filter);

function ModelLoading() {
  return (
    <Html center>
      <span className="hangar-scene-message" role="status">
        Loading selected local model…
      </span>
    </Html>
  );
}

function ModelUnavailable({ assetName }: { assetName: string }) {
  return (
    <Html center>
      <span className="hangar-scene-message is-error" role="status">
        {assetName} model unavailable
      </span>
    </Html>
  );
}

export function DownloadedCraft({
  assetPath,
  name,
  journeyMode,
  step,
  paused,
}: {
  assetPath: string;
  name: string;
  journeyMode: JourneyMode | null;
  step: number;
  paused: boolean;
}) {
  const { scene } = useGLTF(assetPath);
  const group = useRef<THREE.Group>(null);
  const normalizedScene = useMemo(() => {
    const clone = scene.clone(true);
    const bounds = new THREE.Box3().setFromObject(clone);
    const size = bounds.getSize(new THREE.Vector3());
    const largestDimension = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(largestDimension) || largestDimension <= 0) {
      throw new Error(`The ${name} model has no measurable geometry.`);
    }

    clone.scale.setScalar(3.2 / largestDimension);
    const normalizedBounds = new THREE.Box3().setFromObject(clone);
    clone.position.sub(normalizedBounds.getCenter(new THREE.Vector3()));
    return clone;
  }, [name, scene]);

  useFrame((_, delta) => {
    if (!group.current) return;
    if (!journeyMode) group.current.rotation.y += delta * 0.12;
    if (journeyMode === "simulator" && !paused && step > 0 && step < 5) {
      const progress = Math.min(step / 4, 1);
      group.current.position.x = THREE.MathUtils.lerp(-2.2, 1.9, progress);
    } else {
      group.current.position.x = 0;
    }
  });

  return (
    <group ref={group} scale={0.9} rotation={[0.08, -0.18, 0]}>
      <primitive object={normalizedScene} />
    </group>
  );
}

function ConceptExplorer({
  journeyMode,
  step,
  paused,
}: {
  journeyMode: JourneyMode | null;
  step: number;
  paused: boolean;
}) {
  const group = useRef<THREE.Group>(null);

  const progressRef = useRef(.5);
  useFrame((state, delta) => {
    const vessel = group.current;
    if (!vessel) return;
    if (paused) return;
    const flying = journeyMode === "simulator" && step < 5;
    const smooth = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 1 - Math.exp(-delta * 1.6);
    const progress = flying ? [0, .48, .76, .88, 0][step] : .5;
    const t = THREE.MathUtils.lerp(progressRef.current, progress, smooth);
    progressRef.current = t;
    if (flying) {
      route.getPoint(t, vessel.position);
      vessel.rotation.y = step === 4 ? -1.3 : 1.3;
    } else {
      vessel.position.set(0, 0, 0);
      if (smooth !== 1) vessel.rotation.y += delta * 0.16;
    }
    vessel.scale.setScalar(THREE.MathUtils.lerp(vessel.scale.x, flying ? .34 : .9, smooth));
    if (journeyMode) {
      const camera = state.camera;
      const aspect = state.size.width / state.size.height;
      const arrive = step === 3;
      camera.position.lerp(new THREE.Vector3(arrive ? 2.7 : 0, 1.2,
        arrive ? 5 : Math.max(7.5, 11.7 / aspect)), smooth);
      camera.lookAt(camera.position.x, 0, 0);
    }
  });

  return (
    <group ref={group} scale={0.9}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.3, 1.75, 12]} />
        <meshStandardMaterial color="#c6d3db" metalness={0.72} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0, 0.99]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <coneGeometry args={[0.23, 0.58, 12]} />
        <meshStandardMaterial color="#e2bb79" metalness={0.4} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0, -0.97]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.31, 0.42, 12]} />
        <meshStandardMaterial
          color="#668491"
          emissive={journeyMode === "simulator" && step === 0 ? "#d97843" : "#000000"}
          emissiveIntensity={0.55}
          roughness={0.48}
        />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * .94, 0, -0.12]}>
          <mesh castShadow>
            <boxGeometry args={[1.45, 0.055, 0.62]} />
            <meshStandardMaterial color="#385b74" metalness={0.58} roughness={0.44} />
          </mesh>
          {[-0.42, -0.14, 0.14, 0.42].map((line) => (
            <mesh key={line} position={[line, 0.031, 0]}>
              <boxGeometry args={[0.018, 0.01, 0.58]} />
              <meshStandardMaterial color="#84bdcc" emissive="#183e50" />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 0.34, -0.18]}>
        <boxGeometry args={[0.04, 0.7, 0.04]} />
        <meshStandardMaterial color="#a8b8bf" metalness={0.72} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.71, -0.18]}>
        <sphereGeometry args={[0.09, 12, 10]} />
        <meshStandardMaterial color="#92d7df" emissive="#1c5964" roughness={0.3} />
      </mesh>
    </group>
  );
}

const destinationTexture: Partial<Record<string, string>> = {
  "earth-orbit": "/assets/textures/1k_earth_daymap.jpg",
  "moon-sea-of-tranquility": "/assets/textures/1k_moon.jpg",
  "moon-far-side": "/assets/textures/1k_moon.jpg",
  mercury: "/assets/textures/1k_mercury.jpg",
  venus: "/assets/textures/1k_venus_atmosphere.jpg",
  "mars-jezero": "/assets/textures/1k_mars.jpg",
  jupiter: "/assets/textures/1k_jupiter.jpg",
  saturn: "/assets/textures/1k_saturn.jpg",
  uranus: "/assets/textures/1k_uranus.jpg",
  neptune: "/assets/textures/1k_neptune.jpg",
  "solar-corona": "/assets/textures/1k_sun.jpg",
};

function TexturedDestination({
  texturePath,
}: {
  texturePath: string;
}) {
  const texture = useTexture(texturePath);
  texture.colorSpace = THREE.SRGBColorSpace;

  return (
    <mesh position={[3.2, 0, 0]}>
      <sphereGeometry args={[0.82, 48, 36]} />
      <meshStandardMaterial map={texture} roughness={0.92} />
    </mesh>
  );
}

function SmallBodyMarker() {
  return (
    <mesh position={[3.2, 0, 0]} rotation={[0.2, 0.1, 0.25]}>
      <dodecahedronGeometry args={[0.75, 1]} />
      <meshStandardMaterial color="#756650" roughness={1} flatShading />
    </mesh>
  );
}

function ObservationMarker() {
  return (
    <group position={[3.2, 0, 0]}>
      <mesh>
        <sphereGeometry args={[0.12, 20, 16]} />
        <meshBasicMaterial color="#f0c983" />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.7, 0.72, 64]} />
        <meshBasicMaterial color="#9ab4c6" transparent opacity={0.48} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <ringGeometry args={[1.08, 1.095, 64]} />
        <meshBasicMaterial color="#71869a" transparent opacity={0.28} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

const route = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.2, -0.2, 0),
      new THREE.Vector3(-1.6, 0.9, -0.2),
      new THREE.Vector3(0, -0.45, -0.4),
      new THREE.Vector3(1.7, 0.8, -0.2),
      new THREE.Vector3(3.2, 0, 0),
      ]);

function RouteGuide({ visible }: { visible: boolean }) {
  const geometry = useMemo(() => {
      const points = route.getPoints(96);
      const segments: THREE.Vector3[] = [];
      for (let index = 0; index < points.length - 1; index += 1) {
        segments.push(points[index], points[index + 1]);
      }
      return new THREE.BufferGeometry().setFromPoints(segments);
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  if (!visible) return null;
  return (
      <lineSegments geometry={geometry} raycast={() => null}>
        <lineBasicMaterial color="#81bcc8" transparent opacity={0.42} />
      </lineSegments>
  );
}

function HangarScene({
  craft,
  destination,
  journeyMode,
  step,
  paused,
  onModelError,
}: {
  craft: MissionCraft;
  destination: MissionDestination;
  journeyMode: JourneyMode | null;
  step: number;
  paused: boolean;
  onModelError: () => void;
}) {
  const showDestination = journeyMode !== null && step >= 1;
  const targetIsObservation =
    destination.view === "observation" || destination.view === "concept";
  const texturePath = destinationTexture[destination.id];

  return (
    <>
      <color attach="background" args={["#050811"]} />
      <fog attach="fog" args={["#050811", 9, 22]} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[-3, 5, 6]} intensity={2.2} />
      <pointLight position={[2, -2, 2]} color="#7edce8" intensity={0.6} />
      <Stars radius={36} depth={22} count={850} factor={1.6} saturation={0} fade speed={0.12} />
      <mesh position={[0, -2.35, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.8, 80]} />
        <meshBasicMaterial color="#0b1623" transparent opacity={0.84} />
      </mesh>
      <gridHelper args={[9, 18, "#354858", "#182632"]} position={[0, -2.32, 0]} />
      <RouteGuide visible={journeyMode === "simulator" && step >= 1} />
      {journeyMode === "simulator" && step >= 1 && (
        <>
          <mesh position={[-3.2, 0, 0]}>
            <sphereGeometry args={[0.035, 12, 10]} />
            <meshBasicMaterial color="#7edce8" />
          </mesh>
          {showDestination &&
            (destination.view === "small-body" ? (
              <SmallBodyMarker />
            ) : targetIsObservation ? (
              <ObservationMarker />
            ) : texturePath ? (
              <MissionAssetBoundary key={texturePath} assetName={destination.name} onError={onModelError} fallback={<SchematicWorldMarker />}>
                <Suspense fallback={<SchematicWorldMarker />}>
                  <TexturedDestination texturePath={texturePath} />
                </Suspense>
              </MissionAssetBoundary>
            ) : (
              <SchematicWorldMarker />
            ))}
        </>
      )}
      <MissionAssetBoundary
        key={craft.id}
        assetName={craft.shortName}
        onError={onModelError}
        fallback={<ModelUnavailable assetName={craft.shortName} />}
      >
        <Suspense fallback={<ModelLoading />}>
          {craft.assetPath ? (
            <DownloadedCraft
              assetPath={craft.assetPath}
              name={craft.name}
              journeyMode={journeyMode}
              step={step}
              paused={paused}
            />
          ) : (
            <ConceptExplorer
              journeyMode={journeyMode}
              step={step}
              paused={paused}
            />
          )}
        </Suspense>
      </MissionAssetBoundary>
      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom={!journeyMode}
        enableRotate={!journeyMode}
        minDistance={4.5}
        maxDistance={24}
        enabled={!journeyMode}
        target={[0, 0, 0]}
        rotateSpeed={0.55}
      />
      {journeyMode === "mission" && step >= 0 && (
        <Html position={[3.2, -1.5, 0]} center>
          <span className="hangar-destination-label">
            {craft.filters.includes("observatory")
              ? `Observation · ${destination.name}`
              : `Mission context · ${destination.name}`}
          </span>
        </Html>
      )}
    </>
  );
}

function MissionSceneFallback() {
  return (
    <div className="hangar-webgl-fallback" role="status">
      3D viewing is unavailable in this browser. Mission details and sources remain available.
    </div>
  );
}

export function MissionHangar({
  narration,
  onClose,
  onNarrationPlay,
}: MissionHangarProps) {
  const closeButton = useRef<HTMLButtonElement>(null);
  const [selectedCraftId, setSelectedCraftId] = useState("nizaam-explorer");
  const [filter, setFilter] = useState<MissionFilter | "all">("all");
  const [destinationId, setDestinationId] = useState("asteroid-bennu");
  const [journeyMode, setJourneyMode] = useState<JourneyMode | null>(null);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [modelError, setModelError] = useState(false);
  const selectedCraft =
    missionCraft.find((craft) => craft.id === selectedCraftId) ?? missionCraft[0];
  const compatibleDestinations = missionDestinations.filter((destination) =>
    selectedCraft.destinations.includes(destination.id),
  );
  const selectedDestination =
    compatibleDestinations.find((destination) => destination.id === destinationId) ??
    compatibleDestinations[0] ??
    missionDestinations[0];
  const stages =
    !selectedCraft.real ? simulatorStages : missionStages;
  const currentStage = journeyMode ? stages[Math.min(step, stages.length - 1)] : null;
  const filteredCraft = missionCraft.filter((craft) => filterCraft(craft, filter));

  useEffect(() => {
    closeButton.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  useEffect(() => {
    if (!journeyMode || journeyMode !== "simulator" || paused || step >= simulatorStages.length - 1) {
      return;
    }
    const timer = window.setTimeout(
      () => setStep((current) => Math.min(current + 1, simulatorStages.length - 1)),
      4200,
    );
    return () => window.clearTimeout(timer);
  }, [journeyMode, paused, step]);

  useEffect(() => {
    setJourneyMode(null);
    setStep(0);
    setPaused(false);
    setModelError(false);
    const defaultDestination =
      selectedCraftId === "nizaam-explorer"
        ? "asteroid-bennu"
        : missionCraft.find((craft) => craft.id === selectedCraftId)?.destinations[0];
    if (defaultDestination) setDestinationId(defaultDestination);
  }, [selectedCraftId]);

  const startJourney = (mode: JourneyMode) => {
    setStep(0);
    setPaused(false);
    setModelError(false);
    setJourneyMode(mode);
  };

  const returnToHangar = () => {
    setJourneyMode(null);
    setStep(0);
    setPaused(false);
  };

  const advanceStory = () => {
    setStep((current) => Math.min(current + 1, missionStages.length - 1));
  };

  const handleModelError = () => setModelError(true);

  const narrationText = useMemo(() => {
    if (!currentStage) return selectedCraft.narration;
    return `${selectedCraft.narration} ${currentStage.caption} ${selectedDestination.caveat}`;
  }, [currentStage, selectedCraft, selectedDestination]);

  return (
    <section
      className="mission-hangar"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hangar-title"
    >
      <header className="hangar-header">
        <div>
          <p className="hangar-kicker">Mission Hangar</p>
          <h1 id="hangar-title">Vehicles, missions & destinations</h1>
        </div>
        <button
          ref={closeButton}
          className="hangar-close"
          type="button"
          onClick={onClose}
          aria-label="Return to Solar System"
        >
          <span aria-hidden="true">×</span>
          <span>Return to Solar System</span>
        </button>
      </header>

      <div className="hangar-filters" role="group" aria-label="Filter vehicles by class">
        {missionFilters.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={filter === item.id}
            onClick={() => {
              setFilter(item.id);
              const first = missionCraft.find(craft => filterCraft(craft, item.id));
              if (first && !filterCraft(selectedCraft, item.id)) setSelectedCraftId(first.id);
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="hangar-layout">
        <nav className="hangar-catalog" aria-label="Spacecraft and observatories">
          <p className="hangar-section-label">Vehicle index</p>
          <div className="hangar-craft-list">
            {filteredCraft.map((craft) => (
              <button
                key={craft.id}
                type="button"
                className={craft.id === selectedCraftId ? "is-selected" : ""}
                aria-current={craft.id === selectedCraftId ? "true" : undefined}
                onClick={() => setSelectedCraftId(craft.id)}
              >
                <span>{craft.name}</span>
                <small>{craft.real ? craft.classification : "Fictional concept"}</small>
              </button>
            ))}
          </div>
          <p className="hangar-catalog-note">
            NASA models are loaded only when selected. The NIZAAM Explorer is a fictional simulator.
          </p>
        </nav>

        <section className="hangar-view" aria-label={`${selectedCraft.name} 3D inspection`}>
          <div className="hangar-view-heading">
            <span>{journeyMode === "mission" ? "Verified mission context" : journeyMode ? currentStage?.label : "Inspect vehicle"}</span>
            <span>Illustrative scale</span>
          </div>
          <div className="hangar-canvas">
            <Canvas
              camera={{ position: [0, 1.2, 7.5], fov: 40 }}
              dpr={[1, 1.4]}
              fallback={<MissionSceneFallback />}
              gl={{ antialias: true, alpha: false, powerPreference: "low-power" }}
              onCreated={({ gl }) => {
                gl.outputColorSpace = THREE.SRGBColorSpace;
                gl.toneMapping = THREE.ACESFilmicToneMapping;
                gl.toneMappingExposure = 1;
              }}
            >
              <HangarScene
                craft={selectedCraft}
                destination={selectedDestination}
                journeyMode={journeyMode}
                step={step}
                paused={paused}
                onModelError={handleModelError}
              />
            </Canvas>
            <p className="hangar-scene-disclaimer">
              Not to scale · Route and movement are illustrative, not telemetry
            </p>
            {journeyMode && currentStage && (
              <div className="hangar-stage-caption" role="status" aria-live="polite">
                <span>{currentStage.label}</span>
                <p>{currentStage.caption}</p>
              </div>
            )}
            {modelError && (
              <p className="hangar-model-warning" role="status">
                The model failed to load; other vehicle details remain available.
              </p>
            )}
          </div>
          <div className="hangar-timeline" aria-label="Mission journey progress">
            {(!selectedCraft.real ? simulatorStages : missionStages)
              .map((stage, index) => (
                <span
                  key={stage.label}
                  className={journeyMode && index <= step ? "is-complete" : ""}
                  aria-current={journeyMode && index === step ? "step" : undefined}
                >
                  {stage.label}
                </span>
              ))}
          </div>
        </section>

        <aside className="hangar-details" aria-label={`${selectedCraft.name} mission information`}>
          <p className={`hangar-status ${selectedCraft.real ? "" : "is-concept"}`}>
            {selectedCraft.real ? "Historical / operational vehicle" : "Fictional simulator concept"}
          </p>
          <h2>{selectedCraft.name}</h2>
          <p className="hangar-classification">{selectedCraft.classification}</p>
          <dl className="hangar-facts">
            <div>
              <dt>Operator</dt>
              <dd>{selectedCraft.operator}</dd>
            </div>
            <div>
              <dt>Era</dt>
              <dd>{selectedCraft.era}</dd>
            </div>
            <div>
              <dt>Mission role</dt>
              <dd>{selectedCraft.role}</dd>
            </div>
          </dl>
          <p className="hangar-context">{selectedCraft.context}</p>
          {!selectedCraft.real && (
            <p className="hangar-caveat">
              Future mission proposals remain separate from launched and operating mission records.
            </p>
          )}

          <label className="hangar-destination-control">
            <span>
              {selectedCraft.filters.includes("observatory")
                ? "Observation target"
                : selectedCraft.id === "saturn-v"
                  ? "Apollo launch history"
                  : "Compatible destination"}
            </span>
            <select
              aria-label={
                selectedCraft.filters.includes("observatory")
                  ? "Verified observation target"
                  : selectedCraft.id === "saturn-v"
                    ? "Apollo launch history"
                    : selectedCraft.real
                      ? "Verified historical destination"
                      : "Simulator destination"
              }
              value={selectedDestination.id}
              onChange={(event) => {
                setDestinationId(event.currentTarget.value);
                returnToHangar();
              }}
            >
              {compatibleDestinations.map((destination) => (
                <option key={destination.id} value={destination.id}>
                  {destination.name}
                </option>
              ))}
            </select>
          </label>
          <p className="hangar-caveat">{selectedDestination.caveat}</p>
          <p className="hangar-credit">
            <a href={selectedDestination.sourceUrl} target="_blank" rel="noreferrer">
              Destination source
            </a>
            <span>Checked {MISSION_ACCESS_DATE}</span>
          </p>

          {journeyMode === "simulator" && (
            <div className="hangar-actions" role="group" aria-label="Simulator controls">
              <button
                className="hangar-primary-action"
                type="button"
                onClick={() => setPaused((value) => !value)}
                disabled={step >= simulatorStages.length - 1}
              >
                {paused ? "Resume journey" : "Pause journey"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaused(false);
                  setStep((current) => Math.min(current + 2, simulatorStages.length - 1));
                }}
                disabled={step >= simulatorStages.length - 1}
              >
                Skip ahead
              </button>
              <button type="button" onClick={returnToHangar}>
                Return to hangar
              </button>
            </div>
          )}

          {journeyMode === "mission" && (
            <div className="hangar-actions" role="group" aria-label="Mission story controls">
              <button
                className="hangar-primary-action"
                type="button"
                onClick={advanceStory}
                disabled={step >= missionStages.length - 1}
              >
                {step >= missionStages.length - 1 ? "Mission explored" : "Continue mission story"}
              </button>
              <button type="button" onClick={returnToHangar}>
                Return to hangar
              </button>
            </div>
          )}

          {!journeyMode && (
            <div className="hangar-actions">
              {selectedCraft.real ? (
                <button
                  className="hangar-primary-action"
                  type="button"
                  onClick={() => startJourney("mission")}
                >
                  {selectedCraft.filters.includes("observatory")
                    ? "Open observation context"
                    : "Explore mission"}
                </button>
              ) : (
                <button
                  className="hangar-primary-action"
                  type="button"
                  onClick={() => {
                    startJourney("simulator");
                    document.querySelector(".hangar-view")?.scrollIntoView({ block: "center" });
                  }}
                >
                  Launch simulator
                </button>
              )}
            </div>
          )}

          <NarrationControls
            narration={narration}
            onPlay={() => onNarrationPlay(narrationText)}
            speakerName={selectedCraft.shortName}
          />

          {selectedCraft.real && (
            <p className="hangar-credit">
              Model credit: {selectedCraft.assetCredit}.{" "}
              <a href={selectedCraft.sourceUrl} target="_blank" rel="noreferrer">
                {selectedCraft.sourceLabel}
              </a>
              {selectedCraft.missionUrl && (
                <a href={selectedCraft.missionUrl} target="_blank" rel="noreferrer">
                  Mission history source
                </a>
              )}
              <span>Checked {MISSION_ACCESS_DATE}</span>
            </p>
          )}
          {!selectedCraft.real && (
            <p className="hangar-credit">
              {selectedCraft.assetCredit} No NASA insignia or endorsement is used.
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}
