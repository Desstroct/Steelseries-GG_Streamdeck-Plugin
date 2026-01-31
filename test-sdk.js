// Test rapide du SDK steelseries-sonar-js
import { Sonar } from 'steelseries-sonar-js';

async function test() {
	console.log('Initializing Sonar SDK...');
	const sonar = await Sonar.init();
	console.log('Connected!');
	
	console.log('\n=== Getting volume data ===');
	const volumeData = await sonar.getVolumeData();
	console.log('Volume data:', JSON.stringify(volumeData, null, 2));
	
	console.log('\n=== Current game volume ===');
	if (volumeData.game) {
		console.log(`Game volume: ${volumeData.game.volume}`);
		console.log(`Game mute: ${volumeData.game.mute}`);
	}
	
	console.log('\n=== Setting game volume to 0.75 ===');
	const result = await sonar.setVolume('game', 0.75);
	console.log('setVolume result:', result);
	
	console.log('\n=== Getting volume data again ===');
	const volumeData2 = await sonar.getVolumeData();
	if (volumeData2.game) {
		console.log(`Game volume is now: ${volumeData2.game.volume}`);
	}
}

test().catch(console.error);
