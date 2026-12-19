import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import type { ThreeEvent } from "@react-three/fiber";
import type { PlanetId } from "../data/planets";
import { textureUrl, type BodyConfig } from "./bodyConfig";

interface PlanetProps {
  body: BodyConfig;
  selected: boolean;
  sphereGeometry: THREE.SphereGeometry;
  onSelect: (id: PlanetId) => void;
  reducedMotion?: boolean;
}

function FresnelShell({
  radius,
  color,
  opacity,
}: {
  radius: number;
  color: string;
  opacity: number;
}) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: new THREE.Color(color) },
          uOpacity: { value: opacity },
        },
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vViewPosition;
          void main() {
            vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vViewPosition = -viewPosition.xyz;
            gl_Position = projectionMatrix * viewPosition;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform float uOpacity;
          varying vec3 vNormal;
          varying vec3 vViewPosition;
          void main() {
            float rim = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewPosition)), 0.0), 2.4);
            gl_FragColor = vec4(uColor, rim * uOpacity);
            #include <colorspace_fragment>
          }
        `,
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        toneMapped: false,
      }),
    [color, opacity],
  );

  return (
    <mesh scale={radius * 1.015} material={material} raycast={() => null}>
      <sphereGeometry args={[1, 48, 32]} />
    </mesh>
  );
}

function EarthDaySurface({
  map,
  geometry,
  radius,
}: {
  map: THREE.Texture;
  geometry: THREE.SphereGeometry;
  radius: number;
}) {
  const material = useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({
      map,
      roughness: 0.78,
      metalness: 0,
    });
  }, [map]);

  return <mesh geometry={geometry} material={material} scale={radius} />;
}

function EarthNightLayer({
  texture,
  direction,
  geometry,
  radius,
}: {
  texture: THREE.Texture;
  direction: THREE.Vector3;
  geometry: THREE.SphereGeometry;
  radius: number;
}) {
  const material = useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    return new THREE.ShaderMaterial({
      uniforms: {
        uNightMap: { value: texture },
        uLightDirection: { value: direction },
      },
      vertexShader: `
        varying vec3 vWorldNormal;
        varying vec2 vEarthUv;
        void main() {
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          vEarthUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uNightMap;
        uniform vec3 uLightDirection;
        varying vec3 vWorldNormal;
        varying vec2 vEarthUv;
        vec3 srgbToLinear(vec3 color) {
          vec3 lower = color / 12.92;
          vec3 upper = pow((color + 0.055) / 1.055, vec3(2.4));
          return mix(upper, lower, lessThanEqual(color, vec3(0.04045)));
        }
        void main() {
          vec3 encodedCityLight = texture2D(uNightMap, vEarthUv).rgb;
          vec3 cityLight = srgbToLinear(encodedCityLight) * 12.0;
          float daySide = dot(normalize(vWorldNormal), normalize(uLightDirection));
          float nightSide = 1.0 - smoothstep(-0.12, 0.16, daySide);
          float brightness = max(max(encodedCityLight.r, encodedCityLight.g), encodedCityLight.b);
          float cityMask = smoothstep(0.005, 0.08, brightness);
          float alpha = nightSide * cityMask * 0.82;
          gl_FragColor = vec4(cityLight, alpha);
          #include <colorspace_fragment>
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
  }, [direction, texture]);

  return <mesh geometry={geometry} material={material} scale={radius * 1.006} raycast={() => null} />;
}

function SaturnRings({
  texture,
  radius,
}: {
  texture: THREE.Texture;
  radius: number;
}) {
  const geometry = useMemo(() => {
    const innerRadius = 1.18;
    const outerRadius = 2.05;
    const ringGeometry = new THREE.RingGeometry(innerRadius, outerRadius, 192, 1);
    const positions = ringGeometry.getAttribute("position");
    const uv = new Float32Array(positions.count * 2);

    for (let index = 0; index < positions.count; index += 1) {
      const ringRadius = Math.hypot(positions.getX(index), positions.getY(index));
      uv[index * 2] = (ringRadius - innerRadius) / (outerRadius - innerRadius);
      uv[index * 2 + 1] = 0.5;
    }

    ringGeometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    return ringGeometry;
  }, []);
  const material = useMemo(() => {
    texture.colorSpace = THREE.NoColorSpace;
    return new THREE.MeshStandardMaterial({
      color: "#e1cfaa",
      emissive: "#6c5630",
      emissiveIntensity: 0.3,
      alphaMap: texture,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      roughness: 0.95,
      depthWrite: false,
    });
  }, [texture]);

  return (
    <mesh
      geometry={geometry}
      material={material}
      rotation={[0, 0, 0.12]}
      scale={radius}
      raycast={() => null}
    />
  );
}

