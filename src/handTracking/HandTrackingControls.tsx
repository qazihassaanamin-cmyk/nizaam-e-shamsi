import { useCallback, useEffect, useRef, useState } from "react";
import { CameraSessions, type CameraAttempt } from "./cameraAttempt";
import {
  HandGestureController,
  type HandPose,
  type ZoomDirection,
} from "./handGestures";

type HandTrackingStatus =
  | "idle"
  | "requesting"
  | "loading"
  | "active"
  | "error";

interface HandTrackingControlsProps {
  onZoom: (direction: ZoomDirection) => void;
}

const MEDIAPIPE_WASM_URL =
  "/assets/mediapipe/wasm";
const HAND_LANDMARKER_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
const DETECTION_INTERVAL_MS = 120;
const SLOW_INFERENCE_MS = 450;

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    if (error.message === "slow-tracker") {
      return "Hand tracking is too slow on this device. The camera has been stopped; continue with touch or mouse.";
    }
    if (error.message === "insecure-context") {
      return "Hand controls require HTTPS. Open the secure site or continue with touch and mouse.";
    }
    if (error.message === "camera-unsupported") {
      return "Camera access is not supported by this browser. Touch and mouse controls still work.";
    }
  }

  const name =
    error && typeof error === "object" && "name" in error
      ? String(error.name)
      : "";
  if (name === "NotAllowedError" || name === "SecurityError") {
    return "Camera access was denied. Allow it in your browser settings and try again. Touch and mouse controls still work.";
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") {
    return "No compatible camera was found. Touch and mouse controls still work.";
  }
  if (name === "NotReadableError") {
    return "The camera is busy in another app. Close that app and try again.";
  }
  return "Hand tracking could not start. The camera has been stopped; touch and mouse controls still work.";
}

function isExpectedFallbackError(error: unknown) {
  const name =
    error && typeof error === "object" && "name" in error
      ? String(error.name)
      : "";
  const message = error instanceof Error ? error.message : "";
  return (
    [
      "NotAllowedError",
      "NotFoundError",
      "OverconstrainedError",
      "NotReadableError",
      "SecurityError",
    ].includes(name) ||
    ["slow-tracker", "insecure-context", "camera-unsupported"].includes(message)
  );
}

function stopTracks(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop());
}

