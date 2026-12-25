const lattice = 64;
const cellSize = 10;
const frameInterval = 30;
const lineWidth = 1.2;
const levels = [-0.54, -0.39, -0.23, -0.08, 0.08, 0.23, 0.39, 0.54];
const boldLevel = 0.08;
const waves = [
  { size: 430, weight: 1, x: 3, y: 9, driftX: 0.03, driftY: -0.018 },
  { size: 187, weight: 0.32, x: 20, y: 4, driftX: -0.055, driftY: 0.045 },
  { size: 86, weight: 0.06, x: 7, y: 31, driftX: 0.06, driftY: 0.09 },
];

function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state * 48271) % 2147483647;
    return state / 2147483647;
  };
}

const random = seededRandom(21);
const gradients = new Float32Array(lattice * lattice * 2);
for (let index = 0; index < gradients.length; index += 2) {
  const angle = random() * Math.PI * 2;
  gradients[index] = Math.cos(angle);
  gradients[index + 1] = Math.sin(angle);
}

const ease = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

function corner(column: number, row: number, dx: number, dy: number): number {
  const wrap = lattice - 1;
  const index = ((row & wrap) * lattice + (column & wrap)) * 2;
  return (gradients[index] ?? 0) * dx + (gradients[index + 1] ?? 0) * dy;
}

function noise(x: number, y: number): number {
  const column = Math.floor(x);
  const row = Math.floor(y);
  const dx = x - column;
  const dy = y - row;
  const across = ease(dx);
  const top = corner(column, row, dx, dy);
  const topRight = corner(column + 1, row, dx - 1, dy);
  const bottom = corner(column, row + 1, dx, dy - 1);
  const bottomRight = corner(column + 1, row + 1, dx - 1, dy - 1);
  const upper = top + (topRight - top) * across;
  const lower = bottom + (bottomRight - bottom) * across;
  return upper + (lower - upper) * ease(dy);
}

export function mountContours(canvas: HTMLCanvasElement): void {
  const context = canvas.getContext("2d");
  if (!context) return;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let heights = new Float32Array(0);
  let columns = 0;
  let rows = 0;
  let ratio = 1;
  let visible = false;
  let frame = 0;
  let lastDrawn = 0;

  function measure(seconds: number): void {
    const width = canvas.clientWidth;
    const scale = Math.max(width / 1600, 0.6);
    const offsets = waves.map((wave) => ({
      ...wave,
      left: (wave.x + wave.driftX * seconds) % lattice,
      top: (wave.y + wave.driftY * seconds) % lattice,
      step: 1 / (scale * wave.size),
    }));
    for (let row = 0; row < rows; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const x = column * cellSize - width / 2;
        const y = row * cellSize;
        let height = 0;
        for (const wave of offsets)
          height +=
            wave.weight *
            noise(wave.left + x * wave.step, wave.top + y * wave.step);
        heights[row * columns + column] = height;
      }
    }
  }

  function trace(level: number): void {
    if (!context) return;
    const crossing = (from: number, to: number) => (level - from) / (to - from);
    context.beginPath();
    for (let row = 0; row < rows - 1; row += 1) {
      for (let column = 0; column < columns - 1; column += 1) {
        const index = row * columns + column;
        const a = heights[index] ?? 0;
        const b = heights[index + 1] ?? 0;
        const c = heights[index + columns + 1] ?? 0;
        const d = heights[index + columns] ?? 0;
        let started = false;
        const point = (x: number, y: number) => {
          if (started) context.lineTo(x * cellSize, y * cellSize);
          else context.moveTo(x * cellSize, y * cellSize);
          started = !started;
        };
        if (a > level !== b > level) point(column + crossing(a, b), row);
        if (b > level !== c > level) point(column + 1, row + crossing(b, c));
        if (d > level !== c > level) point(column + crossing(d, c), row + 1);
        if (a > level !== d > level) point(column, row + crossing(a, d));
      }
    }
    context.globalAlpha = level === boldLevel ? 1 : 0.5;
    context.stroke();
  }

  function draw(): void {
    if (!context) return;
    measure(reduced.matches ? 0 : Date.now() / 1000);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
    context.strokeStyle = getComputedStyle(canvas).color;
    context.lineWidth = lineWidth;
    context.lineCap = "round";
    levels.forEach(trace);
    canvas.dataset.ready = "";
  }

  function animate(now: number): void {
    frame = requestAnimationFrame(animate);
    if (now - lastDrawn < frameInterval) return;
    lastDrawn = now;
    draw();
  }

  function update(): void {
    cancelAnimationFrame(frame);
    if (!visible) return;
    if (reduced.matches) draw();
    else frame = requestAnimationFrame(animate);
  }

  new ResizeObserver(() => {
    ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * ratio);
    canvas.height = Math.round(canvas.clientHeight * ratio);
    columns = Math.ceil(canvas.clientWidth / cellSize) + 1;
    rows = Math.ceil(canvas.clientHeight / cellSize) + 1;
    heights = new Float32Array(columns * rows);
    if (visible) draw();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false;
    update();
  }).observe(canvas);
  reduced.addEventListener("change", update);
}
