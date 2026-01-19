import React, { memo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

interface ColorOption {
  filled: string;
  empty: string;
  name: string;
}

const COLOR_PRESETS: ColorOption[] = [
  { filled: '#3B82F6', empty: '#1E3A5F', name: 'Blue' },
  { filled: '#10B981', empty: '#064E3B', name: 'Green' },
  { filled: '#F59E0B', empty: '#78350F', name: 'Amber' },
  { filled: '#EF4444', empty: '#7F1D1D', name: 'Red' },
  { filled: '#8B5CF6', empty: '#4C1D95', name: 'Purple' },
  { filled: '#EC4899', empty: '#831843', name: 'Pink' },
  { filled: '#06B6D4', empty: '#164E63', name: 'Cyan' },
  { filled: '#F97316', empty: '#7C2D12', name: 'Orange' },
];

interface ColorPickerProps {
  selectedFilled: string;
  selectedEmpty: string;
  onSelect: (filled: string, empty: string) => void;
}

export const ColorPicker = memo(function ColorPicker({
  selectedFilled,
  selectedEmpty,
  onSelect,
}: ColorPickerProps) {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <View style={styles.grid}>
        {COLOR_PRESETS.map((preset) => {
          const isSelected = preset.filled === selectedFilled && preset.empty === selectedEmpty;

          return (
            <Pressable
              key={preset.name}
              onPress={() => onSelect(preset.filled, preset.empty)}
              style={[
                styles.colorOption,
                isSelected && [styles.colorOptionSelected, { borderColor: colors.filledSquare }],
              ]}
            >
              <View style={styles.colorPreview}>
                <View style={[styles.colorSwatch, { backgroundColor: preset.filled }]} />
                <View style={[styles.colorSwatch, { backgroundColor: preset.empty }]} />
              </View>
              <Text
                style={[
                  styles.colorName,
                  { color: isSelected ? colors.text : colors.textSecondary },
                ]}
              >
                {preset.name}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorOption: {
    width: '22%',
    aspectRatio: 1,
    borderRadius: 4, // Sharp corners for VV aesthetic
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  colorOptionSelected: {
    borderWidth: 2,
  },
  colorPreview: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 6,
  },
  colorSwatch: {
    width: 20,
    height: 20,
    borderRadius: 2, // Sharp corners for VV aesthetic
  },
  colorName: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
});
