import assert from "node:assert/strict";
import test from "node:test";
import { planets } from "../src/data/planets.ts";
import { parseVoiceNavigationCommand } from "../src/speech/voiceCommands.ts";
import { HandGestureController } from "../src/handTracking/handGestures.ts";
import { createSelfieCameraConstraints, isUserFacingCamera } from "../src/handTracking/cameraConstraints.ts";
import { getAutomaticQuality, getTextureResolution } from "../src/scene/quality.ts";

test("hand controls request only the selfie camera and reject a rear camera", () => {
  const constraints = createSelfieCameraConstraints();
  assert.equal(constraints.audio, false);
  assert.deepEqual(constraints.video.facingMode, { exact: "user" });
  assert.equal(isUserFacingCamera("user"), true);
  assert.equal(isUserFacingCamera(undefined), true);
  assert.equal(isUserFacingCamera("environment"), false);
});

test("voice navigation recognizes the Sun and all eight planets", () => {
  for (const body of planets) {
    assert.deepEqual(parseVoiceNavigationCommand(`Show ${body.name}!`), { type: "select", id: body.id });
    assert.deepEqual(parseVoiceNavigationCommand(`Go to ${body.name}`), { type: "select", id: body.id });
  }
});

test("overview and ambiguous/unrelated speech are handled deliberately", () => {
  for (const phrase of ["Overview", "Show the whole Solar System", "Show all planets"]) {
    assert.deepEqual(parseVoiceNavigationCommand(phrase), { type: "overview" });
  }
  for (const phrase of ["", "Mars is red", "show Mars and Venus", "show Pluto", "earth"]) {
    assert.equal(parseVoiceNavigationCommand(phrase), null);
  }
});

function landmarks(center = 0.5, ratio = 0.5) {
  const points = Array.from({ length: 21 }, () => ({ x: center, y: 0.5 }));
  points[0] = { x: center, y: 0.7 };
  points[9] = { x: center, y: 0.5 };
  points[4] = { x: center - ratio * 0.1, y: 0.45 };
  points[8] = { x: center + ratio * 0.1, y: 0.45 };
  return points;
}

function gestureFixture() {
  const zooms = [];
  const swipes = [];
  let calibrations = 0;
  let now = 1000;
  const controller = new HandGestureController(
    (direction) => zooms.push(direction),
    (direction) => swipes.push(direction),
    () => { calibrations += 1; },
  );
  return {
    zooms, swipes, controller,
    samples(count, center = 0.5, ratio = 0.5) {
      for (let i = 0; i < count; i += 1) {
        controller.update(landmarks(center, ratio), now);
        now += 120;
      }
    },
    missingHand(count) {
      for (let i = 0; i < count; i += 1) {
        controller.update([], now);
        now += 120;
      }
    },
    get calibrations() { return calibrations; },
  };
}

test("hand tracking calibrates and stays still without deliberate movement", () => {
  const fixture = gestureFixture();
  fixture.samples(30);
  assert.equal(fixture.calibrations, 1);
  assert.deepEqual(fixture.zooms, []);
  assert.deepEqual(fixture.swipes, []);
});

test("moving or changing pinch during calibration cannot establish a neutral baseline", () => {
  const fixture = gestureFixture();
  for (let i = 0; i < 20; i += 1) fixture.samples(1, i % 2 ? 0.4 : 0.6, i % 2 ? 0.5 : 0.8);
  assert.equal(fixture.calibrations, 0);
  fixture.samples(15);
  assert.equal(fixture.calibrations, 1);
  assert.deepEqual(fixture.zooms, []);
  assert.deepEqual(fixture.swipes, []);
});

test("pinch zoom fires once, rearms in neutral and accepts the opposite gesture", () => {
  const fixture = gestureFixture();
  fixture.samples(15);
  fixture.samples(15, 0.5, 0.08);
  assert.deepEqual(fixture.zooms, ["in"]);
  fixture.samples(15);
  fixture.samples(15, 0.5, 0.95);
  assert.deepEqual(fixture.zooms, ["in", "out"]);
});

