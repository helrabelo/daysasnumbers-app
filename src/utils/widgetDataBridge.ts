import { Platform, NativeModules } from 'react-native';
import * as FileSystem from 'expo-file-system';
import { Perspective } from '../types/perspective';

// App Group identifier for iOS (must match in Swift widget)
export const IOS_APP_GROUP = 'group.com.helskyapps.daysasnumbers';

// Shared preferences key for Android
export const ANDROID_WIDGET_PREFS = 'daysasnumbers_widget_data';

// Data structure that widgets will read
export interface WidgetData {
  perspectiveId: string;
  title: string;
  subtitle: string;
  total: number;
  filled: number;
  colorFilled: string;
  colorEmpty: string;
  backgroundColor: string;
  textColor: string;
  lastUpdated: number;
}

// Default widget data when no perspective is selected
export const DEFAULT_WIDGET_DATA: WidgetData = {
  perspectiveId: '',
  title: 'DaysAsNumbers',
  subtitle: 'Select a perspective',
  total: 100,
  filled: 0,
  colorFilled: '#1A1A1A',
  colorEmpty: '#E5E5E5',
  backgroundColor: '#FFFFFF',
  textColor: '#1A1A1A',
  lastUpdated: Date.now(),
};

/**
 * Gets the file path for shared widget data (iOS App Groups)
 */
function getSharedDataPath(): string {
  if (Platform.OS === 'ios') {
    // For iOS, we use shared container via App Groups
    // This path will be accessible by both the app and widget extension
    return `${FileSystem.documentDirectory}../../../Shared/AppGroup/${IOS_APP_GROUP}/widget_data.json`;
  }
  // For Android, we use the document directory which can be read via ContentProvider
  return `${FileSystem.documentDirectory}widget_data.json`;
}

/**
 * Saves perspective data to shared storage for widgets to read
 */
export async function saveWidgetData(data: WidgetData): Promise<void> {
  try {
    const jsonData = JSON.stringify({ ...data, lastUpdated: Date.now() });

    if (Platform.OS === 'ios') {
      // iOS: Save to shared container
      // Note: This requires proper App Groups configuration in Xcode
      const path = getSharedDataPath();
      await FileSystem.writeAsStringAsync(path, jsonData, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      // Trigger widget refresh
      triggerWidgetRefresh();
    } else if (Platform.OS === 'android') {
      // Android: Save to SharedPreferences via native module
      // The AndroidWidget library provides SharedPreferences access
      const { SharedStorage } = NativeModules;
      if (SharedStorage?.setItem) {
        await SharedStorage.setItem(ANDROID_WIDGET_PREFS, jsonData, IOS_APP_GROUP);
      } else {
        // Fallback: save to file system
        await FileSystem.writeAsStringAsync(
          `${FileSystem.documentDirectory}widget_data.json`,
          jsonData
        );
      }

      // Trigger widget refresh
      triggerWidgetRefresh();
    }
  } catch (error) {
    console.error('Failed to save widget data:', error);
    throw error;
  }
}

/**
 * Reads current widget data from shared storage
 */
export async function loadWidgetData(): Promise<WidgetData | null> {
  try {
    if (Platform.OS === 'ios') {
      const path = getSharedDataPath();
      const fileInfo = await FileSystem.getInfoAsync(path);
      if (!fileInfo.exists) {
        return null;
      }
      const jsonData = await FileSystem.readAsStringAsync(path);
      return JSON.parse(jsonData);
    } else if (Platform.OS === 'android') {
      const { SharedStorage } = NativeModules;
      if (SharedStorage?.getItem) {
        const jsonData = await SharedStorage.getItem(ANDROID_WIDGET_PREFS, IOS_APP_GROUP);
        return jsonData ? JSON.parse(jsonData) : null;
      }
      // Fallback: read from file system
      const path = `${FileSystem.documentDirectory}widget_data.json`;
      const fileInfo = await FileSystem.getInfoAsync(path);
      if (!fileInfo.exists) {
        return null;
      }
      const jsonData = await FileSystem.readAsStringAsync(path);
      return JSON.parse(jsonData);
    }
    return null;
  } catch (error) {
    console.error('Failed to load widget data:', error);
    return null;
  }
}

/**
 * Converts a Perspective object to WidgetData format
 */
export function perspectiveToWidgetData(
  perspective: Perspective,
  isDarkMode: boolean = false
): WidgetData {
  return {
    perspectiveId: perspective.id,
    title: perspective.title,
    subtitle: perspective.subtitle || `${perspective.filled} of ${perspective.total}`,
    total: perspective.total,
    filled: perspective.filled,
    colorFilled: perspective.color_filled,
    colorEmpty: perspective.color_empty,
    backgroundColor: isDarkMode ? '#0A0A0A' : '#FFFFFF',
    textColor: isDarkMode ? '#FFFFFF' : '#1A1A1A',
    lastUpdated: Date.now(),
  };
}

/**
 * Triggers native widget refresh
 */
export function triggerWidgetRefresh(): void {
  try {
    if (Platform.OS === 'ios') {
      // iOS: Use WidgetKit to reload all timelines
      const { WidgetKitModule } = NativeModules;
      if (WidgetKitModule?.reloadAllTimelines) {
        WidgetKitModule.reloadAllTimelines();
      }
    } else if (Platform.OS === 'android') {
      // Android: Broadcast intent to refresh widgets
      const { AndroidWidget } = NativeModules;
      if (AndroidWidget?.requestWidgetUpdate) {
        AndroidWidget.requestWidgetUpdate('PerspectiveWidget');
      }
    }
  } catch (error) {
    console.error('Failed to trigger widget refresh:', error);
  }
}

/**
 * Gets the selected widget perspective ID from storage
 */
export async function getSelectedWidgetPerspectiveId(): Promise<string | null> {
  const data = await loadWidgetData();
  return data?.perspectiveId || null;
}

/**
 * Clears widget data
 */
export async function clearWidgetData(): Promise<void> {
  await saveWidgetData(DEFAULT_WIDGET_DATA);
}
