# DESIGN.md — Phosphor Terminal Design System

Crafted following **Impeccable** (`https://impeccable.style/`) design craft standards.

## Visual World: Single-Viewport Phosphor Terminal

An authentic, focused systems-engineering terminal floating inside a locked `100dvh` viewport (`overflow: hidden`) over a subtle, interactive 2D/3D ambient canvas — zero page scroll, zero marketing bloat, zero generic AI-slop gradients.

### Four High-Contrast Themes (`theme phosphor|amber|ice|paper`)

| Theme | Ground | Terminal Surface | Primary Ink | Accent Signal |
| --- | --- | --- | --- | --- |
| `phosphor` (default) | `#070A09` | `rgba(10, 15, 13, 0.92)` | `#ECF5F0` | `#36E598` (Phosphor Emerald) |
| `amber` | `#0B0805` | `rgba(18, 13, 8, 0.93)` | `#F9EEDC` | `#F5A623` (P3 Amber CRT) |
| `ice` | `#060B10` | `rgba(9, 16, 23, 0.93)` | `#E8F4FC` | `#38BDF8` (Cyber Ice) |
| `paper` (light) | `#EAEEE7` | `rgba(249, 251, 247, 0.95)` | `#0F1A15` | `#097347` (Blueprint Ink) |

Every theme meets WCAG AA contrast targets across primary text, secondary copy, muted hints, interactive chips, and terminal status bars.

## Typography

Self-hosted via `@fontsource` (zero third-party font latency):

- **Terminal & Telemetry:** `JetBrains Mono` (400, 500, 600, Latin subset) — crisp ASCII art rendering, tabular alignment, Unicode progress bars, and tmux status bar metrics (`font-variant-numeric: tabular-nums`).
- **Session & Dossier Titles:** `Bricolage Grotesque` (600, 700, Latin subset) — subtle architectural personality on window chrome, dossier titles, and RPG headings.

## Spatial Layout & Motion

- **Viewport Lock:** `html, body` fixed to `100dvh` with `overflow: hidden`. Only the inner terminal viewport (`.term-output` / `.rpg-stage`) scrolls cleanly inside the window frame.
- **Responsive Geometry:** Centered at `min(1180px, 88vw)` × `min(840px, 87dvh)` on desktop; cleanly edge-padded (`8px` inset, `100%` width/height) on mobile.
- **Interactive Ambient Canvas (`ambient-canvas.ts`):**
  - 3D perspective-projected wireframe modes: `orbit` (icosahedron + 10 orbiting repo nodes), `cube` (nested dual-cube tesseract wireframe), `nodes` (3D repository constellation network).
  - Mouse parallax & background drag-to-orbit with smooth inertia.
  - Optional 2D phosphor Matrix rain overlay (`matrix on|off`).
  - Automatically pauses when tab is hidden and renders a crisp static frame under `prefers-reduced-motion: reduce`.
- **Optional Terminal Effects:** Subtle CRT scanline overlay (`crt on|off`) and 1.2s chromatic glitch pulse (`glitch`), both respecting `prefers-reduced-motion`.

## Impeccable Craft Floor Commitments

- Zero purple-indigo AI gradients, zero `bg-clip-text`, zero `feTurbulence` noise.
- Zero macOS traffic-light clichés — clean minimal TUI titlebar + tmux-style bottom status bar.
- Progressive enhancement: `<noscript>` and screen-reader `<nav class="sr-only">` expose all 10 grounded GitHub repository URLs immediately in static HTML.
- Lazy code splitting: the authentic `CLI-Turn-Based-RPG-Game` engine + shared data chunk loads on demand via dynamic `import()` when `play rpg` / `rpg` is invoked.
