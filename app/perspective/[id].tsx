import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useAuth } from '../../src/contexts/AuthContext';
import { getBuiltinPerspectives } from '../../src/data/builtinPerspectives';
import { SquareGrid } from '../../src/components/SquareGrid';
import { supabase } from '../../src/lib/supabase';
import { Perspective } from '../../src/types/perspective';

export default function PerspectiveScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { user } = useAuth();

  const [perspective, setPerspective] = useState<Perspective | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadPerspective = async () => {
      // First check built-ins
      const builtins = getBuiltinPerspectives();
      const builtin = builtins.find((p) => p.id === id);

      if (builtin) {
        setPerspective(builtin);
        setLoading(false);
        return;
      }

      // If not built-in, fetch from Supabase
      if (user && id) {
        const { data, error } = await supabase
          .from('perspectives')
          .select('*')
          .eq('id', id)
          .eq('user_id', user.id)
          .single();

        if (!error && data) {
          setPerspective({
            id: data.id,
            user_id: data.user_id,
            type: data.type,
            title: data.title,
            subtitle: data.subtitle,
            description: data.description,
            total: data.total,
            filled: data.filled,
            computation: data.computation,
            color_filled: data.color_filled,
            color_empty: data.color_empty,
            is_builtin: false,
            order: data.sort_order || 0,
            created_at: data.created_at,
            updated_at: data.updated_at,
          });
        }
      }
      setLoading(false);
    };

    loadPerspective();
  }, [id, user]);

  if (loading) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.text} />
      </View>
    );
  }

  if (!perspective) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Perspective not found</Text>
        <Pressable onPress={() => router.back()} style={styles.notFoundBack}>
          <Text style={{ color: colors.textSecondary }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const gridColorFilled = perspective.is_builtin ? colors.filledSquare : perspective.color_filled;
  const gridColorEmpty = perspective.is_builtin ? colors.emptySquare : perspective.color_empty;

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
        colorFilled={gridColorFilled}
        colorEmpty={gridColorEmpty}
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
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  notFoundBack: {
    marginTop: 16,
    padding: 12,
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
