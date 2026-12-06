import spec from "./spec.json" with { type: "json" };
import type { Box, Point } from "./plan";

export const width = spec.field.width;
export const height = spec.field.height;
export const dt = 1 / spec.controlHz;
export const radius = spec.bodyRadius;
export const goalRadius = spec.goalRadius;
export const observationSize = spec.rays.count + 7;
const rayAngles = Array.from(
  { length: spec.rays.count },
  (_, k) => (2 * Math.PI * k) / spec.rays.count,
);

export interface NavState {
  x: number;
  y: number;
  heading: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  a0: number;
  a1: number;
}

const clip = (value: number, low: number, high: number) =>
  Math.min(high, Math.max(low, value));

export function boxDistance(x: number, y: number, box: Box) {
  const dx = Math.max(box.x - x, 0, x - (box.x + box.w));
  const dy = Math.max(box.y - y, 0, y - (box.y + box.h));
  return Math.hypot(dx, dy);
}

export function rayHit(
  x: number,
  y: number,
  dx: number,
  dy: number,
  boxes: Box[],
) {
  let t = Infinity;
  if (dx > 1e-12) t = Math.min(t, (width - x) / dx);
  else if (dx < -1e-12) t = Math.min(t, -x / dx);
  if (dy > 1e-12) t = Math.min(t, (height - y) / dy);
  else if (dy < -1e-12) t = Math.min(t, -y / dy);
  for (const box of boxes) {
    let near = -Infinity;
    let far = Infinity;
    let hit = true;
    const slabs: [number, number, number, number][] = [
      [x, dx, box.x, box.x + box.w],
      [y, dy, box.y, box.y + box.h],
    ];
    for (const [origin, direction, low, high] of slabs) {
      if (Math.abs(direction) < 1e-12) {
        if (origin < low || origin > high) {
          hit = false;
          break;
        }
      } else {
        const t1 = (low - origin) / direction;
        const t2 = (high - origin) / direction;
        near = Math.max(near, Math.min(t1, t2));
        far = Math.min(far, Math.max(t1, t2));
      }
    }
    if (hit && far >= Math.max(near, 0)) t = Math.min(t, Math.max(near, 0));
  }
  return Math.max(t, 0);
}

export function observe(state: NavState, goal: Point, boxes: Box[]) {
  const c = Math.cos(state.heading);
  const s = Math.sin(state.heading);
  const obs: number[] = [];
  for (const angle of rayAngles) {
    const a = state.heading + angle;
    const distance =
      rayHit(state.x, state.y, Math.cos(a), Math.sin(a), boxes) - radius;
    obs.push(clip(distance, 0, spec.rays.range) / spec.rays.range);
  }
  const gx = goal.x - state.x;
  const gy = goal.y - state.y;
  obs.push(clip((c * gx + s * gy) / spec.goalScale, -2, 2));
  obs.push(clip((-s * gx + c * gy) / spec.goalScale, -2, 2));
  obs.push(Math.min(Math.hypot(gx, gy) / spec.goalScale, 2));
  obs.push(clip((c * state.vx + s * state.vy) / spec.velocityScale, -3, 3));
  obs.push(clip((-s * state.vx + c * state.vy) / spec.velocityScale, -3, 3));
  obs.push(state.a0);
  obs.push(state.a1);
  return obs;
}

export function separate(state: NavState, boxes: Box[]) {
  let contact = false;
  for (const box of boxes) {
    const { x, y } = state;
    if (boxDistance(x, y, box) >= radius) continue;
    contact = true;
    let cx = Math.max(box.x, Math.min(box.x + box.w, x));
    let cy = Math.max(box.y, Math.min(box.y + box.h, y));
    let nx = x - cx;
    let ny = y - cy;
    let length = Math.hypot(nx, ny);
    if (length < 1e-3) {
      const sides: [number, number, number, number, number][] = [
        [x - box.x, -1, 0, box.x, y],
        [box.x + box.w - x, 1, 0, box.x + box.w, y],
        [y - box.y, 0, -1, x, box.y],
        [box.y + box.h - y, 0, 1, x, box.y + box.h],
      ];
      const side = sides.reduce((best, item) =>
        item[0] < best[0] ? item : best,
      );
      [, nx, ny, cx, cy] = side;
      length = 1;
    }
    nx /= length;
    ny /= length;
    state.x = cx + nx * radius;
    state.y = cy + ny * radius;
    const into = state.px * nx + state.py * ny;
    if (into < 0) {
      state.px -= into * nx * 1.4;
      state.py -= into * ny * 1.4;
    }
  }
  const x = clip(state.x, radius, width - radius);
  const y = clip(state.y, radius, height - radius);
  if (x !== state.x || y !== state.y) contact = true;
  state.x = x;
  state.y = y;
  return contact;
}

export function advance(
  state: NavState,
  action: ArrayLike<number>,
  boxes: Box[],
) {
  const a0 = clip(action[0], -1, 1);
  const a1 = clip(action[1], -1, 1);
  const x0 = state.x;
  const y0 = state.y;
  const turned = state.heading + a0 * spec.turnRate * dt;
  state.heading = Math.atan2(Math.sin(turned), Math.cos(turned));
  const speed = (a1 + 1) * 0.5 * spec.maxSpeed;
  state.x = x0 + Math.cos(state.heading) * speed * dt + state.px * dt;
  state.y = y0 + Math.sin(state.heading) * speed * dt + state.py * dt;
  const decay = Math.exp(-spec.pushDecay * dt);
  state.px *= decay;
  state.py *= decay;
  const contact = separate(state, boxes);
  state.vx = (state.x - x0) / dt;
  state.vy = (state.y - y0) / dt;
  state.a0 = a0;
  state.a1 = a1;
  return contact;
}

export function newState(x: number, y: number, heading: number): NavState {
  return { x, y, heading, px: 0, py: 0, vx: 0, vy: 0, a0: 0, a1: -1 };
}

export function push(state: NavState, angle: number) {
  state.px += Math.cos(angle) * spec.pushStrength;
  state.py += Math.sin(angle) * spec.pushStrength;
}

export function reachableGoal(goal: Point, boxes: Box[]): Point {
  const margin = radius + 3;
  const p = { ...goal };
  for (let pass = 0; pass < 3; pass += 1) {
    p.x = clip(p.x, margin, width - margin);
    p.y = clip(p.y, margin, height - margin);
    for (const box of boxes) {
      if (boxDistance(p.x, p.y, box) >= margin) continue;
      const cx = Math.max(box.x, Math.min(box.x + box.w, p.x));
      const cy = Math.max(box.y, Math.min(box.y + box.h, p.y));
      let nx = p.x - cx;
      let ny = p.y - cy;
      let length = Math.hypot(nx, ny);
      let ox = cx;
      let oy = cy;
      if (length < 1e-3) {
        const sides: [number, number, number, number, number][] = [
          [p.x - box.x, -1, 0, box.x, p.y],
          [box.x + box.w - p.x, 1, 0, box.x + box.w, p.y],
          [p.y - box.y, 0, -1, p.x, box.y],
          [box.y + box.h - p.y, 0, 1, p.x, box.y + box.h],
        ];
        [, nx, ny, ox, oy] = sides.reduce((best, item) =>
          item[0] < best[0] ? item : best,
        );
        length = 1;
      }
      p.x = ox + (nx / length) * margin;
      p.y = oy + (ny / length) * margin;
    }
  }
  return p;
}
