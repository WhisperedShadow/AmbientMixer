import { Audio } from "expo-av";
import * as KeepAwake from "expo-keep-awake";

class AudioService {
  constructor() {
    this.soundObjects = {};
    this.isPlaying = false;
  }

  async initializeAudio() {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        staysActiveInBackground: true,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: true,
        playThroughEarpieceAndroid: false,
      });
    } catch (error) {
      console.error("Error setting audio mode:", error);
    }
  }

  async loadSound(id, requirePath) {
    try {
      const { sound } = await Audio.Sound.createAsync(requirePath, {
        isLooping: true,
        volume: 0.5,
        shouldCorrectPitch: true,
      });

      // Wait for the sound to be fully loaded
      await new Promise((resolve) => {
        const checkLoaded = () => {
          if (sound._loaded === true) {
            resolve();
          } else {
            setTimeout(checkLoaded, 50);
          }
        };
        setTimeout(resolve, 300);
        checkLoaded();
      });

      this.soundObjects[id] = sound;
      console.log(`✅ Loaded sound: ${id}`);
      return sound;
    } catch (error) {
      console.error(`❌ Error loading sound ${id}:`, error);
      return null;
    }
  }

  async loadAllSounds(soundFiles) {
    await this.initializeAudio();
    const loadPromises = [];
    for (const [id, path] of Object.entries(soundFiles)) {
      loadPromises.push(this.loadSound(id, path));
    }
    await Promise.all(loadPromises);
    console.log(`Loaded ${Object.keys(this.soundObjects).length} sounds successfully`);
  }

  async updateVolume(id, volume, retryCount = 0) {
    const sound = this.soundObjects[id];
    if (!sound) {
      console.warn(`Sound ${id} not loaded yet`);
      return;
    }

    const MAX_RETRIES = 3;
    try {
      if (sound._loaded !== true) {
        if (retryCount < MAX_RETRIES) {
          console.warn(`Sound ${id} not ready, retry ${retryCount + 1}/${MAX_RETRIES}`);
          setTimeout(() => this.updateVolume(id, volume, retryCount + 1), 150);
        } else {
          console.warn(`Sound ${id} still not ready after ${MAX_RETRIES} retries, skipping`);
        }
        return;
      }
      await sound.setVolumeAsync(volume);
    } catch (error) {
      if (error.message?.includes("Player does not exist") && retryCount < MAX_RETRIES) {
        console.warn(`Retrying volume update for ${id}, attempt ${retryCount + 1}`);
        setTimeout(() => this.updateVolume(id, volume, retryCount + 1), 200);
      } else {
        console.error(`Error updating volume for ${id}:`, error);
      }
    }
  }

  async updateAllVolumes(volumes) {
    for (const [id, volume] of Object.entries(volumes)) {
      if (this.soundObjects[id]) {
        await this.updateVolume(id, volume);
        await new Promise(resolve => setTimeout(resolve, 5));
      }
    }
  }

  async playAll() {
    if (this.isPlaying) return;
    try {
      for (const sound of Object.values(this.soundObjects)) {
        await sound.playAsync();
        await new Promise(resolve => setTimeout(resolve, 10));
      }
      this.isPlaying = true;
      // Use the async method (preferred)
      if (typeof KeepAwake.activateKeepAwakeAsync === 'function') {
        await KeepAwake.activateKeepAwakeAsync();
      } else {
        // Fallback for older versions
        await KeepAwake.activateKeepAwake();
      }
    } catch (error) {
      console.error("Error playing sounds:", error);
      this.isPlaying = false;
    }
  }

  async pauseAll() {
    try {
      for (const sound of Object.values(this.soundObjects)) {
        await sound.pauseAsync();
      }
      this.isPlaying = false;
      // Use the async method (preferred)
      if (typeof KeepAwake.deactivateKeepAwakeAsync === 'function') {
        await KeepAwake.deactivateKeepAwakeAsync();
      } else {
        // Fallback for older versions
        await KeepAwake.deactivateKeepAwake();
      }
    } catch (error) {
      console.error("Error pausing sounds:", error);
    }
  }

  async cleanup() {
    for (const sound of Object.values(this.soundObjects)) {
      try {
        await sound.unloadAsync();
      } catch (error) {
        console.error("Error unloading sound:", error);
      }
    }
    this.soundObjects = {};
    this.isPlaying = false;
  }
}

export default new AudioService();