import React, { memo } from 'react';
import { Text, StyleSheet, Pressable } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useTheme } from '../contexts/ThemeContext';

interface AddCardProps {
  onPress: () => void;
  index: number;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const AddCard = memo(function AddCard({ onPress, index }: AddCardProps) {
  const { colors } = useTheme();

  return (
    <AnimatedPressable
      onPress={onPress}
      entering={FadeIn.delay(Math.min(index, 4) * 50).duration(300)}
      style={[
        styles.card,
        {
          backgroundColor: colors.emptySquare,
          borderColor: colors.textSecondary,
        },
      ]}
    >
      <Text style={[styles.plus, { color: colors.textSecondary }]}>+</Text>
      <Text style={[styles.label, { color: colors.textSecondary }]}>
        Add New
      </Text>
    </AnimatedPressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 160,
    borderRadius: 4, // Sharp corners for VV aesthetic
    padding: 16,
    margin: 6,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  plus: {
    fontSize: 32,
    fontWeight: '300',
  },
  label: {
    fontSize: 12,
    marginTop: 4,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});