export function HandTrackingControls({
  onZoom,
}: HandTrackingControlsProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const sessions = useRef(new CameraSessions()).current;
  const onZoomRef = useRef(onZoom);
  const [status, setStatus] = useState<HandTrackingStatus>("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [cameraStarted, setCameraStarted] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [pose, setPose] = useState<HandPose>(null);
  const [handDetected, setHandDetected] = useState(false);
  const isPending = status === "requesting" || status === "loading";
  const isActive = status === "active";
  onZoomRef.current = onZoom;

  const clearTracking = useCallback(() => {
    setCameraStarted(false);
    setPose(null);
    setHandDetected(false);
  }, []);

  const stop = useCallback((message = "Hand controls stopped. Touch and mouse remain available.") => {
    sessions.stop();
    clearTracking();
    setStatus("idle");
    setGuideOpen(false);
    setStatusMessage(message);
  }, [sessions, clearTracking]);

  const fail = useCallback((error: unknown, attempt: CameraAttempt) => {
    if (!sessions.finish(attempt)) return;
    clearTracking();
    setStatus("error");
    setGuideOpen(false);
    setStatusMessage(getErrorMessage(error));
    if (!isExpectedFallbackError(error)) console.error("Hand tracking stopped after an error.", error);
  }, [sessions, clearTracking]);

  const start = useCallback(async () => {
    const attempt = sessions.begin();
    // Synchronous ownership also blocks double taps before React re-renders.
    if (!attempt) return;
    clearTracking();
    setGuideOpen(true);
    setStatus("requesting");
    setStatusMessage("");
    try {
      if (!window.isSecureContext) throw new Error("insecure-context");
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("camera-unsupported");
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: "user",
          width: { ideal: 320, max: 640 },
          height: { ideal: 240, max: 480 },
          frameRate: { ideal: 15, max: 20 },
        },
      });
      if (!attempt.own(() => stopTracks(stream))) return;
      const video = videoRef.current;
      if (!video) throw new Error("Camera preview could not be initialized.");
      if (!stream.getVideoTracks().some(track => track.readyState === "live")) {
        throw new DOMException("No live video track.", "NotReadableError");
      }
      const ended = () => fail(new DOMException("Camera stream ended.", "NotReadableError"), attempt);
      for (const track of stream.getVideoTracks()) {
        track.addEventListener("ended", ended, { once: true });
        attempt.own(() => track.removeEventListener("ended", ended));
      }
      video.srcObject = stream;
      attempt.own(() => {
        // A canceled async play() must not pause another attempt's preview.
        if (video.srcObject === stream) {
          video.pause();
          video.srcObject = null;
        }
      });
      setCameraStarted(true);
      setStatus("loading");
      await video.play();
      if (!sessions.owns(attempt)) return;
      const { FilesetResolver, HandLandmarker } = await import("@mediapipe/tasks-vision");
      if (!sessions.owns(attempt)) return;
      const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
      if (!sessions.owns(attempt)) return;
      const landmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: { modelAssetPath: HAND_LANDMARKER_MODEL_URL, delegate: "CPU" },
        runningMode: "VIDEO",
        numHands: 1,
        minHandDetectionConfidence: 0.65,
        minHandPresenceConfidence: 0.6,
        minTrackingConfidence: 0.65,
      });
      if (!attempt.own(() => landmarker.close())) return;
      const gestures = new HandGestureController(
        direction => onZoomRef.current(direction),
        () => {},
        setHandDetected,
        setPose,
      );
      setStatus("active");
      setStatusMessage("");
      let frame = 0;
      let lastVideoTime = -1;
      let lastDetectionAt = 0;
      let slowInferenceCount = 0;
      let measuredInferenceCount = 0;
      let detectionInterval = DETECTION_INTERVAL_MS;
      const detectFrame = (now: number) => {
        if (!sessions.owns(attempt)) return;
        frame = requestAnimationFrame(detectFrame);
        if (!stream.getVideoTracks().some(track => track.readyState === "live")) {
          ended();
          return;
        }
        if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA ||
            video.currentTime === lastVideoTime ||
            now - lastDetectionAt < detectionInterval) return;
        lastVideoTime = video.currentTime;
        lastDetectionAt = now;
        try {
          const startedAt = performance.now();
          const result = landmarker.detectForVideo(video, startedAt);
          const inferenceTime = performance.now() - startedAt;
          // Give the renderer time between synchronous inferences, instead of
          // continuously occupying the UI thread on a mid-range phone.
          detectionInterval = Math.min(450, Math.max(DETECTION_INTERVAL_MS, inferenceTime * 2.5));
          if (++measuredInferenceCount > 4) {
            slowInferenceCount = inferenceTime > SLOW_INFERENCE_MS ? slowInferenceCount + 1 : 0;
            if (slowInferenceCount >= 4) {
              fail(new Error("slow-tracker"), attempt);
              return;
            }
          }
          gestures.update(result.landmarks[0] ?? [], now);
        } catch (error) { fail(error, attempt); }
      };
      frame = requestAnimationFrame(detectFrame);
      attempt.own(() => cancelAnimationFrame(frame));
    } catch (error) { fail(error, attempt); }
  }, [sessions, clearTracking, fail]);

  useEffect(() => {
    const stopWhenHidden = () => {
      if (document.visibilityState !== "visible" && sessions.running) {
        stop("Hand controls stopped because this tab became hidden. Enable them again when ready.");
      }
    };
    const onPageHide = () => { if (sessions.running) stop("Hand controls stopped when leaving this page."); };
    document.addEventListener("visibilitychange", stopWhenHidden);
    window.addEventListener("pagehide", onPageHide);
    return () => {
      document.removeEventListener("visibilitychange", stopWhenHidden);
      window.removeEventListener("pagehide", onPageHide);
      sessions.stop();
    };
  }, [sessions, stop]);

  return (
    <section className={`hand-controls-card ${isActive ? "is-active" : ""}`} aria-label="Hand Controls">
      <video ref={videoRef} className="hand-tracking-video" muted playsInline aria-hidden="true" />
      <div className="hand-controls-action-row">
        {!isActive && !isPending ? (
          <button className="hand-controls-toggle" type="button" onClick={() => void start()}>
            <span aria-hidden="true">✋</span> Enable Hand Controls
          </button>
        ) : (
          <div className="hand-controls-live" role="status" aria-live="polite">
            <span className="hand-camera-indicator-inline">
              {cameraStarted && <span className="hand-camera-dot" aria-hidden="true" />}
              {cameraStarted ? "Camera on" : "Waiting for permission"}
            </span>
            <span className="hand-detection-state">
              {isPending ? (cameraStarted ? "Loading tracker…" : "") : handDetected
                ? pose === "fist" ? "Fist · ready" : pose === "index" ? "Zoom in" : pose === "index-middle" ? "Zoom out" : "Hold steady"
                : "Show a fist"}
            </span>
            <button className="hand-controls-stop" type="button" onClick={() => stop(isPending ? "Camera request canceled. Continue exploring; dismiss any browser permission prompt separately." : undefined)}>
              {isPending ? "Cancel" : "Stop"}
            </button>
          </div>
        )}
        <button className="hand-guide-toggle" type="button" aria-label="Gesture guide" aria-expanded={guideOpen} onClick={() => setGuideOpen(open => !open)}>?</button>
      </div>
      {guideOpen && (
        <div className="hand-guide-content">
          <p className="hand-controls-privacy">Camera optional · on-device processing · no recording or upload.</p>
          <div className="hand-gesture-guide" aria-label="Hand gestures">
            <div className="hand-gesture-item"><span aria-hidden="true">✊</span><strong>Fist</strong><small>Re-arm</small></div>
            <div className="hand-gesture-item"><span aria-hidden="true">☝️</span><strong>One finger</strong><small>Zoom in</small></div>
            <div className="hand-gesture-item"><span aria-hidden="true">✌️</span><strong>Two fingers</strong><small>Zoom out</small></div>
          </div>
          <a className="hand-controls-credit" href="https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js" target="_blank" rel="noreferrer">Powered by MediaPipe</a>
        </div>
      )}
      {statusMessage && (
        <div className={`hand-controls-status ${status === "error" ? "is-error" : ""}`}>
          <p role={status === "error" ? "alert" : "status"}>{statusMessage}</p>
          <button type="button" aria-label="Dismiss camera message" onClick={() => { setStatusMessage(""); setGuideOpen(false); }}>×</button>
        </div>
      )}
    </section>
  );
}
