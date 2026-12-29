import achievements from "../shared/data/achievements.json";
import affixes from "../shared/data/affixes.json";
import balance from "../shared/data/balance.json";
import bosses from "../shared/data/bosses.json";
import families from "../shared/data/families.json";
import items from "../shared/data/items.json";
import monsters from "../shared/data/monsters.json";
import potions from "../shared/data/potions.json";
import spells from "../shared/data/spells.json";
import statuses from "../shared/data/statuses.json";
import vocations from "../shared/data/vocations.json";
import en from "../shared/i18n/en.json";
import ptBR from "../shared/i18n/pt-BR.json";
import { EMBEDDED_ART } from "../shared/art-data";

export interface SharedFiles {
	readonly data: Readonly<Record<string, unknown>>;
	readonly i18n: Readonly<Record<string, unknown>>;
}

export const EMBEDDED: SharedFiles = {
	data: { achievements, affixes, balance, bosses, families, items, monsters, potions, spells, statuses, vocations },
	i18n: { en, "pt-BR": ptBR },
};

export { EMBEDDED_ART };
