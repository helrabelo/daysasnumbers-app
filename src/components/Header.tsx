import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ThemeToggle } from './ThemeToggle';
import { useTheme } from '../contexts/ThemeContext';
import { getDayOfYear, getDaysInYear } from '../utils/dateUtils';

export function Header() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const dayOfYear = getDayOfYear();
  const totalDays = getDaysInYear();
  const remaining = totalDays - dayOfYear;

  return (
    <View style={[styles.container, { paddingTop: insets.top + 10 }]}>
      <View style={styles.textContainer}>
        <Text style={[styles.title, { color: colors.text }]}>
          Day {dayOfYear}
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {remaining} days remaining
        </Text>
      </View>
      <ThemeToggle />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 2,
  },
});
