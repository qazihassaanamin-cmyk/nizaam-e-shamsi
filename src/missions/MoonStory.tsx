import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line, OrbitControls, Stars, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { SceneAssetBoundary } from "../scene/SceneAssetBoundary";
import { NarrationControls } from "../speech/NarrationControls";
import type { NarrationController } from "../speech/useNarration";
import { DownloadedCraft } from "./MissionHangar";
import { chapters, storySources, type Chapter, type MoonScene } from "./chapters";

type VisualMode = "reconstruction" | "archival";

function Globe({ earth = false, far = false }: { earth?: boolean; far?: boolean }) {
  const map = useTexture(
    earth ? "/assets/textures/1k_earth_daymap.jpg" : "/assets/textures/1k_moon.jpg",
  );
  map.colorSpace = THREE.SRGBColorSpace;
  return (
    <mesh rotation={[0, far ? Math.PI / 2 : -Math.PI / 2, 0]}>
      <sphereGeometry args={[1, 64, 48]} />
      <meshStandardMaterial map={map} roughness={1} />
    </mesh>
  );
}

function ProbeSchematic() {
  return (
    <group rotation={[0.2, 0.3, 0.45]}>
      <mesh>
        <octahedronGeometry args={[0.13]} />
        <meshStandardMaterial color="#d3b77b" metalness={0.45} roughness={0.5} />
      </mesh>
      <mesh position={[-0.36, 0, 0]}>
        <boxGeometry args={[0.56, 0.025, 0.2]} />
        <meshStandardMaterial color="#596f83" metalness={0.35} roughness={0.56} />
      </mesh>
      <mesh position={[0.36, 0, 0]}>
        <boxGeometry args={[0.56, 0.025, 0.2]} />
        <meshStandardMaterial color="#596f83" metalness={0.35} roughness={0.56} />
      </mesh>
      <mesh position={[0, 0, 0.2]}>
        <cylinderGeometry args={[0.025, 0.025, 0.42, 8]} />
        <meshStandardMaterial color="#c6d6dc" />
      </mesh>
    </group>
  );
}

function LanderSchematic() {
  return (
    <group>
      <mesh position={[0, 0.12, 0]}>
        <octahedronGeometry args={[0.23]} />
        <meshStandardMaterial color="#d3b77b" metalness={0.35} roughness={0.55} />
      </mesh>
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * 0.17, -0.02, 0]}>
          <mesh rotation={[0, 0, side * 0.55]} position={[side * 0.08, -0.2, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.42, 6]} />
            <meshStandardMaterial color="#d8e1df" />
          </mesh>
          <mesh position={[side * 0.2, -0.42, 0]}>
            <sphereGeometry args={[0.055, 12, 8]} />
            <meshStandardMaterial color="#cfb681" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function ColumbiaSchematic() {
  return (
    <group rotation={[0.15, 0.3, 0.45]}>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.17, 0.21, 0.45, 12]} />
        <meshStandardMaterial color="#b9c9d2" metalness={0.58} roughness={0.38} />
      </mesh>
      <mesh position={[0, 0.31, 0]}>
        <coneGeometry args={[0.2, 0.27, 12]} />
        <meshStandardMaterial color="#e1b870" metalness={0.32} roughness={0.46} />
      </mesh>
      <mesh position={[-0.52, -0.06, 0]}>
        <boxGeometry args={[0.7, 0.025, 0.28]} />
        <meshStandardMaterial color="#476985" metalness={0.28} roughness={0.52} />
      </mesh>
      <mesh position={[0.52, -0.06, 0]}>
        <boxGeometry args={[0.7, 0.025, 0.28]} />
        <meshStandardMaterial color="#476985" metalness={0.28} roughness={0.52} />
      </mesh>
    </group>
  );
}

function OrbitPath({ radius = 1.65 }: { radius?: number }) {
  const points = Array.from({ length: 81 }, (_, index): [number, number, number] => {
    const angle = (index / 80) * Math.PI * 2;
    return [Math.cos(angle) * radius, Math.sin(angle) * radius * 0.42, 0];
  });
  return <Line points={points} color="#91d8e6" transparent opacity={0.45} />;
}

