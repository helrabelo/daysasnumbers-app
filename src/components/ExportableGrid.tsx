import React, { useMemo, forwardRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';

const GAP_RATIO = 0.08; // Tighter gaps for VV aesthetic

interface ExportableGridProps {
  total: number;
  filled: number;
  colorFilled: string;
  colorEmpty: string;
  backgroundColor: string;
  width: number;
  height: number;
  title?: string;
  subtitle?: string;
  showTitle?: boolean;
  textColor?: string;
  isVisible?: boolean; // Control visibility for capture
}

export const ExportableGrid = forwardRef<View, ExportableGridProps>(
  (
    {
      total,
      filled,
      colorFilled,
      colorEmpty,
      backgroundColor,
      width,
      height,
      title,
      subtitle,
      showTitle = true,
      textColor = '#FFFFFF',
      isVisible = false,
    },
    ref
  ) => {
    const PADDING = 48; // More padding for VV aesthetic
    const HEADER_HEIGHT = showTitle && title ? 140 : 48;
    const FOOTER_HEIGHT = 80;

    const { squareSize, gap, columns } = useMemo(() => {
      const availableWidth = width - PADDING * 2;
      const availableHeight = height - HEADER_HEIGHT - FOOTER_HEIGHT;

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
    }, [width, height, total, HEADER_HEIGHT]);

    const squares = useMemo(() => {
      const items = [];
      for (let i = 0; i < total; i++) {
        const squareNumber = total - i;
        const isFilled = squareNumber <= filled;
        items.push(
          <View
            key={i}
            style={{
              width: squareSize,
              height: squareSize,
              margin: gap / 2,
              borderRadius: 2, // Sharp corners for VV aesthetic
              backgroundColor: isFilled ? colorFilled : colorEmpty,
            }}
          />
        );
      }
      return items;
    }, [total, filled, squareSize, gap, colorFilled, colorEmpty]);

    const gridWidth = columns * (squareSize + gap);

    // Use opacity instead of position for visibility
    if (!isVisible) {
      return null;
    }

    return (
      <View
        ref={ref}
        style={[
          styles.container,
          { width, height, backgroundColor },
        ]}
        collapsable={false}
      >
        {showTitle && title && (
          <View style={styles.header}>
            <Text style={[styles.title, { color: textColor }]}>
              {title.toUpperCase()}
            </Text>
            {subtitle && (
              <Text style={[styles.subtitle, { color: textColor }]}>
                {subtitle}
              </Text>
            )}
          </View>
        )}
        <View style={styles.gridContainer}>
          <View style={[styles.grid, { width: gridWidth }]}>{squares}</View>
        </View>
        <View style={styles.footer}>
          <Text style={[styles.brandmark, { color: textColor }]}>
            DAYSASNUMBERS
          </Text>
        </View>
      </View>
    );
  }
);

ExportableGrid.displayName = 'ExportableGrid';

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 9999,
  },
  header: {
    height: 140,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 24,
    paddingHorizontal: 48,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: 4,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '500',
    marginTop: 8,
    opacity: 0.6,
    letterSpacing: 1,
  },
  gridContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  footer: {
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  brandmark: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 3,
    opacity: 0.4,
  },
});
