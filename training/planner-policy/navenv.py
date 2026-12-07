import heapq
import json
import math
from pathlib import Path

import gymnasium as gym
import numpy as np
from gymnasium import spaces

ROOT = Path(__file__).resolve().parents[2]
SPEC = json.loads((ROOT / "src/components/planner/spec.json").read_text())
WIDTH = SPEC["field"]["width"]
HEIGHT = SPEC["field"]["height"]
DT = 1.0 / SPEC["controlHz"]
RADIUS = SPEC["bodyRadius"]
MAX_SPEED = SPEC["maxSpeed"]
TURN_RATE = SPEC["turnRate"]
PUSH_DECAY = SPEC["pushDecay"]
PUSH_STRENGTH = SPEC["pushStrength"]
GOAL_RADIUS = SPEC["goalRadius"]
RAY_COUNT = SPEC["rays"]["count"]
RAY_RANGE = SPEC["rays"]["range"]
GOAL_SCALE = SPEC["goalScale"]
VELOCITY_SCALE = SPEC["velocityScale"]
MAX_STEPS = SPEC["maxSteps"]
OBS_DIM = RAY_COUNT + 7
RAY_ANGLES = [2 * math.pi * k / RAY_COUNT for k in range(RAY_COUNT)]
BROWSER_BOXES = [(168.0, 28.0, 40.0, 96.0), (286.0, 106.0, 64.0, 32.0)]
GEO_CELL = 5


def clip(value, low, high):
    return min(high, max(low, value))


def box_distance(x, y, box):
    bx, by, bw, bh = box
    dx = max(bx - x, 0.0, x - (bx + bw))
    dy = max(by - y, 0.0, y - (by + bh))
    return math.hypot(dx, dy)


def ray_hit(x, y, dx, dy, boxes):
    t = math.inf
    if dx > 1e-12:
        t = min(t, (WIDTH - x) / dx)
    elif dx < -1e-12:
        t = min(t, -x / dx)
    if dy > 1e-12:
        t = min(t, (HEIGHT - y) / dy)
    elif dy < -1e-12:
        t = min(t, -y / dy)
    for bx, by, bw, bh in boxes:
        near = -math.inf
        far = math.inf
        hit = True
        for origin, direction, low, high in ((x, dx, bx, bx + bw), (y, dy, by, by + bh)):
            if abs(direction) < 1e-12:
                if origin < low or origin > high:
                    hit = False
                    break
            else:
                t1 = (low - origin) / direction
                t2 = (high - origin) / direction
                near = max(near, min(t1, t2))
                far = min(far, max(t1, t2))
        if hit and far >= max(near, 0.0):
            t = min(t, max(near, 0.0))
    return max(t, 0.0)


def observe(state, goal, boxes):
    x, y, heading = state["x"], state["y"], state["heading"]
    c = math.cos(heading)
    s = math.sin(heading)
    obs = []
    for angle in RAY_ANGLES:
        a = heading + angle
        distance = ray_hit(x, y, math.cos(a), math.sin(a), boxes) - RADIUS
        obs.append(clip(distance, 0.0, RAY_RANGE) / RAY_RANGE)
    gx = goal[0] - x
    gy = goal[1] - y
    obs.append(clip((c * gx + s * gy) / GOAL_SCALE, -2.0, 2.0))
    obs.append(clip((-s * gx + c * gy) / GOAL_SCALE, -2.0, 2.0))
    obs.append(min(math.hypot(gx, gy) / GOAL_SCALE, 2.0))
    vx, vy = state["vx"], state["vy"]
    obs.append(clip((c * vx + s * vy) / VELOCITY_SCALE, -3.0, 3.0))
    obs.append(clip((-s * vx + c * vy) / VELOCITY_SCALE, -3.0, 3.0))
    obs.append(state["a0"])
    obs.append(state["a1"])
    return obs


def separate(state, boxes):
    contact = False
    for bx, by, bw, bh in boxes:
        x, y = state["x"], state["y"]
        if box_distance(x, y, (bx, by, bw, bh)) >= RADIUS:
            continue
        contact = True
        cx = max(bx, min(bx + bw, x))
        cy = max(by, min(by + bh, y))
        nx = x - cx
        ny = y - cy
        length = math.hypot(nx, ny)
        if length < 1e-3:
            sides = [
                (x - bx, -1.0, 0.0, bx, y),
                (bx + bw - x, 1.0, 0.0, bx + bw, y),
                (y - by, 0.0, -1.0, x, by),
                (by + bh - y, 0.0, 1.0, x, by + bh),
            ]
            _, nx, ny, cx, cy = min(sides, key=lambda side: side[0])
            length = 1.0
        nx /= length
        ny /= length
        state["x"] = cx + nx * RADIUS
        state["y"] = cy + ny * RADIUS
        into = state["px"] * nx + state["py"] * ny
        if into < 0:
            state["px"] -= into * nx * 1.4
            state["py"] -= into * ny * 1.4
    x = clip(state["x"], RADIUS, WIDTH - RADIUS)
    y = clip(state["y"], RADIUS, HEIGHT - RADIUS)
    if x != state["x"] or y != state["y"]:
        contact = True
    state["x"] = x
    state["y"] = y
    return contact


