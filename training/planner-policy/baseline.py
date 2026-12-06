import heapq
import math

from navenv import DT, HEIGHT, MAX_SPEED, TURN_RATE, WIDTH, box_distance

CLEARANCE = 17
CELL = 8
LOOKAHEAD = 24
COLUMNS = WIDTH // CELL
ROWS = HEIGHT // CELL


def blocked(p, boxes, pad=CLEARANCE):
    edge = pad * 0.7
    if p[0] < edge or p[1] < edge or p[0] > WIDTH - edge or p[1] > HEIGHT - edge:
        return True
    return any(box_distance(p[0], p[1], box) < pad for box in boxes)


def visible(a, b, boxes):
    steps = math.ceil(math.hypot(b[0] - a[0], b[1] - a[1]) / 3)
    for i in range(1, steps):
        t = i / steps
        if blocked((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t), boxes, CLEARANCE - 1):
            return False
    return True


def centre(index):
    return ((index % COLUMNS + 0.5) * CELL, (index // COLUMNS + 0.5) * CELL)


def plan(start, goal, boxes):
    free = [not blocked(centre(i), boxes) for i in range(COLUMNS * ROWS)]

    def nearest(p):
        best, distance = -1, math.inf
        for i, ok in enumerate(free):
            if ok:
                c = centre(i)
                d = math.hypot(c[0] - p[0], c[1] - p[1])
                if d < distance:
                    best, distance = i, d
        return best

    def index_of(p):
        column = min(COLUMNS - 1, max(0, int(p[0] // CELL)))
        row = min(ROWS - 1, max(0, int(p[1] // CELL)))
        index = row * COLUMNS + column
        return index if free[index] else nearest(p)

    source = index_of(start)
    target_index = index_of(goal)
    if source < 0 or target_index < 0:
        return None
    target = centre(target_index)

    def heuristic(i):
        c = centre(i)
        dx = abs(c[0] - target[0])
        dy = abs(c[1] - target[1])
        return max(dx, dy) + (math.sqrt(2) - 1) * min(dx, dy)

    cost = {source: 0.0}
    parent = {}
    closed = set()
    queue = [(heuristic(source), source)]
    while queue:
        _, current = heapq.heappop(queue)
        if current == target_index:
            break
        if current in closed:
            continue
        closed.add(current)
        column, row = current % COLUMNS, current // COLUMNS
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if not dx and not dy:
                    continue
                c, r = column + dx, row + dy
                if c < 0 or r < 0 or c >= COLUMNS or r >= ROWS:
                    continue
                nxt = r * COLUMNS + c
                if not free[nxt] or nxt in closed:
                    continue
                if dx and dy and (not free[row * COLUMNS + c] or not free[r * COLUMNS + column]):
                    continue
                candidate = cost[current] + (math.sqrt(2) * CELL if dx and dy else CELL)
                if candidate < cost.get(nxt, math.inf):
                    cost[nxt] = candidate
                    parent[nxt] = current
                    heapq.heappush(queue, (candidate + heuristic(nxt), nxt))
    if source != target_index and target_index not in parent:
        return None
    cells = []
    i = target_index
    while True:
        cells.append(centre(i))
        if i == source:
            break
        i = parent[i]
    cells.reverse()
    points = [start] + cells[1:-1] + [goal if not blocked(goal, boxes) else target]
    pulled = [points[0]]
    anchor = 0
    while anchor < len(points) - 1:
        nxt = len(points) - 1
        while nxt > anchor + 1 and not visible(points[anchor], points[nxt], boxes):
            nxt -= 1
        pulled.append(points[nxt])
        anchor = nxt
    return pulled


def smooth(points, passes=3):
    result = points
    for _ in range(passes):
        if len(result) < 3:
            return result
        nxt = [result[0]]
        for i in range(len(result) - 1):
            a, b = result[i], result[i + 1]
            if i != 0:
                nxt.append((a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25))
            if i != len(result) - 2:
                nxt.append((a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75))
        nxt.append(result[-1])
        result = nxt
    return result


class ScriptedController:
    def __init__(self, replan_every=30):
        self.replan_every = replan_every
        self.path = []
        self.cursor = 0
        self.age = 0
        self.key = None

    def act(self, state, goal, boxes):
        key = (tuple(goal), tuple(boxes))
        if key != self.key or self.age >= self.replan_every or not self.path:
            path = plan((state["x"], state["y"]), goal, boxes)
            self.path = smooth(path) if path else []
            self.cursor = 0
            self.age = 0
            self.key = key
        self.age += 1
        if len(self.path) < 2:
            return (0.0, -1.0)
        x, y, heading = state["x"], state["y"], state["heading"]
        closest, best = self.cursor, math.inf
        for i in range(self.cursor, min(len(self.path), self.cursor + 12)):
            d = math.hypot(self.path[i][0] - x, self.path[i][1] - y)
            if d < best:
                best, closest = d, i
        self.cursor = closest
        aim = self.path[-1]
        travelled = 0.0
        for i in range(closest, len(self.path) - 1):
            travelled += math.hypot(self.path[i + 1][0] - self.path[i][0], self.path[i + 1][1] - self.path[i][1])
            if travelled >= LOOKAHEAD:
                aim = self.path[i + 1]
                break
        end = self.path[-1]
        remaining = math.hypot(end[0] - x, end[1] - y)
        if remaining < 2.5:
            return (0.0, -1.0)
        error = math.atan2(math.sin(math.atan2(aim[1] - y, aim[0] - x) - heading), math.cos(math.atan2(aim[1] - y, aim[0] - x) - heading))
        turn = max(-TURN_RATE * DT, min(TURN_RATE * DT, error)) / DT
        speed = MAX_SPEED * max(0.0, math.cos(error)) ** 3 * min(1.0, max(0.2, remaining / 30))
        return (turn / TURN_RATE, 2.0 * speed / MAX_SPEED - 1.0)
