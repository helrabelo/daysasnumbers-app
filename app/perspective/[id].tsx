import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useTheme } from '../../src/contexts/ThemeContext';
import { getBuiltinPerspectives } from '../../src/data/builtinPerspectives';
import { SquareGrid } from '../../src/components/SquareGrid';

export default function PerspectiveScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  const perspectives = getBuiltinPerspectives();
  const perspective = perspectives.find((p) => p.id === id);

  if (!perspective) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Perspective not found</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View
        entering={FadeIn.duration(400)}
        style={[styles.header, { paddingTop: insets.top + 10 }]}
      >
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={[styles.backText, { color: colors.text }]}>←</Text>
        </Pressable>
        <View style={styles.headerContent}>
          <Text style={[styles.title, { color: colors.text }]}>
            {perspective.title}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {perspective.subtitle}
          </Text>
        </View>
        <View style={styles.placeholder} />
      </Animated.View>

      <SquareGrid
        total={perspective.total}
        filled={perspective.filled}
        colorFilled={colors.filledSquare}
        colorEmpty={colors.emptySquare}
      />

      {perspective.description && (
        <Animated.View
          entering={FadeIn.delay(300).duration(400)}
          style={[styles.footer, { paddingBottom: insets.bottom + 20 }]}
        >
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            {perspective.description}
          </Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backButton: {
    padding: 8,
    marginLeft: -8,
  },
  backText: {
    fontSize: 24,
    fontWeight: '300',
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  placeholder: {
    width: 32,
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  description: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
});
