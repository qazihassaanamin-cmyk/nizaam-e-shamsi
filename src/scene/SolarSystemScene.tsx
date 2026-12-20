import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import * as THREE from "three";
import { SceneLabel } from "./SceneLabel";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { PlanetId } from "../data/planets";
import { bodies, textureUrl } from "./bodyConfig";
import { Planet, PlanetFallback } from "./Planet";
import {
  getAutomaticQuality,
  qualityProfiles,
  type QualityPreference,
  type QualityTier,
} from "./quality";
import { SceneAssetBoundary } from "./SceneAssetBoundary";

interface SolarSystemSceneProps {
  selectedId: PlanetId;
  focusedId: PlanetId | null;
  overviewRevision: number;
  qualityPreference: QualityPreference;
  zoomRequest: { direction: "in" | "out"; request: number } | null;
  showOrbitGuides: boolean;
  showBodyLabels: boolean;
  onSelect: (id: PlanetId) => void;
  onReady: () => void;
  onUnavailable: () => void;
  onPerformanceSample: (sample: { fps: number; tier: QualityTier }) => void;
}

function usePrefersReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  return prefersReducedMotion;
}

function usePageVisibility() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const updateVisibility = () => {
      setVisible(document.visibilityState === "visible");
    };
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  return visible;
}

// Fixed illustrative phases spread worlds around the Sun instead of lining
// them up. They are not ephemerides; Earth and Moon share a radial axis.
const displayPhase: Partial<Record<PlanetId, number>> = {
  mercury: -1.2, venus: 2.1, mars: -0.9, jupiter: 2.8,
  saturn: -2.25, uranus: 1.15, neptune: -0.25,
};
const bodyPhase = (id: PlanetId) => displayPhase[id] ?? 0;

function OrbitGuide({ radius }: { radius: number }) {
  const geometry = useMemo(() => {
    const points = Array.from({ length: 193 }, (_, index) => {
      const angle = (index / 192) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    });
    const segments: THREE.Vector3[] = [];
    for (let index = 0; index < points.length - 1; index += 1) {
      segments.push(points[index], points[index + 1]);
    }
    return new THREE.BufferGeometry().setFromPoints(segments);
  }, [radius]);

  return (
    <lineSegments geometry={geometry} raycast={() => null}>
      <lineBasicMaterial color="#90a5bd" transparent opacity={0.17} />
    </lineSegments>
  );
}

