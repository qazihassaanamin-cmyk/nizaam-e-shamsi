import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, Stars } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { PlanetId } from "../data/planets";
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
  selectedId: PlanetId;
  focusedId: PlanetId | null;
  qualityPreference: QualityPreference;
  zoomRequest: { direction: "in" | "out"; request: number } | null;
  orbitRequest: { direction: SwipeDirection; request: number } | null;
  onSelect: (id: PlanetId) => void;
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
  selectedId,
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
  const compactMobile = isMobile && size.height <= 800;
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
  const targetX = isMobile ? 7 : 10.1;
  const focusedBody = focusedId
    ? bodies.find((body) => body.id === focusedId)
    : undefined;
  const minDistance = focusedBody
    ? Math.max(
        focusedBody.radius * (focusedBody.id === "saturn" ? 5.7 : 2.3),
        0.45,
      )
    : 1.4;
  const maxDistance = isMobile ? 78 : 38;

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
    camera.position.set(targetX, isMobile ? 15.5 : 8.5, isMobile ? 48 : 23);
    camera.lookAt(targetX, 0, 0);
    camera.updateProjectionMatrix();
  }, [camera, isMobile, targetX]);

  useEffect(() => {
    onReady();
  }, [onReady]);

  useEffect(() => {
    const body = bodies.find((item) => item.id === focusedId);
    if (!body) {
      cameraGoal.current = {
        position: new THREE.Vector3(targetX, isMobile ? 15.5 : 8.5, isMobile ? 48 : 23),
        target: new THREE.Vector3(targetX, 0, 0),
      };
      return;
    }

    const zoomFactor = isMobile
      ? body.id === "saturn"
        ? compactMobile ? 20.5 : 18.7
        : compactMobile ? 9.5 : 8.25
      : 6.4;
    const target = new THREE.Vector3(
      body.distance + (isMobile ? 0 : body.radius * 0.8),
      isMobile
        ? body.id === "saturn"
        ? -body.radius * (compactMobile ? 2.8 : 2.25)
          : -body.radius * 1.1 - (compactMobile ? 0.1 : 0)
        : 0,
      0,
    );
    cameraGoal.current = {
      position: target.clone().add(new THREE.Vector3(0, body.radius * 2, body.radius * zoomFactor)),
      target,
    };
  }, [camera, compactMobile, focusedId, isMobile, targetX]);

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
      <fog attach="fog" args={["#050811", isMobile ? 70 : 34, isMobile ? 120 : 70]} />
      <ambientLight intensity={0.22} />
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

      {!focusedId && bodies.slice(1).map((body) => (
        <OrbitGuide key={`orbit-${body.id}`} radius={body.distance} />
      ))}

      {bodies.map((body) => (
        <SceneAssetBoundary
          key={body.id}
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
              reducedMotion={prefersReducedMotion}
            />
          </Suspense>
        </SceneAssetBoundary>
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
      camera={{ position: [6.9, 10.5, 30], fov: 40, near: 0.1, far: 120 }}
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
