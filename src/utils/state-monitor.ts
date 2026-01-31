import streamDeck from "@elgato/streamdeck";
import { getSteelSeriesAPI } from "./api-manager";

/**
 * Gestionnaire de monitoring pour mettre à jour les états en temps réel
 * Simplifié : chaque action peut s'abonner aux mises à jour dont elle a besoin
 */
class StateMonitor {
    private pollInterval: NodeJS.Timeout | null = null;
    private isRunning = false;
    private pollFrequency = 2000; // 2 secondes
    private callbacks: Array<() => Promise<void>> = [];

    /**
     * Démarre le monitoring
     */
    start(): void {
        if (this.isRunning) return;

        this.isRunning = true;
        streamDeck.logger.info("State monitoring started");

        this.pollInterval = setInterval(() => {
            this.updateAllStates();
        }, this.pollFrequency);
    }

    /**
     * Arrête le monitoring
     */
    stop(): void {
        if (!this.isRunning) return;

        if (this.pollInterval) {
            clearInterval(this.pollInterval);
            this.pollInterval = null;
        }

        this.isRunning = false;
        streamDeck.logger.info("State monitoring stopped");
    }

    /**
     * Enregistre un callback pour les mises à jour périodiques
     */
    subscribe(callback: () => Promise<void>): void {
        this.callbacks.push(callback);
    }

    /**
     * Supprime un callback
     */
    unsubscribe(callback: () => Promise<void>): void {
        const index = this.callbacks.indexOf(callback);
        if (index > -1) {
            this.callbacks.splice(index, 1);
        }
    }

    /**
     * Met à jour tous les états
     */
    private async updateAllStates(): Promise<void> {
        try {
            const api = await getSteelSeriesAPI();

			// Exécuter tous les callbacks
			await Promise.all(this.callbacks.map(cb => cb().catch(err => {
				streamDeck.logger.error("Error in state monitor callback:", err);
			})));
		} catch (error) {
			streamDeck.logger.error("Error updating states:", error);
		}

        if (this.isRunning) {
            this.stop();
            this.start();
        }
    }
}

// Instance globale
export const stateMonitor = new StateMonitor();

/**
 * Démarre le monitoring automatiquement
 */
export function startMonitoring(): void {
    stateMonitor.start();
}

/**
 * Arrête le monitoring
 */
export function stopMonitoring(): void {
    stateMonitor.stop();
}
