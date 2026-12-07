import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { performance } from "node:perf_hooks";
import {
  advance,
  newState,
  observe,
  push,
} from "../src/components/planner/navEnv.ts";
import { act, buildPolicy } from "../src/components/planner/navPolicy.ts";

const folder = "public/models/planner-nav";
const manifest = JSON.parse(await readFile(`${folder}/policy.json`, "utf8"));
const vectors = JSON.parse(
  await readFile("scripts/policy/planner-nav-vectors.json", "utf8"),
);
const bytes = await readFile(`${folder}/${manifest.weights}`);
assert.equal(bytes.length, manifest.bytes, "weights size");
const policy = buildPolicy(
  manifest,
  bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length),
);
const boxesOf = (rows) => rows.map(([x, y, w, h]) => ({ x, y, w, h }));

let observationError = 0;
for (const sample of vectors.observations) {
  const goal = { x: sample.goal[0], y: sample.goal[1] };
  const result = observe(sample.state, goal, boxesOf(sample.boxes));
  result.forEach((value, index) => {
    observationError = Math.max(
      observationError,
      Math.abs(value - sample.observation[index]),
    );
  });
}
assert.ok(observationError < 1e-12, `observations (${observationError})`);
console.log(
  `PASS observations: ${vectors.observations.length} states, max error ${observationError.toExponential(2)}`,
);

let actionError = 0;
const started = performance.now();
vectors.inputs.forEach((row, index) => {
  const action = act(policy, row);
  for (let k = 0; k < 2; k += 1)
    actionError = Math.max(
      actionError,
      Math.abs(action[k] - vectors.torchActions[index][k]),
    );
});
const perCall = (performance.now() - started) / vectors.inputs.length;
assert.ok(actionError < 1e-5, `actions (${actionError})`);
console.log(
  `PASS actions vs PyTorch: ${vectors.inputs.length} inputs, max error ${actionError.toExponential(2)}, ${(perCall * 1000).toFixed(1)} microseconds per call`,
);

let rolloutError = 0;
for (const rollout of vectors.rollouts) {
  const boxes = boxesOf(rollout.boxes);
  const goal = { x: rollout.goal[0], y: rollout.goal[1] };
  const state = newState(rollout.start[0], rollout.start[1], rollout.heading);
  rollout.states.forEach((expected, step) => {
    if (rollout.kickAt === step) push(state, rollout.kick);
    advance(state, act(policy, observe(state, goal, boxes)), boxes);
    rolloutError = Math.max(
      rolloutError,
      Math.abs(state.x - expected[0]),
      Math.abs(state.y - expected[1]),
    );
  });
}
assert.ok(rolloutError < 1e-6, `rollouts (${rolloutError})`);
console.log(
  `PASS closed-loop rollouts: ${vectors.rollouts.length} episodes of ${vectors.rollouts[0].states.length} steps, max position error ${rolloutError.toExponential(2)}`,
);
