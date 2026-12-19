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
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Stars, useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import type { NarrationController } from "../speech/useNarration";
import {
  lunarStoryChapters,
  lunarStoryEventById,
  lunarStoryEvents,
  lunarStorySourceById,
  type StoryEvent,
  type StoryScene,
} from "./moonStoryData";

type StoryView = "reconstruction" | "archival-record";

interface MoonStoryModeProps {
  narration: NarrationController;
  onClose: () => void;
  onReturnToMoonExploration: () => void;
  onNarrationPlay: (text: string) => void;
}

interface ModelBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
  name: string;
}

interface ModelBoundaryState {
  failed: boolean;
}

class StoryModelBoundary extends Component<ModelBoundaryProps, ModelBoundaryState> {
  state: ModelBoundaryState = { failed: false };

  static getDerivedStateFromError(): ModelBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`The ${this.props.name} story model could not be rendered.`, error, info);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function StoryMoon() {
  const texture = useTexture("/assets/textures/2k_moon.jpg");
  texture.colorSpace = THREE.SRGBColorSpace;
  return (
    <mesh position={[2.1, -0.05, 0]} rotation={[0.08, -0.6, 0]}>
      <sphereGeometry args={[1.42, 64, 48]} />
      <meshStandardMaterial map={texture} roughness={1} />
    </mesh>
  );
}

function StoryMoonFallback() {
  return (
    <mesh position={[2.1, -0.05, 0]} rotation={[0.08, -0.6, 0]}>
      <sphereGeometry args={[1.42, 48, 36]} />
      <meshStandardMaterial color="#777a78" roughness={1} />
    </mesh>
  );
}

function OriginalColumbiaApproximation({ position = [0.65, 0.35, 0] as [number, number, number] }) {
  return (
    <group position={position} rotation={[0.05, -0.22, 0.18]}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.24, 0.24, 0.7, 24]} />
        <meshStandardMaterial color="#b9c3c6" metalness={0.52} roughness={0.45} />
      </mesh>
      <mesh position={[0.49, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.24, 0.38, 20]} />
        <meshStandardMaterial color="#d4c7a6" metalness={0.28} roughness={0.42} />
      </mesh>
      <mesh position={[-0.51, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.2, 0.23, 0.34, 20]} />
        <meshStandardMaterial color="#a4adaf" metalness={0.44} roughness={0.51} />
      </mesh>
      <mesh position={[-0.74, 0.19, 0.06]}>
        <boxGeometry args={[0.14, 0.03, 0.12]} />
        <meshStandardMaterial color="#aeb8ba" metalness={0.42} roughness={0.48} />
      </mesh>
    </group>
  );
}

function ApolloLunarModuleApproximation() {
  return (
    <group position={[-0.8, -0.12, 0]} rotation={[0.08, 0.2, 0]}>
      <mesh position={[0, 0.2, 0]}>
        <cylinderGeometry args={[0.32, 0.38, 0.36, 6]} />
        <meshStandardMaterial color="#b99a63" metalness={0.28} roughness={0.56} />
      </mesh>
      <mesh position={[0, 0.52, 0]}>
        <coneGeometry args={[0.31, 0.28, 6]} />
        <meshStandardMaterial color="#c7b17e" metalness={0.24} roughness={0.5} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.7, -0.03, 0]}>
          <mesh>
            <boxGeometry args={[0.64, 0.38, 0.025]} />
            <meshStandardMaterial color="#354b60" metalness={0.18} roughness={0.68} />
          </mesh>
          <mesh position={[0, -0.45, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.76, 8]} />
            <meshStandardMaterial color="#c4b38c" metalness={0.28} roughness={0.62} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, -0.36, 0]}>
        <cylinderGeometry args={[0.43, 0.47, 0.18, 6]} />
        <meshStandardMaterial color="#a18a62" metalness={0.2} roughness={0.68} />
      </mesh>
    </group>
  );
}

