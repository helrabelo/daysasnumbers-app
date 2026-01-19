import React, { useRef, memo } from 'react';
import { View, Text, StyleSheet, Alert, Pressable } from 'react-native';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import Animated from 'react-native-reanimated';
import { useTheme } from '../contexts/ThemeContext';

interface SwipeableCardProps {
  children: React.ReactNode;
  onDelete: () => void;
  onEdit?: () => void;
  title: string;
}

export const SwipeableCard = memo(function SwipeableCard({
  children,
  onDelete,
  onEdit,
  title,
}: SwipeableCardProps) {
  const { colors } = useTheme();
  const swipeableRef = useRef<Swipeable>(null);

  const handleDelete = () => {
    Alert.alert(
      'Delete Perspective',
      `Are you sure you want to delete "${title}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => swipeableRef.current?.close(),
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            swipeableRef.current?.close();
            onDelete();
          },
        },
      ]
    );
  };

  const handleEdit = () => {
    swipeableRef.current?.close();
    onEdit?.();
  };

  const renderRightActions = (
    progress: Animated.SharedValue<number>,
    dragX: Animated.SharedValue<number>
  ) => {
    return (
      <View style={styles.actionsContainer}>
        {onEdit && (
          <Pressable
            onPress={handleEdit}
            style={[styles.actionButton, styles.editButton]}
          >
            <Text style={styles.actionText}>Edit</Text>
          </Pressable>
        )}
        <Pressable
          onPress={handleDelete}
          style={[styles.actionButton, styles.deleteButton]}
        >
          <Text style={styles.actionText}>Delete</Text>
        </Pressable>
      </View>
    );
  };

  return (
    <Swipeable
      ref={swipeableRef}
      renderRightActions={renderRightActions}
      rightThreshold={40}
      friction={2}
      overshootRight={false}
    >
      {children}
    </Swipeable>
  );
});

const styles = StyleSheet.create({
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 6,
    marginVertical: 6,
  },
  actionButton: {
    justifyContent: 'center',
    alignItems: 'center',
    width: 70,
    height: '100%',
    borderRadius: 4, // Sharp corners for VV aesthetic
    marginLeft: 6,
  },
  editButton: {
    backgroundColor: '#3B82F6',
  },
  deleteButton: {
    backgroundColor: '#EF4444',
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 12,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});
