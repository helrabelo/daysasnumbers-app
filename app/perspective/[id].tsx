import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useAuth } from '../../src/contexts/AuthContext';
import { useSettingsValue } from '../../src/contexts/UserSettingsContext';
import { getBuiltinPerspectives } from '../../src/data/builtinPerspectives';
import { SquareGrid } from '../../src/components/SquareGrid';
import { ExportableGrid } from '../../src/components/ExportableGrid';
import { ExportModal, ExportOptions } from '../../src/components/ExportModal';
import { supabase } from '../../src/lib/supabase';
import { Perspective } from '../../src/types/perspective';
import {
  captureGridAsImage,
  saveToPhotos,
  shareImage,
  cleanupTempFile,
  FORMAT_DIMENSIONS,
} from '../../src/utils/exportUtils';

export default function PerspectiveScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { user } = useAuth();
  const userSettings = useSettingsValue();

  const [perspective, setPerspective] = useState<Perspective | null>(null);
  const [loading, setLoading] = useState(true);
  const [filledCount, setFilledCount] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportFormat, setExportFormat] = useState<'wallpaper' | 'square'>('wallpaper');
  const [isCapturing, setIsCapturing] = useState(false);
  const [captureShowTitle, setCaptureShowTitle] = useState(true);

  const exportGridRef = useRef<View>(null);

  useEffect(() => {
    const loadPerspective = async () => {
      // First check built-ins
      const builtins = getBuiltinPerspectives({
        birth_year: userSettings.birth_year,
        expected_lifespan: userSettings.expected_lifespan,
      });
      const builtin = builtins.find((p) => p.id === id);

      if (builtin) {
        setPerspective(builtin);
        setFilledCount(builtin.filled);
        setLoading(false);
        return;
      }

      // If not built-in, fetch from Supabase
      if (user && id) {
        const { data, error } = await supabase
          .from('perspectives')
          .select('*')
          .eq('id', id)
          .eq('user_id', user.id)
          .single();

        if (!error && data) {
          setPerspective({
            id: data.id,
            user_id: data.user_id,
            type: data.type,
            title: data.title,
            subtitle: data.subtitle,
            description: data.description,
            total: data.total,
            filled: data.filled,
            computation: data.computation,
            color_filled: data.color_filled,
            color_empty: data.color_empty,
            is_builtin: false,
            order: data.sort_order || 0,
            created_at: data.created_at,
            updated_at: data.updated_at,
          });
          setFilledCount(data.filled);
        }
      }
      setLoading(false);
    };

    loadPerspective();
  }, [id, user?.id, userSettings.birth_year, userSettings.expected_lifespan]);

  const updateFilledCount = useCallback(async (newCount: number) => {
    if (!perspective || perspective.is_builtin || !user) return;

    const clampedCount = Math.max(0, Math.min(newCount, perspective.total));
    setFilledCount(clampedCount);

    setIsSaving(true);
    try {
      await supabase
        .from('perspectives')
        .update({
          filled: clampedCount,
          subtitle: `${clampedCount} of ${perspective.total}`,
        })
        .eq('id', perspective.id)
        .eq('user_id', user.id);
    } catch (error) {
      // Revert on error
      setFilledCount(perspective.filled);
    } finally {
      setIsSaving(false);
    }
  }, [perspective, user]);

  const handleIncrement = useCallback(() => {
    updateFilledCount(filledCount + 1);
  }, [filledCount, updateFilledCount]);

  const handleDecrement = useCallback(() => {
    updateFilledCount(filledCount - 1);
  }, [filledCount, updateFilledCount]);

  const handleExportSave = useCallback(
    async (options: ExportOptions) => {
      setExportFormat(options.format);
      setCaptureShowTitle(options.showTitle);
      setIsCapturing(true);

      // Wait for state to update and grid to render
      await new Promise((resolve) => setTimeout(resolve, 300));

      try {
        const result = await captureGridAsImage(exportGridRef, options.format);
        setIsCapturing(false);
        await saveToPhotos(result.uri);
        await cleanupTempFile(result.uri);
        Alert.alert('Success', 'Image saved to Photos');
      } catch (error: any) {
        setIsCapturing(false);
        Alert.alert('Error', error.message || 'Failed to save image');
        throw error;
      }
    },
    []
  );

  const handleExportShare = useCallback(
    async (options: ExportOptions) => {
      setExportFormat(options.format);
      setCaptureShowTitle(options.showTitle);
      setIsCapturing(true);

      // Wait for state to update and grid to render
      await new Promise((resolve) => setTimeout(resolve, 300));

      try {
        const result = await captureGridAsImage(exportGridRef, options.format);
        setIsCapturing(false);
        await shareImage(result.uri, perspective?.title);
        await cleanupTempFile(result.uri);
      } catch (error: any) {
        setIsCapturing(false);
        Alert.alert('Error', error.message || 'Failed to share image');
        throw error;
      }
    },
    [perspective?.title]
  );

  if (loading) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.text} />
      </View>
    );
  }

  if (!perspective) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Perspective not found</Text>
        <Pressable onPress={() => router.back()} style={styles.notFoundBack}>
          <Text style={{ color: colors.textSecondary }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const gridColorFilled = perspective.is_builtin ? colors.filledSquare : perspective.color_filled;
  const gridColorEmpty = perspective.is_builtin ? colors.emptySquare : perspective.color_empty;
  const canModify = !perspective.is_builtin && user;
  const currentSubtitle = canModify
    ? `${filledCount} of ${perspective.total}`
    : perspective.subtitle;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View
        entering={FadeIn.duration(400)}
        style={[styles.header, { paddingTop: insets.top + 10 }]}
      >
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={[styles.backText, { color: colors.text }]}>←</Text>
        </Pressable>
        <View style={styles.headerContent}>
          <Text style={[styles.title, { color: colors.text }]}>
            {perspective.title}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {currentSubtitle}
          </Text>
        </View>
        <Pressable
          onPress={() => setShowExportModal(true)}
          style={styles.exportButton}
        >
          <Text style={[styles.exportText, { color: colors.text }]}>Export</Text>
        </Pressable>
      </Animated.View>

      <SquareGrid
        total={perspective.total}
        filled={filledCount}
        colorFilled={gridColorFilled}
        colorEmpty={gridColorEmpty}
      />

      {canModify && (
        <Animated.View
          entering={FadeInDown.delay(200).duration(400)}
          style={[styles.controls, { paddingBottom: perspective.description ? 8 : insets.bottom + 20 }]}
        >
          <Pressable
            onPress={handleDecrement}
            disabled={filledCount <= 0 || isSaving}
            style={[
              styles.controlButton,
              { backgroundColor: colors.emptySquare },
              (filledCount <= 0 || isSaving) && styles.controlButtonDisabled,
            ]}
          >
            <Text style={[styles.controlButtonText, { color: colors.text }]}>−</Text>
          </Pressable>
          <View style={styles.countDisplay}>
            <Text style={[styles.countText, { color: colors.text }]}>{filledCount}</Text>
            <Text style={[styles.countLabel, { color: colors.textSecondary }]}>of {perspective.total}</Text>
          </View>
          <Pressable
            onPress={handleIncrement}
            disabled={filledCount >= perspective.total || isSaving}
            style={[
              styles.controlButton,
              { backgroundColor: colors.filledSquare },
              (filledCount >= perspective.total || isSaving) && styles.controlButtonDisabled,
            ]}
          >
            <Text style={[styles.controlButtonText, { color: colors.background }]}>+</Text>
          </Pressable>
        </Animated.View>
      )}

      {perspective.description && (
        <Animated.View
          entering={FadeIn.delay(300).duration(400)}
          style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}
        >
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {perspective.description}
          </Text>
        </Animated.View>
      )}

      {/* ExportableGrid for capture - VV aesthetic: stark black/white */}
      <ExportableGrid
        ref={exportGridRef}
        total={perspective.total}
        filled={filledCount}
        colorFilled="#FFFFFF"
        colorEmpty="#333333"
        backgroundColor="#000000"
        width={FORMAT_DIMENSIONS[exportFormat].width}
        height={FORMAT_DIMENSIONS[exportFormat].height}
        title={perspective.title}
        subtitle={currentSubtitle}
        showTitle={captureShowTitle}
        textColor="#FFFFFF"
        isVisible={isCapturing}
      />

      <ExportModal
        visible={showExportModal}
        onClose={() => setShowExportModal(false)}
        onSave={handleExportSave}
        onShare={handleExportShare}
        title={perspective.title}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  notFoundBack: {
    marginTop: 16,
    padding: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  backText: {
    fontSize: 24,
    fontWeight: '300',
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  subtitle: {
    fontSize: 11,
    marginTop: 4,
    letterSpacing: 1,
    opacity: 0.6,
  },
  exportButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 2,
  },
  exportText: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  description: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    gap: 20,
  },
  controlButton: {
    width: 48,
    height: 48,
    borderRadius: 4, // Sharp corners
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlButtonDisabled: {
    opacity: 0.3,
  },
  controlButtonText: {
    fontSize: 24,
    fontWeight: '300',
  },
  countDisplay: {
    alignItems: 'center',
    minWidth: 80,
  },
  countText: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 1,
  },
  countLabel: {
    fontSize: 10,
    marginTop: 4,
    letterSpacing: 1,
    textTransform: 'uppercase',
    opacity: 0.6,
  },
});