function RoboticProbe({ style = 0 }: { style?: number }) {
  const tone = style % 2 === 0 ? "#b3c2c8" : "#d6bd8b";
  return (
    <group position={[-1.35, 0, 0]} rotation={[0.12, -0.38, 0.12]}>
      <mesh>
        <octahedronGeometry args={[0.27, 0]} />
        <meshStandardMaterial color={tone} metalness={0.56} roughness={0.48} />
      </mesh>
      <mesh position={[0.37, 0.02, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.78, 8]} />
        <meshStandardMaterial color="#a9b5b9" metalness={0.45} roughness={0.5} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[0, side * 0.45, 0]}>
          <boxGeometry args={[0.72, 0.31, 0.025]} />
          <meshStandardMaterial color="#35516a" metalness={0.22} roughness={0.7} />
        </mesh>
      ))}
      {style > 0 && (
        <mesh position={[0, -0.48, 0]}>
          <cylinderGeometry args={[0.025, 0.035, 0.36, 8]} />
          <meshStandardMaterial color="#9e9276" metalness={0.16} roughness={0.75} />
        </mesh>
      )}
    </group>
  );
}

function SaturnVApproximation() {
  return (
    <group position={[-0.82, -0.25, 0]} rotation={[0, 0, -0.08]}>
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.2, 0.28, 1.05, 16]} />
        <meshStandardMaterial color="#e4e0d4" roughness={0.62} />
      </mesh>
      <mesh position={[0, 0.98, 0]}>
        <coneGeometry args={[0.2, 0.58, 16]} />
        <meshStandardMaterial color="#d9d4c8" roughness={0.58} />
      </mesh>
      <mesh position={[0, -0.77, 0]}>
        <cylinderGeometry args={[0.28, 0.32, 0.82, 16]} />
        <meshStandardMaterial color="#d8d2c3" roughness={0.66} />
      </mesh>
      <mesh position={[0, -0.38, 0]}>
        <cylinderGeometry args={[0.285, 0.285, 0.08, 16]} />
        <meshStandardMaterial color="#313a43" roughness={0.7} />
      </mesh>
      <mesh position={[0, -1.35, 0]}>
        <cylinderGeometry args={[0.32, 0.2, 0.34, 16]} />
        <meshStandardMaterial color="#b9b5aa" roughness={0.7} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.23, -1.46, 0]} rotation={[0, 0, side * -0.18]}>
          <boxGeometry args={[0.16, 0.43, 0.12]} />
          <meshStandardMaterial color="#b5b2a8" roughness={0.72} />
        </mesh>
      ))}
    </group>
  );
}

function SaturnVModel() {
  const { scene } = useGLTF("/assets/rockets/saturn-v.glb");
  const normalized = useMemo(() => normalizeModel(scene, 4.7), [scene]);
  return <primitive object={normalized} position={[-0.82, -0.25, 0]} rotation={[0, 0, 0]} />;
}

function LunarModuleModel() {
  const { scene } = useGLTF("/assets/spacecraft/apollo-lunar-module.glb");
  const normalized = useMemo(() => normalizeModel(scene, 1.7), [scene]);
  return <primitive object={normalized} position={[-0.8, -0.12, 0]} rotation={[0, 0, 0]} />;
}

function normalizeModel(source: THREE.Group, size: number) {
  const clone = source.clone(true);
  const bounds = new THREE.Box3().setFromObject(clone);
  const dimensions = bounds.getSize(new THREE.Vector3());
  const longest = Math.max(dimensions.x, dimensions.y, dimensions.z);
  if (!Number.isFinite(longest) || longest <= 0) {
    throw new Error("The downloaded model contains no measurable geometry.");
  }
  clone.scale.setScalar(size / longest);
  const fitted = new THREE.Box3().setFromObject(clone);
  clone.position.sub(fitted.getCenter(new THREE.Vector3()));
  return clone;
}

function EarthMarker() {
  return (
    <mesh position={[-2.25, -0.12, 0]}>
      <sphereGeometry args={[0.35, 32, 24]} />
      <meshStandardMaterial color="#537e98" roughness={0.78} />
    </mesh>
  );
}

