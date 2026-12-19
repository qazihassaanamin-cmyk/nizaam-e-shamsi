import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line, OrbitControls, Stars, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { SceneAssetBoundary } from "../scene/SceneAssetBoundary";
import { DownloadedCraft } from "./MissionHangar";
import { chapters } from "./chapters";
import { NarrationControls } from "../speech/NarrationControls";
import type { NarrationController } from "../speech/useNarration";

function Globe({ earth = false, far = false }) {
  const map = useTexture("/assets/textures/1k_" + (earth ? "earth_daymap.jpg" : "moon.jpg"));
  map.colorSpace = THREE.SRGBColorSpace;
  return <mesh rotation={[0, far ? Math.PI / 2 : -Math.PI / 2, 0]}>
    <sphereGeometry args={[1, 64, 48]} />
    <meshStandardMaterial map={map} roughness={1} />
  </mesh>;
}

function Tableau({ index, paused }: { index: number; paused: boolean }) {
  const moving = useRef<THREE.Group>(null);
  const time = useRef(0);
  const transfer = index === 5 || index === 8;
  const launch = index === 4;
  const surface = index === 6 || index === 7;
  const probe = index > 0 && index < 4;
  useFrame((_, dt) => {
    if (!moving.current) return;
    if (!paused) time.current += Math.min(dt, .1);
    const t = paused && !time.current ? .5 : Math.min(time.current / 7, 1);
    if (transfer) {
      moving.current.position.set((index === 5 ? 1 : -1) * (t - .5) * 3, Math.sin(t * Math.PI), 0);
    } else if (probe) {
      moving.current.position.set(1.51 * Math.cos(t * 3.8), Math.sin(t * 3.8), 1.55 * Math.sin(t * 3.8));
    } else if (launch || index === 6) {
      moving.current.position.y = launch ? t - .5 : .9 - t;
    }
  });
  return <>
    <directionalLight position={[-4, 3, 4]} intensity={3.2} />
    <hemisphereLight intensity={.48} />
    <Stars radius={24} depth={12} count={1400} factor={2} fade speed={0} />
    {transfer ? <>
      <group position={[-1.58, 0, 0]} scale={.6}><Globe earth /></group>
      <group position={[1.58, 0, 0]} scale={.34}><Globe /></group>
      <Line color="#edbb72" dashed dashSize={.08} gapSize={.04}
        points={Array.from({length: 65}, (_, i) => [3*i/64-1.5, Math.sin(i*Math.PI/64), 0] as [number,number,number])} />
    </> : <group scale={surface || launch ? 4 : 1.22} position={[0, surface || launch ? -4.94 : 0, 0]}>
      <Globe earth={launch} far={index === 1} />
    </group>}
    <group ref={moving}>
      {(launch || surface) && <group scale={launch ? .84 : .54}>
        <DownloadedCraft name={launch ? "Saturn V" : "Eagle"}
          assetPath={launch ? "/assets/rockets/saturn-v.glb" : "/assets/spacecraft/apollo-lunar-module.glb"}
          journeyMode="mission" step={0} paused />
      </group>}
      {transfer && <group rotation={[0,0,index === 5 ? -1.57 : 1.57]}>
        <mesh><cylinderGeometry args={[.12,.12,.32,24]} /><meshStandardMaterial color="#d5e5ef" /></mesh>
        <mesh position={[0,.25,0]}><coneGeometry args={[.14,.2,24]} /><meshStandardMaterial color="#efb965" /></mesh>
      </group>}
      {probe && <mesh><octahedronGeometry args={[.085]} /><meshBasicMaterial color="#ffce85" /></mesh>}
    </group>
    <OrbitControls makeDefault enablePan={false} minDistance={3} maxDistance={10} />
  </>;
}

export default function MoonStory({ narration, close }: {
  narration: NarrationController; close: (moon: boolean) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const [take, setTake] = useState(0);
  const [answer, setAnswer] = useState("");
  const [paused, setPaused] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const chapter = chapters[index];
  const check = chapter.check;
  function jump(next: number) {
    narration.reset();
    setAnswer("");
    setIndex(next);
    setTake(t => t + 1);
  }
  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);
  useEffect(() => {
    dialog.current?.querySelector('[aria-current="step"]')?.scrollIntoView({block:"nearest",inline:"center"});
    dialog.current?.querySelector("article")?.scrollTo(0,0);
  }, [index]);
  return <dialog ref={dialog} className="documentary" aria-labelledby="story-title" onCancel={() => close(false)}>
    <header><h2 id="story-title">Journey to the Moon <small>From the First Probes to Apollo 11</small></h2>
      <button onClick={() => close(false)}>Exit story</button>
    </header>
    <nav aria-label="Lunar timeline">{chapters.map((c,i) =>
      <button key={c.date} aria-current={index === i ? "step" : undefined} onClick={() => jump(i)}>{c.date}</button>)}</nav>
    <section className="tableau">
      <Canvas camera={{position:[0,.24,6.6],fov:42}} dpr={[1,1.4]} fallback={<p>3D unavailable. Read the chapter below.</p>}>
        <SceneAssetBoundary key={take} bodyName="Moon story" fallback={<mesh><sphereGeometry /><meshStandardMaterial color="#aaa" /></mesh>}>
          <Suspense fallback={null}><Tableau index={index} paused={paused} /></Suspense>
        </SceneAssetBoundary>
      </Canvas>
      <small>3D reconstruction · compressed scale {index === 5 || index === 8 ? "· Earth ↔ Moon · Columbia schematic" : index === 4 || index === 6 || index === 7 ? "· NASA model" : "· illustrative view"}</small>
    </section>
    <article>
      <p className="eyebrow">Chapter {index + 1} / 10 · {chapter.date}</p>
      <h2 aria-live="polite">{chapter.title}</h2>
      <p>{chapter.text}</p>
      {check && <fieldset><legend>{check[0]}</legend>
        {(index%2 ? [check[2],check[1]] : [check[1],check[2]]).map(a =>
          <button key={a} aria-pressed={answer === a} onClick={() => setAnswer(a)}>{a}</button>)}
        {answer && <p role="status">{answer === check[1] ? "Correct. " : "Look again. "}{check[3]}</p>}
      </fieldset>}
      <NarrationControls compact narration={narration} speakerName="Story" onPlay={() => void narration.play(chapter.text,narration.groqVoice)} />
      {chapter.sources.map((url,i) => <a key={url} target="_blank" rel="noreferrer" href={url}>NASA source {i+1}</a>)}
      <p><small>Moon and Earth · Solar System Scope CC BY 4.0. Saturn V and Lunar Module · see Hangar for model credits. No archival footage.</small></p>
    </article>
    <footer>
      <button disabled={!index} onClick={() => jump(index-1)}>Previous</button>
      <button onClick={() => setPaused(!paused)}>{paused ? "Play scene" : "Pause scene"}</button>
      <button onClick={() => jump(index)}>Replay</button>
      {index < 9 ? <button onClick={() => jump(index+1)}>Next</button> : <button onClick={() => close(true)}>Explore Moon</button>}
    </footer>
  </dialog>;
}
