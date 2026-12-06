import type { Point } from "./plan";

const hips: Point[] = [
  { x: 11, y: -7 },
  { x: 11, y: 7 },
  { x: -11, y: -7 },
  { x: -11, y: 7 },
];
const stance: Point[] = [
  { x: 16, y: -17 },
  { x: 16, y: 17 },
  { x: -15, y: -17 },
  { x: -15, y: 17 },
];
const pairs = [
  [0, 3],
  [1, 2],
];

interface Swing {
  from: Point;
  to: Point;
  time: number;
  duration: number;
}

interface Foot extends Point {
  swing: Swing | null;
}

export interface Footprint extends Point {
  age: number;
}

const idleReach = 2.2;

const ease = (t: number) => t * t * (3 - 2 * t);

export class Agent {
  x: number;
  y: number;
  heading: number;
  recovering = false;
  footprints: Footprint[] = [];
  feet: Foot[];
  private velocity = { x: 0, y: 0 };

  constructor(x: number, y: number, heading: number) {
    this.x = x;
    this.y = y;
    this.heading = heading;
    this.feet = stance.map((foot) => ({ ...this.toWorld(foot), swing: null }));
  }

  toWorld(local: Point): Point {
    const c = Math.cos(this.heading);
    const s = Math.sin(this.heading);
    return {
      x: this.x + local.x * c - local.y * s,
      y: this.y + local.x * s + local.y * c,
    };
  }

  hip(index: number) {
    return this.toWorld(hips[index]);
  }

  get settling() {
    return (
      this.footprints.length > 0 ||
      this.feet.some((foot) => foot.swing) ||
      this.untidy() > idleReach + 0.1
    );
  }

  private untidy() {
    return Math.max(
      ...this.feet.map((foot, index) => {
        const home = this.toWorld(stance[index]);
        return Math.hypot(foot.x - home.x, foot.y - home.y);
      }),
    );
  }

  place(x: number, y: number, heading: number, dt: number) {
    if (dt > 0) this.velocity = { x: (x - this.x) / dt, y: (y - this.y) / dt };
    this.x = x;
    this.y = y;
    this.heading = heading;
    this.gait(dt);
    for (const print of this.footprints) print.age += dt;
    this.footprints = this.footprints.filter((print) => print.age < 3.2);
  }

  private gait(dt: number) {
    const quick = this.recovering;
    const lead = quick ? 0.05 : 0.14;
    for (const foot of this.feet) {
      if (!foot.swing) continue;
      foot.swing.time += dt;
      const t = Math.min(1, foot.swing.time / foot.swing.duration);
      const e = ease(t);
      foot.x = foot.swing.from.x + (foot.swing.to.x - foot.swing.from.x) * e;
      foot.y = foot.swing.from.y + (foot.swing.to.y - foot.swing.from.y) * e;
      if (t >= 1) {
        foot.swing = null;
        this.footprints.push({ x: foot.x, y: foot.y, age: 0 });
        if (this.footprints.length > 40) this.footprints.shift();
      }
    }
    const targets = stance.map((local) => {
      const home = this.toWorld(local);
      return {
        x: home.x + this.velocity.x * lead,
        y: home.y + this.velocity.y * lead,
      };
    });
    this.feet.forEach((foot, index) => {
      const hip = this.hip(index);
      if (!foot.swing && Math.hypot(foot.x - hip.x, foot.y - hip.y) > 27)
        foot.swing = {
          from: { x: foot.x, y: foot.y },
          to: targets[index],
          time: 0,
          duration: 0.09,
        };
    });
    if (this.feet.some((foot) => foot.swing)) return;
    const moving = Math.hypot(this.velocity.x, this.velocity.y) > 2;
    const threshold = quick ? 3 : moving ? 6 : idleReach;
    const errors = this.feet.map((foot, index) =>
      Math.hypot(foot.x - targets[index].x, foot.y - targets[index].y),
    );
    const choice = pairs
      .map((pair) => ({ pair, error: Math.max(...pair.map((i) => errors[i])) }))
      .sort((a, b) => b.error - a.error)[0];
    if (choice.error < threshold) return;
    for (const index of choice.pair) {
      const foot = this.feet[index];
      foot.swing = {
        from: { x: foot.x, y: foot.y },
        to: targets[index],
        time: 0,
        duration: quick ? 0.11 : 0.17,
      };
    }
  }
}
