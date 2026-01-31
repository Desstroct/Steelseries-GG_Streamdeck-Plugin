import streamDeck from "@elgato/streamdeck";

import { IncrementCounter } from "./actions/increment-counter";
import { VolumeControl } from "./actions/volume-control";
import { MuteToggle } from "./actions/mute-toggle";
import { ChatMixControl } from "./actions/chatmix-control";
import { ModeToggle } from "./actions/mode-toggle";
import { ConfigSwitcher } from "./actions/config-switcher";
import { InstantClip } from "./actions/instant-clip";
import { startMonitoring } from "./utils/state-monitor";

// Enable trace logging for debugging
streamDeck.logger.setLevel("trace");

// Register actions
streamDeck.actions.registerAction(new IncrementCounter());
streamDeck.actions.registerAction(new VolumeControl());
streamDeck.actions.registerAction(new MuteToggle());
streamDeck.actions.registerAction(new ChatMixControl());
streamDeck.actions.registerAction(new ModeToggle());
streamDeck.actions.registerAction(new ConfigSwitcher());
streamDeck.actions.registerAction(new InstantClip());

// Start state monitoring
startMonitoring();

// Connect to Stream Deck
streamDeck.connect();
