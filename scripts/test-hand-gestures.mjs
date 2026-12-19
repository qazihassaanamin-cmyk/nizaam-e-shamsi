import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const sourcePath = fileURLToPath(new URL("../src/handTracking/handGestures.ts", import.meta.url));
const source = await readFile(sourcePath, "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.ES2022,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;
const moduleUrl = `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`;
const { HandGestureController } = await import(moduleUrl);

function makeHand(extendedFingers = []) {
  const landmarks = Array.from({ length: 21 }, () => ({ x: 0, y: 1 }));
  landmarks[0] = { x: 0, y: 0 };
  landmarks[9] = { x: 0, y: 1 };
  const fingers = [
    { pip: 6, tip: 8 },
    { pip: 10, tip: 12 },
    { pip: 14, tip: 16 },
    { pip: 18, tip: 20 },
  ];
  for (const [index, finger] of fingers.entries()) {
    landmarks[finger.pip] = { x: 0, y: 2 };
    landmarks[finger.tip] = {
      x: 0,
      y: extendedFingers.includes(index) ? 3 : 1,
    };
  }
  return landmarks;
}

function holdPose(controller, pose, startAt) {
  for (const time of [startAt, startAt + 120, startAt + 240]) {
    controller.update(pose, time);
  }
}

const zooms = [];
let readyCount = 0;
const detections = [];
const poses = [];
const controller = new HandGestureController(
  (direction) => zooms.push(direction),
  () => { readyCount += 1; },
  (detected) => detections.push(detected),
  (pose) => poses.push(pose),
);
const fist = makeHand();
const index = makeHand([0]);
const indexAndMiddle = makeHand([0, 1]);
const openHand = makeHand([0, 1, 2, 3]);

controller.update(makeHand().slice(0, 10), 0);
holdPose(controller, openHand, 0);
assert.deepEqual(zooms, [], "incomplete and unrecognized poses do not trigger zoom");
holdPose(controller, index, 360);
assert.deepEqual(zooms, [], "zoom stays disarmed until a fist is seen");
holdPose(controller, fist, 720);
holdPose(controller, index, 1080);
assert.deepEqual(zooms, ["in"], "index pose zooms in once after a stable hold");
holdPose(controller, index, 1440);
assert.deepEqual(zooms, ["in"], "holding a zoom pose does not repeat the action");
controller.update([], 1800);
holdPose(controller, index, 2160);
assert.deepEqual(zooms, ["in"], "tracking loss disarms zoom until neutral is seen");
holdPose(controller, fist, 2520);
holdPose(controller, indexAndMiddle, 2880);
assert.deepEqual(zooms, ["in", "out"], "fist re-arms and index-plus-middle zooms out");
assert.equal(readyCount, 1, "ready status is announced once per tracking session");
assert.deepEqual(detections, [true, false, true], "hand presence reports first detection and tracking loss");
assert.deepEqual(poses, ["index", null, "fist", null, "index", null, "index", null, "fist", null, "index-middle"], "pose updates are stable and transitions clear the old pose");

console.log("Hand gesture tests passed.");