import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useTheme } from '../../src/contexts/ThemeContext';
import { useAuth } from '../../src/contexts/AuthContext';
import { supabase } from '../../src/lib/supabase';
import { PerspectiveType } from '../../src/types/perspective';
import { ColorPicker } from '../../src/components/ColorPicker';

const PERSPECTIVE_TYPES: { value: PerspectiveType; label: string; description: string }[] = [
  { value: 'goal', label: 'Goal', description: 'Track progress toward a target' },
  { value: 'time', label: 'Time', description: 'Visualize time passing' },
  { value: 'scale', label: 'Scale', description: 'Put things in perspective' },
];

export default function EditPerspectiveScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { user } = useAuth();

  const [title, setTitle] = useState('');
  const [total, setTotal] = useState('');
  const [filled, setFilled] = useState('0');
  const [type, setType] = useState<PerspectiveType>('goal');
  const [colorFilled, setColorFilled] = useState('#3B82F6');
  const [colorEmpty, setColorEmpty] = useState('#1E3A5F');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const handleColorSelect = (filled: string, empty: string) => {
    setColorFilled(filled);
    setColorEmpty(empty);
  };

  useEffect(() => {
    if (id) {
      loadPerspective();
    }
  }, [id]);

  const loadPerspective = async () => {
    try {
      const { data, error } = await supabase
        .from('perspectives')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      if (data) {
        setTitle(data.title);
        setTotal(String(data.total));
        setFilled(String(data.filled));
        setType(data.type as PerspectiveType);
        setColorFilled(data.color_filled || '#3B82F6');
        setColorEmpty(data.color_empty || '#1E3A5F');
      }
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load perspective');
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    const totalNum = parseInt(total, 10);
    if (isNaN(totalNum) || totalNum < 1) {
      Alert.alert('Error', 'Please enter a valid number of squares (at least 1)');
      return;
    }

    const filledNum = parseInt(filled, 10) || 0;
    if (filledNum < 0 || filledNum > totalNum) {
      Alert.alert('Error', 'Filled squares must be between 0 and total');
      return;
    }

    if (!user) {
      Alert.alert('Error', 'Please sign in to edit perspectives');
      router.push('/auth');
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('perspectives')
        .update({
          type,
          title: title.trim(),
          subtitle: `${filledNum} of ${totalNum}`,
          total: totalNum,
          filled: filledNum,
          computation: { type: 'manual', target_value: totalNum, current_value: filledNum },
          color_filled: colorFilled,
          color_empty: colorEmpty,
        })
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) throw error;

      router.back();
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to update perspective');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Perspective',
      `Are you sure you want to delete "${title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('perspectives')
                .delete()
                .eq('id', id)
                .eq('user_id', user?.id);

              if (error) throw error;
              router.back();
            } catch (error: any) {
              Alert.alert('Error', 'Failed to delete perspective');
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.filledSquare} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Animated.View
        entering={FadeIn.duration(400)}
        style={[styles.header, { paddingTop: insets.top + 10 }]}
      >
        <Text style={[styles.title, { color: colors.text }]}>
          Edit Perspective
        </Text>
        <Pressable onPress={() => router.back()} style={styles.closeButton}>
          <Text style={[styles.closeText, { color: colors.text }]}>×</Text>
        </Pressable>
      </Animated.View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          { paddingBottom: insets.bottom + 20 },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View
          entering={FadeIn.delay(100).duration(400)}
          style={styles.form}
        >
          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Title
            </Text>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: colors.emptySquare,
                  color: colors.text,
                },
              ]}
              placeholder="My new perspective"
              placeholderTextColor={colors.textSecondary}
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Type
            </Text>
            <View style={styles.typeSelector}>
              {PERSPECTIVE_TYPES.map((option) => (
                <Pressable
                  key={option.value}
                  style={[
                    styles.typeOption,
                    {
                      backgroundColor:
                        type === option.value
                          ? colors.filledSquare
                          : colors.emptySquare,
                      borderColor:
                        type === option.value
                          ? colors.filledSquare
                          : colors.emptySquare,
                    },
                  ]}
                  onPress={() => setType(option.value)}
                >
                  <Text
                    style={[
                      styles.typeLabel,
                      {
                        color:
                          type === option.value
                            ? colors.background
                            : colors.text,
                      },
                    ]}
                  >
                    {option.label}
                  </Text>
                  <Text
                    style={[
                      styles.typeDescription,
                      {
                        color:
                          type === option.value
                            ? colors.background
                            : colors.textSecondary,
                        opacity: type === option.value ? 0.8 : 1,
                      },
                    ]}
                  >
                    {option.description}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.field, styles.halfField]}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>
                Total Squares
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.emptySquare,
                    color: colors.text,
                  },
                ]}
                placeholder="100"
                placeholderTextColor={colors.textSecondary}
                value={total}
                onChangeText={setTotal}
                keyboardType="number-pad"
              />
            </View>

            <View style={[styles.field, styles.halfField]}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>
                Filled Squares
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: colors.emptySquare,
                    color: colors.text,
                  },
                ]}
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
                value={filled}
                onChangeText={setFilled}
                keyboardType="number-pad"
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>
              Colors
            </Text>
            <ColorPicker
              selectedFilled={colorFilled}
              selectedEmpty={colorEmpty}
              onSelect={handleColorSelect}
            />
          </View>

          <Pressable
            style={[
              styles.button,
              { backgroundColor: colors.filledSquare },
              saving && styles.buttonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={saving}
          >
            <Text
              style={[
                styles.buttonText,
                { color: colors.background },
              ]}
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </Text>
          </Pressable>

          <Pressable
            style={[styles.deleteButton]}
            onPress={handleDelete}
          >
            <Text style={styles.deleteText}>Delete Perspective</Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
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
    fontSize: 16,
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
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  form: {
    gap: 24,
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  input: {
    height: 52,
    borderRadius: 4, // Sharp corners for VV aesthetic
    paddingHorizontal: 16,
    fontSize: 14,
  },
  typeSelector: {
    gap: 10,
  },
  typeOption: {
    padding: 16,
    borderRadius: 4, // Sharp corners for VV aesthetic
    borderWidth: 2,
  },
  typeLabel: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  typeDescription: {
    fontSize: 12,
    marginTop: 4,
    letterSpacing: 0.3,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfField: {
    flex: 1,
  },
  button: {
    height: 52,
    borderRadius: 4, // Sharp corners for VV aesthetic
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  deleteButton: {
    height: 52,
    borderRadius: 4, // Sharp corners for VV aesthetic
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  deleteText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#EF4444',
  },
});
