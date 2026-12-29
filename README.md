# alexgalhardo.github.io

Personal engineering portfolio and interactive open-source index for **Alex Galhardo**, published as a 100% static single-page application at `https://alexgalhardo.github.io`.

## Stack

- **Astro 7.5** (`output: "static"`, `compressHTML: true`)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **TypeScript** (strict mode)
- **Bun 1.5** (`bun.lock`)
- **Self-hosted typography:** Bricolage Grotesque, DM Sans, and JetBrains Mono (Latin subsets via `@fontsource`)
- **Zero UI framework runtime:** Custom HiDPI 3D orbital wireframe `<canvas>`, 2D interactive signal oscilloscope `<canvas>`, 3D perspective card tilt, and interactive terminal shell in vanilla TypeScript

## Features

- **3D Orbital Repository Graph:** Zero-dependency 3D perspective-projected icosahedron + dual-octahedron core orbited by 10 interactive repository nodes (drag-to-orbit with inertia, click-to-inspect, filter sync, offscreen pause, and `prefers-reduced-motion` static projection).
- **Live Interactive 2D Terminal Shell:** Supports `help`, `whoami`, `ls [filter]`, `cat <repo>`, `open <repo> [--site]`, `stack`, `focus <section>`, `theme [dark|light]`, `3d [spin|pause|reset]`, and `clear`, with Tab completion, arrow-key history, and `/` or `Ctrl+K` shortcut.
- **10 Open Source Repositories:** Real GitHub metadata, release tags, language byte ratios, architecture highlights, and slide-over specification inspector for `reforgeon`, `stuarty`, `vukem`, `computer-science-fundamentals`, `doclip`, `toolsusy`, `CLI-Turn-Based-RPG-Game`, `vukem-kanban`, `add-agent-skills`, and `telegram-logger`.
- **Dual Theme System:** Phosphor Obsidian (dark) and Blueprint Paper (light), documented in [DESIGN.md](./DESIGN.md) and [PRODUCT.md](./PRODUCT.md) following [Impeccable](https://impeccable.style/) craft standards.

## Commands

```bash
bun install
bun run dev
bun run typecheck
bun run lint
bun run build
bun run scripts/smoke-test.ts
```

## Deployment

GitHub Actions workflow [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) builds `dist/` with Bun 1.5 and deploys automatically to GitHub Pages on pushes to `main`.