def advance(state, action, boxes):
    a0 = clip(float(action[0]), -1.0, 1.0)
    a1 = clip(float(action[1]), -1.0, 1.0)
    x0, y0 = state["x"], state["y"]
    state["heading"] = math.atan2(
        math.sin(state["heading"] + a0 * TURN_RATE * DT),
        math.cos(state["heading"] + a0 * TURN_RATE * DT),
    )
    speed = (a1 + 1.0) * 0.5 * MAX_SPEED
    state["x"] = x0 + math.cos(state["heading"]) * speed * DT + state["px"] * DT
    state["y"] = y0 + math.sin(state["heading"]) * speed * DT + state["py"] * DT
    decay = math.exp(-PUSH_DECAY * DT)
    state["px"] *= decay
    state["py"] *= decay
    contact = separate(state, boxes)
    state["vx"] = (state["x"] - x0) / DT
    state["vy"] = (state["y"] - y0) / DT
    state["a0"] = a0
    state["a1"] = a1
    return contact


def new_state(x, y, heading):
    return {"x": x, "y": y, "heading": heading, "px": 0.0, "py": 0.0, "vx": 0.0, "vy": 0.0, "a0": 0.0, "a1": -1.0}


def push(state, angle):
    state["px"] += math.cos(angle) * PUSH_STRENGTH
    state["py"] += math.sin(angle) * PUSH_STRENGTH


