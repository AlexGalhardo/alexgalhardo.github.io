import {
  formatMegabytes,
  getAggregateLanguageStats,
  getLanguageSlices,
  PROFILE,
  PROJECTS,
  type Project,
} from "../data/projects";
import { initOscilloscope2D } from "./oscilloscope2d";
import { initScene3D, type Scene3DController } from "./scene3d";

const COMMANDS = [
  "help",
  "whoami",
  "ls",
  "cat",
  "inspect",
  "open",
  "stack",
  "focus",
  "theme",
  "3d",
  "clear",
] as const;

function applyTheme(theme: "dark" | "light") {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("ag-theme", theme);
  } catch {
    // Ignore storage errors in private browsing
  }
  const toggleBtn = document.querySelector<HTMLButtonElement>("[data-theme-toggle]");
  if (toggleBtn) {
    toggleBtn.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to Blueprint Paper light theme" : "Switch to Phosphor Obsidian dark theme",
    );
    const label = toggleBtn.querySelector<HTMLElement>("[data-theme-label]");
    if (label) label.textContent = theme === "dark" ? "Dark" : "Light";
  }
}

function getCurrentTheme(): "dark" | "light" {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function findProject(query: string): Project | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  return (
    PROJECTS.find((p) => p.id === q || p.name.toLowerCase() === q) ??
    PROJECTS.find((p) => p.id.includes(q) || p.name.toLowerCase().includes(q))
  );
}

function initTiltCards() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (window.matchMedia("(pointer: coarse)").matches) return;

  const cards = document.querySelectorAll<HTMLElement>("[data-tilt-card]");
  for (const card of cards) {
    const surface = card.querySelector<HTMLElement>(".tilt-surface");
    if (!surface) continue;

    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const ry = (px - 0.5) * 6.5;
      const rx = (0.5 - py) * 5.5;
      surface.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      surface.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
      surface.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      surface.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    });

    card.addEventListener("pointerleave", () => {
      surface.style.setProperty("--rx", "0deg");
      surface.style.setProperty("--ry", "0deg");
    });
  }
}

