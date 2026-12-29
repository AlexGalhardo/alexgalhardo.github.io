export type ProjectCategory = "systems" | "desktop" | "frameworks" | "tools" | "education";
export type PrimaryLangKey = "rust" | "go" | "typescript" | "c";

export interface LanguageSlice {
  name: string;
  bytes: number;
  percent: number;
  color: string;
}

export interface Project {
  id: string;
  name: string;
  repo: string;
  githubUrl: string;
  homepageUrl?: string;
  homepageLabel?: string;
  release: string;
  license: string;
  primaryLanguage: string;
  primaryLangKey: PrimaryLangKey;
  category: ProjectCategory;
  categoryLabel: string;
  featured: boolean;
  featuredSpan?: "wide" | "standard";
  stars: number;
  forks: number;
  pushedAt: string;
  tagline: string;
  summary: string;
  highlights: string[];
  stack: string[];
  quickCommand?: string;
  languages: Record<string, number>;
  orbit: {
    radius: number;
    inclination: number;
    phase: number;
    speed: number;
  };
}

export const LANGUAGE_COLORS: Record<string, string> = {
  Go: "#47C1FF",
  Rust: "#F59E42",
  TypeScript: "#3B82F6",
  JavaScript: "#FACC15",
  Python: "#36E598",
  C: "#A3B6AC",
  "C++": "#F472B6",
  Elixir: "#C084FC",
  Lua: "#60A5FA",
  Assembly: "#F87171",
  Slint: "#2DD4BF",
  MDX: "#94A3B8",
  WGSL: "#FB7185",
  Astro: "#FB923C",
  Shell: "#86EFAC",
  Java: "#F97316",
};

export const PROFILE = {
  name: "Alex Galhardo",
  handle: "AlexGalhardo",
  prompt: "alex@galhardo",
  domain: "alexgalhardo.github.io",
  githubUrl: "https://github.com/AlexGalhardo",
  jsrUrl: "https://jsr.io/@galhardoalex",
  publicRepos: 30,
  followers: 543,
  headline: "Alex Galhardo",
  bio: "Software engineer building local-first native tools, Go & Rust engines, full-stack frameworks, and polyglot systems foundations — shipped cleanly in the open.",
} as const;

