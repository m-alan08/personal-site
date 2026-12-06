import argparse
import json
from pathlib import Path

import numpy as np
import torch

from baseline import ScriptedController
from evaluate_lib import FAMILIES, run_episode, summarise
from navenv import HEIGHT, WIDTH, NavEnv
from train import CONFIG, ActorCritic


def learned_factory(model):
    def factory():
        def act(env, obs):
            with torch.no_grad():
                return model.actor(torch.as_tensor(obs)).clamp(-1, 1).numpy()

        return act

    return factory


def scripted_factory():
    controller = ScriptedController()
    return lambda env, obs: controller.act(env.state, env.goal, env.boxes)


def svg_episode(boxes, goal, paths, title):
    parts = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {HEIGHT + 18}" width="{WIDTH}" height="{HEIGHT + 18}">']
    parts.append(f'<rect width="{WIDTH}" height="{HEIGHT}" fill="#141416" stroke="#4a4a4f"/>')
    for x, y, w, h in boxes:
        parts.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="6" fill="#1b1b1e" stroke="#6a6a70" stroke-width="2"/>')
    for colour, path in paths:
        points = " ".join(f"{x:.1f},{y:.1f}" for x, y in path)
        parts.append(f'<polyline points="{points}" fill="none" stroke="{colour}" stroke-width="2"/>')
        parts.append(f'<circle cx="{path[0][0]:.1f}" cy="{path[0][1]:.1f}" r="4" fill="{colour}"/>')
    parts.append(f'<circle cx="{goal[0]:.1f}" cy="{goal[1]:.1f}" r="8" fill="none" stroke="#ef5a52" stroke-width="2"/>')
    parts.append(f'<text x="4" y="{HEIGHT + 14}" fill="#ececea" font-size="12" font-family="monospace">{title}</text>')
    parts.append("</svg>")
    return "".join(parts)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--run", default="training/planner-policy/runs/ppo-seed7")
    parser.add_argument("--episodes", type=int, default=200)
    parser.add_argument("--out", default="training/planner-policy/results")
    args = parser.parse_args()
    out = Path(args.out)
    (out / "trajectories").mkdir(parents=True, exist_ok=True)
    model = ActorCritic(CONFIG["hidden"], CONFIG["initial_log_std"])
    model.load_state_dict(torch.load(Path(args.run) / "model.pt"))
    model.eval()
    seeds = list(range(100_000, 100_000 + args.episodes))
    report = {"seeds": [seeds[0], seeds[-1]], "families": {}}
    failures = []
    for name, kwargs in FAMILIES.items():
        env = NavEnv(**kwargs)
        rows = {"learned": [], "scripted": []}
        for seed in seeds:
            learned = run_episode(env, learned_factory(model)(), seed, record=True)
            scripted = run_episode(env, scripted_factory(), seed, record=True)
            rows["learned"].append(learned)
            rows["scripted"].append(scripted)
            if not learned["success"]:
                failures.append((name, seed, learned, scripted))
        report["families"][name] = {key: summarise(value) for key, value in rows.items()}
        sheet = []
        for index in range(8):
            l, s = rows["learned"][index], rows["scripted"][index]
            title = f"{name} seed {seeds[index]}: learned {'ok' if l['success'] else 'FAIL'}, scripted {'ok' if s['success'] else 'FAIL'}"
            sheet.append(svg_episode(l["boxes"], l["goal"], [("#8a8d93", s["trajectory"]), ("#ef5a52", l["trajectory"])], title))
        (out / "trajectories" / f"{name}.html").write_text("<body style='background:#0c0c0d;display:grid;grid-template-columns:repeat(2,440px);gap:8px'>" + "".join(sheet) + "</body>")
    sheet = [
        svg_episode(l["boxes"], l["goal"], [("#8a8d93", s["trajectory"]), ("#ef5a52", l["trajectory"])], f"{name} seed {seed}: learned FAIL")
        for name, seed, l, s in failures[:16]
    ]
    (out / "trajectories" / "learned-failures.html").write_text("<body style='background:#0c0c0d;display:grid;grid-template-columns:repeat(2,440px);gap:8px'>" + "".join(sheet) + "</body>")
    report["learned_failures"] = [{"family": name, "seed": seed} for name, seed, _, _ in failures]
    (out / "evaluation.json").write_text(json.dumps(report, indent=2))
    print(json.dumps(report["families"], indent=1))


if __name__ == "__main__":
    main()
