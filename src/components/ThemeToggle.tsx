import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
  interpolateColor,
} from 'react-native-reanimated';
import { useTheme } from '../contexts/ThemeContext';

export function ThemeToggle() {
  const { theme, colors, toggleTheme } = useTheme();

  const animatedStyle = useAnimatedStyle(() => {
    return {
      backgroundColor: withTiming(theme === 'dark' ? '#FFFFFF' : '#1A1A1A', {
        duration: 300,
      }),
    };
  });

  const innerStyle = useAnimatedStyle(() => {
    return {
      backgroundColor: withTiming(theme === 'dark' ? '#1A1A1A' : '#FFFFFF', {
        duration: 300,
      }),
      transform: [
        {
          translateX: withTiming(theme === 'dark' ? 20 : 0, { duration: 300 }),
        },
      ],
    };
  });

  return (
    <TouchableOpacity onPress={toggleTheme} activeOpacity={0.8}>
      <Animated.View style={[styles.toggle, animatedStyle]}>
        <Animated.View style={[styles.inner, innerStyle]} />
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  toggle: {
    width: 50,
    height: 30,
    borderRadius: 15,
    padding: 3,
    justifyContent: 'center',
  },
  inner: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
});
