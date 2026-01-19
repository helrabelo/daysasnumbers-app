import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../src/contexts/ThemeContext';
import { useAuth } from '../src/contexts/AuthContext';
import { useSettingsValue } from '../src/contexts/UserSettingsContext';
import { getBuiltinPerspectives } from '../src/data/builtinPerspectives';
import { supabase } from '../src/lib/supabase';
import { Perspective } from '../src/types/perspective';
import {
  saveWidgetData,
  loadWidgetData,
  perspectiveToWidgetData,
  WidgetData,
} from '../src/utils/widgetDataBridge';

export default function WidgetConfigScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, theme } = useTheme();
  const { user } = useAuth();
  const userSettings = useSettingsValue();

  const [perspectives, setPerspectives] = useState<Perspective[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load perspectives and current widget selection
  const fetchData = useCallback(async () => {
    setLoading(true);

    // Get built-in perspectives
    const builtins = getBuiltinPerspectives({
      birth_year: userSettings.birth_year,
      expected_lifespan: userSettings.expected_lifespan,
    });

    // Get custom perspectives if logged in
    let customPerspectives: Perspective[] = [];
    if (user) {
      const { data, error } = await supabase
        .from('perspectives')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (!error && data) {
        customPerspectives = data.map((row) => ({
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
      }
    }

    setPerspectives([...builtins, ...customPerspectives]);

    // Load current widget data to get selected perspective
    const widgetData = await loadWidgetData();
    if (widgetData?.perspectiveId) {
      setSelectedId(widgetData.perspectiveId);
    }

    setLoading(false);
  }, [user, userSettings]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  const handleSelectPerspective = async (perspective: Perspective) => {
    setSelectedId(perspective.id);
    setSaving(true);

    try {
      const isDarkMode = theme === 'dark';
      const widgetData = perspectiveToWidgetData(perspective, isDarkMode);
      await saveWidgetData(widgetData);
      Alert.alert('Success', 'Widget updated! Add or refresh the widget on your home screen.');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update widget');
      setSelectedId(null);
    } finally {
      setSaving(false);
    }
  };

  const getMiniGrid = (perspective: Perspective) => {
    const maxSquares = 16;
    const ratio = perspective.total > maxSquares
      ? perspective.filled / perspective.total
      : perspective.filled / perspective.total;
    const displayTotal = Math.min(perspective.total, maxSquares);
    const displayFilled = Math.round(ratio * displayTotal);

    return { total: displayTotal, filled: displayFilled };
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.text} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View
        entering={FadeIn.duration(400)}
        style={[styles.header, { paddingTop: insets.top + 10 }]}
      >
        <Text style={[styles.title, { color: colors.text }]}>Widget Setup</Text>
        <Pressable onPress={() => router.back()} style={styles.closeButton}>
          <Text style={[styles.closeText, { color: colors.text }]}>×</Text>
        </Pressable>
      </Animated.View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 20 }]}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeIn.delay(100).duration(400)}>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            Select a perspective to display on your home screen widget.
            After selecting, add the DaysAsNumbers widget from your device's widget gallery.
          </Text>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.delay(200).duration(400)}
          style={styles.section}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Built-in Perspectives
          </Text>
          {perspectives.filter(p => p.is_builtin).map((perspective, index) => {
            const isSelected = selectedId === perspective.id;
            const { total, filled } = getMiniGrid(perspective);

            return (
              <Pressable
                key={perspective.id}
                style={[
                  styles.perspectiveCard,
                  { backgroundColor: colors.emptySquare },
                  isSelected && { borderColor: colors.filledSquare, borderWidth: 2 },
                ]}
                onPress={() => handleSelectPerspective(perspective)}
                disabled={saving}
              >
                <View style={styles.cardContent}>
                  <View style={styles.miniGridContainer}>
                    <MiniGrid
                      total={total}
                      filled={filled}
                      colorFilled={colors.filledSquare}
                      colorEmpty={colors.background}
                    />
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>
                      {perspective.title}
                    </Text>
                    <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
                      {perspective.subtitle}
                    </Text>
                  </View>
                  {isSelected && (
                    <View style={[styles.checkmark, { backgroundColor: colors.filledSquare }]}>
                      <Text style={[styles.checkmarkText, { color: colors.background }]}>✓</Text>
                    </View>
                  )}
                </View>
              </Pressable>
            );
          })}
        </Animated.View>

        {perspectives.filter(p => !p.is_builtin).length > 0 && (
          <Animated.View
            entering={FadeInDown.delay(300).duration(400)}
            style={styles.section}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Custom Perspectives
            </Text>
            {perspectives.filter(p => !p.is_builtin).map((perspective) => {
              const isSelected = selectedId === perspective.id;
              const { total, filled } = getMiniGrid(perspective);

              return (
                <Pressable
                  key={perspective.id}
                  style={[
                    styles.perspectiveCard,
                    { backgroundColor: colors.emptySquare },
                    isSelected && { borderColor: perspective.color_filled, borderWidth: 2 },
                  ]}
                  onPress={() => handleSelectPerspective(perspective)}
                  disabled={saving}
                >
                  <View style={styles.cardContent}>
                    <View style={styles.miniGridContainer}>
                      <MiniGrid
                        total={total}
                        filled={filled}
                        colorFilled={perspective.color_filled}
                        colorEmpty={perspective.color_empty}
                      />
                    </View>
                    <View style={styles.cardInfo}>
                      <Text style={[styles.cardTitle, { color: colors.text }]}>
                        {perspective.title}
                      </Text>
                      <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>
                        {perspective.subtitle}
                      </Text>
                    </View>
                    {isSelected && (
                      <View style={[styles.checkmark, { backgroundColor: perspective.color_filled }]}>
                        <Text style={[styles.checkmarkText, { color: colors.background }]}>✓</Text>
                      </View>
                    )}
                  </View>
                </Pressable>
              );
            })}
          </Animated.View>
        )}

        <Animated.View
          entering={FadeIn.delay(400).duration(400)}
          style={[styles.helpSection, { backgroundColor: colors.emptySquare }]}
        >
          <Text style={[styles.helpTitle, { color: colors.text }]}>
            How to Add the Widget
          </Text>
          <Text style={[styles.helpText, { color: colors.textSecondary }]}>
            1. Select a perspective above{'\n'}
            2. Go to your home screen{'\n'}
            3. Long press on an empty area{'\n'}
            4. Tap the + button to add widgets{'\n'}
            5. Search for "DaysAsNumbers"{'\n'}
            6. Choose your preferred size
          </Text>
        </Animated.View>
      </ScrollView>

      {saving && (
        <View style={styles.savingOverlay}>
          <ActivityIndicator color={colors.text} size="large" />
          <Text style={[styles.savingText, { color: colors.text }]}>
            Updating widget...
          </Text>
        </View>
      )}
    </View>
  );
}

