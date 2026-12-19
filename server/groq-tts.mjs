const GROQ_SPEECH_ENDPOINT = "https://api.groq.com/openai/v1/audio/speech";
const MAX_INPUT_CHARACTERS = 200;
const DELIVERY_DIRECTION = "[warm] ";
const MAX_REQUESTS_PER_MINUTE = 30;
const GROQ_ENGLISH_VOICES = new Set([
  "autumn",
  "diana",
  "hannah",
  "austin",
  "daniel",
  "troy",
]);
const requestWindows = new Map();

export class GroqTtsError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.name = "GroqTtsError";
    this.statusCode = statusCode;
  }
}

export function isSameOrigin(origin, host) {
  if (!origin || !host) return false;
  try {
    return new URL(origin).host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}

export function allowTtsRequest(clientKey, now = Date.now()) {
  let window = requestWindows.get(clientKey);
  if (!window && requestWindows.size >= 1_000) {
    for (const [key, window] of requestWindows) {
      if (now - window.startedAt >= 60_000) requestWindows.delete(key);
    }
    if (requestWindows.size >= 1_000) return false;
  }

  window = requestWindows.get(clientKey);
  if (!window || now - window.startedAt >= 60_000) {
    requestWindows.set(clientKey, { startedAt: now, count: 1 });
    return true;
  }

  if (window.count >= MAX_REQUESTS_PER_MINUTE) return false;
  window.count += 1;
  return true;
}

export async function readJsonBody(request, maximumBytes = 2_048) {
  const chunks = [];
  let totalBytes = 0;

  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buffer.length;
    if (totalBytes > maximumBytes) {
      throw new GroqTtsError(413, "Narration request is too large.");
    }
    chunks.push(buffer);
  }

  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new GroqTtsError(400, "Narration request must be valid JSON.");
  }
}

export async function requestGroqSpeech(text, { apiKey, model, voice }) {
  if (!apiKey) {
    throw new GroqTtsError(503, "Groq narration is not configured.");
  }
  if (typeof text !== "string" || !text.trim()) {
    throw new GroqTtsError(400, "Narration text is required.");
  }
  if (!GROQ_ENGLISH_VOICES.has(voice)) {
    throw new GroqTtsError(400, "The selected Groq narration voice is not supported.");
  }
  const input = `${DELIVERY_DIRECTION}${text.trim()}`;
  if (Array.from(input).length > MAX_INPUT_CHARACTERS) {
    throw new GroqTtsError(413, "Narration text exceeds the 200-character limit.");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30_000);
  try {
    const response = await fetch(GROQ_SPEECH_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        input,
        voice,
        response_format: "wav",
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      // Keep upstream diagnostics in server logs only; never expose provider details to visitors.
      const providerError = (await response.text()).slice(0, 1_000);
      console.error("[groq-tts] Groq API returned an error:", {
        status: response.status,
        statusText: response.statusText,
        body: providerError,
        model,
        voice,
      });

      throw new GroqTtsError(
        response.status === 429 ? 429 : 502,
        response.status === 429
          ? "Groq narration is rate-limited."
          : "Groq narration request failed.",
      );
    }

    const audio = new Uint8Array(await response.arrayBuffer());
    if (audio.length === 0) {
      throw new GroqTtsError(502, "Groq returned empty audio.");
    }
    return audio;
  } catch (error) {
    if (error instanceof GroqTtsError) throw error;
    throw new GroqTtsError(502, "Groq narration is temporarily unavailable.");
  } finally {
    clearTimeout(timeout);
  }
}
