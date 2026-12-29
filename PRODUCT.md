# PRODUCT.md — alexgalhardo.github.io

## Product Identity

- **Name:** Alex Galhardo — Open Source Engineering Portfolio
- **Domain:** `https://alexgalhardo.github.io` (GitHub Pages root user site)
- **Mode:** Persuade + Experience (personal showcase with an interactive engineering workbench)
- **Runtime:** 100% static single-page application built with Astro 7.5, Tailwind CSS v4, TypeScript (strict), and Bun 1.5

## Audience & Intent

- **Primary Visitors:** Software engineers, open-source maintainers, systems programmers, engineering leaders, and developers discovering Alex Galhardo through one of his repositories (Go, Rust, TypeScript, CLI tools, or Computer Science Fundamentals).
- **Primary Job:** Within seconds, prove technical depth and range across 10 real open-source projects — from PlayStation 2 static recompilation in Rust and GPU-accelerated desktop studios to full-stack Go MVC frameworks, 9-language polyglot terminal engines (including x86-64 Assembly), and zero-dependency TypeScript CLIs.
- **Secondary Job:** Let technically curious visitors explore projects directly via keyboard, filters, a live interactive terminal shell, and an interactive 3D spatial repository graph — without sacrificing instant page load, readability, or accessibility.

## Grounded Portfolio Truth (10 Open Source Repositories)

1. **reforgeon** (`v0.7.0`, Rust) — Universal game recompilation platform turning legitimately owned console discs into native programs, starting with PlayStation 2 on Windows x64.
2. **stuarty** (`v0.68.0`, Go + Rust) — Local-first native desktop studio (GPUI Kit + Go command core + Rust media engine) for creating, editing, managing, and publishing audiovisual and text content.
3. **vukem** (`v0.50.0`, Go) — Full-stack MVC web framework on `net/http` and the Go standard library with HTTP/3, Zod-style typed validation (`z`), and a SQL-first generic ORM.
4. **doclip** (`v0.18.1`, Rust + Slint/GPUI) — Free, private, offline cross-platform app (Windows, macOS, Linux, Android) to download, organize, edit, extract audio, and play short video clips.
5. **toolsusy** (`v0.11.0`, Go) — Self-hosted single-binary toolbox (plus native desktop and Docker) with 56 offline file, PDF, image, video, OCR, vectorization, and developer tools for humans and AI agents.
6. **computer-science-fundamentals** (`v1.0.2`, 1,284 stars, 248 forks, TypeScript & Polyglot) — Trilingual (EN / PT-BR / ES) CS theory quiz across 32 areas paired with runnable mini-projects, tests, and benchmarks.
7. **CLI-Turn-Based-RPG-Game** (`v1.9.1`, C / Polyglot) — Endless terminal RPG implemented 9 times with identical rules and golden-file parity tests across Python, TypeScript, Go, Rust, Elixir, C++, C, Lua, and x86-64 Assembly.
8. **vukem-kanban** (`v0.0.1`, Go + SQLite + htmx 4) — Offline, single-user, Linear-inspired personal kanban board built on Vukem with zero-CGO SQLite (`modernc.org/sqlite`), shipping as web binaries and an Electron sidecar.
9. **add-agent-skills** (`v1.1.0`, TypeScript, npm + JSR) — Interactive checklist CLI (`bunx @galhardoalex/add-agent-skills`) that detects AI coding agents and installs the latest official skills straight from GitHub.
10. **telegram-logger** (`v1.0.1`, TypeScript, npm + JSR) — Zero-dependency, never-throwing TypeScript logger using native `fetch` to send structured alerts and events to Telegram across Node 18+, Bun, Deno, Next.js, and Cloudflare Workers.

## Voice & Copy Principles

- Direct, grounded, engineering-first voice. No hype adjectives, no invented metrics, no fabricated commercial claims.
- Every project description, version tag, license, language ratio, and link matches the live GitHub repository.
- Interactive controls name their exact action (`Inspect spec`, `Open shell`, `Filter by Rust`, `Toggle theme`).

## Hard Constraints

- **Zero backend / 100% static:** Deploys cleanly to GitHub Pages root (`/`).
- **Ultra-fast:** Zero heavy UI framework runtime (no React/Vue/Three.js bundle overhead). Vanilla TypeScript islands + self-hosted fonts + compressed static HTML/CSS.
- **Accessible:** WCAG AA contrast (>= 4.5:1 body, >= 3:1 large text), full keyboard navigation, `prefers-reduced-motion` parity, content visible by default even with JavaScript disabled.