export const PROJECTS: Project[] = [
  {
    id: "reforgeon",
    name: "reforgeon",
    repo: "AlexGalhardo/reforgeon",
    githubUrl: "https://github.com/AlexGalhardo/reforgeon",
    homepageUrl: "https://alexgalhardo.github.io/reforgeon/",
    homepageLabel: "Docs & Website",
    release: "v0.7.0",
    license: "MIT / Apache-2.0",
    primaryLanguage: "Rust",
    primaryLangKey: "rust",
    category: "systems",
    categoryLabel: "Systems",
    featured: true,
    featuredSpan: "wide",
    stars: 0,
    forks: 0,
    pushedAt: "2026-12-26",
    tagline: "Universal game recompilation platform in Rust: console discs rebuilt as native programs.",
    summary:
      "Desktop platform written in Rust that analyzes legitimately owned console disc images and drives native static recompilation behind a clean engine contract — managing library entries, settings, saves, patches, and compatibility matrices. Starts with PlayStation 2 on Windows x64, with Linux, macOS, Android, and PSP on the roadmap.",
    highlights: [
      "Disc identification, executable analysis, and native build/run orchestration CLI + launcher",
      "Isolated engine process boundary owned by an explicit contract and ADR-driven architecture",
      "Zero bundled game data, BIOS, firmware, or keys — strictly operates on user-owned discs",
    ],
    stack: ["Rust", "Python", "TypeScript", "Astro", "Windows x64"],
    quickCommand: "git clone https://github.com/AlexGalhardo/reforgeon.git",
    languages: {
      Rust: 3206878,
      Python: 516060,
      TypeScript: 97523,
      CSS: 34241,
      Astro: 31698,
    },
    orbit: { radius: 1.56, inclination: 0.42, phase: 0.1, speed: 0.24 },
  },
  {
    id: "stuarty",
    name: "stuarty",
    repo: "AlexGalhardo/stuarty",
    githubUrl: "https://github.com/AlexGalhardo/stuarty",
    homepageUrl: "https://stuarty.com/",
    homepageLabel: "stuarty.com",
    release: "v0.68.0",
    license: "MIT",
    primaryLanguage: "Go",
    primaryLangKey: "go",
    category: "desktop",
    categoryLabel: "Desktop Studio",
    featured: true,
    featuredSpan: "standard",
    stars: 0,
    forks: 0,
    pushedAt: "2026-12-26",
    tagline: "Local-first GPU-accelerated desktop studio for audiovisual and text publishing.",
    summary:
      "Create, edit, manage, and publish video, image, audio, and written content from one native desktop workspace. Powered by GPUI Kit (Rust GPU UI) over a Go command core and Rust media engine, with AI agents collaborating beside you while files, tokens, and credentials never leave your machine.",
    highlights: [
      "Rust GPUI Kit native interface + WGSL shaders paired with a high-throughput Go core",
      "Single project pipeline from initial idea to review and explicit human-approved publish",
      "100% local-first: zero mandatory cloud lock-in, credentials stay on disk",
    ],
    stack: ["Go", "Rust", "GPUI Kit", "WGSL", "TypeScript"],
    quickCommand: "git clone https://github.com/AlexGalhardo/stuarty.git",
    languages: {
      Go: 17454866,
      Rust: 2182124,
      MDX: 1288225,
      TypeScript: 397687,
      Shell: 306251,
      WGSL: 7839,
    },
    orbit: { radius: 1.72, inclination: -0.58, phase: 1.15, speed: 0.2 },
  },
  {
    id: "vukem",
    name: "vukem",
    repo: "AlexGalhardo/vukem",
    githubUrl: "https://github.com/AlexGalhardo/vukem",
    homepageUrl: "https://alexgalhardo.github.io/vukem/",
    homepageLabel: "Framework Docs",
    release: "v0.50.0",
    license: "MIT",
    primaryLanguage: "Go",
    primaryLangKey: "go",
    category: "frameworks",
    categoryLabel: "Framework",
    featured: true,
    featuredSpan: "standard",
    stars: 0,
    forks: 0,
    pushedAt: "2026-12-29",
    tagline: "Complete full-stack MVC web framework in Go built on net/http and stdlib.",
    summary:
      "Batteries-included Go MVC framework for APIs and full-stack web apps without fighting the standard library. Ships a net/http-native router with HTTP/3 support, Zod-style typed validation schemas exportable to JSON Schema/TypeScript/Zod, and a SQL-first generic ORM spanning SQLite, PostgreSQL, MySQL, MongoDB, and Turso.",
    highlights: [
      "net/http-native router with named routes, resources, host groups, and deterministic middleware",
      "Typed validation package (z) supporting unions, codecs, brands, and TS/JSON Schema export",
      "SQL-first generic ORM with relations, aggregates, and built-in SQLite + multi-DB drivers",
    ],
    stack: ["Go", "net/http", "HTTP/3", "SQLite", "TypeScript"],
    quickCommand: "git clone https://github.com/AlexGalhardo/vukem.git",
    languages: {
      Go: 9156601,
      MDX: 2519835,
      TypeScript: 1081206,
      "Go Template": 366888,
      JavaScript: 136981,
    },
    orbit: { radius: 1.64, inclination: 0.88, phase: 2.25, speed: 0.22 },
  },
  {
    id: "computer-science-fundamentals",
    name: "computer-science-fundamentals",
    repo: "AlexGalhardo/computer-science-fundamentals",
    githubUrl: "https://github.com/AlexGalhardo/computer-science-fundamentals",
    homepageUrl: "https://csf.vukem.dev/",
    homepageLabel: "csf.vukem.dev",
    release: "v1.0.2",
    license: "MIT",
    primaryLanguage: "TypeScript",
    primaryLangKey: "typescript",
    category: "education",
    categoryLabel: "CS & Polyglot",
    featured: true,
    featuredSpan: "wide",
    stars: 1284,
    forks: 248,
    pushedAt: "2026-11-13",
    tagline: "Trilingual CS fundamentals quiz (32 areas) & runnable mini-projects with benchmarks.",
    summary:
      "Computer science fundamentals you can answer, run, and measure: a trilingual curriculum (English, Portuguese, Spanish) spanning 32 core areas alongside runnable mini-projects with automated tests, benchmarks, and clear explanations across TypeScript, Go, Rust, Python, C++, Elixir, Java, and Assembly.",
    highlights: [
      "1,284+ stars and 248 forks from developers studying CS foundations step by step",
      "32 interactive theory tracks available in EN, PT-BR, and ES",
      "Executable mini-projects with tests and benchmarks across 10+ programming languages",
    ],
    stack: ["TypeScript", "Python", "Go", "Rust", "C++", "Elixir"],
    quickCommand: "git clone https://github.com/AlexGalhardo/computer-science-fundamentals.git",
    languages: {
      TypeScript: 3503009,
      JavaScript: 1141219,
      Python: 870334,
      Go: 686893,
      Rust: 621649,
      "C++": 468514,
      Elixir: 195125,
    },
    orbit: { radius: 1.82, inclination: -0.25, phase: 3.1, speed: 0.17 },
  },
  {
    id: "doclip",
    name: "doclip",
    repo: "AlexGalhardo/doclip",
    githubUrl: "https://github.com/AlexGalhardo/doclip",
    homepageUrl: "https://alexgalhardo.github.io/doclip/",
    homepageLabel: "Website",
    release: "v0.18.1",
    license: "MIT",
    primaryLanguage: "Rust",
    primaryLangKey: "rust",
    category: "desktop",
    categoryLabel: "Desktop Studio",
    featured: false,
    stars: 0,
    forks: 0,
    pushedAt: "2026-12-27",
    tagline: "Offline cross-platform clip manager to download, edit, extract audio, and play short videos.",
    summary:
      "Free, private, offline application for Windows, macOS, Linux, and Android to download, organize like playlists, trim/edit, extract audio, and play short clips from YouTube, TikTok, X, Instagram, and Reddit without cloud accounts.",
    highlights: [
      "Cross-platform native Rust core with Slint/GPUI desktop interfaces and SQLite library",
      "Folder-as-playlist browsing with instant side-by-side preview and 2x/loop playback",
      "One-click audio extraction and automatic lightweight compression to save disk space",
    ],
    stack: ["Rust", "Slint", "GPUI", "SQLite", "TypeScript"],
    quickCommand: "git clone https://github.com/AlexGalhardo/doclip.git",
    languages: {
      Rust: 2623104,
      TypeScript: 625994,
      Slint: 204032,
      Python: 189953,
      Java: 168153,
    },
    orbit: { radius: 1.48, inclination: 1.12, phase: 4.05, speed: 0.27 },
  },
  {
    id: "toolsusy",
    name: "toolsusy",
    repo: "AlexGalhardo/toolsusy",
    githubUrl: "https://github.com/AlexGalhardo/toolsusy",
    homepageUrl: "https://alexgalhardo.github.io/toolsusy/",
    homepageLabel: "Website & Docs",
    release: "v0.11.0",
    license: "MIT",
    primaryLanguage: "Go",
    primaryLangKey: "go",
    category: "tools",
    categoryLabel: "CLI & Toolbox",
    featured: false,
    stars: 0,
    forks: 0,
    pushedAt: "2026-12-29",
    tagline: "56 local offline file & developer tools in a single Go binary — for humans and AI agents.",
    summary:
      "Self-hosted all-in-one local toolbox built with Go and Vukem for converting, compressing, transcribing, OCR-ing (Tesseract), vectorizing (vtracer), and editing PDFs, images, videos, audio, and documents directly on your own machine or in Docker.",
    highlights: [
      "56 local tools spanning PDF, image, sprite sheet, OCR, SVG vectorization, video, and dev utilities",
      "Single Go binary + native desktop app + self-hosted Docker deployment",
      "Zero external uploads — private files stay strictly on local hardware",
    ],
    stack: ["Go", "Vukem", "TypeScript", "Docker", "Tesseract"],
    quickCommand: "git clone https://github.com/AlexGalhardo/toolsusy.git",
    languages: {
      Go: 4231031,
      MDX: 873417,
      TypeScript: 848088,
      JavaScript: 693473,
      Python: 148182,
    },
    orbit: { radius: 1.76, inclination: -0.95, phase: 4.85, speed: 0.19 },
  },
  {
    id: "cli-turn-based-rpg-game",
    name: "CLI-Turn-Based-RPG-Game",
    repo: "AlexGalhardo/CLI-Turn-Based-RPG-Game",
    githubUrl: "https://github.com/AlexGalhardo/CLI-Turn-Based-RPG-Game",
    release: "v1.9.1",
    license: "MIT",
    primaryLanguage: "C",
    primaryLangKey: "c",
    category: "education",
    categoryLabel: "CS & Polyglot",
    featured: false,
    stars: 3,
    forks: 1,
    pushedAt: "2026-12-20",
    tagline: "Endless terminal RPG implemented 9 times with golden-file parity — including x86-64 Assembly.",
    summary:
      "Didactic polyglot monorepo implementing the exact same endless turn-based terminal RPG nine times side by side: C, C++, Rust, Go, Elixir, TypeScript, Python, Lua, and x86-64 Assembly — all verified against shared data and identical golden-file behavioral tests.",
    highlights: [
      "9 complete implementations obeying identical combat math, vocations, and difficulty rules",
      "Full x86-64 Assembly engine proven against the exact same golden test suite",
      "Cross-language architecture comparison from high-level dynamic scripts down to raw registers",
    ],
    stack: ["C", "C++", "Rust", "Go", "Elixir", "Assembly", "Lua", "Python", "TypeScript"],
    quickCommand: "git clone https://github.com/AlexGalhardo/CLI-Turn-Based-RPG-Game.git",
    languages: {
      C: 634242,
      JavaScript: 567087,
      "C++": 467070,
      Lua: 416090,
      Rust: 406822,
      Go: 387751,
      Elixir: 387526,
      TypeScript: 341698,
      Python: 329295,
      Assembly: 200820,
    },
    orbit: { radius: 1.9, inclination: 0.65, phase: 5.5, speed: 0.16 },
  },
  {
    id: "vukem-kanban",
    name: "vukem-kanban",
    repo: "AlexGalhardo/vukem-kanban",
    githubUrl: "https://github.com/AlexGalhardo/vukem-kanban",
    release: "v0.0.1",
    license: "MIT",
    primaryLanguage: "Go",
    primaryLangKey: "go",
    category: "frameworks",
    categoryLabel: "Framework",
    featured: false,
    stars: 0,
    forks: 0,
    pushedAt: "2026-11-14",
    tagline: "Offline Linear-inspired personal kanban board built on Vukem, zero-CGO SQLite, and htmx 4.",
    summary:
      "Single-user open-source kanban board for software projects that opens straight onto the board with zero accounts. Powered by Go and the Vukem framework with pure-Go SQLite (modernc.org/sqlite), htmx 4, and Tailwind CSS 4 — shipping as native web binaries and an Electron desktop sidecar.",
    highlights: [
      "Zero accounts, instant startup, 100% offline single-machine workflow",
      "Pure-Go SQLite (no CGO) + htmx 4 + Tailwind CSS 4 on top of Vukem",
      "Distributes as cross-platform Go binaries or a Windows desktop sidecar app",
    ],
    stack: ["Go", "Vukem", "SQLite", "htmx 4", "Tailwind CSS 4"],
    quickCommand: "git clone https://github.com/AlexGalhardo/vukem-kanban.git",
    languages: {
      Go: 155709,
      TypeScript: 88205,
      HTML: 39749,
      JavaScript: 26519,
      CSS: 7780,
    },
    orbit: { radius: 1.44, inclination: -1.2, phase: 0.72, speed: 0.28 },
  },
  {
    id: "add-agent-skills",
    name: "add-agent-skills",
    repo: "AlexGalhardo/add-agent-skills",
    githubUrl: "https://github.com/AlexGalhardo/add-agent-skills",
    homepageUrl: "https://jsr.io/@galhardoalex/add-agent-skills",
    homepageLabel: "JSR Registry",
    release: "v1.1.0",
    license: "MIT",
    primaryLanguage: "TypeScript",
    primaryLangKey: "typescript",
    category: "tools",
    categoryLabel: "CLI & Toolbox",
    featured: false,
    stars: 0,
    forks: 0,
    pushedAt: "2026-12-01",
    tagline: "Interactive checklist CLI to install latest official AI agent skills directly from GitHub.",
    summary:
      "Eliminates manually copying agent skill folders between repositories. Detects installed coding agents in your workspace, presents a categorized interactive checklist, and downloads the latest official skill files straight from their upstream GitHub repositories.",
    highlights: [
      "Runs zero-install via bunx, npx, or deno run straight from npm & JSR",
      "Auto-detects agent directories already present in the current repository",
      "Handles safe overwrite prompts and surfaces catalog freshness against latest releases",
    ],
    stack: ["TypeScript", "Bun", "npm", "JSR", "CLI"],
    quickCommand: "bunx @galhardoalex/add-agent-skills",
    languages: {
      TypeScript: 57077,
    },
    orbit: { radius: 1.6, inclination: 0.12, phase: 1.78, speed: 0.25 },
  },
  {
    id: "telegram-logger",
    name: "telegram-logger",
    repo: "AlexGalhardo/telegram-logger",
    githubUrl: "https://github.com/AlexGalhardo/telegram-logger",
    homepageUrl: "https://jsr.io/@galhardoalex/telegram-logger",
    homepageLabel: "JSR Registry",
    release: "v1.0.1",
    license: "MIT",
    primaryLanguage: "TypeScript",
    primaryLangKey: "typescript",
    category: "tools",
    categoryLabel: "CLI & Toolbox",
    featured: false,
    stars: 0,
    forks: 0,
    pushedAt: "2026-11-01",
    tagline: "Zero-dependency, never-throwing TypeScript logger sending structured alerts to Telegram.",
    summary:
      "Lightweight runtime-agnostic logger built exclusively on native fetch to deliver structured errors, warnings, events, and contact-form submissions to Telegram chats and channels across Node 18+, Bun, Deno, Next.js (Node & Edge), and Cloudflare Workers.",
    highlights: [
      "Zero external dependencies — relies purely on standard Web fetch",
      "Never throws: failed delivery never breaks your request handler or catch block",
      "HTML-escapes untrusted user input and enforces Telegram's 4096-character message ceiling",
    ],
    stack: ["TypeScript", "Native Fetch", "Bun", "Edge", "JSR", "npm"],
    quickCommand: "bun add @galhardoalex/telegram-logger",
    languages: {
      TypeScript: 46543,
      JavaScript: 1448,
    },
    orbit: { radius: 1.52, inclination: -0.72, phase: 2.75, speed: 0.23 },
  },
];

