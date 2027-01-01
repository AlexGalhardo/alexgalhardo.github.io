import { SHELL_COPY, type ShellLang } from "../data/i18n";
import {
  findProject,
  formatMegabytes,
  getAggregateLanguageStats,
  getLanguageSlices,
  PROFILE,
  PROJECTS,
  type Project,
} from "../data/projects";
import { ACHIEVEMENTS, AchievementStore, type AchievementId } from "./achievements";
import { mountAmbientCanvas, type AmbientCanvasController } from "./ambient-canvas";
import {
  autocompleteInput,
  buildCowsay,
  filterProjects,
  parseCommandLine,
  VALID_3D_MODES,
  VALID_THEMES,
  type Ambient3DMode,
  type ThemeName,
} from "./command-parser";
import { retroSynth } from "./sound";

type TerminalMode = "shell" | "rpg" | "vim";
type RpgModule = typeof import("../rpg/index");

const KONAMI_SEQ = [
  "ArrowUp",
  "ArrowUp",
  "ArrowDown",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "ArrowLeft",
  "ArrowRight",
  "b",
  "a",
];

const ASCII_BANNER = String.raw`    _    _     _____ __  __    ____    _    _     _   _    _    ____  ____   ___
   / \  | |   | ____|\ \/ /   / ___|  / \  | |   | | | |  / \  |  _ \|  _ \ / _ \
  / _ \ | |   |  _|   \  /   | |  _  / _ \ | |   | |_| | / _ \ | |_) | | | | | | |
 / ___ \| |___| |___  /  \   | |_| |/ ___ \| |___|  _  |/ ___ \|  _ <| |_| | |_| |
/_/   \_\_____|_____|/_/\_\   \____/_/   \_\_____|_| |_/_/   \_\_| \_\____/ \___/ `;

const NEOFETCH_LOGO = [
  "   ██████╗  ██████╗ ",
  "  ██╔══██╗██╔════╝ ",
  "  ███████║██║  ███╗",
  "  ██╔══██║██║   ██║",
  "  ██║  ██║╚██████╔╝",
  "  ╚═╝  ╚═╝ ╚═════╝ ",
];

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderLangBar(percent: number, width = 18): string {
  const filled = Math.max(1, Math.round((Math.min(100, percent) / 100) * width));
  return "█".repeat(filled) + "░".repeat(Math.max(0, width - filled));
}

function mapRpgColor(color: string | null): string {
  if (!color) return "";
  switch (color) {
    case "rare":
      return "color: var(--accent-cyan);";
    case "legendary":
      return "color: var(--accent-amber);";
    case "mythic":
      return "color: #d977f2;";
    case "gain":
    case "green":
    case "earth":
      return "color: var(--accent);";
    case "loss":
    case "red":
    case "fire":
      return "color: var(--danger);";
    case "warning":
    case "yellow":
    case "holy":
      return "color: var(--accent-amber);";
    case "cyan":
    case "ice":
      return "color: var(--accent-cyan);";
    case "magenta":
    case "energy":
      return "color: #e879f9;";
    case "dim":
    case "gray":
    case "death":
      return "color: var(--ink-muted);";
    default:
      return "";
  }
}

