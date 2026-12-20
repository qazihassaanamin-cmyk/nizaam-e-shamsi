import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Stars, useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { SceneLabel } from "../scene/SceneLabel";
import { ArchivePhotos } from "./ArchivePhotos";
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
  onBack?: () => void;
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

function StoryMoon({ radius = 1.42 }: { radius?: number }) {
  const texture = useTexture("/assets/textures/1k_moon.jpg");
  texture.colorSpace = THREE.SRGBColorSpace;
  return (
    <mesh position={[2.1, -0.05, 0]} rotation={[0.08, -0.6, 0]}>
      <sphereGeometry args={[radius, 64, 48]} />
      <meshStandardMaterial map={texture} roughness={1} />
    </mesh>
  );
}

function StoryMoonFallback({ radius = 1.42 }: { radius?: number }) {
  return (
    <mesh position={[2.1, -0.05, 0]} rotation={[0.08, -0.6, 0]}>
      <sphereGeometry args={[radius, 48, 36]} />
      <meshStandardMaterial color="#777a78" roughness={1} />
    </mesh>
  );
}

// Original schematic CSM: silver service module, tapered command capsule,
 // dark SPS engine bell, radiator bays, RCS clusters and antenna.
function OriginalColumbiaApproximation({ position = [0, 0, 0] as [number, number, number], scale = 1 }: { position?: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <group rotation={[0.08, -0.18, 0.08]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[.32,.32,1.02,32]} />
          <meshStandardMaterial color="#a8b1b7" metalness={.38} roughness={.52} />
        </mesh>
        {[0,1,2,3,4,5].map(i => <group key={i} rotation={[i*Math.PI/3,0,0]}>
          <mesh position={[-.04,.326,0]}><boxGeometry args={[.67,.018,.23]} /><meshStandardMaterial color={i%2 ? "#737d84" : "#d1d6d6"} roughness={.63} metalness={.18} /></mesh>
          <mesh position={[.43,.36,0]}><boxGeometry args={[.13,.12,.13]} /><meshStandardMaterial color="#414a50" roughness={.67} /></mesh>
          <mesh position={[.43,.43,0]}><cylinderGeometry args={[.026,.03,.07,8]} /><meshStandardMaterial color="#b8bfc0" roughness={.6} /></mesh>
        </group>)}
        <mesh position={[.50,0,0]} rotation={[0,0,-Math.PI/2]}><cylinderGeometry args={[.32,.32,.065,32]} /><meshStandardMaterial color="#44454a" roughness={.7} /></mesh>
        <mesh position={[.79,0,0]} rotation={[0,0,-Math.PI/2]}><cylinderGeometry args={[.083,.32,.51,32]} /><meshStandardMaterial color="#d1cec5" metalness={.28} roughness={.48} /></mesh>
        <mesh position={[1.065,0,0]} rotation={[0,0,-Math.PI/2]}><cylinderGeometry args={[.065,.083,.06,16]} /><meshStandardMaterial color="#a4afb6" roughness={.55} /></mesh>
        {[-1,1].map(side => <mesh key={side} position={[.80,.128,side*.172]} rotation={[side*.3,0,-.45]}><boxGeometry args={[.115,.065,.018]} /><meshStandardMaterial color="#283c4a" roughness={.32} /></mesh>)}
        <mesh position={[-.71,0,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.29,.11,.39,32,1,true]} /><meshStandardMaterial color="#3d4447" metalness={.18} roughness={.75} side={THREE.DoubleSide} /></mesh>
        <mesh position={[-.91,0,0]} rotation={[0,0,Math.PI/2]}><torusGeometry args={[.285,.022,8,32]} /><meshStandardMaterial color="#8c9090" roughness={.65} /></mesh>
        <group position={[-.45,-.39,.2]} rotation={[.5,.35,.25]}>
          <mesh><cylinderGeometry args={[.024,.024,.3,8]} /><meshStandardMaterial color="#b9bec0" /></mesh>
          <mesh position={[0,-.18,0]} rotation={[Math.PI/2,0,0]}><sphereGeometry args={[.16,20,12,0,Math.PI*2,0,Math.PI/3]} /><meshStandardMaterial color="#b2bcc4" roughness={.6} side={THREE.DoubleSide} /></mesh>
        </group>
      </group>
    </group>
  );
}

