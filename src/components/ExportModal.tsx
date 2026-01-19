import React, { useState, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  Pressable,
  Switch,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';

export type ExportFormat = 'wallpaper' | 'square';

export interface ExportOptions {
  format: ExportFormat;
  showTitle: boolean;
}

interface ExportModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (options: ExportOptions) => Promise<void>;
  onShare: (options: ExportOptions) => Promise<void>;
  title?: string;
}

const FORMAT_DIMENSIONS: Record<ExportFormat, { width: number; height: number; label: string }> = {
  wallpaper: { width: 1080, height: 1920, label: 'PHONE WALLPAPER' },
  square: { width: 1080, height: 1080, label: 'SQUARE (SOCIAL)' },
};

export const ExportModal = memo(function ExportModal({
  visible,
  onClose,
  onSave,
  onShare,
  title,
}: ExportModalProps) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const [format, setFormat] = useState<ExportFormat>('wallpaper');
  const [showTitle, setShowTitle] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave({ format, showTitle });
      onClose();
    } catch (error) {
      // Error handled in parent
    } finally {
      setIsSaving(false);
    }
  };

  const handleShare = async () => {
    setIsSharing(true);
    try {
      await onShare({ format, showTitle });
    } catch (error) {
      // Error handled in parent
    } finally {
      setIsSharing(false);
    }
  };

  const isLoading = isSaving || isSharing;
  const currentDimensions = FORMAT_DIMENSIONS[format];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>
            Export Image
          </Text>
          <Pressable onPress={onClose} style={styles.closeButton} disabled={isLoading}>
            <Text style={[styles.closeText, { color: colors.text }]}>×</Text>
          </Pressable>
        </View>

        <View style={styles.content}>
          {/* Format Selection */}
          <View style={[styles.section, { backgroundColor: colors.emptySquare }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Format
            </Text>
            {(Object.keys(FORMAT_DIMENSIONS) as ExportFormat[]).map((key) => {
              const { width, height, label } = FORMAT_DIMENSIONS[key];
              const isSelected = format === key;
              return (
                <Pressable
                  key={key}
                  style={[
                    styles.formatOption,
                    isSelected && { backgroundColor: colors.filledSquare + '20' },
                  ]}
                  onPress={() => setFormat(key)}
                  disabled={isLoading}
                >
                  <View style={styles.formatContent}>
                    <Text
                      style={[
                        styles.formatLabel,
                        { color: colors.text },
                        isSelected && { fontWeight: '600' },
                      ]}
                    >
                      {label}
                    </Text>
                    <Text style={[styles.formatDimensions, { color: colors.textSecondary }]}>
                      {width} × {height}px
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.radio,
                      { borderColor: colors.textSecondary },
                      isSelected && { borderColor: colors.filledSquare },
                    ]}
                  >
                    {isSelected && (
                      <View
                        style={[styles.radioInner, { backgroundColor: colors.filledSquare }]}
                      />
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* Options */}
          <View style={[styles.section, { backgroundColor: colors.emptySquare }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Options
            </Text>
            <View style={styles.optionRow}>
              <View style={styles.optionContent}>
                <Text style={[styles.optionLabel, { color: colors.text }]}>
                  Include Title
                </Text>
                {title && (
                  <Text style={[styles.optionHint, { color: colors.textSecondary }]}>
                    "{title}"
                  </Text>
                )}
              </View>
              <Switch
                value={showTitle}
                onValueChange={setShowTitle}
                disabled={isLoading || !title}
                trackColor={{ false: colors.emptySquare, true: colors.filledSquare }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>

          {/* Preview Info */}
          <View style={[styles.previewInfo, { backgroundColor: colors.emptySquare }]}>
            <Text style={[styles.previewText, { color: colors.textSecondary }]}>
              Image will be exported at {currentDimensions.width} × {currentDimensions.height} pixels
              {showTitle && title ? ' with title' : ' without title'}
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={[styles.actions, { paddingBottom: insets.bottom + 20 }]}>
          <Pressable
            style={[
              styles.actionButton,
              styles.saveButton,
              { backgroundColor: colors.filledSquare },
              isLoading && styles.buttonDisabled,
            ]}
            onPress={handleSave}
            disabled={isLoading}
          >
            {isSaving ? (
              <ActivityIndicator color={colors.background} size="small" />
            ) : (
              <Text style={[styles.actionButtonText, { color: colors.background }]}>
                Save to Photos
              </Text>
            )}
          </Pressable>
          <Pressable
            style={[
              styles.actionButton,
              styles.shareButton,
              { borderColor: colors.filledSquare },
              isLoading && styles.buttonDisabled,
            ]}
            onPress={handleShare}
            disabled={isLoading}
          >
            {isSharing ? (
              <ActivityIndicator color={colors.filledSquare} size="small" />
            ) : (
              <Text style={[styles.actionButtonText, { color: colors.filledSquare }]}>
                Share
              </Text>
            )}
          </Pressable>
        </View>
      </View>
    </Modal>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  closeButton: {
    padding: 8,
    marginRight: -8,
  },
  closeText: {
    fontSize: 32,
    fontWeight: '300',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    gap: 20,
  },
  section: {
    borderRadius: 4, // Sharp corners for VV aesthetic
    padding: 16,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
    opacity: 0.6,
  },
  formatOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 2,
    marginBottom: 4,
  },
  formatContent: {
    flex: 1,
  },
  formatLabel: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  formatDimensions: {
    fontSize: 12,
    marginTop: 2,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 2, // Sharp corners for VV aesthetic
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 1,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  optionContent: {
    flex: 1,
    marginRight: 16,
  },
  optionLabel: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  optionHint: {
    fontSize: 12,
    marginTop: 2,
  },
  previewInfo: {
    borderRadius: 4, // Sharp corners for VV aesthetic
    padding: 16,
  },
  previewText: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    letterSpacing: 0.5,
  },
  actions: {
    paddingHorizontal: 20,
    paddingTop: 16,
    gap: 12,
  },
  actionButton: {
    height: 52,
    borderRadius: 4, // Sharp corners for VV aesthetic
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveButton: {},
  shareButton: {
    borderWidth: 2,
    backgroundColor: 'transparent',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});