function UranusAxisIndicator({ radius }: { radius: number }) {
  const geometry = useMemo(
    () =>
      new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, -radius * 1.35, 0),
        new THREE.Vector3(0, -radius * 1.02, 0),
        new THREE.Vector3(0, radius * 1.02, 0),
        new THREE.Vector3(0, radius * 1.35, 0),
      ]),
    [radius],
  );

  return (
    <lineSegments geometry={geometry} raycast={() => null}>
      <lineBasicMaterial color="#b8e4e5" transparent opacity={0.48} />
    </lineSegments>
  );
}

export function Planet({
  body,
  selected,
  sphereGeometry,
  onSelect,
  reducedMotion = false,
}: PlanetProps) {
  const root = useRef<THREE.Group>(null);
  const textureFiles = [body.texture];
  if (body.id === "earth") textureFiles.push("2k_earth_clouds.jpg", "2k_earth_nightmap.jpg");
  if (body.id === "saturn") textureFiles.push("2k_saturn_ring_alpha.png");

  const loadedTextures = useTexture(textureFiles.map(textureUrl));
  const map = loadedTextures[0];
  const clouds = body.id === "earth" ? loadedTextures[1] : undefined;
  const nightLights = body.id === "earth" ? loadedTextures[2] : undefined;
  const ringAlpha = body.id === "saturn" ? loadedTextures[1] : undefined;

  const material = useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    if (clouds) clouds.colorSpace = THREE.NoColorSpace;
    if (nightLights) nightLights.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({
      map,
      roughness: body.roughness,
      metalness: 0,
      emissive: body.id === "sun" ? "#ffb95e" : "#000000",
      emissiveMap: body.id === "sun" ? map : null,
      emissiveIntensity: body.id === "sun" ? 0.72 : 0,
    });
  }, [body.id, body.roughness, clouds, map, nightLights]);

  const cloudMaterial = useMemo(() => {
    if (!clouds) return undefined;
    return new THREE.MeshStandardMaterial({
      alphaMap: clouds,
      color: "#e5edf5",
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      roughness: 1,
    });
  }, [clouds]);

  const lightDirection = useMemo(
    () => new THREE.Vector3(-1, 0, 0).normalize(),
    [],
  );
  useFrame((_, delta) => {
    if (root.current && !reducedMotion) {
      root.current.rotation.y += delta * body.rotationSpeed;
    }
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onSelect(body.id);
  };

  if (body.id === "sun") {
    return (
      <group ref={root} position={[body.distance, 0, 0]}>
        <mesh
          geometry={sphereGeometry}
          material={material}
          scale={body.radius}
          onClick={handleClick}
        />
        <mesh scale={body.radius * 1.07} raycast={() => null}>
          <sphereGeometry args={[1, 32, 24]} />
          <meshBasicMaterial
            color="#ffb95e"
            transparent
            opacity={0.08}
            blending={THREE.AdditiveBlending}
            side={THREE.FrontSide}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
    );
  }

  return (
    <group
      position={[body.distance, 0, 0]}
      rotation={[0, 0, body.axialTilt]}
      onClick={handleClick}
    >
      <group ref={root}>
        {body.id === "earth" ? (
          <EarthDaySurface map={map} geometry={sphereGeometry} radius={body.radius} />
        ) : (
          <mesh geometry={sphereGeometry} material={material} scale={body.radius} />
        )}

        {nightLights && (
          <EarthNightLayer
            texture={nightLights}
            direction={lightDirection}
            geometry={sphereGeometry}
            radius={body.radius}
          />
        )}

        {clouds && cloudMaterial && (
          <mesh geometry={sphereGeometry} material={cloudMaterial} scale={body.radius * 1.012} raycast={() => null} />
        )}

        {body.atmosphereColor && body.atmosphereStrength && (
          <FresnelShell
            radius={body.radius}
            color={body.atmosphereColor}
            opacity={selected ? Math.min(body.atmosphereStrength + 0.05, 0.3) : body.atmosphereStrength}
          />
        )}

        {selected && !body.atmosphereColor && (
          <FresnelShell radius={body.radius} color="#b4eaf0" opacity={0.38} />
        )}
      </group>

      {body.id === "saturn" && ringAlpha && (
        <SaturnRings texture={ringAlpha} radius={body.radius} />
      )}

      {body.id === "uranus" && <UranusAxisIndicator radius={body.radius} />}
    </group>
  );
}

export function PlanetFallback({
  body,
  selected,
  sphereGeometry,
  onSelect,
}: PlanetProps) {
  return (
    <group position={[body.distance, 0, 0]}>
      <mesh
        geometry={sphereGeometry}
        scale={body.radius}
        onClick={(event) => {
          event.stopPropagation();
          onSelect(body.id);
        }}
      >
        <meshStandardMaterial color={body.id === "sun" ? "#d48b43" : "#687789"} roughness={0.95} />
      </mesh>
      {selected && (
        <mesh geometry={sphereGeometry} scale={body.radius * 1.06} raycast={() => null}>
          <meshBasicMaterial color="#b4eaf0" transparent opacity={0.12} side={THREE.BackSide} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}
