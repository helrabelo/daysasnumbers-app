import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
  FadeIn,
} from 'react-native-reanimated';
import { useTheme } from '../contexts/ThemeContext';
import { Perspective } from '../types/perspective';

interface PerspectiveCardProps {
  perspective: Perspective;
  onPress: () => void;
  index: number;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function PerspectiveCard({
  perspective,
  onPress,
  index,
}: PerspectiveCardProps) {
  const { colors } = useTheme();
  const { title, subtitle, total, filled } = perspective;

  const miniGridSize = Math.min(total, 36);
  const filledRatio = filled / total;
  const miniGridFilled = Math.round(miniGridSize * filledRatio);

  const cardStyle = useAnimatedStyle(() => ({
    backgroundColor: withTiming(colors.emptySquare, { duration: 300 }),
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      entering={FadeIn.delay(index * 100).duration(400)}
      style={[styles.card, cardStyle]}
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
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 160,
    borderRadius: 16,
    padding: 16,
    margin: 6,
    justifyContent: 'space-between',
  },
  content: {
    gap: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 13,
  },
  miniGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 3,
    marginTop: 12,
  },
  miniSquare: {
    width: 12,
    height: 12,
    borderRadius: 2,
  },
});
