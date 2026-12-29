import { LANGUAGE_COLORS, PROJECTS, type Project } from "../data/projects";

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface ProjectedNode {
  project: Project;
  x: number;
  y: number;
  z: number;
  scale: number;
  matched: boolean;
}

export interface Scene3DController {
  setFilter: (matchedIds: Set<string>) => void;
  setActiveProject: (projectId: string | null) => void;
  setMode: (mode: "spin" | "pause" | "reset") => void;
  destroy: () => void;
}

const PHI = (1 + Math.sqrt(5)) / 2;

function normalize(v: Vec3): Vec3 {
  const len = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x / len, y: v.y / len, z: v.z / len };
}

function buildIcosahedron(): { vertices: Vec3[]; edges: [number, number][] } {
  const raw: Vec3[] = [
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
  ];
  const vertices = raw.map(normalize);
  const edges: [number, number][] = [];
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      const d = Math.hypot(
        vertices[i].x - vertices[j].x,
        vertices[i].y - vertices[j].y,
        vertices[i].z - vertices[j].z,
      );
      if (d < 1.15) edges.push([i, j]);
    }
  }
  return { vertices, edges };
}

function buildOctahedron(scale: number): { vertices: Vec3[]; edges: [number, number][] } {
  const vertices: Vec3[] = [
    { x: scale, y: 0, z: 0 },
    { x: -scale, y: 0, z: 0 },
    { x: 0, y: scale, z: 0 },
    { x: 0, y: -scale, z: 0 },
    { x: 0, y: 0, z: scale },
    { x: 0, y: 0, z: -scale },
  ];
  const edges: [number, number][] = [
    [0, 2],
    [0, 3],
    [0, 4],
    [0, 5],
    [1, 2],
    [1, 3],
    [1, 4],
    [1, 5],
    [2, 4],
    [4, 3],
    [3, 5],
    [5, 2],
  ];
  return { vertices, edges };
}

function rotatePoint(p: Vec3, rotX: number, rotY: number): Vec3 {
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = p.x * cosY + p.z * sinY;
  const z1 = -p.x * sinY + p.z * cosY;

  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  return { x: x1, y: y2, z: z2 };
}

