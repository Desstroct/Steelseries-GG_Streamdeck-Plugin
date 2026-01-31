import { 
	action, 
	DialDownEvent,
	DialRotateEvent,
	KeyDownEvent,
	SingletonAction,
	WillAppearEvent
} from "@elgato/streamdeck";
import { getSteelSeriesAPI } from "../utils/api-manager";

/**
 * Action pour contrôler ChatMix (balance Game/Chat)
 * Support encoder/dial pour ajustement précis
 */
@action({ UUID: "com.desstroct.steelseries-gg.chatmix" })
export class ChatMixControl extends SingletonAction<ChatMixSettings> {
	/**
	 * Quand l'action apparaît
	 */
	override async onWillAppear(ev: WillAppearEvent<ChatMixSettings>): Promise<void> {
		const settings = ev.payload.settings;
		settings.step ??= 0.1;

		await ev.action.setSettings(settings);
		await this.refreshState(ev.action, settings);
	}

	/**
	 * Rotation du dial/encoder
	 */
	override async onDialRotate(ev: DialRotateEvent<ChatMixSettings>): Promise<void> {
		const settings = ev.payload.settings;
		const ticks = ev.payload.ticks;
		const step = settings.step || 0.1;

		try {
			const api = await getSteelSeriesAPI();

			// Obtenir la balance actuelle
			const chatMixData = await api.getChatMix();
			if (!chatMixData) {
				await ev.action.showAlert();
				return;
			}

			// Calculer la nouvelle balance
			const currentBalance = chatMixData.balance;
			const newBalance = Math.max(-1.0, Math.min(1.0, currentBalance + (ticks * step)));

			// Appliquer
			await api.setChatMix(newBalance);
			settings.currentBalance = newBalance;
			await ev.action.setSettings(settings);
			await this.updateDisplay(ev.action, settings, newBalance);
		} catch (error) {
			console.error("Error in ChatMix dial rotate:", error);
			await ev.action.showAlert();
		}
	}

	/**
	 * Appui sur le bouton (reset à center)
	 */
	override async onKeyDown(ev: KeyDownEvent<ChatMixSettings>): Promise<void> {
		const settings = ev.payload.settings;
		const action = settings.buttonAction || "center";

		try {
			const api = await getSteelSeriesAPI();

			let targetBalance: number;

			switch (action) {
				case "center":
					targetBalance = 0.0; // Équilibré
					break;
				case "fullGame":
					targetBalance = 1.0; // Tout game
					break;
				case "fullChat":
					targetBalance = -1.0; // Tout chat
					break;
				default:
					targetBalance = 0.0;
			}

			await api.setChatMix(targetBalance);
			await ev.action.showOk();
			settings.currentBalance = targetBalance;
			await ev.action.setSettings(settings);
			await this.updateDisplay(ev.action, settings, targetBalance);
		} catch (error) {
			console.error("Error in ChatMix button press:", error);
			await ev.action.showAlert();
		}
	}

	/**
	 * Pression sur le dial
	 */
	override async onDialDown(ev: DialDownEvent<ChatMixSettings>): Promise<void> {
		// Reset to center when dial is pressed
		const settings = ev.payload.settings;

		try {
			const api = await getSteelSeriesAPI();
			await api.setChatMix(0.0);
			settings.currentBalance = 0.0;
			await ev.action.setSettings(settings);
			await this.updateDisplay(ev.action, settings, 0.0);
		} catch (error) {
			console.error("Error in ChatMix dial press:", error);
		}
	}

	/**
	 * Rafraîchit l'état depuis Sonar
	 */
	private async refreshState(action: any, settings: ChatMixSettings): Promise<void> {
		try {
			const api = await getSteelSeriesAPI();
			const chatMixData = await api.getChatMix();

			if (chatMixData) {
				settings.currentBalance = chatMixData.balance;
				await action.setSettings(settings);
				await this.updateDisplay(action, settings, chatMixData.balance);
			} else {
				await this.updateDisplay(action, settings, 0.0);
			}
		} catch (error) {
			console.error("Failed to refresh ChatMix state:", error);
			await this.updateDisplay(action, settings, 0.0);
		}
	}

	/**
	 * Met à jour l'affichage
	 */
	private async updateDisplay(action: any, settings: ChatMixSettings, balance: number): Promise<void> {
		// Balance: -1.0 (Chat) à 1.0 (Game)
		const percentage = Math.round(((balance + 1) / 2) * 100);

		let icon: string;
		let label: string;

		if (balance < -0.3) {
			icon = "💬"; // Plus vers Chat
			label = "CHAT";
		} else if (balance > 0.3) {
			icon = "🎮"; // Plus vers Game
			label = "GAME";
		} else {
			icon = "⚖️"; // Équilibré
			label = "BALANCED";
		}

		// Barre de progression visuelle
		const barLength = 10;
		const filled = Math.round((balance + 1) / 2 * barLength);
		const bar = "█".repeat(filled) + "░".repeat(barLength - filled);

		const title = `${icon} ChatMix\n${bar}\n${label} ${percentage}%`;

		await action.setTitle(title);

		// Pour les encoders, on peut aussi mettre à jour le feedback
		try {
			await action.setFeedback({
				value: percentage,
				indicator: {
					value: percentage
				}
			});
		} catch {
			// Feedback not supported on regular keys
		}
	}
}

/**
 * Paramètres pour ChatMixControl
 */
type ChatMixSettings = {
	step?: number; // Pas de rotation (0.05 à 0.2)
	buttonAction?: "center" | "fullGame" | "fullChat";
	currentBalance?: number;
};
