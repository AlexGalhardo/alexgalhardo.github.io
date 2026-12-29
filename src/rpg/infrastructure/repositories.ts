/** Browser localStorage (with safe in-memory fallback for tests/SSR) repositories for CLI-Turn-Based-RPG-Game. */
import type { Clock, HistoryRepository, ProfileRepository, SaveRepository } from "../application/ports";
import { Profile } from "../application/profile";
import {
	checkSchema,
	type RunRecord,
	runRecordFromJson,
	runRecordToJson,
	SaveGame,
	SCHEMA_VERSION,
} from "../application/save-game";
import { type JsonObject, type JsonValue, jsonBool, jsonInt, jsonObj, jsonStr } from "../domain/json-types";
import { SUPPORTED_LOCALES } from "./i18n";
import { migrateHistory, migrateProfile, migrateSave, migrateSettings } from "./migrations";

export const BATTLE_SPEEDS: readonly number[] = [1, 2];

export interface KeyValueStorage {
	getItem(key: string): string | null;
	setItem(key: string, value: string): void;
	removeItem(key: string): void;
}

export class MemoryStorage implements KeyValueStorage {
	readonly #map = new Map<string, string>();
	getItem(key: string): string | null {
		return this.#map.get(key) ?? null;
	}
	setItem(key: string, value: string): void {
		this.#map.set(key, value);
	}
	removeItem(key: string): void {
		this.#map.delete(key);
	}
}

export function getDefaultStorage(): KeyValueStorage {
	try {
		if (typeof globalThis !== "undefined" && "localStorage" in globalThis && globalThis.localStorage !== null) {
			const testKey = "__ag_rpg_probe__";
			globalThis.localStorage.setItem(testKey, "1");
			globalThis.localStorage.removeItem(testKey);
			return globalThis.localStorage;
		}
	} catch {
		// Fall back to memory storage when storage is disabled or unavailable
	}
	return new MemoryStorage();
}

function readJson(storage: KeyValueStorage, key: string): JsonValue | null {
	try {
		const raw = storage.getItem(key);
		if (raw === null) return null;
		return JSON.parse(raw) as JsonValue;
	} catch {
		return null;
	}
}

function writeJson(storage: KeyValueStorage, key: string, document: JsonValue): void {
	try {
		storage.setItem(key, JSON.stringify(document));
	} catch {
		// Ignore quota errors cleanly
	}
}

export class SystemClock implements Clock {
	now(): Date {
		return new Date();
	}
}

export interface Settings {
	readonly locale: string | null;
	readonly autoEquip: boolean;
	readonly battleSpeed: number;
}

export const DEFAULT_SETTINGS: Settings = { locale: null, autoEquip: false, battleSpeed: 1 };

export class SettingsRepository {
	readonly #key: string;

	constructor(
		private readonly storage: KeyValueStorage = getDefaultStorage(),
		prefix = "ag-rpg-v1",
	) {
		this.#key = `${prefix}:settings`;
	}

	load(): Settings {
		const raw = readJson(this.storage, this.#key);
		if (raw === null) return DEFAULT_SETTINGS;
		try {
			let data = jsonObj(raw);
			checkSchema(data, "settings.json");
			data = migrateSettings(data);
			const locale = data.locale === undefined ? null : jsonStr(data.locale);
			const speed = jsonInt(data.battleSpeed);
			return {
				locale: locale !== null && SUPPORTED_LOCALES.includes(locale) ? locale : null,
				autoEquip: jsonBool(data.autoEquip),
				battleSpeed: BATTLE_SPEEDS.includes(speed) ? speed : (BATTLE_SPEEDS[0] ?? 1),
			};
		} catch {
			return DEFAULT_SETTINGS;
		}
	}

	save(settings: Settings): void {
		const document: JsonObject = { schemaVersion: SCHEMA_VERSION };
		if (settings.locale !== null) document.locale = settings.locale;
		document.autoEquip = settings.autoEquip;
		document.battleSpeed = settings.battleSpeed;
		writeJson(this.storage, this.#key, document);
	}
}

export class BrowserSaveRepository implements SaveRepository {
	readonly #key: string;

	constructor(
		private readonly storage: KeyValueStorage = getDefaultStorage(),
		prefix = "ag-rpg-v1",
	) {
		this.#key = `${prefix}:save`;
	}

	load(): SaveGame | null {
		const raw = readJson(this.storage, this.#key);
		if (raw === null) return null;
		try {
			const document = jsonObj(raw);
			checkSchema(document, "save.json");
			return SaveGame.fromJson(migrateSave(document));
		} catch {
			return null;
		}
	}

	save(save: SaveGame): void {
		writeJson(this.storage, this.#key, save.toJson());
	}

	delete(): void {
		try {
			this.storage.removeItem(this.#key);
		} catch {
			// Ignore
		}
	}
}

export class BrowserHistoryRepository implements HistoryRepository {
	readonly #key: string;

	constructor(
		private readonly storage: KeyValueStorage = getDefaultStorage(),
		prefix = "ag-rpg-v1",
	) {
		this.#key = `${prefix}:history`;
	}

	add(record: RunRecord): void {
		const current = this.list();
		current.push(record);
		const trimmed = current.slice(-50);
		writeJson(
			this.storage,
			this.#key,
			trimmed.map((item) => runRecordToJson(item)),
		);
	}

	list(): RunRecord[] {
		const raw = readJson(this.storage, this.#key);
		if (!Array.isArray(raw)) return [];
		const records: RunRecord[] = [];
		for (const item of raw) {
			try {
				const document = jsonObj(item);
				checkSchema(document, "history record");
				records.push(runRecordFromJson(migrateHistory(document)));
			} catch {
				// Skip malformed entries
			}
		}
		return records;
	}
}

export class BrowserProfileRepository implements ProfileRepository {
	readonly #key: string;

	constructor(
		private readonly storage: KeyValueStorage = getDefaultStorage(),
		prefix = "ag-rpg-v1",
	) {
		this.#key = `${prefix}:profile`;
	}

	load(): Profile {
		const raw = readJson(this.storage, this.#key);
		if (raw === null) return new Profile();
		try {
			const data = jsonObj(raw);
			checkSchema(data, "profile.json");
			return Profile.fromJson(migrateProfile(data));
		} catch {
			return new Profile();
		}
	}

	save(profile: Profile): void {
		writeJson(this.storage, this.#key, profile.toJson());
	}
}