function ApolloLunarModuleApproximation({ position = [0, 0, 0] as [number,number,number], ascentOnly = false }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.25, 0]} castShadow>
        <boxGeometry args={[.75,.65,.66]} />
        <meshStandardMaterial color="#b8b7b1" roughness={.7} />
      </mesh>
      <mesh position={[0,.35,.34]} castShadow>
        <boxGeometry args={[.5,.22,.03]} />
        <meshStandardMaterial color="#253542" roughness={.4} />
      </mesh>
      {!ascentOnly && <>
        <mesh position={[0,-.25,0]} castShadow>
          <cylinderGeometry args={[.52,.58,.42,8]} />
          <meshStandardMaterial color="#b9934e" metalness={.35} roughness={.55} />
        </mesh>
        {[0, Math.PI/2, Math.PI, Math.PI*1.5].map(angle => (
          <group key={angle} rotation={[0,angle,0]}>
            <mesh position={[.68,-.58,0]} rotation={[0,0,.65]} castShadow>
              <cylinderGeometry args={[.035,.035,.78,8]} />
              <meshStandardMaterial color="#cbbc9a" roughness={.6} />
            </mesh>
            <mesh position={[.92,-.93,0]} castShadow>
              <cylinderGeometry args={[.17,.2,.08,16]} />
              <meshStandardMaterial color="#cbbc9a" roughness={.7} />
            </mesh>
          </group>
        ))}
      </>}
      <SceneLabel position={[0,1.0,0]} className="story-fallback-label" text="Schematic lunar module" />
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
    <group position={[0, 0, 0]} rotation={[0, 0, -0.08]}>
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
  const { scene } = useGLTF("/assets/rockets/saturn-v.glb", "/assets/decoders/draco/");
  const normalized = useMemo(() => normalizeModel(scene, 4.7), [scene]);
  return <primitive object={normalized} />;
}

function LunarModuleModel({ airborne = false }: { airborne?: boolean }) {
  const { scene } = useGLTF("/assets/spacecraft/apollo-lunar-module.glb", "/assets/decoders/draco/");
  const normalized = useMemo(() => normalizeModel(scene, 2.55), [scene]);
  const minY = useMemo(() => new THREE.Box3().setFromObject(normalized).min.y, [normalized]);
  return <group position={[0, -.98 - minY + (airborne ? 1.1 : 0), 0]} rotation={[0,.24,0]}><primitive object={normalized} /></group>;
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
  clone.traverse(object => { if (object instanceof THREE.Mesh) { object.castShadow = true; object.receiveShadow = true; } });
  return clone;
}

function EarthMarker({ textured = true }: { textured?: boolean }) {
  return <group position={[-2.55,-.12,0]}>
    <mesh><sphereGeometry args={[.72,48,32]} /><meshStandardMaterial color="#356da1" roughness={.88} /></mesh>
    {textured && <Suspense fallback={null}><EarthSurface /></Suspense>}
    {!textured && <SceneLabel position={[0,.92,0]} className="story-fallback-label" text="Earth map unavailable" />}
    <mesh scale={1.025}><sphereGeometry args={[.72,32,24]} /><meshBasicMaterial color="#79bbec" transparent opacity={.09} side={THREE.BackSide} depthWrite={false} /></mesh>
    <SceneLabel position={[0,-.9,0]} className="body-scene-label" text="Earth" />
  </group>;
}

function EarthSurface() {
  const map=useTexture("/assets/textures/1k_earth_daymap.jpg");
  map.colorSpace=THREE.SRGBColorSpace;
  return <mesh rotation={[.1,-.7,-.15]}><sphereGeometry args={[.725,48,32]} /><meshStandardMaterial map={map} roughness={.82} emissiveMap={map} emissive="#ffffff" emissiveIntensity={.15} /></mesh>;
}

function orbitPosition(t: number, radius = 1.94) {
  const angle=Math.PI*2*t;
  return new THREE.Vector3(2.1+radius*Math.cos(angle), -.05+radius*.65*Math.sin(angle), radius*.76*Math.sin(angle));
}

