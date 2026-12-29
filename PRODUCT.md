# PRODUCT.md — alexgalhardo.github.io

## Product Identity

- **Name:** `alex@galhardo` — Interactive Single-Viewport Terminal Portfolio
- **Domain:** `https://alexgalhardo.github.io` (GitHub Pages root user site)
- **Runtime:** 100% static single-viewport application (`100dvh`, `overflow: hidden`) built with Astro 7.5, Tailwind CSS v4, TypeScript (strict), and Bun 1.5

## Core Concept & UX Philosophy

1. **Zero-Page-Scroll Interactive Terminal (`100dvh`):**
   - No vertical page scrolling whatsoever. The entire experience lives inside a centered, prominent terminal window (~86% viewport on desktop, cleanly padded edge-to-edge on mobile) floating over an interactive 2D/3D ambient canvas, grounded by a live tmux-style bottom status bar.
   - Users explore Alex Galhardo's bio, stack telemetry, all 10 open-source repositories, easter eggs, visual/audio modes, and a full playable RPG directly through the terminal.
2. **Clickable + Keyboard Hybrid UX:**
   - Every command hint, project listing, quick-command bar chip, RPG menu choice, and tmux status bar toggle is clickable for effortless mouse/mobile navigation.
   - Keyboard power users get `Tab` autocomplete with live ghost text, `ArrowUp`/`ArrowDown` history, `Ctrl+L` clear, and `Ctrl+C` abort/mode exit.
3. **Bilingual Shell + RPG (`lang en|pt`):**
   - English by default, instant switch to Portuguese (`lang pt` or clicking `EN|pt` in the tmux bar) translating all shell output, project dossiers, achievements, and syncing directly with the RPG's native `en` / `pt-BR` engine.
4. **Authentic `CLI-Turn-Based-RPG-Game` Port (`play rpg`):**
   - Faithful client-side port of Alex Galhardo's `rpg-typescript` v1.9.1 engine + `shared/` data (JSON definitions, monsters, 10 bosses, 26 ASCII art animation sets, affixes, spells, potions, statuses, EN/PT-BR i18n) lazy-loaded on demand.
   - Warrior, Archer, and Mage vocations; Easy/Normal/Hard difficulties; endless monster tiers with a Boss every 10 rounds; spells leveling at 20 and 50 casts; merchant shop with rotating stock; 8 equipment slots with Common/Rare/Legendary/Mythic rarities; auto-battle; Hall of Fame & Bestiary; automatic `localStorage` save/resume (`rpg continue` / `rpg new` / `Ctrl+C`).
5. **Four Easter Egg Families + 8 Unlockable Achievements:**
   - UNIX classics (`sudo rm -rf /`, `neofetch`, trapped-in-`vim`, `cat /etc/passwd`, `git log`, `uname -a`, `cowsay`, `exit`, `history`, `pwd`, `echo`, `date`)
   - 2D/3D ambient visual modes (`3d orbit|cube|nodes|pause|reset`, `matrix on|off`, `crt on|off`, `glitch`, `theme phosphor|amber|ice|paper`)
   - Secrets & persistent badges (`achievements`, `coffee`, `secret`, `hire`, global Konami code `↑ ↑ ↓ ↓ ← → ← → B A`)
   - Pure Web Audio API retro synth (`sound on|off`, OFF by default, zero external audio assets)

## Grounded Portfolio Truth (10 Open Source Repositories)

1. **reforgeon** (`v0.7.0`, Rust) — Universal game recompilation platform turning legitimately owned console discs into native programs, starting with PlayStation 2 on Windows x64.
2. **stuarty** (`v0.68.0`, Go + Rust) — Local-first GPU-accelerated desktop studio (GPUI Kit + Go core + Rust media engine) for audiovisual and text publishing.
3. **vukem** (`v0.50.0`, Go) — Full-stack MVC web framework on `net/http` and the Go standard library with HTTP/3, Zod-style typed validation (`z`), and a SQL-first generic ORM.
4. **computer-science-fundamentals** (`v1.0.2`, 1,284 stars, 248 forks, TypeScript & Polyglot) — Trilingual (EN / PT-BR / ES) CS theory quiz across 32 areas paired with runnable mini-projects and benchmarks.
5. **doclip** (`v0.18.1`, Rust + Slint/GPUI) — Offline cross-platform clip manager to download, organize, edit, extract audio, and play short videos.
6. **toolsusy** (`v0.11.0`, Go) — Self-hosted single-binary toolbox (plus desktop app & Docker) with 56 offline file, PDF, image, video, OCR, vectorization, and developer tools.
7. **CLI-Turn-Based-RPG-Game** (`v1.9.1`, C / Polyglot) — Endless terminal RPG implemented 9 times with golden-file parity across C, C++, Rust, Go, Elixir, TypeScript, Python, Lua, and x86-64 Assembly — playable live right here via `play rpg`.
8. **vukem-kanban** (`v0.0.1`, Go + SQLite + htmx 4) — Offline, single-user, Linear-inspired personal kanban board built on Vukem with zero-CGO SQLite.
9. **add-agent-skills** (`v1.1.0`, TypeScript, npm + JSR) — Interactive checklist CLI (`bunx @galhardoalex/add-agent-skills`) installing official AI agent skills directly from GitHub.
10. **telegram-logger** (`v1.0.1`, TypeScript, npm + JSR) — Zero-dependency, never-throwing TypeScript logger using native `fetch` to send structured alerts to Telegram.
