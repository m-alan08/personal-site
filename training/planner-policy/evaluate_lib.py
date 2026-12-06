import heapq
import math

import numpy as np

from navenv import GOAL_RADIUS, HEIGHT, RADIUS, WIDTH, NavEnv, box_distance


def clear(a, b, boxes):
    steps = max(1, math.ceil(math.hypot(b[0] - a[0], b[1] - a[1]) / 2))
    for i in range(steps + 1):
        t = i / steps
        x = a[0] + (b[0] - a[0]) * t
        y = a[1] + (b[1] - a[1]) * t
        if x < RADIUS - 0.05 or y < RADIUS - 0.05 or x > WIDTH - RADIUS + 0.05 or y > HEIGHT - RADIUS + 0.05:
            return False
        if any(box_distance(x, y, box) < RADIUS - 0.05 for box in boxes):
            return False
    return True


def shortest_path(start, goal, boxes):
    nodes = [start, goal]
    for bx, by, bw, bh in boxes:
        for cx, cy, sx, sy in ((bx, by, -1, -1), (bx + bw, by, 1, -1), (bx, by + bh, -1, 1), (bx + bw, by + bh, 1, 1)):
            for k in range(4):
                angle = k * math.pi / 6
                d = RADIUS + 0.6
                nodes.append((cx + sx * d * math.cos(angle), cy + sy * d * math.sin(angle)))
                nodes.append((cx + sx * d * math.sin(angle), cy + sy * d * math.cos(angle)))
    nodes = [
        p
        for i, p in enumerate(nodes)
        if i < 2
        or (RADIUS <= p[0] <= WIDTH - RADIUS and RADIUS <= p[1] <= HEIGHT - RADIUS and all(box_distance(p[0], p[1], b) >= RADIUS for b in boxes))
    ]
    best = [math.inf] * len(nodes)
    best[0] = 0.0
    queue = [(0.0, 0)]
    while queue:
        cost, i = heapq.heappop(queue)
        if i == 1:
            return cost
        if cost > best[i]:
            continue
        for j in range(len(nodes)):
            if j == i:
                continue
            d = math.hypot(nodes[j][0] - nodes[i][0], nodes[j][1] - nodes[i][1])
            if cost + d < best[j] and clear(nodes[i], nodes[j], boxes):
                best[j] = cost + d
                heapq.heappush(queue, (best[j], j))
    return math.inf

FAMILIES = {
    "nominal": dict(family="train", events=False),
    "events": dict(family="train", events=True),
    "browser_layout": dict(family="browser", events=True),
    "four_boxes_unseen": dict(family="four", events=False),
}


def run_episode(env, controller, seed, record=False):
    obs, _ = env.reset(seed=seed)
    start = (env.state["x"], env.state["y"])
    trajectory = [start]
    start_shortest = shortest_path(start, env.goal, env.boxes) - GOAL_RADIUS if not env.events else None
    success = False
    steps = 0
    while True:
        action = controller(env, obs)
        obs, _, terminated, truncated, info = env.step(action)
        steps += 1
        if record:
            trajectory.append((env.state["x"], env.state["y"]))
        if terminated or truncated:
            success = info["success"]
            break
    return {
        "success": bool(success),
        "steps": steps,
        "contact_steps": env.contacts,
        "collided": env.contacts > 0,
        "efficiency": (start_shortest / max(env.travelled, 1e-6)) if success and start_shortest is not None and start_shortest < math.inf else None,
        "trajectory": trajectory if record else None,
        "boxes": env.boxes if record else None,
        "goal": env.goal if record else None,
    }


def summarise(results):
    successes = [r for r in results if r["success"]]
    eff = [r["efficiency"] for r in successes if r["efficiency"] is not None]
    return {
        "episodes": len(results),
        "success_rate": len(successes) / len(results),
        "collision_rate": sum(r["collided"] for r in results) / len(results),
        "contact_steps_per_episode": float(np.mean([r["contact_steps"] for r in results])),
        "steps_to_goal_mean": float(np.mean([r["steps"] for r in successes])) if successes else None,
        "seconds_to_goal_mean": float(np.mean([r["steps"] for r in successes])) / 15 if successes else None,
        "path_efficiency_mean": float(np.mean(eff)) if eff else None,
    }


def evaluate(controller_factory, seeds, families=FAMILIES):
    report = {}
    for name, kwargs in families.items():
        env = NavEnv(**kwargs)
        results = []
        for seed in seeds:
            controller = controller_factory()
            results.append(run_episode(env, controller, seed))
        report[name] = summarise(results)
    return report
