import React from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useTheme } from '../src/contexts/ThemeContext';
import { useAuth } from '../src/contexts/AuthContext';
import { ThemeToggle } from '../src/components/ThemeToggle';

export default function SettingsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
      router.back();
    } catch (error: any) {
      Alert.alert('Error', error.message);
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
            <ThemeToggle />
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
            <Text style={[styles.rowValue, { color: colors.textSecondary }]}>
              1990
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={[styles.rowLabel, { color: colors.text }]}>
              Expected Lifespan
            </Text>
            <Text style={[styles.rowValue, { color: colors.textSecondary }]}>
              80 years
            </Text>
          </View>
        </Animated.View>

        <Animated.View
          entering={FadeIn.delay(300).duration(400)}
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
  content: {
    flex: 1,
    paddingHorizontal: 20,
    gap: 20,
  },
  section: {
    borderRadius: 16,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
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
    fontSize: 16,
  },
  rowValue: {
    fontSize: 16,
    maxWidth: '60%',
  },
});
