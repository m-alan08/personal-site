import argparse
import hashlib
import json
from pathlib import Path

import numpy as np
import torch

from navenv import BROWSER_BOXES, OBS_DIM, NavEnv, advance, new_state, observe, push
from train import CONFIG, ActorCritic

ROOT = Path(__file__).resolve().parents[2]


def numpy_actor(layers, obs):
    x = np.asarray(obs, np.float64)
    for index, (weight, bias) in enumerate(layers):
        x = weight.astype(np.float64) @ x + bias.astype(np.float64)
        x = np.tanh(x) if index < len(layers) - 1 else np.clip(x, -1.0, 1.0)
    return x


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--run", default="training/planner-policy/runs/ppo-seed7")
    args = parser.parse_args()
    run = Path(args.run)
    model = ActorCritic(CONFIG["hidden"], CONFIG["initial_log_std"])
    model.load_state_dict(torch.load(run / "model.pt"))
    model.eval()
    linear = [m for m in model.actor if isinstance(m, torch.nn.Linear)]
    layers = [(m.weight.detach().numpy().astype(np.float32), m.bias.detach().numpy().astype(np.float32)) for m in linear]
    blob = b"".join(w.astype("<f4").tobytes() + b.astype("<f4").tobytes() for w, b in layers)
    folder = ROOT / "public/models/planner-nav"
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "actor.bin").write_bytes(blob)
    config = json.loads((run / "config.json").read_text())
    evaluation_path = ROOT / "training/planner-policy/results/evaluation.json"
    manifest = {
        "weights": "actor.bin",
        "bytes": len(blob),
        "sha256": hashlib.sha256(blob).hexdigest(),
        "layers": [[int(w.shape[1]), int(w.shape[0])] for w, _ in layers],
        "activation": "tanh",
        "parameters": int(sum(w.size + b.size for w, b in layers)),
        "observation": f"{OBS_DIM} values: 16 range readings, goal in body frame, goal distance, body-frame velocity, previous action",
        "action": "turn rate and forward speed, each in [-1, 1]",
        "training": {"algorithm": config["algorithm"], "seed": config["seed"], "steps": config["total_steps"]},
    }
    if evaluation_path.exists():
        manifest["evaluation"] = json.loads(evaluation_path.read_text())["families"]
    (folder / "policy.json").write_text(json.dumps(manifest, indent=2) + "\n")

    rng = np.random.default_rng(123)
    env = NavEnv()
    observations = []
    for seed in range(40):
        env.reset(seed=500 + seed)
        for _ in range(5):
            env.step(rng.uniform(-1, 1, 2))
            observations.append(
                {
                    "state": dict(env.state),
                    "goal": list(env.goal),
                    "boxes": [list(b) for b in env.boxes],
                    "observation": observe(env.state, env.goal, env.boxes),
                }
            )
    inputs = rng.uniform(-1.5, 1.5, (200, OBS_DIM)).astype(np.float32)
    inputs[:, :16] = np.abs(inputs[:, :16]) / 1.5
    with torch.no_grad():
        torch_actions = model.actor(torch.as_tensor(inputs)).clamp(-1, 1).numpy()
    rollouts = []
    for seed, (start, goal, kick) in enumerate([((40.0, 120.0), (400.0, 60.0), None), ((410.0, 150.0), (60.0, 40.0), 1.3), ((230.0, 160.0), (240.0, 20.0), 4.0)]):
        boxes = [list(b) for b in BROWSER_BOXES]
        state = new_state(start[0], start[1], 0.3 * seed)
        states = []
        for step in range(300):
            if kick is not None and step == 40:
                push(state, kick)
            action = numpy_actor(layers, observe(state, goal, BROWSER_BOXES))
            advance(state, action, BROWSER_BOXES)
            states.append([state["x"], state["y"], state["heading"]])
        rollouts.append({"start": list(start), "heading": 0.3 * seed, "goal": list(goal), "boxes": boxes, "kickAt": 40 if kick is not None else None, "kick": kick, "states": states})
    vectors = {
        "observations": observations,
        "inputs": inputs.tolist(),
        "torchActions": torch_actions.tolist(),
        "rollouts": rollouts,
    }
    (ROOT / "scripts/policy").mkdir(parents=True, exist_ok=True)
    (ROOT / "scripts/policy/planner-nav-vectors.json").write_text(json.dumps(vectors))
    print(json.dumps({k: manifest[k] for k in ("bytes", "parameters", "sha256")}))


if __name__ == "__main__":
    main()