export function initScene3D(
  canvas: HTMLCanvasElement,
  options: {
    onSelectProject: (project: Project) => void;
    onHoverProject: (project: Project | null, coords: { rx: number; ry: number }) => void;
  },
): Scene3DController {
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return {
      setFilter: () => {},
      setActiveProject: () => {},
      setMode: () => {},
      destroy: () => {},
    };
  }

  const ico = buildIcosahedron();
  const oct = buildOctahedron(0.56);
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  let width = 460;
  let height = 420;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let rotX = 0.34;
  let rotY = 0.58;
  let velX = 0;
  let velY = 0;
  let targetParallaxX = 0;
  let targetParallaxY = 0;
  let parallaxX = 0;
  let parallaxY = 0;
  let elapsed = 0;
  let isPaused = reducedMotionQuery.matches;
  let isVisible = true;
  let isDragging = false;
  let dragDistance = 0;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let pointerX = -9999;
  let pointerY = -9999;
  let hoveredProjectId: string | null = null;
  let activeProjectId: string | null = null;
  let matchedIds = new Set<string>(PROJECTS.map((p) => p.id));
  let projectedNodes: ProjectedNode[] = [];
  let rafId = 0;
  let lastTime = performance.now();

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(240, Math.floor(rect.width));
    height = Math.max(240, Math.floor(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    renderFrame();
  };

  const getThemeColors = () => {
    const isLight = document.documentElement.dataset.theme === "light";
    return isLight
      ? {
          edgeFront: "rgba(10, 120, 75, 0.58)",
          edgeBack: "rgba(15, 23, 20, 0.14)",
          innerEdge: "rgba(180, 83, 9, 0.44)",
          ring: "rgba(15, 23, 20, 0.1)",
          labelBg: "rgba(255, 255, 255, 0.92)",
          labelBorder: "rgba(15, 23, 20, 0.18)",
          labelInk: "#0F1714",
          nodeDim: "rgba(83, 102, 93, 0.35)",
          crosshair: "rgba(15, 23, 20, 0.14)",
        }
      : {
          edgeFront: "rgba(54, 229, 152, 0.58)",
          edgeBack: "rgba(218, 236, 226, 0.12)",
          innerEdge: "rgba(245, 166, 35, 0.44)",
          ring: "rgba(218, 236, 226, 0.08)",
          labelBg: "rgba(12, 17, 15, 0.9)",
          labelBorder: "rgba(54, 229, 152, 0.32)",
          labelInk: "#EEF4F0",
          nodeDim: "rgba(127, 148, 137, 0.34)",
          crosshair: "rgba(218, 236, 226, 0.1)",
        };
  };

  const project = (p: Vec3, fov: number, centerX: number, centerY: number) => {
    const cameraDist = 4.6;
    const scale = fov / (cameraDist - p.z);
    return {
      x: centerX + p.x * scale,
      y: centerY - p.y * scale,
      z: p.z,
      scale,
    };
  };

  const renderFrame = () => {
    ctx.clearRect(0, 0, width, height);
    const colors = getThemeColors();
    const cx = width * 0.5;
    const cy = height * 0.5;
    const fov = Math.min(width, height) * 0.92;
    const curRotX = rotX + parallaxY;
    const curRotY = rotY + parallaxX;

    // Subtle precision coordinate crosshair ticks
    ctx.save();
    ctx.strokeStyle = colors.crosshair;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy);
    ctx.lineTo(cx + 12, cy);
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx, cy + 12);
    ctx.stroke();
    ctx.restore();

    // Equatorial orbital guide ring
    ctx.save();
    ctx.strokeStyle = colors.ring;
    ctx.lineWidth = 1;
    ctx.beginPath();
    const steps = 64;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const pt = rotatePoint({ x: Math.cos(a) * 1.66, y: 0, z: Math.sin(a) * 1.66 }, curRotX, curRotY);
      const pr = project(pt, fov, cx, cy);
      if (i === 0) ctx.moveTo(pr.x, pr.y);
      else ctx.lineTo(pr.x, pr.y);
    }
    ctx.stroke();
    ctx.restore();

    // Inner counter-rotating octahedron core
    const octRotated = oct.vertices.map((v) =>
      rotatePoint(v, -curRotX * 1.15 + elapsed * 0.25, -curRotY * 1.35),
    );
    const octProjected = octRotated.map((v) => project(v, fov, cx, cy));
    ctx.save();
    ctx.strokeStyle = colors.innerEdge;
    ctx.lineWidth = 1.15;
    for (const [a, b] of oct.edges) {
      ctx.beginPath();
      ctx.moveTo(octProjected[a].x, octProjected[a].y);
      ctx.lineTo(octProjected[b].x, octProjected[b].y);
      ctx.stroke();
    }
    ctx.restore();

    // Outer icosahedron wireframe depth-sorted by edge midpoint Z
    const icoRotated = ico.vertices.map((v) => rotatePoint(v, curRotX, curRotY));
    const icoProjected = icoRotated.map((v) => project(v, fov, cx, cy));
    const sortedEdges = ico.edges
      .map(([a, b]) => ({
        a,
        b,
        z: (icoRotated[a].z + icoRotated[b].z) * 0.5,
      }))
      .sort((e1, e2) => e1.z - e2.z);

    for (const edge of sortedEdges) {
      const frontFactor = Math.max(0, Math.min(1, (edge.z + 1) * 0.5));
      ctx.strokeStyle = frontFactor > 0.45 ? colors.edgeFront : colors.edgeBack;
      ctx.lineWidth = 0.8 + frontFactor * 0.95;
      ctx.beginPath();
      ctx.moveTo(icoProjected[edge.a].x, icoProjected[edge.a].y);
      ctx.lineTo(icoProjected[edge.b].x, icoProjected[edge.b].y);
      ctx.stroke();
    }

    // Icosahedron vertices
    for (let i = 0; i < icoProjected.length; i++) {
      const p = icoProjected[i];
      const depth = Math.max(0.2, Math.min(1, (p.z + 1.1) / 2.2));
      ctx.fillStyle = depth > 0.55 ? colors.edgeFront : colors.edgeBack;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.5 + depth * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Compute and depth-sort the 10 orbital repository nodes
    projectedNodes = PROJECTS.map((projectItem) => {
      const { radius, inclination, phase, speed } = projectItem.orbit;
      const angle = phase + elapsed * speed;
      const ox = Math.cos(angle) * radius;
      const oz = Math.sin(angle) * radius;
      const oy = Math.sin(angle + phase) * Math.sin(inclination) * radius * 0.55;
      const rotated = rotatePoint({ x: ox, y: oy, z: oz }, curRotX, curRotY);
      const pr = project(rotated, fov, cx, cy);
      return {
        project: projectItem,
        x: pr.x,
        y: pr.y,
        z: pr.z,
        scale: pr.scale,
        matched: matchedIds.has(projectItem.id),
      };
    }).sort((a, b) => a.z - b.z);

    // Hit-test pointer against front-most orbital node
    let nextHovered: Project | null = null;
    if (!isDragging) {
      for (let i = projectedNodes.length - 1; i >= 0; i--) {
        const node = projectedNodes[i];
        const dist = Math.hypot(pointerX - node.x, pointerY - node.y);
        if (dist <= 18) {
          nextHovered = node.project;
          break;
        }
      }
    }

    if ((nextHovered?.id ?? null) !== hoveredProjectId) {
      hoveredProjectId = nextHovered?.id ?? null;
      canvas.style.cursor = nextHovered ? "pointer" : isDragging ? "grabbing" : "grab";
      options.onHoverProject(nextHovered, { rx: curRotX, ry: curRotY });
    }

    // Draw orbital repository nodes
    for (const node of projectedNodes) {
      const isFocused = node.project.id === hoveredProjectId || node.project.id === activeProjectId;
      const depth = Math.max(0.28, Math.min(1, (node.z + 2.1) / 3.8));
      const langColor = LANGUAGE_COLORS[node.project.primaryLanguage] ?? "#36E598";
      const radius = isFocused ? 6.2 : node.matched ? 3.4 + depth * 2.2 : 2.4;

      // Tether line to center on focused or flagship nodes
      if (isFocused) {
        ctx.save();
        ctx.strokeStyle = langColor;
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(node.x, node.y);
        ctx.stroke();
        ctx.restore();
      }

      // Outer ring on focused node
      if (isFocused) {
        ctx.save();
        ctx.strokeStyle = langColor;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius + 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Node dot
      ctx.save();
      ctx.fillStyle = node.matched ? langColor : colors.nodeDim;
      ctx.globalAlpha = node.matched ? Math.min(1, 0.45 + depth * 0.65) : 0.4;
      ctx.beginPath();
      ctx.arc(node.x, node.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Label tag for focused or front-facing flagship nodes
      const showLabel =
        isFocused || (node.matched && node.project.featured && node.z > 0.35 && width >= 340);
      if (showLabel) {
        const text = node.project.name;
        ctx.save();
        ctx.font = '500 11px "JetBrains Mono", monospace';
        const textW = ctx.measureText(text).width;
        const padX = 7;
        const boxH = 20;
        const boxW = textW + padX * 2;
        const lx = Math.min(Math.max(node.x + 11, 8), width - boxW - 8);
        const ly = Math.min(Math.max(node.y - boxH * 0.5, 8), height - boxH - 8);

        ctx.fillStyle = colors.labelBg;
        ctx.strokeStyle = isFocused ? langColor : colors.labelBorder;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(lx, ly, boxW, boxH, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = colors.labelInk;
        ctx.textBaseline = "middle";
        ctx.fillText(text, lx + padX, ly + boxH * 0.5 + 0.5);
        ctx.restore();
      }
    }
  };

  const tick = (now: number) => {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (!isVisible || document.hidden) {
      rafId = 0;
      return;
    }

    if (!isPaused && !isDragging) {
      elapsed += dt;
      rotY += (0.22 + velY) * dt;
      rotX += velX * dt;
      velX *= 0.92;
      velY *= 0.92;
    }

    parallaxX += (targetParallaxX - parallaxX) * 0.08;
    parallaxY += (targetParallaxY - parallaxY) * 0.08;

    renderFrame();

    if (!isPaused || isDragging || Math.abs(velX) > 0.002 || Math.abs(velY) > 0.002) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  };

  const ensureRunning = () => {
    if (!rafId && isVisible && !document.hidden) {
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    isDragging = true;
    dragDistance = 0;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = "grabbing";
    ensureRunning();
  };

  const onPointerMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointerX = e.clientX - rect.left;
    pointerY = e.clientY - rect.top;

    const nx = (pointerX / rect.width - 0.5) * 2;
    const ny = (pointerY / rect.height - 0.5) * 2;
    if (!reducedMotionQuery.matches) {
      targetParallaxX = nx * 0.16;
      targetParallaxY = ny * 0.12;
    }

    if (isDragging) {
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      dragDistance += Math.hypot(dx, dy);
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      rotY += dx * 0.008;
      rotX = Math.max(-1.25, Math.min(1.25, rotX + dy * 0.008));
      velY = dx * 0.09;
      velX = dy * 0.09;
      renderFrame();
    } else if (isPaused) {
      renderFrame();
    }
  };

  const onPointerUp = (e: PointerEvent) => {
    if (canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
    const wasClick = dragDistance < 6;
    isDragging = false;
    canvas.style.cursor = hoveredProjectId ? "pointer" : "grab";

    if (wasClick) {
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      for (let i = projectedNodes.length - 1; i >= 0; i--) {
        const node = projectedNodes[i];
        if (Math.hypot(px - node.x, py - node.y) <= 20) {
          options.onSelectProject(node.project);
          break;
        }
      }
    }
  };

  const onPointerLeave = () => {
    pointerX = -9999;
    pointerY = -9999;
    targetParallaxX = 0;
    targetParallaxY = 0;
    if (hoveredProjectId) {
      hoveredProjectId = null;
      options.onHoverProject(null, { rx: rotX, ry: rotY });
    }
    if (isPaused) renderFrame();
  };

  const observer = new IntersectionObserver(
    (entries) => {
      isVisible = entries.some((entry) => entry.isIntersecting);
      if (isVisible && !isPaused) ensureRunning();
    },
    { threshold: 0.05 },
  );

  const onVisibilityChange = () => {
    if (!document.hidden && isVisible && !isPaused) ensureRunning();
  };

  const onThemeMutation = new MutationObserver(() => renderFrame());
  onThemeMutation.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  const resizeObserver = new ResizeObserver(() => resize());
  resizeObserver.observe(canvas);
  observer.observe(canvas);
  document.addEventListener("visibilitychange", onVisibilityChange);
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointerleave", onPointerLeave);

  resize();
  if (!isPaused) ensureRunning();

  return {
    setFilter(ids: Set<string>) {
      matchedIds = ids;
      renderFrame();
    },
    setActiveProject(projectId: string | null) {
      activeProjectId = projectId;
      renderFrame();
    },
    setMode(mode: "spin" | "pause" | "reset") {
      if (mode === "pause") {
        isPaused = true;
        velX = 0;
        velY = 0;
        renderFrame();
      } else if (mode === "spin") {
        isPaused = false;
        ensureRunning();
      } else {
        rotX = 0.34;
        rotY = 0.58;
        velX = 0;
        velY = 0;
        elapsed = 0;
        renderFrame();
      }
    },
    destroy() {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      observer.disconnect();
      onThemeMutation.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    },
  };
}