function MiniGrid({
  total,
  filled,
  colorFilled,
  colorEmpty,
}: {
  total: number;
  filled: number;
  colorFilled: string;
  colorEmpty: string;
}) {
  const cols = 4;
  const rows = Math.ceil(total / cols);
  const squares = [];

  for (let i = 0; i < total; i++) {
    const squareNumber = total - i;
    const isFilled = squareNumber <= filled;
    squares.push(
      <View
        key={i}
        style={[
          styles.miniSquare,
          { backgroundColor: isFilled ? colorFilled : colorEmpty },
        ]}
      />
    );
  }

  return (
    <View style={styles.miniGrid}>
      {squares}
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
  },
  closeButton: {
    padding: 8,
    marginRight: -8,
  },
  closeText: {
    fontSize: 32,
    fontWeight: '300',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    gap: 20,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    opacity: 0.6,
    marginBottom: 4,
  },
  perspectiveCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  miniGridContainer: {
    width: 56,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 52,
    gap: 2,
  },
  miniSquare: {
    width: 11,
    height: 11,
    borderRadius: 2,
  },
  cardInfo: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  cardSubtitle: {
    fontSize: 13,
    marginTop: 2,
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkText: {
    fontSize: 14,
    fontWeight: '700',
  },
  helpSection: {
    borderRadius: 16,
    padding: 16,
    marginTop: 8,
  },
  helpTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
  },
  helpText: {
    fontSize: 14,
    lineHeight: 22,
  },
  savingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  savingText: {
    fontSize: 16,
    fontWeight: '500',
  },
});
