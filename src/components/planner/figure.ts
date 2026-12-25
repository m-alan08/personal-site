import { plannerCopy } from "../../content/planner";
import { Agent } from "./agent";
import {
  advance,
  dt as step,
  goalRadius,
  newState,
  observe,
  push as kick,
  reachableGoal,
  type NavState,
} from "./navEnv";
import { act, buildPolicy, type PolicyManifest } from "./navPolicy";
import { blocked, clearance, field, type Box, type Point } from "./plan";
import { scriptedController } from "./scripted";

type Controller = (
  state: NavState,
  goal: Point,
  boxes: Box[],
) => ArrayLike<number>;

const ns = "http://www.w3.org/2000/svg";

const make = <K extends keyof SVGElementTagNameMap>(
  name: K,
  attributes: Record<string, string | number>,
  parent: Element,
) => {
  const node = document.createElementNS(ns, name);
  for (const [key, value] of Object.entries(attributes))
    node.setAttribute(key, String(value));
  parent.appendChild(node);
  return node;
};

const pick = <T extends Element>(root: Element, selector: string) => {
  const node = root.querySelector<T>(selector);
  if (!node) throw new Error(selector);
  return node;
};

const touchSize = 44;

const fixed = (value: number) => value.toFixed(1);

async function learnedController(base: string): Promise<() => Controller> {
  const manifest: PolicyManifest = await fetch(`${base}policy.json`).then((r) =>
    r.json(),
  );
  const buffer = await fetch(`${base}${manifest.weights}`).then((r) =>
    r.arrayBuffer(),
  );
  if (buffer.byteLength !== manifest.bytes) throw new Error("policy size");
  const policy = buildPolicy(manifest, buffer);
  const controller: Controller = (state, goal, boxes) =>
    act(policy, observe(state, goal, boxes));
  return () => controller;
}

