import { 
	action, 
	KeyDownEvent, 
	SingletonAction, 
	WillAppearEvent 
} from "@elgato/streamdeck";
import { getSteelSeriesAPI } from "../utils/api-manager";

/**
 * Action pour changer de configuration audio Sonar
 */
@action({ UUID: "com.desstroct.steelseries-gg.config-switcher" })
export class ConfigSwitcher extends SingletonAction<ConfigSettings> {
	private availableConfigs: Array<{id: string, name: string}> = [];

	/**
	 * Quand l'action apparaît
	 */
	override async onWillAppear(ev: WillAppearEvent<ConfigSettings>): Promise<void> {
		const settings = ev.payload.settings;
		
		await ev.action.setSettings(settings);
		await this.loadConfigs();
		await this.refreshState(ev.action, settings);
	}

	/**
	 * Quand on appuie sur la touche
	 */
	override async onKeyDown(ev: KeyDownEvent<ConfigSettings>): Promise<void> {
		const settings = ev.payload.settings;
		const mode = settings.mode || "cycle";

		try {
			const api = await getSteelSeriesAPI();

			if (mode === "cycle") {
				// Cycler entre les configs
				await this.cycleToNextConfig(api, ev.action, settings);
			} else if (mode === "specific" && settings.configId) {
				// Appliquer une config spécifique
				const success = await api.setConfig(settings.configId);
				
				if (success) {
					await ev.action.showOk();
					settings.currentConfigId = settings.configId;
					await ev.action.setSettings(settings);
					await this.updateDisplay(ev.action, settings);
				} else {
					await ev.action.showAlert();
				}
			}
		} catch (error) {
			console.error("Error in ConfigSwitcher:", error);
			await ev.action.showAlert();
		}
	}

	/**
	 * Charge la liste des configurations disponibles
	 */
	private async loadConfigs(): Promise<void> {
		try {
			const api = await getSteelSeriesAPI();
			const configs = await api.getConfigs();
			
			if (configs && Array.isArray(configs)) {
				this.availableConfigs = configs;
			}
		} catch (error) {
			console.error("Failed to load configs:", error);
		}
	}

	/**
	 * Passe à la config suivante
	 */
	private async cycleToNextConfig(api: any, action: any, settings: ConfigSettings): Promise<void> {
		if (this.availableConfigs.length === 0) {
			await action.showAlert();
			return;
		}

		// Obtenir la config actuelle
		const currentConfigId = await api.getSelectedConfig();
		
		// Trouver l'index de la config actuelle
		let currentIndex = this.availableConfigs.findIndex(c => c.id === currentConfigId);
		
		// Passer à la suivante
		const nextIndex = (currentIndex + 1) % this.availableConfigs.length;
		const nextConfig = this.availableConfigs[nextIndex];

		const success = await api.setConfig(nextConfig.id);
		
		if (success) {
			await action.showOk();
			settings.currentConfigId = nextConfig.id;
			settings.currentConfigName = nextConfig.name;
			await action.setSettings(settings);
			await this.updateDisplay(action, settings);
		} else {
			await action.showAlert();
		}
	}

	/**
	 * Rafraîchit l'état
	 */
	private async refreshState(action: any, settings: ConfigSettings): Promise<void> {
		try {
			const api = await getSteelSeriesAPI();
			const currentConfigId = await api.getSelectedConfig();
			
			if (currentConfigId) {
				const config = this.availableConfigs.find(c => c.id === currentConfigId);
				settings.currentConfigId = currentConfigId;
				settings.currentConfigName = config?.name || "Unknown";
				await action.setSettings(settings);
			}

			await this.updateDisplay(action, settings);
		} catch (error) {
			console.error("Failed to refresh config state:", error);
			await this.updateDisplay(action, settings);
		}
	}

	/**
	 * Met à jour l'affichage
	 */
	private async updateDisplay(action: any, settings: ConfigSettings): Promise<void> {
		const mode = settings.mode || "cycle";
		const configName = settings.currentConfigName || "Unknown";

		let title: string;
		
		if (mode === "cycle") {
			title = `🔄 Config\n${configName}`;
		} else {
			const targetName = settings.configName || configName;
			const isActive = settings.currentConfigId === settings.configId;
			title = `⚙️ ${targetName}${isActive ? "\n✓ ACTIVE" : ""}`;
		}

		await action.setTitle(title);
	}
}

/**
 * Paramètres pour ConfigSwitcher
 */
type ConfigSettings = {
	mode?: "cycle" | "specific";
	configId?: string;
	configName?: string;
	currentConfigId?: string;
	currentConfigName?: string;
};
