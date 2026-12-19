import { useCallback, useEffect, useRef, useState } from "react";

export type NarrationStatus = "idle" | "loading" | "speaking" | "paused";
export type NarrationVoice = "groq" | "browser" | null;

export const groqVoiceOptions = [
  { id: "autumn", name: "Autumn" },
  { id: "diana", name: "Diana" },
  { id: "hannah", name: "Hannah" },
  { id: "austin", name: "Austin" },
  { id: "daniel", name: "Daniel" },
  { id: "troy", name: "Troy" },
] as const;

export type GroqVoiceId = (typeof groqVoiceOptions)[number]["id"];

const GROQ_VOICE_STORAGE_KEY = "nizaam-groq-voice";

export function parseGroqVoice(value: string): GroqVoiceId | null {
  return groqVoiceOptions.find((voice) => voice.id === value)?.id ?? null;
}

function readGroqVoice(): GroqVoiceId {
  if (typeof window === "undefined") return "troy";
  try {
    return parseGroqVoice(
      window.localStorage.getItem(GROQ_VOICE_STORAGE_KEY) ?? "",
    ) ?? "troy";
  } catch (error) {
    console.warn("Could not read the saved Groq narration voice.", error);
    return "troy";
  }
}

export interface NarrationController {
  status: NarrationStatus;
  voice: NarrationVoice;
  muted: boolean;
  groqVoice: GroqVoiceId;
  setGroqVoice: (voice: GroqVoiceId) => void;
  setMuted: (muted: boolean) => void;
  caption: string;
  transcript: string;
  notice: string;
  canPause: boolean;
  play: (text: string, voice?: GroqVoiceId) => Promise<void>;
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
  const [muted, setMutedState] = useState(false);
  const [groqVoice, setGroqVoiceState] = useState(readGroqVoice);
  const [caption, setCaption] = useState("");
  const [transcript, setTranscript] = useState("");
  const [notice, setNotice] = useState("");
  const [canPause, setCanPause] = useState(false);
  const runIdRef = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const mutedRef = useRef(false);
  const cancelAudioRef = useRef<(() => void) | null>(null);
  const requestControllersRef = useRef(new Set<AbortController>());

  const stop = useCallback(() => {
    runIdRef.current += 1;
    requestControllersRef.current.forEach((controller) => controller.abort());
    requestControllersRef.current.clear();
    cancelAudioRef.current?.();
    cancelAudioRef.current = null;
    audioRef.current = null;

    window.speechSynthesis?.cancel?.();
    currentUtteranceRef.current = null;
    setStatus("idle");
    setVoice(null);
    setCaption("Narration stopped.");
    setCanPause(false);
  }, []);

  const setGroqVoice = useCallback((selectedVoice: GroqVoiceId) => {
    setGroqVoiceState(selectedVoice);
    try {
      window.localStorage.setItem(GROQ_VOICE_STORAGE_KEY, selectedVoice);
    } catch (error) {
      console.warn("Could not save the selected Groq narration voice.", error);
    }
  }, []);

  const setMuted = useCallback((nextMuted: boolean) => {
    mutedRef.current = nextMuted;
    setMutedState(nextMuted);
    if (audioRef.current) audioRef.current.muted = nextMuted;
    if (currentUtteranceRef.current) {
      currentUtteranceRef.current.volume = nextMuted ? 0 : 1;
    }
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
        utterance.volume = mutedRef.current ? 0 : 1;
        currentUtteranceRef.current = utterance;
        setCaption(chunks[index]);

        await new Promise<void>((resolve, reject) => {
          utterance.onend = () => {
            currentUtteranceRef.current = null;
            resolve();
          };
          utterance.onerror = (event) => {
            currentUtteranceRef.current = null;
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

  const requestGroqAudio = useCallback(
    (chunk: string, selectedVoice: GroqVoiceId) => {
      const controller = new AbortController();
      requestControllersRef.current.add(controller);
      return fetch("/api/narration", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: chunk, voice: selectedVoice }),
        signal: controller.signal,
      })
        .then(async (response) => {
          const contentType = response.headers.get("content-type") ?? "";
          if (!response.ok || !contentType.startsWith("audio/")) {
            throw new Error("Groq narration is unavailable.");
          }
          return response.blob();
        })
        .finally(() => requestControllersRef.current.delete(controller));
    },
    [],
  );

  const play = useCallback(
    async (text: string, selectedVoice = groqVoice) => {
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
      const captureAudio = (promise: Promise<Blob>) =>
        promise.then(
          (blob) => ({ blob }) as const,
          (error: unknown) => ({ error }) as const,
        );
      let pendingAudio = captureAudio(
        requestGroqAudio(chunks[nextChunk], selectedVoice),
      );
      try {
        while (nextChunk < chunks.length) {
          if (runIdRef.current !== runId) return;

          setStatus("loading");
          setCanPause(false);
          const result = await pendingAudio;
          if ("error" in result) throw result.error;
          if (runIdRef.current !== runId) return;

          const currentChunk = nextChunk;
          const nextIndex = currentChunk + 1;
          setVoice("groq");
          setStatus("speaking");
          setCanPause(true);
          setCaption(chunks[currentChunk]);
          const nextAudio =
            nextIndex < chunks.length
              ? captureAudio(requestGroqAudio(chunks[nextIndex], selectedVoice))
              : null;
          await playAudio(
            result.blob,
            runId,
            (id) => runIdRef.current === id,
            (audio, cancel) => {
              audio.muted = mutedRef.current;
              audioRef.current = audio;
              cancelAudioRef.current = cancel;
            },
          );
          if (runIdRef.current !== runId) return;
          audioRef.current = null;
          cancelAudioRef.current = null;
          nextChunk = nextIndex;
          if (nextAudio) pendingAudio = nextAudio;
        }

        if (runIdRef.current === runId) {
          setStatus("idle");
          setCanPause(false);
        }
      } catch {
        if (runIdRef.current !== runId) return;
        requestControllersRef.current.forEach((controller) => controller.abort());
        requestControllersRef.current.clear();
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
    [groqVoice, requestGroqAudio, speakWithBrowser, stop],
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
      const runId = runIdRef.current;
      void audioRef.current.play().catch(() => {
        if (runIdRef.current !== runId) return;
        stop();
        setNotice("Audio could not resume. Press Play to start the narration again.");
      });
    } else if (
      voice === "browser" &&
      typeof window.speechSynthesis?.resume === "function"
    ) {
      window.speechSynthesis.resume();
    }
    setStatus("speaking");
  }, [status, stop, voice]);

  const reset = useCallback(() => {
    stop();
    setVoice(null);
    setCaption("");
    setTranscript("");
    setNotice("");
  }, [stop]);

  useEffect(() => {
    const requestControllers = requestControllersRef.current;
    return () => {
      runIdRef.current += 1;
      requestControllers.forEach((controller) => controller.abort());
      requestControllers.clear();
      cancelAudioRef.current?.();
      window.speechSynthesis?.cancel?.();
    };
  }, []);

  return {
    status,
    voice,
    muted,
    groqVoice,
    setGroqVoice,
    setMuted,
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
