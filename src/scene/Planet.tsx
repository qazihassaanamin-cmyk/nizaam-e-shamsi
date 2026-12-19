import { useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import type { ThreeEvent } from "@react-three/fiber";
import type { PlanetId } from "../data/planets";
import { textureUrl, type BodyConfig } from "./bodyConfig";
import {
  getTextureResolution,
  qualityProfiles,
  type QualityTier,
} from "./quality";

interface PlanetProps {
  body: BodyConfig;
  selected: boolean;
  focused?: boolean;
  qualityTier?: QualityTier;
  sphereGeometry: THREE.SphereGeometry;
  onSelect: (id: PlanetId) => void;
  reducedMotion?: boolean;
}

function FresnelShell({
  radius,
  color,
  opacity,
  geometry,
}: {
  radius: number;
  color: string;
  opacity: number;
  geometry: THREE.SphereGeometry;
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
    <mesh
      geometry={geometry}
      scale={radius * 1.015}
      material={material}
      raycast={() => null}
    />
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
  segments,
}: {
  texture: THREE.Texture;
  radius: number;
  segments: number;
}) {
  const geometry = useMemo(() => {
    const innerRadius = 1.18;
    const outerRadius = 2.05;
    const ringGeometry = new THREE.RingGeometry(
      innerRadius,
      outerRadius,
      segments,
      1,
    );
    const positions = ringGeometry.getAttribute("position");
    const uv = new Float32Array(positions.count * 2);

    for (let index = 0; index < positions.count; index += 1) {
      const ringRadius = Math.hypot(positions.getX(index), positions.getY(index));
      uv[index * 2] = (ringRadius - innerRadius) / (outerRadius - innerRadius);
      uv[index * 2 + 1] = 0.5;
    }

    ringGeometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    return ringGeometry;
  }, [segments]);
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
  focused = false,
  qualityTier = "balanced",
  sphereGeometry,
  onSelect,
  reducedMotion = false,
}: PlanetProps) {
  const root = useRef<THREE.Group>(null);
  const textureResolution = getTextureResolution(qualityTier, focused);
  const textureFiles = useMemo(() => {
    const files = [body.texture];
    if (body.id === "earth") {
      files.push("2k_earth_clouds.jpg", "2k_earth_nightmap.jpg");
    }
    if (body.id === "saturn") files.push("2k_saturn_ring_alpha.png");
    return files.map((file) =>
      textureUrl(file, body.id === "moon" ? "2k" : textureResolution),
    );
  }, [body.id, body.texture, textureResolution]);
  const loadedTextures = useTexture(textureFiles);
  const textureInstances = useRef(new Map<string, THREE.Texture>());
  loadedTextures.forEach((texture, index) => {
    textureInstances.current.set(textureFiles[index], texture);
  });
  useEffect(() => {
    const instances = textureInstances.current;
    textureFiles.forEach((url) => {
      const pending = pendingTextureDisposals.get(url);
      if (pending !== undefined) {
        clearTimeout(pending);
        pendingTextureDisposals.delete(url);
      }
    });

    return () => {
      textureFiles.forEach((url) => {
        const texture = instances.get(url);
        if (!texture) return;

        const pending = pendingTextureDisposals.get(url);
        if (pending !== undefined) clearTimeout(pending);

        const timer = setTimeout(() => {
          if (pendingTextureDisposals.get(url) !== timer) return;
          pendingTextureDisposals.delete(url);
          useLoader.clear(THREE.TextureLoader, url);
          texture.dispose();
          if (instances.get(url) === texture) {
            instances.delete(url);
          }
        }, 0);
        pendingTextureDisposals.set(url, timer);
      });
    };
  }, [textureFiles, textureInstances]);

  const sourceMap = loadedTextures[0];
  const map = useMemo(() => {
    if (body.id !== "moon" || textureResolution === "2k") return sourceMap;

    const targetWidth = textureResolution === "1k" ? 1024 : 512;
    const image = sourceMap.image as HTMLImageElement;
    const sourceWidth = image.naturalWidth || image.width;
    const sourceHeight = image.naturalHeight || image.height;
    if (!sourceWidth || !sourceHeight || sourceWidth <= targetWidth) return sourceMap;

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = Math.max(1, Math.round((sourceHeight / sourceWidth) * targetWidth));
    const context = canvas.getContext("2d");
    if (!context) return sourceMap;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const resized = new THREE.CanvasTexture(canvas);
    resized.colorSpace = sourceMap.colorSpace;
    resized.wrapS = sourceMap.wrapS;
    resized.wrapT = sourceMap.wrapT;
    resized.flipY = sourceMap.flipY;
    resized.anisotropy = sourceMap.anisotropy;
    resized.offset.copy(sourceMap.offset);
    resized.repeat.copy(sourceMap.repeat);
    resized.center.copy(sourceMap.center);
    resized.rotation = sourceMap.rotation;
    return resized;
  }, [body.id, sourceMap, textureResolution]);
  useEffect(() => () => {
    if (map !== sourceMap) map.dispose();
  }, [map, sourceMap]);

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
    if (root.current && !reducedMotion && body.id !== "moon") {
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
        <mesh
          geometry={sphereGeometry}
          scale={body.radius * 1.07}
          raycast={() => null}
        >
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
      <group
        ref={root}
        rotation={body.id === "moon" ? [0, Math.PI, 0] : undefined}
      >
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
            geometry={sphereGeometry}
            opacity={
              selected
                ? Math.min(
                    body.atmosphereStrength +
                      (qualityTier === "high" ? 0.1 : qualityTier === "low" ? 0.025 : 0.05),
                    qualityTier === "high" ? 0.36 : 0.3,
                  )
                : body.atmosphereStrength
            }
          />
        )}

        {selected && !body.atmosphereColor && (
          <FresnelShell
            radius={body.radius}
            color="#b4eaf0"
            opacity={qualityTier === "high" ? 0.42 : qualityTier === "low" ? 0.28 : 0.35}
            geometry={sphereGeometry}
          />
        )}
      </group>

      {body.id === "saturn" && ringAlpha && (
        <SaturnRings
          texture={ringAlpha}
          radius={body.radius}
          segments={qualityProfiles[qualityTier].ringSegments}
        />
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

const pendingTextureDisposals = new Map<
  string,
  ReturnType<typeof setTimeout>
>();
