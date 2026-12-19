import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls, Stars } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { BodyId } from "../data/moon";
import { Satellite } from "./Satellite";
import { bodies } from "./bodyConfig";
import { Planet, PlanetFallback } from "./Planet";
import type { SwipeDirection } from "../handTracking/handGestures";
import {
  getAutomaticQuality,
  qualityProfiles,
  type QualityPreference,
  type QualityTier,
} from "./quality";
import { SceneAssetBoundary } from "./SceneAssetBoundary";

interface SolarSystemSceneProps {
  selectedId: BodyId;
  frame:number;
  paused:boolean;
  guides:boolean;
  labels:boolean;
  far:boolean;
  focusedId: BodyId | null;
  qualityPreference: QualityPreference;
  zoomRequest: { direction: "in" | "out"; request: number } | null;
  orbitRequest: { direction: SwipeDirection; request: number } | null;
  onSelect: (id: BodyId) => void;
  onReady: () => void;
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

function OrbitGuide({ radius }: { radius: number }) {
  const geometry = useMemo(() => {
    const points = Array.from({ length: 193 }, (_, index) => {
      const angle = (index / 192) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    }).filter((_, index) => {
      const angle = (index / 192) * Math.PI * 2;
      return angle > 0.08 && angle < Math.PI * 2 - 0.08;
    });
    const segments: THREE.Vector3[] = [];
    for (let index = 0; index < points.length - 1; index += 1) {
      segments.push(points[index], points[index + 1]);
    }
    return new THREE.BufferGeometry().setFromPoints(segments);
  }, [radius]);

  return (
    <lineSegments geometry={geometry} raycast={() => null}>
      <lineBasicMaterial color="#90a5bd" transparent opacity={0.08} />
    </lineSegments>
  );
}

function SceneContents({
  selectedId, frame, paused, guides, labels, far,
  focusedId,
  qualityPreference,
  zoomRequest,
  orbitRequest,
  onSelect,
  onReady,
  onPerformanceSample,
  pageVisible,
}: SolarSystemSceneProps & { pageVisible: boolean }) {
  const { camera, size, setDpr } = useThree();
  const controls = useRef<OrbitControlsImpl>(null);
  const cameraGoal = useRef<{ position: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const lastZoomRequest = useRef(0);
  const lastOrbitRequest = useRef(0);
  const performanceAccumulator = useRef({ elapsed: 0, frames: 0 });
  const isMobile = size.width < 600;
  const prefersReducedMotion = usePrefersReducedMotion();
  const [qualityTier, setQualityTier] = useState<QualityTier>(
    qualityPreference === "auto" ? "low" : qualityPreference,
  );
  const quality = qualityProfiles[qualityTier];
  const sphereGeometry = useMemo(
    () =>
      new THREE.SphereGeometry(
        1,
        ...quality.sphereSegments[isMobile ? "mobile" : "desktop"],
      ),
    [isMobile, quality],
  );
  const targetX = 6.9;
  const aspect = size.width / Math.max(size.height,1);
  const overviewDistance = Math.max(7, 8.65 / (aspect * Math.tan(Math.PI / 9)));
  const focusedBody = focusedId
    ? bodies.find((body) => body.id === focusedId)
    : undefined;
  const minDistance = focusedId === "moon" ? .34 : focusedBody
    ? Math.max(
        focusedBody.radius * (focusedBody.id === "saturn" ? 5.7 : 2.3),
        0.45,
      )
    : 1.4;
  const maxDistance = Math.max(45,overviewDistance * 1.2);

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
    if (focusedId === "moon") {
      const target = new THREE.Vector3(far ? 4.52 : 4.31, 0, 0);
      const z = (far ? .66 : 1.25) / Math.min(aspect,1);
      cameraGoal.current = {target, position:target.clone().add(new THREE.Vector3(0,.04,z))};
      return;
    }
    const body = bodies.find((item) => item.id === focusedId);
    if (!body) {
      cameraGoal.current = {
        position: new THREE.Vector3(targetX, overviewDistance * .36, overviewDistance * .933),
        target: new THREE.Vector3(targetX, 0, 0),
      };
      return;
    }

    const zoomFactor = (body.id === "saturn" ? 8.4 : 5.25) / Math.min(1, aspect);
    const target = new THREE.Vector3(body.distance, 0, 0);
    cameraGoal.current = {
      position: target.clone().add(new THREE.Vector3(0, body.radius * 2, body.radius * zoomFactor)),
      target,
    };
  }, [aspect, far, focusedId, frame, overviewDistance, targetX]);

