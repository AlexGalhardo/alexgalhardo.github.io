# DESIGN.md — Phosphor Workbench Design System

Crafted following **Impeccable** (`https://impeccable.style/`) design discipline and craft-floor standards.

## Visual World: Phosphor Workbench

A precision dark-lab / oscilloscope engineering environment calibrated for a modern, youthful systems programmer — combining crisp vector geometry, real-time 3D wireframe telemetry, and a live interactive terminal shell without resorting to generic cyberpunk clichés or AI-slop purple gradients.

### Dual Theme Tokens

| Role | Phosphor Obsidian (Default Dark) | Blueprint Paper (Light) | Contrast Target |
| --- | --- | --- | --- |
| Ground (`--bg-ground`) | `#090C0B` | `#F4F5F1` | Base canvas |
| Surface 1 (`--bg-surface`) | `#101513` | `#FFFFFF` | Card / panel |
| Surface 2 (`--bg-elevated`) | `#161E1A` | `#EAECE6` | Interactive wells |
| Ink Primary (`--ink-primary`) | `#EEF4F0` | `#0F1714` | > 15:1 |
| Ink Secondary (`--ink-secondary`) | `#A3B6AC` | `#42544B` | > 7:1 |
| Ink Muted (`--ink-muted`) | `#7F9489` | `#53665D` | >= 4.7:1 |
| Accent Signal (`--accent`) | `#36E598` | `#0A784B` | >= 5.5:1 (light) / 12:1 (dark) |
| Accent Warm (`--accent-amber`) | `#F5A623` | `#B45309` | Releases / Rust / Telemetry |
| Accent Wire (`--accent-cyan`) | `#47C1FF` | `#0369A1` | Go / Spatial axis |
| Hairline (`--border`) | `rgba(218, 236, 226, 0.12)` | `rgba(15, 23, 20, 0.13)` | Elevation boundary |

### Anti-Slop Commitments (Impeccable Craft Floor)

- **No purple-blue AI gradients** and **no gradient text** — emphasis comes from weight, scale, and high-contrast phosphor accents.
- **No kickers or eyebrows above headings** — every heading carries its own weight cleanly.
- **No decorative section numbers (`01 / 02 / 03`)**.
- **No nested cards** and **no uniform 10-card cookie-cutter grid** — projects use an asymmetric flagship showcase paired with a high-density engineering ledger table and an interactive slide-over spec drawer.
- **Single elevation declaration** — crisp 1px structural hairlines (no ghost cards combining border + soft shadow).
- **No emoji icon substitutes** — custom inline SVG icon system at uniform `1.5px` stroke weight.
- **Themed browser surfaces** — custom `::selection`, `caret-color`, custom scrollbars, `:focus-visible` phosphor outline, `text-underline-offset`, and `font-variant-numeric: tabular-nums` on all numerical telemetry, versions, and star/byte counts.

## Typography

Self-hosted via `@fontsource` (zero third-party font latency, never Inter/Roboto):

- **Display / Headings:** `Bricolage Grotesque` (600, 700, Latin subset) — distinctive, architectural character with balanced wrapping (`text-wrap: balance`), tracking floor `-0.028em` (never past `-0.04em`), display capped at `clamp(2.65rem, 5.4vw, 4.45rem)`.
- **Body / Interface:** `DM Sans` (400, 500, 700) — readable `65–72ch` measure for prose and project summaries.
- **Code / Terminal / Telemetry:** `JetBrains Mono` (400, 500, 600) — strictly reserved for shell I/O, flags, version tags, byte metrics, and 3D coordinates (never used as a costume for body paragraphs).

## Motion Thesis (2D + 3D)

- **Focal 3D Moment:** A zero-dependency HiDPI 3D perspective-projected wireframe icosahedron + dual-octahedron core orbited by 10 interactive repository nodes on `<canvas>`. Supports drag-to-orbit with exponential inertia, pointer proximity focus, live terminal commands (`3d spin|pause|reset`), and click-to-inspect. Automatically pauses when scrolled offscreen or when the tab is hidden.
- **3D Surface Response:** Flagship project containers apply subtle pointer-tracked 3D perspective tilt (`rotateX`/`rotateY` <= 4deg) strictly on an inner `.tilt-surface` child so the outer pointer hit-target never shifts or flickers.
- **2D Terminal & Telemetry:** Smooth 2D live terminal command palette (`help`, `whoami`, `ls`, `cat`, `open`, `stack`, `focus`, `theme`, `3d`, `clear`) with blinking phosphor cursor, tab completion, history, and an interactive 2D oscilloscope telemetry wave in the Architecture section.
- **Timing & Easing:** Exponential ease-out `cubic-bezier(0.16, 1, 0.3, 1)` (120ms immediate feedback, 220ms state transitions, 360ms drawer transitions).
- **Reduced Motion (`prefers-reduced-motion: reduce`):** Renders a clean static 3D geometric frame, disables 3D card tilt and continuous oscillation, and preserves instant opacity/color feedback so every interactive control remains crisp and legible.
