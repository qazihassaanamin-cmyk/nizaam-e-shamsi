import { useCallback, useEffect, useRef, useState } from "react";
import { parseVoiceNavigationCommand, type VoiceNavigationCommand } from "./voiceCommands";

interface SpeechRecognitionAlternativeLike {
  readonly transcript: string;
}

interface SpeechRecognitionResultLike extends ArrayLike<SpeechRecognitionAlternativeLike> {
  readonly isFinal: boolean;
}

interface SpeechRecognitionEventLike extends Event {
  readonly results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike extends Event {
  readonly error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

interface SpeechRecognitionWindow {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

export interface VoiceCommandsController {
  supported: boolean;
  listening: boolean;
  message: string;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionConstructor() {
  if (typeof window === "undefined") return undefined;
  const speechWindow = window as unknown as SpeechRecognitionWindow;
  return speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
}

/**
 * One explicit tap listens for one command. The microphone is never opened
 * automatically and recognition is stopped when the browser finishes the phrase.
 */
export function useVoiceCommands(
  onCommand: (command: VoiceNavigationCommand) => void,
): VoiceCommandsController {
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const [listening, setListening] = useState(false);
  const [message, setMessage] = useState("");
  const supported = Boolean(getSpeechRecognitionConstructor());

  const stop = useCallback(() => {
    const recognition = recognitionRef.current;
    recognitionRef.current = null;

    if (recognition) {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      try {
        recognition.abort();
      } catch {
        // The browser may already have ended the one-shot recognition session.
      }
    }

    setListening(false);
    setMessage("Voice command listening stopped.");
  }, []);

  const start = useCallback(() => {
    if (recognitionRef.current) return;

    const Recognition = getSpeechRecognitionConstructor();
    if (!Recognition) {
      setMessage("Voice commands are not supported in this browser. Use the planet selector instead.");
      return;
    }

    const recognition = new Recognition();
    recognitionRef.current = recognition;
    recognition.lang = "en-US";
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      if (recognitionRef.current !== recognition) return;
      // One recognition session handles at most one final command.
      recognition.onresult = null;
      const transcript = event.results[0]?.[0]?.transcript?.trim() ?? "";
      if (!transcript) {
        setMessage('I did not catch that. Tap Voice and try saying "show Mars".');
        return;
      }

      const command = parseVoiceNavigationCommand(transcript);
      if (command?.type === "overview") {
        onCommand(command);
        setMessage('Heard "' + transcript + '". Showing the whole Solar System.');
      } else if (command?.type === "select") {
        onCommand(command);
        const bodyName = command.id.charAt(0).toUpperCase() + command.id.slice(1);
        setMessage('Heard "' + transcript + '". Showing ' + bodyName + '.');
      } else {
        setMessage('Heard "' + transcript + '". Try "show Mars" or "show the whole Solar System".');
      }
    };

    recognition.onerror = (event) => {
      if (recognitionRef.current !== recognition) return;
      recognitionRef.current = null;
      setListening(false);

      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setMessage("Microphone permission was denied. Allow microphone access in your browser, then try again.");
      } else if (event.error === "audio-capture") {
        setMessage("No microphone was found. Connect a microphone or use the planet selector.");
      } else if (event.error === "no-speech") {
        setMessage('No speech detected. Tap Voice and say a command such as "show Mars".');
      } else if (event.error === "network") {
        setMessage("The browser speech-recognition service could not connect. Use the planet selector instead.");
      } else if (event.error !== "aborted") {
        setMessage("Voice recognition had a problem. You can still use the planet selector.");
      }
    };

    recognition.onend = () => {
      if (recognitionRef.current !== recognition) return;
      recognitionRef.current = null;
      setListening(false);
    };

    setListening(true);
    setMessage('Listening… say "show Mars" or "go to Jupiter".');

    try {
      recognition.start();
    } catch {
      if (recognitionRef.current === recognition) recognitionRef.current = null;
      setListening(false);
      setMessage("Voice recognition could not start. Check microphone permission and try again.");
    }
  }, [onCommand]);

  useEffect(
    () => () => {
      const recognition = recognitionRef.current;
      recognitionRef.current = null;
      if (!recognition) return;

      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      try {
        recognition.abort();
      } catch {
        // Ignore teardown errors when the browser has already stopped listening.
      }
    },
    [],
  );

  useEffect(() => {
    const stopWhenHidden = () => {
      if (document.visibilityState !== "visible" && recognitionRef.current) stop();
    };
    document.addEventListener("visibilitychange", stopWhenHidden);
    return () => document.removeEventListener("visibilitychange", stopWhenHidden);
  }, [stop]);

  useEffect(() => {
    if (listening || !message) return;
    const timer = window.setTimeout(() => setMessage(""), 6000);
    return () => window.clearTimeout(timer);
  }, [listening, message]);

  return { supported, listening, message, start, stop };
}
