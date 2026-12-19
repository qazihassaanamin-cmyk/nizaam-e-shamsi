export interface HandPoint {
  x: number;
  y: number;
}

export type ZoomDirection = "in" | "out";
export type SwipeDirection = "left" | "right";

const CALIBRATION_SAMPLE_COUNT = 12;
const CALIBRATION_POSITION_TOLERANCE = 0.06;
const CALIBRATION_PINCH_TOLERANCE = 0.12;
const ZOOM_COOLDOWN_MS = 450;
const SWIPE_MIN_DISTANCE = 0.2;
const SWIPE_MIN_DURATION_MS = 100;
const SWIPE_MAX_DURATION_MS = 700;
const SWIPE_REARM_STILL_MS = 350;

export class HandGestureController {
  private calibrationSamples: number[] = [];
  private calibrationAnchor: HandPoint | null = null;
  private pinchBaseline: number | null = null;
  private filteredPinch: number | null = null;
  private zoomArmed = true;
  private zoomStillSamples = 0;
  private sensitivity = 0.5;
  private lastZoomAt = 0;
  private swipeAnchor: { x: number; y: number; time: number } | null = null;
  private previousCenter: HandPoint | null = null;
  private stillSince: number | null = null;
  private swipeArmed = true;
  private lastSeenAt: number | null = null;

  constructor(
    private readonly onZoom: (direction: ZoomDirection) => void,
    private readonly onSwipe: (direction: SwipeDirection) => void,
    private readonly onCalibrated: () => void,
    private readonly onCalibrationReset: () => void = () => {},
  ) {}

  setSensitivity(value: number) {
    this.sensitivity = Math.min(1, Math.max(0, value));
  }

  calibrate() {
    this.calibrationSamples = [];
    this.calibrationAnchor = null;
    this.pinchBaseline = null;
    this.filteredPinch = null;
    this.zoomArmed = true;
    this.zoomStillSamples = 0;
    this.swipeAnchor = null;
    this.previousCenter = null;
    this.stillSince = null;
    this.swipeArmed = true;
    this.onCalibrationReset();
  }

  update(landmarks: readonly HandPoint[], timestamp: number) {
    if (landmarks.length < 10) {
      if (
        this.lastSeenAt !== null &&
        timestamp - this.lastSeenAt > 600
      ) {
        this.calibrate();
        this.lastSeenAt = null;
      }
      this.swipeAnchor = null;
      this.previousCenter = null;
      this.stillSince = null;
      return;
    }
    if (
      this.lastSeenAt !== null &&
      timestamp - this.lastSeenAt > 600
    ) {
      this.calibrate();
    }
    this.lastSeenAt = timestamp;

    const wrist = landmarks[0];
    const middleMcp = landmarks[9];
    const thumbTip = landmarks[4];
    const indexTip = landmarks[8];
    const palmScale = Math.hypot(
      middleMcp.x - wrist.x,
      middleMcp.y - wrist.y,
    );
    if (palmScale <= 0) return;

    const pinchRatio =
      Math.hypot(indexTip.x - thumbTip.x, indexTip.y - thumbTip.y) /
      palmScale;
    const center = { x: 1 - middleMcp.x, y: middleMcp.y };
    this.filteredPinch =
      this.filteredPinch === null
        ? pinchRatio
        : this.filteredPinch + (pinchRatio - this.filteredPinch) * 0.35;

    if (this.pinchBaseline === null) {
      // Only establish a neutral baseline from a steady position and pinch.
      // Repositioning the hand during setup restarts the sample window.
      if (this.calibrationAnchor && (
        Math.hypot(center.x - this.calibrationAnchor.x, center.y - this.calibrationAnchor.y) > CALIBRATION_POSITION_TOLERANCE ||
        Math.abs(pinchRatio - this.calibrationSamples[0]) > CALIBRATION_PINCH_TOLERANCE
      )) {
        this.calibrationSamples = [];
        this.calibrationAnchor = null;
        this.filteredPinch = pinchRatio;
      }
      this.calibrationAnchor ??= center;
      this.calibrationSamples.push(pinchRatio);
      if (this.calibrationSamples.length >= CALIBRATION_SAMPLE_COUNT) {
        this.pinchBaseline =
          this.calibrationSamples.reduce((sum, sample) => sum + sample, 0) /
          this.calibrationSamples.length;
        this.onCalibrated();
      }
      this.previousCenter = center;
      return;
    } else {
      const zoomThreshold = 0.25 - this.sensitivity * 0.15;
      const pinchChange = this.filteredPinch - this.pinchBaseline;
      if (!this.zoomArmed) {
        this.zoomStillSamples =
          Math.abs(pinchChange) < zoomThreshold * 0.45
            ? this.zoomStillSamples + 1
            : 0;
        if (this.zoomStillSamples >= 3) {
          this.zoomArmed = true;
          this.zoomStillSamples = 0;
        }
      } else if (
        Math.abs(pinchChange) >= zoomThreshold &&
        timestamp - this.lastZoomAt >= ZOOM_COOLDOWN_MS
      ) {
        this.onZoom(pinchChange < 0 ? "in" : "out");
        this.lastZoomAt = timestamp;
        this.zoomArmed = false;
        this.zoomStillSamples = 0;
      }
    }

    const centerMovement = this.previousCenter
        ? Math.hypot(
            center.x - this.previousCenter.x,
            center.y - this.previousCenter.y,
          )
        : Infinity;
    if (!this.swipeArmed) {
      if (centerMovement < 0.015) {
        this.stillSince ??= timestamp;
        if (timestamp - this.stillSince >= SWIPE_REARM_STILL_MS) {
          this.swipeArmed = true;
          this.swipeAnchor = { ...center, time: timestamp };
        }
      } else {
        this.stillSince = null;
      }
    } else if (centerMovement < 0.015) {
      this.stillSince ??= timestamp;
      this.swipeAnchor = { ...center, time: timestamp };
    } else {
      this.stillSince = null;
      if (!this.swipeAnchor) {
        this.swipeAnchor = { ...center, time: timestamp };
        this.previousCenter = center;
        return;
      }
      const elapsed = timestamp - this.swipeAnchor.time;
      const deltaX = center.x - this.swipeAnchor.x;
      const deltaY = center.y - this.swipeAnchor.y;
      if (
        elapsed > SWIPE_MAX_DURATION_MS ||
        Math.abs(deltaY) > SWIPE_MIN_DISTANCE
      ) {
        this.swipeAnchor = { ...center, time: timestamp };
      } else if (
        elapsed >= SWIPE_MIN_DURATION_MS &&
        Math.abs(deltaX) >= SWIPE_MIN_DISTANCE
      ) {
        this.onSwipe(deltaX > 0 ? "right" : "left");
        this.swipeArmed = false;
        this.stillSince = null;
        this.swipeAnchor = null;
      }
    }
    this.previousCenter = center;
  }
}
