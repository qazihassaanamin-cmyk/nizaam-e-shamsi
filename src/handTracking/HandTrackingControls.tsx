import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { HandLandmarker as MediaPipeHandLandmarker } from "@mediapipe/tasks-vision";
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
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.17/wasm";
const HAND_LANDMARKER_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";
const DETECTION_INTERVAL_MS = 120;
const SLOW_INFERENCE_MS = 240;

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
  const streamRef = useRef<MediaStream | null>(null);
  const landmarkerRef = useRef<MediaPipeHandLandmarker | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const generationRef = useRef(0);
  const gestureControllerRef = useRef<HandGestureController | null>(null);
  const onZoomRef = useRef(onZoom);
  const [status, setStatus] = useState<HandTrackingStatus>("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [gestureReady, setGestureReady] = useState(false);
  const [pose, setPose] = useState<HandPose>(null);
  const [handDetected, setHandDetected] = useState(false);
  const isPending = status === "requesting" || status === "loading";
  const isActive = status === "active";
  const cameraStarted = status === "loading" || isActive;
  onZoomRef.current = onZoom;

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
    setGestureReady(false);
    setPose(null);
    setHandDetected(false);
    setStatus("idle");
    setStatusMessage("Hand controls stopped. Touch and mouse remain available.");
  }, [releaseResources]);

  const fail = useCallback(
    (error: unknown, generation: number) => {
      if (generationRef.current !== generation) return;
      generationRef.current += 1;
      releaseResources();
      setGestureReady(false);
      setPose(null);
      setHandDetected(false);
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
    setGestureReady(false);
    setPose(null);
    setHandDetected(false);
    setStatus("requesting");
    setStatusMessage("Waiting for your camera permission. The camera starts only after approval.");

    try {
      if (!window.isSecureContext) {
        throw new Error("insecure-context");
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("camera-unsupported");
      }

      pendingStream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: "user",
          width: { ideal: 320, max: 640 },
          height: { ideal: 240, max: 480 },
          frameRate: { ideal: 15, max: 20 },
        },
      });
      if (generationRef.current !== generation) {
        stopTracks(pendingStream);
        return;
      }

      streamRef.current = pendingStream;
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
        releaseResources();
        return;
      }

      setStatus("loading");
      setStatusMessage("Loading the on-device hand tracker. Video stays on this device.");
      const { FilesetResolver, HandLandmarker } = await import(
        "@mediapipe/tasks-vision"
      );
      const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
      if (generationRef.current !== generation) {
        releaseResources();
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
        releaseResources();
        return;
      }

      landmarkerRef.current = landmarker;
      const gestureController = new HandGestureController(
        (direction) => onZoomRef.current(direction),
        () => {
          setGestureReady(true);
        },
        (detected) => {
          setHandDetected(detected);
          setStatusMessage(detected ? "" : "Show your hand to begin.");
        },
        (nextPose) => {
          setPose(nextPose);
        },
      );
      gestureControllerRef.current = gestureController;
      setStatus("active");
      setStatusMessage("Show your hand to begin.");

      let lastVideoTime = -1;
      let lastDetectionAt = 0;
      let slowInferenceCount = 0;
      let measuredInferenceCount = 0;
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
              inferenceTime > SLOW_INFERENCE_MS ? slowInferenceCount + 1 : 0;
            if (slowInferenceCount >= 4) {
              fail(new Error("slow-tracker"), generation);
              return;
            }
          }
          const landmarks = result.landmarks[0] ?? [];
          activeGestures.update(landmarks, now);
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
      setGestureReady(false);
      setPose(null);
      setHandDetected(false);
      setStatus("error");
      setStatusMessage(getErrorMessage(error));
      if (!isExpectedFallbackError(error)) {
        console.error("Could not start hand tracking.", error);
      }
    }
  }, [fail, releaseResources, status]);

  useEffect(() => {
    return () => {
      generationRef.current += 1;
      releaseResources();
    };
  }, [releaseResources]);

  useEffect(() => {
    if (
      status !== "active" &&
      !(status === "loading" && streamRef.current !== null)
    ) {
      return;
    }
    const stopWhenHidden = () => {
      if (document.visibilityState !== "visible") {
        generationRef.current += 1;
        releaseResources();
        setGestureReady(false);
        setStatus("idle");
        setStatusMessage(
          "Hand controls stopped because this tab became hidden. Enable them again when ready.",
        );
      }
    };
    document.addEventListener("visibilitychange", stopWhenHidden);
    return () =>
      document.removeEventListener("visibilitychange", stopWhenHidden);
  }, [releaseResources, status]);

  return (
    <>
      {createPortal(
        <video
          ref={videoRef}
          className="hand-tracking-video"
          muted
          playsInline
          aria-hidden="true"
        />,
        document.body,
      )}
      <section className={`hand-controls-card ${isActive ? "is-active" : ""}`} aria-labelledby="hand-controls-title">
        <div className="hand-controls-copy">
          <p className="hand-controls-eyebrow">Try hands-free zoom</p>
          <h2 id="hand-controls-title">Hand Controls</h2>
          <p className="hand-controls-privacy">Optional camera · processed on this device · never recorded or uploaded.</p>
          <a className="hand-controls-credit" href="https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker/web_js" target="_blank" rel="noreferrer">Powered by MediaPipe Hand Landmarker</a>
        </div>
        <div className="hand-gesture-guide" aria-label="Hand gestures">
          <div className="hand-gesture-item"><span aria-hidden="true">✊</span><strong>Fist</strong><small>Neutral · re-arm</small></div>
          <div className="hand-gesture-item"><span aria-hidden="true">☝️</span><strong>One finger</strong><small>Zoom in one step</small></div>
          <div className="hand-gesture-item"><span aria-hidden="true">✌️</span><strong>Two fingers</strong><small>Zoom out one step</small></div>
        </div>
        <div className="hand-controls-action-row">
          {!isActive && !isPending ? (
            <button className="hand-controls-toggle" type="button" onClick={() => void start()}>
              Enable Hand Controls
            </button>
          ) : (
            <div className="hand-controls-live" role="status" aria-live="polite">
              {cameraStarted ? (
                <span className="hand-camera-indicator-inline"><span className="hand-camera-dot" aria-hidden="true" />Camera on</span>
              ) : (
                <span className="hand-camera-indicator-inline">Waiting for permission</span>
              )}
              <span className={`hand-detection-state ${handDetected ? "is-detected" : ""}`}>
                {handDetected ? `Hand detected · ${pose === "fist" ? "Fist · neutral" : pose === "index" ? "One finger · zoom in" : pose === "index-middle" ? "Two fingers · zoom out" : "Hold a gesture steady"}` : isPending && cameraStarted ? "Camera starting · loading tracker" : isPending ? "Permission request pending" : "Show your hand"}
              </span>
              <button className="hand-controls-stop" type="button" onClick={stop} aria-label="Stop hand controls">Stop</button>
            </div>
          )}
        </div>
        {(statusMessage || (isActive && !gestureReady)) && (
          <p className={`hand-controls-status ${status === "error" ? "is-error" : ""}`} role={status === "error" ? "alert" : "status"} aria-live="polite">
            {statusMessage || "Show your hand to begin."}
          </p>
        )}
        {isActive && !gestureReady && <p className="hand-controls-hint">Detecting locally. Hold a fist to arm zoom.</p>}
      </section>
    </>
  );
}
