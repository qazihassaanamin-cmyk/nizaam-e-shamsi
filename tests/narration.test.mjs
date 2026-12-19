import assert from "node:assert/strict";
import test from "node:test";
import { Readable } from "node:stream";
import { allowTtsRequest, isSameOrigin, readJsonBody, requestGroqSpeech, GroqTtsError } from "../server/groq-tts.mjs";

const settings = { apiKey: "test-key-not-real", model: "test-model", voice: "troy" };

test("origin check and bounded request window", () => {
  assert.equal(isSameOrigin("https://example.test", "example.test"), true);
  assert.equal(isSameOrigin("https://elsewhere.test", "example.test"), false);
  assert.equal(isSameOrigin(undefined, "example.test"), false);
  for (let i = 0; i < 30; i += 1) assert.equal(allowTtsRequest("test-client", 1000), true);
  assert.equal(allowTtsRequest("test-client", 1000), false);
  assert.equal(allowTtsRequest("test-client", 61_000), true);
});

test("JSON body rejects oversized and invalid input", async () => {
  assert.deepEqual(await readJsonBody(Readable.from(['{"text":"Mars"}'])), { text: "Mars" });
  await assert.rejects(readJsonBody(Readable.from(["not json"])), (error) => error instanceof GroqTtsError && error.statusCode === 400);
  await assert.rejects(readJsonBody(Readable.from(["12345"]), 4), (error) => error instanceof GroqTtsError && error.statusCode === 413);
});

test("Groq request validation does not contact the provider", async (t) => {
  const fetchMock = t.mock.method(globalThis, "fetch", () => { throw new Error("unexpected fetch"); });
  for (const [text, config, code] of [
    ["Mars", { ...settings, apiKey: undefined }, 503],
    ["", settings, 400],
    ["Mars", { ...settings, voice: "unknown" }, 400],
    ["a".repeat(194), settings, 413],
  ]) {
    await assert.rejects(requestGroqSpeech(text, config), (error) => error instanceof GroqTtsError && error.statusCode === code);
  }
  assert.equal(fetchMock.mock.callCount(), 0);
});

test("Groq request format supports a full 193-character chunk and returns provider bytes", async (t) => {
  const audio = Uint8Array.from([82, 73, 70, 70]);
  const fetchMock = t.mock.method(globalThis, "fetch", async () => new Response(audio, { headers: { "Content-Type": "audio/wav" } }));
  assert.deepEqual(await requestGroqSpeech("a".repeat(193), settings), audio);
  const [url, options] = fetchMock.mock.calls[0].arguments;
  assert.equal(url, "https://api.groq.com/openai/v1/audio/speech");
  const body = JSON.parse(options.body);
  assert.equal(body.input.length, 200);
  assert.equal(body.voice, "troy");
  assert.equal(body.response_format, "wav");
});

test("provider failures keep public error messages generic and preserve rate limiting", async (t) => {
  t.mock.method(console, "error", () => {});
  t.mock.method(globalThis, "fetch", async () => new Response("provider details", { status: 429 }));
  await assert.rejects(requestGroqSpeech("Mars", settings), (error) => error instanceof GroqTtsError && error.statusCode === 429 && !error.message.includes("provider details"));
});
