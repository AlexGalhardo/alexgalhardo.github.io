import { PROJECTS, type Project } from "../data/projects";

export type ThemeName = "phosphor" | "amber" | "ice" | "paper";
export type Ambient3DMode = "orbit" | "cube" | "nodes";

export const VALID_THEMES: readonly ThemeName[] = ["phosphor", "amber", "ice", "paper"];
export const VALID_3D_MODES: readonly Ambient3DMode[] = ["orbit", "cube", "nodes"];

export const BASE_COMMANDS: readonly string[] = [
  "help",
  "whoami",
  "about",
  "stack",
  "contact",
  "hire",
  "ls",
  "projects",
  "cat",
  "inspect",
  "open",
  "play",
  "rpg",
  "lang",
  "theme",
  "sound",
  "3d",
  "matrix",
  "crt",
  "glitch",
  "neofetch",
  "vim",
  "vi",
  "sudo",
  "git",
  "uname",
  "cowsay",
  "achievements",
  "badges",
  "secret",
  "coffee",
  "history",
  "pwd",
  "echo",
  "date",
  "clear",
  "cls",
  "exit",
];

export interface ParsedCommand {
  raw: string;
  cmd: string;
  args: string[];
  rest: string;
}

export function parseCommandLine(input: string): ParsedCommand {
  const trimmed = input.trim();
  if (!trimmed) return { raw: "", cmd: "", args: [], rest: "" };
  const parts = trimmed.split(/\s+/);
  const cmd = (parts[0] ?? "").toLowerCase();
  const args = parts.slice(1);
  const rest = trimmed.slice(parts[0]?.length ?? 0).trim();
  return { raw: trimmed, cmd, args, rest };
}

export function filterProjects(filter: string): Project[] {
  const q = filter.trim().toLowerCase();
  if (!q || q === "all") return [...PROJECTS];
  if (q === "ts" || q === "typescript") {
    return PROJECTS.filter((p) => p.primaryLangKey === "typescript" || "TypeScript" in p.languages);
  }
  if (q === "rust" || q === "rs") {
    return PROJECTS.filter((p) => p.primaryLangKey === "rust" || "Rust" in p.languages);
  }
  if (q === "go" || q === "golang") {
    return PROJECTS.filter((p) => p.primaryLangKey === "go" || "Go" in p.languages);
  }
  if (q === "c" || q === "cpp" || q === "asm" || q === "assembly") {
    return PROJECTS.filter((p) => p.primaryLangKey === "c" || "C" in p.languages || "Assembly" in p.languages);
  }
  return PROJECTS.filter(
    (p) =>
      p.category.toLowerCase() === q ||
      p.categoryLabel.toLowerCase().includes(q) ||
      p.primaryLanguage.toLowerCase() === q ||
      p.stack.some((s) => s.toLowerCase().includes(q)),
  );
}

export function autocompleteInput(input: string): { completion: string; candidates: string[] } {
  const raw = input.trimStart();
  if (!raw) return { completion: "", candidates: [] };

  const hasSpace = raw.includes(" ");
  if (!hasSpace) {
    const prefix = raw.toLowerCase();
    const candidates = BASE_COMMANDS.filter((c) => c.startsWith(prefix));
    if (candidates.length === 1) return { completion: candidates[0] ?? "", candidates };
    if (candidates.length > 1) return { completion: longestCommonPrefix(candidates), candidates };
    return { completion: raw, candidates: [] };
  }

  const parsed = parseCommandLine(raw);
  const argPrefix = (raw.endsWith(" ") ? "" : (parsed.args[parsed.args.length - 1] ?? "")).toLowerCase();

  let pool: string[] = [];
  if (parsed.cmd === "cat" || parsed.cmd === "inspect" || parsed.cmd === "open") {
    pool = [...PROJECTS.map((p) => p.id), ...(parsed.cmd === "open" ? ["github", "jsr"] : []), "/etc/passwd"];
  } else if (parsed.cmd === "ls" || parsed.cmd === "projects") {
    pool = ["all", "rust", "go", "ts", "c", "systems", "desktop", "frameworks", "tools", "education"];
  } else if (parsed.cmd === "theme") {
    pool = [...VALID_THEMES];
  } else if (parsed.cmd === "lang") {
    pool = ["en", "pt"];
  } else if (parsed.cmd === "sound" || parsed.cmd === "matrix" || parsed.cmd === "crt") {
    pool = ["on", "off"];
  } else if (parsed.cmd === "3d") {
    pool = [...VALID_3D_MODES, "pause", "reset"];
  } else if (parsed.cmd === "play") {
    pool = ["rpg"];
  } else if (parsed.cmd === "rpg") {
    pool = ["continue", "new", "quit"];
  } else if (parsed.cmd === "git") {
    pool = ["log", "status"];
  } else if (parsed.cmd === "sudo") {
    pool = ["rm -rf /"];
  }

  const candidates = pool.filter((item) => item.toLowerCase().startsWith(argPrefix));
  if (candidates.length === 0) return { completion: raw, candidates: [] };
  const chosen = candidates.length === 1 ? (candidates[0] ?? "") : longestCommonPrefix(candidates);
  const baseParts = raw.endsWith(" ") ? parsed.args : parsed.args.slice(0, -1);
  const prefixStr = [parsed.cmd, ...baseParts].join(" ");
  return { completion: `${prefixStr} ${chosen}`, candidates };
}

function longestCommonPrefix(items: string[]): string {
  if (items.length === 0) return "";
  let prefix = items[0] ?? "";
  for (let i = 1; i < items.length; i++) {
    const current = items[i] ?? "";
    while (prefix && !current.startsWith(prefix)) {
      prefix = prefix.slice(0, -1);
    }
  }
  return prefix;
}

export function buildCowsay(message: string): string {
  const clean = (message.trim() || "Ship local-first software.").slice(0, 68);
  const borderTop = ` ${"_".repeat(clean.length + 2)}`;
  const borderBottom = ` ${"-".repeat(clean.length + 2)}`;
  return [
    borderTop,
    `< ${clean} >`,
    borderBottom,
    "        \\   ^__^",
    "         \\  (oo)\\_______",
    "            (__)\\       )\\/\\",
    "                ||----w |",
    "                ||     ||",
  ].join("\n");
}