export function initTerminalPortfolio(): void {
  const root = document.querySelector<HTMLElement>("[data-terminal-root]");
  const canvas = document.querySelector<HTMLCanvasElement>("[data-ambient-canvas]");
  const outputEl = document.querySelector<HTMLElement>("[data-terminal-output]");
  const shellInputRow = document.querySelector<HTMLElement>("[data-shell-input-row]");
  const inputEl = document.querySelector<HTMLInputElement>("[data-terminal-input]");
  const ghostEl = document.querySelector<HTMLElement>("[data-terminal-ghost]");
  const rpgPaneEl = document.querySelector<HTMLElement>("[data-rpg-pane]");
  const vimPaneEl = document.querySelector<HTMLElement>("[data-vim-pane]");
  const quickBarEl = document.querySelector<HTMLElement>("[data-quick-bar]");

  // Status bar elements
  const modePillEl = document.querySelector<HTMLElement>("[data-status-mode]");
  const topModePillEl = document.querySelector<HTMLElement>("[data-top-mode]");
  const langToggleBtn = document.querySelector<HTMLButtonElement>("[data-toggle-lang]");
  const themeToggleBtn = document.querySelector<HTMLButtonElement>("[data-toggle-theme]");
  const soundToggleBtn = document.querySelector<HTMLButtonElement>("[data-toggle-sound]");
  const badgesBtn = document.querySelector<HTMLButtonElement>("[data-status-badges]");
  const clockEl = document.querySelector<HTMLElement>("[data-status-clock]");
  const uptimeEl = document.querySelector<HTMLElement>("[data-status-uptime]");

  if (!root || !canvas || !outputEl || !shellInputRow || !inputEl || !rpgPaneEl || !vimPaneEl) {
    return;
  }

  const ambient: AmbientCanvasController = mountAmbientCanvas(canvas);
  const achievements = new AchievementStore();
  const startedAt = Date.now();

  let lang: ShellLang = readSavedLang();
  let theme: ThemeName = readSavedTheme();
  let crtOn = false;
  let mode: TerminalMode = "shell";
  const commandHistory: string[] = [];
  let historyIndex = -1;
  let konamiPos = 0;

  // Vim state
  let vimCommandBuffer = "";
  let vimStatusMsg = "";

  // RPG state (lazy-loaded on demand)
  let rpgMod: RpgModule | null = null;
  let rpgController: InstanceType<RpgModule["Controller"]> | null = null;
  let rpgArt: InstanceType<RpgModule["ArtLibrary"]> | null = null;
  let rpgTick = 0;
  let rpgAnimTimer: number | null = null;
  let rpgAutoTimer: number | null = null;
  let rpgCue: string = "idle";

  function readSavedLang(): ShellLang {
    try {
      const saved = localStorage.getItem("ag-lang");
      if (saved === "pt" || saved === "en") return saved;
    } catch {
      // Ignore
    }
    return "en";
  }

  function readSavedTheme(): ThemeName {
    try {
      const saved = localStorage.getItem("ag-theme");
      if (saved && VALID_THEMES.includes(saved as ThemeName)) return saved as ThemeName;
    } catch {
      // Ignore
    }
    return "phosphor";
  }

  function copy() {
    return SHELL_COPY[lang];
  }

  function applyTheme(next: ThemeName): void {
    theme = next;
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("ag-theme", next);
    } catch {
      // Ignore
    }
    updateStatusBar();
  }

  function applyLang(next: ShellLang): void {
    lang = next;
    document.documentElement.lang = next === "pt" ? "pt-BR" : "en";
    try {
      localStorage.setItem("ag-lang", next);
    } catch {
      // Ignore
    }
    inputEl!.placeholder = copy().inputPlaceholder;
    if (rpgController) {
      rpgController.syncLocale(next === "pt" ? "pt-BR" : "en");
      if (mode === "rpg") renderRpg();
    }
    renderQuickBar();
    updateStatusBar();
  }

  function setMode(next: TerminalMode): void {
    mode = next;
    const isShell = next === "shell";
    const isRpg = next === "rpg";
    const isVim = next === "vim";

    outputEl!.hidden = !isShell;
    shellInputRow!.hidden = !isShell;
    rpgPaneEl!.hidden = !isRpg;
    vimPaneEl!.hidden = !isVim;
    if (quickBarEl) quickBarEl.hidden = !isShell;

    if (!isRpg) stopRpgTimers();
    updateStatusBar();

    if (isShell) {
      inputEl!.focus();
      scrollOutputBottom();
    }
  }

  function updateStatusBar(): void {
    const c = copy();
    const modeLabel = c.statusMode[mode];
    if (modePillEl) {
      modePillEl.textContent = modeLabel;
      modePillEl.dataset.mode = mode;
    }
    if (topModePillEl) {
      topModePillEl.textContent = modeLabel;
      topModePillEl.dataset.mode = mode;
    }
    if (langToggleBtn) {
      langToggleBtn.textContent = lang === "en" ? "EN|pt" : "en|PT";
      langToggleBtn.setAttribute("aria-label", lang === "en" ? "Switch language to Portuguese" : "Mudar idioma para Inglês");
    }
    if (themeToggleBtn) {
      themeToggleBtn.textContent = theme;
    }
    if (soundToggleBtn) {
      soundToggleBtn.textContent = retroSynth.isEnabled() ? "SFX:ON" : "SFX:OFF";
      soundToggleBtn.dataset.active = String(retroSynth.isEnabled());
    }
    if (badgesBtn) {
      badgesBtn.textContent = `${achievements.count()}/${achievements.total()}`;
    }
  }

  function renderQuickBar(): void {
    if (!quickBarEl) return;
    const chips = copy().quickCommands
      .map(
        (item) =>
          `<button type="button" class="quick-chip" data-cmd="${escapeHtml(item.cmd)}">${escapeHtml(item.label)}</button>`,
      )
      .join("");
    quickBarEl.innerHTML = chips;
  }

  function scrollOutputBottom(): void {
    requestAnimationFrame(() => {
      outputEl!.scrollTop = outputEl!.scrollHeight;
    });
  }

  function appendBlock(html: string, className = "term-block"): void {
    const div = document.createElement("div");
    div.className = className;
    div.innerHTML = html;
    outputEl!.appendChild(div);
    // Keep DOM bounded so long sessions remain fast
    while (outputEl!.children.length > 90) {
      outputEl!.removeChild(outputEl!.firstElementChild!);
    }
    scrollOutputBottom();
  }

  function appendPromptEcho(cmdText: string): void {
    appendBlock(
      `<div class="term-echo"><span class="prompt-user">${PROFILE.prompt}</span><span class="prompt-sep">:</span><span class="prompt-path">~</span><span class="prompt-sigil">$</span> <span class="echo-cmd">${escapeHtml(cmdText)}</span></div>`,
      "term-block term-block-echo",
    );
  }

  function triggerAchievement(id: AchievementId): void {
    if (!achievements.unlock(id)) return;
    retroSynth.playAchievement();
    updateStatusBar();
    const label = achievements.getLabel(id, lang);
    const banner = copy().achievementsUnlockedBanner(label);
    if (mode === "shell") {
      appendBlock(
        `<div class="achievement-toast"><span class="toast-tag">[BADGE ${achievements.count()}/${achievements.total()}]</span> <span>${escapeHtml(banner)}</span> <button type="button" class="cmd-link" data-cmd="achievements">achievements</button></div>`,
      );
    }
  }

  function renderBootBanner(): void {
    const c = copy();
    const featuredChips = [
      { cmd: "whoami", label: "whoami" },
      { cmd: "ls", label: "ls (10 repos)" },
      { cmd: "cat reforgeon", label: "cat reforgeon" },
      { cmd: "play rpg", label: "play rpg" },
      { cmd: "neofetch", label: "neofetch" },
      { cmd: "help", label: "help" },
      { cmd: lang === "en" ? "lang pt" : "lang en", label: lang === "en" ? "lang pt" : "lang en" },
    ]
      .map(
        (item) =>
          `<button type="button" class="boot-chip${item.cmd === "play rpg" ? " boot-chip-accent" : ""}" data-cmd="${escapeHtml(item.cmd)}">${escapeHtml(item.label)}</button>`,
      )
      .join("");

    appendBlock(
      `<pre class="ascii-banner" aria-label="Alex Galhardo">${escapeHtml(ASCII_BANNER)}</pre>
      <p class="boot-lead">${escapeHtml(c.bootLead)}</p>
      <p class="boot-hint">${escapeHtml(c.bootHint)}</p>
      <div class="boot-chips">${featuredChips}</div>
      <p class="boot-subhint">${escapeHtml(c.bootSubhint)}</p>`,
      "term-block boot-block",
    );
  }

  function renderHelp(): void {
    const c = copy();
    const row = (cmd: string, desc: string, clickCmd = cmd) =>
      `<div class="help-row"><button type="button" class="cmd-link help-cmd" data-cmd="${escapeHtml(clickCmd)}">${escapeHtml(cmd)}</button><span class="help-desc">${escapeHtml(desc)}</span></div>`;

    const isPt = lang === "pt";
    appendBlock(`
      <div class="section-heading">${escapeHtml(c.helpTitle)}</div>
      <div class="help-grid">
        <div class="help-group">
          <div class="help-group-title">${escapeHtml(c.helpSections.explore)}</div>
          ${row("whoami", isPt ? "Bio, foco de engenharia & estatísticas GitHub" : "Bio, engineering ethos & GitHub stats")}
          ${row("ls [filter]", isPt ? "Listar os 10 repos (ex: ls rust, ls go, ls ts, ls desktop)" : "List all 10 repos (e.g. ls rust, ls go, ls ts, ls desktop)", "ls")}
          ${row("cat <repo>", isPt ? "Dossiê técnico completo de um projeto" : "Full technical dossier for a repository", "cat reforgeon")}
          ${row("stack", isPt ? "Telemetria de linguagens nos 10 repositórios" : "Aggregate language telemetry across 10 repos")}
          ${row("open <repo>", isPt ? "Abrir repositório no GitHub ou site oficial" : "Open repo GitHub page or live site", "open github")}
          ${row("contact / hire", isPt ? "Links oficiais & disponibilidade" : "Official links & collaboration availability", "contact")}
        </div>
        <div class="help-group">
          <div class="help-group-title">${escapeHtml(c.helpSections.play)}</div>
          ${row("play rpg", isPt ? "Iniciar o RPG autêntico (Warrior/Archer/Mage, bosses, loja)" : "Launch authentic RPG (Warrior/Archer/Mage, bosses, shop)")}
          ${row("rpg continue", isPt ? "Continuar run salva no localStorage" : "Resume saved run from localStorage")}
          ${row("rpg new", isPt ? "Começar nova aventura do zero" : "Start a fresh RPG run")}
        </div>
        <div class="help-group">
          <div class="help-group-title">${escapeHtml(c.helpSections.visuals)}</div>
          ${row("lang en|pt", isPt ? "Alternar idioma (sincroniza com o RPG)" : "Toggle English / Português (syncs RPG)", lang === "en" ? "lang pt" : "lang en")}
          ${row("theme <name>", "phosphor | amber | ice | paper", "theme")}
          ${row("3d <mode>", "orbit | cube | nodes | pause | reset", "3d")}
          ${row("matrix on|off", isPt ? "Chuva Matrix fosforosa no fundo" : "Phosphor matrix rain ambient layer", "matrix")}
          ${row("crt on|off", isPt ? "Scanlines CRT sutis no terminal" : "Subtle CRT scanline bloom overlay", "crt")}
          ${row("sound on|off", isPt ? "Efeitos sonoros retrô Web Audio (OFF padrão)" : "Retro Web Audio synth SFX (OFF by default)", "sound")}
          ${row("glitch", isPt ? "Pulso cromático rápido de 1.2s" : "Short 1.2s chromatic scanline pulse")}
        </div>
        <div class="help-group">
          <div class="help-group-title">${escapeHtml(c.helpSections.secrets)}</div>
          ${row("neofetch", isPt ? "Logo ASCII + especificações ao vivo" : "ASCII emblem + live browser/portfolio specs")}
          ${row("achievements", isPt ? "Progresso das 8 conquistas ocultas" : "Track all 8 unlockable terminal badges")}
          ${row("vim", isPt ? "Tente escapar do editor..." : "Try to escape the editor...")}
          ${row("git log", isPt ? "Últimas releases reais dos projetos" : "Recent real releases across repositories")}
          ${row("cowsay <msg>", isPt ? "Vaca ASCII com sua mensagem" : "ASCII cow with your message", "cowsay Ship local-first software.")}
          ${row("sudo rm -rf /", isPt ? "Não execute isto (ou execute...)" : "Definitely do not run this...")}
          ${row("coffee / secret", isPt ? "Pausa para café & dicas secretas" : "Coffee break & hidden hints", "coffee")}
          ${row("clear / history", isPt ? "Limpar tela ou ver histórico" : "Clear viewport or show command history", "history")}
        </div>
      </div>
      <p class="term-muted">${escapeHtml(c.helpFooter)}</p>
    `);
  }

  function renderWhoami(): void {
    const c = copy();
    const bio = lang === "pt" ? PROFILE.bioPt : PROFILE.bio;
    const ethos = c.whoamiEthos.map((line) => `<li>${escapeHtml(line)}</li>`).join("");
    appendBlock(`
      <div class="section-heading">${escapeHtml(c.whoamiTitle)}</div>
      <p class="term-prose">${escapeHtml(bio)}</p>
      <ul class="term-list">${ethos}</ul>
      <div class="action-row">
        <a class="term-ext-link" href="${PROFILE.githubUrl}" target="_blank" rel="noopener noreferrer">GitHub (@${PROFILE.handle}) ↗</a>
        <a class="term-ext-link" href="${PROFILE.jsrUrl}" target="_blank" rel="noopener noreferrer">JSR (@galhardoalex) ↗</a>
        <button type="button" class="cmd-chip" data-cmd="ls">ls (10 repos)</button>
        <button type="button" class="cmd-chip" data-cmd="stack">stack</button>
        <button type="button" class="cmd-chip cmd-chip-accent" data-cmd="play rpg">play rpg</button>
      </div>
    `);
  }

  function renderStack(): void {
    const c = copy();
    const slices = getAggregateLanguageStats();
    const rows = slices
      .map(
        (s) =>
          `<div class="lang-row tabular"><span class="lang-name">${escapeHtml(s.name.padEnd(11, " "))}</span><span class="lang-bar" style="color:${s.color}">${renderLangBar(s.percent, 22)}</span><span class="lang-pct">${s.percent.toFixed(1).padStart(5, " ")}%</span><span class="lang-bytes">${escapeHtml(formatMegabytes(s.bytes))}</span></div>`,
      )
      .join("");
    appendBlock(`
      <div class="section-heading">${escapeHtml(c.stackTitle)}</div>
      <div class="lang-table">${rows}</div>
      <p class="term-muted">${escapeHtml(c.stackFooter)}</p>
    `);
  }

  function renderContact(isHire: boolean): void {
    const c = copy();
    const extra = isHire ? c.hireLines.map((l) => `<p class="term-prose">${escapeHtml(l)}</p>`).join("") : "";
    appendBlock(`
      <div class="section-heading">${escapeHtml(c.contactTitle)}</div>
      ${extra}
      <div class="kv-grid">
        <span class="kv-key">GITHUB</span><a class="term-ext-link" href="${PROFILE.githubUrl}" target="_blank" rel="noopener noreferrer">${PROFILE.githubUrl} ↗</a>
        <span class="kv-key">JSR</span><a class="term-ext-link" href="${PROFILE.jsrUrl}" target="_blank" rel="noopener noreferrer">${PROFILE.jsrUrl} ↗</a>
        <span class="kv-key">SITE</span><span class="kv-val">https://${PROFILE.domain}</span>
        <span class="kv-key">STATS</span><span class="kv-val tabular">${PROFILE.publicRepos} public repos · ${PROFILE.followers} followers · 1,284+ stars on csf</span>
      </div>
    `);
  }

  function renderProjectsList(filter: string): void {
    const c = copy();
    const items = filterProjects(filter);
    if (items.length === 0) {
      appendBlock(`<p class="term-warn">${escapeHtml(c.lsEmpty(filter))}</p>`);
      return;
    }

    const heading = filter ? c.lsFiltered(filter, items.length) : c.lsTitle;
    const rows = items
      .map((p) => {
        const tagline = lang === "pt" ? p.pt.tagline : p.tagline;
        const badge = p.playableRpg
          ? ` <button type="button" class="inline-rpg-badge" data-cmd="play rpg">[PLAY RPG]</button>`
          : "";
        const starStr = p.stars > 0 ? `★${p.stars}` : "—";
        return `<div class="ls-row">
          <button type="button" class="ls-name cmd-link" data-cmd="cat ${escapeHtml(p.id)}">${escapeHtml(p.name)}</button>
          <span class="ls-release tabular">${escapeHtml(p.release)}</span>
          <span class="ls-lang">${escapeHtml(p.primaryLanguage)}</span>
          <span class="ls-stars tabular">${escapeHtml(starStr)}</span>
          <span class="ls-desc">${escapeHtml(tagline)}${badge}</span>
        </div>`;
      })
      .join("");

    const filterPills = ["all", "rust", "go", "ts", "c", "desktop", "tools"]
      .map(
        (f) =>
          `<button type="button" class="cmd-chip${(filter || "all").toLowerCase() === f ? " cmd-chip-accent" : ""}" data-cmd="${f === "all" ? "ls" : `ls ${f}`}">${f}</button>`,
      )
      .join("");

    appendBlock(`
      <div class="section-heading">${escapeHtml(heading)}</div>
      <div class="filter-row">${filterPills}</div>
      <div class="ls-table">${rows}</div>
      <p class="term-muted">${escapeHtml(c.lsClickHint)}</p>
    `);
  }

  function renderProjectDossier(project: Project): void {
    const c = copy();
    const loc = lang === "pt" ? project.pt : null;
    const tagline = loc ? loc.tagline : project.tagline;
    const summary = loc ? loc.summary : project.summary;
    const highlights = loc ? loc.highlights : project.highlights;
    const catLabel = loc ? loc.categoryLabel : project.categoryLabel;

    const slices = getLanguageSlices(project.languages, 5);
    const langBarHtml = slices
      .map(
        (s) =>
          `<span class="dossier-lang-seg" style="color:${s.color}">${escapeHtml(s.name)} ${s.percent.toFixed(0)}%</span>`,
      )
      .join(" · ");
    const visualBar = slices
      .map((s) => `<span style="color:${s.color}">${"█".repeat(Math.max(1, Math.round((s.percent / 100) * 28)))}</span>`)
      .join("");

    const highlightsHtml = highlights.map((h) => `<li>${escapeHtml(h)}</li>`).join("");
    const stackHtml = project.stack.map((s) => `<span class="stack-pill">${escapeHtml(s)}</span>`).join("");

    const quickCmdHtml = project.quickCommand
      ? `<div class="dossier-subhead">${escapeHtml(c.catQuickCmd)}</div>
         <div class="quick-cmd-box">
           <code>${escapeHtml(project.quickCommand)}</code>
           ${
             project.playableRpg
               ? `<button type="button" class="cmd-chip cmd-chip-accent" data-cmd="play rpg">${escapeHtml(c.playRpgCta)}</button>`
               : `<button type="button" class="cmd-chip" data-copy="${escapeHtml(project.quickCommand)}">copy</button>`
           }
         </div>`
      : "";

    const siteBtn = project.homepageUrl
      ? `<a class="term-ext-link" href="${escapeHtml(project.homepageUrl)}" target="_blank" rel="noopener noreferrer">[${escapeHtml(c.openSite)}: ${escapeHtml(project.homepageLabel ?? "web")}] ↗</a>`
      : "";

    const rpgBtn = project.playableRpg
      ? `<button type="button" class="cmd-chip cmd-chip-accent" data-cmd="play rpg">[▶ ${escapeHtml(c.playRpgCta)}]</button>`
      : "";

    appendBlock(`
      <div class="dossier-card">
        <div class="dossier-header">
          <span class="dossier-title">${escapeHtml(project.repo)}</span>
          <span class="dossier-meta tabular">${escapeHtml(project.release)} · ${escapeHtml(project.license)} · ${escapeHtml(catLabel)}</span>
        </div>
        <p class="dossier-tagline">${escapeHtml(tagline)}</p>
        <p class="term-prose">${escapeHtml(summary)}</p>
        <div class="dossier-stats tabular">
          <span>LANG: ${escapeHtml(project.primaryLanguage)}</span>
          <span>STARS: ${project.stars}</span>
          <span>FORKS: ${project.forks}</span>
          <span>UPDATED: ${escapeHtml(project.pushedAt)}</span>
        </div>
        <div class="dossier-subhead">${escapeHtml(c.catHighlights)}</div>
        <ul class="term-list">${highlightsHtml}</ul>
        <div class="dossier-subhead">${escapeHtml(c.catLanguages)}</div>
        <div class="dossier-lang-bar" aria-hidden="true">${visualBar}</div>
        <div class="dossier-lang-legend tabular">${langBarHtml}</div>
        <div class="dossier-subhead">${escapeHtml(c.catStack)}</div>
        <div class="stack-row">${stackHtml}</div>
        ${quickCmdHtml}
        <div class="action-row">
          <a class="term-ext-link" href="${escapeHtml(project.githubUrl)}" target="_blank" rel="noopener noreferrer">[${escapeHtml(c.openGithub)}] ↗</a>
          ${siteBtn}
          ${rpgBtn}
          <button type="button" class="cmd-chip" data-cmd="ls">← ls</button>
        </div>
      </div>
    `);
  }

  function renderNeofetch(): void {
    const uptimeSec = Math.floor((Date.now() - startedAt) / 1000);
    const upStr = `${Math.floor(uptimeSec / 60)}m ${uptimeSec % 60}s`;
    const ua = navigator.userAgent;
    const browser = ua.includes("Firefox")
      ? "Firefox"
      : ua.includes("Edg/")
        ? "Edge"
        : ua.includes("Chrome")
          ? "Chrome"
          : ua.includes("Safari")
            ? "Safari"
            : "WebEngine";
    const specs = [
      ["Host", PROFILE.domain],
      ["OS", "AlexOS 6.12 (Astro 7.5 + Tailwind 4)"],
      ["Shell", `phosphor-sh (${lang.toUpperCase()})`],
      ["Resolution", `${window.innerWidth}x${window.innerHeight} @ ${window.devicePixelRatio.toFixed(1)}x`],
      ["Engine", `${browser} · Canvas 2D/3D (${ambient.get3DMode()})`],
      ["Theme", `${theme}${crtOn ? " + CRT" : ""}${ambient.isMatrixEnabled() ? " + Matrix" : ""}`],
      ["Portfolio", "11 repos · 56 toolsusy tools · 32 CS tracks · 9 RPG langs · 3D skate game"],
      ["Badges", `${achievements.count()}/${achievements.total()} unlocked`],
      ["Uptime", upStr],
    ];
    const specRows = specs
      .map(
        ([k, v]) =>
          `<div><span class="nf-key">${escapeHtml(k)}</span><span class="nf-sep">: </span><span class="nf-val">${escapeHtml(v)}</span></div>`,
      )
      .join("");
    const swatches = [
      "var(--accent)",
      "var(--accent-cyan)",
      "var(--accent-amber)",
      "var(--danger)",
      "var(--ink-primary)",
      "var(--ink-muted)",
    ]
      .map((bg) => `<span class="nf-swatch" style="background:${bg}"></span>`)
      .join("");

    appendBlock(`
      <div class="neofetch">
        <pre class="nf-logo">${escapeHtml(NEOFETCH_LOGO.join("\n"))}</pre>
        <div class="nf-info">
          <div class="nf-header">${PROFILE.prompt}</div>
          <div class="nf-rule">------------------------</div>
          ${specRows}
          <div class="nf-swatches">${swatches}</div>
        </div>
      </div>
    `);
  }

  function renderAchievements(): void {
    const c = copy();
    const count = achievements.count();
    const total = achievements.total();
    const rows = ACHIEVEMENTS.map((a) => {
      const done = achievements.has(a.id);
      const info = a[lang];
      return `<div class="ach-row${done ? " ach-done" : ""}">
        <span class="ach-mark">${done ? "[★]" : "[ ]"}</span>
        <span class="ach-name">${escapeHtml(info.name)}</span>
        <span class="ach-hint">${escapeHtml(info.hint)}</span>
      </div>`;
    }).join("");
    const doneNote = count === total ? `<p class="term-accent">${escapeHtml(c.achievementsAllDone)}</p>` : "";
    appendBlock(`
      <div class="section-heading">${escapeHtml(c.achievementsTitle)} (${count}/${total})</div>
      <div class="ach-bar tabular">${renderLangBar((count / total) * 100, 24)} ${Math.round((count / total) * 100)}%</div>
      <div class="ach-list">${rows}</div>
      ${doneNote}
    `);
  }

  function renderGitLog(): void {
    const sorted = [...PROJECTS].sort((a, b) => (a.pushedAt < b.pushedAt ? 1 : -1));
    const lines = sorted
      .map((p, i) => {
        const hash = (0x8a4f1b2 + i * 0x13579).toString(16).slice(0, 7);
        const tagline = lang === "pt" ? p.pt.tagline : p.tagline;
        return `<div class="git-line tabular"><span class="git-graph">*</span> <span class="git-hash">${hash}</span> <span class="git-tag">(${escapeHtml(p.release)})</span> <button type="button" class="cmd-link" data-cmd="cat ${escapeHtml(p.id)}">${escapeHtml(p.name)}</button>: <span class="git-msg">${escapeHtml(tagline)}</span></div>`;
      })
      .join("");
    appendBlock(`<div class="git-log">${lines}</div>`);
  }

  function triggerGlitchPulse(): void {
    retroSynth.playGlitch();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      root!.dataset.glitch = "on";
      window.setTimeout(() => {
        delete root!.dataset.glitch;
      }, 1200);
    }
    appendBlock(`<p class="term-accent">${escapeHtml(copy().glitchDone)}</p>`);
  }

  function runSudoRmRf(): void {
    retroSynth.playError();
    const prevMatrix = ambient.isMatrixEnabled();
    ambient.setMatrix(true);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      root!.dataset.glitch = "on";
      window.setTimeout(() => {
        delete root!.dataset.glitch;
      }, 1200);
    }
    appendBlock(`
      <div class="panic-box">
        <div class="panic-title">${escapeHtml(copy().sudoPanicTitle)}</div>
        <pre class="panic-trace">rm: unlinking /usr/bin/rust ... [BLOCKED]
rm: unlinking /var/lib/vukem ... [BLOCKED]
rm: unlinking /home/alex/rpg-engine ... [PROTECTED]
[  0.404137] kernel: restoring read-only static snapshot... OK</pre>
        <p class="term-accent">${escapeHtml(copy().sudoRecovered)}</p>
      </div>
    `);
    window.setTimeout(() => {
      if (!prevMatrix) ambient.setMatrix(false);
    }, 2400);
    triggerAchievement("sudo_survivor");
  }

  // ── Vim Trap Mode ──────────────────────────────────────────────────────────

  function enterVim(): void {
    vimCommandBuffer = "";
    vimStatusMsg = copy().vimHint;
    setMode("vim");
    renderVim();
  }

  function renderVim(): void {
    const c = copy();
    const tildes = Array.from({ length: 12 }, () => "~").join("\n");
    vimPaneEl!.innerHTML = `
      <div class="vim-screen">
        <div class="vim-buffer">
          <div class="vim-welcome">
            <div class="vim-title">${escapeHtml(c.vimHeader)}</div>
            <div class="vim-sub">alex@galhardo — ~/portfolio/README.md [RO]</div>
            <div class="vim-hint">${escapeHtml(vimStatusMsg)}</div>
          </div>
          <pre class="vim-tildes">${tildes}</pre>
        </div>
        <div class="vim-bar">
          <span class="vim-mode-tag">-- NORMAL --</span>
          <span class="vim-cmdline">${escapeHtml(vimCommandBuffer || ":")}<span class="terminal-caret"></span></span>
          <button type="button" class="cmd-chip cmd-chip-accent" data-vim-escape="true">${escapeHtml(c.vimEscapeBtn)}</button>
        </div>
      </div>
    `;
  }

  function escapeVim(): void {
    setMode("shell");
    appendBlock(`<p class="term-accent">${escapeHtml(copy().vimEscaped)}</p>`);
    triggerAchievement("vim_escapee");
  }

  function handleVimKey(e: KeyboardEvent): void {
    if (e.ctrlKey && e.key.toLowerCase() === "c") {
      e.preventDefault();
      escapeVim();
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      vimCommandBuffer = "";
      vimStatusMsg = copy().vimHint;
      renderVim();
      return;
    }
    if (e.key === "Backspace") {
      e.preventDefault();
      vimCommandBuffer = vimCommandBuffer.slice(0, -1);
      renderVim();
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const cmd = vimCommandBuffer.trim();
      if (cmd === ":q!" || cmd === ":q" || cmd === ":wq" || cmd === ":x" || cmd === ":qa!" || cmd === "q!") {
        escapeVim();
        return;
      }
      vimStatusMsg = `E492: Not an editor command: ${cmd || "(empty)"} — ${copy().vimHint}`;
      vimCommandBuffer = "";
      retroSynth.playError();
      renderVim();
      return;
    }
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      retroSynth.playKey();
      vimCommandBuffer += e.key;
      if (vimCommandBuffer.endsWith("ZZ") || vimCommandBuffer.endsWith("ZQ")) {
        escapeVim();
        return;
      }
      if (vimCommandBuffer.length > 24) vimCommandBuffer = vimCommandBuffer.slice(-24);
      renderVim();
    }
  }

  // ── Authentic RPG Mode (CLI-Turn-Based-RPG-Game v1.9.1) ────────────────────

  function stopRpgTimers(): void {
    if (rpgAnimTimer !== null) {
      window.clearInterval(rpgAnimTimer);
      rpgAnimTimer = null;
    }
    if (rpgAutoTimer !== null) {
      window.clearTimeout(rpgAutoTimer);
      rpgAutoTimer = null;
    }
  }

  function startRpgAnimLoop(): void {
    stopRpgTimers();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    rpgAnimTimer = window.setInterval(() => {
      if (mode !== "rpg" || document.hidden) return;
      rpgTick += 1;
      if (rpgCue !== "idle") rpgCue = "idle";
      if (rpgController?.monsterView() !== null) {
        updateRpgMonsterArt();
      }
    }, 520);
  }

  function updateRpgMonsterArt(): void {
    if (!rpgController || !rpgArt || !rpgMod) return;
    const artEl = rpgPaneEl!.querySelector<HTMLElement>("[data-rpg-art]");
    const monster = rpgController.monsterView();
    if (!artEl || !monster) return;
    const creature = rpgController.services.data.creature(monster.creatureId);
    const anims = rpgArt.forCreature(creature);
    const frame = rpgMod.frameFor(anims, rpgCue, rpgTick);
    artEl.textContent = frame.join("\n");
  }

  async function launchRpg(subCmd = ""): Promise<void> {
    if (!rpgMod) {
      appendBlock(`<p class="term-muted">${escapeHtml(copy().rpgLoading)}</p>`);
      rpgMod = await import("../rpg/index");
    }
    const targetLocale = lang === "pt" ? "pt-BR" : "en";
    if (!rpgController || !rpgArt) {
      const created = rpgMod.createRpgController({ localeOverride: targetLocale });
      rpgController = created.controller;
      rpgArt = created.art;
    } else {
      rpgController.exitRequested = false;
      rpgController.syncLocale(targetLocale);
    }

    if (subCmd === "new") {
      rpgController.startNewRunFlow();
    } else if (subCmd === "continue") {
      if (!rpgController.resumeSavedRun()) {
        rpgController.startNewRunFlow();
        rpgController.message = copy().rpgNoSave;
      }
    } else if (rpgController.view === "language") {
      rpgController.view = "title";
    }

    triggerAchievement("rpg_started");
    setMode("rpg");
    startRpgAnimLoop();
    renderRpg();
  }

  function exitRpgToShell(): void {
    stopRpgTimers();
    if (rpgController) {
      rpgController.saveAndExitToShell();
    }
    setMode("shell");
    appendBlock(`<p class="term-accent">${escapeHtml(copy().rpgExited)}</p>`);
  }

  function scheduleAutoBattleIfNeeded(): void {
    if (rpgAutoTimer !== null) {
      window.clearTimeout(rpgAutoTimer);
      rpgAutoTimer = null;
    }
    if (!rpgController || !rpgController.autoBattleActive || mode !== "rpg") return;
    rpgAutoTimer = window.setTimeout(() => {
      if (!rpgController || mode !== "rpg") return;
      rpgController.autoBattleStep();
      processRpgEffects();
      renderRpg();
      scheduleAutoBattleIfNeeded();
    }, rpgController.autoBattleIntervalMs());
  }

  function processRpgEffects(): void {
    if (!rpgController) return;
    const events = rpgController.lastEventTypes;
    if (events.length > 0) {
      retroSynth.playRpgEvents(events);
      if (events.includes("monster_defeated") || events.includes("boss_defeated") || events.includes("victory")) {
        triggerAchievement("rpg_victor");
      }
      rpgController.lastEventTypes = [];
    }
    if (rpgController.animationCues.length > 0) {
      rpgCue = rpgController.animationCues[rpgController.animationCues.length - 1] ?? "idle";
      rpgController.animationCues = [];
    }
    // Sync shell language if changed inside RPG Settings
    const nextShellLang: ShellLang = rpgController.locale === "pt-BR" ? "pt" : "en";
    if (nextShellLang !== lang) {
      lang = nextShellLang;
      document.documentElement.lang = nextShellLang === "pt" ? "pt-BR" : "en";
      try {
        localStorage.setItem("ag-lang", nextShellLang);
      } catch {
        // Ignore
      }
      renderQuickBar();
      updateStatusBar();
    }
  }

  function sendRpgKey(key: string): void {
    if (!rpgController || mode !== "rpg") return;
    rpgController.press(key);
    processRpgEffects();
    if (rpgController.exitRequested) {
      exitRpgToShell();
      return;
    }
    renderRpg();
    scheduleAutoBattleIfNeeded();
  }

  function renderRpg(): void {
    if (!rpgController || !rpgArt || !rpgMod) return;
    const ctrl = rpgController;
    const c = copy();
    const player = ctrl.playerView();
    const monster = ctrl.monsterView();
    const options = ctrl.options();
    const bodyLines = ctrl.bodyLines();
    const bodyColors = ctrl.bodyColors();
    const prompt = ctrl.inputPrompt();

    const playerHudHtml = player
      ? `<div class="rpg-hud-player tabular">
           <div class="rpg-hud-row">
             <span class="rpg-player-name">${escapeHtml(player.summary)}</span>
             <span class="rpg-gold">${escapeHtml(player.gold)}</span>
           </div>
           <div class="rpg-bars">
             <span class="rpg-bar-hp" style="${mapRpgColor(rpgMod.hpColor(player.hp, player.maxHp))}">HP ${rpgMod.bar(player.hp, player.maxHp, 16)} ${player.hp}/${player.maxHp}</span>
             <span class="rpg-bar-mp">MP ${rpgMod.bar(player.mp, player.maxMp, 14)} ${player.mp}/${player.maxMp}</span>
             <span class="rpg-xp">${escapeHtml(player.xp)}</span>
           </div>
           ${player.statuses ? `<div class="rpg-statuses">${escapeHtml(player.statuses)}</div>` : ""}
         </div>`
      : "";

    let monsterHtml = "";
    if (monster) {
      const creature = ctrl.services.data.creature(monster.creatureId);
      const frame = rpgMod.frameFor(rpgArt.forCreature(creature), rpgCue, rpgTick);
      const badge = monster.isBoss
        ? `<span class="rpg-boss-tag">[BOSS]</span>`
        : monster.enemyClass === "elite"
          ? `<span class="rpg-elite-tag">[ELITE]</span>`
          : "";
      const elemStyle = mapRpgColor(rpgMod.ELEMENT_COLORS[monster.element] ?? null);
      monsterHtml = `
        <div class="rpg-monster-box">
          <pre class="rpg-art" data-rpg-art style="${elemStyle}">${escapeHtml(frame.join("\n"))}</pre>
          <div class="rpg-monster-info tabular">
            <div class="rpg-monster-name">${badge} ${escapeHtml(monster.name)}</div>
            <div class="rpg-monster-hp" style="${mapRpgColor(rpgMod.hpColor(monster.hp, monster.maxHp))}">HP ${rpgMod.bar(monster.hp, monster.maxHp, 20)} ${monster.hp}/${monster.maxHp}</div>
            <div class="rpg-monster-details">${escapeHtml(monster.details)}</div>
          </div>
        </div>
      `;
    }

    const bodyHtml =
      bodyLines.length > 0
        ? `<div class="rpg-body-lines">${bodyLines
            .map((line, idx) => `<div style="${mapRpgColor(bodyColors[idx] ?? null)}">${escapeHtml(line) || "&nbsp;"}</div>`)
            .join("")}</div>`
        : "";

    const logLines = ctrl.log.slice(-8);
    const logHtml =
      logLines.length > 0
        ? `<div class="rpg-log">${logLines.map((line) => `<div class="rpg-log-line">${escapeHtml(line)}</div>`).join("")}</div>`
        : "";

    const msgHtml = ctrl.message ? `<div class="rpg-message">${escapeHtml(ctrl.message)}</div>` : "";

    let controlsHtml = "";
    if (prompt !== null) {
      const isQty = ctrl.view === "quantity";
      controlsHtml = `
        <form class="rpg-text-form" data-rpg-text-form>
          <label class="rpg-text-label" for="rpg-text-input">&gt;</label>
          <input id="rpg-text-input" data-rpg-text-input class="rpg-text-input" type="${isQty ? "number" : "text"}" value="${escapeHtml(ctrl.inputBuffer)}" maxlength="${isQty ? 2 : 16}" autocomplete="off" spellcheck="false" placeholder="${isQty ? "1-99" : "Hero name..."}" />
          <button type="submit" class="rpg-choice-btn rpg-choice-primary">Enter ↵</button>
          <button type="button" class="rpg-choice-btn" data-rpg-key="escape">Esc</button>
        </form>
      `;
    } else if (ctrl.autoBattleActive) {
      controlsHtml = `<div class="rpg-auto-bar"><span>Auto-battle running (${ctrl.settings.battleSpeed}x)...</span></div>`;
    } else {
      const isPaged = rpgMod.Controller && (ctrl.view === "hall_of_fame" || ctrl.view === "bestiary" || ctrl.view === "achievements" || ctrl.view === "character");
      const pageBtns = isPaged
        ? `<button type="button" class="rpg-choice-btn" data-rpg-key="p">[p] Prev</button><button type="button" class="rpg-choice-btn" data-rpg-key="n">[n] Next</button>`
        : "";
      const optBtns = options
        .map((opt) => {
          const detail = opt.detail
            ? ` <span style="${mapRpgColor(opt.detailColor)}">${escapeHtml(opt.detail)}</span>`
            : "";
          return `<button type="button" class="rpg-choice-btn" data-rpg-key="${escapeHtml(opt.key)}" style="${mapRpgColor(opt.color)}"><span class="rpg-key-cap">${escapeHtml(opt.key)}</span><span>${escapeHtml(opt.label)}${detail}</span></button>`;
        })
        .join("");
      controlsHtml = `<div class="rpg-choices">${optBtns}${pageBtns}</div>`;
    }

    rpgPaneEl!.innerHTML = `
      <div class="rpg-layout">
        <div class="rpg-topbar">
          <div>
            <div class="rpg-screen-title">${escapeHtml(ctrl.title())}</div>
            <div class="rpg-header-sub tabular">${escapeHtml(ctrl.header())}</div>
          </div>
          <button type="button" class="cmd-chip" data-rpg-exit="true">← ${escapeHtml(c.rpgReturnShell)}</button>
        </div>
        ${playerHudHtml}
        <div class="rpg-stage">
          ${monsterHtml}
          ${bodyHtml}
          ${logHtml}
          ${msgHtml}
        </div>
        <div class="rpg-footer">
          ${controlsHtml}
          <div class="rpg-hint">${escapeHtml(c.rpgControlsHint)}</div>
        </div>
      </div>
    `;

    // Scroll RPG log & focus text input if present
    const logContainer = rpgPaneEl!.querySelector<HTMLElement>(".rpg-log");
    if (logContainer) logContainer.scrollTop = logContainer.scrollHeight;
    const textInput = rpgPaneEl!.querySelector<HTMLInputElement>("[data-rpg-text-input]");
    if (textInput) {
      textInput.focus();
      textInput.setSelectionRange(textInput.value.length, textInput.value.length);
    }
  }

  function handleRpgKey(e: KeyboardEvent): void {
    if (!rpgController) return;
    if (e.ctrlKey && e.key.toLowerCase() === "c") {
      e.preventDefault();
      exitRpgToShell();
      return;
    }
    const textInput = rpgPaneEl!.querySelector<HTMLInputElement>("[data-rpg-text-input]");
    if (textInput) {
      if (e.key === "Escape") {
        e.preventDefault();
        sendRpgKey("escape");
      }
      return;
    }
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Escape") {
      e.preventDefault();
      sendRpgKey("escape");
      return;
    }
    if (e.key.length === 1) {
      const k = e.key.toLowerCase();
      const validKeys = new Set([...rpgController.options().map((o) => o.key), "n", "p"]);
      if (validKeys.has(k)) {
        e.preventDefault();
        retroSynth.playKey();
        sendRpgKey(k);
      }
    }
  }

  // ── Command Execution ──────────────────────────────────────────────────────

  function executeCommand(rawInput: string, echo = true): void {
    const parsed = parseCommandLine(rawInput);
    if (!parsed.cmd) return;

    if (mode !== "shell") setMode("shell");
    if (echo) appendPromptEcho(parsed.raw);
    if (commandHistory[commandHistory.length - 1] !== parsed.raw) {
      commandHistory.push(parsed.raw);
    }
    historyIndex = commandHistory.length;
    retroSynth.playEnter();
    triggerAchievement("first_command");

    const arg0 = (parsed.args[0] ?? "").toLowerCase();
    const fullLower = parsed.raw.toLowerCase();

    // Forbidden sudo rm -rf / check
    if (
      (parsed.cmd === "sudo" && fullLower.includes("rm") && fullLower.includes("-rf")) ||
      (parsed.cmd === "rm" && fullLower.includes("-rf") && fullLower.includes("/"))
    ) {
      runSudoRmRf();
      return;
    }

    switch (parsed.cmd) {
      case "help":
      case "?":
        renderHelp();
        return;

      case "whoami":
      case "about":
        renderWhoami();
        return;

      case "stack":
        renderStack();
        return;

      case "contact":
        renderContact(false);
        return;

      case "hire":
        renderContact(true);
        return;

      case "ls":
      case "projects":
        renderProjectsList(arg0);
        return;

      case "cat":
      case "inspect": {
        if (!parsed.rest) {
          appendBlock(`<p class="term-warn">Usage: cat &lt;project&gt; (e.g. <button type="button" class="cmd-link" data-cmd="cat reforgeon">cat reforgeon</button>)</p>`);
          return;
        }
        if (parsed.rest.trim() === "/etc/passwd") {
          appendBlock(`<pre class="term-pre">root:x:0:0:root:/root:/bin/sh
alex:x:1000:1000:Alex Galhardo,Systems Engineer:/home/alex:/bin/zsh
rustacean:x:1001:1001:Reforgeon Static Recompiler:/srv/reforgeon:/usr/bin/cargo
gopher:x:1002:1002:Vukem &amp; Stuarty Core:/srv/vukem:/usr/bin/go
ferumbras:x:666:666:Round 100 Final Boss:/var/dungeon:/usr/games/rpg</pre>`);
          return;
        }
        const project = findProject(parsed.rest);
        if (!project) {
          retroSynth.playError();
          appendBlock(`<p class="term-err">${escapeHtml(copy().catNotFound(parsed.rest))}</p>`);
          return;
        }
        renderProjectDossier(project);
        return;
      }

      case "open": {
        if (!parsed.rest || arg0 === "github") {
          window.open(PROFILE.githubUrl, "_blank", "noopener,noreferrer");
          appendBlock(`<p class="term-accent">Opening <a class="term-ext-link" href="${PROFILE.githubUrl}" target="_blank" rel="noopener noreferrer">${PROFILE.githubUrl} ↗</a></p>`);
          return;
        }
        if (arg0 === "jsr") {
          window.open(PROFILE.jsrUrl, "_blank", "noopener,noreferrer");
          appendBlock(`<p class="term-accent">Opening <a class="term-ext-link" href="${PROFILE.jsrUrl}" target="_blank" rel="noopener noreferrer">${PROFILE.jsrUrl} ↗</a></p>`);
          return;
        }
        const project = findProject(parsed.rest);
        if (!project) {
          retroSynth.playError();
          appendBlock(`<p class="term-err">${escapeHtml(copy().catNotFound(parsed.rest))}</p>`);
          return;
        }
        const url = project.githubUrl;
        window.open(url, "_blank", "noopener,noreferrer");
        appendBlock(`<p class="term-accent">Opening <a class="term-ext-link" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)} ↗</a></p>`);
        return;
      }

      case "play": {
        if (!arg0 || arg0 === "rpg") {
          void launchRpg(parsed.args[1]?.toLowerCase() ?? "");
          return;
        }
        appendBlock(`<p class="term-warn">Try <button type="button" class="cmd-link" data-cmd="play rpg">play rpg</button>!</p>`);
        return;
      }

      case "rpg": {
        if (arg0 === "quit" || arg0 === "exit") {
          exitRpgToShell();
          return;
        }
        void launchRpg(arg0);
        return;
      }

      case "lang": {
        const nextLang: ShellLang =
          arg0 === "pt" || arg0 === "pt-br" ? "pt" : arg0 === "en" ? "en" : lang === "en" ? "pt" : "en";
        applyLang(nextLang);
        appendBlock(`<p class="term-accent">${escapeHtml(copy().langSwitched)}</p>`);
        return;
      }

      case "theme": {
        if (!arg0) {
          const idx = VALID_THEMES.indexOf(theme);
          const nextTheme = VALID_THEMES[(idx + 1) % VALID_THEMES.length] ?? "phosphor";
          applyTheme(nextTheme);
          appendBlock(`<p class="term-accent">${escapeHtml(copy().themeSwitched(nextTheme))} (${VALID_THEMES.join(" | ")})</p>`);
          return;
        }
        if (VALID_THEMES.includes(arg0 as ThemeName)) {
          applyTheme(arg0 as ThemeName);
          appendBlock(`<p class="term-accent">${escapeHtml(copy().themeSwitched(arg0))}</p>`);
          return;
        }
        retroSynth.playError();
        appendBlock(`<p class="term-warn">${escapeHtml(copy().themeInvalid)}</p>`);
        return;
      }

      case "sound":
      case "sfx": {
        const next = arg0 === "on" ? true : arg0 === "off" ? false : !retroSynth.isEnabled();
        retroSynth.setEnabled(next);
        updateStatusBar();
        appendBlock(`<p class="term-accent">${escapeHtml(copy().soundSwitched(next))}</p>`);
        return;
      }

      case "3d": {
        if (arg0 === "pause") {
          const isPaused = ambient.togglePause();
          appendBlock(`<p class="term-accent">${escapeHtml(copy().mode3dUpdated(isPaused ? "paused" : "running"))}</p>`);
          return;
        }
        if (arg0 === "reset") {
          ambient.reset();
          appendBlock(`<p class="term-accent">${escapeHtml(copy().mode3dUpdated("reset (orbit)"))}</p>`);
          return;
        }
        if (VALID_3D_MODES.includes(arg0 as Ambient3DMode)) {
          ambient.set3DMode(arg0 as Ambient3DMode);
          appendBlock(`<p class="term-accent">${escapeHtml(copy().mode3dUpdated(arg0))}</p>`);
          return;
        }
        const curIdx = VALID_3D_MODES.indexOf(ambient.get3DMode());
        const nextMode = VALID_3D_MODES[(curIdx + 1) % VALID_3D_MODES.length] ?? "orbit";
        ambient.set3DMode(nextMode);
        appendBlock(`<p class="term-accent">${escapeHtml(copy().mode3dUpdated(`${nextMode} (orbit | cube | nodes | pause | reset)`))}</p>`);
        return;
      }

      case "matrix": {
        const next = arg0 === "on" ? true : arg0 === "off" ? false : !ambient.isMatrixEnabled();
        ambient.setMatrix(next);
        appendBlock(`<p class="term-accent">${escapeHtml(copy().matrixSwitched(next))}</p>`);
        if (next) triggerAchievement("matrix_walker");
        return;
      }

      case "crt": {
        crtOn = arg0 === "on" ? true : arg0 === "off" ? false : !crtOn;
        root!.dataset.crt = crtOn ? "on" : "off";
        appendBlock(`<p class="term-accent">${escapeHtml(copy().crtSwitched(crtOn))}</p>`);
        return;
      }

      case "glitch":
        triggerGlitchPulse();
        return;

      case "neofetch":
        renderNeofetch();
        return;

      case "vim":
      case "vi":
        enterVim();
        return;

      case "git": {
        if (arg0 === "log" || !arg0) {
          renderGitLog();
          return;
        }
        if (arg0 === "status") {
          appendBlock(`<pre class="term-pre">On branch main
Your branch is up to date with 'origin/main'.
nothing to commit, working tree clean (10 open-source repos indexed)</pre>`);
          return;
        }
        appendBlock(`<p class="term-muted">Try <button type="button" class="cmd-link" data-cmd="git log">git log</button> or <button type="button" class="cmd-link" data-cmd="git status">git status</button>.</p>`);
        return;
      }

      case "uname":
        appendBlock(`<pre class="term-pre">AlexOS 6.12.0-phosphor #1 SMP PREEMPT_DYNAMIC x86_64 GNU/WebTerminal</pre>`);
        return;

      case "cowsay":
        appendBlock(`<pre class="term-pre term-accent">${escapeHtml(buildCowsay(parsed.rest))}</pre>`);
        return;

      case "achievements":
      case "badges":
        renderAchievements();
        return;

      case "coffee":
        appendBlock(`<pre class="term-pre term-amber">${escapeHtml(copy().coffeeLines.join("\n"))}</pre>`);
        triggerAchievement("coffee_break");
        return;

      case "secret":
        appendBlock(`<pre class="term-pre term-accent">${escapeHtml(copy().secretLines.join("\n"))}</pre>`);
        triggerAchievement("coffee_break");
        return;

      case "history": {
        const lines = commandHistory
          .slice(-20)
          .map((item, idx) => `${String(idx + 1).padStart(3, " ")}  ${item}`)
          .join("\n");
        appendBlock(`<pre class="term-pre tabular">${escapeHtml(lines)}</pre>`);
        return;
      }

      case "pwd":
        appendBlock(`<pre class="term-pre">/home/alex/portfolio</pre>`);
        return;

      case "echo":
        appendBlock(`<p class="term-prose">${escapeHtml(parsed.rest)}</p>`);
        return;

      case "date":
        appendBlock(`<pre class="term-pre tabular">${escapeHtml(new Date().toString())}</pre>`);
        return;

      case "clear":
      case "cls":
        outputEl!.innerHTML = "";
        return;

      case "exit":
      case "logout":
        appendBlock(`<p class="term-warn">${escapeHtml(copy().exitRefused)}</p>`);
        return;

      case "sudo":
        appendBlock(`<p class="term-warn">alex is not in the sudoers file. This incident will be logged to telegram-logger.</p>`);
        return;

      default:
        retroSynth.playError();
        appendBlock(`<p class="term-err">${escapeHtml(copy().unknownCommand(parsed.cmd))}</p>`);
    }
  }

  // ── Autocomplete Ghost Hint ────────────────────────────────────────────────

  function updateGhost(): void {
    if (!ghostEl) return;
    const val = inputEl!.value;
    if (!val) {
      ghostEl.textContent = "";
      return;
    }
    const { completion } = autocompleteInput(val);
    if (completion.toLowerCase().startsWith(val.toLowerCase()) && completion.length > val.length) {
      ghostEl.textContent = val + completion.slice(val.length);
    } else {
      ghostEl.textContent = "";
    }
  }

  // ── Event Wiring ───────────────────────────────────────────────────────────

  inputEl.addEventListener("input", () => {
    retroSynth.playKey();
    updateGhost();
  });

  inputEl.addEventListener("keydown", (e: KeyboardEvent) => {
    if (e.ctrlKey && e.key.toLowerCase() === "l") {
      e.preventDefault();
      outputEl.innerHTML = "";
      return;
    }
    if (e.ctrlKey && e.key.toLowerCase() === "c") {
      e.preventDefault();
      if (inputEl.value) {
        appendPromptEcho(`${inputEl.value}^C`);
        inputEl.value = "";
        updateGhost();
      }
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const { completion, candidates } = autocompleteInput(inputEl.value);
      if (completion && completion !== inputEl.value) {
        inputEl.value = completion;
        updateGhost();
      } else if (candidates.length > 1) {
        appendBlock(`<div class="term-muted">${candidates.map((c) => escapeHtml(c)).join("   ")}</div>`);
      }
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      historyIndex = Math.max(0, historyIndex - 1);
      inputEl.value = commandHistory[historyIndex] ?? "";
      updateGhost();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      historyIndex = Math.min(commandHistory.length, historyIndex + 1);
      inputEl.value = commandHistory[historyIndex] ?? "";
      updateGhost();
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const cmd = inputEl.value;
      inputEl.value = "";
      updateGhost();
      executeCommand(cmd);
    }
  });

  // Delegated click handler inside terminal root
  root.addEventListener("click", (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    const cmdBtn = target.closest<HTMLElement>("[data-cmd]");
    if (cmdBtn) {
      const cmd = cmdBtn.dataset.cmd;
      if (cmd) executeCommand(cmd);
      return;
    }

    const copyBtn = target.closest<HTMLElement>("[data-copy]");
    if (copyBtn) {
      const text = copyBtn.dataset.copy;
      if (text && navigator.clipboard) {
        void navigator.clipboard.writeText(text);
        const orig = copyBtn.textContent;
        copyBtn.textContent = copy().catCopied;
        window.setTimeout(() => {
          copyBtn.textContent = orig;
        }, 1200);
      }
      return;
    }

    const vimEsc = target.closest<HTMLElement>("[data-vim-escape]");
    if (vimEsc) {
      escapeVim();
      return;
    }

    const rpgExit = target.closest<HTMLElement>("[data-rpg-exit]");
    if (rpgExit) {
      exitRpgToShell();
      return;
    }

    const rpgKeyBtn = target.closest<HTMLElement>("[data-rpg-key]");
    if (rpgKeyBtn) {
      const k = rpgKeyBtn.dataset.rpgKey;
      if (k) {
        retroSynth.playKey();
        sendRpgKey(k);
      }
      return;
    }

    // Focus shell input when clicking empty space in shell output (without breaking text selection)
    if (mode === "shell" && !target.closest("a, button, input")) {
      const selection = window.getSelection();
      if (!selection || selection.toString().length === 0) {
        inputEl.focus();
      }
    }
  });

  // RPG text input form sync & submit
  rpgPaneEl.addEventListener("input", (e: Event) => {
    const target = e.target as HTMLInputElement | null;
    if (target?.matches("[data-rpg-text-input]") && rpgController) {
      rpgController.inputBuffer = target.value;
    }
  });

  rpgPaneEl.addEventListener("submit", (e: Event) => {
    const form = e.target as HTMLFormElement | null;
    if (form?.matches("[data-rpg-text-form]") && rpgController) {
      e.preventDefault();
      const field = form.querySelector<HTMLInputElement>("[data-rpg-text-input]");
      if (field) rpgController.inputBuffer = field.value;
      sendRpgKey("enter");
    }
  });

  // Tmux bar interactive buttons
  langToggleBtn?.addEventListener("click", () => {
    applyLang(lang === "en" ? "pt" : "en");
    if (mode === "shell") {
      appendBlock(`<p class="term-accent">${escapeHtml(copy().langSwitched)}</p>`);
    }
  });

  themeToggleBtn?.addEventListener("click", () => {
    const idx = VALID_THEMES.indexOf(theme);
    const next = VALID_THEMES[(idx + 1) % VALID_THEMES.length] ?? "phosphor";
    applyTheme(next);
  });

  soundToggleBtn?.addEventListener("click", () => {
    const next = retroSynth.toggle();
    updateStatusBar();
    if (mode === "shell") {
      appendBlock(`<p class="term-accent">${escapeHtml(copy().soundSwitched(next))}</p>`);
    }
  });

  badgesBtn?.addEventListener("click", () => {
    if (mode !== "shell") setMode("shell");
    renderAchievements();
  });

  // Global keyboard handler (Vim, RPG, Konami code)
  window.addEventListener("keydown", (e: KeyboardEvent) => {
    // Konami detection (ignore when typing in RPG name input)
    const activeTag = document.activeElement?.tagName;
    const isRpgText = activeTag === "INPUT" && document.activeElement?.hasAttribute("data-rpg-text-input");
    if (!isRpgText) {
      const expected = KONAMI_SEQ[konamiPos];
      const keyNorm = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (keyNorm === expected) {
        konamiPos += 1;
        if (konamiPos === KONAMI_SEQ.length) {
          konamiPos = 0;
          retroSynth.playKonami();
          if (mode !== "shell") setMode("shell");
          appendBlock(`<div class="konami-banner"><pre>${escapeHtml(copy().konamiLines.join("\n"))}</pre></div>`);
          triggerAchievement("konami_master");
        }
      } else {
        konamiPos = keyNorm === KONAMI_SEQ[0] ? 1 : 0;
      }
    }

    if (mode === "vim") {
      handleVimKey(e);
      return;
    }
    if (mode === "rpg") {
      handleRpgKey(e);
    }
  });

  // Live clock & uptime in tmux status bar
  function updateClock(): void {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const ss = String(now.getSeconds()).padStart(2, "0");
    if (clockEl) clockEl.textContent = `${hh}:${mm}:${ss}`;

    const elapsedSec = Math.floor((Date.now() - startedAt) / 1000);
    const upMin = String(Math.floor(elapsedSec / 60)).padStart(2, "0");
    const upSec = String(elapsedSec % 60).padStart(2, "0");
    if (uptimeEl) uptimeEl.textContent = `up ${upMin}:${upSec}`;
  }
  updateClock();
  window.setInterval(updateClock, 1000);

  // Initial hydrate
  applyTheme(theme);
  applyLang(lang);
  outputEl.innerHTML = "";
  renderBootBanner();
  setMode("shell");
}
