export interface Point {
  x: number;
  y: number;
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const field = { width: 440, height: 180 };
export const clearance = 17;
const cell = 8;
const columns = Math.floor(field.width / cell);
const rows = Math.floor(field.height / cell);

export function distanceToBox(p: Point, box: Box) {
  const dx = Math.max(box.x - p.x, 0, p.x - (box.x + box.w));
  const dy = Math.max(box.y - p.y, 0, p.y - (box.y + box.h));
  return Math.hypot(dx, dy);
}

export function blocked(p: Point, boxes: Box[], pad = clearance) {
  const edge = pad * 0.7;
  if (
    p.x < edge ||
    p.y < edge ||
    p.x > field.width - edge ||
    p.y > field.height - edge
  )
    return true;
  return boxes.some((box) => distanceToBox(p, box) < pad);
}

function visible(a: Point, b: Point, boxes: Box[]) {
  const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 3);
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    if (
      blocked(
        { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t },
        boxes,
        clearance - 1,
      )
    )
      return false;
  }
  return true;
}

const centre = (index: number): Point => ({
  x: ((index % columns) + 0.5) * cell,
  y: (Math.floor(index / columns) + 0.5) * cell,
});

class Heap {
  private items: [number, number][] = [];
  get size() {
    return this.items.length;
  }
  push(item: [number, number]) {
    const items = this.items;
    items.push(item);
    let i = items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (items[parent][0] <= items[i][0]) break;
      [items[parent], items[i]] = [items[i], items[parent]];
      i = parent;
    }
  }
  pop() {
    const items = this.items;
    const top = items[0];
    const last = items.pop();
    if (items.length && last) {
      items[0] = last;
      let i = 0;
      for (;;) {
        const left = i * 2 + 1;
        const right = left + 1;
        let smallest = i;
        if (left < items.length && items[left][0] < items[smallest][0])
          smallest = left;
        if (right < items.length && items[right][0] < items[smallest][0])
          smallest = right;
        if (smallest === i) break;
        [items[smallest], items[i]] = [items[i], items[smallest]];
        i = smallest;
      }
    }
    return top;
  }
}

export function reachable(p: Point, boxes: Box[]) {
  return !blocked(p, boxes);
}

export function plan(start: Point, goal: Point, boxes: Box[]): Point[] | null {
  const free = new Uint8Array(columns * rows);
  for (let i = 0; i < free.length; i += 1)
    free[i] = blocked(centre(i), boxes) ? 0 : 1;
  const nearest = (p: Point) => {
    let best = -1;
    let distance = Infinity;
    for (let i = 0; i < free.length; i += 1) {
      if (!free[i]) continue;
      const c = centre(i);
      const d = Math.hypot(c.x - p.x, c.y - p.y);
      if (d < distance) {
        distance = d;
        best = i;
      }
    }
    return best;
  };
  const indexOf = (p: Point) => {
    const column = Math.min(columns - 1, Math.max(0, Math.floor(p.x / cell)));
    const row = Math.min(rows - 1, Math.max(0, Math.floor(p.y / cell)));
    const index = row * columns + column;
    return free[index] ? index : nearest(p);
  };
  const from = indexOf(start);
  const to = indexOf(goal);
  if (from < 0 || to < 0) return null;
  const cost = new Float32Array(free.length).fill(Infinity);
  const parent = new Int32Array(free.length).fill(-1);
  const closed = new Uint8Array(free.length);
  const target = centre(to);
  const heuristic = (i: number) => {
    const c = centre(i);
    const dx = Math.abs(c.x - target.x);
    const dy = Math.abs(c.y - target.y);
    return Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy);
  };
  const open = new Heap();
  cost[from] = 0;
  open.push([heuristic(from), from]);
  while (open.size) {
    const [, current] = open.pop();
    if (current === to) break;
    if (closed[current]) continue;
    closed[current] = 1;
    const column = current % columns;
    const row = Math.floor(current / columns);
    for (let dy = -1; dy <= 1; dy += 1)
      for (let dx = -1; dx <= 1; dx += 1) {
        if (!dx && !dy) continue;
        const c = column + dx;
        const r = row + dy;
        if (c < 0 || r < 0 || c >= columns || r >= rows) continue;
        const next = r * columns + c;
        if (!free[next] || closed[next]) continue;
        if (
          dx &&
          dy &&
          (!free[row * columns + c] || !free[r * columns + column])
        )
          continue;
        const step = dx && dy ? Math.SQRT2 * cell : cell;
        const candidate = cost[current] + step;
        if (candidate < cost[next]) {
          cost[next] = candidate;
          parent[next] = current;
          open.push([candidate + heuristic(next), next]);
        }
      }
  }
  if (from !== to && parent[to] < 0) return null;
  const cells: Point[] = [];
  for (let i = to; i >= 0; i = i === from ? -1 : parent[i])
    cells.push(centre(i));
  cells.reverse();
  const points = [start, ...cells.slice(1, -1)];
  points.push(reachable(goal, boxes) ? goal : target);
  const pulled: Point[] = [points[0]];
  let anchor = 0;
  while (anchor < points.length - 1) {
    let next = points.length - 1;
    while (next > anchor + 1 && !visible(points[anchor], points[next], boxes))
      next -= 1;
    pulled.push(points[next]);
    anchor = next;
  }
  return pulled;
}

export function smooth(points: Point[], passes = 3) {
  let result = points;
  for (let pass = 0; pass < passes; pass += 1) {
    if (result.length < 3) return result;
    const next: Point[] = [result[0]];
    for (let i = 0; i < result.length - 1; i += 1) {
      const a = result[i];
      const b = result[i + 1];
      const first = i === 0;
      const last = i === result.length - 2;
      if (!first)
        next.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 });
      if (!last)
        next.push({ x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 });
    }
    next.push(result[result.length - 1]);
    result = next;
  }
  return result;
}
