import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useTheme } from '../src/contexts/ThemeContext';
import { useAuth } from '../src/contexts/AuthContext';
import { PerspectiveCard } from '../src/components/PerspectiveCard';
import { AddCard } from '../src/components/AddCard';
import { getBuiltinPerspectives } from '../src/data/builtinPerspectives';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { user } = useAuth();

  const perspectives = getBuiltinPerspectives();

  const getAvatarText = () => {
    if (!user?.email) return '?';
    return user.email.charAt(0).toUpperCase();
  };

  const handlePerspectivePress = (id: string) => {
    router.push(`/perspective/${id}`);
  };

  const handleAddPress = () => {
    // TODO: Open add perspective modal
  };

  const handleAvatarPress = () => {
    router.push('/settings');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View
        entering={FadeIn.duration(600)}
        style={[styles.header, { paddingTop: insets.top + 10 }]}
      >
        <View>
          <Text style={[styles.title, { color: colors.text }]}>
            DaysAsNumbers
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Perspective through numbers
          </Text>
        </View>
        <Pressable onPress={handleAvatarPress} style={styles.avatar}>
          <View
            style={[styles.avatarCircle, { backgroundColor: colors.emptySquare }]}
          >
            <Text style={[styles.avatarText, { color: colors.textSecondary }]}>
              {getAvatarText()}
            </Text>
          </View>
        </Pressable>
      </Animated.View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.grid,
          { paddingBottom: insets.bottom + 20 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {perspectives.map((perspective, index) => (
          <View key={perspective.id} style={styles.cardWrapper}>
            <PerspectiveCard
              perspective={perspective}
              onPress={() => handlePerspectivePress(perspective.id)}
              index={index}
            />
          </View>
        ))}
        <View style={styles.cardWrapper}>
          <AddCard onPress={handleAddPress} index={perspectives.length} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 16,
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
  avatar: {
    padding: 4,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
  },
  cardWrapper: {
    width: '50%',
  },
});
