import { PROJECTS } from "../data/projects";
import type { Ambient3DMode } from "./command-parser";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface AmbientCanvasController {
  set3DMode(mode: Ambient3DMode): void;
  togglePause(): boolean;
  reset(): void;
  setMatrix(enabled: boolean): boolean;
  isMatrixEnabled(): boolean;
  get3DMode(): Ambient3DMode;
  destroy(): void;
}

const PHI = (1 + Math.sqrt(5)) / 2;

const ICO_VERTS: Vec3[] = [
  { x: -1, y: PHI, z: 0 },
  { x: 1, y: PHI, z: 0 },
  { x: -1, y: -PHI, z: 0 },
  { x: 1, y: -PHI, z: 0 },
  { x: 0, y: -1, z: PHI },
  { x: 0, y: 1, z: PHI },
  { x: 0, y: -1, z: -PHI },
  { x: 0, y: 1, z: -PHI },
  { x: PHI, y: 0, z: -1 },
  { x: PHI, y: 0, z: 1 },
  { x: -PHI, y: 0, z: -1 },
  { x: -PHI, y: 0, z: 1 },
].map((v) => {
  const len = Math.hypot(v.x, v.y, v.z);
  return { x: v.x / len, y: v.y / len, z: v.z / len };
});

const ICO_EDGES: Array<[number, number]> = [];
for (let i = 0; i < ICO_VERTS.length; i++) {
  for (let j = i + 1; j < ICO_VERTS.length; j++) {
    const a = ICO_VERTS[i]!;
    const b = ICO_VERTS[j]!;
    const d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
    if (d < 1.15) ICO_EDGES.push([i, j]);
  }
}

const CUBE_VERTS: Vec3[] = [];
for (const x of [-1, 1]) {
  for (const y of [-1, 1]) {
    for (const z of [-1, 1]) {
      CUBE_VERTS.push({ x, y, z });
    }
  }
}
const CUBE_EDGES: Array<[number, number]> = [];
for (let i = 0; i < CUBE_VERTS.length; i++) {
  for (let j = i + 1; j < CUBE_VERTS.length; j++) {
    const a = CUBE_VERTS[i]!;
    const b = CUBE_VERTS[j]!;
    const diff = (a.x !== b.x ? 1 : 0) + (a.y !== b.y ? 1 : 0) + (a.z !== b.z ? 1 : 0);
    if (diff === 1) CUBE_EDGES.push([i, j]);
  }
}

const MATRIX_GLYPHS = "01";