class GeodesicField:
    def __init__(self, goal, boxes):
        self.columns = WIDTH // GEO_CELL
        self.rows = HEIGHT // GEO_CELL
        count = self.columns * self.rows
        self.free = [False] * count
        for index in range(count):
            cx, cy = self.centre(index)
            inside = RADIUS <= cx <= WIDTH - RADIUS and RADIUS <= cy <= HEIGHT - RADIUS
            self.free[index] = inside and all(box_distance(cx, cy, box) >= RADIUS for box in boxes)
        self.cost = [math.inf] * count
        start = self.nearest_free(goal)
        if start is None:
            return
        self.cost[start] = math.hypot(goal[0] - self.centre(start)[0], goal[1] - self.centre(start)[1])
        queue = [(self.cost[start], start)]
        steps = [(dx, dy, math.hypot(dx, dy) * GEO_CELL) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy]
        while queue:
            cost, index = heapq.heappop(queue)
            if cost > self.cost[index]:
                continue
            column = index % self.columns
            row = index // self.columns
            for dx, dy, step in steps:
                c = column + dx
                r = row + dy
                if not (0 <= c < self.columns and 0 <= r < self.rows):
                    continue
                other = r * self.columns + c
                if not self.free[other]:
                    continue
                if dx and dy and not (self.free[row * self.columns + c] and self.free[r * self.columns + column]):
                    continue
                candidate = cost + step
                if candidate < self.cost[other]:
                    self.cost[other] = candidate
                    heapq.heappush(queue, (candidate, other))

    def centre(self, index):
        return ((index % self.columns + 0.5) * GEO_CELL, (index // self.columns + 0.5) * GEO_CELL)

    def nearest_free(self, point):
        best = None
        distance = math.inf
        column = int(point[0] // GEO_CELL)
        row = int(point[1] // GEO_CELL)
        for r in range(max(0, row - 4), min(self.rows, row + 5)):
            for c in range(max(0, column - 4), min(self.columns, column + 5)):
                index = r * self.columns + c
                if not self.free[index]:
                    continue
                cx, cy = self.centre(index)
                d = math.hypot(cx - point[0], cy - point[1])
                if d < distance:
                    distance = d
                    best = index
        return best

    def distance(self, point):
        column = int(clip(point[0] / GEO_CELL - 0.5, 0, self.columns - 1))
        row = int(clip(point[1] / GEO_CELL - 0.5, 0, self.rows - 1))
        best = math.inf
        for r in (row, row + 1):
            for c in (column, column + 1):
                if c >= self.columns or r >= self.rows:
                    continue
                index = r * self.columns + c
                if not self.free[index] or self.cost[index] == math.inf:
                    continue
                cx, cy = self.centre(index)
                best = min(best, self.cost[index] + math.hypot(cx - point[0], cy - point[1]))
        if best == math.inf:
            index = self.nearest_free(point)
            if index is not None and self.cost[index] < math.inf:
                cx, cy = self.centre(index)
                best = self.cost[index] + math.hypot(cx - point[0], cy - point[1])
        return best


class NavEnv(gym.Env):
    metadata = {"render_modes": []}

    def __init__(self, family="train", events=True, max_steps=MAX_STEPS):
        self.family = family
        self.events = events
        self.max_steps = max_steps
        self.observation_space = spaces.Box(-3.0, 3.0, (OBS_DIM,), np.float32)
        self.action_space = spaces.Box(-1.0, 1.0, (2,), np.float32)
        self.rng = np.random.default_rng()

    def sample_boxes(self):
        family = self.family
        if family == "browser":
            return list(BROWSER_BOXES)
        if family == "four":
            count = 4
        else:
            count = int(self.rng.integers(1, 4))
        boxes = []
        for _ in range(count):
            if family in ("train", "four") and self.rng.random() < 0.5:
                w, h = BROWSER_BOXES[int(self.rng.integers(0, 2))][2:]
                if self.rng.random() < 0.5:
                    w, h = h, w
            else:
                w = float(self.rng.uniform(20, 80))
                h = float(self.rng.uniform(20, 110))
            x = float(self.rng.uniform(0, WIDTH - w))
            y = float(self.rng.uniform(0, HEIGHT - h))
            boxes.append((x, y, w, h))
        return boxes

    def free_point(self, margin=RADIUS + 3):
        for _ in range(200):
            p = (float(self.rng.uniform(margin, WIDTH - margin)), float(self.rng.uniform(margin, HEIGHT - margin)))
            if all(box_distance(p[0], p[1], box) >= margin for box in self.boxes):
                return p
        return None

    def reset(self, *, seed=None, options=None):
        if seed is not None:
            self.rng = np.random.default_rng(seed)
        while True:
            self.boxes = self.sample_boxes()
            start = self.free_point()
            goal = self.free_point()
            if start is None or goal is None or math.hypot(goal[0] - start[0], goal[1] - start[1]) < 120:
                continue
            self.goal = goal
            self.field = GeodesicField(goal, self.boxes)
            self.shortest = self.field.distance(start)
            if self.shortest < math.inf:
                break
        self.state = new_state(start[0], start[1], float(self.rng.uniform(-math.pi, math.pi)))
        self.steps = 0
        self.travelled = 0.0
        self.contacts = 0
        self.previous = self.shortest
        return np.asarray(observe(self.state, self.goal, self.boxes), np.float32), {}

    def relocate_goal(self):
        for _ in range(20):
            goal = self.free_point()
            if goal is None:
                continue
            field = GeodesicField(goal, self.boxes)
            if field.distance((self.state["x"], self.state["y"])) < math.inf:
                self.goal = goal
                self.field = field
                self.previous = field.distance((self.state["x"], self.state["y"]))
                return

    def move_box(self):
        index = int(self.rng.integers(0, len(self.boxes)))
        _, _, w, h = self.boxes[index]
        x = float(self.rng.uniform(0, WIDTH - w))
        y = float(self.rng.uniform(0, HEIGHT - h))
        candidate = list(self.boxes)
        candidate[index] = (x, y, w, h)
        if box_distance(self.goal[0], self.goal[1], candidate[index]) < RADIUS + 3:
            return
        field = GeodesicField(self.goal, candidate)
        state = dict(self.state)
        separate(state, candidate)
        distance = field.distance((state["x"], state["y"]))
        if distance < math.inf:
            self.state = state
            self.boxes = candidate
            self.field = field
            self.previous = distance

    def step(self, action):
        draws = self.rng.random(4)
        if self.events:
            if draws[0] < 0.004:
                push(self.state, float(draws[3] * 2 * math.pi))
            if draws[1] < 0.002:
                self.relocate_goal()
            if draws[2] < 0.0015:
                self.move_box()
        x0, y0 = self.state["x"], self.state["y"]
        previous_action = (self.state["a0"], self.state["a1"])
        contact = advance(self.state, action, self.boxes)
        self.steps += 1
        self.travelled += math.hypot(self.state["x"] - x0, self.state["y"] - y0)
        self.contacts += int(contact)
        position = (self.state["x"], self.state["y"])
        distance = self.field.distance(position)
        if distance == math.inf:
            distance = self.previous
        reward = 0.1 * (self.previous - distance) - 0.01
        self.previous = distance
        if contact:
            reward -= 0.3
        reward -= 0.05 * ((self.state["a0"] - previous_action[0]) ** 2 + (self.state["a1"] - previous_action[1]) ** 2)
        success = math.hypot(self.goal[0] - position[0], self.goal[1] - position[1]) < GOAL_RADIUS
        if success:
            reward += 10.0
        truncated = self.steps >= self.max_steps and not success
        info = {"success": success, "contact": contact}
        return np.asarray(observe(self.state, self.goal, self.boxes), np.float32), reward, success, truncated, info
