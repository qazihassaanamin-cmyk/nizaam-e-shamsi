import { Suspense, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { SceneAssetBoundary } from "./SceneAssetBoundary";
import type { QualityTier } from "./quality";

function Surface({tier}: {tier:QualityTier}) {
  const map = useTexture("/assets/textures/" + ({low:"512",balanced:"1k",high:"2k"})[tier] + "_moon.jpg");
  map.colorSpace = THREE.SRGBColorSpace;
  return <meshStandardMaterial map={map} roughness={1} />;
}

export function Satellite({ focused, paused, far, guides, tier, select }: {
  focused:boolean; paused:boolean; far:boolean; guides:boolean; tier:QualityTier; select:()=>void;
}) {
  const pivot = useRef<THREE.Group>(null);
  const ball = useRef<THREE.Mesh>(null);
  useFrame((_,delta) => {
    if (!pivot.current || !ball.current) return;
    if (!paused && !focused) pivot.current.rotation.z += Math.min(delta,.1) * .18;
    if (focused) pivot.current.rotation.z = 0;
    ball.current.rotation.y = focused ? (far ? 1 : -1) * Math.PI / 2 : Math.PI;
  });
  const fallback = <meshStandardMaterial color="#bdb7ac" roughness={1} />;
  return <group position={[3.9,0,0]}>
    {guides && <mesh raycast={() => null}>
      <ringGeometry args={[.612,.628,96]} />
      <meshBasicMaterial color="#acceef" transparent opacity={.36} side={THREE.DoubleSide} />
    </mesh>}
    <group ref={pivot} rotation={[0,0,1.05]}>
      <mesh ref={ball} position={[.62,0,0]} onClick={e => {e.stopPropagation();select()}}>
        <sphereGeometry args={[.13,48,32]} />
        <SceneAssetBoundary key={tier} bodyName="Moon" fallback={fallback}>
          <Suspense fallback={fallback}><Surface tier={focused ? tier : "low"} /></Suspense>
        </SceneAssetBoundary>
      </mesh>
    </group>
  </group>;
}
