export interface HandPoint {
  x: number;
  y: number;
}

export type ZoomDirection = "in" | "out";
export type HandPose = "fist" | "index" | "index-middle" | null;

const POSE_STABLE_SAMPLES = 3;
const POSE_STABLE_DURATION_MS = 180;
const FINGER_EXTENSION_RATIO = 1.12;
export class HandGestureController {
  private zoomArmed = false;
  private candidatePose: HandPose = null;
  private candidatePoseSamples = 0;
  private candidatePoseSince = 0;
  private readyReported = false;
  private lastSeenAt: number | null = null;
  private lastReportedPose: HandPose = null;
  private lastReportedDetection = false;

  constructor(
    private readonly onZoom: (direction: ZoomDirection) => void,
    private readonly onCalibrated: () => void,
    private readonly onDetection: (detected: boolean) => void,
    private readonly onPose: (pose: HandPose) => void,
  ) {}

  calibrate() {
    this.zoomArmed = false;
    this.candidatePose = null;
    this.candidatePoseSamples = 0;
    this.candidatePoseSince = 0;
    this.readyReported = false;
    this.lastReportedPose = null;
    this.lastReportedDetection = false;
  }

  update(landmarks: readonly HandPoint[], timestamp: number) {
    if (landmarks.length < 21) {
      this.candidatePose = null;
      this.candidatePoseSamples = 0;
      this.zoomArmed = false;
      if (this.lastReportedDetection) {
        this.lastReportedDetection = false;
        this.onDetection(false);
      }
      if (this.lastReportedPose !== null) {
        this.lastReportedPose = null;
        this.onPose(null);
      }
      if (
        this.lastSeenAt !== null &&
        timestamp - this.lastSeenAt > 600
      ) {
        this.candidatePose = null;
        this.candidatePoseSamples = 0;
      }
      return;
    }
    if (!this.lastReportedDetection) {
      this.lastReportedDetection = true;
      this.onDetection(true);
    }
    if (
      this.lastSeenAt !== null &&
      timestamp - this.lastSeenAt > 600
    ) {
      this.candidatePoseSamples = 0;
      this.zoomArmed = false;
    }
    this.lastSeenAt = timestamp;

    const wrist = landmarks[0];
    const middleMcp = landmarks[9];
    const palmScale = Math.hypot(
      middleMcp.x - wrist.x,
      middleMcp.y - wrist.y,
    );
    if (palmScale <= 0) return;

    const extended = [8, 12, 16, 20].map((tipIndex, fingerIndex) => {
      const pip = landmarks[[6, 10, 14, 18][fingerIndex]];
      const tip = landmarks[tipIndex];
      const pipDistance = Math.hypot(pip.x - wrist.x, pip.y - wrist.y);
      const tipDistance = Math.hypot(tip.x - wrist.x, tip.y - wrist.y);
      return tipDistance > pipDistance * FINGER_EXTENSION_RATIO;
    });
    const pose: HandPose =
      !extended[0] && !extended[1] && !extended[2] && !extended[3]
        ? "fist"
        : extended[0] && !extended[1] && !extended[2] && !extended[3]
          ? "index"
          : extended[0] && extended[1] && !extended[2] && !extended[3]
            ? "index-middle"
            : null;

    if (pose === null) {
      this.candidatePose = null;
      this.candidatePoseSamples = 0;
      if (this.lastReportedPose !== null) {
        this.lastReportedPose = null;
        this.onPose(null);
      }
    } else {
      if (pose !== this.candidatePose) {
        if (this.lastReportedPose !== null) {
          this.lastReportedPose = null;
          this.onPose(null);
        }
        this.candidatePose = pose;
        this.candidatePoseSamples = 1;
        this.candidatePoseSince = timestamp;
      } else {
        this.candidatePoseSamples += 1;
      }

      if (
        this.candidatePoseSamples >= POSE_STABLE_SAMPLES &&
        timestamp - this.candidatePoseSince >= POSE_STABLE_DURATION_MS
      ) {
        if (pose !== this.lastReportedPose) {
          this.lastReportedPose = pose;
          this.onPose(pose);
        }
        if (!this.readyReported) {
          this.readyReported = true;
          this.onCalibrated();
        }
        if (pose === "fist") {
          this.zoomArmed = true;
        } else if (this.zoomArmed) {
          this.onZoom(pose === "index" ? "in" : "out");
          this.zoomArmed = false;
        }
      }
    }
  }
}
