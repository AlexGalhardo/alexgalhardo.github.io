export type ProjectCategory = "systems" | "desktop" | "frameworks" | "tools" | "education";
export type PrimaryLangKey = "rust" | "go" | "typescript" | "c";

export interface LanguageSlice {
  name: string;
  bytes: number;
  percent: number;
  color: string;
}

export interface ProjectLocaleCopy {
  categoryLabel: string;
  tagline: string;
  summary: string;
  highlights: string[];
}

export interface Project {
  id: string;
  aliases: string[];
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
  stars: number;
  forks: number;
  pushedAt: string;
  tagline: string;
  summary: string;
  highlights: string[];
  pt: ProjectLocaleCopy;
  stack: string[];
  quickCommand?: string;
  playableRpg?: boolean;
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
  publicRepos: 31,
  followers: 543,
  headline: "Alex Galhardo",
  bio: "Software engineer building local-first native tools, Go & Rust engines, full-stack frameworks, and polyglot systems foundations — shipped cleanly in the open.",
  bioPt:
    "Engenheiro de software construindo ferramentas nativas local-first, motores em Go & Rust, frameworks full-stack e fundamentos de sistemas poliglotas — tudo aberto no GitHub.",
} as const;

export const PROJECTS: Project[] = [
  {
    id: "skatyng",
    aliases: ["skate", "everest", "runner", "3d"],
    name: "skatyng",
    repo: "AlexGalhardo/skatyng",
    githubUrl: "https://github.com/AlexGalhardo/skatyng",
    homepageUrl: "https://alexgalhardo.github.io/skatyng/",
    homepageLabel: "Play & Website",
    release: "v0.2.0",
    license: "MIT",
    primaryLanguage: "TypeScript",
    primaryLangKey: "typescript",
    category: "desktop",
    categoryLabel: "3D Game",
    featured: true,
    stars: 0,
    forks: 0,
    pushedAt: "2027-01-01",
    tagline: "3D alpine downhill skateboard runner built with Three.js r188, TypeScript 7.1, and Bun 1.5.",
    summary:
      "Carve down a steep 30-degree Mount Everest highway (8,849 m) across winding mountain switchbacks, dynamic weather, roguelite upgrades, and an Everest-grade Expert AI bot. Powered by one shared deterministic TypeScript simulation shipping for Web (playable in-browser), Desktop + Steam (Electrobun CEF, .exe/.dmg/.AppImage), and Android Mobile (Capacitor .apk) with full PS4/DualSense/Xbox Gamepad support.",
    highlights: [
      "Deterministic 3-lane downhill simulation with 1,000-seed verified solvable obstacle chunks & roguelite upgrades",
      "Procedural PBR 3D graphics (Three.js r188), dynamic weather cycles, flying birds, and live Expert AI bot mode",
      "Multi-platform monorepo: Web (/play), Windows .exe, macOS .dmg, Linux .AppImage, and Android .apk",
    ],
    pt: {
      categoryLabel: "Jogo 3D",
      tagline: "Jogo 3D de skate downhill alpino feito com Three.js r188, TypeScript 7.1 e Bun 1.5.",
      summary:
        "Desça uma rodovia íngreme de 30 graus no Monte Everest (8.849 m) com curvas sinuosas, clima dinâmico, upgrades roguelite e um bot Expert de IA. Alimentado por uma simulação TypeScript determinística compartilhada para Web (jogável direto no navegador), Desktop + Steam (Electrobun CEF, .exe/.dmg/.AppImage) e Mobile Android (Capacitor .apk) com suporte completo a controles PS4/DualSense/Xbox.",
      highlights: [
        "Simulação determinística de 3 pistas com obstáculos verificados em 1.000 seeds e upgrades roguelite",
        "Gráficos 3D PBR procedurais (Three.js r188), clima dinâmico, pássaros voando e modo assistir bot Expert",
        "Monorepo multiplataforma: Web (/play), Windows .exe, macOS .dmg, Linux .AppImage e Android .apk",
      ],
    },
    stack: ["TypeScript", "Three.js", "Bun 1.5", "Tailwind CSS 4", "Electrobun", "Capacitor", "Astro"],
    quickCommand: "git clone https://github.com/AlexGalhardo/skatyng.git",
    languages: {
      TypeScript: 295000,
      Astro: 14500,
      CSS: 9800,
      Shell: 5400,
    },
    orbit: { radius: 1.5, inclination: 0.32, phase: 0.52, speed: 0.26 },
  },
  {
    id: "reforgeon",
    aliases: ["ps2", "recomp"],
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
    pt: {
      categoryLabel: "Sistemas",
      tagline: "Plataforma universal de recompilação de jogos em Rust: discos de console reconstruídos como programas nativos.",
      summary:
        "Plataforma desktop em Rust que analisa imagens de discos de console legítimos e orquestra recompilação estática nativa sob um contrato limpo de engine — gerenciando biblioteca, configurações, saves, patches e matriz de compatibilidade. Começa com PlayStation 2 no Windows x64, com Linux, macOS, Android e PSP no roadmap.",
      highlights: [
        "Identificação de disco, análise de executáveis e orquestração nativa via CLI + launcher",
        "Fronteira de processo isolada guiada por contrato explícito e arquitetura orientada a ADRs",
        "Zero dados de jogos, BIOS, firmware ou chaves embutidos — opera estritamente sobre discos do usuário",
      ],
    },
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
    aliases: ["studio", "gpui"],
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
    pt: {
      categoryLabel: "Estúdio Desktop",
      tagline: "Estúdio desktop local-first acelerado por GPU para produção audiovisual e publicação de texto.",
      summary:
        "Crie, edite, organize e publique vídeos, imagens, áudios e textos em um único workspace nativo. Construído com GPUI Kit (interface GPU em Rust) sobre um núcleo de comandos em Go e motor de mídia em Rust, com agentes de IA colaborando localmente sem enviar arquivos ou credenciais para nuvem.",
      highlights: [
        "Interface nativa Rust GPUI Kit + shaders WGSL integrados a um núcleo Go de alto desempenho",
        "Pipeline único da ideia inicial até revisão e publicação aprovada explicitamente por humanos",
        "100% local-first: zero dependência obrigatória de nuvem, credenciais permanecem no disco",
      ],
    },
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
    aliases: ["mvc", "framework"],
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
    pt: {
      categoryLabel: "Framework",
      tagline: "Framework web MVC full-stack completo em Go construído sobre net/http e a stdlib.",
      summary:
        "Framework MVC em Go completo para APIs e aplicações web full-stack sem brigar com a biblioteca padrão. Inclui roteador nativo net/http com suporte a HTTP/3, validação tipada estilo Zod exportável para JSON Schema/TypeScript e ORM genérico SQL-first para SQLite, PostgreSQL, MySQL, MongoDB e Turso.",
      highlights: [
        "Roteador nativo net/http com rotas nomeadas, resources, host groups e middleware determinístico",
        "Pacote de validação tipada (z) com unions, codecs, brands e exportação TS/JSON Schema",
        "ORM genérico SQL-first com relações, agregações, SQLite embutido e múltiplos drivers",
      ],
    },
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
    aliases: ["csf", "cs", "fundamentals"],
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
    pt: {
      categoryLabel: "CC & Poliglota",
      tagline: "Quiz trilíngue de fundamentos de Ciência da Computação (32 áreas) e mini-projetos executáveis com benchmarks.",
      summary:
        "Fundamentos de Ciência da Computação para responder, executar e medir: currículo trilíngue (Inglês, Português, Espanhol) cobrindo 32 áreas essenciais junto a mini-projetos executáveis com testes automatizados, benchmarks e explicações em TypeScript, Go, Rust, Python, C++, Elixir, Java e Assembly.",
      highlights: [
        "1.284+ estrelas e 248 forks de desenvolvedores estudando fundamentos de CC passo a passo",
        "32 trilhas teóricas interativas disponíveis em EN, PT-BR e ES",
        "Mini-projetos executáveis com testes e benchmarks em mais de 10 linguagens",
      ],
    },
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
    aliases: ["clip", "clips"],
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
    pt: {
      categoryLabel: "Estúdio Desktop",
      tagline: "Gerenciador offline multiplataforma para baixar, editar, extrair áudio e reproduzir clipes curtos.",
      summary:
        "Aplicativo gratuito, privado e offline para Windows, macOS, Linux e Android para baixar, organizar em pastas como playlists, recortar, extrair áudio e reproduzir vídeos curtos do YouTube, TikTok, X, Instagram e Reddit sem contas na nuvem.",
      highlights: [
        "Núcleo nativo multiplataforma em Rust com interfaces Slint/GPUI e biblioteca SQLite",
        "Navegação de pastas como playlists com prévia instantânea lado a lado e reprodução 2x/loop",
        "Extração de áudio em um clique e compressão leve automática para economizar disco",
      ],
    },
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
    aliases: ["toolbox", "56"],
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
    pt: {
      categoryLabel: "CLI & Toolbox",
      tagline: "56 ferramentas locais offline de arquivos e desenvolvimento em um único binário Go — para humanos e agentes de IA.",
      summary:
        "Caixa de ferramentas self-hosted em Go e Vukem para converter, comprimir, transcrever, aplicar OCR (Tesseract), vetorizar (vtracer) e editar PDFs, imagens, vídeos, áudios e documentos direto na sua máquina ou via Docker.",
      highlights: [
        "56 ferramentas locais cobrindo PDF, imagem, sprite sheet, OCR, vetorização SVG, vídeo e utilitários dev",
        "Binário único em Go + aplicativo desktop nativo + deploy self-hosted em Docker",
        "Zero uploads externos — arquivos privados nunca saem do seu hardware",
      ],
    },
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
    aliases: ["rpg", "game", "rpg-game"],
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
      "Didactic polyglot monorepo implementing the exact same endless turn-based terminal RPG nine times side by side: C, C++, Rust, Go, Elixir, TypeScript, Python, Lua, and x86-64 Assembly — all verified against shared data and identical golden-file behavioral tests. Playable right inside this terminal via `play rpg`!",
    highlights: [
      "9 complete implementations obeying identical combat math, vocations, and difficulty rules",
      "Full x86-64 Assembly engine proven against the exact same golden test suite",
      "Live playable port running right inside this terminal (`play rpg`)",
    ],
    pt: {
      categoryLabel: "CC & Poliglota",
      tagline: "RPG infinito de terminal implementado 9 vezes com paridade por golden-files — incluindo Assembly x86-64.",
      summary:
        "Monorepo poliglota didático implementando exatamente o mesmo RPG infinito por turnos nove vezes lado a lado: C, C++, Rust, Go, Elixir, TypeScript, Python, Lua e Assembly x86-64 — todos validados contra dados compartilhados e testes golden-file idênticos. Jogável aqui mesmo via `play rpg`!",
      highlights: [
        "9 implementações completas seguindo exatamente a mesma matemática de combate, vocações e regras",
        "Motor completo em Assembly x86-64 comprovado contra a mesma suíte de testes golden-file",
        "Port jogável ao vivo rodando dentro deste terminal (`play rpg`)",
      ],
    },
    stack: ["C", "C++", "Rust", "Go", "Elixir", "Assembly", "Lua", "Python", "TypeScript"],
    quickCommand: "play rpg",
    playableRpg: true,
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
    aliases: ["kanban", "board"],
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
    pt: {
      categoryLabel: "Framework",
      tagline: "Quadro kanban pessoal offline inspirado no Linear, feito com Vukem, SQLite sem CGO e htmx 4.",
      summary:
        "Quadro kanban open-source para projetos de software que abre direto no board sem contas nem login. Construído em Go e Vukem com SQLite 100% Go (modernc.org/sqlite), htmx 4 e Tailwind CSS 4 — distribuído como binários web nativos e sidecar desktop.",
      highlights: [
        "Zero contas, abertura instantânea, fluxo 100% offline em máquina local",
        "SQLite puro em Go (sem CGO) + htmx 4 + Tailwind CSS 4 sobre o Vukem",
        "Distribuído como binários Go multiplataforma ou aplicativo desktop Windows",
      ],
    },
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
    aliases: ["skills", "agent-skills"],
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
    pt: {
      categoryLabel: "CLI & Toolbox",
      tagline: "CLI com checklist interativo para instalar skills oficiais de agentes de IA direto do GitHub.",
      summary:
        "Elimina a cópia manual de pastas de skills entre repositórios. Detecta automaticamente os agentes de código presentes no workspace, exibe um checklist categorizado e baixa os arquivos oficiais mais recentes direto dos repositórios upstream no GitHub.",
      highlights: [
        "Executa sem instalação via bunx, npx ou deno run direto do npm & JSR",
        "Detecta automaticamente diretórios de agentes já configurados no repositório atual",
        "Confirma sobrescritas com segurança e verifica atualizações contra as últimas releases",
      ],
    },
    stack: ["TypeScript", "Bun", "npm", "JSR", "CLI"],
    quickCommand: "bunx @galhardoalex/add-agent-skills",
    languages: {
      TypeScript: 57077,
    },
    orbit: { radius: 1.6, inclination: 0.12, phase: 1.78, speed: 0.25 },
  },
  {
    id: "telegram-logger",
    aliases: ["logger", "telegram"],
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
    pt: {
      categoryLabel: "CLI & Toolbox",
      tagline: "Logger TypeScript sem dependências e sem exceções que envia alertas estruturados ao Telegram.",
      summary:
        "Logger leve e agnóstico de runtime construído exclusivamente com fetch nativo para entregar erros, avisos, eventos e formulários estruturados em chats e canais do Telegram no Node 18+, Bun, Deno, Next.js (Node & Edge) e Cloudflare Workers.",
      highlights: [
        "Zero dependências externas — usa apenas a API padrão Web fetch",
        "Nunca lança exceções: falhas de envio jamais quebram seu handler ou bloco catch",
        "Escapa HTML de entradas não confiáveis e respeita o limite de 4096 caracteres do Telegram",
      ],
    },
    stack: ["TypeScript", "Native Fetch", "Bun", "Edge", "JSR", "npm"],
    quickCommand: "bun add @galhardoalex/telegram-logger",
    languages: {
      TypeScript: 46543,
      JavaScript: 1448,
    },
    orbit: { radius: 1.52, inclination: -0.72, phase: 2.75, speed: 0.23 },
  },
];

export function findProject(query: string): Project | undefined {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  return (
    PROJECTS.find((p) => p.id.toLowerCase() === q || p.name.toLowerCase() === q) ??
    PROJECTS.find((p) => p.aliases.some((a) => a.toLowerCase() === q)) ??
    PROJECTS.find((p) => p.id.toLowerCase().includes(q) || p.name.toLowerCase().includes(q))
  );
}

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