function travelCurve(returnRoute = false) {
  const points = [
    new THREE.Vector3(-1.83,.18,0),
    new THREE.Vector3(-1.05,.81,.08),
    new THREE.Vector3(-.1,1.16,.21),
    orbitPosition(.34,1.25),
  ];
  if (returnRoute) points.reverse();
  return new THREE.CatmullRomCurve3(points);
}

function RouteLine({ returnRoute = false }: { returnRoute?: boolean }) {
  const geometry = useMemo(() => new THREE.BufferGeometry().setFromPoints(travelCurve(returnRoute).getPoints(96).flatMap((point,i,points)=>i===0?[]:[points[i-1],point])), [returnRoute]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <lineSegments geometry={geometry} raycast={() => null}><lineBasicMaterial color="#e4c18b" transparent opacity={.8} /></lineSegments>;
}

function LunarOrbitGuide({ radius = 1.94 }: { radius?: number }) {
  const geometry=useMemo(() => new THREE.BufferGeometry().setFromPoints(Array.from({length:128},(_,i)=>[orbitPosition(i/128,radius),orbitPosition((i+1)/128,radius)]).flat()),[radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <lineSegments geometry={geometry} raycast={() => null}><lineBasicMaterial color="#8eb9c4" transparent opacity={.72} /></lineSegments>;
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

function LunarTerrain() {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(28,28,112,112);
    const p = g.attributes.position;
    const colors = [];
    for (let i=0; i<p.count; i++) {
      const x=p.getX(i), y=p.getY(i);
      const noise=Math.sin(x*3.6+y*2.4)*Math.cos(y*4.5-x)*.036 + Math.sin(x*10.3+y*7.1)*.025;
      const crater = Math.exp(-((x-3.5)**2+(y+2.8)**2)*1.6)*.34 + Math.exp(-((x+4)**2+(y-1.5)**2)*.7)*.3;
      p.setZ(i, noise-crater);
      const grey=.27 + (Math.sin(x*11.3+y*9.2)*Math.cos(y*8.1-x*5.5)+1)*.037;
      colors.push(grey,grey*.99,grey*.95);
    }
    g.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
    g.computeVertexNormals();
    return g;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} position={[0,-1,0]} rotation={[-Math.PI/2,0,0]} receiveShadow><meshStandardMaterial vertexColors roughness={1} /></mesh>;
}

function MissionCamera({ scene, resetRevision }: { scene: StoryScene; resetRevision: number }) {
  const { camera, size } = useThree();
  const controls = useRef<React.ComponentRef<typeof OrbitControls>>(null);
  const surface = scene === "lunar-landing" || scene === "eagle-descent" || scene === "surface-work";
  useEffect(() => {
    const target = new THREE.Vector3(0,0,0);
    const offset = new THREE.Vector3(.2,1.1,8.3);
    if (surface) {
      target.set(0,scene === "eagle-descent" ? .7 : .22,0);
      offset.set(3.9,2.3,5.5);
    } else if (scene === "saturn-v-launch") {
      offset.set(2.3,1.1,9.8);
    } else if (scene === "lunar-orbit" || scene === "crewed-orbit") {
      target.set(2.1,0,0); offset.set(.3,1.3,7.5);
    } else if (scene === "translunar-route") {
      target.set(.05,.15,0); offset.set(.1,.6,8.5);
    } else if (scene === "ascent-rendezvous") {
      target.set(.6,.45,0); offset.set(.5,1.2,8);
    } else if (scene === "earth-return") {
      target.set(-.6,.2,0); offset.set(.2,1.2,7.5);
    }
    const aspect = size.width / Math.max(size.height,1);
    offset.multiplyScalar(Math.max(1,(scene === "translunar-route" ? 1.12 : .95)/Math.max(aspect,.35)));
    camera.position.copy(target).add(offset);
    camera.lookAt(target);
    if (controls.current) { controls.current.target.copy(target); controls.current.update(); }
  }, [camera,scene,size.width,size.height,surface,resetRevision]);
  return <OrbitControls ref={controls} makeDefault enablePan={false} minDistance={3.4} maxDistance={25} maxPolarAngle={surface ? Math.PI/2-.04 : Math.PI-.1} enableDamping={!window.matchMedia("(prefers-reduced-motion: reduce)").matches} />;
}

const motionStages = new Set<StoryScene>(["saturn-v-launch", "translunar-route", "lunar-orbit", "crewed-orbit", "eagle-descent", "ascent-rendezvous", "earth-return"]);

function MissionMotion({ scene, run, onComplete, children }: { scene: StoryScene; run: number; onComplete: (run: number) => void; children: ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const elapsed = useRef(0);
  const plume = useRef<THREE.Group>(null);
  const reduced = useRef(false);
  const transitCurve = useMemo(() => travelCurve(scene === "earth-return"), [scene]);
  useEffect(() => {
    elapsed.current = 0;
    group.current?.position.set(0,0,0);
    group.current?.rotation.set(0,0,0);
    if (plume.current) plume.current.visible = false;
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, [run, scene]);
  useFrame((_, delta) => {
    if (!group.current || !run || reduced.current || document.hidden || elapsed.current >= 4.5) return;
    elapsed.current = Math.min(4.5, elapsed.current + Math.min(delta, .1));
    const t = THREE.MathUtils.smoothstep(elapsed.current / 4.5, 0, 1);
    if (scene === "saturn-v-launch") {
      group.current.position.y = -0.4 + t * 1.05;
      if (plume.current) {
        plume.current.visible = elapsed.current < 4.5;
        plume.current.scale.y = .65 + .35 * t;
      }
    }
    if (scene === "eagle-descent") group.current.position.y = -1.1 * t;
    if (scene === "translunar-route") {
      const point = transitCurve.getPoint(t);
      group.current.position.copy(point).sub(transitCurve.getPoint(.52));
    }
    if (scene === "lunar-orbit" || scene === "crewed-orbit") {
      group.current.position.copy(orbitPosition(.32+t)).sub(orbitPosition(.32));

    }
    if (scene === "ascent-rendezvous") group.current.position.set(-.9 + t * .9, -.65 + t * .65, 0);
    if (scene === "earth-return") group.current.position.copy(transitCurve.getPoint(t)).sub(transitCurve.getPoint(.52));
    if (elapsed.current >= 4.5) onComplete(run);
  });
  return <group ref={group}>{children}
    {scene === "saturn-v-launch" && <group ref={plume} visible={false} position={[0,-2.5,0]} rotation={[0,0,Math.PI]}>
      <mesh position={[0,.24,0]}><coneGeometry args={[.25,.75,20]} /><meshBasicMaterial color="#ffd18b" transparent opacity={.55} depthWrite={false} /></mesh>
      <mesh position={[0,.1,0]}><coneGeometry args={[.12,.4,16]} /><meshBasicMaterial color="#fff1c8" /></mesh>
    </group>}
  </group>;
}

function StorySceneContent({ scene, motionRun, cameraRevision, onMotionComplete }: { scene: StoryScene; motionRun: number; cameraRevision: number; onMotionComplete: (run: number) => void }) {
  const surface = scene === "lunar-landing" || scene === "eagle-descent" || scene === "surface-work";
  const usesMoon = !surface && scene !== "saturn-v-launch" && scene !== "earth-return";
  const orbitScene = scene === "lunar-orbit" || scene === "lunar-mapping" || scene === "crewed-orbit" || scene === "rehearsal" || scene === "translunar-route" || scene === "ascent-rendezvous";
  const routeScene = scene === "translunar-route" || scene === "earth-return";
  const showSaturnV = scene === "saturn-v-launch";
  const showLunarModule = scene === "rehearsal" || surface;
  const showRoboticProbe = scene === "robotic-flyby" || scene === "far-side-imaging" || scene === "ranger-imaging" || scene === "robotic-landing" || scene === "lunar-mapping";
  const returnRoute = scene === "ascent-rendezvous" || scene === "earth-return";

  return (
    <>
      <color attach="background" args={[surface ? "#000000" : showSaturnV ? "#477b9c" : "#040811"]} />
      <ambientLight intensity={surface ? .22 : .42} />
      <directionalLight position={surface ? [-5, 4, 2.7] : [-4, 3.5, 5]} intensity={surface ? 3.1 : 1.65} color="#fff5e3"
        castShadow={surface} shadow-mapSize={[1024,1024]} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-bias={-.0005} />
      {!surface && !showSaturnV && <Stars radius={36} depth={22} count={330} factor={1.2} saturation={0} fade speed={0} />}
      {surface && <LunarTerrain />}
      {usesMoon && (
        <StoryModelBoundary name="Moon texture" fallback={<StoryMoonFallback radius={scene === "translunar-route" ? .87 : 1.42} />}>
          <Suspense fallback={<StoryMoonFallback radius={scene === "translunar-route" ? .87 : 1.42} />}>
            <StoryMoon radius={scene === "translunar-route" ? .87 : 1.42} />
          </Suspense>
        </StoryModelBoundary>
      )}
      {(scene === "moon-observation" || scene === "earth-return" || routeScene) && <StoryModelBoundary name="Earth texture" fallback={<EarthMarker textured={false} />}><EarthMarker /></StoryModelBoundary>}
      {showRoboticProbe && <RoboticProbe style={scene === "robotic-landing" ? 1 : scene === "ranger-imaging" ? 2 : 0} />}
      {showSaturnV && <mesh position={[0,-2.82,0]}><cylinderGeometry args={[2.6,2.8,.14,48]} /><meshStandardMaterial color="#54616a" roughness={.95} /></mesh>}
      {showSaturnV && (
        <MissionMotion scene={scene} run={motionRun} onComplete={onMotionComplete}><StoryModelBoundary name="Saturn V" fallback={<SaturnVApproximation />}>
          <Suspense fallback={<SaturnVApproximation />}>
            <SaturnVModel />
          </Suspense>
        </StoryModelBoundary></MissionMotion>
      )}

      {showLunarModule && (
        <MissionMotion scene={scene} run={motionRun} onComplete={onMotionComplete}><StoryModelBoundary name="Apollo Lunar Module" fallback={<ApolloLunarModuleApproximation position={[0,scene === "eagle-descent" ? 1.1 : 0,0]} />}>
          <Suspense fallback={<ApolloLunarModuleApproximation position={[0,scene === "eagle-descent" ? 1.1 : 0,0]} />}>
            <LunarModuleModel airborne={scene === "eagle-descent"} />
          </Suspense>
        </StoryModelBoundary></MissionMotion>
      )}
      {(scene === "crewed-orbit" || scene === "lunar-orbit") && (
        <MissionMotion scene={scene} run={motionRun} onComplete={onMotionComplete}><OriginalColumbiaApproximation position={orbitPosition(.32).toArray()} scale={.51} /></MissionMotion>
      )}
      {scene === "rehearsal" && <OriginalColumbiaApproximation position={[0.2,1.65,.1]} scale={.64} />}
      {scene === "translunar-route" && <MissionMotion scene={scene} run={motionRun} onComplete={onMotionComplete}><OriginalColumbiaApproximation position={travelCurve().getPoint(.52).toArray()} scale={.50} /></MissionMotion>}
      {scene === "earth-return" && <MissionMotion scene={scene} run={motionRun} onComplete={onMotionComplete}>
        <group position={travelCurve(true).getPoint(.52).toArray()} scale={.72} rotation={[.2,0,-.7]}>
          <mesh><cylinderGeometry args={[.1,.48,.65,32]} /><meshStandardMaterial color="#bbc6ca" metalness={.4} roughness={.5} /></mesh>
          <mesh position={[0,-.34,0]}><cylinderGeometry args={[.48,.44,.06,32]} /><meshStandardMaterial color="#3b3027" roughness={.9} /></mesh>
        </group>
      </MissionMotion>}
      {scene === "ascent-rendezvous" && <OriginalColumbiaApproximation position={[0.45,0.82,0.15]} scale={.65} />}
      {scene === "ascent-rendezvous" && <MissionMotion scene={scene} run={motionRun} onComplete={onMotionComplete}><ApolloLunarModuleApproximation ascentOnly position={[-.65,.82,.1]} /></MissionMotion>}
      {orbitScene && <LunarOrbitGuide radius={scene === "translunar-route" ? 1.25 : 1.94} />}
      {usesMoon && <SceneLabel position={[2.1,scene === "translunar-route" ? -1.15 : -1.68,0]} className="body-scene-label" text="Moon" />}
      {routeScene && <RouteLine returnRoute={returnRoute} />}
      {scene === "surface-work" && <group position={[1.15,-.05,.65]}><SurfaceScienceMarker /></group>}
      {scene === "robotic-landing" && <SurfaceScienceMarker />}
      {scene === "science-legacy" && <SurfaceScienceMarker />}
      {scene === "far-side-imaging" && (
        <mesh position={[1.15, 0.38, 0.04]} rotation={[0, 0, -0.25]}>
          <planeGeometry args={[0.92, 0.62]} />
          <meshBasicMaterial color="#718396" transparent opacity={0.34} side={THREE.DoubleSide} />
        </mesh>
      )}
      <MissionCamera scene={scene} resetRevision={cameraRevision} />
    </>
  );
}

function StoryVisualFallback({ onUnavailable }: { onUnavailable?: () => void }) {
  useEffect(() => { onUnavailable?.(); }, [onUnavailable]);
  return (
    <div className="moon-story-webgl-fallback" role="status">
      <span className="moon-story-fallback-moon" aria-hidden="true" />
      <p>3D rendering is unavailable in this browser. The sourced timeline and full story transcript remain available.</p>
    </div>
  );
}

function StoryVisual({ event, view }: { event: StoryEvent; view: StoryView }) {
  const [motionRequest, setMotionRequest] = useState<{ eventId: string; run: number; complete: boolean } | null>(null);
  const [cameraRevision, setCameraRevision] = useState(0);
  const [rendererReady, setRendererReady] = useState(false);
  const [visible, setVisible] = useState(() => !document.hidden);
  const unavailable = useCallback(() => setRendererReady(false), []);
  const onMotionComplete = useCallback((run: number) => {
    setMotionRequest(current => current && current.eventId === event.id && current.run === run
      ? { ...current, complete: true } : current);
  }, [event.id]);
  useEffect(() => {
    const changed = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", changed);
    return () => document.removeEventListener("visibilitychange", changed);
  }, []);
  const motionRun = motionRequest?.eventId === event.id ? motionRequest.run : 0;
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const changed = () => { setReducedMotion(query.matches); if (query.matches) setMotionRequest(null); };
    query.addEventListener("change", changed);
    return () => query.removeEventListener("change", changed);
  }, []);
  useEffect(() => { setMotionRequest(null); }, [event.id]);
  useEffect(() => {
    if (view === "archival-record") { setMotionRequest(null); setRendererReady(false); }
  }, [view]);
  return (
    <section className="moon-story-visual" aria-label={`${event.title} visual reconstruction`}>
      <div className="moon-story-visual-heading">
        <div>
          <span className="moon-story-visual-kicker">{event.date}</span>
          <h2>{event.title}</h2>
        </div>
        {view === "reconstruction"
          ? <button className="story-reset-view" type="button" disabled={!rendererReady} onClick={() => setCameraRevision(revision => revision + 1)}>Reset view</button>
          : <span className="moon-story-visual-label">Archival source record</span>}
      </div>
      {view === "reconstruction" ? (
        <>
        <div className={`moon-story-canvas-wrap scene-${event.scene}`}>
          <StoryModelBoundary name="Story renderer" fallback={<StoryVisualFallback onUnavailable={unavailable} />}>
          <Canvas
            frameloop={visible ? "always" : "never"}
            shadows={["lunar-landing","eagle-descent","surface-work"].includes(event.scene)}
            camera={{ position: [0.2, 1.55, 8.6], fov: 42, near: 0.1, far: 100 }}
            dpr={[0.8, 1.3]}
            fallback={<StoryVisualFallback onUnavailable={unavailable} />}
            gl={{ antialias: true, alpha: false, powerPreference: "low-power" }}
            onCreated={({ gl }) => {
              gl.outputColorSpace = THREE.SRGBColorSpace;
              gl.toneMapping = THREE.ACESFilmicToneMapping;
              gl.toneMappingExposure = 0.96;
              setRendererReady(true);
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
              <StorySceneContent key={event.id} scene={event.scene} motionRun={motionRun} cameraRevision={cameraRevision} onMotionComplete={onMotionComplete} />
            </Suspense>
          </Canvas>
          </StoryModelBoundary>
          <div className="moon-story-scene-note" aria-live="polite">
            {event.scene === "translunar-route" || event.scene === "ascent-rendezvous" || event.scene === "earth-return"
              ? "Sourced route illustration · compressed · not telemetry"
              : "Newly created 3D reconstruction · not archival footage"}
          </div>
          {event.scene === "earth-return" && <div className="moon-story-model-notes"><span>Command module · simplified return capsule</span><span>Illustrative route, not re-entry telemetry</span></div>}
          {event.scene === "saturn-v-launch" && (
            <div className="moon-story-model-notes">
              <span>Saturn V · NASA/Michael D. Carbajal model; schematic rocket used if unavailable</span>
              <span>Illustrative daylight launch pad and exhaust · not archival footage</span>
            </div>
          )}
          {event.scene === "crewed-orbit" || event.scene === "lunar-orbit" || event.scene === "rehearsal" || event.scene === "translunar-route" || event.scene === "ascent-rendezvous" ? (
            <div className="moon-story-model-notes">
              <span>Columbia · original project Command/Service Module approximation</span>
              <span>Not a NASA model or exact mission configuration</span>
            </div>
          ) : null}
          {event.scene === "rehearsal" || event.scene === "eagle-descent" || event.scene === "lunar-landing" || event.scene === "surface-work" ? (
            <div className="moon-story-model-notes">
              <span>General Apollo Lunar Module model · NASA/Michael D. Carbajal</span>
              <span>Illustrative terrain and configuration · schematic model if unavailable</span>
            </div>
          ) : null}
        </div>
        {motionStages.has(event.scene) && <div className="mission-motion-controls">
          <span role="status">{reducedMotion ? "Reduced motion · static reconstruction" : !rendererReady ? "3D motion unavailable" : motionRun ? (motionRequest?.complete ? "Illustration complete · replay anytime" : "Playing compressed illustration…") : "Compressed illustration · not true scale or telemetry"}</span>
          <button type="button" disabled={reducedMotion || !rendererReady} onClick={() => setMotionRequest({ eventId: event.id, run: motionRun + 1, complete: false })}>{motionRun ? "Replay animation" : "Animate stage"}</button>
        </div>}
        </>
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
      <p className="moon-story-archival-eyebrow">Official archival records</p>
      <h3>Consult the original mission records</h3>
      <p>
        Consult the agency records below. Verified NASA photographs are separately identified as archive material; 3D reconstructions are not archival imagery.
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

export function MoonStoryMode({
  narration,
  onClose,
  onBack,
  onNarrationPlay,
}: MoonStoryModeProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const storyMainRef = useRef<HTMLDivElement>(null);
  const chapterScrollRef = useRef<HTMLDivElement>(null);
  const stageColumnRef = useRef<HTMLDivElement>(null);
  const apolloEvents = lunarStoryEvents.filter(event => event.chapterId >= 5 && event.chapterId <= 9);
  const [activeEventId, setActiveEventId] = useState("apollo-11-launch");
  const [view, setView] = useState<StoryView>("reconstruction");
  const [panelOpen, setPanelOpen] = useState(() => !window.matchMedia("(max-width: 680px)").matches);
  const activeEvent = lunarStoryEventById[activeEventId] ?? lunarStoryEvents[0];
  const activeChapter = lunarStoryChapters.find((chapter) => chapter.id === activeEvent.chapterId) ?? lunarStoryChapters[0];
  const isApollo = activeEvent.chapterId >= 5 && activeEvent.chapterId <= 9;
  const sequence = isApollo ? apolloEvents : lunarStoryEvents;
  const activeIndex = sequence.findIndex(event => event.id === activeEvent.id);
  const chapterEvents = activeChapter.eventIds
    .map((eventId) => lunarStoryEventById[eventId])
    .filter(Boolean);
  const transcript = chapterEvents.map((event) => `${event.date}. ${event.narration}`).join("\n\n");
  const narrationRunning = narration.status === "speaking" || narration.status === "loading";
  const matchingNarration = narration.transcript === activeEvent.narration;
  useEffect(() => {
    // Make each stage start at the reconstruction, not at the previous
    // chapter's archive or transcript scroll position.
    storyMainRef.current?.scrollTo({ top: 0, behavior: "instant" });
    chapterScrollRef.current?.scrollTo({ top: 0, behavior: "instant" });
    stageColumnRef.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [activeEventId]);
  const caption = matchingNarration && narration.caption
    ? narration.caption
    : activeEvent.narration;

  useEffect(() => {
    closeRef.current?.focus();
    const handleDialogKeys = (event: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return;
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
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
  const goToOffset = (offset: number) => {
    const next = sequence[activeIndex + offset];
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
          <p className="moon-story-eyebrow">Mission story · July 1969</p>
          <h1 id="moon-story-title">Apollo 11 · Journey to the Moon</h1>
        </div>
        <div className="moon-story-header-actions">
          {onBack && <button type="button" className="moon-story-return" onClick={onBack}>Back to museum</button>}
          <button ref={closeRef} type="button" className="moon-story-exit" onClick={onClose} aria-label="Exit story and return to exploration">
            <span aria-hidden="true">×</span>
            <span>Exit to Explore</span>
          </button>
        </div>
      </header>

      <div className="apollo-progress">
        <div><strong>{isApollo ? `Stage ${activeIndex + 1} of ${apolloEvents.length}` : "Lunar history"}</strong><span>{activeEvent.title}</span></div>
        <progress value={activeIndex + 1} max={sequence.length} aria-label="Story progress" />
        <label className="moon-history-picker">Mission stage
          <select value={activeEvent.id} onChange={e => selectEvent(lunarStoryEventById[e.currentTarget.value])}>
            <optgroup label="Apollo 11">{apolloEvents.map(event => <option key={event.id} value={event.id}>{event.title}</option>)}</optgroup>
            <optgroup label="Earlier lunar history & legacy">{lunarStoryEvents.filter(event => event.chapterId < 5 || event.chapterId > 9).map(event => <option key={event.id} value={event.id}>{event.title}</option>)}</optgroup>
          </select>
        </label>
      </div>

      <div ref={storyMainRef} className="moon-story-main">
        <div ref={stageColumnRef} className="moon-story-stage-column">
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
          <ArchivePhotos key={activeEvent.id} eventId={activeEvent.id} />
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
          <div ref={chapterScrollRef} className="moon-story-chapter-scroll">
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

      <div className="moon-story-playback" role="toolbar" aria-label="Story playback controls">
        <button type="button" onClick={() => goToOffset(-1)} disabled={activeIndex === 0} aria-label="Previous story event">Previous</button>
        <button type="button" className="moon-story-play" onClick={narrationRunning ? narration.pause : narration.status === "paused" ? narration.resume : playCurrent} disabled={narration.status === "loading"} aria-label={narrationRunning ? "Pause story narration" : narration.status === "paused" ? "Resume story narration" : "Play story narration"}>
          {narrationRunning ? "Pause" : narration.status === "paused" ? "Resume" : "Play narration"}
        </button>
        <button type="button" onClick={replayCurrent} aria-label="Replay narration for this event">Replay audio</button>
        <button className="apollo-next" type="button" onClick={() => activeIndex === sequence.length - 1 ? onClose() : goToOffset(1)} aria-label={activeIndex === sequence.length - 1 ? "Finish story and return to Explore" : "Next story event"}>{activeIndex === sequence.length - 1 ? "Finish" : "Next →"}</button>
      </div>
      <p className="moon-story-provenance-note">Historical claims link to NASA sources. Reconstructions and compressed movement are illustrative, not true scale or telemetry.</p>
    </section>
  );
}
