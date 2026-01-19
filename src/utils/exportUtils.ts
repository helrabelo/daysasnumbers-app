import { View } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import { ExportFormat } from '../components/ExportModal';

export const FORMAT_DIMENSIONS: Record<ExportFormat, { width: number; height: number }> = {
  wallpaper: { width: 1080, height: 1920 },
  square: { width: 1080, height: 1080 },
};

export interface CaptureResult {
  uri: string;
  width: number;
  height: number;
}

/**
 * Captures a View ref as a PNG image
 */
export async function captureGridAsImage(
  viewRef: React.RefObject<View>,
  format: ExportFormat
): Promise<CaptureResult> {
  const dimensions = FORMAT_DIMENSIONS[format];

  if (!viewRef.current) {
    throw new Error('View reference not available');
  }

  const uri = await captureRef(viewRef, {
    format: 'png',
    quality: 1,
    width: dimensions.width,
    height: dimensions.height,
  });

  return {
    uri,
    width: dimensions.width,
    height: dimensions.height,
  };
}

/**
 * Requests permission and saves image to device photo library
 */
export async function saveToPhotos(uri: string): Promise<void> {
  const { status } = await MediaLibrary.requestPermissionsAsync();

  if (status !== 'granted') {
    throw new Error('Permission to access photos was denied. Please enable it in Settings.');
  }

  try {
    const asset = await MediaLibrary.createAssetAsync(uri);

    // Try to save to a DaysAsNumbers album
    const albumName = 'DaysAsNumbers';
    const album = await MediaLibrary.getAlbumAsync(albumName);

    if (album) {
      await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
    } else {
      await MediaLibrary.createAlbumAsync(albumName, asset, false);
    }
  } catch (error) {
    throw new Error('Failed to save image to photos. Please try again.');
  }
}

/**
 * Opens the native share sheet with the image
 */
export async function shareImage(uri: string, title?: string): Promise<void> {
  const canShare = await Sharing.isAvailableAsync();

  if (!canShare) {
    throw new Error('Sharing is not available on this device');
  }

  // Create a copy with a better filename
  const timestamp = Date.now();
  const fileName = title
    ? `${title.replace(/[^a-zA-Z0-9]/g, '_')}_${timestamp}.png`
    : `DaysAsNumbers_${timestamp}.png`;
  const newUri = `${FileSystem.cacheDirectory}${fileName}`;

  await FileSystem.copyAsync({ from: uri, to: newUri });

  await Sharing.shareAsync(newUri, {
    mimeType: 'image/png',
    UTI: 'public.png',
    dialogTitle: title ? `Share "${title}"` : 'Share Image',
  });

  // Clean up the temporary file
  await FileSystem.deleteAsync(newUri, { idempotent: true });
}

/**
 * Deletes a temporary file
 */
export async function cleanupTempFile(uri: string): Promise<void> {
  try {
    await FileSystem.deleteAsync(uri, { idempotent: true });
  } catch {
    // Ignore cleanup errors
  }
}
