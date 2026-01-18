import React, { useMemo } from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DaySquare } from './DaySquare';
import { getDayOfYear, getDaysInYear } from '../utils/dateUtils';

const PADDING = 16;
const HEADER_HEIGHT = 70;
const GAP_RATIO = 0.12;

export function YearGrid() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const dayOfYear = getDayOfYear();
  const totalDays = getDaysInYear();

  const { squareSize, gap, columns } = useMemo(() => {
    const availableWidth = width - PADDING * 2;
    const availableHeight = height - insets.top - insets.bottom - HEADER_HEIGHT - PADDING;

    let bestSize = 0;
    let bestColumns = 15;

    for (let cols = 12; cols <= 25; cols++) {
      const rows = Math.ceil(totalDays / cols);
      const cellWidth = availableWidth / cols;
      const cellHeight = availableHeight / rows;
      const maxSize = Math.min(cellWidth, cellHeight) / (1 + GAP_RATIO);

      if (maxSize > bestSize) {
        bestSize = maxSize;
        bestColumns = cols;
      }
    }

    const gapSize = bestSize * GAP_RATIO;

    return { squareSize: bestSize, gap: gapSize, columns: bestColumns };
  }, [width, height, totalDays, insets]);

  const squares = useMemo(() => {
    const items = [];
    for (let i = 0; i < totalDays; i++) {
      const dayNumber = totalDays - i;
      const filled = dayNumber <= dayOfYear;
      items.push(
        <DaySquare
          key={i}
          filled={filled}
          index={filled ? dayOfYear - dayNumber : 0}
          size={squareSize}
          gap={gap}
        />
      );
    }
    return items;
  }, [totalDays, dayOfYear, squareSize, gap]);

  const gridWidth = columns * (squareSize + gap);

  return (
    <View style={styles.container}>
      <View style={[styles.grid, { width: gridWidth }]}>{squares}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
});
