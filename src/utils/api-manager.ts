import streamDeck from "@elgato/streamdeck";
import { SteelSeriesAPI } from "../api/steelseries-api";

/**
 * Instance globale de l'API Steelseries
 */
let apiInstance: SteelSeriesAPI | null = null;
let connectionAttempts = 0;
const MAX_RETRY_ATTEMPTS = 3;
const RETRY_DELAY = 2000; // 2 secondes

/**
 * Obtient ou crée l'instance globale de l'API Steelseries
 * @param retryOnFail - Si true, réessaie la connexion en cas d'échec
 */
export async function getSteelSeriesAPI(retryOnFail = true): Promise<SteelSeriesAPI> {
if (!apiInstance) {
apiInstance = new SteelSeriesAPI();
const connected = await connectWithRetry(retryOnFail);

if (!connected) {
streamDeck.logger.warn("Failed to connect to Steelseries Sonar after all attempts");
throw new Error("Unable to connect to Steelseries Sonar. Please ensure SteelSeries GG is running.");
}
} else if (!apiInstance.isConnected()) {
// Tenter une reconnexion si déconnecté
await connectWithRetry(true);
}

return apiInstance;
}

/**
 * Tente de se connecter avec retry automatique
 */
async function connectWithRetry(shouldRetry: boolean): Promise<boolean> {
connectionAttempts = 0;

while (connectionAttempts < MAX_RETRY_ATTEMPTS) {
connectionAttempts++;

try {
streamDeck.logger.info(`Connection attempt ${connectionAttempts}/${MAX_RETRY_ATTEMPTS}`);
await apiInstance!.discover();
streamDeck.logger.info("Successfully connected to Steelseries Sonar");
connectionAttempts = 0;
return true;
} catch (error) {
streamDeck.logger.error(`Connection attempt ${connectionAttempts} failed:`, error);
}

if (!shouldRetry) {
break;
}

if (connectionAttempts < MAX_RETRY_ATTEMPTS) {
streamDeck.logger.info(`Retrying in ${RETRY_DELAY}ms...`);
await sleep(RETRY_DELAY);
}
}

return false;
}

/**
 * Délai asynchrone
 */
function sleep(ms: number): Promise<void> {
return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Réinitialise l'instance de l'API (utile pour forcer une reconnexion)
 */
export function resetSteelSeriesAPI(): void {
if (apiInstance) {
streamDeck.logger.info("Resetting SteelSeries API instance");
}
apiInstance = null;
connectionAttempts = 0;
}

/**
 * Vérifie si l'API est connectée
 */
export function isAPIConnected(): boolean {
return apiInstance?.isConnected() ?? false;
}

/**
 * Exécute une opération API avec gestion d'erreur et reconnexion automatique
 */
export async function withAPIConnection<T>(
operation: (api: SteelSeriesAPI) => Promise<T>,
fallbackValue?: T
): Promise<T> {
try {
const api = await getSteelSeriesAPI();
return await operation(api);
} catch (error) {
streamDeck.logger.error("API operation failed:", error);

if (fallbackValue !== undefined) {
return fallbackValue;
}

throw error;
}
}