export function mountFigure(stage: HTMLElement, base: string) {
  const svg = pick<SVGSVGElement>(stage, "svg");
  const route = pick<SVGPathElement>(svg, "[data-route]");
  const target = pick<SVGGElement>(svg, "[data-target]");
  const pulse = pick<SVGCircleElement>(svg, "[data-pulse]");
  const ring = pick<SVGCircleElement>(svg, "[data-target-ring]");
  const status = stage.parentElement?.querySelector("[data-planner-status]");
  const impulse = pick<SVGLineElement>(svg, "[data-impulse]");
  const printsLayer = pick<SVGGElement>(svg, "[data-prints]");
  const legsLayer = pick<SVGGElement>(svg, "[data-legs]");
  const body = pick<SVGGElement>(svg, "[data-body]");
  const boxNodes = [...svg.querySelectorAll<SVGRectElement>("[data-box]")];
  const targetGrip = pick<SVGCircleElement>(svg, "[data-target-grip]");
  const gripNodes = [
    ...svg.querySelectorAll<SVGRectElement>("[data-box-grip]"),
  ];
  const zoneNodes = [...svg.querySelectorAll<SVGRectElement>("[data-zone]")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const scripted =
    new URLSearchParams(location.search).get("controller") === "scripted";

  const boxes: Box[] = boxNodes.map((node) => ({
    x: Number(node.getAttribute("x")),
    y: Number(node.getAttribute("y")),
    w: Number(node.getAttribute("width")),
    h: Number(node.getAttribute("height")),
  }));
  const goal: Point = { x: 388, y: 58 };
  const state = newState(56, 118, -0.2);
  let previous = { ...state };
  const agent = new Agent(state.x, state.y, state.heading);
  let controller: Controller | null = null;
  let fresh: (() => Controller) | null = null;

  const legs = agent.feet.map(() =>
    make(
      "polyline",
      {
        fill: "none",
        class: "stroke-control",
        "stroke-width": 4,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      },
      legsLayer,
    ),
  );
  const feet = agent.feet.map(() =>
    make("circle", { r: 3, class: "fill-ink" }, legsLayer),
  );
  const prints = Array.from({ length: 40 }, () =>
    make("circle", { r: 1.6, class: "fill-muted", opacity: 0 }, printsLayer),
  );

  let arrived = false;
  let previewAge = Infinity;
  let selected = -1;
  let showSelection = false;

  let smallestGrip = 0;

  const reach = () => Math.max(22, smallestGrip / 2);

  const boxGrip = (box: Box): Box => {
    const padX = Math.max(4, (smallestGrip - box.w) / 2);
    const padY = Math.max(4, (smallestGrip - box.h) / 2);
    return {
      x: box.x - padX,
      y: box.y - padY,
      w: box.w + 2 * padX,
      h: box.h + 2 * padY,
    };
  };

  const pushing = () => Math.hypot(state.px, state.py) > 3;

  const preview = () => {
    previewAge = 0;
    if (!fresh || arrived) {
      route.setAttribute("d", "");
      return;
    }
    const aim = reachableGoal(goal, boxes);
    const ghost = { ...state };
    const imagined = fresh();
    const points = [`M${fixed(ghost.x)} ${fixed(ghost.y)}`];
    for (let i = 0; i < 150; i += 1) {
      advance(ghost, imagined(ghost, aim, boxes), boxes);
      points.push(`L${fixed(ghost.x)} ${fixed(ghost.y)}`);
      if (Math.hypot(aim.x - ghost.x, aim.y - ghost.y) < goalRadius) break;
    }
    route.setAttribute("d", points.join(""));
  };

  const control = () => {
    const aim = reachableGoal(goal, boxes);
    const distance = Math.hypot(aim.x - state.x, aim.y - state.y);
    if (arrived && (distance > goalRadius * 1.6 || pushing())) arrived = false;
    previous = { ...state };
    const action =
      arrived || !controller ? [0, -1] : controller(state, aim, boxes);
    advance(state, action, boxes);
    if (!arrived && Math.hypot(aim.x - state.x, aim.y - state.y) < goalRadius) {
      arrived = true;
      celebrate();
      preview();
    }
  };

  const drawRoute = () => {
    route.style.opacity = arrived ? "0" : pushing() ? "0.35" : "1";
  };

  const drawBoxes = () => {
    boxes.forEach((box, index) => {
      boxNodes[index].setAttribute("x", fixed(box.x));
      boxNodes[index].setAttribute("y", fixed(box.y));
      zoneNodes[index].setAttribute("x", fixed(box.x - clearance));
      zoneNodes[index].setAttribute("y", fixed(box.y - clearance));
      const grip = boxGrip(box);
      gripNodes[index].setAttribute("x", fixed(grip.x));
      gripNodes[index].setAttribute("y", fixed(grip.y));
      gripNodes[index].setAttribute("width", fixed(grip.w));
      gripNodes[index].setAttribute("height", fixed(grip.h));
    });
    boxNodes.forEach((node, index) =>
      node.classList.toggle("stroke-ink", showSelection && selected === index),
    );
    ring.setAttribute("opacity", showSelection && selected < 0 ? "1" : "0");
    target.style.opacity = blocked(goal, boxes) ? "0.45" : "1";
    target.setAttribute(
      "transform",
      `translate(${fixed(goal.x)} ${fixed(goal.y)})`,
    );
  };

  const drawAgent = () => {
    agent.feet.forEach((foot, index) => {
      const hip = agent.hip(index);
      const dx = foot.x - hip.x;
      const dy = foot.y - hip.y;
      const reach = Math.hypot(dx, dy) || 1;
      const bend = Math.sqrt(Math.max(0, 11 * 11 - (reach / 2) ** 2)) * 0.45;
      const front = index < 2 ? -1 : 1;
      const knee = {
        x: hip.x + dx / 2 + Math.cos(agent.heading) * bend * front,
        y: hip.y + dy / 2 + Math.sin(agent.heading) * bend * front,
      };
      legs[index].setAttribute(
        "points",
        `${fixed(hip.x)},${fixed(hip.y)} ${fixed(knee.x)},${fixed(knee.y)} ${fixed(foot.x)},${fixed(foot.y)}`,
      );
      feet[index].setAttribute("cx", fixed(foot.x));
      feet[index].setAttribute("cy", fixed(foot.y));
      feet[index].setAttribute("r", foot.swing ? "3.8" : "3");
    });
    body.setAttribute(
      "transform",
      `translate(${fixed(agent.x)} ${fixed(agent.y)}) rotate(${fixed((agent.heading * 180) / Math.PI)})`,
    );
    prints.forEach((node, index) => {
      const print = agent.footprints[index];
      if (!print) return node.setAttribute("opacity", "0");
      node.setAttribute("cx", fixed(print.x));
      node.setAttribute("cy", fixed(print.y));
      node.setAttribute("opacity", (0.4 * (1 - print.age / 3.2)).toFixed(2));
    });
  };

  const draw = () => {
    drawBoxes();
    drawRoute();
    drawAgent();
  };

  let frame = 0;
  let last = 0;
  let accumulator = 0;
  let visible = false;
  let impulseLife = 0;
  let wanderTimer = 0;
  let engaged = !reduced.matches;
  let dragging:
    | { kind: "goal" }
    | { kind: "box"; index: number; dx: number; dy: number }
    | null = null;

  const celebrate = () => {
    pulse.classList.remove("planner-pulse");
    void pulse.getBoundingClientRect();
    pulse.classList.add("planner-pulse");
  };

  const wander = () => {
    for (let tries = 0; tries < 40; tries += 1) {
      const candidate = {
        x: 30 + Math.random() * (field.width - 60),
        y: 26 + Math.random() * (field.height - 52),
      };
      const far =
        Math.hypot(candidate.x - state.x, candidate.y - state.y) > 150;
      if (far && !blocked(candidate, boxes)) {
        goal.x = candidate.x;
        goal.y = candidate.y;
        preview();
        return;
      }
    }
  };

  const tick = (now: number) => {
    frame = 0;
    const elapsed = Math.min(0.1, last ? (now - last) / 1000 : 1 / 60);
    last = now;
    accumulator += elapsed;
    while (accumulator >= step) {
      control();
      accumulator -= step;
    }
    const blend = accumulator / step;
    const turn = Math.atan2(
      Math.sin(state.heading - previous.heading),
      Math.cos(state.heading - previous.heading),
    );
    agent.recovering = pushing();
    agent.place(
      previous.x + (state.x - previous.x) * blend,
      previous.y + (state.y - previous.y) * blend,
      previous.heading + turn * blend,
      elapsed,
    );
    previewAge += elapsed;
    if (previewAge > 0.3) preview();
    if (impulseLife > 0) {
      impulseLife -= elapsed;
      impulse.style.opacity = Math.max(0, impulseLife / 0.6).toFixed(2);
    }
    draw();
    const active =
      !arrived || pushing() || agent.settling || impulseLife > 0 || dragging;
    if (visible && !document.hidden && active && controller)
      frame = requestAnimationFrame(tick);
    else {
      last = 0;
      accumulator = 0;
      previous = { ...state };
      if (!reduced.matches && visible && !document.hidden && controller)
        wanderTimer = window.setTimeout(() => {
          wander();
          wake();
        }, 6000);
    }
  };

  const wake = () => {
    window.clearTimeout(wanderTimer);
    if (!engaged || !controller) return;
    if (!frame && visible && !document.hidden)
      frame = requestAnimationFrame(tick);
  };

  const toField = (event: PointerEvent | MouseEvent): Point => {
    const matrix = svg.getScreenCTM();
    if (!matrix) return { x: 0, y: 0 };
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      matrix.inverse(),
    );
    return { x: point.x, y: point.y };
  };

  const clampGoal = (p: Point) => {
    goal.x = Math.max(12, Math.min(field.width - 12, p.x));
    goal.y = Math.max(12, Math.min(field.height - 12, p.y));
    preview();
  };

  const shove = (from: Point) => {
    let dx = state.x - from.x;
    let dy = state.y - from.y;
    let length = Math.hypot(dx, dy);
    if (length < 4) {
      dx = -Math.sin(state.heading);
      dy = Math.cos(state.heading);
      length = 1;
    }
    kick(state, Math.atan2(dy / length, dx / length));
    const ux = dx / length;
    const uy = dy / length;
    impulse.setAttribute("x1", fixed(state.x - ux * 30));
    impulse.setAttribute("y1", fixed(state.y - uy * 30));
    impulse.setAttribute("x2", fixed(state.x - ux * 12));
    impulse.setAttribute("y2", fixed(state.y - uy * 12));
    impulseLife = 0.6;
    wake();
  };

  const hideSelection = () => {
    showSelection = false;
    drawBoxes();
  };

  const select = (index: number) => {
    selected = index;
    showSelection = true;
    if (status)
      status.textContent =
        index < 0
          ? plannerCopy.targetSelected
          : plannerCopy.blockSelected.replace("{n}", String(index + 1));
    drawBoxes();
  };

  const moveBox = (index: number, x: number, y: number) => {
    const box = boxes[index];
    box.x = Math.max(0, Math.min(field.width - box.w, x));
    box.y = Math.max(0, Math.min(field.height - box.h, y));
    preview();
  };

  stage.addEventListener("blur", hideSelection);

  stage.addEventListener("pointerdown", (event) => {
    const p = toField(event);
    engaged = true;
    if (showSelection) hideSelection();
    const onTarget = Math.hypot(p.x - goal.x, p.y - goal.y) < reach();
    const onAgent =
      !onTarget && Math.hypot(p.x - state.x, p.y - state.y) < reach();
    const boxIndex =
      onTarget || onAgent
        ? -1
        : boxes
            .map(boxGrip)
            .findIndex(
              (grip) =>
                p.x > grip.x &&
                p.x < grip.x + grip.w &&
                p.y > grip.y &&
                p.y < grip.y + grip.h,
            );
    if (event.pointerType === "touch" && !onTarget && boxIndex < 0 && !onAgent)
      return;
    if (onAgent) {
      event.preventDefault();
      shove(p);
      return;
    }
    if (boxIndex >= 0)
      dragging = {
        kind: "box",
        index: boxIndex,
        dx: p.x - boxes[boxIndex].x,
        dy: p.y - boxes[boxIndex].y,
      };
    else {
      dragging = { kind: "goal" };
      clampGoal(p);
    }
    event.preventDefault();
    stage.setPointerCapture(event.pointerId);
    stage.dataset.dragging = "";
    wake();
  });

  stage.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    const p = toField(event);
    if (dragging.kind === "goal") clampGoal(p);
    else moveBox(dragging.index, p.x - dragging.dx, p.y - dragging.dy);
    wake();
  });

  stage.addEventListener(
    "touchmove",
    (event) => {
      if (dragging) event.preventDefault();
    },
    { passive: false },
  );

  const release = () => {
    dragging = null;
    delete stage.dataset.dragging;
  };
  stage.addEventListener("pointerup", release);
  stage.addEventListener("pointercancel", release);

  stage.addEventListener("click", (event) => {
    if (!(event instanceof PointerEvent) || event.pointerType !== "touch")
      return;
    const p = toField(event);
    if (Math.hypot(p.x - state.x, p.y - state.y) < reach()) return;
    engaged = true;
    clampGoal(p);
    wake();
  });

  stage.addEventListener("keydown", (event) => {
    engaged = true;
    const moves: Record<string, Point> = {
      ArrowLeft: { x: -12, y: 0 },
      ArrowRight: { x: 12, y: 0 },
      ArrowUp: { x: 0, y: -12 },
      ArrowDown: { x: 0, y: 12 },
    };
    const move = moves[event.key];
    if (event.key === "Enter") {
      event.preventDefault();
      select(selected + 1 < boxes.length ? selected + 1 : -1);
    } else if (move) {
      event.preventDefault();
      if (!showSelection) select(selected);
      if (selected < 0) clampGoal({ x: goal.x + move.x, y: goal.y + move.y });
      else {
        const box = boxes[selected];
        moveBox(selected, box.x + move.x, box.y + move.y);
      }
      wake();
    } else if (event.key === " ") {
      event.preventDefault();
      shove({
        x: state.x + Math.sin(state.heading) * 20,
        y: state.y - Math.cos(state.heading) * 20,
      });
    }
  });

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  }).observe(stage);
  document.addEventListener("visibilitychange", wake);
  const sizeGrips = () => {
    smallestGrip = (touchSize * field.width) / svg.clientWidth;
    targetGrip.setAttribute("r", fixed(reach()));
    drawBoxes();
  };
  sizeGrips();
  new ResizeObserver(sizeGrips).observe(svg);

  draw();
  const ready = (factory: () => Controller) => {
    fresh = factory;
    controller = factory();
    stage.dataset.ready = scripted ? "scripted" : "learned";
    preview();
    draw();
    wake();
  };
  if (scripted) ready(scriptedController);
  else
    learnedController(base)
      .then(ready)
      .catch(() => {
        stage.dataset.ready = "failed";
      });
}