  useEffect(() => {
    if (
      !orbitRequest ||
      orbitRequest.request === lastOrbitRequest.current ||
      !controls.current
    ) {
      return;
    }
    lastOrbitRequest.current = orbitRequest.request;

    const goal = cameraGoal.current;
    const target = goal?.target.clone() ?? controls.current.target.clone();
    const offset = (goal?.position.clone() ?? camera.position.clone()).sub(target);
    const angle = orbitRequest.direction === "right" ? 0.32 : -0.32;
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), angle);
    cameraGoal.current = {
      position: target.clone().add(offset),
      target,
    };
  }, [camera, orbitRequest]);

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
    const position = goal?.position ?? camera.position.clone();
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

    if (prefersReducedMotion) {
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
      {/* Mobile uses a more distant camera to frame every planet. Keep the
          overview bodies in front of the fog instead of fading them to black. */}
      <fog attach="fog" args={["#050811", overviewDistance + 8, overviewDistance + 55]} />
      <ambientLight intensity={0.42} />
      <pointLight position={[0, 0, 0]} intensity={11} distance={52} decay={0.61} color="#fff0d6" />
      <Stars
        radius={55}
        depth={35}
        count={quality.stars[isMobile ? "mobile" : "desktop"]}
        factor={isMobile ? 2.3 : 2.9}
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

      <group visible={!focusedId || focusedId === "moon" || focusedId === "earth"}>
      <Satellite focused={focusedId === "moon"} paused={paused || prefersReducedMotion}
        far={far} guides={!focusedId && guides} tier={qualityTier} select={() => onSelect("moon")} />
      </group>
      {labels && !focusedId && bodies.map((body,i) => (
        <Html key={body.id} center position={[body.distance,0,0]} zIndexRange={[3,2]} style={{pointerEvents:"none"}}>
          <span className="orbit-label" style={{top:i%2 ? -52 : 36}}>{body.id === "earth" ? "Earth + Moon" : body.name}</span>
        </Html>
      ))}
      {!focusedId && guides && bodies.slice(1).map((body) => (
        <OrbitGuide key={`orbit-${body.id}`} radius={body.distance} />
      ))}

      {bodies.map((body) => (
        <group key={body.id} visible={!focusedId || body.id === focusedId || (focusedId === "moon" && body.id === "earth" && !far)}>
        <SceneAssetBoundary
          bodyName={body.name}
          fallback={
            <PlanetFallback
              body={body}
              selected={body.id === selectedId}
              sphereGeometry={sphereGeometry}
              onSelect={onSelect}
            />
          }
        >
          <Suspense
            fallback={
              <PlanetFallback
                body={body}
                selected={body.id === selectedId}
                sphereGeometry={sphereGeometry}
                onSelect={onSelect}
              />
            }
          >
            <Planet
              body={body}
              selected={body.id === selectedId}
              focused={body.id === focusedId}
              qualityTier={qualityTier}
              sphereGeometry={sphereGeometry}
              onSelect={onSelect}
              reducedMotion={prefersReducedMotion || paused}
            />
          </Suspense>
        </SceneAssetBoundary>
        </group>
      ))}

      <OrbitControls
        ref={controls}
        makeDefault
        target={[targetX, 0, 0]}
        enablePan={false}
        enableDamping
        onStart={() => { cameraGoal.current = null; }}
        dampingFactor={0.08}
        minDistance={minDistance}
        maxDistance={maxDistance}
        minPolarAngle={0.28}
        maxPolarAngle={Math.PI - 0.28}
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

export function SolarSystemScene(props: SolarSystemSceneProps) {
  const pageVisible = usePageVisibility();

  return (
    <Canvas
      className="solar-canvas"
      camera={{ position: [6.9, 10.5, 30], fov: 40, near: 0.1, far: 240 }}
      dpr={[0.75, 1.5]}
      frameloop={pageVisible ? "always" : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      fallback={<div className="scene-fallback" role="status">WebGL is unavailable in this browser.</div>}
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
  );
}
