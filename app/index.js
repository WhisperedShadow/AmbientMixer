import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  AppState,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import SoundControl from "./../components/SoundControl";
import AudioService from "./../services/audioService";
import NotificationService from "./../services/notificationService";

export default function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const appState = useRef(AppState.currentState);

  const soundFiles = {
    alienShip: require("./../assets/sounds/alien-ship.mp3"),
    barnAnimals: require("./../assets/sounds/barn-animals.mp3"),
    beehive: require("./../assets/sounds/beehive.mp3"),
    campfire: require("./../assets/sounds/campfire.mp3"),
    carnival: require("./../assets/sounds/carnival.mp3"),
    casino: require("./../assets/sounds/casino.mp3"),
    churchBells: require("./../assets/sounds/church-bells.mp3"),
    coffeeShop: require("./../assets/sounds/coffee-shop.mp3"),
    construction: require("./../assets/sounds/construction.mp3"),
    coupleArguing: require("./../assets/sounds/couple-arguing.mp3"),
    crimeScene: require("./../assets/sounds/crime-scene.mp3"),
    dentist: require("./../assets/sounds/dentist.mp3"),
    dungeon: require("./../assets/sounds/dungeon.mp3"),
    fireworks: require("./../assets/sounds/fireworks.mp3"),
    forest: require("./../assets/sounds/forest.mp3"),
    highway: require("./../assets/sounds/highway.mp3"),
    hospital: require("./../assets/sounds/hospital.mp3"),
    lawnmower: require("./../assets/sounds/lawnmower.mp3"),
    lofiBeats: require("./../assets/sounds/lofi-beats.mp3"),
    marchingBand: require("./../assets/sounds/marching-band.mp3"),
    medievalBattle: require("./../assets/sounds/medieval-battle.mp3"),
    nuclearSiren: require("./../assets/sounds/nuclear-siren.mp3"),
    office: require("./../assets/sounds/office.mp3"),
    playground: require("./../assets/sounds/playground.mp3"),
    rain: require("./../assets/sounds/rain.mp3"),
    trainStation: require("./../assets/sounds/train-station.mp3"),
    volcano: require("./../assets/sounds/volcano.mp3"),
    waves: require("./../assets/sounds/waves.mp3"),
    wind: require("./../assets/sounds/wind.mp3"),
    zombies: require("./../assets/sounds/zombies.mp3"),
  };

  const createInitialVolumes = (sounds) => {
    const obj = {};
    Object.keys(sounds).forEach((key) => {
      obj[key] = 0;
    });
    return obj;
  };

  const [volumes, setVolumes] = useState(createInitialVolumes(soundFiles));

  const soundIcons = {
    alienShip: "👽",
    barnAnimals: "🐄",
    beehive: "🐝",
    campfire: "🔥",
    carnival: "🎡",
    casino: "🎰",
    churchBells: "🔔",
    coffeeShop: "☕",
    construction: "🚧",
    coupleArguing: "💢",
    crimeScene: "🚨",
    dentist: "🦷",
    dungeon: "🏰",
    fireworks: "🎆",
    forest: "🌲",
    highway: "🛣️",
    hospital: "🏥",
    lawnmower: "🚜",
    lofiBeats: "🎧",
    marchingBand: "🥁",
    medievalBattle: "⚔️",
    nuclearSiren: "☢️",
    office: "🏢",
    playground: "🛝",
    rain: "🌧️",
    trainStation: "🚉",
    volcano: "🌋",
    waves: "🌊",
    wind: "💨",
    zombies: "🧟",
  };

  useEffect(() => {
    initializeApp();
    setupAppStateListener();
    setupNotificationListener();
    NotificationService.initialize();

    return () => {
      AudioService.cleanup();
      NotificationService.cancelNotification();
    };
  }, []);

  const initializeApp = async () => {
    try {
      setIsLoading(true);
      await AudioService.loadAllSounds(soundFiles);
      // Increased delay to ensure all sounds are fully ready
      await new Promise((resolve) => setTimeout(resolve, 800));
      await AudioService.updateAllVolumes(volumes);
      setIsLoading(false);
    } catch (error) {
      console.error("Failed to initialize app:", error);
      setIsLoading(false);
    }
  };

  const setupAppStateListener = () => {
    const subscription = AppState.addEventListener("change", (nextAppState) => {
      if (
        appState.current.match(/inactive|background/) &&
        nextAppState === "active"
      ) {
        if (AudioService.isPlaying !== undefined) {
          setIsPlaying(AudioService.isPlaying);
        }
      }
      appState.current = nextAppState;
    });
    return () => subscription.remove();
  };

  const setupNotificationListener = () => {
    NotificationService.addListener(async (action) => {
      if (action === "PLAY") {
        if (!AudioService.isPlaying) {
          await AudioService.playAll();
          setIsPlaying(true);
          await NotificationService.showPlayingNotification();
        }
      } else if (action === "PAUSE") {
        if (AudioService.isPlaying) {
          await AudioService.pauseAll();
          setIsPlaying(false);
          await NotificationService.showPausedNotification();
        }
      }
    });
  };

  const handlePlayPause = async () => {
    if (isPlaying) {
      await AudioService.pauseAll();
      setIsPlaying(false);
      await NotificationService.showPausedNotification();
    } else {
      await AudioService.playAll();
      setIsPlaying(true);
      await NotificationService.showPlayingNotification();
    }
  };

  const handleVolumeChange = async (soundId, value) => {
    if (isLoading) return;
    const newVolumes = { ...volumes, [soundId]: value };
    setVolumes(newVolumes);
    await AudioService.updateVolume(soundId, value);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centered}>
          <Text style={styles.whiteText}>Loading sounds...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      <View style={styles.header}>
        <Text style={styles.title}>Ambient Sound Mixer</Text>
        <Text style={styles.subtitle}>Create your perfect atmosphere</Text>
      </View>

      <ScrollView style={styles.controlsContainer}>
        {Object.entries(soundFiles).map(([id]) => (
          <SoundControl
            key={id}
            name={id.charAt(0).toUpperCase() + id.slice(1)}
            volume={volumes[id]}
            onVolumeChange={(value) => handleVolumeChange(id, value)}
            icon={soundIcons[id]}
          />
        ))}
      </ScrollView>

      <View style={styles.bottomControls}>
        <TouchableOpacity
          style={[styles.playButton, isPlaying && styles.pauseButton]}
          onPress={handlePlayPause}
        >
          <Text style={styles.playButtonText}>
            {isPlaying ? "⏸️ Pause" : "▶️ Play"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  whiteText: {
    color: "#FFFFFF",
    fontSize: 18,
  },
  header: {
    padding: 20,
    backgroundColor: "#000000",
    borderBottomWidth: 2,
    borderBottomColor: "#FF6B35",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FFFFFF",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.7)",
    textAlign: "center",
    marginTop: 5,
  },
  controlsContainer: {
    flex: 1,
    padding: 15,
  },
  bottomControls: {
    padding: 15,
    backgroundColor: "#000000",
    borderTopWidth: 1,
    borderTopColor: "#222222",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    gap: 15,
  },
  playButton: {
    backgroundColor: "#FF6B35",
    paddingVertical: 15,
    paddingHorizontal: 40,
    borderRadius: 25,
    alignItems: "center",
    shadowColor: "#FF6B35",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  pauseButton: {
    backgroundColor: "#FF6B35",
  },
  playButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
});
