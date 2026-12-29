/** Entry point for the authentic client-side CLI-Turn-Based-RPG-Game (v1.9.1) port. */
import { ArtLibrary, frameFor } from "./infrastructure/art";
import { loadGameData } from "./infrastructure/data-loader";
import {
	BrowserHistoryRepository,
	BrowserProfileRepository,
	BrowserSaveRepository,
	getDefaultStorage,
	type KeyValueStorage,
	MemoryStorage,
	SettingsRepository,
	SystemClock,
} from "./infrastructure/repositories";
import { Controller, type ControllerOptions, type Services } from "./presentation/controller";

export const RPG_VERSION = "1.9.1";

export function createRpgServices(storage: KeyValueStorage = getDefaultStorage(), prefix = "ag-rpg-v1"): Services {
	return {
		data: loadGameData(),
		settings: new SettingsRepository(storage, prefix),
		repositories: {
			saves: new BrowserSaveRepository(storage, prefix),
			history: new BrowserHistoryRepository(storage, prefix),
			profile: new BrowserProfileRepository(storage, prefix),
		},
		clock: new SystemClock(),
		version: RPG_VERSION,
	};
}

export function createRpgController(options: ControllerOptions & { storage?: KeyValueStorage } = {}): {
	controller: Controller;
	art: ArtLibrary;
} {
	const services = createRpgServices(options.storage);
	const controller = new Controller(services, options);
	const art = new ArtLibrary();
	return { controller, art };
}

export { ArtLibrary, Controller, frameFor, loadGameData, MemoryStorage };
export type { BodyLine, MenuOption, MonsterView, PlayerView, Services, View } from "./presentation/controller";
export { bar, ELEMENT_COLORS, hpColor, RARITY_COLORS, STYLE_COLORS } from "./presentation/render";
