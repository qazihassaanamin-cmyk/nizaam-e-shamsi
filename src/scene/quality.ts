export type QualityTier = "high" | "balanced" | "low";
export type QualityPreference = "auto" | QualityTier;
export type TextureResolution = "2k" | "1k" | "512";

interface QualityProfile {
  stars: { desktop: number; mobile: number };
  sphereSegments: { desktop: [number, number]; mobile: [number, number] };
  ringSegments: number;
  pixelRatio: { desktop: number; mobile: number };
}

export const qualityProfiles: Record<QualityTier, QualityProfile> = {
  high: {
    stars: { desktop: 560, mobile: 220 },
    sphereSegments: { desktop: [64, 48], mobile: [48, 32] },
    ringSegments: 192,
    pixelRatio: { desktop: 1.5, mobile: 1.15 },
  },
  balanced: {
    stars: { desktop: 380, mobile: 170 },
    sphereSegments: { desktop: [52, 36], mobile: [40, 26] },
    ringSegments: 128,
    pixelRatio: { desktop: 1.25, mobile: 1 },
  },
  low: {
    stars: { desktop: 150, mobile: 70 },
    sphereSegments: { desktop: [36, 24], mobile: [28, 18] },
    ringSegments: 64,
    pixelRatio: { desktop: 0.95, mobile: 0.8 },
  },
};

export function getTextureResolution(
  tier: QualityTier,
  focused: boolean,
): TextureResolution {
  if (tier === "low") return "512";
  if (tier === "high" && focused) return "2k";
  return "1k";
}

export function parseQualityPreference(value: string): QualityPreference | null {
  if (value === "auto" || value === "high" || value === "balanced" || value === "low") {
    return value;
  }
  return null;
}

export function getAutomaticQuality(
  current: QualityTier,
  fps: number,
  device: { isMobile: boolean; memory: number | undefined; cores: number },
): QualityTier {
  if (!Number.isFinite(fps) || fps <= 0) return current;
  if (current === "low") return fps >= 42 ? "balanced" : "low";
  if (current === "high") return fps < 45 ? "balanced" : "high";
  if (fps < 28) return "low";

  const capableDesktop =
    !device.isMobile &&
    (device.memory !== undefined
      ? device.memory >= 6
      : device.cores >= 8);
  return fps >= 55 && capableDesktop ? "high" : "balanced";
}

const QUALITY_STORAGE_KEY = "nizaam-quality-preference";

export function readQualityPreference(): QualityPreference {
  if (typeof window === "undefined") return "auto";
  try {
    return parseQualityPreference(
      window.localStorage.getItem(QUALITY_STORAGE_KEY) ?? "",
    ) ?? "auto";
  } catch (error) {
    console.warn("Could not read the saved rendering quality preference.", error);
    return "auto";
  }
}

export function saveQualityPreference(preference: QualityPreference): void {
  try {
    window.localStorage.setItem(QUALITY_STORAGE_KEY, preference);
  } catch (error) {
    console.warn("Could not save the rendering quality preference.", error);
  }
}