test("horizontal movement produces one swipe and losing the hand recalibrates", () => {
  const fixture = gestureFixture();
  fixture.samples(15);
  fixture.samples(1, 0.45);
  fixture.samples(1, 0.35);
  fixture.samples(1, 0.24);
  assert.deepEqual(fixture.swipes, ["right"]);
  fixture.samples(5, 0.24);
  fixture.missingHand(8);
  fixture.samples(15);
  assert.equal(fixture.calibrations, 2);
  assert.deepEqual(fixture.zooms, []);
  assert.deepEqual(fixture.swipes, ["right"]);
});

test("automatic rendering quality respects device and frame-rate thresholds", () => {
  const desktop = { isMobile: false, memory: 8, cores: 8 };
  const mobile = { ...desktop, isMobile: true };
  assert.equal(getAutomaticQuality("low", 42, desktop), "balanced");
  assert.equal(getAutomaticQuality("balanced", 60, desktop), "high");
  assert.equal(getAutomaticQuality("balanced", 60, mobile), "balanced");
  assert.equal(getAutomaticQuality("high", 30, desktop), "balanced");
  assert.equal(getAutomaticQuality("balanced", 20, desktop), "low");
  assert.equal(getTextureResolution("high", true), "2k");
  assert.equal(getTextureResolution("high", false), "1k");
  assert.equal(getTextureResolution("low", true), "512");
});

test("Moon story covers the sourced lunar chronology and archival photo", async () => {
  const {chapters, storySources, STORY_ACCESS_DATE} = await import("../src/missions/chapters.ts");
  const {missionCraft,missionDestinations} = await import("../src/missions/missionData.ts");
  const {existsSync, readFileSync} = await import("node:fs");
  const byId = new Map(chapters.map((chapter) => [chapter.id, chapter]));
  assert.equal(chapters.length, 17);
  assert.ok(chapters.every((chapter) =>
    chapter.sourceIds.length > 0 &&
    chapter.sourceIds.every((sourceId) => storySources[sourceId]) &&
    chapter.narration.trim().length > 0
  ));
  assert.ok(Object.values(storySources).every((source) =>
    new URL(source.url).hostname.endsWith(".nasa.gov") &&
    source.accessedDate === STORY_ACCESS_DATE
  ));
  assert.match(byId.get("luna-1").narration, /fly past the Moon/i);
  assert.match(byId.get("luna-2").narration, /impacting the Moon in September 1959/i);
  assert.match(byId.get("luna-3").narration, /first images of the Moon's far side/i);
  assert.match(byId.get("ranger-7").narration, /first close-up images/i);
  assert.match(byId.get("luna-9").narration, /first successful soft landing/i);
  assert.match(byId.get("surveyor-1").narration, /first successful U\.S\. soft landing/i);
  assert.match(byId.get("apollo-8").narration, /did not land/i);
  assert.match(byId.get("apollo-10").narration, /did not land/i);
  assert.match(byId.get("apollo-11-landing").narration, /Sea of Tranquility/i);
  assert.equal(byId.get("apollo-11-landing").sourceIds.includes("apollo11Nssdc"), true);
  const photo = byId.get("surface-work").archivalMedia;
  assert.ok(photo);
  assert.ok(existsSync(`public${photo.path}`));
  assert.equal(readFileSync(`public${photo.path}`).subarray(0, 3).toString("hex"), "ffd8ff");
  assert.deepEqual(parseVoiceNavigationCommand("show the moon"),{type:"select",id:"moon"});
  assert.deepEqual(missionCraft.find(c => c.id === "space-shuttle").destinations,["earth-orbit"]);
  for (const c of missionCraft) {
    if (c.real) assert.ok(existsSync("public"+c.assetPath));
    assert.ok(c.destinations.every(id => missionDestinations.some(d => d.id === id)));
  }
});
