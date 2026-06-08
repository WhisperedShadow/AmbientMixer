// services/notificationService.js
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

class NotificationService {
  constructor() {
    this.responseListener = null;
  }

  async initialize() {
    // Request permissions
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      console.log('Notification permissions not granted');
      return;
    }

    // Configure notification handler for foreground
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        // For iOS & Android: show as banner (heads-up)
        shouldShowBanner: true,
        // For Android notification list (notification drawer)
        shouldShowList: true,
        // Play sound? (false to keep silent)
        shouldPlaySound: false,
        // Should set badge number? (false to keep as is)
        shouldSetBadge: false,
      }),
    });

    // Define notification category with actions
    await Notifications.setNotificationCategoryAsync('playback', [
      {
        identifier: 'PLAY',
        buttonTitle: 'Play',
        options: {
          opensAppToForeground: false,
        },
      },
      {
        identifier: 'PAUSE',
        buttonTitle: 'Pause',
        options: {
          opensAppToForeground: false,
        },
      },
    ]);
  }

  async showPlayingNotification() {
    await this.cancelNotification();
    
    await Notifications.scheduleNotificationAsync({
      identifier: 'ambient-player',
      content: {
        title: 'Ambient Sound Mixer',
        body: '🎵 Now playing your ambient mix',
        data: { playing: true },
        categoryIdentifier: 'playback',
        priority: Notifications.AndroidNotificationPriority.HIGH,
        sound: false, // silent notification
      },
      trigger: null, // Show immediately
    });
  }

  async showPausedNotification() {
    await this.cancelNotification();
    
    await Notifications.scheduleNotificationAsync({
      identifier: 'ambient-player',
      content: {
        title: 'Ambient Sound Mixer',
        body: '⏸️ Playback paused - Tap Play to resume',
        data: { playing: false },
        categoryIdentifier: 'playback',
        priority: Notifications.AndroidNotificationPriority.HIGH,
        sound: false,
      },
      trigger: null,
    });
  }

  async cancelNotification() {
    await Notifications.cancelScheduledNotificationAsync('ambient-player');
    await Notifications.dismissNotificationAsync('ambient-player');
  }

  addListener(callback) {
    // Remove existing listener if any
    if (this.responseListener) {
      this.responseListener.remove();
    }
    
    this.responseListener = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const actionId = response.actionIdentifier;
        if (actionId === 'PLAY' || actionId === 'PAUSE') {
          callback(actionId);
        }
      }
    );
  }

  removeListener() {
    if (this.responseListener) {
      this.responseListener.remove();
      this.responseListener = null;
    }
  }
}

export default new NotificationService();