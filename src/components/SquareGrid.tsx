import React, { useMemo } from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DaySquare } from './DaySquare';

const PADDING = 20;
const HEADER_HEIGHT = 80;
const FOOTER_HEIGHT = 80;
const GAP_RATIO = 0.08; // Tighter gaps for VV aesthetic

interface SquareGridProps {
  total: number;
  filled: number;
  colorFilled: string;
  colorEmpty: string;
}

export function SquareGrid({
  total,
  filled,
  colorFilled,
  colorEmpty,
}: SquareGridProps) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const { squareSize, gap, columns } = useMemo(() => {
    const availableWidth = width - PADDING * 2;
    const availableHeight =
      height - insets.top - insets.bottom - HEADER_HEIGHT - FOOTER_HEIGHT;

    let bestSize = 0;
    let bestColumns = 10;

    const minCols = Math.max(4, Math.floor(Math.sqrt(total) / 2));
    const maxCols = Math.min(30, Math.ceil(Math.sqrt(total) * 2));

    for (let cols = minCols; cols <= maxCols; cols++) {
      const rows = Math.ceil(total / cols);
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
  }, [width, height, total, insets]);

  const squares = useMemo(() => {
    const items = [];
    for (let i = 0; i < total; i++) {
      const squareNumber = total - i;
      const isFilled = squareNumber <= filled;
      items.push(
        <DaySquare
          key={i}
          filled={isFilled}
          index={isFilled ? filled - squareNumber : 0}
          size={squareSize}
          gap={gap}
        />
      );
    }
    return items;
  }, [total, filled, squareSize, gap]);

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
