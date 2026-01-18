import React, { useEffect } from 'react';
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

export function DaySquare({ filled, index, size, gap }: DaySquareProps) {
  const { colors } = useTheme();
  const scale = useSharedValue(filled ? 0 : 1);
  const opacity = useSharedValue(filled ? 0 : 1);

  useEffect(() => {
    if (filled) {
      const delay = index * 2;
      scale.value = withDelay(
        delay,
        withTiming(1, { duration: 300, easing: Easing.out(Easing.back(1.5)) })
      );
      opacity.value = withDelay(delay, withTiming(1, { duration: 200 }));
    }
  }, [filled, index]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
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
          borderRadius: size * 0.15,
        },
        animatedStyle,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  square: {},
});
