import { dt, type NavState } from "./navEnv";
import { plan, smooth, type Box, type Point } from "./plan";
import spec from "./spec.json" with { type: "json" };

const lookahead = 24;
const replanEvery = 30;

export function scriptedController() {
  let path: Point[] = [];
  let cursor = 0;
  let age = 0;
  let key = "";
  return (state: NavState, goal: Point, boxes: Box[]): [number, number] => {
    const next = JSON.stringify([goal, boxes]);
    if (next !== key || age >= replanEvery || !path.length) {
      const planned = plan({ x: state.x, y: state.y }, goal, boxes);
      path = planned ? smooth(planned) : [];
      cursor = 0;
      age = 0;
      key = next;
    }
    age += 1;
    if (path.length < 2) return [0, -1];
    let closest = cursor;
    let best = Infinity;
    for (let i = cursor; i < Math.min(path.length, cursor + 12); i += 1) {
      const d = Math.hypot(path[i].x - state.x, path[i].y - state.y);
      if (d < best) {
        best = d;
        closest = i;
      }
    }
    cursor = closest;
    let aim = path[path.length - 1];
    let travelled = 0;
    for (let i = closest; i < path.length - 1; i += 1) {
      travelled += Math.hypot(
        path[i + 1].x - path[i].x,
        path[i + 1].y - path[i].y,
      );
      if (travelled >= lookahead) {
        aim = path[i + 1];
        break;
      }
    }
    const end = path[path.length - 1];
    const remaining = Math.hypot(end.x - state.x, end.y - state.y);
    if (remaining < 2.5) return [0, -1];
    const bearing =
      Math.atan2(aim.y - state.y, aim.x - state.x) - state.heading;
    const error = Math.atan2(Math.sin(bearing), Math.cos(bearing));
    const turn =
      Math.max(-spec.turnRate * dt, Math.min(spec.turnRate * dt, error)) / dt;
    const speed =
      spec.maxSpeed *
      Math.max(0, Math.cos(error)) ** 3 *
      Math.min(1, Math.max(0.2, remaining / 30));
    return [turn / spec.turnRate, (2 * speed) / spec.maxSpeed - 1];
  };
}
