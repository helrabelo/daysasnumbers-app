import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, RefreshControl, Alert } from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../src/contexts/ThemeContext';
import { useAuth } from '../src/contexts/AuthContext';
import { useSettingsValue } from '../src/contexts/UserSettingsContext';
import { PerspectiveCard } from '../src/components/PerspectiveCard';
import { SwipeableCard } from '../src/components/SwipeableCard';
import { AddCard } from '../src/components/AddCard';
import { getBuiltinPerspectives } from '../src/data/builtinPerspectives';
import { supabase } from '../src/lib/supabase';
import { Perspective } from '../src/types/perspective';

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { user } = useAuth();
  const userSettings = useSettingsValue();

  const [customPerspectives, setCustomPerspectives] = useState<Perspective[]>([]);
  const [refreshing, setRefreshing] = useState(false);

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

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchCustomPerspectives();
    setRefreshing(false);
  }, [fetchCustomPerspectives]);

  const builtinPerspectives = useMemo(
    () =>
      getBuiltinPerspectives({
        birth_year: userSettings.birth_year,
        expected_lifespan: userSettings.expected_lifespan,
      }),
    [userSettings.birth_year, userSettings.expected_lifespan]
  );

  const perspectives = useMemo(
    () => [...builtinPerspectives, ...customPerspectives],
    [builtinPerspectives, customPerspectives]
  );

  const avatarText = useMemo(() => {
    if (!user?.email) return '?';
    return user.email.charAt(0).toUpperCase();
  }, [user?.email]);

  const handlePerspectivePress = useCallback(
    (id: string) => {
      router.push(`/perspective/${id}`);
    },
    [router]
  );

  const handleAddPress = useCallback(() => {
    router.push('/new-perspective');
  }, [router]);

  const handleDeletePerspective = useCallback(
    async (id: string) => {
      const { error } = await supabase
        .from('perspectives')
        .delete()
        .eq('id', id);

      if (error) {
        Alert.alert('Error', 'Failed to delete perspective');
      } else {
        setCustomPerspectives((prev) => prev.filter((p) => p.id !== id));
      }
    },
    []
  );

  const handleEditPerspective = useCallback(
    (id: string) => {
      router.push(`/edit-perspective/${id}`);
    },
    [router]
  );

  const handleAvatarPress = useCallback(() => {
    router.push('/settings');
  }, [router]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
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
              {avatarText}
            </Text>
          </View>
        </Pressable>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.grid,
          { paddingBottom: insets.bottom + 20 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.textSecondary}
          />
        }
      >
        {perspectives.map((perspective, index) => (
          <View key={perspective.id} style={styles.cardWrapper}>
            {perspective.is_builtin ? (
              <PerspectiveCard
                perspective={perspective}
                onPress={() => handlePerspectivePress(perspective.id)}
                index={index}
              />
            ) : (
              <SwipeableCard
                onDelete={() => handleDeletePerspective(perspective.id)}
                onEdit={() => handleEditPerspective(perspective.id)}
                title={perspective.title}
              >
                <PerspectiveCard
                  perspective={perspective}
                  onPress={() => handlePerspectivePress(perspective.id)}
                  index={index}
                />
              </SwipeableCard>
            )}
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
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  subtitle: {
    fontSize: 11,
    marginTop: 4,
    letterSpacing: 1,
    textTransform: 'uppercase',
    opacity: 0.6,
  },
  avatar: {
    padding: 4,
  },
  avatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 4, // Sharp corners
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
