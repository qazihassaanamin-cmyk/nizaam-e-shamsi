import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

interface SceneLabelProps {
  position?: [number, number, number];
  className: string;
  text: string;
  onSelect?: () => void;
  offsetY?: number;
}

// Unlike a nested React DOM root, this label owns exactly one DOM node and
// can safely remove it even if the renderer or its parent was already replaced.
export function SceneLabel({ position = [0, 0, 0], className, text, onSelect, offsetY = 0 }: SceneLabelProps) {
  const marker = useRef<THREE.Group>(null);
  const element = useRef<HTMLElement | null>(null);
  const projected = useRef(new THREE.Vector3());
  const { gl } = useThree();
  useEffect(() => {
    const parent = gl.domElement.parentElement;
    if (!parent) return;
    const label = document.createElement(onSelect ? "button" : "span");
    label.className = className;
    label.textContent = text;
    if (onSelect) {
      (label as HTMLButtonElement).type = "button";
      label.setAttribute("aria-label", `Explore ${text}`);
      label.addEventListener("click", onSelect);
      label.addEventListener("pointerdown", event => event.stopPropagation());
    } else label.setAttribute("aria-hidden", "true");
    Object.assign(label.style, { position: "absolute", left: "0", top: "0", pointerEvents: onSelect ? "auto" : "none", zIndex: "2", visibility: "hidden" });
    parent.append(label);
    element.current = label;
    return () => {
      label.remove();
      if (element.current === label) element.current = null;
    };
  }, [gl, className, text, onSelect]);
  useFrame(({ camera, size }) => {
    const label = element.current;
    if (!marker.current || !label) return;
    marker.current.getWorldPosition(projected.current).project(camera);
    const { x, y, z } = projected.current;
    label.style.visibility = z > 1 || z < -1 || Math.abs(x) > 1.1 || Math.abs(y) > 1.1 ? "hidden" : "visible";
    label.style.transform = `translate(${(x + 1) * size.width / 2}px, ${(1 - y) * size.height / 2}px) translate(-50%, calc(-50% + ${offsetY}px))`;
  });
  return <group position={position} ref={marker} />;
}