function StoryCraft({ scene }: { scene: MoonScene }) {
  if (scene === "crewed-orbit" || scene === "apollo-rehearsal") {
    return <ColumbiaSchematic />;
  }

  if (scene === "robotic-landing") {
    return <LanderSchematic />;
  }

  if (scene === "saturn-launch") {
    return (
      <SceneAssetBoundary
        bodyName="Saturn V"
        fallback={<mesh><cylinderGeometry args={[0.16, 0.23, 1.5, 10]} /><meshStandardMaterial color="#b9c5cc" /></mesh>}
      >
        <Suspense fallback={<LanderSchematic />}>
          <DownloadedCraft
            name="Saturn V"
            assetPath="/assets/rockets/saturn-v.glb"
            journeyMode="mission"
            step={0}
            paused
          />
        </Suspense>
      </SceneAssetBoundary>
    );
  }

  if (["apollo-landing", "surface-work", "ascent-rendezvous"].includes(scene)) {
    return (
      <SceneAssetBoundary
        bodyName="Apollo Lunar Module"
        fallback={<LanderSchematic />}
      >
        <Suspense fallback={<LanderSchematic />}>
          <DownloadedCraft
            name="Apollo Lunar Module"
            assetPath="/assets/spacecraft/apollo-lunar-module.glb"
            journeyMode="mission"
            step={0}
            paused
          />
        </Suspense>
      </SceneAssetBoundary>
    );
  }

  return <ProbeSchematic />;
}

function Tableau({ chapter, paused }: { chapter: Chapter; paused: boolean }) {
  const moving = useRef<THREE.Group>(null);
  const elapsed = useRef(0);
  const scene = chapter.scene;
  const earthMoonScene = ["translunar-flight", "earth-return"].includes(scene);
  const orbitScene = ["lunar-mapping", "crewed-orbit", "apollo-rehearsal"].includes(scene);
  const probeScene = ["luna-flyby", "far-side", "ranger-imaging"].includes(scene);
  const landingScene = ["luna-impact", "robotic-landing", "apollo-landing"].includes(scene);
  const landerScene = ["robotic-landing", "apollo-landing", "surface-work", "ascent-rendezvous"].includes(scene);

  useEffect(() => {
    elapsed.current = 0;
  }, [scene]);

  useFrame((_, delta) => {
    const craft = moving.current;
    if (!craft) return;
    if (!paused) elapsed.current += Math.min(delta, 0.1);
    const progress = paused && elapsed.current === 0 ? 0.5 : Math.min(elapsed.current / 7, 1);

    if (earthMoonScene) {
      const direction = scene === "earth-return" ? -1 : 1;
      craft.position.set(direction * (progress - 0.5) * 2.45, Math.sin(progress * Math.PI) * 0.52, 0.1);
    } else if (probeScene) {
      craft.position.set(-1.9 + progress * 3.8, 0.12 + Math.sin(progress * Math.PI * 2) * 0.22, 0.15);
    } else if (orbitScene) {
      const angle = progress * Math.PI * 2;
      craft.position.set(1.48 * Math.cos(angle), 0.78 * Math.sin(angle), 0.16);
    } else if (scene === "saturn-launch") {
      craft.position.set(0.7, -0.95 + progress * 1.7, 0.1);
    } else if (landingScene) {
      craft.position.set(scene === "luna-impact" ? -1.5 + progress * 1.5 : 0.28, 1.35 - progress * 0.95, 0.18);
    } else if (scene === "ascent-rendezvous") {
      craft.position.set(1.35 - progress * 1.2, 0.25 + progress * 0.52, 0.15);
    } else {
      craft.position.set(0, 0.12, 0.1);
    }
  });

  return (
    <>
      <directionalLight position={[-4, 3, 4]} intensity={3.1} />
      <hemisphereLight intensity={0.5} />
      <Stars radius={24} depth={12} count={1000} factor={1.8} fade speed={0} />

      {earthMoonScene ? (
        <>
          <group position={[-1.75, -0.3, 0]} scale={0.58}><Globe earth /></group>
          <group position={[1.6, -0.3, 0]} scale={0.37}><Globe /></group>
          <Line
            color="#edbb72"
            dashed
            dashSize={0.08}
            gapSize={0.04}
            points={Array.from({ length: 65 }, (_, index): [number, number, number] => [
              -1.4 + (index / 64) * 2.8,
              Math.sin((index / 64) * Math.PI) * 0.55,
              0,
            ])}
          />
        </>
      ) : (
        <group
          position={[scene === "saturn-launch" ? -1.38 : 0, scene === "saturn-launch" ? -0.65 : -0.5, 0]}
          scale={scene === "saturn-launch" ? 0.76 : scene === "pre-space" ? 1.12 : 1.42}
        >
          <Globe far={scene === "far-side"} />
        </group>
      )}

      {orbitScene && <OrbitPath />}
      {scene === "legacy" && (
        <>
          <group position={[-1.35, 0.6, 0]} scale={0.25}><ProbeSchematic /></group>
          <group position={[1.4, -0.4, 0]} scale={0.35}><ColumbiaSchematic /></group>
        </>
      )}

      <group ref={moving}>
        <group scale={scene === "saturn-launch" ? 0.48 : landerScene ? 0.48 : 0.62}>
          {scene === "translunar-flight" || scene === "earth-return" ? (
            <ColumbiaSchematic />
          ) : scene === "pre-space" || scene === "legacy" ? null : (
            <StoryCraft scene={scene} />
          )}
        </group>
        {scene === "translunar-flight" && (
          <group position={[0.42, 0.04, 0]} scale={0.24}><LanderSchematic /></group>
        )}
      </group>

      {scene === "apollo-rehearsal" && (
        <group position={[0.78, -0.6, 0]} scale={0.34}><LanderSchematic /></group>
      )}
      <OrbitControls makeDefault enablePan={false} minDistance={3.4} maxDistance={9} />
    </>
  );
}

