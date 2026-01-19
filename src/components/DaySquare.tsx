import React, { useEffect, memo } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '../contexts/ThemeContext';

interface DaySquareProps {
  filled: boolean;
  index: number;
  size: number;
  gap: number;
}

export const DaySquare = memo(function DaySquare({ filled, index, size, gap }: DaySquareProps) {
  const { colors } = useTheme();
  // Start fully visible, subtle scale animation for filled squares
  const scale = useSharedValue(filled ? 0.85 : 1);

  useEffect(() => {
    if (filled) {
      const delay = index * 1.5; // Slightly faster cascade
      scale.value = withDelay(
        delay,
        withTiming(1, { duration: 250, easing: Easing.out(Easing.back(1.2)) })
      );
    }
  }, [filled, index]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    backgroundColor: filled ? colors.filledSquare : colors.emptySquare,
  }));

  return (
    <Animated.View
      style={[
        styles.square,
        {
          width: size,
          height: size,
          margin: gap / 2,
          borderRadius: 2, // Sharp corners for VV aesthetic
        },
        animatedStyle,
      ]}
    />
  );
});

const styles = StyleSheet.create({
  square: {},
});