function RouteLine({ returnRoute = false }: { returnRoute?: boolean }) {
  const geometry = useMemo(() => {
    const points = returnRoute
      ? [
          new THREE.Vector3(2.1, 0.1, 0),
          new THREE.Vector3(1.05, 1.05, 0),
          new THREE.Vector3(-0.2, 0.88, 0),
          new THREE.Vector3(-1.35, 0.32, 0),
          new THREE.Vector3(-2.25, -0.1, 0),
        ]
      : [
          new THREE.Vector3(-2.25, -0.1, 0),
          new THREE.Vector3(-1.35, 0.42, 0),
          new THREE.Vector3(-0.2, 0.9, 0),
          new THREE.Vector3(1.05, 0.98, 0),
          new THREE.Vector3(2.1, 0.1, 0),
        ];
    const curvePoints = new THREE.CatmullRomCurve3(points).getPoints(96);
    const segments: THREE.Vector3[] = [];
    for (let index = 0; index < curvePoints.length - 1; index += 1) {
      segments.push(curvePoints[index], curvePoints[index + 1]);
    }
    return new THREE.BufferGeometry().setFromPoints(segments);
  }, [returnRoute]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <lineSegments geometry={geometry} raycast={() => null}>
      <lineBasicMaterial color="#e4c18b" transparent opacity={0.62} />
    </lineSegments>
  );
}

function LunarOrbitGuide() {
  const geometry = useMemo(() => {
    const curve = new THREE.EllipseCurve(-0.2, 0.12, 1.15, 0.4, 0, Math.PI * 2, false, 0);
    const points = curve.getPoints(128).map((point) => new THREE.Vector3(point.x, point.y, -0.05));
    const segments: THREE.Vector3[] = [];
    for (let index = 0; index < points.length - 1; index += 1) {
      segments.push(points[index], points[index + 1]);
    }
    return new THREE.BufferGeometry().setFromPoints(segments);
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <lineSegments geometry={geometry} raycast={() => null}>
      <lineBasicMaterial color="#8eb9c4" transparent opacity={0.48} />
    </lineSegments>
  );
}

function SurfaceScienceMarker() {
  return (
    <group position={[0.85, -0.72, 0.12]}>
      <mesh position={[0, 0.21, 0]}>
        <boxGeometry args={[0.25, 0.18, 0.16]} />
        <meshStandardMaterial color="#c7b27c" metalness={0.24} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[0.05, 0.42, 0.05]} />
        <meshStandardMaterial color="#c5c6b7" metalness={0.28} roughness={0.52} />
      </mesh>
      <mesh position={[0.25, 0.21, 0]}>
        <boxGeometry args={[0.4, 0.14, 0.015]} />
        <meshStandardMaterial color="#344c62" metalness={0.16} roughness={0.78} />
      </mesh>
    </group>
  );
}

