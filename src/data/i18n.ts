export type ShellLang = "en" | "pt";

export interface ShellCopy {
  bootLead: string;
  bootHint: string;
  bootSubhint: string;
  inputPlaceholder: string;
  helpTitle: string;
  helpSections: {
    explore: string;
    play: string;
    visuals: string;
    secrets: string;
  };
  helpFooter: string;
  whoamiTitle: string;
  whoamiEthos: string[];
  stackTitle: string;
  stackFooter: string;
  contactTitle: string;
  hireLines: string[];
  lsTitle: string;
  lsFiltered: (filter: string, count: number) => string;
  lsEmpty: (filter: string) => string;
  lsClickHint: string;
  catNotFound: (query: string) => string;
  catHighlights: string;
  catStack: string;
  catLanguages: string;
  catQuickCmd: string;
  catCopied: string;
  openGithub: string;
  openSite: string;
  playRpgCta: string;
  unknownCommand: (cmd: string) => string;
  langSwitched: string;
  themeSwitched: (theme: string) => string;
  themeInvalid: string;
  soundSwitched: (on: boolean) => string;
  crtSwitched: (on: boolean) => string;
  matrixSwitched: (on: boolean) => string;
  mode3dUpdated: (mode: string) => string;
  glitchDone: string;
  exitRefused: string;
  coffeeLines: string[];
  secretLines: string[];
  konamiLines: string[];
  sudoPanicTitle: string;
  sudoRecovered: string;
  vimHeader: string;
  vimHint: string;
  vimEscaped: string;
  vimEscapeBtn: string;
  rpgLoading: string;
  rpgExited: string;
  rpgNoSave: string;
  rpgControlsHint: string;
  rpgReturnShell: string;
  achievementsTitle: string;
  achievementsUnlockedBanner: (name: string) => string;
  achievementsAllDone: string;
  quickCommands: ReadonlyArray<{ cmd: string; label: string }>;
  statusMode: { shell: string; rpg: string; vim: string };
}