function MoonOrbitGuide({ earthX }: { earthX: number }) {
  const radius = useMemo(() => 0.65, []);
  const geometry = useMemo(() => {
    const points = Array.from({ length: 129 }, (_, index) => {
      const angle = (index / 128) * Math.PI * 2;
      return new THREE.Vector3(earthX + Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    }).filter((_, index) => {
      const angle = (index / 128) * Math.PI * 2;
      return angle > 0.08 && angle < Math.PI * 2 - 0.08;
    });
    const segments: THREE.Vector3[] = [];
    for (let index = 0; index < points.length - 1; index += 1) {
      segments.push(points[index], points[index + 1]);
    }
    return new THREE.BufferGeometry().setFromPoints(segments);
  }, [earthX, radius]);

  return (
    <lineSegments geometry={geometry} raycast={() => null}>
      <lineBasicMaterial color="#b9c4c8" transparent opacity={0.22} />
    </lineSegments>
  );
}

function BodyLabel({ body, onSelect, overview }: { body: (typeof bodies)[number]; onSelect?: (id: PlanetId) => void; overview: boolean }) {
  const select = useCallback(() => onSelect?.(body.id), [onSelect, body.id]);
  return (
    <SceneLabel position={[body.distance, body.radius + 0.16, 0]} className="body-scene-label" text={body.name}
      onSelect={onSelect ? select : undefined} offsetY={overview ? (body.id === "sun" || body.id === "venus" ? -17 : 17) : 0} />
  );
}

function computeOverviewCamera({
  size,
  centerX,
  span,
}: {
  size: { width: number; height: number };
  centerX: number;
  span: number;
}) {
  const aspect = Math.max(size.width / Math.max(size.height, 1), 0.3);
  const fovRad = (40 * Math.PI) / 180;
  const halfTan = Math.tan(fovRad / 2);
  const margin = 1.3;
  const length = (span * margin) / (2 * halfTan * Math.min(aspect, 2));
  const height = length * 0.3;
  const depth = Math.sqrt(Math.max(length * length - height * height, 0));
  return {
    position: new THREE.Vector3(centerX, height, depth),
    target: new THREE.Vector3(centerX, 0, 0),
  };
}

function SceneContents({
  selectedId,
  focusedId,
  overviewRevision,
  qualityPreference,
  zoomRequest,
  showOrbitGuides,
  showBodyLabels,
  onSelect,
  onReady,
  onPerformanceSample,
  pageVisible,
}: SolarSystemSceneProps & { pageVisible: boolean }) {
  const { camera, size, setDpr } = useThree();
  const controls = useRef<OrbitControlsImpl>(null);
  const orbitGuides = useRef<THREE.Group>(null);
  const cameraGoal = useRef<{ position: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const initialCameraFit = useRef(true);
  const lastZoomRequest = useRef(0);
  const performanceAccumulator = useRef({ elapsed: 0, frames: 0 });
  const isMobile = size.width < 600;
  const prefersReducedMotion = usePrefersReducedMotion();
  const [qualityTier, setQualityTier] = useState<QualityTier>(
    qualityPreference === "auto" ? "low" : qualityPreference,
  );
  const quality = qualityProfiles[qualityTier];
  const [backgroundTexturesReady, setBackgroundTexturesReady] = useState(false);
  useEffect(() => {
    // Give the initial focused body and controls a head start; lightweight
    // maps then make distant worlds identifiable during free navigation.
    const timer = window.setTimeout(() => setBackgroundTexturesReady(true), 1800);
    return () => window.clearTimeout(timer);
  }, []);
  const sphereGeometry = useMemo(
    () =>
      new THREE.SphereGeometry(
        1,
        ...quality.sphereSegments[isMobile ? "mobile" : "desktop"],
      ),
    [isMobile, quality],
  );
  const systemRadius = Math.max(...bodies.map((body) => body.distance + body.radius));
  const focusedBody = focusedId
    ? bodies.find((body) => body.id === focusedId)
    : undefined;
  const labelFocusId = focusedId ?? selectedId;
  const labelFocusBody = bodies.find((body) => body.id === labelFocusId);
  const earthBody = bodies.find((body) => body.id === "earth");
  const moonBody = bodies.find((body) => body.id === "moon");
  const earthX = earthBody ? earthBody.distance : 0;
  const minDistance = focusedBody
    ? Math.max(
        focusedBody.radius * (focusedBody.id === "saturn" ? 5.7 : 2.3),
        0.45,
      )
    : 1.4;
  const aspect = Math.max(size.width / Math.max(size.height, 1), 0.25);
  const overviewDistance = systemRadius * 1.13 / Math.sin(Math.atan(Math.tan(THREE.MathUtils.degToRad(20)) * Math.min(1, aspect)));
  const maxDistance = Math.max(78, overviewDistance * 1.15);

  useEffect(() => {
    setQualityTier(qualityPreference === "auto" ? "low" : qualityPreference);
  }, [qualityPreference]);

  useEffect(() => {
    performanceAccumulator.current = { elapsed: 0, frames: 0 };
  }, [pageVisible]);

  useEffect(() => {
    setDpr(
      Math.min(
        window.devicePixelRatio || 1,
        quality.pixelRatio[isMobile ? "mobile" : "desktop"],
      ),
    );
  }, [isMobile, quality, setDpr]);

  useEffect(() => {
    onReady();
  }, [onReady]);

  useEffect(() => {
    if (!focusedId) {
      cameraGoal.current = {
        position: new THREE.Vector3(0, overviewDistance * 0.94, overviewDistance * Math.sqrt(1 - 0.94 ** 2)),
        target: new THREE.Vector3(0, 0, 0),
      };
      return;
    }
    const body = bodies.find((item) => item.id === focusedId);
    if (body?.id === "moon") {
      const moonFocusX = (earthX + (moonBody?.distance ?? earthX)) / 2;
      const earthRadius = earthBody?.radius ?? 0;
      const moonRadius = moonBody?.radius ?? 0;
      cameraGoal.current = computeOverviewCamera({
        size,
        centerX: moonFocusX,
        span: Math.abs((moonBody?.distance ?? earthX) - earthX) + earthRadius + moonRadius,
      });
      const moonFrame = cameraGoal.current;
      const moonFrameTarget = moonFrame.target;
      const moonFrameDistance = moonFrame.position.distanceTo(moonFrameTarget);
      moonFrame.position.set(
        moonFrameTarget.x - moonFrameDistance * 0.48,
        moonFrameTarget.y + moonFrameDistance * 0.3,
        moonFrameTarget.z + moonFrameDistance * Math.sqrt(1 - 0.48 ** 2 - 0.3 ** 2),
      );
      return;
    }
    if (!body) {
      return;
    }

    const aspect = Math.max(size.width / Math.max(size.height, 1), 0.25);
    const halfTan = Math.tan(THREE.MathUtils.degToRad(20)) * Math.min(1, aspect);
    const radius = body.radius * (body.id === "saturn" ? 2.05 : 1.04);
    // The canvas is the usable viewport, not a full-screen layer under the UI.
    const distance = Math.max(radius * 1.45 / halfTan, minDistance * 1.1);
    const axis = new THREE.Vector3(0, 1, 0);
    const phase = bodyPhase(body.id);
    const target = new THREE.Vector3(body.distance, 0, 0).applyAxisAngle(axis, phase);
    // View toward the illuminated hemisphere, leaving a clear terminator.
    const direction = new THREE.Vector3(body.id === "sun" ? 0 : -0.42, 0.22, 1).normalize().applyAxisAngle(axis, phase);
    cameraGoal.current = {
      position: target.clone().addScaledVector(direction, distance),
      target,
    };
  }, [
    camera,
    focusedId,
    overviewRevision,
    size,
    minDistance,
    overviewDistance,
    earthBody?.radius,
    earthX,
    moonBody?.distance,
    moonBody?.radius,
  ]);

  useEffect(() => {
    if (
      !zoomRequest ||
      zoomRequest.request === lastZoomRequest.current ||
      !controls.current
    ) {
      return;
    }
    lastZoomRequest.current = zoomRequest.request;

    const goal = cameraGoal.current;
    const target = goal?.target ?? controls.current.target.clone();
    const position = goal?.position.clone() ?? camera.position.clone();
    const offset = position.sub(target);
    const nextDistance = THREE.MathUtils.clamp(
      offset.length() * (zoomRequest.direction === "in" ? 0.75 : 1 / 0.75),
      minDistance,
      maxDistance,
    );

    cameraGoal.current = {
      position: target.clone().add(offset.normalize().multiplyScalar(nextDistance)),
      target,
    };
  }, [camera, focusedId, maxDistance, minDistance, zoomRequest]);

  useFrame((_, delta) => {
    if (orbitGuides.current && controls.current) {
      orbitGuides.current.visible = !focusedId || camera.position.distanceTo(controls.current.target) > 5;
    }
    if (document.visibilityState === "visible") {
      const sample = performanceAccumulator.current;
      sample.elapsed += delta;
      sample.frames += 1;
      if (sample.elapsed >= 3) {
        const fps = sample.frames / sample.elapsed;
        sample.elapsed = 0;
        sample.frames = 0;
        const memory = (
          navigator as Navigator & { deviceMemory?: number }
        ).deviceMemory;
        const nextTier =
          qualityPreference === "auto"
            ? getAutomaticQuality(qualityTier, fps, {
                isMobile,
                memory,
                cores: navigator.hardwareConcurrency,
              })
            : qualityTier;
        onPerformanceSample({ fps, tier: nextTier });
        if (qualityPreference === "auto") setQualityTier(nextTier);
      }
    }

    const goal = cameraGoal.current;
    const orbitControls = controls.current;
    if (!goal || !orbitControls) return;

    if (initialCameraFit.current || prefersReducedMotion) {
      initialCameraFit.current = false;
      camera.position.copy(goal.position);
      orbitControls.target.copy(goal.target);
      orbitControls.update();
      cameraGoal.current = null;
      return;
    }

    const easing = 1 - Math.exp(-delta * 3.2);
    camera.position.lerp(goal.position, easing);
    orbitControls.target.lerp(goal.target, easing);
    orbitControls.update();

    if (camera.position.distanceTo(goal.position) < 0.025) {
      camera.position.copy(goal.position);
      orbitControls.target.copy(goal.target);
      cameraGoal.current = null;
    }
  });

  return (
    <>
      <fog attach="fog" args={["#050811", Math.max(85, overviewDistance + systemRadius), Math.max(125, overviewDistance + systemRadius * 3)]} />
      <ambientLight intensity={0.48} />
      <pointLight position={[0, 0, 0]} intensity={70} distance={45} decay={1.7} color="#fff0d6" />
      <Stars
        radius={70}
        depth={35}
        count={quality.stars[isMobile ? "mobile" : "desktop"]}
        factor={isMobile ? 0.9 : 1.2}
        saturation={0}
        fade
        speed={
          prefersReducedMotion || qualityTier === "low"
            ? 0
            : isMobile
              ? 0.04
              : 0.12
        }
      />

      {showOrbitGuides && <group ref={orbitGuides}>
        {bodies
          .filter((body) => body.id !== "sun" && body.id !== "moon")
          .map((body) => <OrbitGuide key={`orbit-${body.id}`} radius={body.distance} />)}
      </group>}
      {showOrbitGuides &&
        (!focusedId || focusedId === "earth" || focusedId === "moon") &&
        earthBody && moonBody && (
        <MoonOrbitGuide earthX={earthX} />
      )}

      {bodies.map((body) => (
        <group key={body.id} rotation={[0, bodyPhase(body.id), 0]}>
          {showBodyLabels &&
            (body.id !== "moon" || (focusedId !== null && (body.id === labelFocusId ||
              body.parentBodyId === labelFocusId ||
              labelFocusBody?.parentBodyId === body.id))) && <BodyLabel body={body} onSelect={onSelect} overview={!focusedId} />}
          {(!focusedId || backgroundTexturesReady || body.id === focusedId || body.id === "sun" ||
             body.parentBodyId === focusedId || focusedBody?.parentBodyId === body.id) ? <SceneAssetBoundary
            key={`${body.id}-${body.id === focusedId || body.id === "sun" ? qualityTier : "low"}`}
            bodyName={body.name}
            fallback={
              <PlanetFallback
                unavailable
                body={body}
                selected={body.id === focusedId}
                sphereGeometry={sphereGeometry}
                onSelect={onSelect}
              />
            }
          >
            <Suspense
              fallback={
                <PlanetFallback
                  body={body}
                  selected={body.id === focusedId}
                  sphereGeometry={sphereGeometry}
                  onSelect={onSelect}
                />
              }
            >
              <Planet
                body={body}
                selected={body.id === focusedId}
                focused={body.id === focusedId}
                qualityTier={body.id === focusedId || body.id === "sun" ? qualityTier : "low"}
                sphereGeometry={sphereGeometry}
                onSelect={onSelect}
                reducedMotion={prefersReducedMotion}
              />
            </Suspense>
          </SceneAssetBoundary> : <PlanetFallback body={body} selected={body.id === focusedId}
            sphereGeometry={sphereGeometry} onSelect={onSelect} />}
        </group>
      ))}

      <OrbitControls
        ref={controls}
        makeDefault
        enablePan
        zoomToCursor
        mouseButtons={{ LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN }}
        touches={{ ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN }}
        enableDamping={!prefersReducedMotion}
        dampingFactor={0.08}
        minDistance={minDistance}
        maxDistance={maxDistance}
        minPolarAngle={0.28}
        maxPolarAngle={Math.PI - 0.28}
        onStart={() => {
          cameraGoal.current = null;
        }}
      />
    </>
  );
}

function SceneLoading() {
  return (
    <mesh position={[0, 0, 0]}>
      <sphereGeometry args={[0.5, 24, 16]} />
      <meshBasicMaterial color="#9d794d" wireframe transparent opacity={0.15} />
    </mesh>
  );
}

function canCreateWebGLContext() {
  try {
    const canvas = document.createElement("canvas");
    const context =
      canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!context) return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function ExplorerFallback({ selectedId, focusedId, onUnavailable, onSelect }: SolarSystemSceneProps) {
  const body = bodies.find(item => item.id === (focusedId ?? selectedId)) ?? bodies[0];
  const [failed, setFailed] = useState(false);
  useEffect(() => { onUnavailable(); }, [onUnavailable]);
  useEffect(() => setFailed(false), [body.id]);
  return <div className="scene-fallback static-scene-fallback">
    <div>
      {focusedId && !failed && <img className="static-planet-map" src={textureUrl(body.texture,"512")} alt={`Illustrative ${body.name} surface map`} onError={() => setFailed(true)} />}
      {!focusedId && <div className="fallback-worlds" aria-label="2D Solar System">
        {bodies.map(world => <button key={world.id} type="button" onClick={() => onSelect(world.id)}><span aria-hidden="true" style={{backgroundImage: `url("${textureUrl(world.texture,"512")}")`}}/><strong>{world.name}</strong></button>)}
      </div>}
      <p role="status">{focusedId ? "2D surface map" : "2D view · select a world"} · 3D unavailable</p>
    </div>
  </div>;
}

export function SolarSystemScene(props: SolarSystemSceneProps) {
  const [webglAvailable] = useState(canCreateWebGLContext);
  const pageVisible = usePageVisibility();

  if (!webglAvailable) return <ExplorerFallback {...props} />;

  return (
    <SceneAssetBoundary bodyName="Solar System renderer" fallback={<ExplorerFallback {...props} />}>
    <Canvas
      className="solar-canvas"
      camera={{ position: [6.9, 10.5, 30], fov: 40, near: 0.05, far: 180 }}
      dpr={[0.75, 1.5]}
      frameloop={pageVisible ? "always" : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      fallback={<ExplorerFallback {...props} />}
      onCreated={({ gl }) => {
        gl.setClearColor("#000000", 0);
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1;
      }}
    >
      <Suspense fallback={<SceneLoading />}>
        <SceneContents {...props} pageVisible={pageVisible} />
      </Suspense>
    </Canvas>
    </SceneAssetBoundary>
  );
}
