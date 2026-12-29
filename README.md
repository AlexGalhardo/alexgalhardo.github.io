# alexgalhardo.github.io

Single-viewport (`100dvh`, zero page scroll) interactive terminal portfolio for **Alex Galhardo**, built with **Astro 7.5**, **Tailwind CSS v4**, **TypeScript (strict)**, and **Bun**.

## Highlights

- **Single-Viewport Interactive Terminal:** Centered terminal window over a zero-dependency HiDPI 2D/3D ambient canvas with a live tmux-style bottom status bar (`[0:alex@galhardo]`, mode pill, `EN|pt`, theme, `SFX:OFF|ON`, `0/8` badges, uptime & clock).
- **Hybrid Clickable + Keyboard UX:** Click any command chip, project row, quick-bar button, or RPG choice on mouse/mobile, or drive everything via keyboard (`Tab` autocomplete, `↑`/`↓` history, `Ctrl+L` clear, `Ctrl+C` abort/exit mode).
- **All 10 Open Source Projects:** Grounded metadata, language bars, releases, highlights, and direct links via `ls [filter]`, `cat <repo>`, `stack`, and `open <repo>`.
- **Authentic Playable RPG (`play rpg`):** Faithful client-side port of [`CLI-Turn-Based-RPG-Game`](https://github.com/AlexGalhardo/CLI-Turn-Based-RPG-Game) v1.9.1 (`rpg-typescript` + `shared/` data, monsters, bosses every 10 rounds, ASCII art animations, merchant shop, 8 equipment slots, rarities/affixes, spell leveling at 20/50 casts, EN/PT-BR i18n, and `localStorage` autosave), lazy-loaded on demand.
- **Bilingual (`lang en|pt`):** Instant English / Portuguese toggle synced with the RPG engine.
- **Easter Eggs, Themes & Web Audio:** `neofetch`, `vim` (escape with `:q!`), `sudo rm -rf /`, `git log`, `cowsay`, `cat /etc/passwd`, Konami code, `3d orbit|cube|nodes|pause|reset`, `matrix on|off`, `crt on|off`, `glitch`, `theme phosphor|amber|ice|paper`, `sound on|off` (pure Web Audio synth, OFF by default), and 8 persistent `achievements`.

## Commands

```bash
bun install
bun run dev
bun test
bun run typecheck
bun run lint
bun run build
bun run scripts/smoke-test.ts
```