function StorySceneContent({ scene }: { scene: StoryScene }) {
  const usesMoon = scene !== "saturn-v-launch" && scene !== "earth-return";
  const orbitScene = scene === "lunar-mapping" || scene === "crewed-orbit" || scene === "rehearsal" || scene === "translunar-route" || scene === "ascent-rendezvous";
  const routeScene = scene === "translunar-route" || scene === "ascent-rendezvous" || scene === "earth-return";
  const showSaturnV = scene === "saturn-v-launch";
  const showLunarModule = scene === "rehearsal" || scene === "lunar-landing" || scene === "surface-work" || scene === "ascent-rendezvous";
  const showRoboticProbe = scene === "robotic-flyby" || scene === "far-side-imaging" || scene === "ranger-imaging" || scene === "robotic-landing" || scene === "lunar-mapping";
  const returnRoute = scene === "ascent-rendezvous" || scene === "earth-return";

  return (
    <>
      <color attach="background" args={["#040811"]} />
      <ambientLight intensity={0.34} />
      <directionalLight position={[-4, 3.5, 5]} intensity={2.2} color="#fff1d7" />
      <pointLight position={[3, -2, 3]} intensity={0.34} color="#8ba7c0" />
      <Stars radius={36} depth={22} count={430} factor={1.2} saturation={0} fade speed={0} />
      {usesMoon && (
        <StoryModelBoundary name="Moon texture" fallback={<StoryMoonFallback />}>
          <Suspense fallback={<StoryMoonFallback />}>
            <StoryMoon />
          </Suspense>
        </StoryModelBoundary>
      )}
      {(scene === "moon-observation" || scene === "earth-return" || routeScene) && <EarthMarker />}
      {showRoboticProbe && <RoboticProbe style={scene === "robotic-landing" ? 1 : scene === "ranger-imaging" ? 2 : 0} />}
      {showSaturnV && (
        <StoryModelBoundary name="Saturn V" fallback={<SaturnVApproximation />}>
          <Suspense fallback={<SaturnVApproximation />}>
            <SaturnVModel />
          </Suspense>
        </StoryModelBoundary>
      )}
      {showSaturnV && <OriginalColumbiaApproximation position={[-0.8, 2.45, 0]} />}
      {showLunarModule && (
        <StoryModelBoundary name="Apollo Lunar Module" fallback={<ApolloLunarModuleApproximation />}>
          <Suspense fallback={<ApolloLunarModuleApproximation />}>
            <LunarModuleModel />
          </Suspense>
        </StoryModelBoundary>
      )}
      {(scene === "crewed-orbit" || scene === "rehearsal" || scene === "lunar-landing") && (
        <OriginalColumbiaApproximation position={[0.2, 1.65, 0.1]} />
      )}
      {(scene === "saturn-v-launch" || scene === "translunar-route" || scene === "ascent-rendezvous") && (
        <OriginalColumbiaApproximation position={scene === "saturn-v-launch" ? [-0.8, 1.96, 0] : [0.45, 0.82, 0.15]} />
      )}
      {orbitScene && <LunarOrbitGuide />}
      {routeScene && <RouteLine returnRoute={returnRoute} />}
      {(scene === "surface-work" || scene === "robotic-landing") && <SurfaceScienceMarker />}
      {scene === "science-legacy" && <SurfaceScienceMarker />}
      {scene === "far-side-imaging" && (
        <mesh position={[1.15, 0.38, 0.04]} rotation={[0, 0, -0.25]}>
          <planeGeometry args={[0.92, 0.62]} />
          <meshBasicMaterial color="#718396" transparent opacity={0.34} side={THREE.DoubleSide} />
        </mesh>
      )}
      {scene === "earth-return" && (
        <mesh position={[0.1, -0.84, 0]} rotation={[0, 0, -0.12]}>
          <torusGeometry args={[0.86, 0.018, 8, 96, Math.PI]} />
          <meshBasicMaterial color="#85b8c5" transparent opacity={0.52} />
        </mesh>
      )}
      <OrbitControls makeDefault enablePan={false} minDistance={5} maxDistance={13} enableDamping dampingFactor={0.08} />
    </>
  );
}

function StoryVisualFallback() {
  return (
    <div className="moon-story-webgl-fallback" role="status">
      <span className="moon-story-fallback-moon" aria-hidden="true" />
      <p>3D rendering is unavailable in this browser. The sourced timeline and full story transcript remain available.</p>
    </div>
  );
}

function StoryVisual({ event, view }: { event: StoryEvent; view: StoryView }) {
  return (
    <section className="moon-story-visual" aria-label={`${event.title} visual reconstruction`}>
      <div className="moon-story-visual-heading">
        <div>
          <span className="moon-story-visual-kicker">{event.date}</span>
          <h2>{event.title}</h2>
        </div>
        <span className="moon-story-visual-label">
          {view === "reconstruction" ? "3D visual reconstruction" : "Archival source record"}
        </span>
      </div>
      {view === "reconstruction" ? (
        <div className={`moon-story-canvas-wrap scene-${event.scene}`}>
          <Canvas
            camera={{ position: [0.2, 1.55, 8.6], fov: 40, near: 0.1, far: 100 }}
            dpr={[0.8, 1.3]}
            fallback={<StoryVisualFallback />}
            gl={{ antialias: true, alpha: false, powerPreference: "low-power" }}
            onCreated={({ gl }) => {
              gl.outputColorSpace = THREE.SRGBColorSpace;
              gl.toneMapping = THREE.ACESFilmicToneMapping;
              gl.toneMappingExposure = 0.96;
            }}
          >
            <Suspense
              fallback={
                <mesh position={[2.1, -0.05, 0]}>
                  <sphereGeometry args={[1.42, 32, 24]} />
                  <meshStandardMaterial color="#77766e" roughness={1} />
                </mesh>
              }
            >
              <StorySceneContent key={event.id} scene={event.scene} />
            </Suspense>
          </Canvas>
          <div className="moon-story-scene-note" aria-live="polite">
            {event.scene === "translunar-route" || event.scene === "ascent-rendezvous" || event.scene === "earth-return"
              ? "Sourced route illustration · compressed · not telemetry"
              : "Newly created 3D reconstruction · not archival footage"}
          </div>
          {event.scene === "saturn-v-launch" && (
            <div className="moon-story-model-notes">
              <span>Saturn V · NASA/Michael D. Carbajal model; schematic rocket used if unavailable</span>
              <span>Columbia · original project approximation; not a NASA model</span>
            </div>
          )}
          {event.scene === "crewed-orbit" || event.scene === "rehearsal" || event.scene === "lunar-landing" || event.scene === "translunar-route" || event.scene === "ascent-rendezvous" ? (
            <div className="moon-story-model-notes">
              <span>Columbia · original project Command/Service Module approximation</span>
              <span>Not a NASA model or exact mission configuration</span>
            </div>
          ) : null}
          {event.scene === "rehearsal" || event.scene === "lunar-landing" || event.scene === "surface-work" || event.scene === "ascent-rendezvous" ? (
            <div className="moon-story-model-notes">
              <span>General Apollo Lunar Module model · NASA/Michael D. Carbajal</span>
              <span>Not an exact Eagle flight configuration</span>
            </div>
          ) : null}
        </div>
      ) : (
        <ArchivalRecord event={event} />
      )}
    </section>
  );
}

