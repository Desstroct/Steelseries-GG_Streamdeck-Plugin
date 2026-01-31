import { Sonar, Channel } from 'steelseries-sonar-js';

/**
 * Client API pour contrôler Steelseries Sonar
 * Utilise le SDK officiel steelseries-sonar-js
 */
export class SteelSeriesAPI {
	private sonar: Sonar | null = null;

	/**
	 * Découvre et initialise la connexion à Sonar
	 */
	async discover(): Promise<void> {
		try {
			this.sonar = await Sonar.init();
			console.log('Connected to Steelseries Sonar');
		} catch (error) {
			console.error('Failed to connect to Sonar:', error);
			throw error;
		}
	}

	/**
	 * Vérifie si l'API est connectée
	 */
	isConnected(): boolean {
		return this.sonar !== null;
	}

	/**
	 * Obtient le mode actuel
	 */
	async getMode(): Promise<'classic' | 'streamer'> {
		if (!this.sonar) {
			throw new Error('API not initialized');
		}
		const isStreamer = this.sonar.isStreamerMode();
		return isStreamer ? 'streamer' : 'classic';
	}

	/**
	 * Change le mode
	 */
	async setMode(mode: 'classic' | 'streamer'): Promise<void> {
		if (!this.sonar) {
			throw new Error('API not initialized');
		}
		await this.sonar.setStreamerMode(mode === 'streamer');
	}

	/**
	 * Obtient les données de volume
	 */
	async getVolumeData(): Promise<any> {
		if (!this.sonar) {
			throw new Error('API not initialized');
		}
		return await this.sonar.getVolumeData();
	}

	/**
	 * Change le volume d'un canal (volume: 0-100)
	 */
	async setVolume(channel: string, volume: number): Promise<void> {
		if (!this.sonar) {
			throw new Error('API not initialized');
		}
		
		// Le SDK attend un channel type spécifique
		const channelMap: Record<string, Channel> = {
			'master': 'master',
			'game': 'game',
			'chatRender': 'chatRender',
			'chat': 'chatRender',
			'media': 'media',
			'aux': 'aux',
			'chatCapture': 'chatCapture',
			'mic': 'chatCapture'
		};
		
		const sdkChannel = channelMap[channel] || channel as Channel;
		console.log(`[API] Calling sonar.setVolume(${sdkChannel}, ${volume})`);
		const result = await this.sonar.setVolume(sdkChannel, volume);
		console.log(`[API] sonar.setVolume result:`, result);
	}

	/**
	 * Toggle le mute d'un canal
	 */
	async setMute(channel: string, muted: boolean): Promise<void> {
		if (!this.sonar) {
			throw new Error('API not initialized');
		}
		
		const channelMap: Record<string, Channel> = {
			'master': 'master',
			'game': 'game',
			'chatRender': 'chatRender',
			'chat': 'chatRender',
			'media': 'media',
			'aux': 'aux',
			'chatCapture': 'chatCapture',
			'mic': 'chatCapture'
		};
		
		const sdkChannel = channelMap[channel] || channel as Channel;
		await this.sonar.muteChannel(sdkChannel, muted);
	}

	/**
	 * Obtient les données de ChatMix
	 */
	async getChatMix(): Promise<any> {
		if (!this.sonar) {
			throw new Error('API not initialized');
		}
		return await this.sonar.getChatMixData();
	}

	/**
	 * Change le ChatMix (balance: 0-100 où 0=100% game, 100=100% chat)
	 */
	async setChatMix(balance: number): Promise<void> {
		if (!this.sonar) {
			throw new Error('API not initialized');
		}
		
		// Convertir de 0-100 à -1..1 (-1 = 100% game, 1 = 100% chat)
		const normalizedBalance = (balance / 100) * 2 - 1;
		await this.sonar.setChatMix(normalizedBalance);
	}
}
