import { action, KeyDownEvent, SingletonAction, WillAppearEvent } from "@elgato/streamdeck";
import { getSteelSeriesAPI } from "../utils/api-manager";

/**
 * Action pour basculer entre Classic et Streamer mode
 */
@action({ UUID: "com.desstroct.steelseries-gg.mode-toggle" })
export class ModeToggle extends SingletonAction<ModeSettings> {
override async onWillAppear(ev: WillAppearEvent<ModeSettings>): Promise<void> {
await this.refresh(ev.action, ev.payload.settings);
}

override async onKeyDown(ev: KeyDownEvent<ModeSettings>): Promise<void> {
try {
const api = await getSteelSeriesAPI();
const currentMode = await api.getMode();
const newMode = currentMode === "classic" ? "streamer" : "classic";

await api.setMode(newMode);
await ev.action.showOk();
ev.payload.settings.lastMode = newMode;
await ev.action.setSettings(ev.payload.settings);
await this.updateDisplay(ev.action, newMode);
} catch (error) {
console.error("Error in ModeToggle:", error);
await ev.action.showAlert();
}
}

private async refresh(action: any, settings: ModeSettings): Promise<void> {
try {
const api = await getSteelSeriesAPI();
const mode = await api.getMode();
settings.lastMode = mode;
await action.setSettings(settings);
await this.updateDisplay(action, mode);
} catch (error) {
console.error("Failed to refresh mode:", error);
await this.updateDisplay(action, settings.lastMode || "classic");
}
}

private async updateDisplay(action: any, mode: "classic" | "streamer"): Promise<void> {
const title = mode === "classic" ? "🎮 Classic\nMode" : "📡 Streamer\nMode";
await action.setTitle(title);
await action.setState(mode === "streamer" ? 1 : 0);
}
}

type ModeSettings = {
lastMode?: "classic" | "streamer";
};