function ArchivalRecord({ event }: { event: StoryEvent }) {
  const sources = event.sourceIds
    .map((sourceId) => lunarStorySourceById[sourceId])
    .filter(Boolean);
  return (
    <div className="moon-story-archival-record">
      <span className="archival-record-mark" aria-hidden="true">A</span>
      <p className="moon-story-archival-eyebrow">Archival references · no archival media embedded</p>
      <h3>Consult the original mission records</h3>
      <p>
        This view links to agency records and documented mission material. No photograph, video, audio,
        or mission telemetry is recreated or presented as archival media here.
      </p>
      <div className="moon-story-archival-links">
        {sources.map((source) => (
          <a key={source.id} href={source.url} target="_blank" rel="noreferrer">
            <span>{source.title}</span>
            <small>{source.organization} · checked {source.accessed}</small>
          </a>
        ))}
      </div>
    </div>
  );
}

function SourceLinks({ sourceIds }: { sourceIds: string[] }) {
  return (
    <ul className="moon-story-sources" aria-label="Sources for this event">
      {sourceIds.map((sourceId) => {
        const source = lunarStorySourceById[sourceId];
        if (!source) return null;
        return (
          <li key={source.id}>
            <a href={source.url} target="_blank" rel="noreferrer" title={source.note}>
              {source.title}
            </a>
            <span>{source.organization} · {source.accessed}</span>
          </li>
        );
      })}
    </ul>
  );
}

function StoryKnowledgeCheck({
  chapterId,
}: {
  chapterId: number;
}) {
  const chapter = lunarStoryChapters.find((item) => item.id === chapterId) ?? lunarStoryChapters[0];
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setSelected(null);
    setSubmitted(false);
  }, [chapterId]);

  return (
    <section className="moon-story-check" aria-labelledby="story-check-title">
      <div className="moon-story-section-label">Pause & reflect</div>
      <h3 id="story-check-title">Knowledge check</h3>
      <fieldset>
        <legend>{chapter.question.prompt}</legend>
        {chapter.question.choices.map((choice, index) => (
          <label key={choice} className="moon-story-choice">
            <input
              type="radio"
              name={`story-check-${chapter.id}`}
              value={index}
              checked={selected === index}
              disabled={submitted}
              onChange={() => setSelected(index)}
            />
            <span>{choice}</span>
          </label>
        ))}
      </fieldset>
      {!submitted ? (
        <button
          className="moon-story-small-action"
          type="button"
          disabled={selected === null}
          onClick={() => setSubmitted(true)}
        >
          Check answer
        </button>
      ) : (
        <div className="moon-story-answer" role="status">
          <strong>{selected === chapter.question.correctIndex ? "Correct" : "Review the explanation"}</strong>
          <p>{chapter.question.explanation}</p>
          <SourceLinks sourceIds={chapter.question.sourceIds} />
        </div>
      )}
    </section>
  );
}