export const SHELL_COPY: Record<ShellLang, ShellCopy> = {
  en: {
    bootLead: "Interactive terminal portfolio — 10 open-source repos, 3D ambient telemetry, and an authentic playable RPG.",
    bootHint: "Type a command or click any highlighted chip below to explore.",
    bootSubhint: "Tab to autocomplete · ↑/↓ history · Ctrl+L clear · Ctrl+C exit mode · lang pt for Português",
    inputPlaceholder: "type a command (try: help, ls, cat reforgeon, play rpg, neofetch)...",
    helpTitle: "AVAILABLE COMMANDS",
    helpSections: {
      explore: "EXPLORE & PROJECTS",
      play: "PLAYABLE RPG (CLI-Turn-Based-RPG-Game v1.9.1)",
      visuals: "VISUALS, AUDIO & PREFERENCES",
      secrets: "UNIX CLASSICS & SECRETS",
    },
    helpFooter: "Tip: Every project name and command chip is clickable. Try `ls rust`, `cat vukem`, or `play rpg`.",
    whoamiTitle: "ALEX GALHARDO — SYSTEMS & LOCAL-FIRST ENGINEER",
    whoamiEthos: [
      "Builds local-first native software, Rust & Go engines, full-stack frameworks, and didactic polyglot systems.",
      "Prefers zero-bloat architectures, explicit contracts, standard libraries, and reproducible tests over hype.",
      "Ships openly on GitHub (30 public repos, 543 followers, 1,284+ stars on computer-science-fundamentals).",
    ],
    stackTitle: "AGGREGATE CODEBASE TELEMETRY (11 OPEN-SOURCE REPOS)",
    stackFooter: "Measured directly from live repository language byte counts across all 11 featured projects.",
    contactTitle: "LINKS & CONTACT",
    hireLines: [
      "STATUS: Open to high-craft systems, backend (Go / Rust), full-stack TypeScript, and developer-tooling work.",
      "FOCUS: Local-first desktop apps, high-throughput services, compilers/emulation, and developer frameworks.",
      "REACH: Inspect the source code first — every repository below reflects real production engineering habits.",
    ],
    lsTitle: "OPEN SOURCE REPOSITORIES (11)",
    lsFiltered: (filter, count) => `REPOSITORIES MATCHING "${filter}" (${count})`,
    lsEmpty: (filter) => `No repositories matched "${filter}". Try: ls rust | ls go | ls ts | ls c | ls desktop`,
    lsClickHint: "Click any repo name to inspect (`cat <repo>`), or run `ls <rust|go|ts|c|systems|desktop|frameworks|tools|education>`.",
    catNotFound: (query) => `cat: '${query}': repository not found. Run 'ls' to list all 11 repositories.`,
    catHighlights: "ARCHITECTURE HIGHLIGHTS",
    catStack: "STACK",
    catLanguages: "LANGUAGE MIX",
    catQuickCmd: "QUICK START",
    catCopied: "copied",
    openGithub: "Open GitHub",
    openSite: "Live Site",
    playRpgCta: "Play RPG Now",
    unknownCommand: (cmd) => `sh: command not found: ${cmd}. Type 'help' or click a command below.`,
    langSwitched: "Language switched to English (EN). RPG engine locale synced.",
    themeSwitched: (theme) => `Theme set to '${theme}'.`,
    themeInvalid: "Available themes: phosphor | amber | ice | paper",
    soundSwitched: (on) => (on ? "Retro Web Audio synth enabled (ON)." : "Retro Web Audio synth muted (OFF)."),
    crtSwitched: (on) => (on ? "CRT phosphor scanlines enabled." : "CRT scanlines disabled."),
    matrixSwitched: (on) => (on ? "Matrix phosphor rain activated on ambient canvas." : "Matrix rain stopped."),
    mode3dUpdated: (mode) => `3D ambient telemetry set to '${mode}'.`,
    glitchDone: "Signal recalibrated.",
    exitRefused: "There is no escape from the shell. Try `play rpg` or `achievements` instead.",
    coffeeLines: [
      "Brewing fresh dark roast pour-over...",
      "  ( (     94°C · V60 · 18g -> 300ml",
      "   ) )    STATUS: Optimal systems engineering fuel acquired.",
      " ........",
      " |      |]",
      " \\      /",
      "  `----'",
    ],
    secretLines: [
      "CLASSIFIED SIGNAL INTERCEPTED:",
      "  1. Try the Konami Code anywhere on the keyboard: ↑ ↑ ↓ ↓ ← → ← → B A",
      "  2. Dare to run `sudo rm -rf /` or get trapped inside `vim`.",
      "  3. Play `play rpg` — it's the real TypeScript engine ported from Alex's 9-language RPG monorepo!",
      "  4. Check `achievements` to track all 8 hidden terminal badges.",
    ],
    konamiLines: [
      "★ ★ ★  KONAMI OVERDRIVE UNLOCKED  ★ ★ ★",
      "30 extra lives granted. Zero-allocation mode engaged. Phosphor resonance at 100%.",
    ],
    sudoPanicTitle: "KERNEL PANIC — NOT SYNCING: Attempted to unlink /dev/portfolio",
    sudoRecovered: "Just kidding. Root filesystem is read-only static HTML on GitHub Pages. Nice try.",
    vimHeader: "VIM — Vi IMproved 9.1 (trapped-in-browser edition)",
    vimHint: "You are trapped in Vim! Type `:q!` and press Enter to escape (or press Ctrl+C / click Escape).",
    vimEscaped: "You escaped Vim alive! Most engineers spend years in there.",
    vimEscapeBtn: ":q! Escape Vim",
    rpgLoading: "Loading CLI-Turn-Based-RPG-Game v1.9.1 engine + shared game data...",
    rpgExited: "Returned to shell. Any active RPG run is safely saved in localStorage (`rpg continue` to resume).",
    rpgNoSave: "No saved RPG run found in localStorage. Starting a new adventure instead...",
    rpgControlsHint: "Press option keys (1-9, 0, q, n/p) or click any button · Ctrl+C saves & returns to shell",
    rpgReturnShell: "Save & Exit to Shell",
    achievementsTitle: "TERMINAL ACHIEVEMENTS",
    achievementsUnlockedBanner: (name) => `ACHIEVEMENT UNLOCKED -> ${name}`,
    achievementsAllDone: "100% COMPLETION — You uncovered every secret in alex@galhardo!",
    quickCommands: [
      { cmd: "help", label: "help" },
      { cmd: "whoami", label: "whoami" },
      { cmd: "ls", label: "ls" },
      { cmd: "play rpg", label: "play rpg" },
      { cmd: "neofetch", label: "neofetch" },
      { cmd: "3d", label: "3d" },
      { cmd: "matrix", label: "matrix" },
      { cmd: "theme", label: "theme" },
      { cmd: "achievements", label: "badges" },
    ],
    statusMode: { shell: "SHELL", rpg: "RPG", vim: "VIM" },
  },
  pt: {
    bootLead: "Portfólio terminal interativo — 10 repositórios open-source, telemetria 3D ambiente e um RPG autêntico jogável.",
    bootHint: "Digite um comando ou clique em qualquer botão destacado abaixo para explorar.",
    bootSubhint: "Tab completa · ↑/↓ histórico · Ctrl+L limpa · Ctrl+C sai do modo · lang en para English",
    inputPlaceholder: "digite um comando (tente: help, ls, cat reforgeon, play rpg, neofetch)...",
    helpTitle: "COMANDOS DISPONÍVEIS",
    helpSections: {
      explore: "EXPLORAR & PROJETOS",
      play: "RPG JOGÁVEL (CLI-Turn-Based-RPG-Game v1.9.1)",
      visuals: "VISUAIS, ÁUDIO & PREFERÊNCIAS",
      secrets: "CLÁSSICOS UNIX & SEGREDOS",
    },
    helpFooter: "Dica: Todos os nomes de projetos e comandos são clicáveis. Tente `ls rust`, `cat vukem` ou `play rpg`.",
    whoamiTitle: "ALEX GALHARDO — ENGENHEIRO DE SISTEMAS & LOCAL-FIRST",
    whoamiEthos: [
      "Constrói software nativo local-first, motores em Rust & Go, frameworks full-stack e sistemas poliglotas didáticos.",
      "Prefere arquiteturas enxutas, contratos explícitos, bibliotecas padrão e testes reprodutíveis em vez de hype.",
      "Publica abertamente no GitHub (30 repos públicos, 543 seguidores, 1.284+ estrelas em computer-science-fundamentals).",
    ],
    stackTitle: "TELEMETRIA AGREGADA DE CÓDIGO (11 REPOSITÓRIOS OPEN-SOURCE)",
    stackFooter: "Medido diretamente pela contagem real de bytes por linguagem nos 11 projetos em destaque.",
    contactTitle: "LINKS & CONTATO",
    hireLines: [
      "STATUS: Aberto a projetos de alto nível em sistemas, backend (Go / Rust), TypeScript full-stack e developer tools.",
      "FOCO: Aplicações desktop local-first, serviços de alto throughput, compiladores/emulação e frameworks.",
      "CONTATO: Inspecione o código-fonte primeiro — cada repositório reflete disciplina real de engenharia.",
    ],
    lsTitle: "REPOSITÓRIOS OPEN SOURCE (11)",
    lsFiltered: (filter, count) => `REPOSITÓRIOS CORRESPONDENTES A "${filter}" (${count})`,
    lsEmpty: (filter) => `Nenhum repositório corresponde a "${filter}". Tente: ls rust | ls go | ls ts | ls c | ls desktop`,
    lsClickHint: "Clique em qualquer projeto para inspecionar (`cat <repo>`), ou rode `ls <rust|go|ts|c|systems|desktop|frameworks|tools|education>`.",
    catNotFound: (query) => `cat: '${query}': repositório não encontrado. Rode 'ls' para ver os 11 repositórios.`,
    catHighlights: "DESTAQUES DE ARQUITETURA",
    catStack: "STACK",
    catLanguages: "LINGUAGENS",
    catQuickCmd: "INÍCIO RÁPIDO",
    catCopied: "copiado",
    openGithub: "Abrir GitHub",
    openSite: "Site Oficial",
    playRpgCta: "Jogar RPG Agora",
    unknownCommand: (cmd) => `sh: comando não encontrado: ${cmd}. Digite 'help' ou clique em um comando abaixo.`,
    langSwitched: "Idioma alterado para Português (PT-BR). Motor do RPG sincronizado.",
    themeSwitched: (theme) => `Tema definido para '${theme}'.`,
    themeInvalid: "Temas disponíveis: phosphor | amber | ice | paper",
    soundSwitched: (on) => (on ? "Sintetizador retrô Web Audio ativado (ON)." : "Sintetizador retrô Web Audio silenciado (OFF)."),
    crtSwitched: (on) => (on ? "Scanlines CRT ativadas." : "Scanlines CRT desativadas."),
    matrixSwitched: (on) => (on ? "Chuva Matrix fosforosa ativada no canvas ambiente." : "Chuva Matrix desativada."),
    mode3dUpdated: (mode) => `Telemetria 3D ambiente definida para '${mode}'.`,
    glitchDone: "Sinal recalibrado.",
    exitRefused: "Não há escapatória do shell. Experimente `play rpg` ou `achievements`.",
    coffeeLines: [
      "Passando um café especial fresquinho...",
      "  ( (     94°C · V60 · 18g -> 300ml",
      "   ) )    STATUS: Combustível ideal de engenharia de sistemas adquirido.",
      " ........",
      " |      |]",
      " \\      /",
      "  `----'",
    ],
    secretLines: [
      "SINAL CONFIDENCIAL INTERCEPTADO:",
      "  1. Digite o Konami Code no teclado: ↑ ↑ ↓ ↓ ← → ← → B A",
      "  2. Encare o comando `sudo rm -rf /` ou fique preso dentro do `vim`.",
      "  3. Rode `play rpg` — é o motor real em TypeScript portado do monorepo RPG de 9 linguagens do Alex!",
      "  4. Use `achievements` para acompanhar todas as 8 conquistas escondidas.",
    ],
    konamiLines: [
      "★ ★ ★  KONAMI OVERDRIVE DESBLOQUEADO  ★ ★ ★",
      "30 vidas extras concedidas. Modo zero-allocation ativado. Ressonância fósforo em 100%.",
    ],
    sudoPanicTitle: "KERNEL PANIC — NOT SYNCING: Tentativa de remover /dev/portfolio",
    sudoRecovered: "Brincadeira. O sistema de arquivos raiz é HTML estático somente-leitura no GitHub Pages. Boa tentativa.",
    vimHeader: "VIM — Vi IMproved 9.1 (edição preso-no-navegador)",
    vimHint: "Você ficou preso no Vim! Digite `:q!` e pressione Enter para escapar (ou Ctrl+C / clique em Escapar).",
    vimEscaped: "Você escapou do Vim com vida! Muitos engenheiros passam anos presos lá.",
    vimEscapeBtn: ":q! Escapar do Vim",
    rpgLoading: "Carregando motor CLI-Turn-Based-RPG-Game v1.9.1 + dados compartilhados...",
    rpgExited: "De volta ao shell. Qualquer partida ativa do RPG está salva no localStorage (`rpg continue` para continuar).",
    rpgNoSave: "Nenhum save de RPG encontrado no localStorage. Iniciando uma nova aventura...",
    rpgControlsHint: "Pressione as teclas das opções (1-9, 0, q, n/p) ou clique nos botões · Ctrl+C salva e volta ao shell",
    rpgReturnShell: "Salvar e Voltar ao Shell",
    achievementsTitle: "CONQUISTAS DO TERMINAL",
    achievementsUnlockedBanner: (name) => `CONQUISTA DESBLOQUEADA -> ${name}`,
    achievementsAllDone: "100% COMPLETO — Você descobriu todos os segredos de alex@galhardo!",
    quickCommands: [
      { cmd: "help", label: "help" },
      { cmd: "whoami", label: "whoami" },
      { cmd: "ls", label: "ls" },
      { cmd: "play rpg", label: "play rpg" },
      { cmd: "neofetch", label: "neofetch" },
      { cmd: "3d", label: "3d" },
      { cmd: "matrix", label: "matrix" },
      { cmd: "theme", label: "theme" },
      { cmd: "achievements", label: "badges" },
    ],
    statusMode: { shell: "SHELL", rpg: "RPG", vim: "VIM" },
  },
};
