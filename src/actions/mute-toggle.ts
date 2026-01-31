import { action, KeyDownEvent, SingletonAction, WillAppearEvent } from "@elgato/streamdeck";
import { getSteelSeriesAPI } from "../utils/api-manager";

// Types pour les settings
type AudioDevice = "master" | "game" | "chatRender" | "media" | "aux" | "chatCapture";
type SonarMode = "classic" | "streamer";

/**
 * Action pour toggle le mute d'un canal audio Sonar
 */
@action({ UUID: "com.desstroct.steelseries-gg.mute" })
export class MuteToggle extends SingletonAction<MuteSettings> {
override async onWillAppear(ev: WillAppearEvent<MuteSettings>): Promise<void> {
const settings = ev.payload.settings;
settings.device ??= "game";
settings.mode ??= "classic";

await ev.action.setSettings(settings);
await this.refresh(ev.action, settings);
}

override async onKeyDown(ev: KeyDownEvent<MuteSettings>): Promise<void> {
const settings = ev.payload.settings;
const device = settings.device || "game";

try {
const api = await getSteelSeriesAPI();

// Obtenir l'état actuel
const volumeData = await api.getVolumeData();
if (!volumeData) {
await ev.action.showAlert();
return;
}

let currentMute = false;
try {
if (volumeData.devices && volumeData.devices[device] && volumeData.devices[device].classic) {
currentMute = volumeData.devices[device].classic.muted ?? false;
}
} catch (error) {
console.error("Failed to parse mute state:", error);
}

const newMute = !currentMute;

// Appliquer le changement
await api.setMute(device, newMute);
await ev.action.showOk();
settings.lastMute = newMute;
await ev.action.setSettings(settings);
await this.updateDisplay(ev.action, settings, newMute);
} catch (error) {
console.error("Error in MuteToggle:", error);
await ev.action.showAlert();
}
}

private async refresh(action: any, settings: MuteSettings): Promise<void> {
try {
const api = await getSteelSeriesAPI();
const device = settings.device || "game";

const volumeData = await api.getVolumeData();
if (!volumeData) {
await this.updateDisplay(action, settings, settings.lastMute ?? false);
return;
}

let currentMute = false;
try {
if (volumeData.devices && volumeData.devices[device] && volumeData.devices[device].classic) {
currentMute = volumeData.devices[device].classic.muted ?? false;
}
} catch (error) {
console.error("Failed to parse mute state:", error);
}

settings.lastMute = currentMute;
await action.setSettings(settings);
await this.updateDisplay(action, settings, currentMute);
} catch (error) {
console.error("Failed to refresh mute:", error);
await this.updateDisplay(action, settings, settings.lastMute ?? false);
}
}

private async updateDisplay(action: any, settings: MuteSettings, muted: boolean): Promise<void> {
const device = settings.device || "game";

const deviceNames: Record<string, string> = {
master: "Master",
game: "Game",
chatRender: "Chat",
media: "Media",
aux: "Aux",
chatCapture: "Mic"
};

const title = muted ? `🔇 ${deviceNames[device]}\nMuted` : `🔊 ${deviceNames[device]}\nUnmuted`;

await action.setTitle(title);
await action.setState(muted ? 1 : 0);
}
}

type MuteSettings = {
device?: AudioDevice;
mode?: SonarMode;
slider?: "streaming" | "monitoring";
lastMute?: boolean;
};
