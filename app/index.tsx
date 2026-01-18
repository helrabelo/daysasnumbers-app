import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useTheme } from '../src/contexts/ThemeContext';
import { useAuth } from '../src/contexts/AuthContext';
import { PerspectiveCard } from '../src/components/PerspectiveCard';
import { AddCard } from '../src/components/AddCard';
import { getBuiltinPerspectives } from '../src/data/builtinPerspectives';
import { supabase } from '../src/lib/supabase';
import { Perspective } from '../src/types/perspective';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { user } = useAuth();

  const [customPerspectives, setCustomPerspectives] = useState<Perspective[]>([]);

  const fetchCustomPerspectives = useCallback(async () => {
    if (!user) {
      setCustomPerspectives([]);
      return;
    }

    const { data, error } = await supabase
      .from('perspectives')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      const mapped: Perspective[] = data.map((row) => ({
        id: row.id,
        user_id: row.user_id,
        type: row.type,
        title: row.title,
        subtitle: row.subtitle,
        description: row.description,
        total: row.total,
        filled: row.filled,
        computation: row.computation,
        color_filled: row.color_filled,
        color_empty: row.color_empty,
        is_builtin: false,
        order: row.sort_order || 0,
        created_at: row.created_at,
        updated_at: row.updated_at,
      }));
      setCustomPerspectives(mapped);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      fetchCustomPerspectives();
    }, [fetchCustomPerspectives])
  );

  const builtinPerspectives = getBuiltinPerspectives();
  const perspectives = [...builtinPerspectives, ...customPerspectives];

  const getAvatarText = () => {
    if (!user?.email) return '?';
    return user.email.charAt(0).toUpperCase();
  };

  const handlePerspectivePress = (id: string) => {
    router.push(`/perspective/${id}`);
  };

  const handleAddPress = () => {
    router.push('/new-perspective');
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
