import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  allowAskRequest,
  answerAstronomyQuestion,
  AskError,
  getAskConfiguration,
  isSameOrigin,
  readAskBody,
} from "../server/groq-ask.mjs";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

async function loadLocalEnvironmentFile(name) {
  try {
    const contents = await readFile(resolve(projectRoot, name), "utf8");
    for (const line of contents.split(/\r?\n/)) {
      const match = line.match(/^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
      if (!match || match[1] in process.env) continue;
      const value = match[2].replace(/^(['"])(.*)\1$/, "$2").replace(/\s+#.*$/, "");
      process.env[match[1]] = value;
    }
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
  }
}

await loadLocalEnvironmentFile(".env");
await loadLocalEnvironmentFile(".env.local");

function sendJson(response, status, payload) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(payload));
}

function clientKey(request) {
  return request.headers["x-forwarded-for"]?.split(",")[0]?.trim()
    || request.socket.remoteAddress
    || "unknown";
}

const server = createServer(async (request, response) => {
  if (request.url?.split("?")[0] !== "/api/ask") {
    sendJson(response, 404, { error: "Not found." });
    return;
  }
  if (request.method === "GET") {
    sendJson(response, 200, getAskConfiguration());
    return;
  }
  if (request.method !== "POST") {
    response.setHeader("Allow", "GET, POST");
    sendJson(response, 405, { error: "Method not allowed." });
    return;
  }

  const origin = request.headers.origin;
  const host = request.headers.host;
  if (!isSameOrigin(origin, host, process.env.ASK_ALLOWED_ORIGINS || "")) {
    sendJson(response, 403, { error: "Same-origin requests only." });
    return;
  }
  if (!allowAskRequest(clientKey(request))) {
    sendJson(response, 429, { error: "Please wait a moment before asking again.", code: "cooldown" });
    return;
  }

  try {
    const body = await readAskBody(request);
    const result = await answerAstronomyQuestion(body, {
      apiKey: process.env.GROQ_API_KEY,
      model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
    });
    sendJson(response, 200, result);
  } catch (error) {
    const status = error instanceof AskError ? error.statusCode : 500;
    sendJson(response, status, error instanceof AskError
      ? {
          error: error.message,
          code: error.code,
          ...(error.retryAfter ? { retryAfter: error.retryAfter } : {}),
          ...(error.rateLimits ? { rateLimits: error.rateLimits } : {}),
        }
      : { error: "The astronomy guide is temporarily unavailable.", code: "server_error" });
  }
});

const port = Number(process.env.ASK_PORT || 3001);
server.listen(port, "127.0.0.1", () => {
  console.log(`[ask-api] Listening on http://127.0.0.1:${port}/api/ask (${process.env.GROQ_API_KEY ? "Groq configured" : "curated demo mode"}).`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
