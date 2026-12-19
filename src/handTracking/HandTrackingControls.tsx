import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { HandLandmarker as MediaPipeHandLandmarker } from "@mediapipe/tasks-vision";
import {
  HandGestureController,
  type SwipeDirection,
  type ZoomDirection,
} from "./handGestures";
import {
  createSelfieCameraConstraints,
  isUserFacingCamera,
} from "./cameraConstraints";

type HandTrackingStatus =
  | "idle"
  | "requesting"
  | "loading"
  | "active"
  | "error";

interface HandTrackingControlsProps {
  helpOpen: boolean;
  onZoom: (direction: ZoomDirection) => void;
  onSwipe: (direction: SwipeDirection) => void;
}

const MEDIAPIPE_WASM_URL =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.17/wasm";
const HAND_LANDMARKER_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
const DETECTION_INTERVAL_MS = 120;
const SLOW_INFERENCE_MS = 240;

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    if (error.message === "selfie-camera-unavailable") {
      return "The front-facing camera could not be selected. Check camera permission and device availability, then try again. The rear camera is not used; touch and mouse still work.";
    }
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
    [
      "slow-tracker",
      "insecure-context",
      "camera-unsupported",
      "selfie-camera-unavailable",
    ].includes(message)
  );
}

function stopTracks(stream: MediaStream | null) {
  stream?.getTracks().forEach((track) => track.stop());
}

