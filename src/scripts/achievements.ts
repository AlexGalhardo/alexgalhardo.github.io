import type { ShellLang } from "../data/i18n";

export type AchievementId =
  | "first_command"
  | "rpg_started"
  | "rpg_victor"
  | "vim_escapee"
  | "sudo_survivor"
  | "matrix_walker"
  | "konami_master"
  | "coffee_break";

export interface AchievementDef {
  id: AchievementId;
  en: { name: string; hint: string };
  pt: { name: string; hint: string };
}

export const ACHIEVEMENTS: readonly AchievementDef[] = [
  {
    id: "first_command",
    en: { name: "Shell Initiate", hint: "Run your first command in the terminal." },
    pt: { name: "Iniciado no Shell", hint: "Execute seu primeiro comando no terminal." },
  },
  {
    id: "rpg_started",
    en: { name: "Dungeon Delver", hint: "Launch Alex's authentic RPG via `play rpg`." },
    pt: { name: "Explorador de Masmorras", hint: "Inicie o RPG autêntico do Alex com `play rpg`." },
  },
  {
    id: "rpg_victor",
    en: { name: "Monster Slayer", hint: "Win a combat encounter or slay a boss in the RPG." },
    pt: { name: "Caçador de Monstros", hint: "Vença uma batalha ou derrote um boss no RPG." },
  },
  {
    id: "vim_escapee",
    en: { name: "Vim Escapee", hint: "Enter `vim` and make it out alive." },
    pt: { name: "Sobrevivente do Vim", hint: "Entre no `vim` e consiga sair com vida." },
  },
  {
    id: "sudo_survivor",
    en: { name: "Kernel Survivor", hint: "Dare to run the most forbidden UNIX command." },
    pt: { name: "Sobrevivente do Kernel", hint: "Ouse executar o comando UNIX mais proibido." },
  },
  {
    id: "matrix_walker",
    en: { name: "Red Pill", hint: "Activate the green phosphor rain (`matrix on`)." },
    pt: { name: "Pílula Vermelha", hint: "Ative a chuva de fósforo (`matrix on`)." },
  },
  {
    id: "konami_master",
    en: { name: "Konami Master", hint: "Enter a legendary 10-key arcade sequence." },
    pt: { name: "Mestre Konami", hint: "Digite uma lendária sequência arcade de 10 teclas." },
  },
  {
    id: "coffee_break",
    en: { name: "Caffeinated", hint: "Take a break with `coffee` or uncover `secret`." },
    pt: { name: "Cafeinado", hint: "Faça uma pausa com `coffee` ou descubra `secret`." },
  },
];

const STORAGE_KEY = "ag-achievements-v1";

export class AchievementStore {
  private unlocked = new Set<AchievementId>();

  constructor() {
    this.load();
  }

  private load(): void {
    try {
      if (typeof localStorage === "undefined") return;
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        const validIds = new Set<string>(ACHIEVEMENTS.map((a) => a.id));
        for (const item of parsed) {
          if (typeof item === "string" && validIds.has(item)) {
            this.unlocked.add(item as AchievementId);
          }
        }
      }
    } catch {
      // Ignore storage errors
    }
  }

  private save(): void {
    try {
      if (typeof localStorage === "undefined") return;
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...this.unlocked]));
    } catch {
      // Ignore
    }
  }

  unlock(id: AchievementId): boolean {
    if (this.unlocked.has(id)) return false;
    this.unlocked.add(id);
    this.save();
    return true;
  }

  has(id: AchievementId): boolean {
    return this.unlocked.has(id);
  }

  count(): number {
    return this.unlocked.size;
  }

  total(): number {
    return ACHIEVEMENTS.length;
  }

  getLabel(id: AchievementId, lang: ShellLang): string {
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    return def ? def[lang].name : id;
  }
}
