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
                ? "Groq voice"
              : voice === "browser"
                  ? "Browser voice"
                  : `${speakerName} is ready`}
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
      <p className="narration-caption" aria-live="polite">
        {caption || `Press Play to hear ${speakerName} speak.`}
      </p>
      {notice && (
        <p className="narration-notice" role="status">
          {notice}
        </p>
      )}
      <details className="narration-transcript">
        <summary>Read transcript</summary>
        <p>{transcript || "The transcript appears here when narration starts."}</p>
      </details>
      <p className="narration-privacy">
        If configured, Groq receives the displayed text; otherwise your browser speaks it.
      </p>
    </section>
  );
}
