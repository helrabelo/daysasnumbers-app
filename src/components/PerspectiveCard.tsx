import React, { memo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useTheme } from '../contexts/ThemeContext';
import { Perspective } from '../types/perspective';

interface PerspectiveCardProps {
  perspective: Perspective;
  onPress: () => void;
  index: number;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const PerspectiveCard = memo(function PerspectiveCard({
  perspective,
  onPress,
  index,
}: PerspectiveCardProps) {
  const { colors } = useTheme();
  const { title, subtitle, total, filled } = perspective;

  const miniGridSize = Math.min(total, 36);
  const filledRatio = filled / total;
  const miniGridFilled = Math.round(miniGridSize * filledRatio);

  return (
    <AnimatedPressable
      onPress={onPress}
      entering={FadeIn.delay(Math.min(index, 4) * 50).duration(300)}
      style={[styles.card, { backgroundColor: colors.emptySquare }]}
    >
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {subtitle}
        </Text>
      </View>

      <View style={styles.miniGrid}>
        {Array.from({ length: miniGridSize }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.miniSquare,
              {
                backgroundColor:
                  i < miniGridFilled ? colors.filledSquare : colors.background,
              },
            ]}
          />
        ))}
      </View>
    </AnimatedPressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 160,
    borderRadius: 4, // Sharper corners for VV aesthetic
    padding: 16,
    margin: 6,
    justifyContent: 'space-between',
  },
  content: {
    gap: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  subtitle: {
    fontSize: 12,
    letterSpacing: 0.3,
  },
  miniGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2, // Tighter gaps
    marginTop: 12,
  },
  miniSquare: {
    width: 10,
    height: 10,
    borderRadius: 1, // Nearly square
  },
});
