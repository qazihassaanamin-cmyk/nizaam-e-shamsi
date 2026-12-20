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
import { Html, OrbitControls, Stars, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { NarrationController } from "../speech/useNarration";
import { NarrationControls } from "../speech/NarrationControls";
import {
  MISSION_ACCESS_DATE,
  missionCraft,
  missionDestinations,
  missionFilters,
  type MissionCraft,
  type MissionFilter,
} from "./missionData";

interface MissionHangarProps {
  narration: NarrationController;
  onClose: () => void;
  onNarrationPlay: (text: string) => void;
  initialCraftId?: string;
  onApollo: (craftId: string) => void;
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
    console.error(`Could not load ${this.props.assetName}.`, error, info);
    this.props.onError?.();
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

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

function DownloadedCraft({ assetPath, name }: { assetPath: string; name: string }) {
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
    if (group.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) group.current.rotation.y += delta * 0.12;
  });

  return (
    <group ref={group} scale={0.9} rotation={[0.08, -0.18, 0]}>
      <primitive object={normalizedScene} />
    </group>
  );
}

function HangarScene({ craft, onModelError }: { craft: MissionCraft; onModelError: () => void }) {
  return (
    <>
      <color attach="background" args={["#050811"]} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[-3, 5, 6]} intensity={2.2} />
      <pointLight position={[2, -2, 2]} color="#7edce8" intensity={0.6} />
      <Stars radius={36} depth={22} count={500} factor={1.4} saturation={0} fade speed={0} />
      <gridHelper args={[9, 18, "#354858", "#182632"]} position={[0, -2.32, 0]} />
      <MissionAssetBoundary key={craft.id} assetName={craft.shortName} onError={onModelError} fallback={<ModelUnavailable assetName={craft.shortName} />}>
        <Suspense fallback={<ModelLoading />}>
          {craft.assetPath ? <DownloadedCraft assetPath={craft.assetPath} name={craft.name} /> : <ModelUnavailable assetName={craft.shortName} />}
        </Suspense>
      </MissionAssetBoundary>
      <OrbitControls makeDefault enablePan={false} minDistance={4.5} maxDistance={12} target={[0, 0, 0]} rotateSpeed={0.55} />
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
  initialCraftId = "saturn-v",
  onApollo,
}: MissionHangarProps) {
  const closeButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLElement>(null);
  const [selectedCraftId, setSelectedCraftId] = useState(initialCraftId);
  const [filter, setFilter] = useState<MissionFilter | "all">("all");
  const [destinationId, setDestinationId] = useState("");
  const [modelError, setModelError] = useState(false);
  const selectedCraft = missionCraft.find(craft => craft.id === selectedCraftId) ?? missionCraft[0];
  const compatibleDestinations = missionDestinations.filter(destination => selectedCraft.destinations.includes(destination.id));
  const selectedDestination = compatibleDestinations.find(destination => destination.id === destinationId) ?? compatibleDestinations[0];
  const filteredCraft = missionCraft.filter(craft => filterCraft(craft, filter));
  useEffect(() => {
    closeButton.current?.focus();
    const keys = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const controls = Array.from(dialog.current?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),select,input,summary') ?? []).filter(el => el.getClientRects().length);
      const first = controls[0], last = controls.at(-1);
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [onClose]);

  const selectCraft = (id: string) => {
    narration.reset();
    setSelectedCraftId(id);
    setDestinationId("");
    setModelError(false);
  };
  const handleModelError = () => setModelError(true);

  return (
    <section
      ref={dialog}
      className="mission-hangar"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hangar-title"
    >
      <header className="hangar-header">
        <div>
          <p className="hangar-kicker">Spacecraft museum</p>
          <h1 id="hangar-title">Historic spacecraft & observatories</h1>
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
            onClick={() => setFilter(item.id)}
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
                onClick={() => selectCraft(craft.id)}
              >
                <span>{craft.name}</span>
                <small>{craft.classification}</small>
              </button>
            ))}
          </div>
          <p className="hangar-catalog-note">
            NASA models load only when selected. Inspect a vehicle or read its documented mission context.
          </p>
        </nav>

        <section className="hangar-view" aria-label={`${selectedCraft.name} 3D inspection`}>
          <div className="hangar-view-heading">
            <span>Inspect vehicle</span>
            <span>Illustrative scale</span>
          </div>
          <div className="hangar-canvas">
            <MissionAssetBoundary assetName="Museum renderer" fallback={<MissionSceneFallback />}>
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
                onModelError={handleModelError}
              />
            </Canvas>
            </MissionAssetBoundary>
            <p className="hangar-scene-disclaimer">
              Illustrative scale · rotating museum display
            </p>
            {modelError && (
              <p className="hangar-model-warning" role="status">
                The model failed to load; other vehicle details remain available.
              </p>
            )}
          </div>
        </section>

        <aside className="hangar-details" aria-label={`${selectedCraft.name} mission information`}>
          <p className="hangar-status">Historical / operational vehicle</p>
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
                    : "Verified historical destination"
              }
              value={selectedDestination.id}
              onChange={(event) => {
                setDestinationId(event.currentTarget.value);
                narration.reset();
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

          {(selectedCraft.id === "saturn-v" || selectedCraft.id === "apollo-lunar-module") && (
            <div className="hangar-actions"><button className="hangar-primary-action" type="button" onClick={() => onApollo(selectedCraft.id)}>Start Apollo 11 story</button></div>
          )}

          <NarrationControls
            narration={narration}
            onPlay={() => onNarrationPlay(selectedCraft.narration)}
            speakerName={selectedCraft.shortName}
          />

          <p className="hangar-credit">
            Model credit: {selectedCraft.assetCredit}.{" "}
            <a href={selectedCraft.sourceUrl} target="_blank" rel="noreferrer">{selectedCraft.sourceLabel}</a>
            {selectedCraft.missionUrl && <a href={selectedCraft.missionUrl} target="_blank" rel="noreferrer">Mission history source</a>}
            <span>Checked {MISSION_ACCESS_DATE}</span>
          </p>
        </aside>
      </div>
    </section>
  );
}