function SourceLinks({ chapter }: { chapter: Chapter }) {
  return (
    <section className="story-sources" aria-label="Sources for this chapter">
      <h3>Sources</h3>
      {chapter.sourceIds.map((id) => {
        const source = storySources[id];
        return (
          <a key={id} href={source.url} target="_blank" rel="noreferrer">
            {source.title}
            <small>Accessed {source.accessedDate}</small>
          </a>
        );
      })}
    </section>
  );
}

function KnowledgeCheck({
  chapter,
  answer,
  onAnswer,
}: {
  chapter: Chapter;
  answer: string;
  onAnswer: (answer: string) => void;
}) {
  const check = chapter.check;
  if (!check) return null;
  return (
    <fieldset className="story-check">
      <legend>{check.question}</legend>
      <div>
        {check.options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={answer === option}
            onClick={() => onAnswer(option)}
          >
            {option}
          </button>
        ))}
      </div>
      {answer && (
        <p role="status">
          {answer === check.correctAnswer ? "Correct. " : "Not quite. "}
          {check.explanation}
        </p>
      )}
    </fieldset>
  );
}

export default function MoonStory({
  narration,
  close,
}: {
  narration: NarrationController;
  close: (moon: boolean) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [take, setTake] = useState(0);
  const [answer, setAnswer] = useState("");
  const [paused, setPaused] = useState(() =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [visualMode, setVisualMode] = useState<VisualMode>("reconstruction");
  const chapter = chapters[index];

  function jump(next: number) {
    narration.reset();
    setAnswer("");
    setVisualMode("reconstruction");
    setIndex(next);
    setTake((current) => current + 1);
  }

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    node.showModal();
    return () => node.close();
  }, []);

  useEffect(() => {
    dialog.current
      ?.querySelector('[aria-current="step"]')
      ?.scrollIntoView({ block: "nearest", inline: "center" });
    dialog.current?.querySelector("article")?.scrollTo(0, 0);
  }, [index]);

  return (
    <dialog
      ref={dialog}
      className="documentary"
      aria-labelledby="story-title"
      onCancel={() => close(false)}
    >
      <header>
        <div>
          <p className="story-kicker">Story mode · lunar exploration history</p>
          <h2 id="story-title">
            Journey to the Moon
            <small>From the First Probes to Apollo 11</small>
          </h2>
        </div>
        <button type="button" onClick={() => close(false)}>Exit story</button>
      </header>

      <nav aria-label="Chronological lunar mission timeline">
        {chapters.map((item, chapterIndex) => (
          <button
            key={item.id}
            type="button"
            aria-current={index === chapterIndex ? "step" : undefined}
            aria-label={`${item.date}: ${item.title}`}
            title={item.title}
            onClick={() => jump(chapterIndex)}
          >
            {item.date}
          </button>
        ))}
      </nav>

      <section className="tableau" aria-label="Lunar mission visual">
        <div className="tableau-toolbar">
          <span>{visualMode === "archival" ? "Archival photograph" : "Visual reconstruction"}</span>
          {chapter.archivalMedia && (
            <div className="visual-mode-toggle" role="group" aria-label="Choose story visual">
              <button
                type="button"
                aria-pressed={visualMode === "reconstruction"}
                onClick={() => setVisualMode("reconstruction")}
              >
                3D reconstruction
              </button>
              <button
                type="button"
                aria-pressed={visualMode === "archival"}
                onClick={() => setVisualMode("archival")}
              >
                Archival photo
              </button>
            </div>
          )}
        </div>

        {visualMode === "archival" && chapter.archivalMedia ? (
          <figure className="story-archival">
            <img src={chapter.archivalMedia.path} alt={chapter.archivalMedia.alt} />
            <figcaption>
              {chapter.archivalMedia.caption}
              <span>{chapter.archivalMedia.credit} · reproduced without edits.</span>
              <a
                href={storySources[chapter.archivalMedia.sourceId].url}
                target="_blank"
                rel="noreferrer"
              >
                NASA image record
              </a>
            </figcaption>
          </figure>
        ) : (
          <Canvas
            className="story-canvas"
            camera={{ position: [0, 0.22, 6.6], fov: 42 }}
            dpr={[1, 1.35]}
            fallback={<p className="story-canvas-fallback">3D is unavailable here. Read the chapter below.</p>}
          >
            <SceneAssetBoundary
              key={take}
              bodyName="Moon story"
              fallback={<mesh><sphereGeometry /><meshStandardMaterial color="#aaa" /></mesh>}
            >
              <Suspense fallback={null}>
                <Tableau chapter={chapter} paused={paused} />
              </Suspense>
            </SceneAssetBoundary>
          </Canvas>
        )}

        <p className="tableau-caption" aria-live="polite">
          {visualMode === "archival" && chapter.archivalMedia
            ? "Unaltered Apollo 11 archival photograph; not a reconstruction."
            : chapter.visualLabel}
        </p>
      </section>

      <article>
        <p className="eyebrow">
          Chapter {index + 1} of {chapters.length} · {chapter.date}
        </p>
        <h2 aria-live="polite">{chapter.title}</h2>
        <p className="story-transcript" aria-label="Narration transcript">
          {chapter.narration}
        </p>
        <KnowledgeCheck chapter={chapter} answer={answer} onAnswer={setAnswer} />
        <NarrationControls
          compact
          narration={narration}
          speakerName="Story"
          onPlay={() => void narration.play(chapter.narration, narration.groqVoice)}
        />
        <div className="story-narration-options">
          <button
            type="button"
            aria-pressed={narration.muted}
            onClick={() => narration.setMuted(!narration.muted)}
          >
            {narration.muted ? "Unmute narration" : "Mute narration"}
          </button>
          <button
            type="button"
            onClick={narration.stop}
            disabled={narration.status === "idle"}
          >
            Skip narration
          </button>
        </div>
        <SourceLinks chapter={chapter} />
        <p className="story-provenance">
          3D scenes are illustrative reconstructions, not mission footage or telemetry.
          Moon and Earth maps: Solar System Scope, CC BY 4.0. Apollo hardware models
          are locally stored NASA GLBs; Columbia is an original schematic.
        </p>
      </article>

      <footer>
        <button type="button" disabled={!index} onClick={() => jump(index - 1)}>Previous</button>
        <button type="button" onClick={() => setPaused((value) => !value)}>
          {paused ? "Play scene" : "Pause scene"}
        </button>
        <button type="button" onClick={() => jump(index)}>Replay chapter</button>
        {index < chapters.length - 1 ? (
          <button type="button" onClick={() => jump(index + 1)}>Next chapter</button>
        ) : (
          <button type="button" onClick={() => jump(0)}>Restart story</button>
        )}
        <button type="button" onClick={() => close(true)}>Explore Moon</button>
      </footer>
    </dialog>
  );
}