export function getLanguageSlices(languages: Record<string, number>, max = 4): LanguageSlice[] {
  const entries = Object.entries(languages).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((sum, [, bytes]) => sum + bytes, 0);
  if (total === 0) return [];
  return entries.slice(0, max).map(([name, bytes]) => ({
    name,
    bytes,
    percent: Math.max(1, Math.round((bytes / total) * 1000) / 10),
    color: LANGUAGE_COLORS[name] ?? "#7F9489",
  }));
}

export function getAggregateLanguageStats(): LanguageSlice[] {
  const totals: Record<string, number> = {};
  for (const project of PROJECTS) {
    for (const [lang, bytes] of Object.entries(project.languages)) {
      if (lang === "CSS" || lang === "HTML" || lang === "Go Template" || lang === "Astro") continue;
      totals[lang] = (totals[lang] ?? 0) + bytes;
    }
  }
  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const grandTotal = entries.reduce((sum, [, b]) => sum + b, 0);
  return entries.slice(0, 8).map(([name, bytes]) => ({
    name,
    bytes,
    percent: Math.round((bytes / grandTotal) * 1000) / 10,
    color: LANGUAGE_COLORS[name] ?? "#7F9489",
  }));
}

export function formatMegabytes(bytes: number): string {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  return `${Math.round(bytes / 1_000)} KB`;
}
