import React from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import { Header } from '../components/Header';
import { YearGrid } from '../components/YearGrid';
import { useTheme } from '../contexts/ThemeContext';

export function YearScreen() {
  const { colors } = useTheme();

  const backgroundStyle = useAnimatedStyle(() => ({
    backgroundColor: withTiming(colors.background, { duration: 300 }),
  }));

  return (
    <Animated.View style={[styles.container, backgroundStyle]}>
      <Header />
      <YearGrid />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
