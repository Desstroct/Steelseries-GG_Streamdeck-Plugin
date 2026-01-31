import { action, DialDownEvent, DialRotateEvent, KeyDownEvent, SingletonAction, WillAppearEvent, WillDisappearEvent } from "@elgato/streamdeck";
import { getSteelSeriesAPI } from "../utils/api-manager";

// Types pour les settings
type AudioDevice = "master" | "game" | "chatRender" | "media" | "aux" | "chatCapture";
type SonarMode = "classic" | "streamer";
type VolumeAction = "increase" | "decrease" | "set";

/**
 * Action pour contrôler le volume d'un canal audio Sonar
 */
@action({ UUID: "com.desstroct.steelseries-gg.volume" })
export class VolumeControl extends SingletonAction<VolumeSettings> {
 private refreshIntervals = new Map<string, NodeJS.Timeout>();

 override async onWillAppear(ev: WillAppearEvent<VolumeSettings>): Promise<void> {
  const settings = ev.payload.settings;
  settings.device ??= "game";
  settings.action ??= "increase";
  settings.step ??= 5;
  settings.mode ??= "classic";

  await ev.action.setSettings(settings);
  await this.refreshAndDisplay(ev.action, settings);

  const contextId = ev.action.id;
  const interval = setInterval(() => {
   this.refreshAndDisplay(ev.action, settings).catch(console.error);
  }, 1000);
  this.refreshIntervals.set(contextId, interval);
 }

 override async onWillDisappear(ev: WillDisappearEvent<VolumeSettings>): Promise<void> {
  const contextId = ev.action.id;
  const interval = this.refreshIntervals.get(contextId);
  if (interval) {
   clearInterval(interval);
   this.refreshIntervals.delete(contextId);
  }
 }

 override async onKeyDown(ev: KeyDownEvent<VolumeSettings>): Promise<void> {
  const settings = ev.payload.settings;
  const device = settings.device || "game";
  const action = settings.action || "increase";
  const step = settings.step ?? 5;
  const targetVolume = settings.targetVolume;

  try {
   const api = await getSteelSeriesAPI();
   const volumeData = await api.getVolumeData();
   if (!volumeData) {
    await ev.action.showAlert();
    return;
   }

   let currentVolume = 0.5;
   try {
    if (volumeData.devices && volumeData.devices[device] && volumeData.devices[device].classic) {
     currentVolume = volumeData.devices[device].classic.volume ?? 0.5;
    }
   } catch (error) {
    console.error("Failed to parse volume data:", error);
   }

   console.log(`[Volume] Current volume for ${device}: ${currentVolume}`);

   let newVolume = currentVolume;

   if (action === "increase") {
    newVolume = Math.min(1.0, currentVolume + step / 100);
   } else if (action === "decrease") {
    newVolume = Math.max(0.0, currentVolume - step / 100);
   } else if (action === "set" && targetVolume !== undefined) {
    newVolume = targetVolume / 100;
   }

   newVolume = Math.max(0.0, Math.min(1.0, newVolume));

   console.log(`[Volume] Setting ${device} volume to: ${newVolume}`);
   await api.setVolume(device, newVolume);
   await ev.action.showOk();
   settings.lastVolume = newVolume;
   await ev.action.setSettings(settings);
   await this.updateDisplay(ev.action, settings, newVolume);
  } catch (error) {
   console.error("Error in VolumeControl:", error);
   await ev.action.showAlert();
  }
 }

 override async onDialRotate(ev: DialRotateEvent<VolumeSettings>): Promise<void> {
  const settings = ev.payload.settings;
  const device = settings.device || "game";
  const ticks = ev.payload.ticks;

  try {
   const api = await getSteelSeriesAPI();
   const volumeData = await api.getVolumeData();
   if (!volumeData) return;

   let currentVolume = 0.5;
   try {
    if (volumeData.devices && volumeData.devices[device] && volumeData.devices[device].classic) {
     currentVolume = volumeData.devices[device].classic.volume ?? 0.5;
    }
   } catch (error) {
    console.error("Failed to parse volume data:", error);
   }

   const newVolume = Math.max(0.0, Math.min(1.0, currentVolume + ticks * 0.01));

   console.log(`[Dial] Setting ${device} volume from ${currentVolume} to ${newVolume}`);

   await api.setVolume(device, newVolume);
   settings.lastVolume = newVolume;
   await ev.action.setSettings(settings);
   await this.updateDisplay(ev.action, settings, newVolume);
  } catch (error) {
   console.error("Error in dial rotate:", error);
  }
 }

 override async onDialDown(ev: DialDownEvent<VolumeSettings>): Promise<void> {
  const settings = ev.payload.settings;
  const device = settings.device || "game";

  try {
   const api = await getSteelSeriesAPI();

   const volumeData = await api.getVolumeData();
   if (!volumeData) return;

   let currentMute = false;
   try {
    if (volumeData.devices && volumeData.devices[device] && volumeData.devices[device].classic) {
     currentMute = volumeData.devices[device].classic.muted ?? false;
    }
   } catch (error) {
    console.error("Failed to parse mute state:", error);
   }

   const newMute = !currentMute;
   await api.setMute(device, newMute);
   await ev.action.showOk();
  } catch (error) {
   console.error("Error in dial press:", error);
  }
 }

 private async refreshAndDisplay(action: any, settings: VolumeSettings): Promise<void> {
  try {
   const api = await getSteelSeriesAPI();
   const device = settings.device || "game";

   const volumeData = await api.getVolumeData();
   if (!volumeData) {
    await this.updateDisplay(action, settings, settings.lastVolume);
    return;
   }

   let currentVolume = 0.5;
   try {
    if (volumeData.devices && volumeData.devices[device] && volumeData.devices[device].classic) {
     currentVolume = volumeData.devices[device].classic.volume ?? 0.5;
    }
   } catch (error) {
    console.error("Failed to parse volume data:", error);
   }

   settings.lastVolume = currentVolume;
   await action.setSettings(settings);
   await this.updateDisplay(action, settings, currentVolume);
  } catch (error) {
   console.error("Failed to refresh volume:", error);
   await this.updateDisplay(action, settings, settings.lastVolume);
  }
 }

 private async updateDisplay(action: any, settings: VolumeSettings, volume?: number): Promise<void> {
  const device = settings.device || "game";
  const actionType = settings.action || "increase";
  const volumePct = volume !== undefined
   ? Math.round(volume * 100)
   : (settings.lastVolume !== undefined ? Math.round(settings.lastVolume * 100) : "?");

  const deviceNames: Record<string, string> = {
   master: "Master",
   game: "Game",
   chatRender: "Chat",
   media: "Media",
   aux: "Aux",
   chatCapture: "Mic"
  };

  const actionSymbols: Record<string, string> = {
   increase: "🔊",
   decrease: "🔉",
   set: "🎚️"
  };

  const title = `${actionSymbols[actionType]} ${deviceNames[device]}\n${volumePct}%`;

  await action.setTitle(title);

  if (action.setFeedback) {
   try {
    await action.setFeedback({
     value: typeof volumePct === "number" ? volumePct : 0
    });
   } catch (error) {
    console.error("Failed to set feedback:", error);
   }
  }
 }
}

type VolumeSettings = {
 device?: AudioDevice;
 action?: VolumeAction;
 step?: number;
 targetVolume?: number;
 mode?: SonarMode;
 slider?: "streaming" | "monitoring";
 lastVolume?: number;
};
