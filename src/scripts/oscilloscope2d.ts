export function initOscilloscope2D(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let width = 600;
  let height = 96;
  let phase = 0;
  let freqMod = 1;
  let isVisible = false;
  let rafId = 0;
  let last = performance.now();

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(200, Math.floor(rect.width));
    height = Math.max(72, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    const isLight = document.documentElement.dataset.theme === "light";
    const midY = height * 0.5;

    // Baseline grid tick
    ctx.strokeStyle = isLight ? "rgba(15, 23, 20, 0.1)" : "rgba(218, 236, 226, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, midY);
    ctx.lineTo(width, midY);
    ctx.stroke();

    const traces = [
      {
        color: isLight ? "#0A784B" : "#36E598",
        amp: height * 0.28,
        freq: 0.014 * freqMod,
        speed: 1.4,
        alpha: 0.92,
      },
      {
        color: isLight ? "#0369A1" : "#47C1FF",
        amp: height * 0.2,
        freq: 0.022 * freqMod,
        speed: -0.95,
        alpha: 0.65,
      },
      {
        color: isLight ? "#B45309" : "#F5A623",
        amp: height * 0.14,
        freq: 0.031 * freqMod,
        speed: 2.1,
        alpha: 0.55,
      },
    ];

    for (const trace of traces) {
      ctx.save();
      ctx.strokeStyle = trace.color;
      ctx.globalAlpha = trace.alpha;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = 0; x <= width; x += 3) {
        const env = Math.sin((x / width) * Math.PI);
        const y =
          midY +
          Math.sin(x * trace.freq + phase * trace.speed) *
            Math.cos(x * trace.freq * 0.35 - phase * 0.5) *
            trace.amp *
            (0.35 + env * 0.65);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
  };

  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!isVisible || document.hidden || reducedMotion) {
      rafId = 0;
      return;
    }
    phase += dt * 1.3;
    draw();
    rafId = requestAnimationFrame(loop);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (reducedMotion) return;
    const rect = canvas.getBoundingClientRect();
    const norm = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    freqMod = 0.75 + norm * 0.7;
  };

  const onPointerLeave = () => {
    freqMod = 1;
  };

  const io = new IntersectionObserver(
    (entries) => {
      isVisible = entries.some((entry) => entry.isIntersecting);
      if (isVisible && !reducedMotion && !rafId) {
        last = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    },
    { threshold: 0.05 },
  );

  const ro = new ResizeObserver(resize);
  const mo = new MutationObserver(draw);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  ro.observe(canvas);
  io.observe(canvas);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerleave", onPointerLeave);
  resize();

  return () => {
    cancelAnimationFrame(rafId);
    io.disconnect();
    ro.disconnect();
    mo.disconnect();
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerleave", onPointerLeave);
  };
}