export function mountAmbientCanvas(canvas: HTMLCanvasElement): AmbientCanvasController {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return {
      set3DMode: () => {},
      togglePause: () => false,
      reset: () => {},
      setMatrix: () => false,
      isMatrixEnabled: () => false,
      get3DMode: () => "orbit",
      destroy: () => {},
    };
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = window.innerWidth;
  let height = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);

  let mode: Ambient3DMode = "orbit";
  let paused = reducedMotion;
  let matrixOn = true;
  let hidden = document.hidden;

  let rotX = 0.34;
  let rotY = 0.55;
  let velX = 0;
  let velY = 0;
  let targetParallaxX = 0;
  let targetParallaxY = 0;
  let parallaxX = 0;
  let parallaxY = 0;
  let dragging = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let elapsed = 0;
  let lastTime = performance.now();
  let rafId = 0;

  let matrixCols = 0;
  let matrixDrops: number[] = [];
  let matrixSpeeds: number[] = [];
  let matrixTrails: number[] = [];
  const matrixFontSize = 16;

  function resize(): void {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);

    const rows = Math.ceil(height / matrixFontSize);
    matrixCols = Math.ceil(width / matrixFontSize);
    matrixDrops = Array.from({ length: matrixCols }, () => Math.random() * (rows + 18) - 18);
    matrixSpeeds = Array.from({ length: matrixCols }, () => 7 + Math.random() * 11);
    matrixTrails = Array.from({ length: matrixCols }, () => 12 + Math.floor(Math.random() * 12));
    if (paused) renderFrame(0);
  }

  function readColors(): { accent: string; cyan: string; amber: string; ink: string; ground: string; isPaper: boolean } {
    const styles = getComputedStyle(document.documentElement);
    const isPaper = document.documentElement.dataset.theme === "paper";
    return {
      accent: styles.getPropertyValue("--accent").trim() || "#36e598",
      cyan: styles.getPropertyValue("--accent-cyan").trim() || "#47c1ff",
      amber: styles.getPropertyValue("--accent-amber").trim() || "#f5a623",
      ink: styles.getPropertyValue("--ink-muted").trim() || "#7f9489",
      ground: styles.getPropertyValue("--bg-ground").trim() || "#090c0b",
      isPaper,
    };
  }

  function rotatePoint(p: Vec3, ax: number, ay: number): Vec3 {
    const cosY = Math.cos(ay);
    const sinY = Math.sin(ay);
    const x1 = p.x * cosY + p.z * sinY;
    const z1 = -p.x * sinY + p.z * cosY;

    const cosX = Math.cos(ax);
    const sinX = Math.sin(ax);
    const y2 = p.y * cosX - z1 * sinX;
    const z2 = p.y * sinX + z1 * cosX;
    return { x: x1, y: y2, z: z2 };
  }

  function project(p: Vec3, cx: number, cy: number, scale: number): { x: number; y: number; z: number; s: number } {
    const fov = 4.4;
    const depth = fov / (fov + p.z + 2.6);
    return {
      x: cx + p.x * scale * depth,
      y: cy + p.y * scale * depth,
      z: p.z,
      s: depth,
    };
  }

  function drawMatrix(colors: ReturnType<typeof readColors>, dt: number): void {
    const c = ctx!;
    c.save();
    c.font = `600 ${matrixFontSize}px "JetBrains Mono", monospace`;
    c.textBaseline = "top";
    const bitFlipTick = Math.floor(elapsed * 3.5);

    for (let i = 0; i < matrixCols; i++) {
      const yIndex = matrixDrops[i] ?? 0;
      const trailLen = matrixTrails[i] ?? 16;
      const headRow = Math.floor(yIndex);
      const x = i * matrixFontSize + 2;

      for (let t = 0; t < trailLen; t++) {
        const row = headRow - t;
        const ty = row * matrixFontSize;
        if (ty < -matrixFontSize || ty > height) continue;

        // Deterministic per-cell binary digit with subtle occasional flips as it falls
        const hash = Math.sin(i * 127.1 + row * 311.7 + ((row + i) % 7 === 0 ? bitFlipTick * 17.3 : 0)) * 43758.5453;
        const bit = MATRIX_GLYPHS[Math.abs(Math.floor(hash)) & 1] ?? "0";

        if (t === 0) {
          c.fillStyle = colors.isPaper ? colors.accent : "#e6fff3";
          c.globalAlpha = colors.isPaper ? 0.82 : 0.92;
        } else if (t <= 2) {
          c.fillStyle = colors.accent;
          c.globalAlpha = colors.isPaper ? 0.52 : 0.68;
        } else {
          const fade = Math.pow(1 - t / trailLen, 1.35);
          c.fillStyle = colors.accent;
          c.globalAlpha = Math.max(0.03, fade * (colors.isPaper ? 0.34 : 0.48));
        }

        c.fillText(bit, x, ty);
      }

      if (!paused) {
        const speed = matrixSpeeds[i] ?? 10;
        const nextY = yIndex + dt * speed;
        if ((nextY - trailLen) * matrixFontSize > height) {
          matrixDrops[i] = -Math.random() * 12;
          matrixSpeeds[i] = 7 + Math.random() * 11;
          matrixTrails[i] = 12 + Math.floor(Math.random() * 12);
        } else {
          matrixDrops[i] = nextY;
        }
      }
    }
    c.restore();
  }

  function draw3D(colors: ReturnType<typeof readColors>): void {
    const c = ctx!;
    const cx = width * 0.5 + parallaxX * 26;
    const cy = height * 0.5 + parallaxY * 18;
    const scale = Math.min(width, height) * 0.42;
    const wireAlpha = colors.isPaper ? 0.18 : 0.16;

    // Subtle polar grid rings
    c.save();
    c.strokeStyle = colors.ink;
    c.globalAlpha = colors.isPaper ? 0.08 : 0.07;
    c.lineWidth = 1;
    for (const rFactor of [0.58, 0.95]) {
      c.beginPath();
      c.ellipse(cx, cy, scale * rFactor * 1.35, scale * rFactor * 0.56, 0.08, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();

    if (mode === "orbit") {
      const transformed = ICO_VERTS.map((v) => rotatePoint({ x: v.x * 1.15, y: v.y * 1.15, z: v.z * 1.15 }, rotX, rotY));
      const projected = transformed.map((v) => project(v, cx, cy, scale));

      c.save();
      c.strokeStyle = colors.accent;
      c.lineWidth = 1;
      for (const [i, j] of ICO_EDGES) {
        const a = projected[i]!;
        const b = projected[j]!;
        const depthFade = Math.max(0.05, Math.min(1, ((a.s + b.s) * 0.5 - 0.45) * 1.2));
        c.globalAlpha = wireAlpha * depthFade;
        c.beginPath();
        c.moveTo(a.x, a.y);
        c.lineTo(b.x, b.y);
        c.stroke();
      }

      // 10 orbiting repository nodes
      for (let i = 0; i < PROJECTS.length; i++) {
        const p = PROJECTS[i]!;
        const angle = p.orbit.phase + elapsed * p.orbit.speed;
        const r = p.orbit.radius * 1.08;
        const local: Vec3 = {
          x: Math.cos(angle) * r,
          y: Math.sin(angle) * Math.sin(p.orbit.inclination) * r,
          z: Math.sin(angle) * Math.cos(p.orbit.inclination) * r,
        };
        const rot = rotatePoint(local, rotX, rotY);
        const pt = project(rot, cx, cy, scale);
        c.globalAlpha = Math.max(0.14, Math.min(0.62, pt.s * 0.6));
        c.fillStyle = i % 2 === 0 ? colors.accent : colors.cyan;
        c.beginPath();
        c.arc(pt.x, pt.y, Math.max(1.8, 3.2 * pt.s), 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
      return;
    }

    if (mode === "cube") {
      c.save();
      for (const [factor, color, angleOffset] of [
        [1.32, colors.accent, 0],
        [0.68, colors.cyan, 0.75],
      ] as const) {
        const verts = CUBE_VERTS.map((v) =>
          rotatePoint({ x: v.x * factor, y: v.y * factor, z: v.z * factor }, rotX + angleOffset, rotY - angleOffset),
        );
        const proj = verts.map((v) => project(v, cx, cy, scale * 0.85));
        c.strokeStyle = color;
        c.lineWidth = 1.1;
        for (const [i, j] of CUBE_EDGES) {
          const a = proj[i]!;
          const b = proj[j]!;
          c.globalAlpha = wireAlpha * 1.15;
          c.beginPath();
          c.moveTo(a.x, a.y);
          c.lineTo(b.x, b.y);
          c.stroke();
        }
        // Connect outer to inner if inner pass
        if (factor < 1) {
          const outerVerts = CUBE_VERTS.map((v) => rotatePoint({ x: v.x * 1.32, y: v.y * 1.32, z: v.z * 1.32 }, rotX, rotY));
          const outerProj = outerVerts.map((v) => project(v, cx, cy, scale * 0.85));
          c.strokeStyle = colors.amber;
          c.globalAlpha = wireAlpha * 0.75;
          for (let i = 0; i < proj.length; i++) {
            c.beginPath();
            c.moveTo(outerProj[i]!.x, outerProj[i]!.y);
            c.lineTo(proj[i]!.x, proj[i]!.y);
            c.stroke();
          }
        }
      }
      c.restore();
      return;
    }

    // "nodes" — 3D constellation mesh of all 10 repos + satellite anchor vertices
    const nodePoints: Array<{ x: number; y: number; s: number; label: string }> = [];
    for (let i = 0; i < PROJECTS.length; i++) {
      const p = PROJECTS[i]!;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / PROJECTS.length);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i + elapsed * 0.14;
      const r = 1.52;
      const local: Vec3 = {
        x: r * Math.sin(phi) * Math.cos(theta),
        y: r * Math.cos(phi),
        z: r * Math.sin(phi) * Math.sin(theta),
      };
      const pt = project(rotatePoint(local, rotX, rotY), cx, cy, scale);
      nodePoints.push({ x: pt.x, y: pt.y, s: pt.s, label: p.id });
    }

    c.save();
    c.strokeStyle = colors.cyan;
    c.lineWidth = 1;
    for (let i = 0; i < nodePoints.length; i++) {
      for (let j = i + 1; j < nodePoints.length; j++) {
        const a = nodePoints[i]!;
        const b = nodePoints[j]!;
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < scale * 1.45) {
          c.globalAlpha = Math.max(0.03, (1 - dist / (scale * 1.45)) * wireAlpha * 1.25);
          c.beginPath();
          c.moveTo(a.x, a.y);
          c.lineTo(b.x, b.y);
          c.stroke();
        }
      }
    }
    c.font = '500 10px "JetBrains Mono", monospace';
    for (const pt of nodePoints) {
      c.globalAlpha = Math.max(0.18, Math.min(0.65, pt.s * 0.65));
      c.fillStyle = colors.accent;
      c.beginPath();
      c.arc(pt.x, pt.y, 2.8 * pt.s + 1, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = colors.ink;
      c.fillText(pt.label, pt.x + 7, pt.y + 3);
    }
    c.restore();
  }

  function renderFrame(dt: number): void {
    const colors = readColors();
    const c = ctx!;
    c.clearRect(0, 0, width, height);

    if (!paused) {
      elapsed += dt;
      rotY += dt * 0.19 + velY;
      rotX += dt * 0.065 + velX;
      velX *= 0.94;
      velY *= 0.94;
      parallaxX += (targetParallaxX - parallaxX) * 0.06;
      parallaxY += (targetParallaxY - parallaxY) * 0.06;
    }

    draw3D(colors);
    if (matrixOn) drawMatrix(colors, dt);
  }

  function tick(now: number): void {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    if (!hidden && !paused) {
      renderFrame(dt);
    }
    rafId = requestAnimationFrame(tick);
  }

  const onPointerMove = (e: PointerEvent): void => {
    targetParallaxX = (e.clientX / Math.max(1, width) - 0.5) * 2;
    targetParallaxY = (e.clientY / Math.max(1, height) - 0.5) * 2;
    if (dragging) {
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      velY = dx * 0.004;
      velX = dy * 0.004;
      if (paused) {
        rotY += velY * 2;
        rotX += velX * 2;
        renderFrame(0);
      }
    }
  };

  const onPointerDown = (e: PointerEvent): void => {
    if (e.target !== canvas) return;
    dragging = true;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
  };

  const onPointerUp = (): void => {
    dragging = false;
  };

  const onVisibility = (): void => {
    hidden = document.hidden;
    lastTime = performance.now();
  };

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  window.addEventListener("pointerdown", onPointerDown, { passive: true });
  window.addEventListener("pointerup", onPointerUp, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);

  resize();
  renderFrame(0);
  rafId = requestAnimationFrame(tick);

  return {
    set3DMode(nextMode: Ambient3DMode): void {
      mode = nextMode;
      renderFrame(0);
    },
    togglePause(): boolean {
      paused = !paused;
      lastTime = performance.now();
      renderFrame(0);
      return paused;
    },
    reset(): void {
      mode = "orbit";
      rotX = 0.34;
      rotY = 0.55;
      velX = 0;
      velY = 0;
      paused = reducedMotion;
      renderFrame(0);
    },
    setMatrix(enabled: boolean): boolean {
      matrixOn = enabled;
      if (enabled && paused && !reducedMotion) paused = false;
      renderFrame(0);
      return matrixOn;
    },
    isMatrixEnabled(): boolean {
      return matrixOn;
    },
    get3DMode(): Ambient3DMode {
      return mode;
    },
    destroy(): void {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("visibilitychange", onVisibility);
    },
  };
}
