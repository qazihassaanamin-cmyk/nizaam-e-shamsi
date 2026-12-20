import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import {
  allowTtsRequest,
  GroqTtsError,
  isSameOrigin,
  readJsonBody,
  requestGroqSpeech,
} from "./server/groq-tts.mjs";
import { copyFileSync, mkdirSync, createReadStream } from "node:fs";
import { resolve, join } from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";
import type { Plugin, PreviewServer, ViteDevServer } from "vite";

function sendJson(response: ServerResponse, statusCode: number, message: string) {
  sendJsonPayload(response, statusCode, { error: message });
}

function sendJsonPayload(
  response: ServerResponse,
  statusCode: number,
  payload: Record<string, unknown>,
) {
  response.statusCode = statusCode;
  response.setHeader("Content-Type", "application/json; charset=utf-8");
  response.setHeader("Cache-Control", "no-store");
  response.end(JSON.stringify(payload));
}

function narrationApi(environment: Record<string, string>): Plugin {
  const handler = (request: IncomingMessage, response: ServerResponse) => {
    void (async () => {
      if (request.method === "GET") {
        sendJsonPayload(response, 200, {
          available: Boolean(environment.GROQ_API_KEY),
        });
        return;
      }

      if (request.method !== "POST") {
        response.setHeader("Allow", "POST");
        sendJson(response, 405, "Method not allowed.");
        return;
      }

      const originHeader = request.headers.origin;
      const origin = Array.isArray(originHeader) ? originHeader[0] : originHeader;
      const hostHeader = request.headers.host;
      const host = Array.isArray(hostHeader) ? hostHeader[0] : hostHeader;
      if (!isSameOrigin(origin, host)) {
        sendJson(response, 403, "Same-origin requests only.");
        return;
      }

      const forwarded = request.headers["x-forwarded-for"];
      const clientKey =
        (Array.isArray(forwarded) ? forwarded[0] : forwarded)
          ?.split(",")[0]
          ?.trim() ||
        request.socket.remoteAddress ||
        "unknown";
      if (!allowTtsRequest(clientKey)) {
        sendJson(response, 429, "Narration request limit reached.");
        return;
      }

      try {
        const body = await readJsonBody(request);
        const text =
          body && typeof body === "object" && "text" in body
            ? body.text
            : undefined;
        const audio = await requestGroqSpeech(text, {
          apiKey: environment.GROQ_API_KEY,
          model: environment.GROQ_TTS_MODEL || "canopylabs/orpheus-v1-english",
          voice:
            body &&
            typeof body === "object" &&
            "voice" in body &&
            typeof body.voice === "string"
              ? body.voice
              : environment.GROQ_TTS_VOICE || "troy",
        });

        response.statusCode = 200;
        response.setHeader("Content-Type", "audio/wav");
        response.setHeader("Cache-Control", "no-store");
        response.end(Buffer.from(audio));
      } catch (error) {
        sendJson(
          response,
          error instanceof GroqTtsError ? error.statusCode : 500,
          error instanceof GroqTtsError
            ? error.message
            : "Narration service failed.",
        );
      }
    })();
  };

  const middleware = (server: ViteDevServer | PreviewServer) => {
    server.middlewares.use("/api/narration", handler);
  };

  return {
    name: "groq-narration-api",
    configureServer: middleware,
    configurePreviewServer: middleware,
  };
}

// Draco-compressed NASA GLBs must decode even if a third-party CDN is blocked.
// Ship the pinned Three.js decoder only on demand, using the package's exact files.
function localRuntimeFiles(name: string, base: string, packagePath: string, files: string[]): Plugin {
  const source = resolve(packagePath);
  return {
    name,
    configureServer(server) {
      server.middlewares.use(base, (req, res, next) => {
        const name = req.url?.split("?")[0]?.replace(/^\//, "") ?? "";
        if (!files.includes(name)) return next();
        res.setHeader("Content-Type", name.endsWith(".wasm") ? "application/wasm" : "text/javascript");
        createReadStream(join(source, name)).pipe(res);
      });
    },
    writeBundle(options) {
      const destination = join(options.dir ?? "dist", base.slice(1));
      mkdirSync(destination, { recursive: true });
      for (const file of files) copyFileSync(join(source, file), join(destination, file));
    },
  };
}

export default defineConfig(({ mode }) => {
  const environment = loadEnv(mode, process.cwd(), "");
  const askPort = process.env.ASK_PORT || environment.ASK_PORT || "3001";
  return {
    plugins: [
      react(), narrationApi(environment),
      localRuntimeFiles("local-draco", "/assets/decoders/draco/", "node_modules/three/examples/jsm/libs/draco/gltf",
        ["draco_decoder.js", "draco_decoder.wasm", "draco_wasm_wrapper.js"]),
      localRuntimeFiles("local-mediapipe-wasm", "/assets/mediapipe/wasm/", "node_modules/@mediapipe/tasks-vision/wasm",
        ["vision_wasm_internal.js", "vision_wasm_internal.wasm", "vision_wasm_nosimd_internal.js", "vision_wasm_nosimd_internal.wasm"]),
    ],
    server: {
      proxy: {
        "/api/ask": {
          target: `http://127.0.0.1:${askPort}`,
          changeOrigin: false,
        },
      },
    },
    resolve: {
      dedupe: ["react", "react-dom", "three"],
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes("node_modules/three/")) return "three-vendor";
            if (id.includes("node_modules/@react-three/fiber/")) return "fiber-vendor";
            if (id.includes("node_modules/@react-three/drei/")) return "drei-vendor";
          },
        },
      },
    },
  };
});