export function HandTrackingControls({
  helpOpen,
  onZoom,
  onSwipe,
}: HandTrackingControlsProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<MediaPipeHandLandmarker | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const generationRef = useRef(0);
  const gestureControllerRef = useRef<HandGestureController | null>(null);
  const onZoomRef = useRef(onZoom);
  const onSwipeRef = useRef(onSwipe);
  const [status, setStatus] = useState<HandTrackingStatus>("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [calibrated, setCalibrated] = useState(false);
  const [sensitivity, setSensitivity] = useState("0.5");
  const isPending = status === "requesting" || status === "loading";
  const isActive = status === "active";
  const showCameraIndicator =
    isActive || (status === "loading" && streamRef.current !== null);

  onZoomRef.current = onZoom;
  onSwipeRef.current = onSwipe;

  const releaseResources = useCallback(() => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    const landmarker = landmarkerRef.current;
    landmarkerRef.current = null;
    if (landmarker) {
      try {
        landmarker.close();
      } catch (error) {
        console.error("Could not close the hand tracker cleanly.", error);
      }
    }

    const stream = streamRef.current;
    streamRef.current = null;
    stopTracks(stream);
    const video = videoRef.current;
    if (video && video.srcObject === stream) {
      video.pause();
      video.srcObject = null;
    }
    gestureControllerRef.current = null;
  }, []);

  const stop = useCallback(() => {
    generationRef.current += 1;
    releaseResources();
    setCalibrated(false);
    setStatus("idle");
    setStatusMessage("Hand controls stopped. Touch and mouse remain available.");
  }, [releaseResources]);

  const fail = useCallback(
    (error: unknown, generation: number) => {
      if (generationRef.current !== generation) return;
      generationRef.current += 1;
      releaseResources();
      setCalibrated(false);
      if (!isExpectedFallbackError(error)) {
        console.error("Hand tracking stopped after an error.", error);
      }
      setStatus("error");
      setStatusMessage(getErrorMessage(error));
    },
    [releaseResources],
  );

  const start = useCallback(async () => {
    if (status === "requesting" || status === "loading" || status === "active") {
      return;
    }

    const generation = ++generationRef.current;
    let pendingStream: MediaStream | null = null;
    setCalibrated(false);
    setStatus("requesting");
    setStatusMessage("Waiting for your camera permission. The camera starts only after approval.");

    try {
      if (!window.isSecureContext) {
        throw new Error("insecure-context");
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("camera-unsupported");
      }

      pendingStream = await navigator.mediaDevices.getUserMedia(
        createSelfieCameraConstraints(),
      );
      if (generationRef.current !== generation) {
        stopTracks(pendingStream);
        return;
      }

      const videoTrack = pendingStream.getVideoTracks()[0];
      if (!videoTrack || !isUserFacingCamera(videoTrack.getSettings().facingMode)) {
        stopTracks(pendingStream);
        pendingStream = null;
        throw new Error("selfie-camera-unavailable");
      }

      streamRef.current = pendingStream;
      // Reveal the camera-active indicator before video playback/model loading.
      setStatus("loading");
      setStatusMessage("Loading the on-device hand tracker. Video stays on this device.");
      pendingStream.getVideoTracks().forEach((track) => {
        track.addEventListener(
          "ended",
          () => fail(new DOMException("Camera stream ended.", "NotReadableError"), generation),
          { once: true },
        );
      });
      const video = videoRef.current;
      if (!video) throw new Error("Camera preview could not be initialized.");
      video.srcObject = pendingStream;
      await video.play();
      if (generationRef.current !== generation) {
        // A newer startup may own streamRef and landmarkerRef. Only close the
        // resources owned by this canceled generation.
        stopTracks(pendingStream);
        return;
      }

      const { FilesetResolver, HandLandmarker } = await import(
        "@mediapipe/tasks-vision"
      );
      const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
      if (generationRef.current !== generation) {
        stopTracks(pendingStream);
        return;
      }
      const landmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: HAND_LANDMARKER_MODEL_URL,
          delegate: "CPU",
        },
        runningMode: "VIDEO",
        numHands: 1,
        minHandDetectionConfidence: 0.65,
        minHandPresenceConfidence: 0.6,
        minTrackingConfidence: 0.65,
      });
      if (generationRef.current !== generation) {
        landmarker.close();
        stopTracks(pendingStream);
        return;
      }

      landmarkerRef.current = landmarker;
      const gestureController = new HandGestureController(
        (direction) => onZoomRef.current(direction),
        (direction) => onSwipeRef.current(direction),
        () => {
          setCalibrated(true);
          setStatusMessage(
            "Ready. Pinch closer than your starting spacing to zoom in; spread wider to zoom out. Return to neutral between gestures.",
          );
        },
        () => {
          setCalibrated(false);
          setStatusMessage("Hold your hand steady for a moment to recalibrate.");
        },
      );
      gestureController.setSensitivity(Number(sensitivity));
      gestureControllerRef.current = gestureController;
      setStatus("active");
      setStatusMessage("Hold your hand steady for a moment to calibrate.");

      let lastVideoTime = -1;
      let lastDetectionAt = 0;
      let slowInferenceCount = 0;
      let measuredInferenceCount = 0;
      const isTouchDevice = window.matchMedia("(pointer: coarse)").matches;
      const slowInferenceLimit = isTouchDevice ? 650 : SLOW_INFERENCE_MS;
      const slowInferenceFrames = isTouchDevice ? 8 : 4;
      const detectFrame = (now: number) => {
        if (generationRef.current !== generation) return;
        animationFrameRef.current = requestAnimationFrame(detectFrame);
        const activeVideo = videoRef.current;
        const activeLandmarker = landmarkerRef.current;
        const activeGestures = gestureControllerRef.current;
        if (
          !activeVideo ||
          !activeLandmarker ||
          !activeGestures ||
          activeVideo.readyState < HTMLMediaElement.HAVE_CURRENT_DATA ||
          activeVideo.currentTime === lastVideoTime ||
          now - lastDetectionAt < DETECTION_INTERVAL_MS
        ) {
          return;
        }

        lastVideoTime = activeVideo.currentTime;
        lastDetectionAt = now;
        try {
          const startedAt = performance.now();
          const result = activeLandmarker.detectForVideo(activeVideo, startedAt);
          const inferenceTime = performance.now() - startedAt;
          measuredInferenceCount += 1;
          if (measuredInferenceCount > 4) {
            slowInferenceCount =
              inferenceTime > slowInferenceLimit ? slowInferenceCount + 1 : 0;
            if (slowInferenceCount >= slowInferenceFrames) {
              fail(new Error("slow-tracker"), generation);
              return;
            }
          }
          activeGestures.update(result.landmarks[0] ?? [], now);
        } catch (error) {
          fail(error, generation);
        }
      };
      animationFrameRef.current = requestAnimationFrame(detectFrame);
    } catch (error) {
      if (generationRef.current !== generation) {
        stopTracks(pendingStream);
        return;
      }
      releaseResources();
      setCalibrated(false);
      setStatus("error");
      setStatusMessage(getErrorMessage(error));
      if (!isExpectedFallbackError(error)) {
        console.error("Could not start hand tracking.", error);
      }
    }
  }, [fail, releaseResources, sensitivity, status]);

  const calibrate = useCallback(() => {
    gestureControllerRef.current?.calibrate();
    setCalibrated(false);
    setStatusMessage("Hold your hand still in a comfortable open position to calibrate.");
  }, []);

  const changeSensitivity = useCallback(
    (value: string) => {
      setSensitivity(value);
      gestureControllerRef.current?.setSensitivity(Number(value));
    },
    [],
  );

  useEffect(() => {
    return () => {
      generationRef.current += 1;
      releaseResources();
    };
  }, [releaseResources]);

  useEffect(() => {
    if (status !== "requesting" && status !== "loading" && status !== "active") {
      return;
    }
    const stopWhenHidden = () => {
      if (document.visibilityState !== "visible") {
        generationRef.current += 1;
        releaseResources();
        setCalibrated(false);
        setStatus("idle");
        setStatusMessage(
          "Hand controls stopped because this tab became hidden. Enable them again when ready.",
        );
      }
    };
    document.addEventListener("visibilitychange", stopWhenHidden);
    stopWhenHidden();
    return () =>
      document.removeEventListener("visibilitychange", stopWhenHidden);
  }, [releaseResources, status]);

  return (
    <>
      {createPortal(
        <video
          ref={videoRef}
          className={`hand-tracking-video ${showCameraIndicator ? "is-active" : ""} ${helpOpen ? "is-help-open" : ""}`}
          muted
          playsInline
          aria-hidden="true"
        />,
        document.body,
      )}
      {showCameraIndicator &&
        createPortal(
          <div
            className={`hand-camera-indicator ${helpOpen ? "is-help-open" : ""}`}
            role="status"
            aria-live="polite"
            aria-label={
              isActive
                ? "Front camera active. Stop hand controls."
                : "Front camera active while hand controls initialize. Stop hand controls."
            }
          >
            <span className="hand-camera-dot" aria-hidden="true" />
            <span>Front camera on</span>
            <button type="button" onClick={stop} aria-label="Stop hand controls">
              Stop
            </button>
          </div>,
          document.body,
        )}
      <section className="hand-controls-section" aria-labelledby="hand-controls-title">
        <h3 id="hand-controls-title">Optional hand controls</h3>
        <p>
          Enable only when you choose. Camera frames are processed on this device,
          never recorded or uploaded; tracker files download only when enabled.
        </p>
        <p>
          Hold your hand steady at a comfortable open spacing to calibrate.
          Pinch closer to zoom in, spread wider to zoom out, then return to
          neutral. Swipe horizontally to rotate.
        </p>
        {showCameraIndicator && (
          <p className="hand-camera-inline-status" role="status" aria-live="polite">
            <span className="hand-camera-dot" aria-hidden="true" />
            {isActive ? "Front camera on. Tracking locally." : "Front camera on while the tracker sets up."}
          </p>
        )}
        <button
          className="hand-controls-toggle"
          type="button"
          onClick={isActive || isPending ? stop : () => void start()}
        >
          {isPending ? "Cancel setup" : isActive ? "Stop hand controls" : "Enable hand controls"}
        </button>
        {isActive && (
          <div className="hand-controls-settings">
            <label htmlFor="hand-sensitivity">
              <span>Gesture sensitivity</span>
              <select
                id="hand-sensitivity"
                value={sensitivity}
                onChange={(event) => changeSensitivity(event.currentTarget.value)}
              >
                <option value="0.35">Low</option>
                <option value="0.5">Balanced</option>
                <option value="0.7">High</option>
              </select>
            </label>
            <button type="button" onClick={calibrate}>
              Recalibrate
            </button>
          </div>
        )}
        {statusMessage && (
          <p
            className={`hand-controls-status ${status === "error" ? "is-error" : ""}`}
            role={status === "error" ? "alert" : "status"}
            aria-live="polite"
          >
            {statusMessage}
          </p>
        )}
        <p className="hand-controls-credit">
          Powered by{" "}
          <a
            href="https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js"
            target="_blank"
            rel="noreferrer"
          >
            MediaPipe Hand Landmarker
          </a>
          .
        </p>
        {isActive && !calibrated && (
          <p className="hand-controls-hint">Calibrating from your steady hand…</p>
        )}
      </section>
    </>
  );
}