export function initWorkbench() {
  // 1. Theme toggle setup
  const themeBtn = document.querySelector<HTMLButtonElement>("[data-theme-toggle]");
  applyTheme(getCurrentTheme());
  themeBtn?.addEventListener("click", () => {
    applyTheme(getCurrentTheme() === "dark" ? "light" : "dark");
  });

  // 2. Project Inspector Drawer
  const backdrop = document.querySelector<HTMLElement>("[data-drawer-backdrop]");
  const drawer = document.querySelector<HTMLElement>("[data-drawer-panel]");
  const drawerContent = document.querySelector<HTMLElement>("[data-drawer-content]");
  const drawerClose = document.querySelector<HTMLButtonElement>("[data-drawer-close]");
  let lastTrigger: HTMLElement | null = null;
  let scene3d: Scene3DController | null = null;

  const closeDrawer = () => {
    if (!drawer || !backdrop) return;
    drawer.dataset.open = "false";
    backdrop.dataset.open = "false";
    drawer.setAttribute("aria-hidden", "true");
    scene3d?.setActiveProject(null);
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  const openDrawer = (project: Project, trigger?: HTMLElement | null) => {
    if (!drawer || !backdrop || !drawerContent) return;
    lastTrigger = trigger ?? (document.activeElement as HTMLElement | null);

    const slices = getLanguageSlices(project.languages, 5);
    const barHtml = slices
      .map(
        (s) =>
          `<span style="width:${s.percent}%;background-color:${s.color}" title="${escapeHtml(s.name)} ${s.percent}%"></span>`,
      )
      .join("");
    const legendHtml = slices
      .map(
        (s) =>
          `<span class="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--ink-secondary)] tabular"><span class="inline-block h-2 w-2 rounded-full" style="background-color:${s.color}"></span>${escapeHtml(s.name)} ${s.percent}%</span>`,
      )
      .join("");

    const highlightsHtml = project.highlights
      .map(
        (h) =>
          `<li class="flex gap-2.5 text-sm leading-relaxed text-[var(--ink-secondary)]"><span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"></span><span>${escapeHtml(h)}</span></li>`,
      )
      .join("");

    const stackHtml = project.stack
      .map(
        (t) =>
          `<span class="rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1 font-mono text-xs text-[var(--ink-primary)]">${escapeHtml(t)}</span>`,
      )
      .join("");

    drawerContent.innerHTML = `
      <div class="space-y-6">
        <div class="space-y-3">
          <div class="flex flex-wrap items-center gap-2 font-mono text-xs text-[var(--ink-muted)] tabular">
            <span class="rounded-md border border-[var(--border)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[var(--accent)]">${escapeHtml(project.release)}</span>
            <span>${escapeHtml(project.license)}</span>
            <span>&middot;</span>
            <span>${escapeHtml(project.categoryLabel)}</span>
            ${project.stars > 0 ? `<span>&middot;</span><span class="text-[var(--accent-amber)]">${project.stars.toLocaleString()} stars</span>` : ""}
          </div>
          <h3 class="font-display text-2xl font-bold text-[var(--ink-primary)]">${escapeHtml(project.name)}</h3>
          <p class="text-sm leading-relaxed text-[var(--ink-secondary)]">${escapeHtml(project.summary)}</p>
        </div>

        <div class="flex flex-wrap gap-2.5">
          <a href="${escapeHtml(project.githubUrl)}" target="_blank" rel="noopener noreferrer"
             class="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 font-mono text-xs font-semibold text-[var(--accent-ink)] transition hover:opacity-90">
            View on GitHub &rarr;
          </a>
          ${
            project.homepageUrl
              ? `<a href="${escapeHtml(project.homepageUrl)}" target="_blank" rel="noopener noreferrer"
                    class="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-4 py-2 font-mono text-xs font-medium text-[var(--ink-primary)] transition hover:border-[var(--accent)]">
                  ${escapeHtml(project.homepageLabel ?? "Live Website")} &nearr;
                </a>`
              : ""
          }
        </div>

        ${
          project.quickCommand
            ? `<div class="space-y-2">
                <div class="flex items-center justify-between font-mono text-xs text-[var(--ink-muted)]">
                  <span>Quick command</span>
                  <button type="button" data-copy-cmd="${escapeHtml(project.quickCommand)}"
                    class="rounded border border-[var(--border)] px-2 py-0.5 text-[var(--ink-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--ink-primary)]">
                    Copy
                  </button>
                </div>
                <pre class="overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--bg-terminal)] px-3.5 py-2.5 font-mono text-xs text-[#36E598]"><code>$ ${escapeHtml(project.quickCommand)}</code></pre>
              </div>`
            : ""
        }

        <div class="space-y-2.5">
          <h4 class="font-mono text-xs font-semibold text-[var(--ink-primary)]">Architecture & Highlights</h4>
          <ul class="space-y-2">${highlightsHtml}</ul>
        </div>

        <div class="space-y-2.5">
          <h4 class="font-mono text-xs font-semibold text-[var(--ink-primary)]">Language Telemetry</h4>
          <div class="flex h-2 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">${barHtml}</div>
          <div class="flex flex-wrap gap-x-4 gap-y-1.5">${legendHtml}</div>
        </div>

        <div class="space-y-2.5">
          <h4 class="font-mono text-xs font-semibold text-[var(--ink-primary)]">Stack & Targets</h4>
          <div class="flex flex-wrap gap-1.5">${stackHtml}</div>
        </div>

        <div class="border-t border-[var(--border)] pt-4 font-mono text-xs text-[var(--ink-muted)] tabular">
          Repository: ${escapeHtml(project.repo)} &middot; Last push ${escapeHtml(project.pushedAt)}
        </div>
      </div>
    `;

    const copyBtn = drawerContent.querySelector<HTMLButtonElement>("[data-copy-cmd]");
    copyBtn?.addEventListener("click", async () => {
      const cmd = copyBtn.dataset.copyCmd ?? "";
      try {
        await navigator.clipboard.writeText(cmd);
        copyBtn.textContent = "Copied";
        window.setTimeout(() => {
          copyBtn.textContent = "Copy";
        }, 1600);
      } catch {
        copyBtn.textContent = "Select manually";
      }
    });

    drawer.dataset.open = "true";
    backdrop.dataset.open = "true";
    drawer.setAttribute("aria-hidden", "false");
    scene3d?.setActiveProject(project.id);
    drawerClose?.focus();
  };

  drawerClose?.addEventListener("click", closeDrawer);
  backdrop?.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drawer?.dataset.open === "true") {
      closeDrawer();
    }
  });

  // Bind all inspect triggers
  document.querySelectorAll<HTMLElement>("[data-inspect-project]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const project = findProject(btn.dataset.inspectProject ?? "");
      if (project) openDrawer(project, btn);
    });
  });

  // 3. Filtering & Search
  let activeLang = "all";
  let searchQuery = "";
  const filterButtons = document.querySelectorAll<HTMLButtonElement>("[data-filter-lang]");
  const searchInput = document.querySelector<HTMLInputElement>("[data-project-search]");
  const countOutput = document.querySelector<HTMLElement>("[data-visible-count]");
  const emptyState = document.querySelector<HTMLElement>("[data-empty-state]");
  const resetFilterBtn = document.querySelector<HTMLButtonElement>("[data-reset-filters]");
  const projectElements = document.querySelectorAll<HTMLElement>("[data-project-item]");

  const applyFilter = () => {
    const q = searchQuery.trim().toLowerCase();
    const matchedIds = new Set<string>();

    for (const p of PROJECTS) {
      const matchesLang =
        activeLang === "all" ||
        p.primaryLangKey === activeLang ||
        p.category === activeLang;
      const hay = `${p.name} ${p.tagline} ${p.summary} ${p.primaryLanguage} ${p.categoryLabel} ${p.stack.join(" ")}`.toLowerCase();
      const matchesSearch = !q || hay.includes(q);
      if (matchesLang && matchesSearch) matchedIds.add(p.id);
    }

    projectElements.forEach((el) => {
      const id = el.dataset.projectItem ?? "";
      const visible = matchedIds.has(id);
      el.hidden = !visible;
    });

    if (countOutput) {
      countOutput.textContent = `${matchedIds.size} of ${PROJECTS.length} repositories`;
    }
    if (emptyState) {
      emptyState.hidden = matchedIds.size > 0;
    }

    filterButtons.forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.dataset.filterLang === activeLang ? "true" : "false");
    });

    scene3d?.setFilter(matchedIds);
    return matchedIds;
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeLang = btn.dataset.filterLang ?? "all";
      applyFilter();
    });
  });

  searchInput?.addEventListener("input", () => {
    searchQuery = searchInput.value;
    applyFilter();
  });

  resetFilterBtn?.addEventListener("click", () => {
    activeLang = "all";
    searchQuery = "";
    if (searchInput) searchInput.value = "";
    applyFilter();
  });

  // 4. 3D Canvas Hero Scene
  const canvas3d = document.querySelector<HTMLCanvasElement>("[data-scene-3d]");
  const hudNode = document.querySelector<HTMLElement>("[data-hud-node]");
  const hudCoords = document.querySelector<HTMLElement>("[data-hud-coords]");
  const sceneToggleBtn = document.querySelector<HTMLButtonElement>("[data-scene-toggle]");
  let scenePaused = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (canvas3d) {
    scene3d = initScene3D(canvas3d, {
      onSelectProject: (project) => openDrawer(project),
      onHoverProject: (project, coords) => {
        if (hudNode) {
          hudNode.textContent = project
            ? `${project.name} (${project.primaryLanguage} · ${project.release}) — click to inspect`
            : "10 repositories in orbit — drag to rotate, click any node";
        }
        if (hudCoords) {
          hudCoords.textContent = `rx:${coords.rx.toFixed(2)} ry:${coords.ry.toFixed(2)}`;
        }
      },
    });
  }

  sceneToggleBtn?.addEventListener("click", () => {
    scenePaused = !scenePaused;
    scene3d?.setMode(scenePaused ? "pause" : "spin");
    sceneToggleBtn.textContent = scenePaused ? "Resume 3D" : "Pause 3D";
    sceneToggleBtn.setAttribute("aria-pressed", scenePaused ? "true" : "false");
  });

  // 5. 2D Oscilloscope Canvas
  const canvas2d = document.querySelector<HTMLCanvasElement>("[data-oscilloscope-2d]");
  if (canvas2d) {
    initOscilloscope2D(canvas2d);
  }

  // 6. 3D Perspective Card Tilt
  initTiltCards();

  // 7. Interactive 2D Terminal Shell
  const termOutput = document.querySelector<HTMLElement>("[data-terminal-output]");
  const termForm = document.querySelector<HTMLFormElement>("[data-terminal-form]");
  const termInput = document.querySelector<HTMLInputElement>("[data-terminal-input]");
  const history: string[] = [];
  let historyIdx = -1;

  const appendLine = (html: string, tone: "default" | "accent" | "muted" | "amber" = "default") => {
    if (!termOutput) return;
    const line = document.createElement("div");
    const toneClass =
      tone === "accent"
        ? "text-[#36E598]"
        : tone === "amber"
          ? "text-[#F5A623]"
          : tone === "muted"
            ? "text-[#8CA396]"
            : "text-[#DCE7E0]";
    line.className = `leading-relaxed ${toneClass}`;
    line.innerHTML = html;
    termOutput.appendChild(line);
    termOutput.scrollTop = termOutput.scrollHeight;
  };

  const executeCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    history.unshift(trimmed);
    historyIdx = -1;
    appendLine(
      `<span class="text-[#36E598]">${PROFILE.prompt}:~$</span> <span class="text-[#EEF4F0]">${escapeHtml(trimmed)}</span>`,
    );

    const [cmdRaw, ...args] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = args.join(" ").trim();

    switch (cmd) {
      case "help": {
        appendLine("Available commands:", "accent");
        appendLine("  whoami                profile & GitHub stats");
        appendLine("  ls [rust|go|ts|all]   list and filter all 10 repositories");
        appendLine("  cat &lt;repo&gt;            open spec drawer & print summary");
        appendLine("  open &lt;repo&gt; [--site]  open GitHub repo or live docs");
        appendLine("  stack                 language telemetry across 10 repos");
        appendLine("  focus &lt;section&gt;       jump to work | architecture | contact");
        appendLine("  theme [dark|light]    toggle Phosphor Obsidian / Blueprint Paper");
        appendLine("  3d [spin|pause|reset] control 3D orbital centerpiece");
        appendLine("  clear                 clear terminal buffer");
        break;
      }
      case "whoami": {
        appendLine(`${PROFILE.name} (${PROFILE.handle}) — Open Source Systems & Tools Engineer`, "accent");
        appendLine(`GitHub: ${PROFILE.githubUrl} · ${PROFILE.publicRepos} public repos · ${PROFILE.followers} followers`);
        appendLine("Focus: local-first native apps (Rust/GPUI, Go/Vukem), static recompilers, polyglot CS, and zero-bloat CLIs.", "muted");
        break;
      }
      case "ls": {
        const key = arg.toLowerCase();
        const validMap: Record<string, string> = {
          all: "all",
          rust: "rust",
          go: "go",
          ts: "typescript",
          typescript: "typescript",
          c: "c",
          systems: "systems",
          desktop: "desktop",
          frameworks: "frameworks",
          tools: "tools",
          education: "education",
        };
        if (key && validMap[key]) {
          activeLang = validMap[key];
          searchQuery = "";
          if (searchInput) searchInput.value = "";
        } else if (key) {
          activeLang = "all";
          searchQuery = key;
          if (searchInput) searchInput.value = key;
        }
        const matched = applyFilter();
        const list = PROJECTS.filter((p) => matched.has(p.id));
        if (list.length === 0) {
          appendLine(`No repositories matched "${escapeHtml(arg)}". Try "ls all".`, "amber");
        } else {
          appendLine(`Showing ${list.length} repositories (page & 3D orbit synced):`, "accent");
          for (const p of list) {
            appendLine(
              `  <span class="text-[#EEF4F0]">${escapeHtml(p.name.padEnd(30, " "))}</span> <span class="text-[#47C1FF]">${escapeHtml(p.primaryLanguage.padEnd(11, " "))}</span> <span class="text-[#F5A623]">${escapeHtml(p.release)}</span>`,
            );
          }
        }
        break;
      }
      case "cat":
      case "inspect": {
        if (!arg) {
          appendLine('Usage: cat <repo> (e.g. "cat reforgeon" or "cat vukem")', "amber");
          break;
        }
        const project = findProject(arg);
        if (!project) {
          appendLine(`Repository "${escapeHtml(arg)}" not found. Run "ls" to see all 10 repos.`, "amber");
          break;
        }
        appendLine(`${project.repo} (${project.release} · ${project.license})`, "accent");
        appendLine(escapeHtml(project.tagline));
        appendLine(`Opened interactive spec drawer for ${escapeHtml(project.name)}.`, "muted");
        openDrawer(project);
        break;
      }
      case "open": {
        const useSite = args.includes("--site");
        const query = args.filter((a) => a !== "--site").join(" ");
        const project = findProject(query);
        if (!project) {
          appendLine('Usage: open <repo> [--site] (e.g. "open toolsusy --site")', "amber");
          break;
        }
        const url = useSite && project.homepageUrl ? project.homepageUrl : project.githubUrl;
        window.open(url, "_blank", "noopener,noreferrer");
        appendLine(`Opening ${escapeHtml(url)} in a new tab.`, "accent");
        break;
      }
      case "stack": {
        const stats = getAggregateLanguageStats();
        appendLine("Aggregated codebase telemetry across 10 open-source repos:", "accent");
        for (const s of stats.slice(0, 6)) {
          const bars = Math.max(1, Math.round(s.percent / 4));
          appendLine(
            `  ${escapeHtml(s.name.padEnd(12, " "))} <span style="color:${s.color}">${"#".repeat(bars).padEnd(16, " ")}</span> ${s.percent.toFixed(1)}% (${formatMegabytes(s.bytes)})`,
          );
        }
        break;
      }
      case "focus":
      case "cd": {
        const target = (arg || "work").toLowerCase().replace(/^#/, "");
        const el = document.getElementById(target);
        if (!el) {
          appendLine('Unknown section. Try: "focus work", "focus architecture", or "focus contact".', "amber");
          break;
        }
        el.scrollIntoView({ behavior: "smooth" });
        appendLine(`Jumped to #${escapeHtml(target)}.`, "accent");
        break;
      }
      case "theme": {
        const next =
          arg === "dark" || arg === "light"
            ? arg
            : getCurrentTheme() === "dark"
              ? "light"
              : "dark";
        applyTheme(next);
        appendLine(
          `Theme switched to ${next === "dark" ? "Phosphor Obsidian (dark)" : "Blueprint Paper (light)"}.`,
          "accent",
        );
        break;
      }
      case "3d": {
        const mode = arg.toLowerCase();
        if (mode === "spin" || mode === "pause" || mode === "reset") {
          scene3d?.setMode(mode);
          scenePaused = mode === "pause";
          if (sceneToggleBtn) {
            sceneToggleBtn.textContent = scenePaused ? "Resume 3D" : "Pause 3D";
            sceneToggleBtn.setAttribute("aria-pressed", scenePaused ? "true" : "false");
          }
          appendLine(`3D orbital centerpiece set to: ${mode}.`, "accent");
        } else {
          appendLine('Usage: 3d [spin|pause|reset]', "amber");
        }
        break;
      }
      case "clear": {
        if (termOutput) termOutput.innerHTML = "";
        break;
      }
      default: {
        appendLine(
          `Command not found: "${escapeHtml(cmd)}". Type "help" to list available commands.`,
          "amber",
        );
      }
    }
  };

  termForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!termInput) return;
    const val = termInput.value;
    termInput.value = "";
    executeCommand(val);
  });

  termInput?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      historyIdx = Math.min(history.length - 1, historyIdx + 1);
      termInput.value = history[historyIdx];
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIdx <= 0) {
        historyIdx = -1;
        termInput.value = "";
      } else {
        historyIdx -= 1;
        termInput.value = history[historyIdx];
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      const val = termInput.value.trim();
      const parts = val.split(/\s+/);
      if (parts.length <= 1) {
        const match = COMMANDS.find((c) => c.startsWith(parts[0].toLowerCase()));
        if (match) termInput.value = `${match} `;
      } else if (parts[0] === "cat" || parts[0] === "inspect" || parts[0] === "open") {
        const partial = parts[1].toLowerCase();
        const match = PROJECTS.find((p) => p.id.startsWith(partial) || p.name.toLowerCase().startsWith(partial));
        if (match) termInput.value = `${parts[0]} ${match.id}`;
      }
    }
  });

  // Quick-command buttons inside terminal footer
  document.querySelectorAll<HTMLButtonElement>("[data-quick-cmd]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cmd = btn.dataset.quickCmd ?? "";
      if (cmd) executeCommand(cmd);
    });
  });

  // Global keyboard shortcut: "/" or Cmd/Ctrl+K focuses the live terminal shell
  const focusShell = () => {
    if (!termInput) return;
    termInput.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => termInput.focus(), 140);
  };

  document.querySelectorAll<HTMLButtonElement>("[data-focus-terminal]").forEach((btn) => {
    btn.addEventListener("click", focusShell);
  });

  document.addEventListener("keydown", (e) => {
    const target = e.target as HTMLElement | null;
    const inField =
      target?.tagName === "INPUT" ||
      target?.tagName === "TEXTAREA" ||
      target?.isContentEditable;

    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      focusShell();
    } else if (e.key === "/" && !inField && drawer?.dataset.open !== "true") {
      e.preventDefault();
      focusShell();
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initWorkbench, { once: true });
} else {
  initWorkbench();
}
