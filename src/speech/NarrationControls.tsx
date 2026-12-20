import type { NarrationController } from "./useNarration";

interface NarrationControlsProps {
  narration: NarrationController;
  onPlay: () => void;
  speakerName: string;
  compact?: boolean;
}

export function NarrationControls({
  narration,
  onPlay,
  speakerName,
  compact = false,
}: NarrationControlsProps) {
  const { status, voice, caption, transcript, notice } = narration;

  return (
    <section
      className={`narration-controls ${compact ? "is-compact" : ""}`}
      aria-label={`${speakerName} narration controls`}
    >
      <div className="narration-heading">
        <p>{speakerName}&apos;s voice</p>
        <span>
          {status === "loading"
            ? "Preparing"
            : voice === "groq"
                ? "Studio voice"
              : voice === "browser"
                  ? "Device voice"
                  : "Ready"}
        </span>
      </div>
      <div className="narration-buttons">
        {status === "speaking" ? (
          <button
            type="button"
            onClick={narration.pause}
            disabled={!narration.canPause}
            aria-label="Pause narration"
          >
            Pause
          </button>
        ) : status === "paused" ? (
          <button type="button" onClick={narration.resume} aria-label="Resume narration">
            Resume
          </button>
        ) : (
          <button
            type="button"
            onClick={onPlay}
            disabled={status === "loading"}
            aria-label="Play narration"
          >
            Play
          </button>
        )}
        <button
          type="button"
          onClick={narration.stop}
          disabled={status === "idle" && !transcript}
          aria-label="Stop narration"
        >
          Stop
        </button>
      </div>
      {caption && <p className="narration-caption" aria-live="polite">{caption}</p>}
      {notice && (
        <p className="narration-notice" role="status">
          {notice}
        </p>
      )}
      {transcript && <details className="narration-transcript">
        <summary>Read transcript</summary>
        <p>{transcript}</p>
      </details>}
      <details className="narration-privacy"><summary>Voice privacy</summary><p>Displayed narration text is sent to Groq when configured. Otherwise your device speaks it.</p></details>
    </section>
  );
}