function eventForChapter(chapterId: number) {
  const chapter = lunarStoryChapters.find((item) => item.id === chapterId) ?? lunarStoryChapters[0];
  return lunarStoryEventById[chapter.eventIds[0]] ?? lunarStoryEvents[0];
}

export function MoonStoryMode({
  narration,
  onClose,
  onReturnToMoonExploration,
  onNarrationPlay,
}: MoonStoryModeProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const [activeEventId, setActiveEventId] = useState(lunarStoryEvents[0].id);
  const [view, setView] = useState<StoryView>("reconstruction");
  const [panelOpen, setPanelOpen] = useState(true);
  const activeEvent = lunarStoryEventById[activeEventId] ?? lunarStoryEvents[0];
  const activeChapter = lunarStoryChapters.find((chapter) => chapter.id === activeEvent.chapterId) ?? lunarStoryChapters[0];
  const activeIndex = lunarStoryEvents.findIndex((event) => event.id === activeEvent.id);
  const chapterEvents = activeChapter.eventIds
    .map((eventId) => lunarStoryEventById[eventId])
    .filter(Boolean);
  const transcript = chapterEvents.map((event) => `${event.date}. ${event.narration}`).join("\n\n");
  const narrationRunning = narration.status === "speaking" || narration.status === "loading";
  const matchingNarration = narration.transcript === activeEvent.narration;
  const caption = matchingNarration && narration.caption
    ? narration.caption
    : activeEvent.narration;

  useEffect(() => {
    closeRef.current?.focus();
    const handleDialogKeys = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", handleDialogKeys);
    return () => window.removeEventListener("keydown", handleDialogKeys);
  }, [onClose]);

  const selectEvent = (event: StoryEvent) => {
    if (narration.status !== "idle" || narration.transcript) narration.reset();
    setActiveEventId(event.id);
    setView("reconstruction");
  };
  const selectChapter = (chapterId: number) => selectEvent(eventForChapter(chapterId));
  const goToOffset = (offset: number) => {
    const next = lunarStoryEvents[activeIndex + offset];
    if (next) selectEvent(next);
  };
  const playCurrent = () => onNarrationPlay(activeEvent.narration);
  const replayCurrent = () => {
    narration.reset();
    onNarrationPlay(activeEvent.narration);
  };

  return (
    <section ref={dialogRef} className="moon-story-mode" role="dialog" aria-modal="true" aria-labelledby="moon-story-title">
      <header className="moon-story-header">
        <div className="moon-story-brand">
          <p className="moon-story-eyebrow">Story mode · documentary history</p>
          <h1 id="moon-story-title">Journey to the Moon: From the First Probes to Apollo 11</h1>
        </div>
        <div className="moon-story-header-actions">
          <button type="button" className="moon-story-return" onClick={onReturnToMoonExploration}>
            Return to Moon exploration
          </button>
          <button ref={closeRef} type="button" className="moon-story-exit" onClick={onClose} aria-label="Exit story and return to exploration">
            <span aria-hidden="true">×</span>
            <span>Exit story</span>
          </button>
        </div>
      </header>

      <nav className="moon-story-chapters" aria-label="Story chapters">
        {lunarStoryChapters.map((chapter) => (
          <button
            key={chapter.id}
            type="button"
            aria-current={activeChapter.id === chapter.id ? "step" : undefined}
            className={activeChapter.id === chapter.id ? "is-active" : ""}
            onClick={() => selectChapter(chapter.id)}
          >
            <span>{String(chapter.id).padStart(2, "0")}</span>
            <span>{chapter.title}</span>
          </button>
        ))}
      </nav>

      <div className="moon-story-main">
        <div className="moon-story-stage-column">
          <div className="moon-story-view-switch" role="group" aria-label="Choose visual material">
            <button type="button" aria-pressed={view === "reconstruction"} onClick={() => setView("reconstruction")}>
              3D reconstruction
            </button>
            <button type="button" aria-pressed={view === "archival-record"} onClick={() => setView("archival-record")}>
              Archival records
            </button>
          </div>
          <StoryVisual event={activeEvent} view={view} />
          <section className="moon-story-event-summary" aria-live="polite">
            <span className="moon-story-event-date">{activeEvent.date}</span>
            <p>{activeEvent.summary}</p>
            <SourceLinks sourceIds={activeEvent.sourceIds} />
          </section>
        </div>

        <aside className={`moon-story-chapter-panel ${panelOpen ? "is-open" : "is-collapsed"}`} aria-label={`Chapter ${activeChapter.id}: ${activeChapter.title}`}>
          <button
            type="button"
            className="moon-story-sheet-toggle"
            aria-expanded={panelOpen}
            onClick={() => setPanelOpen((open) => !open)}
          >
            <span>Chapter {activeChapter.id} · {activeChapter.title}</span>
            <span aria-hidden="true">{panelOpen ? "−" : "+"}</span>
          </button>
          <div className="moon-story-chapter-scroll">
            <p className="moon-story-chapter-index">Chapter {String(activeChapter.id).padStart(2, "0")} / 10</p>
            <h2>{activeChapter.title}</h2>
            <p className="moon-story-chapter-subtitle">{activeChapter.subtitle}</p>
            <p className="moon-story-chapter-summary">{activeChapter.summary}</p>
            <div className="moon-story-event-picker" role="group" aria-label="Events in this chapter">
              {chapterEvents.map((event) => (
                <button
                  key={event.id}
                  type="button"
                  className={activeEvent.id === event.id ? "is-selected" : ""}
                  aria-current={activeEvent.id === event.id ? "step" : undefined}
                  onClick={() => selectEvent(event)}
                >
                  <span>{event.date}</span>
                  <strong>{event.title}</strong>
                </button>
              ))}
            </div>
            <section className="moon-story-caption-section" aria-labelledby="story-caption-title">
              <div className="moon-story-section-label" id="story-caption-title">Caption · original narration</div>
              <p className="moon-story-caption" aria-live="polite">{caption}</p>
              <details className="moon-story-transcript" open>
                <summary>Chapter transcript</summary>
                <p>{transcript}</p>
              </details>
            </section>
            <StoryKnowledgeCheck key={activeChapter.id} chapterId={activeChapter.id} />
          </div>
        </aside>
      </div>

      <div className="moon-story-timeline-wrap">
        <div className="moon-story-timeline-heading">
          <span>Chronology</span>
          <span>{activeIndex + 1} / {lunarStoryEvents.length} events</span>
        </div>
        <nav className="moon-story-timeline" aria-label="Chronological lunar mission events">
          {lunarStoryEvents.map((event, index) => (
            <button
              key={event.id}
              type="button"
              aria-current={event.id === activeEvent.id ? "step" : undefined}
              className={event.id === activeEvent.id ? "is-current" : index < activeIndex ? "is-past" : ""}
              onClick={() => selectEvent(event)}
            >
              <span className="moon-story-timeline-date">{event.date}</span>
              <span>{event.title}</span>
            </button>
          ))}
        </nav>
      </div>

      <div className="moon-story-playback" role="toolbar" aria-label="Story playback controls">
        <button type="button" onClick={() => goToOffset(-1)} disabled={activeIndex === 0} aria-label="Previous story event">Previous</button>
        <button type="button" className="moon-story-play" onClick={narrationRunning ? narration.pause : narration.status === "paused" ? narration.resume : playCurrent} disabled={narration.status === "loading"} aria-label={narrationRunning ? "Pause story narration" : narration.status === "paused" ? "Resume story narration" : "Play story narration"}>
          {narrationRunning ? "Pause" : narration.status === "paused" ? "Resume" : "Play narration"}
        </button>
        <button type="button" onClick={replayCurrent} aria-label="Replay narration for this event">Replay</button>
        <button type="button" onClick={narration.stop} disabled={narration.status === "idle" && !narration.transcript} aria-label="Skip narration and keep the event selected">Skip narration</button>
        <button type="button" aria-pressed={narration.muted} onClick={() => narration.setMuted(!narration.muted)} aria-label={narration.muted ? "Unmute narration" : "Mute narration"}>
          {narration.muted ? "Unmute" : "Mute"}
        </button>
        <button type="button" onClick={() => goToOffset(1)} disabled={activeIndex === lunarStoryEvents.length - 1} aria-label="Next story event">Next</button>
      </div>
      <p className="moon-story-provenance-note">Historical claims link to NASA or NASA/NSSDC sources. Original 3D visuals are reconstructions; archival media is not altered or embedded.</p>
    </section>
  );
}
