import { 
	action, 
	KeyDownEvent, 
	SingletonAction, 
	WillAppearEvent 
} from "@elgato/streamdeck";
import https from "https";
import fs from "fs";
import path from "path";

/**
 * Action pour déclencher un instant clip Steelseries Moments
 */
@action({ UUID: "com.desstroct.steelseries-gg.instant-clip" })
export class InstantClip extends SingletonAction<ClipSettings> {
	private gameSensePort: number | null = null;

	/**
	 * Quand l'action apparaît
	 */
	override async onWillAppear(ev: WillAppearEvent<ClipSettings>): Promise<void> {
		const settings = ev.payload.settings;
		settings.clipType ??= "instant";
		settings.eventName ??= "StreamDeck_Clip";
		
		await ev.action.setSettings(settings);
		await this.discoverGameSense();
		await this.updateDisplay(ev.action, settings);
	}

	/**
	 * Quand on appuie sur la touche
	 */
	override async onKeyDown(ev: KeyDownEvent<ClipSettings>): Promise<void> {
		const settings = ev.payload.settings;
		const clipType = settings.clipType || "instant";

		try {
			if (!this.gameSensePort) {
				await this.discoverGameSense();
				
				if (!this.gameSensePort) {
					await ev.action.showAlert();
					return;
				}
			}

			if (clipType === "instant") {
				// Déclencher un instant clip
				const success = await this.triggerInstantClip(settings);
				
				if (success) {
					await ev.action.showOk();
				} else {
					await ev.action.showAlert();
				}
			} else if (clipType === "marker") {
				// Ajouter un marker sur la timeline
				const success = await this.addTimelineMarker(settings);
				
				if (success) {
					await ev.action.showOk();
				} else {
					await ev.action.showAlert();
				}
			}
		} catch (error) {
			console.error("Error in InstantClip:", error);
			await ev.action.showAlert();
		}
	}

	/**
	 * Découvre le port GameSense
	 */
	private async discoverGameSense(): Promise<void> {
		try {
			const corePropsPath = path.join(
				process.env.PROGRAMDATA || "C:\\ProgramData",
				"SteelSeries",
				"SteelSeries Engine 3",
				"coreProps.json"
			);

			if (!fs.existsSync(corePropsPath)) {
				return;
			}

			const coreProps = JSON.parse(fs.readFileSync(corePropsPath, "utf-8"));
			
			// Le port GameSense est dans l'adresse
			if (coreProps.address) {
				const match = coreProps.address.match(/:(\d+)$/);
				if (match) {
					this.gameSensePort = parseInt(match[1]);
					console.log(`GameSense port discovered: ${this.gameSensePort}`);
				}
			}
		} catch (error) {
			console.error("Failed to discover GameSense port:", error);
		}
	}

	/**
	 * Déclenche un instant clip
	 */
	private async triggerInstantClip(settings: ClipSettings): Promise<boolean> {
		if (!this.gameSensePort) return false;

		const payload = {
			game: settings.gameName || "STREAMDECK",
			key: settings.eventName || "instant_clip"
		};

		return await this.sendGameSenseRequest("/autoclip", payload);
	}

	/**
	 * Ajoute un marker sur la timeline
	 */
	private async addTimelineMarker(settings: ClipSettings): Promise<boolean> {
		if (!this.gameSensePort) return false;

		// D'abord, enregistrer l'événement si ce n'est pas déjà fait
		await this.registerTimelineEvent(settings);

		// Puis déclencher l'événement
		const payload = {
			game: settings.gameName || "STREAMDECK",
			event: settings.eventName || "timeline_marker",
			data: {
				value: 1
			}
		};

		return await this.sendGameSenseRequest("/game_event", payload);
	}

	/**
	 * Enregistre un événement timeline
	 */
	private async registerTimelineEvent(settings: ClipSettings): Promise<void> {
		if (!this.gameSensePort) return;

		const payload = {
			game: settings.gameName || "STREAMDECK",
			events: [
				{
					event: settings.eventName || "timeline_marker",
					icon_id: settings.iconId || "STAR",
					previewable: 1
				}
			]
		};

		await this.sendGameSenseRequest("/register_timeline_events", payload);
	}

	/**
	 * Envoie une requête à GameSense
	 */
	private async sendGameSenseRequest(endpoint: string, payload: any): Promise<boolean> {
		if (!this.gameSensePort) return false;

		return new Promise((resolve) => {
			const data = JSON.stringify(payload);
			
			const options = {
				hostname: "127.0.0.1",
				port: this.gameSensePort,
				path: endpoint,
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					"Content-Length": data.length
				}
			};

			const req = https.request(options, (res) => {
				let responseData = "";
				res.on("data", (chunk) => (responseData += chunk));
				res.on("end", () => {
					resolve(res.statusCode === 200);
				});
			});

			req.on("error", (error) => {
				console.error("GameSense request error:", error);
				resolve(false);
			});

			req.write(data);
			req.end();
		});
	}

	/**
	 * Met à jour l'affichage
	 */
	private async updateDisplay(action: any, settings: ClipSettings): Promise<void> {
		const clipType = settings.clipType || "instant";
		
		let icon: string;
		let title: string;

		if (clipType === "instant") {
			icon = "📹";
			title = "Instant Clip";
		} else {
			icon = "⭐";
			title = "Timeline\nMarker";
		}

		await action.setTitle(`${icon}\n${title}`);
	}
}

/**
 * Paramètres pour InstantClip
 */
type ClipSettings = {
	clipType?: "instant" | "marker";
	gameName?: string;
	eventName?: string;
	iconId?: "DEATH" | "KILL" | "HEADSHOT" | "STAR" | "WIN" | "DEFAULT";
};
