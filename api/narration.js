import {
  allowTtsRequest,
  GroqTtsError,
  isSameOrigin,
  readJsonBody,
  requestGroqSpeech,
} from "../server/groq-tts.mjs";

function sendJson(response, statusCode, message) {
  response.status(statusCode).setHeader("Content-Type", "application/json; charset=utf-8");
  response.end(JSON.stringify({ error: message }));
}

export default async function handler(request, response) {
  if (request.method === "GET") {
    response.status(200).setHeader("Cache-Control", "no-store");
    response.setHeader("Content-Type", "application/json; charset=utf-8");
    response.end(JSON.stringify({ available: Boolean(process.env.GROQ_API_KEY) }));
    return;
  }

  if (request.method !== "POST") {
    response.setHeader("Allow", "GET, POST");
    return sendJson(response, 405, "Method not allowed.");
  }

  if (!isSameOrigin(request.headers.origin, request.headers.host)) {
    return sendJson(response, 403, "Same-origin requests only.");
  }

  const clientKey = request.headers["x-forwarded-for"]?.split(",")[0]?.trim()
    || request.socket?.remoteAddress
    || "unknown";
  if (!allowTtsRequest(clientKey)) {
    return sendJson(response, 429, "Narration request limit reached.");
  }

  try {
    let body = request.body ?? await readJsonBody(request);
    if (typeof body === "string") {
      if (Buffer.byteLength(body, "utf8") > 2_048) {
        throw new GroqTtsError(413, "Narration request is too large.");
      }
      try {
        body = JSON.parse(body);
      } catch {
        throw new GroqTtsError(400, "Narration request must be valid JSON.");
      }
    } else if (Buffer.byteLength(JSON.stringify(body), "utf8") > 2_048) {
      throw new GroqTtsError(413, "Narration request is too large.");
    }
    const text = body && typeof body === "object" ? body.text : undefined;
    const audio = await requestGroqSpeech(text, {
      apiKey: process.env.GROQ_API_KEY,
      model: process.env.GROQ_TTS_MODEL || "canopylabs/orpheus-v1-english",
      voice: body && typeof body === "object" && typeof body.voice === "string"
        ? body.voice
        : process.env.GROQ_TTS_VOICE || "troy",
    });

    response.status(200);
    response.setHeader("Content-Type", "audio/wav");
    response.setHeader("Cache-Control", "no-store");
    response.end(Buffer.from(audio));
  } catch (error) {
    const statusCode = error instanceof GroqTtsError ? error.statusCode : 500;
    const message = error instanceof GroqTtsError
      ? error.message
      : "Narration service failed.";
    sendJson(response, statusCode, message);
  }
}
