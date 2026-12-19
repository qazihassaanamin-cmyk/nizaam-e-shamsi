import { useCallback, useEffect, useRef, useState } from "react";

export type NarrationStatus = "idle" | "loading" | "speaking" | "paused";
export type NarrationVoice = "groq" | "browser" | null;

export interface NarrationController {
  status: NarrationStatus;
  voice: NarrationVoice;
  caption: string;
  transcript: string;
  notice: string;
  canPause: boolean;
  play: (text: string) => Promise<void>;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  reset: () => void;
}

const GROQ_CHUNK_LIMIT = 193;

function splitText(text: string) {
  const characters = Array.from(text.replace(/\s+/g, " ").trim());
  const chunks: string[] = [];
  let start = 0;

  while (start < characters.length) {
    let end = Math.min(start + GROQ_CHUNK_LIMIT, characters.length);

    if (end < characters.length) {
      const lastSpace = characters.lastIndexOf(" ", end);
      if (lastSpace > start + 80) end = lastSpace;
    }

    chunks.push(characters.slice(start, end).join("").trim());
    start = end;
    while (characters[start] === " ") start += 1;
  }

  return chunks.filter(Boolean);
}

function playAudio(
  blob: Blob,
  runId: number,
  isCurrentRun: (id: number) => boolean,
  onReady: (audio: HTMLAudioElement, cancel: () => void) => void,
) {
  return new Promise<void>((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    let settled = false;

    const cleanup = () => {
      if (settled) return;
      settled = true;
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("error", handleError);
      URL.revokeObjectURL(url);
    };
    const handleEnded = () => {
      cleanup();
      resolve();
    };
    const handleError = () => {
      cleanup();
      reject(new Error("Groq audio could not be played."));
    };

    onReady(audio, () => {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      cleanup();
      resolve();
    });
    audio.addEventListener("ended", handleEnded, { once: true });
    audio.addEventListener("error", handleError, { once: true });
    void audio.play().then(
      () => {
        if (!isCurrentRun(runId)) {
          audio.pause();
          cleanup();
          resolve();
        }
      },
      (error: unknown) => {
        cleanup();
        reject(error);
      },
    );
  });
}

