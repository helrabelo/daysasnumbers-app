import React, { useMemo } from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { DaySquare } from './DaySquare';
import { getDayOfYear, getDaysInYear } from '../utils/dateUtils';

const COLUMNS = 19;
const PADDING = 20;

export function YearGrid() {
  const { width, height } = useWindowDimensions();
  const dayOfYear = getDayOfYear();
  const totalDays = getDaysInYear();

  const { squareSize, gap } = useMemo(() => {
    const availableWidth = width - PADDING * 2;
    const rows = Math.ceil(totalDays / COLUMNS);
    const availableHeight = height * 0.7;

    const sizeByWidth = availableWidth / COLUMNS;
    const sizeByHeight = availableHeight / rows;

    const size = Math.min(sizeByWidth, sizeByHeight) * 0.85;
    const gapSize = size * 0.15;

    return { squareSize: size, gap: gapSize };
  }, [width, height, totalDays]);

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

  return (
    <View style={styles.container}>
      <View style={[styles.grid, { width: width - PADDING * 2 }]}>{squares}</View>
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
