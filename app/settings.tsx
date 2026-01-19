import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Alert, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useTheme } from '../src/contexts/ThemeContext';
import { useAuth } from '../src/contexts/AuthContext';
import { useUserSettings, useSettingsValue } from '../src/contexts/UserSettingsContext';
import { ThemeToggle } from '../src/components/ThemeToggle';

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, theme, setTheme } = useTheme();
  const { user, signOut } = useAuth();
  const { settings, updateSettings } = useUserSettings();
  const settingsValues = useSettingsValue();

  const [birthYear, setBirthYear] = useState(String(settingsValues.birth_year));
  const [lifespan, setLifespan] = useState(String(settingsValues.expected_lifespan));
  const [isSaving, setIsSaving] = useState(false);

  const handleSignOut = async () => {
    try {
      await signOut();
      router.back();
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  const handleBirthYearChange = async (value: string) => {
    setBirthYear(value);
    const year = parseInt(value, 10);
    if (!isNaN(year) && year >= 1900 && year <= new Date().getFullYear()) {
      if (user && settings) {
        try {
          await updateSettings({ birth_year: year });
        } catch (error: any) {
          Alert.alert('Error', 'Failed to save birth year');
        }
      }
    }
  };

  const handleLifespanChange = async (value: string) => {
    setLifespan(value);
    const years = parseInt(value, 10);
    if (!isNaN(years) && years >= 1 && years <= 150) {
      if (user && settings) {
        try {
          await updateSettings({ expected_lifespan: years });
        } catch (error: any) {
          Alert.alert('Error', 'Failed to save lifespan');
        }
      }
    }
  };

  const handleThemeToggle = async () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    if (user && settings) {
      try {
        await updateSettings({ theme: newTheme });
      } catch (error: any) {
        // Theme change still works locally, just failed to persist
      }
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View
        entering={FadeIn.duration(400)}
        style={[styles.header, { paddingTop: insets.top + 10 }]}
      >
        <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
        <Pressable onPress={() => router.back()} style={styles.closeButton}>
          <Text style={[styles.closeText, { color: colors.text }]}>×</Text>
        </Pressable>
      </Animated.View>

      <View style={styles.content}>
        <Animated.View
          entering={FadeIn.delay(100).duration(400)}
          style={[styles.section, { backgroundColor: colors.emptySquare }]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Appearance
          </Text>
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.text }]}>
              Dark Mode
            </Text>
            <ThemeToggle onToggle={handleThemeToggle} />
          </View>
        </Animated.View>

        <Animated.View
          entering={FadeIn.delay(200).duration(400)}
          style={[styles.section, { backgroundColor: colors.emptySquare }]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Your Life
          </Text>
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.text }]}>
              Birth Year
            </Text>
            {user ? (
              <TextInput
                style={[styles.input, { color: colors.text, borderColor: colors.textSecondary }]}
                value={birthYear}
                onChangeText={handleBirthYearChange}
                keyboardType="number-pad"
                maxLength={4}
                selectTextOnFocus
              />
            ) : (
              <Text style={[styles.rowValue, { color: colors.textSecondary }]}>
                {birthYear}
              </Text>
            )}
          </View>
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.text }]}>
              Expected Lifespan
            </Text>
            {user ? (
              <View style={styles.lifespanRow}>
                <TextInput
                  style={[styles.input, { color: colors.text, borderColor: colors.textSecondary }]}
                  value={lifespan}
                  onChangeText={handleLifespanChange}
                  keyboardType="number-pad"
                  maxLength={3}
                  selectTextOnFocus
                />
                <Text style={[styles.unitLabel, { color: colors.textSecondary }]}>
                  years
                </Text>
              </View>
            ) : (
              <Text style={[styles.rowValue, { color: colors.textSecondary }]}>
                {lifespan} years
              </Text>
            )}
          </View>
          {!user && (
            <Text style={[styles.hint, { color: colors.textSecondary }]}>
              Sign in to customize these values
            </Text>
          )}
        </Animated.View>

        <Animated.View
          entering={FadeIn.delay(300).duration(400)}
          style={[styles.section, { backgroundColor: colors.emptySquare }]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Home Screen Widget
          </Text>
          <Pressable
            style={styles.row}
            onPress={() => router.push('/widget-config')}
          >
            <Text style={[styles.rowLabel, { color: colors.text }]}>
              Configure Widget
            </Text>
            <Text style={[styles.rowValue, { color: colors.textSecondary }]}>
              →
            </Text>
          </Pressable>
        </Animated.View>

        <Animated.View
          entering={FadeIn.delay(400).duration(400)}
          style={[styles.section, { backgroundColor: colors.emptySquare }]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Account
          </Text>
          {user ? (
            <>
              <View style={styles.row}>
                <Text style={[styles.rowLabel, { color: colors.text }]}>
                  Email
                </Text>
                <Text
                  style={[styles.rowValue, { color: colors.textSecondary }]}
                  numberOfLines={1}
                >
                  {user.email}
                </Text>
              </View>
              <Pressable style={styles.row} onPress={handleSignOut}>
                <Text style={[styles.rowLabel, { color: '#FF6B6B' }]}>
                  Sign Out
                </Text>
              </Pressable>
            </>
          ) : (
            <Pressable
              style={styles.row}
              onPress={() => router.push('/auth')}
            >
              <Text style={[styles.rowLabel, { color: colors.text }]}>
                Sign In
              </Text>
              <Text style={[styles.rowValue, { color: colors.textSecondary }]}>
                →
              </Text>
            </Pressable>
          )}
        </Animated.View>
      </View>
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
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  closeButton: {
    padding: 8,
    marginRight: -8,
  },
  closeText: {
    fontSize: 32,
    fontWeight: '300',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    gap: 20,
  },
  section: {
    borderRadius: 4, // Sharp corners for VV aesthetic
    padding: 16,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
    opacity: 0.6,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  rowLabel: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  rowValue: {
    fontSize: 14,
    maxWidth: '60%',
  },
  input: {
    fontSize: 14,
    textAlign: 'right',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 2, // Sharp corners for VV aesthetic
    borderWidth: 1,
    minWidth: 70,
  },
  lifespanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  unitLabel: {
    fontSize: 14,
  },
  hint: {
    fontSize: 12,
    marginTop: 8,
    fontStyle: 'italic',
    letterSpacing: 0.3,
  },
});
