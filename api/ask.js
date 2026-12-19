import {
  allowAskRequest,
  answerAstronomyQuestion,
  AskError,
  getAskConfiguration,
  isSameOrigin,
} from "../server/groq-ask.mjs";

function sendJson(response, statusCode, payload) {
  response.status(statusCode);
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  response.end(JSON.stringify(payload));
}

function clientKey(request) {
  return request.headers["x-forwarded-for"]?.split(",")[0]?.trim()
    || request.socket?.remoteAddress
    || "unknown";
}

export default async function handler(request, response) {
  response.setHeader("Cache-Control", "no-store");
  if (request.method === "GET") {
    return sendJson(response, 200, getAskConfiguration());
  }
  if (request.method !== "POST") {
    response.setHeader("Allow", "GET, POST");
    return sendJson(response, 405, { error: "Method not allowed." });
  }
  if (!isSameOrigin(request.headers.origin, request.headers.host, process.env.ASK_ALLOWED_ORIGINS || "")) {
    return sendJson(response, 403, { error: "Same-origin requests only." });
  }
  const contentLength = Number(request.headers["content-length"] || 0);
  if (contentLength > 12_288) {
    return sendJson(response, 413, { error: "That request is too large.", code: "body_too_large" });
  }
  if (!allowAskRequest(clientKey(request))) {
    return sendJson(response, 429, { error: "Please wait a moment before asking again.", code: "cooldown" });
  }

  try {
    let body = request.body;
    if (typeof body === "string") {
      if (Buffer.byteLength(body, "utf8") > 12_288) {
        throw new AskError(413, "That request is too large.", "body_too_large");
      }
      try {
        body = JSON.parse(body);
      } catch {
        throw new AskError(400, "Please send a valid question.", "invalid_json");
      }
    } else if (Buffer.byteLength(JSON.stringify(body ?? {}), "utf8") > 12_288) {
      throw new AskError(413, "That request is too large.", "body_too_large");
    }

    const result = await answerAstronomyQuestion(body, {
      apiKey: process.env.GROQ_API_KEY,
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
    });
    return sendJson(response, 200, result);
  } catch (error) {
    const status = error instanceof AskError ? error.statusCode : 500;
    const payload = error instanceof AskError
      ? {
          error: error.message,
          code: error.code,
          ...(error.retryAfter ? { retryAfter: error.retryAfter } : {}),
          ...(error.rateLimits ? { rateLimits: error.rateLimits } : {}),
        }
      : { error: "The astronomy guide is temporarily unavailable.", code: "server_error" };
    return sendJson(response, status, payload);
  }
}
