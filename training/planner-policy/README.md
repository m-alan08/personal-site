# Planner figure navigation policy

This folder trains the small policy that steers the robot in the navigation figure on the Projects page. The policy is learned 2D navigation in a simplified kinematic environment. It does not control joints: the legs in the figure are a procedural animation driven by the body's motion.

## Environment

`navenv.py` defines `NavEnv`, a Gymnasium environment. The browser runs a line by line TypeScript port of the same dynamics in `src/components/planner/navEnv.ts`. Both read their constants from `src/components/planner/spec.json`, so the two cannot drift apart silently.

- Field: 440 by 180, the same coordinates as the figure's SVG
- Robot: a disc of radius 15 with a heading, controlled at 15 Hz
- Blocks: axis-aligned rectangles. Contact pushes the robot out of the block and removes the velocity into it
- Goal: reached within 8 units of its centre
- Episode limit: 450 steps (30 seconds)

**Action** (2 values in [-1, 1]): turn rate (times 3.2 rad/s) and forward speed (mapped to 0 to 34 units/s). The robot cannot reverse or strafe, which matches how the figure's robot moves.

**Observation** (23 values):

- 16 range readings, evenly spaced around the body, of clearance to blocks and walls, up to 120 units
- goal position in the body frame and goal distance
- velocity in the body frame
- the previous action

The policy sees only local range readings and the goal. It never receives a map, a path or waypoints.

**Reward**: 0.1 times progress along the shortest path to the goal, a 0.01 step cost, 0.3 per step in contact with a block or wall, 0.05 times the squared change in action, and 10 on reaching the goal. The shortest path distance comes from a 5 unit grid search and is used only in the reward, never in the observation. A policy that always moves straight at the goal cannot collect the progress reward around a block, which discourages oscillation in front of obstacles.

**Randomisation**: every episode draws 1 to 3 blocks. Half of them use the figure's two block sizes, possibly rotated by 90 degrees, and half have random sizes. The start, the start heading and the goal are random, with the goal at least 120 units from the start and reachable. During an episode the robot may be pushed, the goal may move and a block may move, as in the figure.

## Training

PPO with a clipped surrogate and GAE, in `train.py`. PPO was chosen because the action is a small continuous vector, the environment steps in about 0.1 ms on a CPU so sample efficiency matters less than stability, and PPO needs no replay buffer or target networks.

| Setting                  | Value                                   |
| ------------------------ | --------------------------------------- |
| Seed                     | 7                                       |
| Environments             | 64                                      |
| Steps per rollout        | 256 per environment                     |
| Total steps              | 6,000,000                               |
| Epochs and minibatches   | 8 and 8                                 |
| Learning rate            | 3e-4, decayed linearly to 0             |
| Discount and GAE lambda  | 0.99 and 0.95                           |
| Clip, value coefficient  | 0.2, 0.5                                |
| Entropy coefficient      | 0                                       |
| Gradient norm clip       | 0.5                                     |
| Actor                    | 23, 64, 64, 2 with tanh, output clipped |
| Critic                   | separate, same shape with one output    |
| Initial log standard dev | -0.5, state independent                 |

Training took 13 minutes on an Apple M5 MacBook Pro CPU with 4 threads. `runs/ppo-seed7/` holds the config, the per-iteration log and the checkpoint. The checkpoint was trained before a fix to rejected block moves, which used to displace the robot even when the move was refused. Retraining with the current environment will not reproduce it exactly. Re-evaluating it after the fix changed only the browser_layout learned results, by less than the rounding in the table below.

## Evaluation

`evaluate.py` runs the deterministic policy (the mean action) and the scripted baseline on the same 200 held-out seeds (100000 to 100199) in each family. The 64 training environments are seeded 7000 to 7063 and keep drawing from those generators, so evaluation uses separate seeds and freshly drawn layouts.

- **nominal**: the training distribution without disturbances
- **events**: the training distribution with pushes, goal moves and block moves
- **browser_layout**: the figure's own two blocks with random start, goal and disturbances
- **four_boxes_unseen**: four blocks, more than the policy saw in training

The scripted baseline (`baseline.py`, ported to `src/components/planner/scripted.ts`) plans with A\* on an 8 unit grid, smooths the path and follows it with pure pursuit. It has the full map, so it is a strong reference rather than a strawman.

Collision rate is the share of episodes with at least one contact step. Contact steps also count sliding along a block. Path efficiency is the shortest path length to the goal disc divided by the distance travelled. It is reported only without disturbances, because a moved goal changes the shortest path.

| Family            | Controller | Success | Collision rate | Contact steps | Seconds to goal | Path efficiency |
| ----------------- | ---------- | ------- | -------------- | ------------- | --------------- | --------------- |
| nominal           | learned    | 96.5%   | 32.0%          | 14.0          | 7.06            | 0.904           |
| nominal           | scripted   | 100.0%  | 34.0%          | 3.8           | 7.04            | 0.994           |
| events            | learned    | 98.0%   | 37.0%          | 12.6          | 7.45            | n/a             |
| events            | scripted   | 100.0%  | 38.5%          | 4.3           | 7.36            | n/a             |
| browser_layout    | learned    | 100.0%  | 81.0%          | 21.1          | 9.55            | n/a             |
| browser_layout    | scripted   | 100.0%  | 77.5%          | 10.5          | 8.70            | n/a             |
| four_boxes_unseen | learned    | 92.0%   | 60.5%          | 32.7          | 7.96            | 0.882           |
| four_boxes_unseen | scripted   | 99.0%   | 58.0%          | 7.9           | 7.57            | 0.991           |

The learned policy matches the baseline on the figure's own layout and stays within a few points of it elsewhere, but it spends two to four times as many steps in contact and takes slightly longer paths. `results/trajectories/` draws eight episodes per family and every failed learned episode (`learned-failures.html`). Most failures share a cause: the goal sits behind a block that is close to a wall or another block, and the policy enters the pocket and dithers until the time limit. A few failures crawl slowly in open space. A reactive policy without memory or a map cannot tell a dead end from a way around once it is inside one.

**Ablation**: a second run with range readings up to 200 units and 10,000,000 steps (`runs/ppo-seed7-range200/`, `results-range200/`) halved contact steps on four blocks (18.0) but dropped to 97.5% success on the figure's layout. It did not remove the dead end failures, so the 120 unit run is the one in the browser. The ablation checkpoint needs `rays.range` set to 200 in `spec.json` to evaluate again.

## Export and browser parity

`export.py` writes the actor to `public/models/planner-nav/actor.bin` (little-endian float32, weights then biases per layer) with a manifest in `policy.json`. The actor has 5,826 parameters and the weight file is 23,304 bytes. It also writes `scripts/policy/planner-nav-vectors.json` for the parity test.

`scripts/test-planner-policy.mjs` runs in `npm test` and checks the TypeScript code against Python:

- observations from 200 environment states agree to 1e-12
- actions from 200 inputs agree with PyTorch to 1e-5 (measured 3.2e-7)
- three closed-loop rollouts of 300 steps in the figure's layout, one with a push, agree in position to 1e-6 (measured 4.8e-12)

In the browser the figure fetches the weights, runs the network on every 15 Hz control step in plain TypeScript, and draws the dotted route by rolling the same policy forward. There is no server, external API or GPU. If the weights fail to load, the robot stays still. `?controller=scripted` switches to the baseline for development, and the caption says so.

## Reproduce

Python 3 with the versions in `requirements.txt`. From the repository root:

```
python training/planner-policy/train.py
python training/planner-policy/evaluate.py
python training/planner-policy/export.py
node scripts/test-planner-policy.mjs
```