export function useNarration(): NarrationController {
  const [status, setStatus] = useState<NarrationStatus>("idle");
  const [voice, setVoice] = useState<NarrationVoice>(null);
  const [caption, setCaption] = useState("");
  const [transcript, setTranscript] = useState("");
  const [notice, setNotice] = useState("");
  const [canPause, setCanPause] = useState(false);
  const runIdRef = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cancelAudioRef = useRef<(() => void) | null>(null);
  const requestRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    runIdRef.current += 1;
    requestRef.current?.abort();
    requestRef.current = null;
    cancelAudioRef.current?.();
    cancelAudioRef.current = null;
    audioRef.current = null;

    window.speechSynthesis?.cancel?.();
    setStatus("idle");
    setVoice(null);
    setCaption("Narration stopped.");
    setCanPause(false);
  }, []);

  const speakWithBrowser = useCallback(
    async (chunks: string[], startIndex: number, runId: number) => {
      if (
        typeof window.speechSynthesis?.speak !== "function" ||
        typeof window.SpeechSynthesisUtterance === "undefined"
      ) {
        throw new Error("Speech synthesis is not supported in this browser.");
      }

      setVoice("browser");
      setStatus("speaking");
      setCanPause(typeof window.speechSynthesis.pause === "function");

      for (let index = startIndex; index < chunks.length; index += 1) {
        if (runIdRef.current !== runId) return;
        const utterance = new window.SpeechSynthesisUtterance(chunks[index]);
        utterance.lang = document.documentElement.lang || "en-US";
        setCaption(chunks[index]);

        await new Promise<void>((resolve, reject) => {
          utterance.onend = () => resolve();
          utterance.onerror = (event) => {
            if (event.error === "canceled" || event.error === "interrupted") {
              resolve();
            } else {
              reject(new Error("Browser speech could not be played."));
            }
          };
          window.speechSynthesis.speak(utterance);
        });
      }

      if (runIdRef.current === runId) {
        setStatus("idle");
        setCanPause(false);
      }
    },
    [],
  );

  const play = useCallback(
    async (text: string) => {
      stop();
      const runId = runIdRef.current;
      const chunks = splitText(text);
      if (chunks.length === 0) {
        setNotice("There is no text to narrate in this view.");
        return;
      }

      setTranscript(text.trim());
      setNotice("");
      setCaption("Preparing narration…");
      setStatus("loading");

      let nextChunk = 0;
      try {
        const statusController = new AbortController();
        requestRef.current = statusController;
        const statusResponse = await fetch("/api/narration", {
          signal: statusController.signal,
        });
        if (requestRef.current === statusController) requestRef.current = null;
        if (runIdRef.current !== runId) return;
        const providerStatus = (await statusResponse.json()) as {
          available?: boolean;
        };
        if (!statusResponse.ok || !providerStatus.available) {
          throw new Error("Groq narration is unavailable.");
        }

        for (; nextChunk < chunks.length; nextChunk += 1) {
          if (runIdRef.current !== runId) return;

          const controller = new AbortController();
          requestRef.current = controller;
          setStatus("loading");
          setCanPause(false);
          const response = await fetch("/api/narration", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: chunks[nextChunk] }),
            signal: controller.signal,
          });
          if (requestRef.current === controller) requestRef.current = null;
          if (runIdRef.current !== runId) return;
          const contentType = response.headers.get("content-type") ?? "";
          if (!response.ok || !contentType.startsWith("audio/")) {
            throw new Error("Groq narration is unavailable.");
          }

          const audioBlob = await response.blob();
          if (runIdRef.current !== runId) return;
          setVoice("groq");
          setStatus("speaking");
          setCanPause(true);
          setCaption(chunks[nextChunk]);
          await playAudio(audioBlob, runId, (id) => runIdRef.current === id, (audio, cancel) => {
            audioRef.current = audio;
            cancelAudioRef.current = cancel;
          });
          if (runIdRef.current !== runId) return;
          audioRef.current = null;
          cancelAudioRef.current = null;
        }

        if (runIdRef.current === runId) {
          setStatus("idle");
          setCanPause(false);
        }
      } catch {
        if (runIdRef.current !== runId) return;
        requestRef.current = null;
        cancelAudioRef.current = null;
        audioRef.current = null;
        setNotice("Groq voice is unavailable; continuing with your browser's voice.");
        try {
          await speakWithBrowser(chunks, nextChunk, runId);
        } catch {
          if (runIdRef.current === runId) {
            setStatus("idle");
            setVoice(null);
            setCaption("Narration is unavailable.");
            setCanPause(false);
            setNotice(
              "Narration is unavailable in this browser. Try a browser with speech synthesis support.",
            );
          }
        }
      }
    },
    [speakWithBrowser, stop],
  );

  const pause = useCallback(() => {
    if (status !== "speaking" || !canPause) return;

    if (voice === "groq" && audioRef.current) {
      audioRef.current.pause();
    } else if (
      voice === "browser" &&
      typeof window.speechSynthesis?.pause === "function"
    ) {
      window.speechSynthesis.pause();
    }
    setStatus("paused");
  }, [canPause, status, voice]);

  const resume = useCallback(() => {
    if (status !== "paused") return;

    if (voice === "groq" && audioRef.current) {
      void audioRef.current.play().catch(() => {
        setNotice("Audio could not resume. Press Play to start the narration again.");
      });
    } else if (
      voice === "browser" &&
      typeof window.speechSynthesis?.resume === "function"
    ) {
      window.speechSynthesis.resume();
    }
    setStatus("speaking");
  }, [status, voice]);

  const reset = useCallback(() => {
    stop();
    setVoice(null);
    setCaption("");
    setTranscript("");
    setNotice("");
  }, [stop]);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      requestRef.current?.abort();
      cancelAudioRef.current?.();
      window.speechSynthesis?.cancel?.();
    };
  }, []);

  return {
    status,
    voice,
    caption,
    transcript,
    notice,
    canPause,
    play,
    pause,
    resume,
    stop,
    reset,
  };
}
